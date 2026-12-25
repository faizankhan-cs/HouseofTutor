using Azure.Core;
using HouseofTutor.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Threading.Channels;
using static System.Runtime.InteropServices.JavaScript.JSType;
using Request = HouseofTutor.Models.Request;

namespace HouseofTutorAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TutorController : ControllerBase
    {
        private readonly HouseofTutorContext db;

        private readonly IWebHostEnvironment _environment;
        public TutorController(HouseofTutorContext _db, IWebHostEnvironment environment)
        {
            db = _db;
            _environment = environment;
        }

        [Authorize]
        [HttpPost("save-schedule")]
        public async Task<IActionResult> SaveSchedule([FromBody] SaveScheduleDto dto)
        {
            if (dto == null)
            {
                return BadRequest(new
                {
                    message = "No data provided"
                });
            }

            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
            {
                return Unauthorized(new
                {
                    message = "Invalid token"
                });
            }

            int userId = int.Parse(userIdClaim.Value);

            var tutor = await db.Tutors
                .FirstOrDefaultAsync(t =>
                    t.UserId == userId);

            if (tutor == null)
            {
                return NotFound(new
                {
                    message = "Tutor not found"
                });
            }

            // ====================================================
            // REMOVE OLD SCHEDULES
            // ====================================================
            var oldSchedules = await db.Schedules
                .Where(s => s.TutorId == tutor.TutorId)
                .ToListAsync();

            if (oldSchedules.Any())
            {
                db.Schedules.RemoveRange(oldSchedules);
                await db.SaveChangesAsync();
            }

            // ====================================================
            // VALIDATION
            // ====================================================
            if (dto.Slots == null || dto.Slots.Count == 0)
            {
                return BadRequest(new
                {
                    message = "Please select schedule slots"
                });
            }

            var newSchedules = new List<Schedule>();

            // ====================================================
            // SHORT TIME (SPECIFIC)
            // ====================================================
            if (dto.TeachType?.ToLower() == "specific")
            {
                if (dto.StartDate == null || dto.EndDate == null)
                {
                    return BadRequest(new
                    {
                        message = "Start date and End date required"
                    });
                }

                foreach (var slot in dto.Slots)
                {
                    newSchedules.Add(new Schedule
                    {
                        TutorId = tutor.TutorId,

                        Day = slot.Day.Trim(),
                        Time = slot.Time.Trim(),

                        StartDate = dto.StartDate,
                        EndDate = dto.EndDate,

                        Type = "Short Time"
                    });
                }
            }

            // ====================================================
            // LONG TIME
            // ====================================================
            else
            {
                foreach (var slot in dto.Slots)
                {
                    newSchedules.Add(new Schedule
                    {
                        TutorId = tutor.TutorId,

                        Day = slot.Day.Trim(),
                        Time = slot.Time.Trim(),

                        StartDate = null,
                        EndDate = null,

                        Type = "Long Time"
                    });
                }
            }

            // ====================================================
            // SAVE NEW SCHEDULE
            // ====================================================
            await db.Schedules.AddRangeAsync(newSchedules);

            await db.SaveChangesAsync();

            return Ok(new
            {
                message = "Schedule updated successfully",
                total = newSchedules.Count
            });
        }

        [Authorize]
        [HttpGet("get-schedule")]
        public async Task<IActionResult> GetSchedule()
        {
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
            {
                return Unauthorized(new { message = "Invalid token" });
            }

            int userId = int.Parse(userIdClaim.Value);

            var tutor = await db.Tutors
                .FirstOrDefaultAsync(t => t.UserId == userId);

            if (tutor == null)
            {
                return NotFound(new { message = "Tutor not found" });
            }

            // =========================================
            // FETCH SCHEDULES
            // =========================================
            var schedules = await db.Schedules
                .Where(s => s.TutorId == tutor.TutorId)
                .ToListAsync();

            // =========================================
            // FETCH ACCEPTED REQUESTS FOR THIS TUTOR
            // =========================================
            var requests = await db.Requests
                .Where(r =>
                    r.TutorId == tutor.TutorId &&
                    r.Status == "Accepted")
                .ToListAsync();

            // =========================================
            // HELPER: strip leading "Day, " prefix
            // from request Time if present.
            //
            // DB stores Time as e.g. "Fri, 10:00-11:00 am"
            // but Schedule stores "10:00-11:00 am"
            // So we normalise by dropping everything up to
            // and including the first ", " in the time string.
            // =========================================
            static string NormalizeTime(string raw)
            {
                if (string.IsNullOrWhiteSpace(raw))
                    return "";

                var trimmed = raw.Trim();

                // If the string contains ", " assume the part
                // before it is a day prefix Ã¢â‚¬â€ drop it.
                var commaIdx = trimmed.IndexOf(", ");
                if (commaIdx >= 0)
                    trimmed = trimmed.Substring(commaIdx + 2).Trim();

                return trimmed.ToLower();
            }

            // =========================================
            // BUILD RESULT WITH slot_status
            // =========================================
            var result = schedules.Select(schedule =>
            {
                var scheduleDay = (schedule.Day ?? "").Trim().ToLower();
                var scheduleTime = (schedule.Time ?? "").Trim().ToLower();

                // Match by day + normalised time
                var classRequest = requests.FirstOrDefault(r =>
                    (r.Day ?? "").Trim().ToLower() == scheduleDay
                    &&
                    NormalizeTime(r.Time) == scheduleTime
                );

                // =====================================
                // DETERMINE SLOT STATUS
                // green  = no accepted class on this slot
                // red    = Normal class booked
                // yellow = Pre/Reschedule booked
                // =====================================
                string slotStatus = "green";

                if (classRequest != null)
                {
                    var rType = (classRequest.RequestType ?? "").Trim();

                    if (
                        rType.Equals("Preschedule",
                            StringComparison.OrdinalIgnoreCase) ||
                        rType.Equals("Reschedule",
                            StringComparison.OrdinalIgnoreCase)
                    )
                    {
                        slotStatus = "yellow";
                    }
                    else
                    {
                        // "Normal" or any other accepted type Ã¢â€ â€™ red
                        slotStatus = "red";
                    }
                }

                return new
                {
                    schedule_id = schedule.ScheduleId,
                    day = schedule.Day,
                    time = schedule.Time,
                    start_date = schedule.StartDate,
                    end_date = schedule.EndDate,
                    type = schedule.Type,
                    slot_status = slotStatus,
                    request_type = classRequest?.RequestType,
                    request_id = classRequest?.RequestId
                };
            });

            return Ok(result);
        }

        //Tutor get Student Classes Request which are pending only

        [Authorize]
        [HttpGet("my-requests")]
        public async Task<IActionResult> GetMyRequests()
        {
            try
            {
                // STEP 1: Get logged-in user
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null ||
                    !int.TryParse(userIdClaim.Value, out int userId))
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Invalid token."
                    });
                }

                // STEP 2: Find tutor
                var tutor = await db.Tutors
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Tutor not found."
                    });
                }

                // STEP 3: Fetch pending requests and their course plans
                // LEFT JOIN is used because Normal requests do not have
                // a record in Request_Course_Plan.

                var requests = await (
                    from r in db.Requests

                    join p in db.RequestCoursePlans
                        on r.RequestGroupId equals (int?)p.RequestGroupId
                        into planGroup

                    from plan in planGroup.DefaultIfEmpty()

                    where r.TutorId == tutor.TutorId
                          && r.Status == "Pending"

                    orderby r.RequestDate descending

                    select new
                    {
                        // ---------------------------------
                        // REQUEST INFORMATION
                        // ---------------------------------

                        request_id = r.RequestId,

                        request_group_id = r.RequestGroupId,

                        request_date = r.RequestDate,

                        class_date = r.ClassDate,

                        day = r.Day,

                        time = r.Time,

                        request_type = r.RequestType,

                        status = r.Status,

                        parent_request_id = r.ParentRequestId,

                        tutor_sequence = r.TutorSequence,

                        response_deadline = r.ResponseDeadline,

                        // ---------------------------------
                        // STUDENT INFORMATION
                        // ---------------------------------

                        student_id = r.Student.StudentId,

                        student_name = r.Student.User.FullName,

                        student_email = r.Student.User.Email,

                        student_phone = r.Student.User.Phone,

                        // ---------------------------------
                        // COURSE INFORMATION
                        // ---------------------------------

                        course_id = r.CourseId,

                        course_name = r.Course.CourseTitle,

                        standard_duration_weeks =
                            r.Course.StandardDurationWeeks,

                        standard_classes_per_week =
                            r.Course.StandardClassesPerWeek,

                        // ---------------------------------
                        // LEARNING INFORMATION
                        // ---------------------------------

                        learning_mode = r.LearningMode,

                        learning_duration = r.LearningDuration,

                        learning_duration_unit = r.LearningDurationUnit,

                        // ---------------------------------
                        // STUDENT'S SELECTED WEEKLY SLOTS
                        // (1, 2 or 4 slots according to
                        // the enrolled course plan)
                        // ---------------------------------

                        slots = db.RequestSlots
                            .Where(s => s.RequestId == r.RequestId)
                            .OrderBy(s => s.RequestSlotId)
                            .Select(s => new
                            {
                                slot_id = s.RequestSlotId,

                                day = s.Day,

                                start_time = s.StartTime,

                                end_time = s.EndTime
                            })
                            .ToList(),

                        // ---------------------------------
                        // COURSE PLAN INFORMATION
                        // ---------------------------------

                        has_course_plan = plan != null,

                        plan_type = plan == null
                            ? "Normal"
                            : plan.PlanType,

                        original_duration_weeks = plan == null
                            ? (int?)null
                            : plan.OriginalDurationWeeks,

                        original_classes_per_week = plan == null
                            ? (int?)null
                            : plan.OriginalClassesPerWeek,

                        requested_duration_weeks = plan == null
                            ? (int?)null
                            : plan.RequestedDurationWeeks,

                        requested_classes_per_week = plan == null
                            ? (int?)null
                            : plan.RequestedClassesPerWeek,

                        total_classes = plan == null
                            ? (int?)null
                            : plan.TotalClasses,

                        plan_start_date = plan == null
                            ? (DateOnly?)null
                            : plan.StartDate,

                        target_end_date = plan == null
                            ? (DateOnly?)null
                            : plan.TargetEndDate,

                        plan_status = plan == null
                            ? null
                            : plan.Status,

                        tutor_remarks = plan == null
                            ? null
                            : plan.TutorRemarks,

                        approved_date = plan == null
                            ? (DateTime?)null
                            : plan.ApprovedDate,

                        approved_by_tutor_id = plan == null
                            ? (int?)null
                            : plan.ApprovedByTutorId,

                        class_duration_minutes = plan == null
                            ? (int?)null
                            : plan.ClassDurationMinutes,

                        plan_created_date = plan == null
                            ? (DateTime?)null
                            : plan.CreatedDate
                    }
                ).ToListAsync();

                // STEP 4: Return response
                return Ok(new
                {
                    success = true,

                    message = "Pending requests fetched successfully.",

                    tutor_id = tutor.TutorId,

                    total_requests = requests.Count,

                    data = requests
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,

                    message = "Error while fetching tutor requests.",

                    error = ex.InnerException?.Message ?? ex.Message
                });
            }
        }


        //[Authorize]
        //[HttpPut("accept-request/{id}")]
        //public async Task<IActionResult> AcceptRequest(int id)
        //{
        //    var (request, error) = await GetOwnPendingRequest(id);

        //    if (error != null)
        //        return error;

        //    request!.Status = "Accepted";
        //    request.ResponseDeadline = null;

        //    // Close the request group and cancel the remaining tutors in the queue
        //    if (request.RequestGroupId.HasValue)
        //    {
        //        var group = await db.RequestGroups
        //            .FirstOrDefaultAsync(g => g.RequestGroupId == request.RequestGroupId);

        //        if (group != null)
        //        {
        //            group.Status = "Accepted";
        //            group.CurrentRequestId = request.RequestId;

        //            var others = await db.Requests
        //                .Where(r =>
        //                    r.RequestGroupId == group.RequestGroupId &&
        //                    r.RequestId != request.RequestId &&
        //                    (r.Status == "Queued" || r.Status == "Pending"))
        //                .ToListAsync();

        //            foreach (var other in others)
        //            {
        //                other.Status = "Cancelled";
        //                other.ResponseDeadline = null;
        //            }
        //        }
        //    }

        //    await db.SaveChangesAsync();

        //    return Ok(new { message = "Request accepted" });
        //}

        [Authorize]
        [HttpPut("accept-request/{id}")]
        public async Task<IActionResult> AcceptRequest(int id)
        {
            using var transaction =
                await db.Database.BeginTransactionAsync();

            try
            {
                var (request, error) = await GetOwnPendingRequest(id);

                if (error != null)
                    return error;

                request = request!;

                RequestCoursePlan? plan = null;

                RequestGroup? group = null;

                if (request.RequestGroupId.HasValue)
                {
                    group = await db.RequestGroups
                        .FirstOrDefaultAsync(g =>
                            g.RequestGroupId ==
                            request.RequestGroupId.Value);

                    if (group != null)
                    {
                        plan = await db.RequestCoursePlans
                            .FirstOrDefaultAsync(p =>
                                p.RequestGroupId == group.RequestGroupId);
                    }
                }

                // =====================================================
                // NORMAL AND ACCELERATED COURSE PLANS
                // =====================================================

                if (plan != null)
                {
                    if (group == null ||
                        !request.StudentId.HasValue ||
                        !request.TutorId.HasValue ||
                        !request.CourseId.HasValue)
                    {
                        return BadRequest(new
                        {
                            message = "Request information is incomplete."
                        });
                    }

                    if (!plan.StartDate.HasValue ||
                        plan.RequestedDurationWeeks <= 0 ||
                        plan.RequestedClassesPerWeek <= 0)
                    {
                        return BadRequest(new
                        {
                            message = "Course plan information is incomplete."
                        });
                    }

                    // Calculate required classes
                    int requiredClasses =
                        plan.RequestedDurationWeeks *
                        plan.RequestedClassesPerWeek;

                    if (requiredClasses != plan.TotalClasses)
                    {
                        return BadRequest(new
                        {
                            message = "Course plan total classes do not match."
                        });
                    }

                    // =================================================
                    // STEP 1: GET TUTOR AND STUDENT SCHEDULES
                    // =================================================

                    var tutorSchedules = await db.Schedules
                        .Where(s => s.TutorId == request.TutorId)
                        .ToListAsync();

                    var studentSchedules = await db.StudentSchedules
                        .Where(s => s.StudentId == request.StudentId)
                        .ToListAsync();

                    // =================================================
                    // STEP 2: FIND COMMON WEEKLY SLOTS
                    // =================================================

                    var commonSlots = (
                        from tutorSlot in tutorSchedules

                        from studentSlot in studentSchedules

                        where
                            !string.IsNullOrWhiteSpace(tutorSlot.Day) &&

                            !string.IsNullOrWhiteSpace(studentSlot.Day) &&

                            !string.IsNullOrWhiteSpace(tutorSlot.Time) &&

                            !string.IsNullOrWhiteSpace(studentSlot.Time) &&

                            NormalizePlanDay(tutorSlot.Day) ==
                            NormalizePlanDay(studentSlot.Day) &&

                            NormalizePlanTime(tutorSlot.Time) ==
                            NormalizePlanTime(studentSlot.Time)

                        select new
                        {
                            Day = tutorSlot.Day!,

                            Time = tutorSlot.Time!,

                            TutorStartDate = tutorSlot.StartDate,

                            TutorEndDate = tutorSlot.EndDate,

                            StudentStartDate = studentSlot.StartDate,

                            StudentEndDate = studentSlot.EndDate
                        }
                    )
                    .GroupBy(x =>
                        NormalizePlanDay(x.Day) + "|" +
                        NormalizePlanTime(x.Time))
                    .Select(g => g.First())
                    .ToList();

                    // =================================================
                    // STEP 3: CHECK REQUIRED WEEKLY SLOTS
                    // =================================================

                    if (commonSlots.Count <
                        plan.RequestedClassesPerWeek)
                    {
                        return BadRequest(new
                        {
                            message = "Tutor and student do not have enough common weekly slots.",

                            required_slots_per_week =
                                plan.RequestedClassesPerWeek,

                            available_common_slots =
                                commonSlots.Count
                        });
                    }

                    // =================================================
                    // STEP 4: USE THE STUDENT'S SELECTED WEEKLY SLOTS
                    //
                    // The student selected the FINAL weekly slots
                    // (exactly plan.RequestedClassesPerWeek) when
                    // sending the request. They are stored in the
                    // Request_Slot table. For legacy requests
                    // without stored slots the old behaviour is
                    // kept: prioritise the request's single slot
                    // and auto-fill the remaining common slots.
                    // =================================================

                    var storedSlots = await db.RequestSlots
                        .Where(s => s.RequestId == request.RequestId)
                        .OrderBy(s => s.RequestSlotId)
                        .ToListAsync();

                    var selectedSlots =
                        new List<(string Day, string Time)>();

                    if (storedSlots.Count > 0)
                    {
                        if (storedSlots.Count !=
                            plan.RequestedClassesPerWeek)
                        {
                            return BadRequest(new
                            {
                                message =
                                    "The student's selected slots do not match the plan's classes per week.",

                                required_slots_per_week =
                                    plan.RequestedClassesPerWeek,

                                stored_slots = storedSlots.Count
                            });
                        }

                        foreach (var storedSlot in storedSlots)
                        {
                            // Each stored slot must still be a
                            // common free slot of tutor + student.

                            string? matchedDay = null;

                            string? matchedTime = null;

                            foreach (var commonSlot in commonSlots)
                            {
                                if (NormalizePlanDay(commonSlot.Day) !=
                                    NormalizePlanDay(storedSlot.Day))
                                {
                                    continue;
                                }

                                if (!TryParsePlanTimeRange(
                                        commonSlot.Time,
                                        out TimeSpan commonStartTime,
                                        out TimeSpan commonEndTime))
                                {
                                    continue;
                                }

                                if (TimeOnly.FromTimeSpan(commonStartTime) ==
                                    storedSlot.StartTime &&
                                    TimeOnly.FromTimeSpan(commonEndTime) ==
                                    storedSlot.EndTime)
                                {
                                    matchedDay = commonSlot.Day;

                                    matchedTime = commonSlot.Time;

                                    break;
                                }
                            }

                            if (matchedDay == null ||
                                matchedTime == null)
                            {
                                return BadRequest(new
                                {
                                    message =
                                        "One of the student's selected slots is no longer a common free slot. A new request is required.",

                                    slot_day = storedSlot.Day,

                                    slot_start = storedSlot.StartTime,

                                    slot_end = storedSlot.EndTime
                                });
                            }

                            selectedSlots.Add(
                                (matchedDay, matchedTime));
                        }
                    }
                    else
                    {
                        // =================================================
                        // LEGACY FALLBACK: PRIORITIZE STUDENT'S ONE SLOT
                        // =================================================

                        selectedSlots = commonSlots
                            .OrderByDescending(s =>
                                NormalizePlanDay(s.Day) ==
                                NormalizePlanDay(request.Day) &&

                                NormalizePlanTime(s.Time) ==
                                NormalizePlanTime(request.Time))
                            .Take(plan.RequestedClassesPerWeek)
                            .Select(s => (s.Day, s.Time))
                            .ToList();

                        bool requestedSlotExists = selectedSlots.Any(s =>
                            NormalizePlanDay(s.Day) ==
                            NormalizePlanDay(request.Day) &&

                            NormalizePlanTime(s.Time) ==
                            NormalizePlanTime(request.Time));

                        if (!requestedSlotExists)
                        {
                            return BadRequest(new
                            {
                                message = "The student's selected day and time are not available in the common tutor/student schedule."
                            });
                        }
                    }

                    // =================================================
                    // STEP 5: GENERATE ALL COURSE CLASSES
                    // =================================================

                    var sessions =
    new List<(DateOnly Date, string Day, string Time)>();

                    DateOnly startDate = plan.StartDate.Value;

                    int generationLoopCount = 0;
                    int sessionAddCount = 0;

                    for (int week = 0;
                         week < plan.RequestedDurationWeeks;
                         week++)
                    {
                        foreach (var slot in selectedSlots)
                        {
                            generationLoopCount++;

                            DateOnly classDate = GetPlanDateForDay(
                                startDate.AddDays(week * 7),
                                slot.Day
                            );

                            // Keep your existing tutor schedule validation here.

                            // Keep your existing student schedule validation here.

                            // Keep your existing accepted-request conflict check here.

                            sessions.Add((
                                classDate,
                                slot.Day,
                                slot.Time
                            ));

                            sessionAddCount++;
                        }
                    }

                    if (sessions.Count != plan.TotalClasses)
                    {
                        return BadRequest(new
                        {
                            message = "Could not generate all required classes.",

                            plan_id = plan.PlanId,

                            requested_duration_weeks =
                                plan.RequestedDurationWeeks,

                            requested_classes_per_week =
                                plan.RequestedClassesPerWeek,

                            selected_slots_count =
                                selectedSlots.Count,

                            generation_loop_count =
                                generationLoopCount,

                            session_add_count =
                                sessionAddCount,

                            sessions_count =
                                sessions.Count,

                            expected_classes =
                                plan.TotalClasses
                        });
                    }
                    // =================================================
                    // STEP 6: VALIDATE TOTAL GENERATED CLASSES
                    // =================================================

                    if (sessions.Count != plan.TotalClasses)
                    {
                        return BadRequest(new
                        {
                            message = "Could not generate all required classes.",

                            plan_id = plan.PlanId,

                            request_group_id = plan.RequestGroupId,

                            plan_type = plan.PlanType,

                            original_duration_weeks =
                                plan.OriginalDurationWeeks,

                            original_classes_per_week =
                                plan.OriginalClassesPerWeek,

                            requested_duration_weeks =
                                plan.RequestedDurationWeeks,

                            requested_classes_per_week =
                                plan.RequestedClassesPerWeek,

                            total_classes = plan.TotalClasses,

                            calculated_expected_classes =
                                plan.RequestedDurationWeeks *
                                plan.RequestedClassesPerWeek,

                            common_slots_count = commonSlots.Count,

                            selected_slots_count = selectedSlots.Count,

                            selected_slots = selectedSlots.Select(s => new
                            {
                                day = s.Day,
                                time = s.Time
                            }).ToList(),

                            expected_classes = plan.TotalClasses,

                            generated_classes = sessions.Count
                        });
                    }

                    // =================================================
                    // STEP 7: SORT CLASSES BY DATE
                    // =================================================

                    sessions = sessions
                        .OrderBy(s => s.Date)
                        .ThenBy(s => NormalizePlanTime(s.Time))
                        .ToList();

                    // =================================================
                    // STEP 8: UPDATE FIRST REQUEST
                    // =================================================

                    var firstSession = sessions[0];

                    request.Status = "Accepted";

                    request.ResponseDeadline = null;

                    request.ClassDate = firstSession.Date;

                    request.Day = firstSession.Day;

                    request.Time = firstSession.Time;

                    request.RequestType = "Normal";

                    request.RequestDate = DateTime.Now;

                    // =================================================
                    // STEP 9: CREATE REMAINING CLASS REQUESTS
                    // =================================================

                    var additionalRequests = new List<Request>();

                    for (int i = 1; i < sessions.Count; i++)
                    {
                        var session = sessions[i];

                        additionalRequests.Add(new Request
                        {
                            StudentId = request.StudentId,

                            TutorId = request.TutorId,

                            CourseId = request.CourseId,

                            RequestDate = DateTime.Now,

                            Status = "Accepted",

                            Time = session.Time,

                            ClassDate = session.Date,

                            Day = session.Day,

                            RequestType = "Normal",

                            ParentRequestId = null,

                            LearningMode = request.LearningMode,

                            LearningDuration = request.LearningDuration,

                            LearningDurationUnit =
                                request.LearningDurationUnit,

                            RequestGroupId = request.RequestGroupId,

                            TutorSequence = request.TutorSequence,

                            ResponseDeadline = null
                        });
                    }

                    if (additionalRequests.Count > 0)
                    {
                        db.Requests.AddRange(additionalRequests);
                    }

                    // =================================================
                    // STEP 10: APPROVE COURSE PLAN
                    // =================================================

                    plan.TargetEndDate =
                        sessions.Max(s => s.Date);

                    plan.Status = "Approved";

                    plan.ApprovedDate = DateTime.Now;

                    plan.ApprovedByTutorId = request.TutorId.Value;

                    // Close request group
                    group.Status = "Accepted";

                    group.CurrentRequestId = request.RequestId;

                    // Cancel other tutors
                    var otherRequests = await db.Requests
                        .Where(r =>
                            r.RequestGroupId == group.RequestGroupId &&

                            r.RequestId != request.RequestId &&

                            (
                                r.Status == "Queued" ||
                                r.Status == "Pending"
                            ))
                        .ToListAsync();

                    foreach (var other in otherRequests)
                    {
                        other.Status = "Cancelled";

                        other.ResponseDeadline = null;
                    }

                    await db.SaveChangesAsync();

                    await transaction.CommitAsync();
                    await HttpContext.RequestServices.GetRequiredService<HouseofTutor.Services.NotificationService>().DecisionAsync(request.RequestId, accepted: true); // [FRIEND-B2]

                    // =================================================
                    // STEP 11: RESPONSE
                    // =================================================

                    return Ok(new
                    {
                        success = true,

                        message = "Course plan approved and all classes scheduled successfully.",

                        request_group_id = group.RequestGroupId,

                        plan_id = plan.PlanId,

                        plan_type = plan.PlanType,

                        plan_status = plan.Status,

                        approved_date = plan.ApprovedDate,

                        approved_by_tutor_id =
                            plan.ApprovedByTutorId,

                        original_duration_weeks =
                            plan.OriginalDurationWeeks,

                        original_classes_per_week =
                            plan.OriginalClassesPerWeek,

                        duration_weeks =
                            plan.RequestedDurationWeeks,

                        classes_per_week =
                            plan.RequestedClassesPerWeek,

                        total_classes = plan.TotalClasses,

                        start_date = plan.StartDate,

                        target_end_date = plan.TargetEndDate,

                        generated_classes = sessions.Select(s => new
                        {
                            date = s.Date,

                            day = s.Day,

                            time = s.Time
                        }).ToList()
                    });
                }

                // =====================================================
                // LEGACY REQUEST WITHOUT COURSE PLAN
                // =====================================================

                request.Status = "Accepted";

                request.ResponseDeadline = null;

                if (request.RequestGroupId.HasValue)
                {
                    group ??= await db.RequestGroups
                        .FirstOrDefaultAsync(g =>
                            g.RequestGroupId ==
                            request.RequestGroupId.Value);

                    if (group != null)
                    {
                        group.Status = "Accepted";

                        group.CurrentRequestId = request.RequestId;

                        var others = await db.Requests
                            .Where(r =>
                                r.RequestGroupId == group.RequestGroupId &&

                                r.RequestId != request.RequestId &&

                                (
                                    r.Status == "Queued" ||
                                    r.Status == "Pending"
                                ))
                            .ToListAsync();

                        foreach (var other in others)
                        {
                            other.Status = "Cancelled";

                            other.ResponseDeadline = null;
                        }
                    }
                }

                await db.SaveChangesAsync();

                await transaction.CommitAsync();
                await HttpContext.RequestServices.GetRequiredService<HouseofTutor.Services.NotificationService>().DecisionAsync(request.RequestId, accepted: true); // [FRIEND-B2]

                return Ok(new
                {
                    success = true,

                    message = "Request accepted successfully."
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                return StatusCode(500, new
                {
                    success = false,

                    message = "Error while accepting request.",

                    error = ex.InnerException?.Message ?? ex.Message
                });
            }
        }


        //Tutor reject student classes request for nomal
        [Authorize]
        [HttpPut("reject-request/{id}")]
        public async Task<IActionResult> RejectRequest(int id)
        {
            var (request, error) = await GetOwnPendingRequest(id);

            if (error != null)
                return error;

            request!.Status = "Rejected";
            request.ResponseDeadline = null;

            // Pass the request on to the next queued tutor
            if (request.RequestGroupId.HasValue)
            {
                var group = await db.RequestGroups
                    .FirstOrDefaultAsync(g => g.RequestGroupId == request.RequestGroupId);

                if (group != null &&
                    group.Status == "Searching" &&
                    group.CurrentRequestId == request.RequestId)
                {
                    var next = await db.Requests
                        .Where(r =>
                            r.RequestGroupId == group.RequestGroupId &&
                            r.Status == "Queued")
                        .OrderBy(r => r.TutorSequence)
                        .FirstOrDefaultAsync();

                    if (next != null)
                    {
                        var now = DateTime.Now;

                        next.Status = "Pending";
                        next.RequestDate = now;
                        next.ResponseDeadline = now.AddMinutes(2);

                        group.CurrentRequestId = next.RequestId;
                    }
                    else
                    {
                        group.Status = "Rejected";
                        group.CurrentRequestId = null;
                    }
                }
            }

            await db.SaveChangesAsync();

            // [FRIEND-B2] the next tutor in the queue is notified, or the student if none is left
            var queued = request.RequestGroupId == null ? null : await db.RequestGroups.AsNoTracking()
                .Where(g => g.RequestGroupId == request.RequestGroupId)
                .Select(g => new { g.Status, g.CurrentRequestId })
                .FirstOrDefaultAsync();
            var notifier = HttpContext.RequestServices.GetRequiredService<HouseofTutor.Services.NotificationService>();
            if (queued?.Status == "Searching" && queued.CurrentRequestId != null && queued.CurrentRequestId != request.RequestId)
                await notifier.NewRequestAsync(queued.CurrentRequestId.Value);
            else if (queued == null || queued.Status == "Rejected")
                await notifier.DecisionAsync(request.RequestId, accepted: false);

            return Ok(new { message = "Request rejected" });
        }

        // Loads a request that belongs to the logged-in tutor and is still Pending
        private async Task<(Request? request, IActionResult? error)> GetOwnPendingRequest(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out int userId))
                return (null, Unauthorized(new { message = "Invalid token" }));

            var tutor = await db.Tutors.FirstOrDefaultAsync(t => t.UserId == userId);

            if (tutor == null)
                return (null, NotFound(new { message = "Tutor not found" }));

            var request = await db.Requests.FindAsync(id);

            if (request == null)
                return (null, NotFound(new { message = "Request not found" }));

            if (request.TutorId != tutor.TutorId)
                return (null, StatusCode(403, new { message = "This request does not belong to you" }));

            if (request.Status != "Pending")
                return (null, BadRequest(new { message = $"This request is already {request.Status?.ToLower()}" }));

            return (request, null);
        }
        //        Fix 1 (queue handling) is in AcceptRequest and RejectRequest:
        //        - AcceptRequest is the if (request.RequestGroupId.HasValue) block(lines 363Ã¢â‚¬â€œ386).
        //        - RejectRequest is the if (request.RequestGroupId.HasValue) block(lines 407Ã¢â‚¬â€œ439).

        //        Fix 2 (ownership and Pending checks) is in GetOwnPendingRequest:
        //        - It sits at lines 447Ã¢â‚¬â€œ471 and is called at the top of both actions.
        //        - It returns 404, 403 or 400 before any data changes.
        ////Tutor reject student classes request for nomal
        //[Authorize]
        //[HttpPut("reject-request/{id}")]
        //public async Task<IActionResult> RejectRequest(int id)
        //{
        //    var request = await db.Requests.FindAsync(id);

        //    if (request == null)
        //        return NotFound(new { message = "Request not found" });

        //    request.Status = "Rejected";

        //    await db.SaveChangesAsync();

        //    return Ok(new { message = "Request rejected" });
        //}

        //Get All Courses from Courses table on plus(+) icon
        [Authorize]
        [HttpGet("all-courses")]
        public async Task<IActionResult> GetAllCourses()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized(new { message = "Invalid token" });

            int userId = int.Parse(userIdClaim.Value);

            var tutor = await db.Tutors
                .FirstOrDefaultAsync(t => t.UserId == userId);

            if (tutor == null)
                return NotFound(new { message = "Tutor not found" });

            var addedCourseIds = await db.TutorCourses
                .Where(tc => tc.TutorId == tutor.TutorId)
                .Select(tc => tc.CourseId)
                .ToListAsync();

            // [FRIEND-B1: Programming courses] the admin decides which fields the tutor must fill
            var courses = await db.Courses
                .Where(c => !addedCourseIds.Contains(c.CourseId))
                .Select(c => new
                {
                    course_id = c.CourseId,
                    course_name = c.CourseTitle,
                    is_programming = c.IsProgramming,
                    has_lab_component = c.HasLabComponent
                })
                .ToListAsync();

            return Ok(courses);
        }

        //[Authorize] // Add Course and Hourly rate and Hourly rate must between Min and Max Rate, Also Institute
        //[HttpPost("add-courses")]
        //public async Task<IActionResult> AddTutorCourses([FromBody] AddTutorCoursesDto dto)
        //{
        //    try
        //    {
        //        // =====================================================
        //        // 1. Validate request
        //        // =====================================================
        //        if (dto == null ||
        //            dto.Courses == null ||
        //            dto.Courses.Count == 0)
        //        {
        //            return BadRequest(new
        //            {
        //                message = "No courses selected."
        //            });
        //        }

        //        // =====================================================
        //        // 2. Get User ID from Token
        //        // =====================================================
        //        var userIdClaim =
        //            User.FindFirst(ClaimTypes.NameIdentifier);

        //        if (userIdClaim == null)
        //        {
        //            return Unauthorized(new
        //            {
        //                message = "Invalid token."
        //            });
        //        }

        //        if (!int.TryParse(
        //                userIdClaim.Value,
        //                out int userId))
        //        {
        //            return Unauthorized(new
        //            {
        //                message = "Invalid user ID."
        //            });
        //        }

        //        // =====================================================
        //        // 3. Find Tutor
        //        // =====================================================
        //        var tutor = await db.Tutors
        //            .FirstOrDefaultAsync(t =>
        //                t.UserId == userId);

        //        if (tutor == null)
        //        {
        //            return NotFound(new
        //            {
        //                message = "Tutor not found."
        //            });
        //        }

        //        int added = 0;

        //        // =====================================================
        //        // 4. Valid Grades
        //        // =====================================================
        //        var validGrades = new[]
        //        {
        //            "A",
        //            "B",
        //            "C",
        //            "D",
        //            "F"
        //        };

        //        // =====================================================
        //        // 5. Process Courses
        //        // =====================================================
        //        foreach (var item in dto.Courses)
        //        {
        //            // -------------------------------------------------
        //            // Validate Course ID
        //            // -------------------------------------------------
        //            if (item.CourseId <= 0)
        //            {
        //                continue;
        //            }

        //            // -------------------------------------------------
        //            // Validate Grade
        //            // -------------------------------------------------
        //            if (string.IsNullOrWhiteSpace(item.Grade))
        //            {
        //                continue;
        //            }

        //            string grade =
        //                item.Grade.Trim().ToUpper();

        //            if (!validGrades.Contains(grade))
        //            {
        //                return BadRequest(new
        //                {
        //                    message =
        //                        $"Invalid grade '{item.Grade}' for course ID {item.CourseId}."
        //                });
        //            }

        //            // -------------------------------------------------
        //            // Validate Institute
        //            // -------------------------------------------------
        //            if (string.IsNullOrWhiteSpace(item.Institute))
        //            {
        //                return BadRequest(new
        //                {
        //                    message =
        //                        $"Institute is required for course ID {item.CourseId}."
        //                });
        //            }

        //            string institute =
        //                item.Institute.Trim();

        //            if (institute.Length > 150)
        //            {
        //                return BadRequest(new
        //                {
        //                    message =
        //                        $"Institute name cannot be more than 150 characters for course ID {item.CourseId}."
        //                });
        //            }

        //            // -------------------------------------------------
        //            // Validate Hourly Rate
        //            // -------------------------------------------------
        //            if (item.HourlyRate <= 0)
        //            {
        //                return BadRequest(new
        //                {
        //                    message =
        //                        $"Hourly rate must be greater than 0 for course ID {item.CourseId}."
        //                });
        //            }

        //            // =================================================
        //            // 6. Get Course
        //            // =================================================
        //            var course = await db.Courses
        //                .FirstOrDefaultAsync(c =>
        //                    c.CourseId == item.CourseId);

        //            if (course == null)
        //            {
        //                return BadRequest(new
        //                {
        //                    message =
        //                        $"Course with ID {item.CourseId} not found."
        //                });
        //            }

        //            // =================================================
        //            // 7. Get Admin Min / Max Rate
        //            // =================================================
        //            if (!course.AdminSetMinHourlyRate.HasValue ||
        //                !course.AdminSetMaxHourlyRate.HasValue)
        //            {
        //                return BadRequest(new
        //                {
        //                    message =
        //                        $"Hourly rate range is not configured for {course.CourseTitle}."
        //                });
        //            }

        //            decimal minRate =
        //                course.AdminSetMinHourlyRate.Value;

        //            decimal maxRate =
        //                course.AdminSetMaxHourlyRate.Value;

        //            // =================================================
        //            // 8. Validate Min <= Max
        //            // =================================================
        //            if (minRate > maxRate)
        //            {
        //                return BadRequest(new
        //                {
        //                    message =
        //                        $"Invalid hourly rate configuration for {course.CourseTitle}."
        //                });
        //            }

        //            // =================================================
        //            // 9. Validate Tutor Hourly Rate
        //            // =================================================
        //            if (item.HourlyRate < minRate ||
        //                item.HourlyRate > maxRate)
        //            {
        //                return BadRequest(new
        //                {
        //                    message =
        //                        $"You can set hourly rate between Rs. {minRate:0.##} and Rs. {maxRate:0.##} for {course.CourseTitle}.",

        //                    courseId = course.CourseId,
        //                    courseTitle = course.CourseTitle,
        //                    minRate = minRate,
        //                    maxRate = maxRate,
        //                    enteredRate = item.HourlyRate
        //                });
        //            }

        //            // =================================================
        //            // 10. Check Existing Tutor Course
        //            // =================================================
        //            bool exists = await db.TutorCourses
        //                .AnyAsync(tc =>
        //                    tc.TutorId == tutor.TutorId &&
        //                    tc.CourseId == item.CourseId);

        //            if (exists)
        //            {
        //                continue;
        //            }

        //            // =================================================
        //            // 11. Save Tutor Course
        //            //     Grade + Institute
        //            // =================================================
        //            var tutorCourse = new TutorCourse
        //            {
        //                TutorId = tutor.TutorId,
        //                CourseId = item.CourseId,
        //                Grade = grade,
        //                Institute = institute
        //            };

        //            db.TutorCourses.Add(tutorCourse);

        //            // =================================================
        //            // 12. Save Tutor Hourly Rate
        //            // =================================================
        //            var tutorCourseRate = new TutorCourseRate
        //            {
        //                TutorId = tutor.TutorId,
        //                CourseId = item.CourseId,
        //                HourlyRate = item.HourlyRate,

        //                // Save current Admin limits as well
        //                AdminSetMinHourlyRate = minRate,
        //                AdminSetMaxHourlyRate = maxRate
        //            };

        //            db.TutorCourseRates.Add(tutorCourseRate);

        //            added++;
        //        }

        //        // =====================================================
        //        // 13. No Courses Added
        //        // =====================================================
        //        if (added == 0)
        //        {
        //            return BadRequest(new
        //            {
        //                message =
        //                    "No courses were added. The selected courses may already exist or the provided data is invalid."
        //            });
        //        }

        //        // =====================================================
        //        // 14. Save Changes
        //        // =====================================================
        //        await db.SaveChangesAsync();

        //        // =====================================================
        //        // 15. Success
        //        // =====================================================
        //        return Ok(new
        //        {
        //            message = "Courses added successfully.",
        //            added
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return StatusCode(500, new
        //        {
        //            message = "Error adding courses.",
        //            error =
        //                ex.InnerException?.Message ??
        //                ex.Message
        //        });
        //    }
        //}


        [HttpGet("course-rate-range/{courseId}")]
        public async Task<IActionResult> GetCourseRateRange(int courseId)
        {
            try
            {
                // [FRIEND-B3] the range for this tutor's teaching mode
                var found = await db.Courses.AsNoTracking().FirstOrDefaultAsync(c => c.CourseId == courseId);
                int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId);
                var mode = await db.Tutors.Where(t => t.UserId == userId).Select(t => t.TeachingMode).FirstOrDefaultAsync();
                var range = found == null ? null : HouseofTutor.Services.FeeRangeHelper.ResolveApplicableRange(found, mode);
                var course = found == null ? null : new
                {
                    course_id = found.CourseId,
                    course_title = found.CourseTitle,
                    min_hourly_rate = range?.Min,
                    max_hourly_rate = range?.Max
                };

                if (course == null)
                {
                    return NotFound(new
                    {
                        message = "Course not found."
                    });
                }

                return Ok(new
                {
                    message = "Course rate range fetched successfully.",
                    course_id = course.course_id,
                    course_title = course.course_title,
                    min_hourly_rate = course.min_hourly_rate,
                    max_hourly_rate = course.max_hourly_rate
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "An error occurred while fetching course rates.",
                    error = ex.Message
                });
            }
        }


        [Authorize]
        [HttpPost("add-courses")]
        // [FRIEND-B1: Compulsory transcript] form upload, one TranscriptFile per course
        public async Task<IActionResult> AddTutorCourses(
            [FromForm] AddTutorCoursesDto dto,
            [FromServices] IWebHostEnvironment env)
        {
            var savedFiles = new List<string>();

            await using var transaction =
                await db.Database.BeginTransactionAsync();

            try
            {
                // =====================================================
                // 1. Validate Request
                // =====================================================

                if (dto == null ||
                    dto.Courses == null ||
                    dto.Courses.Count == 0)
                {
                    return BadRequest(new
                    {
                        message = "No courses selected."
                    });
                }

                // =====================================================
                // 2. Get User ID From JWT Token
                // =====================================================

                var userIdClaim =
                    User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null ||
                    !int.TryParse(userIdClaim.Value, out int userId))
                {
                    return Unauthorized(new
                    {
                        message = "Invalid token or user ID."
                    });
                }

                // =====================================================
                // 3. Find Tutor
                // =====================================================

                var tutor = await db.Tutors
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                {
                    return NotFound(new
                    {
                        message = "Tutor not found."
                    });
                }

                // =====================================================
                // 4. Valid Grades
                // =====================================================

                var validGrades = new[]
                {
            "A",
            "B",
            "C",
            "D",
            "F"
        };

                int added = 0;
                int skipped = 0;

                var transcripts = new List<(int CourseId, IFormFile File)>();

                // Prevent duplicate courses in the same request
                var processedCourseIds = new HashSet<int>();

                // =====================================================
                // 5. Process Selected Courses
                // =====================================================

                foreach (var item in dto.Courses)
                {
                    // -------------------------------------------------
                    // Validate Course ID
                    // -------------------------------------------------

                    if (item.CourseId <= 0)
                    {
                        return BadRequest(new
                        {
                            message = "Invalid course ID."
                        });
                    }

                    if (!processedCourseIds.Add(item.CourseId))
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Course ID {item.CourseId} is duplicated in your request."
                        });
                    }

                    // -------------------------------------------------
                    // Validate Grade
                    // -------------------------------------------------

                    if (string.IsNullOrWhiteSpace(item.Grade))
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Grade is required for course ID {item.CourseId}."
                        });
                    }

                    string grade = item.Grade.Trim().ToUpperInvariant();

                    if (!validGrades.Contains(grade))
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Invalid grade '{item.Grade}' for course ID {item.CourseId}."
                        });
                    }

                    // -------------------------------------------------
                    // Validate Institute
                    // -------------------------------------------------

                    if (string.IsNullOrWhiteSpace(item.Institute))
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Institute is required for course ID {item.CourseId}."
                        });
                    }

                    string institute = item.Institute.Trim();

                    if (institute.Length > 150)
                    {
                        return BadRequest(new
                        {
                            message =
                                "Institute name cannot exceed 150 characters."
                        });
                    }

                    // -------------------------------------------------
                    // Validate Previous Teacher
                    // -------------------------------------------------

                    if (string.IsNullOrWhiteSpace(item.PreviousTeacher))
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Previous teacher is required for course ID {item.CourseId}."
                        });
                    }

                    string previousTeacher = item.PreviousTeacher.Trim();

                    if (previousTeacher.Length > 150)
                    {
                        return BadRequest(new
                        {
                            message =
                                "Previous teacher name cannot exceed 150 characters."
                        });
                    }

                    // -------------------------------------------------
                    // Validate Study Year (Optional)
                    // -------------------------------------------------

                    if (item.StudyYear.HasValue &&
                        (item.StudyYear.Value < 1900 ||
                         item.StudyYear.Value > DateTime.Now.Year))
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Invalid study year for course ID {item.CourseId}."
                        });
                    }

                    // -------------------------------------------------
                    // Validate Hourly Rate
                    // -------------------------------------------------

                    if (item.HourlyRate <= 0)
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Hourly rate must be greater than zero for course ID {item.CourseId}."
                        });
                    }

                    // =================================================
                    // 6. Find Course
                    // =================================================

                    var course = await db.Courses
                        .FirstOrDefaultAsync(c =>
                            c.CourseId == item.CourseId);

                    if (course == null)
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Course with ID {item.CourseId} not found."
                        });
                    }

                    // =================================================
                    // 7. Get Admin Minimum and Maximum Rate
                    // =================================================

                    // [FRIEND-B3] Visiting and Non-Visiting tutors can have different ranges
                    var range = HouseofTutor.Services.FeeRangeHelper.ResolveApplicableRange(course, tutor.TeachingMode);
                    if (range == null)
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Hourly rate range is not configured for {course.CourseTitle}."
                        });
                    }

                    decimal minRate = range.Value.Min;

                    decimal maxRate = range.Value.Max;

                    // =================================================
                    // 8. Validate Admin Rate Configuration
                    // =================================================

                    if (minRate <= 0 || maxRate <= 0 ||
                        minRate > maxRate)
                    {
                        return BadRequest(new
                        {
                            message =
                                $"Invalid hourly rate configuration for {course.CourseTitle}."
                        });
                    }

                    // =================================================
                    // 9. Validate Tutor Hourly Rate
                    // =================================================

                    if (item.HourlyRate < minRate ||
                        item.HourlyRate > maxRate)
                    {
                        return BadRequest(new
                        {
                            message =
                                $"You can set hourly rate between Rs. {minRate:0.##} and Rs. {maxRate:0.##} for {course.CourseTitle}.",

                            courseId = course.CourseId,
                            courseTitle = course.CourseTitle,
                            minRate,
                            maxRate,
                            enteredRate = item.HourlyRate
                        });
                    }

                    // =================================================
                    // 10. Validate Programming Subject
                    // =================================================

                    int? languageId = null;

                    bool? labCompleted = null;

                    // [FRIEND-B1] the admin marks programming and lab courses
                    if (course.HasLabComponent)
                        labCompleted = item.LabCompleted ?? false;

                    if (course.IsProgramming)
                    {

                        string programmingLanguageInput =
                            item.ProgrammingLanguage?.Trim() ?? "";

                        if (string.IsNullOrWhiteSpace(
                                programmingLanguageInput))
                        {
                            return BadRequest(new
                            {
                                message =
                                    $"Programming language is required for {course.CourseTitle}."
                            });
                        }

                        string languageName =
                            programmingLanguageInput;

                        if (languageName.Length > 100)
                        {
                            return BadRequest(new
                            {
                                message =
                                    "Programming language cannot exceed 100 characters."
                            });
                        }

                        // Find existing programming language
                        var programmingLanguage =
                            await db.ProgrammingLanguages
                                .FirstOrDefaultAsync(l =>
                                    l.LanguageName == languageName &&
                                    l.Status == true);

                        if (programmingLanguage == null)
                        {
                            return BadRequest(new
                            {
                                message =
                                    $"Programming language '{languageName}' does not exist or is inactive. Please select a valid language."
                            });
                        }

                        languageId = programmingLanguage.LanguageId;
                    }

                    // =================================================
                    // 11. Check Existing Tutor Course
                    // =================================================

                    bool exists = await db.TutorCourses
                        .AnyAsync(tc =>
                            tc.TutorId == tutor.TutorId &&
                            tc.CourseId == item.CourseId);

                    if (exists)
                    {
                        skipped++;
                        continue;
                    }

                    // [FRIEND-B1: Compulsory transcript]
                    var transcript = item.TranscriptFile;

                    if (transcript == null || transcript.Length == 0)
                    {
                        return BadRequest(new
                        {
                            message = $"Transcript is required for {course.CourseTitle}."
                        });
                    }

                    var extension = Path.GetExtension(transcript.FileName).ToLowerInvariant();

                    if (!new[] { ".pdf", ".jpg", ".jpeg", ".png" }.Contains(extension) ||
                        transcript.Length > 10 * 1024 * 1024)
                    {
                        return BadRequest(new
                        {
                            message = "The transcript must be a PDF, JPG or PNG file up to 10 MB."
                        });
                    }

                    transcripts.Add((item.CourseId, transcript));

                    // =================================================
                    // 12. Save Tutor Course
                    // =================================================

                    var tutorCourse = new TutorCourse
                    {
                        TutorId = tutor.TutorId,

                        CourseId = item.CourseId,

                        Grade = grade,

                        Institute = institute,

                        // NULL when the course has no lab
                        LabCompleted = labCompleted,

                        // Default verification status
                        GradeVerificationStatus = "Pending"
                    };

                    db.TutorCourses.Add(tutorCourse);

                    // =================================================
                    // 13. Save Tutor Hourly Rate
                    // =================================================

                    var tutorCourseRate = new TutorCourseRate
                    {
                        TutorId = tutor.TutorId,

                        CourseId = item.CourseId,

                        HourlyRate = item.HourlyRate,

                        AdminSetMinHourlyRate = minRate,

                        AdminSetMaxHourlyRate = maxRate
                    };

                    db.TutorCourseRates.Add(tutorCourseRate);

                    // =================================================
                    // 14. Save Previous Teacher
                    // =================================================

                    var previousTeachers = new TutorPreviousTeacher
                    {
                        TutorId = tutor.TutorId,

                        TeacherName = previousTeacher,

                        Institute = institute,

                        CourseId = item.CourseId,

                        StudyYear = item.StudyYear,

                        Description = null
                    };

                    db.TutorPreviousTeachers.Add(previousTeachers);

                    // =================================================
                    // 15. Save Programming Language
                    // =================================================

                    if (languageId.HasValue)
                    {
                        var tutorCourseLanguage =
                            new TutorCourseProgrammingLanguage
                            {
                                TutorId = tutor.TutorId,

                                CourseId = item.CourseId,

                                LanguageId = languageId.Value
                            };

                        db.TutorCourseProgrammingLanguages.Add(
                            tutorCourseLanguage);
                    }

                    added++;
                }

                // =====================================================
                // 16. Check If Any Course Was Added
                // =====================================================

                if (added == 0)
                {
                    return BadRequest(new
                    {
                        message =
                            "No new courses were added. The selected courses may already exist.",

                        added,
                        skipped
                    });
                }

                // =====================================================
                // 17. Save All Changes
                // =====================================================

                // [FRIEND-B1] store the transcripts for the admin to verify
                var folder = Path.Combine(
                    env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot"),
                    "uploads", "tutor-course-transcripts");
                Directory.CreateDirectory(folder);

                foreach (var (courseId, file) in transcripts)
                {
                    var name = Guid.NewGuid().ToString("N") +
                        Path.GetExtension(file.FileName).ToLowerInvariant();
                    var path = Path.Combine(folder, name);
                    savedFiles.Add(path);

                    await using (var stream = System.IO.File.Create(path))
                        await file.CopyToAsync(stream);

                    db.TutorCourseEvidences.Add(new TutorCourseEvidence
                    {
                        TutorId = tutor.TutorId,
                        CourseId = courseId,
                        EvidenceType = "Transcript",
                        FileName = Path.GetFileName(file.FileName),
                        FilePath = $"/uploads/tutor-course-transcripts/{name}",
                        UploadedDate = DateTime.Now,
                        VerificationStatus = "Pending"
                    });
                }

                await db.SaveChangesAsync();

                // =====================================================
                // 18. Commit Transaction
                // =====================================================

                await transaction.CommitAsync();

                // =====================================================
                // 19. Success Response
                // =====================================================

                return Ok(new
                {
                    message = "Courses added successfully.",

                    added,

                    skipped
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                foreach (var path in savedFiles.Where(System.IO.File.Exists))
                    System.IO.File.Delete(path);

                return StatusCode(500, new
                {
                    message = "Error adding tutor courses.",

                    error =
                        ex.InnerException?.Message ?? ex.Message
                });
            }
        }


        [Authorize]
        [HttpGet("my-courses")]
        public async Task<IActionResult> GetTutorCourses()
        {
            try
            {
                // 1. Get logged-in user ID from JWT token
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null ||
                    !int.TryParse(userIdClaim.Value, out int userId))
                {
                    return Unauthorized(new
                    {
                        message = "Invalid token."
                    });
                }

                // 2. Find tutor
                var tutor = await db.Tutors
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                {
                    return NotFound(new
                    {
                        message = "Tutor not found."
                    });
                }

                // 3. Get all enrolled courses with related information
                var courses = await (
                    from tc in db.TutorCourses

                    join c in db.Courses
                        on tc.CourseId equals c.CourseId

                    // Left join: Tutor Course Rate
                    join rate in db.TutorCourseRates
                        on new { tc.TutorId, tc.CourseId }
                        equals new { rate.TutorId, rate.CourseId }
                        into rates

                    from rate in rates.DefaultIfEmpty()

                    where tc.TutorId == tutor.TutorId

                    select new
                    {
                        // Course Information
                        course_id = c.CourseId,
                        course_name = c.CourseTitle,

                        // Tutor Course Information
                        grade = tc.Grade,
                        institute = tc.Institute,

                        // Hourly Rate
                        hourly_rate = rate != null
                            ? rate.HourlyRate
                            : 0,

                        // Previous Teacher Information
                        previous_teacher = db.TutorPreviousTeachers
                            .Where(p =>
                                p.TutorId == tc.TutorId &&
                                p.CourseId == tc.CourseId)
                            .Select(p => p.TeacherName)
                            .FirstOrDefault(),

                        previous_teacher_institute = db.TutorPreviousTeachers
                            .Where(p =>
                                p.TutorId == tc.TutorId &&
                                p.CourseId == tc.CourseId)
                            .Select(p => p.Institute)
                            .FirstOrDefault(),

                        study_year = db.TutorPreviousTeachers
                            .Where(p =>
                                p.TutorId == tc.TutorId &&
                                p.CourseId == tc.CourseId)
                            .Select(p => p.StudyYear)
                            .FirstOrDefault(),

                        previous_teacher_description = db.TutorPreviousTeachers
                            .Where(p =>
                                p.TutorId == tc.TutorId &&
                                p.CourseId == tc.CourseId)
                            .Select(p => p.Description)
                            .FirstOrDefault(),

                        // Programming Subject Information
                        is_programming_subject = db.TutorCourseProgrammingLanguages
                            .Any(p =>
                                p.TutorId == tc.TutorId &&
                                p.CourseId == tc.CourseId),

                        programming_language = (
                            from tcp in db.TutorCourseProgrammingLanguages

                            join pl in db.ProgrammingLanguages
                                on tcp.LanguageId equals pl.LanguageId

                            where tcp.TutorId == tc.TutorId
                                  && tcp.CourseId == tc.CourseId

                            select pl.LanguageName
                        ).FirstOrDefault(),

                        // Lab Information
                        lab_completed = tc.LabCompleted,

                        // Grade Verification Information
                        grade_verification_status = tc.GradeVerificationStatus,
                        verified_by = tc.VerifiedBy,
                        verified_date = tc.VerifiedDate,
                        verification_remarks = tc.VerificationRemarks
                    }
                ).ToListAsync();

                // 4. Return response
                return Ok(new
                {
                    message = "Tutor courses retrieved successfully.",
                    total_courses = courses.Count,
                    courses = courses
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "An error occurred while retrieving tutor courses.",
                    error = ex.Message
                });
            }
        }
        //[Authorize]
        //[HttpGet("my-courses")]
        //public async Task<IActionResult> GetTutorCourses()
        //{
        //    var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

        //    if (userIdClaim == null)
        //        return Unauthorized(new { message = "Invalid token." });

        //    int userId = int.Parse(userIdClaim.Value);

        //    var tutor = await db.Tutors
        //        .FirstOrDefaultAsync(t => t.UserId == userId);

        //    if (tutor == null)
        //        return NotFound(new { message = "Tutor not found." });

        //    var courses = await (
        //        from tc in db.TutorCourses
        //        join c in db.Courses
        //            on tc.CourseId equals c.CourseId
        //        join r in db.TutorCourseRates
        //            on new { tc.TutorId, tc.CourseId }
        //            equals new { r.TutorId, r.CourseId }
        //            into rates
        //        from r in rates.DefaultIfEmpty() // Left Join
        //        where tc.TutorId == tutor.TutorId
        //        select new
        //        {
        //            course_id = c.CourseId,
        //            course_name = c.CourseTitle,
        //            grade = tc.Grade,
        //            hourly_rate = r != null ? r.HourlyRate : 0,
        //            institute = tc.Institute
        //        }
        //    ).ToListAsync();

        //    return Ok(courses);
        //}
        [Authorize]
        [HttpGet("my-profile")]
        public async Task<IActionResult> GetTutorProfile()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null)
                    return Unauthorized(new { message = "Invalid token" });

                int userId = int.Parse(userIdClaim.Value);

                var tutor = await db.Tutors
                    .Where(t => t.UserId == userId)
                    .Select(t => new
                    {
                        full_name = t.User.FullName,
                        email = t.User.Email,
                        cnic = t.User.Cnic,
                        phone = t.User.Phone,
                        experience = t.Experience,
                        qualification = t.Qualification,
                        radius = t.Radius,
                        teach_outside_radius = t.TeachOutsideRadius, // [MARYAM-M6]
                        maximum_extended_radius = t.MaximumExtendedRadius,
                        // [FRIEND-B1] used by the edit profile form
                        teaching_mode = t.TeachingMode,
                        location = t.Location,
                        latitude = t.Latitude,
                        longitude = t.Longitude
                    })
                    .FirstOrDefaultAsync();

                if (tutor == null)
                    return NotFound(new { message = "Tutor not found" });

                return Ok(tutor);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Internal server error",
                    error = ex.Message
                });
            }
        }

        // STUDENT PROFILE API
        [Authorize]
        [HttpGet("student-profile/{studentId}")]
        public async Task<IActionResult> GetStudentProfile(int studentId)
        {
            try
            {
                // Debug Check
                Console.WriteLine($"Student ID Received: {studentId}");

                var studentData = await db.Students
                    .Include(s => s.User)
                    .Where(s => s.StudentId == studentId)
                    .Select(s => new
                    {
                        student_id = s.StudentId,

                        full_name = s.User.FullName,

                        email = s.User.Email,

                        cnic = s.User.Cnic,

                        phone = s.User.Phone,

                        //gender = s.User.Gender,

                        //address = s.User.Address,

                        //profile_image = s.User.ProfileImage,

                        location = s.Location,

                        latitude = s.Latitude,

                        longitude = s.Longitude,

                        //created_at = s.User.CreatedAt
                    })
                    .FirstOrDefaultAsync();

                if (studentData == null)
                {
                    return NotFound(new
                    {
                        message = "Student not found"
                    });
                }

                return Ok(studentData);
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // TUTOR TODAY CLASSES API METHOD
        [Authorize]
        [HttpGet("today-classes")]
        public async Task<IActionResult> GetTodayClasses()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null)
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Invalid token"
                    });
                }

                int userId = Convert.ToInt32(userIdClaim.Value);

                var tutor = await db.Tutors
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Tutor not found"
                    });
                }

                var today = DateOnly.FromDateTime(DateTime.Today);

                var classes = await (
                    from r in db.Requests

                    join s in db.Students
                        on r.StudentId equals s.StudentId

                    join su in db.Users
                        on s.UserId equals su.UserId

                    join c in db.Courses
                        on r.CourseId equals c.CourseId

                    where r.TutorId == tutor.TutorId
                          && r.Status == "Accepted"
                          && r.ClassDate == today
                          && r.StudyGroupId == null // [TASK-13] group classes are on the Groups page

                    orderby r.Time

                    select new
                    {
                        request_id = r.RequestId,
                        student_id = s.StudentId,
                        student_name = su.FullName,
                        course_id = c.CourseId,
                        course_name = c.CourseTitle,
                        class_date = r.ClassDate,
                        day = r.Day,
                        time = r.Time,
                        request_type = r.RequestType,
                        status = r.Status,
                        request_date = r.RequestDate
                    }
                ).ToListAsync();

                return Ok(new
                {
                    success = true,
                    message = "Today's classes fetched successfully",
                    data = classes
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // TUTOR ALL CLASSES API METHOD
        [Authorize]
        [HttpGet("all-classes")]
        public async Task<IActionResult> GetAllClasses()
        {
            try
            {
                // Get Logged In User ID
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null)
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Invalid token"
                    });
                }

                int userId = Convert.ToInt32(userIdClaim.Value);

                // Find Tutor
                var tutor = await db.Tutors
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Tutor not found"
                    });
                }

                // Fetch All Classes
                var classes = await (
                    from r in db.Requests

                    join s in db.Students
                        on r.StudentId equals s.StudentId

                    join su in db.Users
                        on s.UserId equals su.UserId

                    join c in db.Courses
                        on r.CourseId equals c.CourseId

                    where r.TutorId == tutor.TutorId
                          && r.Status == "Accepted"
                          && r.StudyGroupId == null // [TASK-13] group classes are on the Groups page

                    orderby r.ClassDate descending, r.Time

                    select new
                    {
                        request_id = r.RequestId,

                        student_id = s.StudentId,

                        student_name = su.FullName,

                        course_id = c.CourseId,

                        course_name = c.CourseTitle,

                        class_date = r.ClassDate,

                        day = r.Day,

                        time = r.Time,

                        request_type = r.RequestType,

                        status = r.Status,

                        request_date = r.RequestDate
                    }
                ).ToListAsync();

                return Ok(new
                {
                    success = true,
                    message = "All classes fetched successfully",
                    data = classes
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }


        // ============================================================
        // 1. GET ALL AVAILABLE SLOTS FOR RE-SCHEDULE / PRE-SCHEDULE
        // ============================================================

        [HttpGet("available-slots/{requestId}/{requestType}")]
        public async Task<IActionResult> GetAvailableRescheduleSlots(int requestId, string requestType)
        {
            try
            {
                // STEP 1: GET ORIGINAL REQUEST

                var request = await db.Requests
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x => x.RequestId == requestId);

                if (request == null)
                {
                    return NotFound(new
                    {
                        message = "Original class not found."
                    });
                }

                if (!request.ClassDate.HasValue)
                {
                    return BadRequest(new
                    {
                        message = "Original class date is missing."
                    });
                }

                // STEP 2: VALIDATE REQUEST TYPE

                if (string.IsNullOrWhiteSpace(requestType))
                {
                    return BadRequest(new
                    {
                        message = "Request type is required."
                    });
                }

                requestType = requestType.Trim();

                bool isReschedule = requestType.Equals(
                    "Reschedule",
                    StringComparison.OrdinalIgnoreCase);

                bool isPreschedule = requestType.Equals(
                    "Preschedule",
                    StringComparison.OrdinalIgnoreCase);

                if (!isReschedule && !isPreschedule)
                {
                    return BadRequest(new
                    {
                        message = "Request type must be Reschedule or Preschedule."
                    });
                }

                // STEP 3: GET ORIGINAL DATE AND DAY

                DateOnly originalDate = request.ClassDate.Value;

                DateOnly today = DateOnly.FromDateTime(DateTime.Today);

                string originalDay = NormalizeDay(
                    originalDate.DayOfWeek.ToString());

                // STEP 4-9: FIND AVAILABLE SLOTS
                // (logic extracted to FindRescheduleSlotsAsync)

                var availableSlots = await FindRescheduleSlotsAsync(
                    request,
                    isReschedule);

                // STEP 10: RETURN RESULT

                return Ok(new
                {
                    requestId = request.RequestId,
                    requestType = requestType,
                    originalClassDate = originalDate,
                    originalDay = originalDate.DayOfWeek.ToString(),
                    totalAvailableSlots = availableSlots.Count,
                    availableSlots
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error getting available slots.",
                    error = ex.Message
                });
            }
        }

        // ============================================================
        // HELPER: FIND AVAILABLE RESCHEDULE / PRESCHEDULE SLOTS
        // ============================================================

        private async Task<List<AvailableSlotDto>> FindRescheduleSlotsAsync(
            Request request,
            bool isReschedule)
        {
            DateOnly originalDate = request.ClassDate!.Value;

            DateOnly today = DateOnly.FromDateTime(DateTime.Today);

            string originalDay = NormalizeDay(
                originalDate.DayOfWeek.ToString());

            // TUTOR SCHEDULES
            var tutorSchedules = await db.Schedules
                .AsNoTracking()
                .Where(x => x.TutorId == request.TutorId)
                .ToListAsync();

            // STUDENT SCHEDULES
            var studentSchedules = await db.StudentSchedules
                .AsNoTracking()
                .Where(x => x.StudentId == request.StudentId)
                .ToListAsync();

            if (!tutorSchedules.Any() || !studentSchedules.Any())
                return new List<AvailableSlotDto>();

            // ACCEPTED CLASSES (exclude the original request itself)
            var bookedRequests = await db.Requests
                .AsNoTracking()
                .Where(x =>
                    x.Status == "Accepted" &&
                    x.RequestId != request.RequestId &&
                    (
                        x.TutorId == request.TutorId ||
                        x.StudentId == request.StudentId
                    ))
                .ToListAsync();

            // COMMON WEEKDAY + TIME SLOTS
            var matchingSlots = new List<(string Day, string Time)>();

            foreach (var tutorSlot in tutorSchedules)
            {
                if (NormalizeDay(tutorSlot.Day) != originalDay)
                    continue;

                if (!studentSchedules.Any(s =>
                        NormalizeDay(s.Day) == originalDay &&
                        NormalizeTime(s.Time) ==
                            NormalizeTime(tutorSlot.Time)))
                    continue;

                if (matchingSlots.Any(s =>
                        NormalizeTime(s.Time) ==
                        NormalizeTime(tutorSlot.Time)))
                    continue;

                matchingSlots.Add((
                    originalDay,
                    tutorSlot.Time
                ));
            }

            if (!matchingSlots.Any())
                return new List<AvailableSlotDto>();

            // GENERATE CANDIDATE DATES
            // Scan a wide window (120 days) instead of only a few
            // occurrences, so free dates beyond a fully-booked
            // weekly series are still found.

            var availableSlots = new List<AvailableSlotDto>();

            DateOnly scanStart;
            DateOnly scanEnd;

            if (isReschedule)
            {
                // Re-schedule: scan forward from the original date
                // (or today) up to 120 days ahead.

                DateOnly anchorDate =
                    originalDate > today ? originalDate : today;

                scanStart = anchorDate.AddDays(1);

                scanEnd = today.AddDays(120);
            }
            else
            {
                // Pre-schedule: scan backward from the day before the
                // original date, but never before today.

                scanStart = today;

                scanEnd = originalDate.AddDays(-1);
            }

            for (
                DateOnly currentDate = scanStart;
                currentDate <= scanEnd && availableSlots.Count < 8;
                currentDate = currentDate.AddDays(1))
            {
                // Only the original class weekday is allowed.
                if (
                    NormalizeDay(currentDate.DayOfWeek.ToString())
                    != originalDay)
                {
                    continue;
                }

                foreach (var slot in matchingSlots)
                {
                    if (availableSlots.Count >= 8)
                        break;

                    // CHECK TUTOR AVAILABILITY
                    if (!tutorSchedules.Any(t =>
                            NormalizeDay(t.Day) == slot.Day &&
                            NormalizeTime(t.Time) ==
                                NormalizeTime(slot.Time)))
                        continue;

                    // CHECK STUDENT AVAILABILITY
                    if (!studentSchedules.Any(s =>
                            NormalizeDay(s.Day) == slot.Day &&
                            NormalizeTime(s.Time) ==
                                NormalizeTime(slot.Time)))
                        continue;

                    // CHECK ACCEPTED CLASS CONFLICTS
                    if (bookedRequests.Any(x =>
                            x.ClassDate == currentDate &&
                            NormalizeTime(x.Time) ==
                                NormalizeTime(slot.Time)))
                        continue;

                    // PREVENT DUPLICATES
                    if (availableSlots.Any(x =>
                            DateOnly.FromDateTime(x.ClassDate) ==
                                currentDate &&
                            NormalizeTime(x.Time) ==
                                NormalizeTime(slot.Time)))
                        continue;

                    // ADD AVAILABLE SLOT
                    availableSlots.Add(new AvailableSlotDto
                    {
                        Day = currentDate.DayOfWeek.ToString(),
                        Time = slot.Time,
                        ClassDate =
                            currentDate.ToDateTime(TimeOnly.MinValue)
                    });
                }
            }

            return availableSlots
                .OrderBy(x => x.ClassDate)
                .ThenBy(x => x.Time)
                .ToList();
        }

        // ============================================================
        // AUTO RE-SCHEDULE (Tutor Today Classes)
        // ============================================================

        [HttpPost("reschedule")]
        public async Task<IActionResult> Reschedule(
            [FromBody] RescheduleRequestIdDto dto)
        {
            try
            {
                // STEP 1: GET ORIGINAL REQUEST

                var request = await db.Requests
                    .FirstOrDefaultAsync(x =>
                        x.RequestId == dto.RequestId);

                if (request == null)
                    return NotFound(new
                    {
                        message = "Original class not found."
                    });

                if (!request.ClassDate.HasValue)
                    return BadRequest(new
                    {
                        message = "Original class date is missing."
                    });

                if (request.Status != "Accepted")
                    return BadRequest(new
                    {
                        message = "Only accepted (upcoming) classes can be rescheduled or pre-scheduled."
                    });

                // STEP 2: FIND A FREE SLOT

                var availableSlots = await FindRescheduleSlotsAsync(
                    request,
                    true);

                if (availableSlots.Count == 0)
                {
                    // NO FREE SLOT -> ask for manual scheduling
                    return Ok(new
                    {
                        success = true,
                        autoScheduled = false,
                        manualRequired = true,
                        message =
                            "No common free slot was found. Please select a day, time and date."
                    });
                }

                // STEP 3: AUTO-PICK THE EARLIEST FREE SLOT

                var slot = availableSlots.First();

                DateOnly originalDate = request.ClassDate.Value;

                DateOnly newDate =
                    DateOnly.FromDateTime(slot.ClassDate);

                // STEP 4: CREATE THE RE-SCHEDULE REQUEST

                var newRequest = new Request
                {
                    StudentId = request.StudentId,

                    TutorId = request.TutorId,

                    CourseId = request.CourseId,

                    Day = originalDate.DayOfWeek.ToString(),

                    Time = slot.Time,

                    ClassDate = newDate,

                    OriginalClassDate = originalDate,

                    Status = "RequestedByTutor",

                    RequestType = "Reschedule",

                    ParentRequestId = request.RequestId,

                    RequestDate = DateTime.Now,

                    LearningMode = request.LearningMode,

                    LearningDuration = request.LearningDuration,

                    LearningDurationUnit = request.LearningDurationUnit,

                    RequestGroupId = request.RequestGroupId,

                    TutorSequence = request.TutorSequence,

                    StudyGroupId = request.StudyGroupId
                };

                // SUPERSEDED ORIGINAL CLASS (no duplicate count)
                request.Status = "Rescheduled";

                db.Requests.Add(newRequest);

                await db.SaveChangesAsync();

                // STEP 5: RESPONSE

                return Ok(new
                {
                    success = true,

                    autoScheduled = true,

                    message = "Class rescheduled successfully.",

                    data = new
                    {
                        Day = slot.Day,

                        Time = slot.Time,

                        ClassDate =
                            newDate.ToDateTime(TimeOnly.MinValue)
                    }
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error rescheduling class.",
                    error = ex.Message
                });
            }
        }

        // ============================================================
        // MANUAL RE-SCHEDULE (Tutor Today Classes fallback)
        // ============================================================

        [HttpPost("manual-schedule")]
        public async Task<IActionResult> ManualSchedule(
            [FromBody] ManualScheduleDto dto)
        {
            try
            {
                // STEP 1: GET ORIGINAL REQUEST

                var request = await db.Requests
                    .FirstOrDefaultAsync(x =>
                        x.RequestId == dto.RequestId);

                if (request == null)
                    return NotFound(new
                    {
                        message = "Original class not found."
                    });

                if (!request.ClassDate.HasValue)
                    return BadRequest(new
                    {
                        message = "Original class date is missing."
                    });

                if (request.Status != "Accepted")
                    return BadRequest(new
                    {
                        message = "Only accepted (upcoming) classes can be rescheduled or pre-scheduled."
                    });

                // STEP 2: VALIDATE INPUTS

                if (string.IsNullOrWhiteSpace(dto.Day) ||
                    string.IsNullOrWhiteSpace(dto.Time) ||
                    dto.ClassDate == null)
                {
                    return BadRequest(new
                    {
                        message = "Day, time and class date are required."
                    });
                }

                DateOnly originalDate = request.ClassDate.Value;

                DateOnly newDate =
                    DateOnly.FromDateTime(dto.ClassDate.Value);

                DateOnly today =
                    DateOnly.FromDateTime(DateTime.Today);

                string requestType =
                    (dto.RequestType ?? "Reschedule").Trim();

                bool isReschedule = requestType.Equals(
                    "Reschedule",
                    StringComparison.OrdinalIgnoreCase);

                if (isReschedule)
                {
                    if (newDate <= today || newDate <= originalDate)
                        return BadRequest(new
                        {
                            message =
                                "Rescheduled date must be after today and the original class date."
                        });
                }
                else
                {
                    if (newDate < today)
                        return BadRequest(new
                        {
                            message =
                                "You cannot select a date in the past."
                        });

                    if (newDate >= originalDate)
                        return BadRequest(new
                        {
                            message =
                                "Pre-scheduled date must be before the original class date."
                        });
                }

                string expectedDay =
                    NormalizeDay(originalDate.DayOfWeek.ToString());

                if (
                    NormalizeDay(newDate.DayOfWeek.ToString())
                    != expectedDay)
                {
                    return BadRequest(new
                    {
                        message =
                            "Selected date must have the same weekday as the original class."
                    });
                }

                if (NormalizeDay(dto.Day) != expectedDay)
                {
                    return BadRequest(new
                    {
                        message =
                            "Selected day does not match the original class weekday."
                    });
                }

                // STEP 3: CHECK AVAILABILITY

                var tutorSchedules = await db.Schedules
                    .AsNoTracking()
                    .Where(x => x.TutorId == request.TutorId)
                    .ToListAsync();

                var studentSchedules = await db.StudentSchedules
                    .AsNoTracking()
                    .Where(x => x.StudentId == request.StudentId)
                    .ToListAsync();

                bool tutorAvailable = tutorSchedules.Any(x =>
                    NormalizeDay(x.Day) == expectedDay &&
                    NormalizeTime(x.Time) == NormalizeTime(dto.Time)
                );

                bool studentAvailable = studentSchedules.Any(x =>
                    NormalizeDay(x.Day) == expectedDay &&
                    NormalizeTime(x.Time) == NormalizeTime(dto.Time)
                );

                if (!tutorAvailable || !studentAvailable)
                {
                    return BadRequest(new
                    {
                        message =
                            "Selected slot is not available for both tutor and student."
                    });
                }

                // STEP 4: CHECK ACCEPTED CLASS CONFLICT

                var bookedRequests = await db.Requests
                    .AsNoTracking()
                    .Where(x =>
                        x.Status == "Accepted" &&
                        x.RequestId != request.RequestId &&
                        x.ClassDate == newDate &&
                        (
                            x.TutorId == request.TutorId ||
                            x.StudentId == request.StudentId
                        ))
                    .ToListAsync();

                if (bookedRequests.Any(x =>
                        NormalizeTime(x.Time) ==
                        NormalizeTime(dto.Time)))
                {
                    return BadRequest(new
                    {
                        message = "Selected slot is already booked."
                    });
                }

                // STEP 5: CREATE THE REQUEST

                var newRequest = new Request
                {
                    StudentId = request.StudentId,

                    TutorId = request.TutorId,

                    CourseId = request.CourseId,

                    Day = originalDate.DayOfWeek.ToString(),

                    Time = dto.Time,

                    ClassDate = newDate,

                    OriginalClassDate = originalDate,

                    Status = "RequestedByTutor",

                    RequestType = isReschedule ?
                        "Reschedule" :
                        "Preschedule",

                    ParentRequestId = request.RequestId,

                    RequestDate = DateTime.Now,

                    LearningMode = request.LearningMode,

                    LearningDuration = request.LearningDuration,

                    LearningDurationUnit = request.LearningDurationUnit,

                    RequestGroupId = request.RequestGroupId,

                    TutorSequence = request.TutorSequence,

                    StudyGroupId = request.StudyGroupId
                };

                // SUPERSEDED ORIGINAL CLASS (no duplicate count)
                request.Status = "Rescheduled";

                db.Requests.Add(newRequest);

                await db.SaveChangesAsync();

                // STEP 6: RESPONSE

                return Ok(new
                {
                    success = true,
                    message =
                        "Schedule request sent to student successfully."
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error creating manual schedule request.",
                    error = ex.Message
                });
            }
        }

        // ============================================================
        // 2. CREATE RE-SCHEDULE REQUEST
        // ============================================================

        [HttpPost("create-reschedule")]
        public async Task<IActionResult> CreateReschedule([FromBody] RescheduleRequestDto dto)
        {
            try
            {
                // ==========================================
                // STEP 1: GET ORIGINAL REQUEST
                // ==========================================

                var oldRequest = await db.Requests
                    .FirstOrDefaultAsync(x =>
                        x.RequestId == dto.ParentRequestId);

                if (oldRequest == null)
                    return NotFound("Original class not found.");

                if (!oldRequest.ClassDate.HasValue)
                    return BadRequest("Original class date is missing.");

                // Only an accepted (upcoming) class can be rescheduled or
                // pre-scheduled. Rescheduling a class that is already
                // "Complete" (held) or already superseded would create a
                // duplicate class and inflate the total classes to hold.
                if (oldRequest.Status != "Accepted")
                {
                    return BadRequest(
                        "Only accepted (upcoming) classes can be rescheduled or pre-scheduled.");
                }

                if (string.IsNullOrWhiteSpace(dto.Time) ||
                    string.IsNullOrWhiteSpace(dto.Day))
                {
                    return BadRequest("Day and time are required.");
                }

                DateOnly originalDate = oldRequest.ClassDate.Value;

                DateOnly newDate =
                    DateOnly.FromDateTime(dto.NewClassDate);

                string expectedDay =
                    NormalizeDay(originalDate.DayOfWeek.ToString());

                string selectedDay = NormalizeDay(dto.Day);
                string selectedTime = NormalizeTime(dto.Time);

                // ==========================================
                // STEP 2: VALIDATE DATE
                // ==========================================

                DateOnly today =
                    DateOnly.FromDateTime(DateTime.Today);

                if (newDate <= today || newDate <= originalDate)
                {
                    return BadRequest(
                        "Rescheduled date must be after today and the original class date.");
                }

                if (NormalizeDay(newDate.DayOfWeek.ToString()) != expectedDay)
                {
                    return BadRequest(
                        "Selected date must have the same weekday as the original class.");
                }

                if (selectedDay != expectedDay)
                {
                    return BadRequest(
                        "Selected day does not match the original class weekday.");
                }

                // ==========================================
                // STEP 3: GET TUTOR SCHEDULES
                // Tutor_Schedule
                // ==========================================

                var tutorSchedules = await db.Schedules
                    .AsNoTracking()
                    .Where(x => x.TutorId == oldRequest.TutorId)
                    .ToListAsync();

                // ==========================================
                // STEP 4: GET STUDENT SCHEDULES
                // Student_Schedule
                // ==========================================

                var studentSchedules = await db.StudentSchedules
                    .AsNoTracking()
                    .Where(x => x.StudentId == oldRequest.StudentId)
                    .ToListAsync();

                // ==========================================
                // STEP 5: CHECK TUTOR AVAILABILITY
                // C# MEMORY COMPARISON
                // NO StartDate / EndDate
                // ==========================================

                bool tutorAvailable = tutorSchedules.Any(x =>
                    NormalizeDay(x.Day) == selectedDay &&
                    NormalizeTime(x.Time) == selectedTime
                );

                // ==========================================
                // STEP 6: CHECK STUDENT AVAILABILITY
                // C# MEMORY COMPARISON
                // NO StartDate / EndDate
                // ==========================================

                bool studentAvailable = studentSchedules.Any(x =>
                    NormalizeDay(x.Day) == selectedDay &&
                    NormalizeTime(x.Time) == selectedTime
                );

                if (!tutorAvailable || !studentAvailable)
                {
                    return BadRequest(
                        "Selected slot is not available for both tutor and student.");
                }

                // ==========================================
                // STEP 7: CHECK ACCEPTED CLASS CONFLICT
                // ==========================================

                var bookedRequests = await db.Requests
                    .AsNoTracking()
                    .Where(x =>
                        x.Status == "Accepted" &&
                        x.ClassDate == newDate &&
                        (
                            x.TutorId == oldRequest.TutorId ||
                            x.StudentId == oldRequest.StudentId
                        ))
                    .ToListAsync();

                bool slotBusy = bookedRequests.Any(x =>
                    NormalizeTime(x.Time) == selectedTime
                );

                if (slotBusy)
                {
                    return BadRequest(
                        "Selected slot is already booked.");
                }

                // ==========================================
                // STEP 8: CHECK PENDING REQUEST
                // ==========================================

                bool pendingExists = await db.Requests.AnyAsync(x =>
                    x.ParentRequestId == dto.ParentRequestId &&
                    x.RequestType == "Reschedule" &&
                    (
                        x.Status == "Pending" ||
                        x.Status == "RequestedByTutor"
                    ));

                if (pendingExists)
                {
                    return BadRequest(
                        "A reschedule request is already pending.");
                }

                // ==========================================
                // STEP 9: CREATE NEW REQUEST
                // ==========================================

                var newRequest = new Request
                {
                    StudentId = oldRequest.StudentId,

                    TutorId = oldRequest.TutorId,

                    CourseId = oldRequest.CourseId,

                    Day = originalDate.DayOfWeek.ToString(),

                    Time = dto.Time,

                    ClassDate = newDate,

                    OriginalClassDate = originalDate,

                    Status = "RequestedByTutor",

                    RequestType = "Reschedule",

                    ParentRequestId = oldRequest.RequestId,

                    RequestDate = DateTime.Now,

                    LearningMode = oldRequest.LearningMode,

                    LearningDuration = oldRequest.LearningDuration,

                    LearningDurationUnit = oldRequest.LearningDurationUnit,

                    RequestGroupId = oldRequest.RequestGroupId,

                    TutorSequence = oldRequest.TutorSequence,

                    StudyGroupId = oldRequest.StudyGroupId
                };

                // SUPERSEDED ORIGINAL CLASS:
                // The original class is replaced by this new request.
                // Mark it "Rescheduled" so it is no longer counted as a
                // class to hold (prevents 16 -> 17 duplicate class bug).
                oldRequest.Status = "Rescheduled";

                db.Requests.Add(newRequest);

                await db.SaveChangesAsync();

                // ==========================================
                // STEP 10: RESPONSE
                // ==========================================

                return Ok(new
                {
                    message = "Reschedule request sent successfully.",

                    requestId = newRequest.RequestId,

                    parentRequestId = oldRequest.RequestId,

                    parent_status = oldRequest.Status,

                    originalClassDate = originalDate,

                    newClassDate = newDate,

                    day = newRequest.Day,

                    time = newRequest.Time,

                    status = newRequest.Status
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error creating reschedule request.",
                    error = ex.Message
                });
            }
        }

        // ============================================================
        // 3. CREATE PRE-SCHEDULE REQUEST
        // ============================================================

        [HttpPost("create-preschedule")]
        public async Task<IActionResult> CreatePreschedule([FromBody] RescheduleRequestDto dto)
        {
            try
            {
                // ==========================================
                // STEP 1: GET ORIGINAL REQUEST
                // ==========================================

                var oldRequest = await db.Requests
                    .FirstOrDefaultAsync(x =>
                        x.RequestId == dto.ParentRequestId);

                if (oldRequest == null)
                    return NotFound("Original class not found.");

                if (!oldRequest.ClassDate.HasValue)
                    return BadRequest("Original class date is missing.");

                // Only an accepted (upcoming) class can be rescheduled or
                // pre-scheduled. Rescheduling a class that is already
                // "Complete" (held) or already superseded would create a
                // duplicate class and inflate the total classes to hold.
                if (oldRequest.Status != "Accepted")
                {
                    return BadRequest(
                        "Only accepted (upcoming) classes can be rescheduled or pre-scheduled.");
                }

                if (string.IsNullOrWhiteSpace(dto.Time) ||
                    string.IsNullOrWhiteSpace(dto.Day))
                {
                    return BadRequest("Day and time are required.");
                }

                DateOnly originalDate = oldRequest.ClassDate.Value;

                DateOnly newDate =
                    DateOnly.FromDateTime(dto.NewClassDate);

                string expectedDay =
                    NormalizeDay(originalDate.DayOfWeek.ToString());

                string selectedDay = NormalizeDay(dto.Day);
                string selectedTime = NormalizeTime(dto.Time);

                // ==========================================
                // STEP 2: VALIDATE PRESCHEDULE DATE
                // ==========================================

                DateOnly today =
                    DateOnly.FromDateTime(DateTime.Today);

                if (newDate < today)
                {
                    return BadRequest(
                        "You cannot select a date in the past.");
                }

                if (newDate >= originalDate)
                {
                    return BadRequest(
                        "Pre-scheduled date must be before the original class date.");
                }

                if (NormalizeDay(newDate.DayOfWeek.ToString()) != expectedDay)
                {
                    return BadRequest(
                        "Selected date must have the same weekday as the original class.");
                }

                if (selectedDay != expectedDay)
                {
                    return BadRequest(
                        "Selected day does not match the original class weekday.");
                }

                // ==========================================
                // STEP 3: GET TUTOR SCHEDULES
                // Tutor_Schedule
                // ==========================================

                var tutorSchedules = await db.Schedules
                    .AsNoTracking()
                    .Where(x => x.TutorId == oldRequest.TutorId)
                    .ToListAsync();

                // ==========================================
                // STEP 4: GET STUDENT SCHEDULES
                // Student_Schedule
                // ==========================================

                var studentSchedules = await db.StudentSchedules
                    .AsNoTracking()
                    .Where(x => x.StudentId == oldRequest.StudentId)
                    .ToListAsync();

                // ==========================================
                // STEP 5: CHECK TUTOR AVAILABILITY
                // C# MEMORY COMPARISON
                // NO StartDate / EndDate
                // ==========================================

                bool tutorAvailable = tutorSchedules.Any(x =>
                    NormalizeDay(x.Day) == selectedDay &&
                    NormalizeTime(x.Time) == selectedTime
                );

                // ==========================================
                // STEP 6: CHECK STUDENT AVAILABILITY
                // C# MEMORY COMPARISON
                // NO StartDate / EndDate
                // ==========================================

                bool studentAvailable = studentSchedules.Any(x =>
                    NormalizeDay(x.Day) == selectedDay &&
                    NormalizeTime(x.Time) == selectedTime
                );

                if (!tutorAvailable || !studentAvailable)
                {
                    return BadRequest(
                        "Selected slot is not available for both tutor and student.");
                }

                // ==========================================
                // STEP 7: CHECK ACCEPTED CLASS CONFLICT
                // ==========================================

                var bookedRequests = await db.Requests
                    .AsNoTracking()
                    .Where(x =>
                        x.Status == "Accepted" &&
                        x.ClassDate == newDate &&
                        (
                            x.TutorId == oldRequest.TutorId ||
                            x.StudentId == oldRequest.StudentId
                        ))
                    .ToListAsync();

                bool slotBusy = bookedRequests.Any(x =>
                    NormalizeTime(x.Time) == selectedTime
                );

                if (slotBusy)
                {
                    return BadRequest(
                        "Selected slot is already booked.");
                }

                // ==========================================
                // STEP 8: CHECK DUPLICATE PENDING REQUEST
                // ==========================================

                bool pendingExists = await db.Requests.AnyAsync(x =>
                    x.ParentRequestId == dto.ParentRequestId &&
                    x.RequestType == "Preschedule" &&
                    (
                        x.Status == "Pending" ||
                        x.Status == "RequestedByTutor"
                    ));

                if (pendingExists)
                {
                    return BadRequest(
                        "A preschedule request is already pending.");
                }

                // ==========================================
                // STEP 9: CREATE NEW REQUEST
                // ==========================================

                var newRequest = new Request
                {
                    StudentId = oldRequest.StudentId,

                    TutorId = oldRequest.TutorId,

                    CourseId = oldRequest.CourseId,

                    Day = originalDate.DayOfWeek.ToString(),

                    Time = dto.Time,

                    ClassDate = newDate,

                    OriginalClassDate = originalDate,

                    Status = "RequestedByTutor",

                    RequestType = "Preschedule",

                    ParentRequestId = oldRequest.RequestId,

                    RequestDate = DateTime.Now,

                    LearningMode = oldRequest.LearningMode,

                    LearningDuration = oldRequest.LearningDuration,

                    LearningDurationUnit = oldRequest.LearningDurationUnit,

                    RequestGroupId = oldRequest.RequestGroupId,

                    TutorSequence = oldRequest.TutorSequence,

                    StudyGroupId = oldRequest.StudyGroupId
                };

                // SUPERSEDED ORIGINAL CLASS:
                // The original class is replaced by this new request.
                // Mark it "Rescheduled" so it is no longer counted as a
                // class to hold (prevents 16 -> 17 duplicate class bug).
                oldRequest.Status = "Rescheduled";

                db.Requests.Add(newRequest);

                await db.SaveChangesAsync();

                // ==========================================
                // STEP 10: RESPONSE
                // ==========================================

                return Ok(new
                {
                    message = "Preschedule request sent successfully.",

                    requestId = newRequest.RequestId,

                    parentRequestId = oldRequest.RequestId,

                    parent_status = oldRequest.Status,

                    originalClassDate = originalDate,

                    newClassDate = newDate,

                    day = newRequest.Day,

                    time = newRequest.Time,

                    status = newRequest.Status
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error creating preschedule request.",
                    error = ex.Message
                });
            }
        }


        //Complete the class
        [Authorize]
        [HttpPut("complete-class/{requestId}")]
        public async Task<IActionResult> CompleteClass(int requestId)
        {
            try
            {
                // STEP 1: Get logged-in tutor
                var userIdClaim =
                    User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

                if (!int.TryParse(userIdClaim, out int userId))
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Invalid user token."
                    });
                }

                var tutor = await db.Tutors
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Tutor not found."
                    });
                }

                // STEP 2: Find class
                var request = await db.Requests
                    .FirstOrDefaultAsync(r =>
                        r.RequestId == requestId);

                if (request == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Request not found."
                    });
                }

                // STEP 3: Verify class belongs to logged-in tutor
                if (request.TutorId != tutor.TutorId)
                {
                    return Forbid();
                }

                if (request.Status != "Accepted" &&
                    request.Status != "Complete")
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Only accepted classes can be marked completed."
                    });
                }

                // STEP 4: Mark this individual class completed
                request.Status = "Complete";

                RequestCoursePlan? plan = null;

                int completedClasses = 0;

                int totalClasses = 0;

                bool courseCompleted = false;

                // STEP 5: Find course plan
                if (request.RequestGroupId.HasValue)
                {
                    plan = await db.RequestCoursePlans
                        .FirstOrDefaultAsync(p =>
                            p.RequestGroupId ==
                            request.RequestGroupId.Value);
                }

                // STEP 6: Check all classes of this course
                if (plan != null)
                {
                    totalClasses = plan.TotalClasses;

                    var courseRequests = await db.Requests
                        .Where(r =>
                            r.RequestGroupId == request.RequestGroupId &&

                            r.StudentId == request.StudentId &&

                            r.TutorId == tutor.TutorId &&

                            r.CourseId == request.CourseId &&

                            r.Status != "Cancelled" &&

                            r.Status != "Rejected" &&

                            r.Status != "Rescheduled")
                        .ToListAsync();

                    completedClasses = courseRequests
                        .Count(r => r.Status == "Complete");

                    // STEP 7: Complete the entire course
                    if (courseRequests.Count >= plan.TotalClasses &&
                        completedClasses >= plan.TotalClasses)
                    {
                        plan.Status = "Completed";

                        plan.TargetEndDate =
                            request.ClassDate;

                        courseCompleted = true;
                    }
                }

                // STEP 8: Save changes
                await db.SaveChangesAsync();

                // STEP 9: Return response
                return Ok(new
                {
                    success = true,

                    message = courseCompleted
                        ? "Class completed. All required course classes are now completed."
                        : "Class marked as completed successfully.",

                    request_id = request.RequestId,

                    class_status = request.Status,

                    plan_id = plan?.PlanId,

                    plan_status = plan?.Status,

                    completed_classes = completedClasses,

                    total_classes = totalClasses,

                    remaining_classes = Math.Max(
                        0,
                        totalClasses - completedClasses
                    ),

                    course_completed = courseCompleted,

                    tutor_available = courseCompleted,

                    student_available = courseCompleted
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,

                    message = "Error completing class.",

                    error = ex.InnerException?.Message ?? ex.Message
                });
            }
        }

        // [TASK-11: Class attendance] START
        // Students of one class (group-class support):
        // one Request row = one student, so a class held for several students is several rows
        // of the SAME tutor, course, class date and time. A tutor cannot teach two different
        // sessions in the same slot, so those rows are one session. A normal 1-to-1 class
        // simply returns its single row.
        private async Task<List<Request>> GetClassStudents(Request request)
        {
            // [TASK-13] a single class is marked for its own student only
            if (request.StudyGroupId == null)
                return await db.Requests.Where(r => r.RequestId == request.RequestId).ToListAsync();

            return await db.Requests
                .Where(r =>
                    r.StudyGroupId == request.StudyGroupId &&
                    r.TutorId == request.TutorId &&
                    r.CourseId == request.CourseId &&
                    r.ClassDate == request.ClassDate &&
                    r.Time == request.Time &&
                    (r.Status == "Accepted" || r.Status == "Complete"))
                .OrderBy(r => r.RequestId)
                .ToListAsync();
        }

        // GET api/Tutor/class-report/{requestId}
        // Data for the "Topic + Present/Absent" window that opens when the tutor presses Complete.
        [Authorize]
        [HttpGet("class-report/{requestId}")]
        public async Task<IActionResult> GetClassReport(int requestId)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!int.TryParse(userIdClaim, out int userId))
                    return Unauthorized(new { success = false, message = "Invalid user token." });

                var tutor = await db.Tutors.AsNoTracking().FirstOrDefaultAsync(t => t.UserId == userId);
                if (tutor == null)
                    return NotFound(new { success = false, message = "Tutor not found." });

                var request = await db.Requests.AsNoTracking().FirstOrDefaultAsync(r => r.RequestId == requestId);
                if (request == null)
                    return NotFound(new { success = false, message = "Class not found." });

                if (request.TutorId != tutor.TutorId)
                    return StatusCode(403, new { success = false, message = "This class does not belong to you." });

                // [MESAM] one-to-one attendance is taken by visiting and non-visiting tutors
                bool attendanceEnabled = true;

                var mates = await GetClassStudents(request);
                var studentIds = mates.Select(m => m.StudentId).ToList();

                var names = await (
                    from s in db.Students
                    join u in db.Users on s.UserId equals u.UserId
                    where studentIds.Contains(s.StudentId)
                    select new { s.StudentId, u.FullName }
                ).ToListAsync();

                var courseTitle = await db.Courses
                    .Where(c => c.CourseId == request.CourseId)
                    .Select(c => c.CourseTitle)
                    .FirstOrDefaultAsync();

                return Ok(new
                {
                    success = true,
                    attendanceEnabled,
                    requestId = request.RequestId,
                    courseTitle,
                    classDate = request.ClassDate,
                    day = request.Day,
                    time = request.Time,
                    status = request.Status,
                    topicCovered = request.TopicCovered,
                    topics = await CourseTopicTitles(request.CourseId), // [TASK-11: Course topics] admin topic list of the course
                    // [MESAM] topics already taught to these students in other classes
                    covered = SplitTopics(await db.Requests.AsNoTracking()
                        .Where(r => r.TutorId == tutor.TutorId && r.CourseId == request.CourseId && r.Status == "Complete"
                                    && r.StudentId != null && studentIds.Contains(r.StudentId.Value)
                                    && !(r.ClassDate == request.ClassDate && r.Time == request.Time)
                                    && r.TopicCovered != null)
                        .Select(r => r.TopicCovered!).ToListAsync()),
                    students = mates.Select(m => new
                    {
                        requestId = m.RequestId,
                        studentId = m.StudentId,
                        studentName = names.FirstOrDefault(n => n.StudentId == m.StudentId)?.FullName,
                        isPresent = m.IsPresent,
                        status = m.AttendanceStatus, // [MARYAM-M3]
                        remarks = m.AttendanceRemarks, // [MESAM]
                        verification = m.VerificationStatus,
                        rejectionReason = m.RejectionReason,
                        onLeave = m.LeaveStatus == "Approved" // [TASK-16]
                    })
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error loading class report.", error = ex.InnerException?.Message ?? ex.Message });
            }
        }

        // POST api/Tutor/save-class-report   body: { requestId, topic, attendance:[{ requestId, present }] }
        // Saves the topic and Present/Absent of every student, then completes the class
        // using the existing CompleteClass(...) so the course-plan logic is unchanged.
        [Authorize]
        [HttpPost("save-class-report")]
        public async Task<IActionResult> SaveClassReport([FromBody] SaveClassReportRequest dto)
        {
            using var transaction = await db.Database.BeginTransactionAsync();
            try
            {
                if (dto == null)
                    return BadRequest(new { success = false, message = "Invalid data." });

                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!int.TryParse(userIdClaim, out int userId))
                    return Unauthorized(new { success = false, message = "Invalid user token." });

                var tutor = await db.Tutors.FirstOrDefaultAsync(t => t.UserId == userId);
                if (tutor == null)
                    return NotFound(new { success = false, message = "Tutor not found." });

                var request = await db.Requests.FirstOrDefaultAsync(r => r.RequestId == dto.RequestId);
                if (request == null)
                    return NotFound(new { success = false, message = "Class not found." });

                if (request.TutorId != tutor.TutorId)
                    return StatusCode(403, new { success = false, message = "This class does not belong to you." });

                if (request.Status != "Accepted" && request.Status != "Complete")
                    return BadRequest(new { success = false, message = "Only accepted classes can be reported." });

                // [TASK-11: Course topics] topics now come from the admin list of the course (free text only if the course has none)
                var (topic, topicError) = await ResolveTopic(request.CourseId, dto.Topics, dto.Topic);
                if (topicError != null)
                    return BadRequest(new { success = false, message = topicError });

                // every student of the class must be marked, nobody else
                var mates = await GetClassStudents(request);
                var sent = dto.Attendance ?? new List<ClassAttendanceItem>();

                bool sameStudents =
                    sent.Count == mates.Count &&
                    sent.Select(a => a.RequestId).Distinct().Count() == mates.Count &&
                    mates.All(m => sent.Any(a => a.RequestId == m.RequestId));

                if (!sameStudents)
                    return BadRequest(new { success = false, message = "Attendance must be marked for every student of the class." });

                if (sent.Any(a => a.Remarks?.Trim().Length > 300))
                    return BadRequest(new { success = false, message = "A remark can be at most 300 characters." });

                // [GROUPFEE] a study group class (make-up) is charged like a group session
                if (request.StudyGroupId != null)
                {
                    if (mates.Any(m => m.GroupFeeId != null))
                        return BadRequest(new { success = false, message = "This class has already been billed and cannot be changed." });
                    var price = await HouseofTutor.Services.GroupBilling.SessionPriceAsync(db, tutor.TutorId, request.CourseId ?? 0, request.Time);
                    foreach (var m in mates.Where(m => m.Status == "Accepted"))
                        m.SessionPrice = price;
                }

                foreach (var m in mates)
                {
                    var mark = sent.First(a => a.RequestId == m.RequestId);
                    var (present, status) = ReadMark(mark.Present, mark.Status); // [MARYAM-M3]
                    var remarks = ReadRemarks(mark.Remarks, m.AttendanceRemarks); // [MESAM]
                    // a changed or rejected record has to be verified again
                    if (m.VerificationStatus == "Rejected" || m.IsPresent != present || m.AttendanceStatus != status
                        || m.TopicCovered != topic || m.AttendanceRemarks != remarks)
                    {
                        m.VerificationStatus = null;
                        m.RejectionReason = null;
                        m.VerifiedDate = null;
                    }
                    m.TopicCovered = topic;
                    (m.IsPresent, m.AttendanceStatus, m.AttendanceRemarks) = (present, status, remarks);
                }
                await db.SaveChangesAsync();

                // complete the class(es) that are still "Accepted" (re-saving a Complete class only edits the report)
                foreach (var m in mates.Where(m => m.Status == "Accepted"))
                {
                    var result = await CompleteClass(m.RequestId);
                    if (result is ObjectResult obj && obj.StatusCode is int code && code >= 400)
                    {
                        await transaction.RollbackAsync();
                        return result;
                    }
                }

                await transaction.CommitAsync();

                return Ok(new
                {
                    success = true,
                    message = "Class report saved. Class marked as completed.",
                    savedStudents = mates.Count,
                    classStatus = "Complete"
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { success = false, message = "Error saving class report.", error = ex.InnerException?.Message ?? ex.Message });
            }
        }
        // [TASK-11] END

        // [TASK-11: Group attendance] START
        // Study groups of this tutor appear on the tutor's "Groups" page automatically.
        // The tutor marks Topic + Present/Absent for ALL members of a group for one class date.
        // Data is stored in the new table Study_Group_Attendance (one row per member per date).

        // Active members (id + name) of a study group.
        private async Task<List<(int StudentId, string Name)>> GetGroupMembers(int studyGroupId)
        {
            var rows = await (
                from m in db.StudyGroupMembers
                join s in db.Students on m.StudentId equals s.StudentId
                join u in db.Users on s.UserId equals u.UserId
                where m.StudyGroupId == studyGroupId && m.Status == "Active"
                orderby u.FullName
                select new { s.StudentId, u.FullName }
            ).ToListAsync();
            return rows.Select(r => (r.StudentId, r.FullName)).ToList();
        }

        // COMMON weekly slots of a study group = the tutor's Schedule slots (day + time) that are ALSO
        // free in the Student_Schedule of EVERY active member. Nothing is stored: it is computed on demand.
        private async Task<List<(string Day, string Time)>> GetGroupCommonSlots(int tutorId, int studyGroupId)
        {
            var memberIds = (await GetGroupMembers(studyGroupId)).Select(m => m.StudentId).ToList();
            if (memberIds.Count == 0) return new List<(string, string)>();

            var tutorSlots = await db.Schedules.AsNoTracking()
                .Where(s => s.TutorId == tutorId && s.Day != null && s.Time != null)
                .Select(s => new { Day = s.Day!, Time = s.Time! })
                .Distinct()
                .ToListAsync();

            var studentSlots = await db.StudentSchedules.AsNoTracking()
                .Where(s => s.StudentId != null && memberIds.Contains(s.StudentId.Value) && s.Day != null && s.Time != null)
                .Select(s => new { StudentId = s.StudentId!.Value, Day = s.Day!, Time = s.Time! })
                .Distinct()
                .ToListAsync();

            return tutorSlots
                .Where(ts => memberIds.All(id => studentSlots.Any(ss => ss.StudentId == id && ss.Day == ts.Day && ss.Time == ts.Time)))
                .Select(ts => (ts.Day, ts.Time))
                .ToList();
        }

        // Common slots of the group on the weekday of the given date, e.g. ["4:00-5:00 pm", "5:00-6:00 pm"].
        private async Task<List<string>> GetGroupSlotsForDate(int tutorId, int studyGroupId, DateOnly date)
        {
            string day = date.DayOfWeek.ToString().Substring(0, 3); // Mon, Tue, ...
            var all = await GetGroupCommonSlots(tutorId, studyGroupId);
            return all.Where(s => s.Day == day).Select(s => s.Time).Distinct().OrderBy(x => x).ToList();
        }

        // GET api/Tutor/group-sessions?studyGroupId=1&days=7
        // The group's classes of the last N days (today included, never future), built from the common slots.
        // Each row says whether attendance is already marked, so the tutor just clicks the class.
        [Authorize]
        [HttpGet("group-sessions")]
        public async Task<IActionResult> GetGroupSessions([FromQuery] int studyGroupId, [FromQuery] int days = 7)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!int.TryParse(userIdClaim, out int userId))
                    return Unauthorized(new { success = false, message = "Invalid user token." });

                var tutor = await db.Tutors.AsNoTracking().FirstOrDefaultAsync(t => t.UserId == userId);
                if (tutor == null)
                    return NotFound(new { success = false, message = "Tutor not found." });

                var group = await db.StudyGroups.AsNoTracking().FirstOrDefaultAsync(g => g.StudyGroupId == studyGroupId);
                if (group == null)
                    return NotFound(new { success = false, message = "Group not found." });
                if (group.TutorId != tutor.TutorId)
                    return StatusCode(403, new { success = false, message = "This group does not belong to you." });

                days = Math.Clamp(days, 1, 90);
                var common = await GetGroupCommonSlots(tutor.TutorId, studyGroupId);
                var today = DateOnly.FromDateTime(DateTime.Now);
                var from = today.AddDays(-(days - 1));

                var saved = await db.StudyGroupAttendances.AsNoTracking()
                    .Where(a => a.StudyGroupId == studyGroupId && a.ClassDate >= from && a.ClassDate <= today)
                    .ToListAsync();

                // [TASK-13: Make-up class] the group's booked classes (make-ups) are listed and marked here;
                // one that is not held yet shows whatever the "days" window is
                var classRows = await db.Requests.AsNoTracking()
                    .Where(r => r.StudyGroupId == studyGroupId && r.ClassDate != null
                                && (r.Status == "Accepted" || (r.Status == "Complete" && r.ClassDate >= from)))
                    .ToListAsync();

                var sessions = new List<object>();
                var makeUps = new HashSet<(DateOnly?, string?)>();
                foreach (var g in classRows.GroupBy(r => (r.ClassDate, r.Time)).OrderByDescending(g => g.Key.ClassDate))
                {
                    makeUps.Add((g.Key.ClassDate, g.Key.Time));
                    var date = g.Key.ClassDate!.Value;
                    sessions.Add(new
                    {
                        date = date.ToString("yyyy-MM-dd"),
                        day = date.DayOfWeek.ToString().Substring(0, 3),
                        time = g.Key.Time,
                        marked = g.All(r => r.Status == "Complete"),
                        present = g.Count(r => r.IsPresent == true),
                        total = g.Count(),
                        topic = g.Select(r => r.TopicCovered).FirstOrDefault(),
                        isMakeUp = true,
                        requestIds = g.Select(r => r.RequestId).ToList()
                    });
                }

                for (var d = today; d >= from; d = d.AddDays(-1))
                {
                    string day = d.DayOfWeek.ToString().Substring(0, 3);
                    foreach (var slot in common.Where(s => s.Day == day).Select(s => s.Time).Distinct().OrderBy(x => x))
                    {
                        if (makeUps.Contains((d, slot))) continue; // [TASK-13] already listed as a make-up
                        var rows = saved.Where(a => a.ClassDate == d && a.ClassTime == slot).ToList();
                        sessions.Add(new
                        {
                            date = d.ToString("yyyy-MM-dd"),
                            day,
                            time = slot,
                            marked = rows.Count > 0,
                            present = rows.Count(r => r.IsPresent),
                            total = rows.Count,
                            topic = rows.Select(r => r.Topic).FirstOrDefault()
                        });
                    }
                }

                return Ok(new
                {
                    success = true,
                    studyGroupId,
                    groupName = group.GroupName,
                    hasCommonSlots = common.Count > 0,
                    sessions
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error loading group classes.", error = ex.InnerException?.Message ?? ex.Message });
            }
        }

        // GET api/Tutor/my-groups
        [Authorize]
        [HttpGet("my-groups")]
        public async Task<IActionResult> GetMyGroups()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!int.TryParse(userIdClaim, out int userId))
                    return Unauthorized(new { success = false, message = "Invalid user token." });

                var tutor = await db.Tutors.AsNoTracking().FirstOrDefaultAsync(t => t.UserId == userId);
                if (tutor == null)
                    return NotFound(new { success = false, message = "Tutor not found." });

                var groups = await (
                    from g in db.StudyGroups.AsNoTracking()
                    join c in db.Courses on g.CourseId equals c.CourseId
                    where g.TutorId == tutor.TutorId && (g.Status == "Open" || g.Status == "Active" || g.Status == "Full")
                    orderby g.GroupName
                    select new { g.StudyGroupId, g.GroupName, g.CourseId, c.CourseTitle, g.MaxStudents, g.Status }
                ).ToListAsync();

                var result = new List<object>();
                foreach (var g in groups)
                {
                    var members = await GetGroupMembers(g.StudyGroupId);
                    result.Add(new
                    {
                        g.StudyGroupId,
                        g.GroupName,
                        g.CourseId,
                        courseTitle = g.CourseTitle,
                        g.Status,
                        maxStudents = g.MaxStudents,
                        totalMembers = members.Count,
                        members = members.Select(m => new { studentId = m.StudentId, studentName = m.Name })
                    });
                }

                return Ok(new
                {
                    success = true,
                    attendanceEnabled = tutor.TeachingMode == "Non-Visiting",
                    groups = result
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error loading groups.", error = ex.InnerException?.Message ?? ex.Message });
            }
        }

        // GET api/Tutor/group-attendance?studyGroupId=1&date=2026-12-22
        // Members of the group with the topic / present flag already saved for that date (if any).
        [Authorize]
        [HttpGet("group-attendance")]
        public async Task<IActionResult> GetGroupAttendance([FromQuery] int studyGroupId, [FromQuery] string date, [FromQuery] string? time = null)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!int.TryParse(userIdClaim, out int userId))
                    return Unauthorized(new { success = false, message = "Invalid user token." });

                var tutor = await db.Tutors.AsNoTracking().FirstOrDefaultAsync(t => t.UserId == userId);
                if (tutor == null)
                    return NotFound(new { success = false, message = "Tutor not found." });

                var group = await db.StudyGroups.AsNoTracking().FirstOrDefaultAsync(g => g.StudyGroupId == studyGroupId);
                if (group == null)
                    return NotFound(new { success = false, message = "Group not found." });
                if (group.TutorId != tutor.TutorId)
                    return StatusCode(403, new { success = false, message = "This group does not belong to you." });

                if (!DateOnly.TryParse(date, out DateOnly classDate))
                    return BadRequest(new { success = false, message = "Invalid date." });

                var members = await GetGroupMembers(studyGroupId);
                var slots = await GetGroupSlotsForDate(tutor.TutorId, studyGroupId, classDate);
                var chosenTime = (time ?? "").Trim();
                var saved = await db.StudyGroupAttendances.AsNoTracking()
                    .Where(a => a.StudyGroupId == studyGroupId && a.ClassDate == classDate && a.ClassTime == chosenTime)
                    .ToListAsync();

                return Ok(new
                {
                    success = true,
                    attendanceEnabled = tutor.TeachingMode == "Non-Visiting",
                    studyGroupId,
                    groupName = group.GroupName,
                    classDate = classDate.ToString("yyyy-MM-dd"),
                    day = classDate.DayOfWeek.ToString().Substring(0, 3),
                    slots,
                    classTime = chosenTime,
                    topic = saved.Select(a => a.Topic).FirstOrDefault(),
                    topics = await CourseTopicTitles(group.CourseId), // [TASK-11: Course topics] admin topic list of the course
                    // [MESAM] topics already taught to this group in other classes
                    covered = SplitTopics(await db.StudyGroupAttendances.AsNoTracking()
                        .Where(a => a.StudyGroupId == studyGroupId && !(a.ClassDate == classDate && a.ClassTime == chosenTime))
                        .Select(a => a.Topic).ToListAsync()),
                    students = members.Select(m => new
                    {
                        studentId = m.StudentId,
                        studentName = m.Name,
                        isPresent = saved.Where(a => a.StudentId == m.StudentId).Select(a => (bool?)a.IsPresent).FirstOrDefault(),
                        status = saved.Where(a => a.StudentId == m.StudentId).Select(a => a.AttendanceStatus).FirstOrDefault(), // [MARYAM-M3]
                        remarks = saved.Where(a => a.StudentId == m.StudentId).Select(a => a.AttendanceRemarks).FirstOrDefault(), // [MESAM]
                        verification = saved.Where(a => a.StudentId == m.StudentId).Select(a => a.VerificationStatus).FirstOrDefault(),
                        rejectionReason = saved.Where(a => a.StudentId == m.StudentId).Select(a => a.RejectionReason).FirstOrDefault()
                    })
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error loading group attendance.", error = ex.InnerException?.Message ?? ex.Message });
            }
        }

        // [MARYAM-M3] Late counts as present; Excused is saved as not present and left out of the percentage
        private static (bool Present, string? Status) ReadMark(bool present, string? status) =>
            string.Equals(status, "Late", StringComparison.OrdinalIgnoreCase) ? (true, "Late")
            : string.Equals(status, "Excused", StringComparison.OrdinalIgnoreCase) ? (false, "Excused")
            : (present, null);

        // [MESAM] a remark that is not sent (older app) is kept, an empty one is removed
        private static string? ReadRemarks(string? sent, string? saved) =>
            sent == null ? saved : sent.Trim().Length == 0 ? null : sent.Trim();

        private static List<string> SplitTopics(IEnumerable<string> texts) =>
            texts.SelectMany(t => t.Split(',')).Select(t => t.Trim()).Where(t => t.Length > 0).Distinct().ToList();

        // [TASK-11: Course topics] START
        // Titles of the topics the admin added for a course, in the admin's order.
        private async Task<List<string>> CourseTopicTitles(int? courseId)
        {
            return await db.CourseTopics.AsNoTracking()
                .Where(t => t.CourseId == courseId && t.IsActive)
                .OrderBy(t => t.SortOrder).ThenBy(t => t.TopicId)
                .Select(t => t.Title)
                .ToListAsync();
        }

        // Builds the text saved as "topic covered". If the course has admin topics, one or more of them must be
        // selected (saved as "A, B"); if the course has none yet, the old free-text topic is still accepted.
        private async Task<(string? Text, string? Error)> ResolveTopic(int? courseId, List<string>? picked, string? freeText)
        {
            var list = await CourseTopicTitles(courseId);
            string text;
            if (list.Count > 0)
            {
                var chosen = (picked ?? new List<string>())
                    .Select(x => (x ?? "").Trim()).Where(x => x.Length > 0).Distinct().ToList();
                if (chosen.Count == 0)
                    return (null, "Please select at least one topic covered in this class.");
                if (chosen.Any(c => !list.Contains(c)))
                    return (null, "One or more selected topics are not in this course's topic list.");
                text = string.Join(", ", list.Where(t => chosen.Contains(t)));
            }
            else
            {
                text = (freeText ?? "").Trim();
                if (text.Length == 0)
                    return (null, "Please enter the topic covered in this class.");
            }

            if (text.Length > 300)
                return (null, "Selected topics are too long (300 characters at most). Please select fewer topics.");
            return (text, null);
        }
        // [TASK-11] END

        // POST api/Tutor/save-group-attendance
        // body: { studyGroupId, classDate: "yyyy-MM-dd", topic, attendance: [ { studentId, present } ] }
        // Saving the same group + date again edits the earlier entry.
        [Authorize]
        [HttpPost("save-group-attendance")]
        public async Task<IActionResult> SaveGroupAttendance([FromBody] SaveGroupAttendanceRequest model)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!int.TryParse(userIdClaim, out int userId))
                    return Unauthorized(new { success = false, message = "Invalid user token." });

                var tutor = await db.Tutors.AsNoTracking().FirstOrDefaultAsync(t => t.UserId == userId);
                if (tutor == null)
                    return NotFound(new { success = false, message = "Tutor not found." });

                if (model == null)
                    return BadRequest(new { success = false, message = "Invalid data." });

                var group = await db.StudyGroups.AsNoTracking().FirstOrDefaultAsync(g => g.StudyGroupId == model.StudyGroupId);
                if (group == null)
                    return NotFound(new { success = false, message = "Group not found." });
                if (group.TutorId != tutor.TutorId)
                    return StatusCode(403, new { success = false, message = "This group does not belong to you." });
                if (group.Status == "Completed" || group.Status == "Cancelled") // [GROUPFEE]
                    return BadRequest(new { success = false, message = "This group has ended." });

                if (tutor.TeachingMode != "Non-Visiting")
                    return BadRequest(new { success = false, message = "Attendance is only for non-visiting tutors." });

                if (!DateOnly.TryParse(model.ClassDate, out DateOnly classDate))
                    return BadRequest(new { success = false, message = "Please choose a valid class date." });
                if (classDate > DateOnly.FromDateTime(DateTime.Now))
                    return BadRequest(new { success = false, message = "Class date cannot be in the future." });

                var classTime = (model.ClassTime ?? "").Trim();
                var slots = await GetGroupSlotsForDate(tutor.TutorId, model.StudyGroupId, classDate);
                if (classTime.Length == 0 || !slots.Contains(classTime))
                    return BadRequest(new { success = false, message = "Please choose one of the group's common class times for that day." });

                // [TASK-11: Course topics] topics now come from the admin list of the course (free text only if the course has none)
                var (topic, topicError) = await ResolveTopic(group.CourseId, model.Topics, model.Topic);
                if (topicError != null)
                    return BadRequest(new { success = false, message = topicError });

                var members = await GetGroupMembers(model.StudyGroupId);
                if (members.Count == 0)
                    return BadRequest(new { success = false, message = "This group has no active members." });

                var items = model.Attendance ?? new List<GroupAttendanceItem>();
                var sentIds = items.Select(i => i.StudentId).OrderBy(x => x).ToList();
                var memberIds = members.Select(m => m.StudentId).OrderBy(x => x).ToList();
                if (!sentIds.SequenceEqual(memberIds))
                    return BadRequest(new { success = false, message = "Attendance must be marked for every member of the group." });

                if (items.Any(a => a.Remarks?.Trim().Length > 300))
                    return BadRequest(new { success = false, message = "A remark can be at most 300 characters." });

                using var transaction = await db.Database.BeginTransactionAsync();
                var existing = await db.StudyGroupAttendances
                    .Where(a => a.StudyGroupId == model.StudyGroupId && a.ClassDate == classDate && a.ClassTime == classTime)
                    .ToListAsync();

                // [GROUPFEE]
                if (existing.Any(a => a.GroupFeeId != null))
                    return BadRequest(new { success = false, message = "This session has already been billed and cannot be changed." });
                var price = existing.Count > 0
                    ? existing.Max(a => a.SessionPrice) // a session marked before fees existed stays free
                    : await HouseofTutor.Services.GroupBilling.SessionPriceAsync(db, tutor.TutorId, group.CourseId, classTime);

                foreach (var item in items)
                {
                    var row = existing.FirstOrDefault(a => a.StudentId == item.StudentId);
                    if (row == null)
                    {
                        db.StudyGroupAttendances.Add(new StudyGroupAttendance
                        {
                            StudyGroupId = model.StudyGroupId,
                            ClassDate = classDate,
                            ClassTime = classTime,
                            StudentId = item.StudentId,
                            Topic = topic,
                            IsPresent = ReadMark(item.Present, item.Status).Present, // [MARYAM-M3]
                            AttendanceStatus = ReadMark(item.Present, item.Status).Status,
                            AttendanceRemarks = ReadRemarks(item.Remarks, null), // [MESAM]
                            SessionPrice = price, // [GROUPFEE]
                            MarkedDate = DateTime.Now
                        });
                    }
                    else
                    {
                        var (present, status) = ReadMark(item.Present, item.Status); // [MARYAM-M3]
                        var remarks = ReadRemarks(item.Remarks, row.AttendanceRemarks); // [MESAM]
                        if (row.VerificationStatus == "Rejected" || row.IsPresent != present || row.AttendanceStatus != status
                            || row.Topic != topic || row.AttendanceRemarks != remarks)
                        {
                            row.VerificationStatus = null;
                            row.RejectionReason = null;
                            row.VerifiedDate = null;
                        }
                        row.Topic = topic;
                        (row.IsPresent, row.AttendanceStatus, row.AttendanceRemarks) = (present, status, remarks);
                        row.MarkedDate = DateTime.Now;
                    }
                }

                await db.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new { success = true, message = "Group attendance saved.", savedStudents = items.Count });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error saving group attendance.", error = ex.InnerException?.Message ?? ex.Message });
            }
        }

        // [MARYAM-M6] PUT api/Tutor/outside-radius-setting
        [Authorize(Roles = "Tutor")]
        [HttpPut("outside-radius-setting")]
        public async Task<IActionResult> OutsideRadiusSetting([FromBody] OutsideRadiusDto dto)
        {
            int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId);
            var tutor = await db.Tutors.FirstOrDefaultAsync(t => t.UserId == userId);
            if (tutor == null) return NotFound(new { message = "Tutor not found." });
            if (tutor.TeachingMode != "Visiting")
                return BadRequest(new { message = "Only visiting tutors can teach outside their radius." });
            if (dto.Accept)
            {
                var problem = HouseofTutor.Services.ExtendedRadius.Problem(tutor.Radius, dto.MaximumRadius);
                if (problem != null) return BadRequest(new { message = problem });
            }
            tutor.TeachOutsideRadius = dto.Accept;
            tutor.MaximumExtendedRadius = dto.Accept ? dto.MaximumRadius : null;
            await db.SaveChangesAsync();
            return Ok(new { message = dto.Accept ? "Saved. Students beyond your radius pay double fee." : "Saved. You teach only inside your radius." });
        }

        // [TASK-13: Make-up class] START
        // A make-up class is an ordinary Request row per student (request_type = "MakeUp", status "Accepted"),
        // so it shows in every class list and is completed with the same Topic + P/A window.
        private const string MakeUpType = "MakeUp";

        private sealed record MakeUpTarget(
            int? StudyGroupId, int CourseId, string CourseTitle, string Name,
            List<(int StudentId, string Name)> Students);

        // Study groups of the tutor, plus (student, course) pairs that are not covered by one of those groups.
        private async Task<List<MakeUpTarget>> GetMakeUpTargets(int tutorId)
        {
            var targets = new List<MakeUpTarget>();
            var inGroup = new HashSet<(int, int)>();

            var groups = await (
                from g in db.StudyGroups.AsNoTracking()
                join c in db.Courses on g.CourseId equals c.CourseId
                where g.TutorId == tutorId && (g.Status == "Open" || g.Status == "Active")
                orderby g.GroupName
                select new { g.StudyGroupId, g.GroupName, c.CourseId, c.CourseTitle }
            ).ToListAsync();

            foreach (var g in groups)
            {
                var members = await GetGroupMembers(g.StudyGroupId);
                if (members.Count == 0) continue;
                foreach (var m in members) inGroup.Add((m.StudentId, g.CourseId));
                targets.Add(new MakeUpTarget(g.StudyGroupId, g.CourseId, g.CourseTitle, g.GroupName, members));
            }

            var pairs = await (
                from r in db.Requests.AsNoTracking()
                join s in db.Students on r.StudentId equals s.StudentId
                join u in db.Users on s.UserId equals u.UserId
                join c in db.Courses on r.CourseId equals c.CourseId
                where r.TutorId == tutorId && (r.Status == "Accepted" || r.Status == "Complete")
                select new { s.StudentId, u.FullName, c.CourseId, c.CourseTitle }
            ).Distinct().ToListAsync();

            foreach (var p in pairs.OrderBy(x => x.FullName).ThenBy(x => x.CourseTitle))
            {
                if (inGroup.Contains((p.StudentId, p.CourseId))) continue;
                targets.Add(new MakeUpTarget(null, p.CourseId, p.CourseTitle, p.FullName,
                    new List<(int StudentId, string Name)> { (p.StudentId, p.FullName) }));
            }

            return targets;
        }

        // Left topics of a target; for a group a topic is left if ANY member lacks it.
        private async Task<List<(string Topic, string Reason, List<string> Students)>> GetTargetLeftTopics(MakeUpTarget target)
        {
            var rows = new List<(string Topic, string Reason, string Student)>();
            foreach (var st in target.Students)
            {
                var left = await HouseofTutor.Services.LeftTopics.ForStudentAsync(db, st.StudentId, target.CourseId);
                rows.AddRange(left.Select(l => (l.Topic, l.Reason, st.Name)));
            }

            var order = await CourseTopicTitles(target.CourseId);
            return order
                .Where(t => rows.Any(r => r.Topic == t))
                .Select(t => (
                    t,
                    rows.Any(r => r.Topic == t && r.Reason == HouseofTutor.Services.LeftTopics.Missed)
                        ? HouseofTutor.Services.LeftTopics.Missed
                        : HouseofTutor.Services.LeftTopics.NotTaught,
                    rows.Where(r => r.Topic == t).Select(r => r.Student).ToList()))
                .ToList();
        }

        // Upcoming (not yet held) make-up of a target, if one is booked.
        private async Task<Request?> GetUpcomingMakeUp(int tutorId, MakeUpTarget target)
        {
            var today = DateOnly.FromDateTime(DateTime.Today);
            var studentIds = target.Students.Select(s => (int?)s.StudentId).ToList();

            return await db.Requests.AsNoTracking()
                .Where(r => r.TutorId == tutorId && r.CourseId == target.CourseId
                            && r.RequestType == MakeUpType && r.Status == "Accepted" && r.ClassDate >= today
                            && r.StudyGroupId == target.StudyGroupId
                            && studentIds.Contains(r.StudentId))
                .OrderBy(r => r.ClassDate)
                .FirstOrDefaultAsync();
        }

        // Next 30 days: the tutor's weekly slots that every student also has, minus already booked date + time.
        private async Task<List<(DateOnly Date, string Time)>> GetMakeUpSlots(int tutorId, MakeUpTarget target)
        {
            var studentIds = target.Students.Select(s => s.StudentId).ToList();

            var tutorSlots = await db.Schedules.AsNoTracking()
                .Where(s => s.TutorId == tutorId && s.Day != null && s.Time != null)
                .Select(s => new { Day = s.Day!, Time = s.Time! })
                .ToListAsync();

            var studentSlots = await db.StudentSchedules.AsNoTracking()
                .Where(s => s.StudentId != null && studentIds.Contains(s.StudentId.Value) && s.Day != null && s.Time != null)
                .Select(s => new { StudentId = s.StudentId!.Value, Day = s.Day!, Time = s.Time! })
                .ToListAsync();

            var common = tutorSlots
                .Where(ts => studentIds.All(id => studentSlots.Any(ss =>
                    ss.StudentId == id &&
                    NormalizeDay(ss.Day) == NormalizeDay(ts.Day) &&
                    NormalizeTime(ss.Time) == NormalizeTime(ts.Time))))
                .ToList();

            var today = DateOnly.FromDateTime(DateTime.Today);
            var booked = await db.Requests.AsNoTracking()
                .Where(r => (r.TutorId == tutorId || (r.StudentId != null && studentIds.Contains(r.StudentId.Value)))
                            && r.ClassDate > today
                            && (r.Status == "Accepted" || r.Status == "RequestedByTutor" || r.Status == "RequestedByStudent"))
                .Select(r => new { r.ClassDate, r.Time })
                .ToListAsync();

            var slots = new List<(DateOnly Date, string Time)>();
            for (int i = 1; i <= 30; i++)
            {
                var date = today.AddDays(i);
                var day = NormalizeDay(date.DayOfWeek.ToString());

                var times = common
                    .Where(c => NormalizeDay(c.Day) == day)
                    .GroupBy(c => NormalizeTime(c.Time))
                    .Select(g => g.First().Time)
                    .OrderBy(t => t);

                foreach (var time in times)
                {
                    if (booked.Any(b => b.ClassDate == date && NormalizeTime(b.Time ?? "") == NormalizeTime(time)))
                        continue;
                    slots.Add((date, time));
                }
            }
            return slots;
        }

        private async Task<Tutor?> CurrentTutor()
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out int userId))
                return null;
            return await db.Tutors.AsNoTracking().FirstOrDefaultAsync(t => t.UserId == userId);
        }

        // [MARYAM-M2] keeps only the picked members of a group; no ids = everyone
        private static MakeUpTarget PickStudents(MakeUpTarget target, List<int> ids) =>
            target.StudyGroupId == null || !target.Students.Any(s => ids.Contains(s.StudentId))
                ? target
                : target with { Students = target.Students.Where(s => ids.Contains(s.StudentId)).ToList() };

        // Finds one of the tutor's targets: by study group, or by student + course.
        private async Task<MakeUpTarget?> FindMakeUpTarget(int tutorId, int? studyGroupId, int? studentId, int? courseId)
        {
            var targets = await GetMakeUpTargets(tutorId);
            return studyGroupId != null
                ? targets.FirstOrDefault(t => t.StudyGroupId == studyGroupId)
                : targets.FirstOrDefault(t => t.StudyGroupId == null && t.CourseId == courseId
                                              && t.Students[0].StudentId == studentId);
        }

        // GET api/Tutor/makeup-list
        [Authorize]
        [HttpGet("makeup-list")]
        public async Task<IActionResult> GetMakeUpList()
        {
            try
            {
                var tutor = await CurrentTutor();
                if (tutor == null)
                    return NotFound(new { success = false, message = "Tutor not found." });

                bool attendanceEnabled = tutor.TeachingMode == "Non-Visiting";
                var items = new List<object>();
                var noTopicCourses = new List<string>();

                if (attendanceEnabled)
                {
                    foreach (var target in await GetMakeUpTargets(tutor.TutorId))
                    {
                        if ((await CourseTopicTitles(target.CourseId)).Count == 0)
                        {
                            noTopicCourses.Add(target.CourseTitle);
                            continue;
                        }

                        var left = await GetTargetLeftTopics(target);
                        var booked = await GetUpcomingMakeUp(tutor.TutorId, target);
                        if (left.Count == 0 && booked == null) continue;

                        // [MARYAM-M2] each student's own left topics, so the tutor can pick who to invite
                        var students = new List<object>();
                        foreach (var st in target.Students)
                            students.Add(new
                            {
                                studentId = st.StudentId,
                                name = st.Name,
                                topics = (await HouseofTutor.Services.LeftTopics.ForStudentAsync(db, st.StudentId, target.CourseId))
                                    .Select(l => l.Topic)
                            });

                        items.Add(new
                        {
                            studyGroupId = target.StudyGroupId,
                            studentId = target.StudyGroupId == null ? target.Students[0].StudentId : (int?)null,
                            courseId = target.CourseId,
                            courseTitle = target.CourseTitle,
                            name = target.Name,
                            members = target.Students.Select(s => s.Name),
                            students, // [MARYAM-M2]
                            leftTopics = left.Select(l => new { topic = l.Topic, reason = l.Reason, students = l.Students }),
                            booked = booked == null ? null : new
                            {
                                date = booked.ClassDate?.ToString("yyyy-MM-dd"),
                                day = booked.Day,
                                time = booked.Time,
                                topics = booked.TopicCovered
                            }
                        });
                    }
                }

                return Ok(new { success = true, attendanceEnabled, items, noTopicCourses = noTopicCourses.Distinct() });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error loading left topics.", error = ex.InnerException?.Message ?? ex.Message });
            }
        }

        // GET api/Tutor/makeup-slots?studyGroupId=1   or   ?studentId=2&courseId=3
        [Authorize]
        [HttpGet("makeup-slots")]
        public async Task<IActionResult> GetMakeUpSlotList([FromQuery] int? studyGroupId, [FromQuery] int? studentId, [FromQuery] int? courseId, [FromQuery] string? studentIds = null)
        {
            try
            {
                var tutor = await CurrentTutor();
                if (tutor == null)
                    return NotFound(new { success = false, message = "Tutor not found." });

                var target = await FindMakeUpTarget(tutor.TutorId, studyGroupId, studentId, courseId);
                if (target == null)
                    return NotFound(new { success = false, message = "This student or group is not yours." });

                // [MARYAM-M2] group: only the picked students need to be free ("1,2")
                var ids = (studentIds ?? "").Split(',').Select(x => int.TryParse(x, out var n) ? n : 0).Where(n => n > 0).ToList();
                var slots = await GetMakeUpSlots(tutor.TutorId, PickStudents(target, ids));
                return Ok(new
                {
                    success = true,
                    slots = slots.Select(s => new { date = s.Date.ToString("yyyy-MM-dd"), day = s.Date.DayOfWeek.ToString().Substring(0, 3), time = s.Time })
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error loading free slots.", error = ex.InnerException?.Message ?? ex.Message });
            }
        }

        // POST api/Tutor/create-makeup
        // body: { studyGroupId? | studentId + courseId, classDate: "yyyy-MM-dd", time, topics: [] }
        [Authorize]
        [HttpPost("create-makeup")]
        public async Task<IActionResult> CreateMakeUp([FromBody] CreateMakeUpRequest dto)
        {
            try
            {
                if (dto == null)
                    return BadRequest(new { success = false, message = "Invalid data." });

                var tutor = await CurrentTutor();
                if (tutor == null)
                    return NotFound(new { success = false, message = "Tutor not found." });
                if (tutor.TeachingMode != "Non-Visiting")
                    return BadRequest(new { success = false, message = "Make-up classes are only for non-visiting tutors." });

                // Serializable: two clicks cannot book the same make-up twice
                using var transaction = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);

                var target = await FindMakeUpTarget(tutor.TutorId, dto.StudyGroupId, dto.StudentId, dto.CourseId);
                if (target == null)
                    return NotFound(new { success = false, message = "This student or group is not yours." });

                if (await GetUpcomingMakeUp(tutor.TutorId, target) != null)
                    return BadRequest(new { success = false, message = "A make-up class is already booked." });

                // [MARYAM-M2] group: the tutor may invite only some members
                if (target.StudyGroupId != null && dto.StudentIds != null)
                {
                    if (dto.StudentIds.Count == 0 || dto.StudentIds.Any(id => target.Students.All(s => s.StudentId != id)))
                        return BadRequest(new { success = false, message = "Please select students of this group." });
                    target = PickStudents(target, dto.StudentIds);
                    foreach (var st in target.Students)
                    {
                        var mine = await HouseofTutor.Services.LeftTopics.ForStudentAsync(db, st.StudentId, target.CourseId);
                        if (!mine.Any(l => (dto.Topics ?? new List<string>()).Contains(l.Topic)))
                            return BadRequest(new { success = false, message = $"{st.Name} has already covered all the selected topics." });
                    }
                }

                var left = (await GetTargetLeftTopics(target)).Select(l => l.Topic).ToList();
                var chosen = (dto.Topics ?? new List<string>()).Distinct().ToList();
                if (chosen.Count == 0 || chosen.Any(c => !left.Contains(c)))
                    return BadRequest(new { success = false, message = "Please select from the left topics." });

                var topicText = string.Join(", ", left.Where(t => chosen.Contains(t)));
                if (topicText.Length > 300)
                    return BadRequest(new { success = false, message = "Selected topics are too long (300 characters at most). Please select fewer topics." });

                if (!DateOnly.TryParse(dto.ClassDate, out DateOnly classDate) ||
                    !(await GetMakeUpSlots(tutor.TutorId, target)).Any(s => s.Date == classDate && s.Time == dto.Time))
                    return BadRequest(new { success = false, message = "That slot is not free. Please choose another one." });

                foreach (var st in target.Students)
                {
                    var learningMode = await db.Requests
                        .Where(r => r.TutorId == tutor.TutorId && r.StudentId == st.StudentId && r.CourseId == target.CourseId)
                        .OrderByDescending(r => r.RequestId)
                        .Select(r => r.LearningMode)
                        .FirstOrDefaultAsync();

                    db.Requests.Add(new Request
                    {
                        StudentId = st.StudentId,
                        TutorId = tutor.TutorId,
                        CourseId = target.CourseId,
                        StudyGroupId = target.StudyGroupId,
                        RequestDate = DateTime.Now,
                        Status = "Accepted",
                        RequestType = MakeUpType,
                        ClassDate = classDate,
                        Day = classDate.DayOfWeek.ToString().Substring(0, 3),
                        Time = dto.Time,
                        LearningMode = learningMode,
                        TopicCovered = topicText // planned topics, pre-ticked when the class is completed
                    });
                }

                await db.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new { success = true, message = "Make-up class booked. The student has been notified." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Error booking the make-up class.", error = ex.InnerException?.Message ?? ex.Message });
            }
        }
        // [TASK-13] END

        // [TASK-16: Leave request] START
        // GET api/Tutor/leave-requests  - pending leave requests of this tutor's upcoming classes
        [Authorize]
        [HttpGet("leave-requests")]
        public async Task<IActionResult> GetLeaveRequests()
        {
            var tutor = await CurrentTutor();
            if (tutor == null)
                return NotFound(new { success = false, message = "Tutor not found." });

            var rows = await (
                from r in db.Requests.AsNoTracking()
                join s in db.Students on r.StudentId equals s.StudentId
                join u in db.Users on s.UserId equals u.UserId
                join c in db.Courses on r.CourseId equals c.CourseId
                where r.TutorId == tutor.TutorId && r.Status == "Accepted" && r.LeaveStatus == "Pending"
                orderby r.ClassDate, r.Time
                select new { r.RequestId, u.FullName, c.CourseTitle, r.ClassDate, r.Day, r.Time, r.LeaveReason }
            ).ToListAsync();

            return Ok(new
            {
                success = true,
                data = rows.Select(x => new
                {
                    requestId = x.RequestId,
                    studentName = x.FullName,
                    courseTitle = x.CourseTitle,
                    date = x.ClassDate?.ToString("yyyy-MM-dd"),
                    day = x.Day,
                    time = x.Time,
                    reason = x.LeaveReason
                })
            });
        }

        // PUT api/Tutor/decide-leave/{requestId}?approve=true
        [Authorize]
        [HttpPut("decide-leave/{requestId}")]
        public async Task<IActionResult> DecideLeave(int requestId, [FromQuery] bool approve)
        {
            var tutor = await CurrentTutor();
            if (tutor == null)
                return NotFound(new { success = false, message = "Tutor not found." });

            var cls = await db.Requests.FirstOrDefaultAsync(r => r.RequestId == requestId && r.TutorId == tutor.TutorId);
            if (cls == null)
                return NotFound(new { success = false, message = "Class not found." });
            if (cls.LeaveStatus != "Pending")
                return BadRequest(new { success = false, message = "There is no pending leave request for this class." });

            cls.LeaveStatus = approve ? "Approved" : "Rejected";
            await db.SaveChangesAsync();

            return Ok(new { success = true, message = approve ? "Leave approved." : "Leave rejected." });
        }
        // [TASK-16] END

        // [TASK-17: Test marks] START
        // Courses this tutor teaches (or taught) this student.
        private async Task<List<(int CourseId, string Title)>> TaughtCourses(int tutorId, int studentId)
        {
            var rows = await (
                from r in db.Requests.AsNoTracking()
                join c in db.Courses on r.CourseId equals c.CourseId
                where r.TutorId == tutorId && r.StudentId == studentId
                      && (r.Status == "Accepted" || r.Status == "Complete")
                select new { c.CourseId, c.CourseTitle }
            ).Distinct().ToListAsync();
            return rows.Select(x => (x.CourseId, x.CourseTitle)).ToList();
        }

        // GET api/Tutor/test-marks/{studentId}
        [Authorize]
        [HttpGet("test-marks/{studentId}")]
        public async Task<IActionResult> GetTestMarks(int studentId)
        {
            var tutor = await CurrentTutor();
            if (tutor == null)
                return NotFound(new { success = false, message = "Tutor not found." });

            var courses = await TaughtCourses(tutor.TutorId, studentId);
            if (courses.Count == 0)
                return StatusCode(403, new { success = false, message = "This student is not yours." });

            return Ok(new
            {
                courses = courses.Select(c => new { courseId = c.CourseId, courseTitle = c.Title }),
                report = await HouseofTutor.Services.TestMarks.BuildAsync(db, studentId, tutor.TutorId)
            });
        }

        // POST api/Tutor/test-marks
        [Authorize]
        [HttpPost("test-marks")]
        public async Task<IActionResult> AddTestMark([FromBody] TestMarkDto dto)
        {
            var tutor = await CurrentTutor();
            if (tutor == null)
                return NotFound(new { success = false, message = "Tutor not found." });
            if (dto == null)
                return BadRequest(new { success = false, message = "Invalid data." });

            if (!(await TaughtCourses(tutor.TutorId, dto.StudentId)).Any(c => c.CourseId == dto.CourseId))
                return StatusCode(403, new { success = false, message = "You do not teach this course to this student." });

            var title = (dto.Title ?? "").Trim();
            var topic = (dto.Topic ?? "").Trim();
            if (title.Length == 0 || title.Length > 100 || topic.Length > 150)
                return BadRequest(new { success = false, message = "Enter a quiz title (100 characters at most; topic 150)." });
            if (dto.Total <= 0 || dto.Total > 1000 || dto.Obtained < 0 || dto.Obtained > dto.Total)
                return BadRequest(new { success = false, message = "Obtained marks must be between 0 and the total (total up to 1000)." });
            if (!DateOnly.TryParse(dto.TestDate, out DateOnly date) || date > DateOnly.FromDateTime(DateTime.Today))
                return BadRequest(new { success = false, message = "Choose a quiz date that is not in the future." });

            db.TestMarks.Add(new TestMark
            {
                TutorId = tutor.TutorId,
                StudentId = dto.StudentId,
                CourseId = dto.CourseId,
                Title = title,
                Topic = topic.Length == 0 ? null : topic,
                Obtained = dto.Obtained,
                Total = dto.Total,
                TestDate = date,
                CreatedDate = DateTime.Now
            });
            await db.SaveChangesAsync();

            return Ok(new { success = true, message = "Marks saved." });
        }

        // DELETE api/Tutor/test-marks/{testMarkId}
        [Authorize]
        [HttpDelete("test-marks/{testMarkId}")]
        public async Task<IActionResult> DeleteTestMark(int testMarkId)
        {
            var tutor = await CurrentTutor();
            if (tutor == null)
                return NotFound(new { success = false, message = "Tutor not found." });

            var mark = await db.TestMarks.FirstOrDefaultAsync(m => m.TestMarkId == testMarkId && m.TutorId == tutor.TutorId);
            if (mark == null)
                return NotFound(new { success = false, message = "Marks not found." });

            db.TestMarks.Remove(mark);
            await db.SaveChangesAsync();
            return Ok(new { success = true, message = "Marks deleted." });
        }
        // [TASK-17] END

        // CANCEL the CLASS
        [Authorize]
        [HttpPut("cancel-class/{requestId}")]
        public async Task<IActionResult> CancelClass(int requestId)
        {
            try
            {
                var request = await db.Requests
                    .FirstOrDefaultAsync(x =>
                        x.RequestId == requestId);

                if (request == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Request not found"
                    });
                }

                request.Status = "Cancelled";

                await db.SaveChangesAsync();

                return Ok(new
                {
                    success = true,
                    message = "Class cancelled successfully"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        [Authorize]
        [HttpGet("cancel-classes")]
        public async Task<IActionResult> GetAllCancelClasses()
        {
            try
            {
                // Get Logged In User ID
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null)
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Invalid token"
                    });
                }

                int userId = Convert.ToInt32(userIdClaim.Value);

                // Find Tutor
                var tutor = await db.Tutors
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Tutor not found"
                    });
                }

                // Fetch All Classes
                var classes = await (
                    from r in db.Requests

                    join s in db.Students
                        on r.StudentId equals s.StudentId

                    join su in db.Users
                        on s.UserId equals su.UserId

                    join c in db.Courses
                        on r.CourseId equals c.CourseId

                    where r.TutorId == tutor.TutorId
                          && r.Status == "Cancelled"

                    orderby r.ClassDate descending, r.Time

                    select new
                    {
                        request_id = r.RequestId,

                        student_id = s.StudentId,

                        student_name = su.FullName,

                        course_id = c.CourseId,

                        course_name = c.CourseTitle,

                        class_date = r.ClassDate,

                        day = r.Day,

                        time = r.Time,

                        request_type = r.RequestType,

                        status = r.Status,

                        request_date = r.RequestDate
                    }
                ).ToListAsync();

                return Ok(new
                {
                    success = true,
                    message = "All classes fetched successfully",
                    data = classes
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        [Authorize]
        // [TASK-12: Attendance view] START
        // GET api/Tutor/student-attendance/{studentId}
        // Attendance % / topics / Present-Absent of one student, only for classes and groups taught by this tutor.
        [Authorize]
        [HttpGet("student-attendance/{studentId}")]
        public async Task<IActionResult> GetStudentAttendanceForTutor(int studentId)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!int.TryParse(userIdClaim, out int userId))
                    return Unauthorized(new { success = false, message = "Invalid user token." });

                var tutor = await db.Tutors.AsNoTracking().FirstOrDefaultAsync(t => t.UserId == userId);
                if (tutor == null)
                    return NotFound(new { success = false, message = "Tutor not found." });

                return Ok(await HouseofTutor.Services.AttendanceReport.BuildAsync(db, studentId, tutor.TutorId));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }
        // [TASK-12] END
        [HttpGet("tutor-class-history")]
        public async Task<IActionResult> GetTutorClassHistory()
        {
            try
            {
                // Get Logged-in User ID from Token
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null)
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Invalid token"
                    });
                }

                int userId = Convert.ToInt32(userIdClaim.Value);

                // Find Tutor using UserId
                var tutor = await db.Tutors
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Tutor not found"
                    });
                }

                int tutorId = tutor.TutorId;

                // Fetch History
                var history = await (
                    from r in db.Requests

                    join s in db.Students
                        on r.StudentId equals s.StudentId

                    join u in db.Users
                        on s.UserId equals u.UserId

                    join c in db.Courses
                        on r.CourseId equals c.CourseId

                    where r.TutorId == tutorId
                          && r.Status == "Complete"

                    orderby r.ClassDate descending

                    select new
                    {
                        request_id = r.RequestId,

                        student_id = s.StudentId,
                        student_name = u.FullName,

                        tutor_id = r.TutorId,

                        course_id = c.CourseId,
                        course_name = c.CourseTitle,

                        status = r.Status,
                        request_type = r.RequestType,

                        class_date = r.ClassDate,
                        day = r.Day,
                        time = r.Time,

                        request_date = r.RequestDate,
                        // [TASK-12: Attendance view] topic + attendance saved in Task 11 (null when not taken)
                        topic_covered = r.TopicCovered,
                        is_present = r.IsPresent,
                        attendance_status = r.AttendanceStatus, // [MARYAM-M3]
                        attendance_remarks = r.AttendanceRemarks, // [MESAM]
                        verification_status = r.VerificationStatus,
                        rejection_reason = r.RejectionReason
                    }

                ).ToListAsync();

                return Ok(new
                {
                    success = true,
                    message = "Tutor class history fetched successfully",
                    data = history
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        [HttpGet("my-dashboard")]
        [Authorize]
        public async Task<IActionResult> GetTutorDashboard()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userIdClaim))
                return Unauthorized();

            int userId = int.Parse(userIdClaim);

            var tutor = await db.Tutors
                .FirstOrDefaultAsync(t => t.UserId == userId);

            if (tutor == null)
                return NotFound(new { message = "Tutor not found" });

            var requests = await db.Requests
                .Include(r => r.Student)
                .ThenInclude(s => s.User)
                .Where(r =>
                    r.TutorId == tutor.TutorId &&
                    (r.Status == "Accepted" || r.Status == "Complete"))
                .ToListAsync();

            var result = new TutorDashboardDto
            {
                TotalClasses = requests.Count,

                Students = requests
                    .Where(r => r.Student != null)
                    .GroupBy(r => new
                    {
                        StudentId = r.Student!.StudentId,
                        StudentName = r.Student.User != null
                            ? r.Student.User.FullName
                            : "Unknown Student"
                    })
                    .Select(g => new TutorStudentClassDto
                    {
                        StudentId = g.Key.StudentId,
                        StudentName = g.Key.StudentName ?? "Unknown Student",
                        TotalClasses = g.Count(),

                        Classes = g.Select(c => new ClassDetailDto
                        {
                            RequestId = c.RequestId,
                            ClassDate = c.ClassDate,
                            Time = c.Time,
                            RequestType = c.RequestType,
                            Status = c.Status
                        }).ToList()
                    })
                    .OrderBy(x => x.StudentName)
                    .ToList()
            };

            return Ok(result);
        }


        [Authorize]
        [HttpPost("mark-course-done")]
        public async Task<IActionResult> MarkCourseDone([FromBody] MarkCourseDoneRequest request)
        {
            try
            {
                // STEP 1: Logged-in tutor
                var userIdClaim =
                    User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null ||
                    !int.TryParse(userIdClaim.Value, out int userId))
                {
                    return Unauthorized(new
                    {
                        message = "Invalid token."
                    });
                }

                var tutor = await db.Tutors
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                {
                    return NotFound(new
                    {
                        message = "Tutor not found."
                    });
                }

                // STEP 2: Verify student
                var student = await db.Students
                    .FirstOrDefaultAsync(s =>
                        s.StudentId == request.StudentId);

                if (student == null)
                {
                    return BadRequest(new
                    {
                        message = "Student not found."
                    });
                }

                // STEP 3: Verify tutor course
                var tutorCourse = await db.TutorCourses
                    .FirstOrDefaultAsync(tc =>
                        tc.TutorId == tutor.TutorId &&
                        tc.CourseId == request.CourseId);

                if (tutorCourse == null)
                {
                    return BadRequest(new
                    {
                        message = "Course not assigned to tutor."
                    });
                }

                // STEP 4: Get the approved course plan (if any)
                var plan = await db.RequestCoursePlans
                    .Include(p => p.RequestGroup)
                    .Where(p =>
                        p.RequestGroup.StudentId == request.StudentId &&
                        p.RequestGroup.CourseId == request.CourseId &&
                        p.ApprovedByTutorId == tutor.TutorId)
                    .OrderByDescending(p => p.CreatedDate)
                    .FirstOrDefaultAsync();

                // NOTE:
                // The plan status is NOT used to block this action anymore.
                // A plan stays "Approved" while its classes are being
                // completed one by one, so checking
                // (plan.Status != "Completed") always blocked the tutor.
                // The real check is done below on the actual class rows.

                // STEP 5: Get actual classes
                var classesQuery = db.Requests.Where(r =>
                    r.StudentId == request.StudentId &&
                    r.TutorId == tutor.TutorId &&
                    r.CourseId == request.CourseId);

                if (plan != null)
                {
                    classesQuery = classesQuery.Where(r =>
                        r.RequestGroupId == plan.RequestGroupId);
                }

                // [GROUPFEE] charged group classes (and cancelled group ones) are not part of the one-to-one course
                var classes = await classesQuery
                    .Where(r => r.SessionPrice == null && !(r.StudyGroupId != null && r.Status == "Left"))
                    .ToListAsync();

                if (!classes.Any())
                {
                    return BadRequest(new
                    {
                        message = "No classes found."
                    });
                }

                // A class row is superseded when another reschedule /
                // preschedule request replaced it (ParentRequestId points
                // to it). Superseded rows must not be counted again.
                var supersededIds = classes
                    .Where(c => c.ParentRequestId != null)
                    .Select(c => c.ParentRequestId.Value)
                    .ToHashSet();

                // Only "live" class rows must be completed. Cancelled /
                // Rejected / Expired / Rescheduled rows are not part of
                // the active series.
                var liveClasses = classes
                    .Where(c =>
                        c.Status != "Cancelled" &&
                        c.Status != "Rejected" &&
                        c.Status != "Expired" &&
                        c.Status != "Rescheduled" &&
                        !supersededIds.Contains(c.RequestId))
                    .ToList();

                if (!liveClasses.Any())
                {
                    return BadRequest(new
                    {
                        message = "No active classes found for this course."
                    });
                }

                int completedCount = liveClasses.Count(c =>
                    c.Status == "Complete");

                int requiredCount = liveClasses.Count;

                // Never automatically complete remaining classes.
                if (completedCount < requiredCount)
                {
                    return BadRequest(new
                    {
                        message = "All required classes must be completed before finalizing the course.",

                        completed_classes = completedCount,

                        required_classes = requiredCount,

                        remaining_classes = requiredCount - completedCount
                    });
                }

                // STEP 6: Get hourly rate
                var rate = await db.TutorCourseRates
                    .FirstOrDefaultAsync(r =>
                        r.TutorId == tutor.TutorId &&
                        r.CourseId == request.CourseId);

                if (rate == null)
                {
                    return BadRequest(new
                    {
                        message = "Hourly rate not found."
                    });
                }

                // STEP 7: Calculate total hours
                // Only classes that were actually held (Complete + live).
                decimal totalHours = 0;

                foreach (var cls in liveClasses.Where(c =>
                    c.Status == "Complete"))
                {
                    if (string.IsNullOrWhiteSpace(cls.Time))
                        continue;

                    var parts = cls.Time.Split('-');

                    if (parts.Length != 2)
                        continue;

                    string startText = parts[0].Trim();
                    string endText = parts[1].Trim();

                    // Detect AM/PM from ending time
                    bool endHasPM = endText.EndsWith(
                        "pm", StringComparison.OrdinalIgnoreCase);

                    bool endHasAM = endText.EndsWith(
                        "am", StringComparison.OrdinalIgnoreCase);

                    bool startHasAMPM =
                        startText.EndsWith("am", StringComparison.OrdinalIgnoreCase) ||
                        startText.EndsWith("pm", StringComparison.OrdinalIgnoreCase);

                    // If starting time has no AM/PM, inherit it from ending time.
                    if (!startHasAMPM)
                    {
                        if (endHasPM)
                            startText += " PM";
                        else if (endHasAM)
                            startText += " AM";
                    }

                    if (TimeOnly.TryParse(startText, out TimeOnly start) &&
                        TimeOnly.TryParse(endText, out TimeOnly end))
                    {
                        decimal classHours =
                            (decimal)(end - start).TotalHours;

                        // Handle ranges such as 11:00-1:00 pm.
                        if (classHours <= 0 && !startHasAMPM && endHasPM)
                        {
                            string alternativeStart =
                                parts[0].Trim() + " AM";

                            if (TimeOnly.TryParse(
                                alternativeStart, out TimeOnly morningStart))
                            {
                                classHours =
                                    (decimal)(end - morningStart).TotalHours;
                            }
                        }

                        // Handle overnight classes.
                        if (classHours < 0)
                            classHours += 24;

                        totalHours += classHours;
                    }
                }

                // [MARYAM-M6] double when the class was booked beyond the normal radius
                decimal totalFee = totalHours * rate.HourlyRate * await HouseofTutor.Services.ExtendedRadius.ForGroupAsync(
                    db, tutor.TutorId, liveClasses.OrderBy(c => c.RequestId).LastOrDefault(c => c.RequestGroupId != null)?.RequestGroupId);

                // STEP 8: Save tutor course completion
                tutorCourse.IsCompleted = true;

                tutorCourse.CompletedDate = DateTime.Now;

                if (!string.IsNullOrWhiteSpace(request.Grade))
                {
                    tutorCourse.Grade =
                        request.Grade.Trim().ToUpper();
                }

                // Mark the plan as completed too, so the plan status
                // matches the real state of the course.
                if (plan != null && plan.Status != "Completed")
                {
                    plan.Status = "Completed";
                }

                // STEP 9: Create or update student course fee
                var fee = await db.StudentCourseFees
                    .FirstOrDefaultAsync(f =>
                        f.StudentId == request.StudentId &&
                        f.TutorId == tutor.TutorId &&
                        f.CourseId == request.CourseId);

                if (fee == null)
                {
                    db.StudentCourseFees.Add(new StudentCourseFee
                    {
                        StudentId = request.StudentId,

                        TutorId = tutor.TutorId,

                        CourseId = request.CourseId,

                        TotalFee = totalFee,

                        CreatedDate = DateTime.Now
                    });
                }
                else
                {
                    fee.TotalFee = totalFee;

                    fee.CreatedDate = DateTime.Now;
                }

                await db.SaveChangesAsync();

                return Ok(new
                {
                    success = true,

                    message = "Course finalized successfully.",

                    student_id = request.StudentId,

                    tutor_id = tutor.TutorId,

                    course_id = request.CourseId,

                    completed_classes = completedCount,

                    total_classes = requiredCount,

                    totalHours = totalHours,

                    hourlyRate = rate.HourlyRate,

                    totalFee = totalFee,

                    course_status = "Completed"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error finalizing course.",

                    error = ex.InnerException?.Message ?? ex.Message
                });
            }
        }

        [Authorize]
        [HttpGet("my-courses-for-mark-as-done")]
        public async Task<IActionResult> GetTutorCoursesForMarkDone()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null)
                    return Unauthorized(new { message = "Invalid token" });

                int userId = int.Parse(userIdClaim.Value);

                var tutor = await db.Tutors
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                    return NotFound(new { message = "Tutor not found" });

                var data = await db.Requests
                    .Where(r => r.TutorId == tutor.TutorId)
                    .GroupBy(r => new
                    {
                        r.StudentId,
                        r.CourseId,
                        r.TutorId
                    })
                    .Select(g => new
                    {
                        request_id = g.First().RequestId,

                        student_id = g.Key.StudentId,
                        student_name = g.First().Student.User.FullName,

                        course_id = g.Key.CourseId,
                        course_name = g.First().Course.CourseTitle,

                        status = g.First().Status,

                        is_completed = db.TutorCourses
                            .Where(tc => tc.TutorId == tutor.TutorId &&
                                         tc.CourseId == g.Key.CourseId)
                            .Select(tc => tc.IsCompleted)
                            .FirstOrDefault(),

                        completed_date = db.TutorCourses
                            .Where(tc => tc.TutorId == tutor.TutorId &&
                                         tc.CourseId == g.Key.CourseId)
                            .Select(tc => tc.CompletedDate)
                            .FirstOrDefault(),

                        grade = db.TutorCourses
                            .Where(tc => tc.TutorId == tutor.TutorId &&
                                         tc.CourseId == g.Key.CourseId)
                            .Select(tc => tc.Grade)
                            .FirstOrDefault()
                    })
                    .OrderBy(x => x.student_name)
                    .ThenBy(x => x.course_name)
                    .ToListAsync();

                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = ex.InnerException?.Message ?? ex.Message
                });
            }
        }

        [Authorize]
        [HttpGet("my-students")]
        public async Task<IActionResult> GetMyStudents()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized(new { message = "Invalid token" });

            int userId = int.Parse(userIdClaim.Value);

            var tutor = await db.Tutors
                .FirstOrDefaultAsync(t => t.UserId == userId);

            if (tutor == null)
                return NotFound(new { message = "Tutor not found" });

            var students = await db.Requests
                .Where(r =>
                    r.TutorId == tutor.TutorId &&
                    (r.Status == "Accepted" || r.Status == "Complete" || r.Status == "Cancelled"))
                .Select(r => new TutorStudentCourseDto
                {
                    StudentId = r.Student.StudentId,
                    StudentName = r.Student.User.FullName,

                    CourseId = r.CourseId.Value,
                    CourseName = r.Course.CourseTitle,

                    IsCompleted =
                        db.TutorCourses
                        .Where(tc =>
                            tc.TutorId == tutor.TutorId &&
                            tc.CourseId == r.CourseId)
                        .Select(tc => tc.IsCompleted)
                        .FirstOrDefault(),

                    CompletedDate =
                        db.TutorCourses
                        .Where(tc =>
                            tc.TutorId == tutor.TutorId &&
                            tc.CourseId == r.CourseId)
                        .Select(tc => tc.CompletedDate)
                        .FirstOrDefault(),

                    FeedbackGiven =
                        db.Feedbacks.Any(f =>
                            f.StudentId == r.StudentId &&
                            f.TutorId == tutor.TutorId &&
                            f.CourseId == r.CourseId)
                })
                .Distinct()
                .ToListAsync();

            return Ok(students);
        }

        [Authorize]
        [HttpPost("complete-course")]
        public async Task<IActionResult> CompleteCourse([FromBody] CompleteCourseRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized(new { message = "Invalid token" });

            int userId = int.Parse(userIdClaim.Value);

            var tutor = await db.Tutors
                .FirstOrDefaultAsync(t => t.UserId == userId);

            if (tutor == null)
                return NotFound();

            var tutorCourse = await db.TutorCourses
                .FirstOrDefaultAsync(tc =>
                    tc.TutorId == tutor.TutorId &&
                    tc.CourseId == request.CourseId);

            if (tutorCourse == null)
                return NotFound();

            tutorCourse.IsCompleted = true;
            tutorCourse.CompletedDate = DateTime.UtcNow;

            await db.SaveChangesAsync();

            return Ok(new
            {
                message = "Course completed successfully"
            });
        }

        [Authorize]
        [HttpPost("give-feedback")]
        public async Task<IActionResult> GiveFeedback([FromBody] TutorFeedbackRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized(new { message = "Invalid token" });

            int userId = int.Parse(userIdClaim.Value);

            var tutor = await db.Tutors
                .FirstOrDefaultAsync(t => t.UserId == userId);

            if (tutor == null)
                return NotFound();

            bool exists = await db.Feedbacks.AnyAsync(f =>
                f.StudentId == request.StudentId &&
                f.CourseId == request.CourseId &&
                f.TutorId == tutor.TutorId);

            if (exists)
            {
                return BadRequest(new
                {
                    message = "Feedback already submitted"
                });
            }

            Feedback feedback = new Feedback
            {
                StudentId = request.StudentId,
                TutorId = tutor.TutorId,
                CourseId = request.CourseId,
                Rating = request.Rating,
                Comment = request.Comment,
                FeedbackBy = "Tutor",
                FeedbackDate = DateTime.UtcNow
            };

            db.Feedbacks.Add(feedback);

            await db.SaveChangesAsync();

            return Ok(new
            {
                message = "Feedback submitted successfully"
            });
        }


        // To get Pre-Schedule and Re-Schedule notifications
        [HttpGet("notifications")]
        [Authorize]
        public async Task<IActionResult> GetNotifications()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null)
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Invalid token"
                    });
                }

                int userId = int.Parse(userIdClaim.Value);

                var tutor = await db.Tutors
                    .AsNoTracking()
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Tutor not found"
                    });
                }

                var notifications = await (
                    from r in db.Requests

                    join s in db.Students
                        on r.StudentId equals s.StudentId

                    join u in db.Users
                        on s.UserId equals u.UserId

                    join c in db.Courses
                        on r.CourseId equals c.CourseId

                    where r.TutorId == tutor.TutorId
                          && r.Status == "RequestedByStudent"
                          && (
                                r.RequestType == "Reschedule" ||
                                r.RequestType == "Preschedule"
                             )

                    orderby r.RequestDate descending

                    select new
                    {
                        // Current request information
                        r.RequestId,
                        r.ParentRequestId,
                        r.RequestType,
                        r.Day,
                        r.Time,
                        r.ClassDate,

                        // Original class date
                        r.OriginalClassDate,

                        r.RequestDate,

                        // Student information
                        StudentName = u.FullName,

                        // Course information
                        c.CourseTitle
                    }
                ).ToListAsync();

                return Ok(new
                {
                    success = true,
                    notifications
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "An error occurred while fetching notifications.",
                    error = ex.Message
                });
            }
        }


        //Accept Re & Pre Schedule Request
        [HttpPut("accept-re-and-pre-schedule-request/{requestId}")]
        [Authorize]
        public async Task<IActionResult> AcceptReandPreScheduleRequest(int requestId)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized(new
                {
                    message = "Invalid token"
                });

            int userId = int.Parse(userIdClaim.Value);

            var tutor = await db.Tutors
                .AsNoTracking()
                .FirstOrDefaultAsync(t => t.UserId == userId);

            if (tutor == null)
                return Unauthorized(new
                {
                    message = "Tutor not found"
                });

            var request = await db.Requests
                .FirstOrDefaultAsync(x =>
                    x.RequestId == requestId
                    && x.TutorId == tutor.TutorId);

            if (request == null)
                return NotFound(new
                {
                    message = "Request not found"
                });

            var parent = await db.Requests
                .FirstOrDefaultAsync(x =>
                    x.RequestId == request.ParentRequestId);

            if (parent != null)
            {
                // Keep the original class marked as superseded so it is
                // never counted again as a class to hold.
                parent.Status = "Rescheduled";
            }

            request.Status = "Accepted";

            await db.SaveChangesAsync();
            await HttpContext.RequestServices.GetRequiredService<HouseofTutor.Services.NotificationService>().RescheduledAsync(request.RequestId); // [FRIEND-B2]

            return Ok(new
            {
                success = true,
                message = "Request accepted successfully"
            });
        }

        //Reject Re & Pre Schedule Request
        [HttpPut("reject-re-and-pre-schedule-request/{requestId}")]
        [Authorize]
        public async Task<IActionResult> RejectReandPreScheduleRequest(int requestId)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized(new
                {
                    message = "Invalid token"
                });

            int userId = int.Parse(userIdClaim.Value);

            var tutor = await db.Tutors
                .AsNoTracking()
                .FirstOrDefaultAsync(t => t.UserId == userId);

            if (tutor == null)
                return Unauthorized(new
                {
                    message = "Tutor not found"
                });

            var request = await db.Requests
                .FirstOrDefaultAsync(x =>
                    x.RequestId == requestId
                    && x.TutorId == tutor.TutorId);

            if (request == null)
                return NotFound(new
                {
                    message = "Request not found"
                });

            request.Status = "Rejected";

            // RESTORE THE ORIGINAL CLASS:
            // The reschedule/preschedule request was rejected, so the
            // original class (marked "Rescheduled" when the request was
            // created) must come back as an accepted class.
            var parent = await db.Requests
                .FirstOrDefaultAsync(x =>
                    x.RequestId == request.ParentRequestId);

            if (parent != null && parent.Status == "Rescheduled")
            {
                parent.Status = "Accepted";
            }

            await db.SaveChangesAsync();

            return Ok(new
            {
                success = true,
                message = "Request rejected"
            });
        }

        //to get how many notification
        [HttpGet("notification-badge-count")]
        [Authorize]
        public async Task<IActionResult> GetNotificationBadgeCount()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized(new
                {
                    message = "Invalid token"
                });

            int userId = int.Parse(userIdClaim.Value);

            var tutor = await db.Tutors
                .AsNoTracking()
                .FirstOrDefaultAsync(t => t.UserId == userId);

            if (tutor == null)
                return Unauthorized(new
                {
                    message = "Tutor not found"
                });

            var count = await db.Requests.CountAsync(x =>
                x.TutorId == tutor.TutorId
                && x.Status == "RequestedByStudent"
                && (
                    x.RequestType == "Reschedule"
                    || x.RequestType == "Preschedule"
                )
            );

            return Ok(new
            {
                count
            });
        }

        // =========================================================
        // TUTOR PAYMENT LIST
        // =========================================================
        [Authorize]
        [HttpGet("payment-list")]
        public IActionResult PaymentList()
        {
            try
            {
                // =====================================================
                // 1. GET TUTOR USER ID FROM JWT
                // =====================================================

                int userId = int.Parse(
                    User.FindFirst(ClaimTypes.NameIdentifier).Value
                );


                // =====================================================
                // 2. FIND TUTOR
                // =====================================================

                var tutor = db.Tutors
                    .FirstOrDefault(x => x.UserId == userId);

                if (tutor == null)
                {
                    return NotFound(new
                    {
                        message = "Tutor not found"
                    });
                }


                // =====================================================
                // 3. GET PAYMENT LIST
                //
                // IMPORTANT:
                // Received payments are NOT shown in the list.
                // =====================================================

                var payments = (
                    from payment in db.Payments

                    join fee in db.StudentCourseFees
                        on payment.FeeId equals fee.FeeId

                    join student in db.Students
                        on fee.StudentId equals student.StudentId

                    join user in db.Users
                        on student.UserId equals user.UserId

                    join course in db.Courses
                        on fee.CourseId equals course.CourseId

                    where fee.TutorId == tutor.TutorId
                          && payment.TutorStatus != "Received"

                    select new
                    {
                        payment.PaymentId,
                        Student = user.FullName,
                        Course = course.CourseTitle,
                        payment.Amount,
                        payment.PaymentType,
                        payment.ParentStatus,
                        payment.TutorStatus,
                        payment.PaymentDate
                    }
                ).ToList();

                // [GROUPFEE] payments of study group fees
                var groupRows = (
                    from payment in db.Payments
                    join fee in db.StudyGroupFees on payment.GroupFeeId equals (int?)fee.GroupFeeId
                    join student in db.Students on fee.StudentId equals student.StudentId
                    join user in db.Users on student.UserId equals user.UserId
                    join course in db.Courses on fee.CourseId equals course.CourseId
                    where fee.TutorId == tutor.TutorId
                    select new
                    {
                        payment.PaymentId,
                        Student = user.FullName,
                        Course = course.CourseTitle + " (group)",
                        payment.Amount,
                        payment.PaymentType,
                        payment.ParentStatus,
                        payment.TutorStatus,
                        payment.PaymentDate
                    }
                ).ToList();
                payments.AddRange(groupRows.Where(p => p.TutorStatus != "Received")
                    .Select(p => new { p.PaymentId, p.Student, p.Course, p.Amount, p.PaymentType, p.ParentStatus, p.TutorStatus, p.PaymentDate }));


                // =====================================================
                // 4. CALCULATE TOTAL COLLECTED
                //
                // Only payments whose TutorStatus is "Received"
                // are counted in TotalCollected.
                // =====================================================

                decimal totalCollected = (
                    from payment in db.Payments

                    join fee in db.StudentCourseFees
                        on payment.FeeId equals fee.FeeId

                    where fee.TutorId == tutor.TutorId
                          && payment.TutorStatus == "Received"

                    select (decimal?)payment.Amount
                ).Sum() ?? 0;
                totalCollected += groupRows.Where(p => p.TutorStatus == "Received").Sum(p => p.Amount ?? 0); // [GROUPFEE]


                // =====================================================
                // 5. RETURN BOTH
                // =====================================================

                return Ok(new
                {
                    payments = payments,
                    totalCollected = totalCollected
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error while loading payment list",
                    error = ex.Message
                });
            }
        }

        //Update Payment status Recieved or Not Recieved 
        [Authorize]
        [HttpPut("payment-status")]
        public IActionResult UpdatePaymentStatus(PaymentStatusModel model)
        {
            var payment = db.Payments
                .FirstOrDefault(x => x.PaymentId == model.PaymentId);

            if (payment == null)
                return NotFound();

            if (model.Status != "Received" &&
                model.Status != "NotReceived")
            {
                return BadRequest("Invalid Status.");
            }

            payment.TutorStatus = model.Status;
            payment.PaymentStatus = model.Status == "Received" ? "Accepted" : "Rejected"; // [FRIEND-B3]

            db.SaveChanges();

            return Ok(new
            {
                Message = "Payment Status Updated."
            });
        }

        [Authorize]
        [HttpGet("tutor-course-content/{studentId}/{courseId}")]
        public async Task<IActionResult> GetTutorCourseContent(int studentId, int courseId)
        {
            try
            {
                // =====================================================
                // STEP 1: GET LOGGED-IN USER ID
                // =====================================================

                var userIdClaim =
                    User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

                if (string.IsNullOrEmpty(userIdClaim))
                {
                    return Unauthorized(new
                    {
                        message = "User is not logged in."
                    });
                }

                if (!int.TryParse(userIdClaim, out int userId))
                {
                    return Unauthorized(new
                    {
                        message = "Invalid user ID."
                    });
                }


                // =====================================================
                // STEP 2: FIND TUTOR
                // =====================================================

                var tutor = await db.Tutors
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (tutor == null)
                {
                    return NotFound(new
                    {
                        message = "Tutor not found."
                    });
                }


                // =====================================================
                // STEP 3: VERIFY TUTOR + STUDENT + COURSE
                // =====================================================

                bool hasRelationship =
                    await db.Requests.AnyAsync(r =>
                        r.StudentId == studentId &&
                        r.TutorId == tutor.TutorId &&
                        r.CourseId == courseId
                    );

                if (!hasRelationship)
                {
                    return Forbid();
                }


                // =====================================================
                // STEP 4: GET COURSE CONTENT
                // =====================================================

                var content =
                    await db.StudentCourseContents
                    .Where(c =>
                        c.StudentId == studentId &&
                        c.CourseId == courseId)
                    .OrderByDescending(c => c.UploadedDate)
                    .Select(c => new
                    {
                        content_id = c.ContentId,

                        student_id = c.StudentId,

                        course_id = c.CourseId,

                        course_title =
                            c.Course.CourseTitle,

                        title = c.Title,

                        description = c.Description,

                        file_name = c.FileName,

                        file_path = c.FilePath,

                        uploaded_date = c.UploadedDate
                    })
                    .ToListAsync();


                // =====================================================
                // STEP 5: CREATE CORRECT FILE URL
                //
                // IMPORTANT:
                //
                // API:
                // http://192.168.137.1:5000/api
                //
                // Static file:
                // http://192.168.137.1:5000/CourseContent/file.jpg
                //
                // NOT:
                // http://192.168.137.1:5000/api/CourseContent/file.jpg
                // =====================================================

                var result = content.Select(c =>
                {
                    string fileUrl = null;

                    if (!string.IsNullOrWhiteSpace(c.file_path))
                    {
                        string cleanPath = c.file_path
                            .Replace("\\", "/")
                            .TrimStart('/');

                        // -------------------------------------------------
                        // If database contains:
                        //
                        // CourseContent/Student_2_Course_1.jpg
                        //
                        // OR:
                        //
                        // /CourseContent/Student_2_Course_1.jpg
                        // -------------------------------------------------

                        fileUrl =
                            $"{Request.Scheme}://{Request.Host}/{cleanPath}";
                    }
                    else if (!string.IsNullOrWhiteSpace(c.file_name))
                    {
                        // -------------------------------------------------
                        // Fallback if FilePath is empty
                        // -------------------------------------------------

                        string cleanFileName =
                            Uri.EscapeDataString(c.file_name);

                        fileUrl =
                            $"{Request.Scheme}://{Request.Host}/CourseContent/{cleanFileName}";
                    }

                    return new
                    {
                        content_id = c.content_id,

                        student_id = c.student_id,

                        course_id = c.course_id,

                        course_title = c.course_title,

                        title = c.title,

                        description = c.description,

                        file_name = c.file_name,

                        file_path = c.file_path,

                        // NEW:
                        // Correct URL for opening file
                        file_url = fileUrl,

                        uploaded_date = c.uploaded_date
                    };
                }).ToList();


                // =====================================================
                // STEP 6: RETURN RESPONSE
                // =====================================================

                return Ok(new
                {
                    status = "Success",

                    message =
                        result.Count > 0
                            ? "Course content found."
                            : "No course content uploaded yet.",

                    count = result.Count,

                    data = result
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message =
                        "Error: " +
                        (ex.InnerException?.Message ?? ex.Message)
                });
            }
        }

        // ============================================================
        // 2. NORMALIZE DAY
        // Handles Mon vs Monday, Sat vs Saturday, etc.
        // ============================================================

        private string NormalizeDay(string day)
        {
            if (string.IsNullOrWhiteSpace(day))
                return "";

            string value = day.Trim().ToLowerInvariant();

            switch (value)
            {
                case "mon":
                case "monday":
                    return "monday";

                case "tue":
                case "tues":
                case "tuesday":
                    return "tuesday";

                case "wed":
                case "wednesday":
                    return "wednesday";

                case "thu":
                case "thur":
                case "thurs":
                case "thursday":
                    return "thursday";

                case "fri":
                case "friday":
                    return "friday";

                case "sat":
                case "saturday":
                    return "saturday";

                case "sun":
                case "sunday":
                    return "sunday";

                default:
                    return value;
            }
        }


        // ============================================================
        // 3. NORMALIZE TIME
        // Handles spaces, capitalization and dash differences.
        // ============================================================

        private string NormalizeTime(string time)
        {
            if (string.IsNullOrWhiteSpace(time))
                return "";

            return time
                .Trim()
                .ToLowerInvariant()
                .Replace(" ", "")
                .Replace("Ã¢â‚¬â€œ", "-")
                .Replace("Ã¢â‚¬â€", "-");
        }

        private string NormalizePlanDay(string? day)
        {
            if (string.IsNullOrWhiteSpace(day))
                return "";

            string value = day.Trim().ToLower();

            return value switch
            {
                "monday" => "mon",
                "mon" => "mon",

                "tuesday" => "tue",
                "tue" => "tue",
                "tues" => "tue",

                "wednesday" => "wed",
                "wed" => "wed",

                "thursday" => "thu",
                "thu" => "thu",
                "thur" => "thu",
                "thurs" => "thu",

                "friday" => "fri",
                "fri" => "fri",

                "saturday" => "sat",
                "sat" => "sat",

                "sunday" => "sun",
                "sun" => "sun",

                _ => value.Length >= 3 ? value.Substring(0, 3) : value
            };
        }

        private string NormalizePlanTime(string? time)
        {
            if (string.IsNullOrWhiteSpace(time))
                return "";

            return time
                .Replace(" ", "")
                .ToLower();
        }

        private DateOnly GetPlanDateForDay(DateOnly fromDate, string day)
        {
            string normalizedDay = NormalizePlanDay(day);

            DayOfWeek targetDay = normalizedDay switch
            {
                "mon" => DayOfWeek.Monday,
                "tue" => DayOfWeek.Tuesday,
                "wed" => DayOfWeek.Wednesday,
                "thu" => DayOfWeek.Thursday,
                "fri" => DayOfWeek.Friday,
                "sat" => DayOfWeek.Saturday,
                "sun" => DayOfWeek.Sunday,

                _ => throw new Exception("Invalid schedule day: " + day)
            };

            int daysToAdd =
                ((int)targetDay - (int)fromDate.DayOfWeek + 7) % 7;

            return fromDate.AddDays(daysToAdd);
        }

        // =========================================================
        // Parses a time range string like "4:00-5:00 pm" into
        // start/end TimeOfDay values. Used to match the weekly
        // slots stored in Request_Slot (start/end TIME columns)
        // against the schedule strings.
        // =========================================================

        private bool TryParsePlanTimeRange(
            string? timeRange,
            out TimeSpan startTime,
            out TimeSpan endTime)
        {
            startTime = TimeSpan.Zero;
            endTime = TimeSpan.Zero;

            if (string.IsNullOrWhiteSpace(timeRange))
            {
                return false;
            }

            string value =
                timeRange
                    .Trim()
                    .ToLower()
                    .Replace(" ", "");


            // =====================================================
            // EXAMPLE:
            // 4:00-5:00pm
            // =====================================================

            var parts =
                value.Split(
                    '-',
                    StringSplitOptions.RemoveEmptyEntries);

            if (parts.Length != 2)
            {
                return false;
            }


            string startPart = parts[0];
            string endPart = parts[1];


            // =====================================================
            // IF AM/PM ONLY EXISTS ON END TIME
            //
            // 4:00-5:00pm
            //
            // APPLY SAME AM/PM TO START
            // =====================================================

            bool endHasAm =
                endPart.Contains("am");

            bool endHasPm =
                endPart.Contains("pm");

            bool startHasAm =
                startPart.Contains("am");

            bool startHasPm =
                startPart.Contains("pm");


            if (!startHasAm &&
                !startHasPm &&
                (endHasAm || endHasPm))
            {
                startPart +=
                    endHasAm ? "am" : "pm";
            }


            // =====================================================
            // ADD SPACE BEFORE AM/PM
            // =====================================================

            startPart =
                startPart
                    .Replace("am", " am")
                    .Replace("pm", " pm")
                    .Trim();

            endPart =
                endPart
                    .Replace("am", " am")
                    .Replace("pm", " pm")
                    .Trim();


            // =====================================================
            // PARSE START
            // =====================================================

            if (!DateTime.TryParse(
                    startPart,
                    out DateTime startDateTime))
            {
                return false;
            }


            // =====================================================
            // PARSE END
            // =====================================================

            if (!DateTime.TryParse(
                    endPart,
                    out DateTime endDateTime))
            {
                return false;
            }


            startTime =
                startDateTime.TimeOfDay;

            endTime =
                endDateTime.TimeOfDay;


            // =====================================================
            // VALID RANGE
            // =====================================================

            if (startTime >= endTime)
            {
                return false;
            }


            return true;
        }

    }

    //Dto stand for (Data Transfer Object)
    public class SaveScheduleDto
    {
        public string? TeachType { get; set; }

        public DateOnly? StartDate { get; set; }

        public DateOnly? EndDate { get; set; }

        public List<SlotDto> Slots { get; set; } = new();
    }

    public class SlotDto
    {
        public string Day { get; set; } = string.Empty;

        public string Time { get; set; } = string.Empty;
    }

    //See student Request
    public class TutorRequestDto
    {
        public int request_id { get; set; }
        public string student_name { get; set; }
        public string course_name { get; set; }
        public string request_date { get; set; }
        public string status { get; set; }
    }

    //Tutor today classes
    public class TodayClassDto
    {
        public int request_id { get; set; }
        public string student_name { get; set; }
        public string course_name { get; set; }
        public string time { get; set; }
        public string date { get; set; }
    }

    //Tutor Add courses
    public class TutorCourseGradeDto
    {
        public int CourseId { get; set; }
        public string Grade { get; set; }   // A, B, C, D, F
        public decimal HourlyRate { get; set; }
        public string Institute { get; set; }
    }

    //to get all course
    public class CourseDto
    {
        public int course_id { get; set; }
        public string course_name { get; set; }
    }

    public class AddTutorCoursesDto
    {
        public List<AddTutorCourseItemDto> Courses { get; set; } = new List<AddTutorCourseItemDto>();
    }

    public class AddTutorCourseItemDto
    {
        public int CourseId { get; set; }

        public string Grade { get; set; }

        public string Institute { get; set; }

        public decimal HourlyRate { get; set; }

        // Previous teacher information
        public string PreviousTeacher { get; set; }

        // [FRIEND-B1] grade proof, required for every new course
        public IFormFile? TranscriptFile { get; set; }

        // OPTIONAL at binding: NULL is allowed for theory
        // subjects. It is validated in code and becomes
        // required only for programming courses.
        // (With <Nullable>enable</Nullable>, a non-nullable
        // string here would be treated as [Required] by
        // [ApiController] and reject NULL at model binding.)
        public string? ProgrammingLanguage { get; set; }

        // Optional: unspecified = lab not completed
        public bool? LabCompleted { get; set; }

        // Optional
        public int? StudyYear { get; set; }
    }


    //Get All Classes of Tutor
    public class TutorClassDto
    {
        public int request_id { get; set; }
        public string student_name { get; set; }
        public string course_name { get; set; }
        public string day { get; set; }
        public string time { get; set; }
        public string date { get; set; }
    }

    //For Tutor Dashboard
    public class TutorDashboardDto
    {
        public int TotalClasses { get; set; }
        public List<TutorStudentClassDto> Students { get; set; } = new();
    }

    public class TutorStudentClassDto
    {
        public int StudentId { get; set; }
        public string StudentName { get; set; } = "";
        public int TotalClasses { get; set; }
        public List<ClassDetailDto> Classes { get; set; } = new();
    }

    public class ClassDetailDto
    {
        public int RequestId { get; set; }
        public DateOnly? ClassDate { get; set; }
        public string? Time { get; set; }
        public string? RequestType { get; set; }
        public string? Status { get; set; }
    }

    // Course Mark as Done DTO
    public class MarkCourseDoneRequest
    {
        public int StudentId { get; set; }
        public int CourseId { get; set; }
        public string? Grade { get; set; }
    }

    //Get Student studying the course from the logined tutor
    public class TutorStudentCourseDto
    {
        public int StudentId { get; set; }

        public string StudentName { get; set; }

        public int CourseId { get; set; }

        public string CourseName { get; set; }

        public bool IsCompleted { get; set; }

        public DateTime? CompletedDate { get; set; }

        public bool FeedbackGiven { get; set; }
    }

    //Complete Course
    public class CompleteCourseRequest
    {
        public int CourseId { get; set; }
    }

    //Give Feedback
    // [TASK-11: Class attendance] START - request bodies for POST save-class-report
    public class SaveClassReportRequest
    {
        public int RequestId { get; set; }

        // what the tutor taught in this class (free text, only used when the course has no admin topics)
        public string? Topic { get; set; }

        // [TASK-11: Course topics] titles picked from the admin topic list of the course
        public List<string>? Topics { get; set; }

        // one entry per student of the class
        public List<ClassAttendanceItem>? Attendance { get; set; }
    }

    public class ClassAttendanceItem
    {
        // the Request row of that student for this class
        public int RequestId { get; set; }

        public bool Present { get; set; }

        public string? Status { get; set; } // [MARYAM-M3] "Late" / "Excused", optional
        public string? Remarks { get; set; } // [MESAM] optional
    }
    // [TASK-11] END

    // [TASK-17: Test marks] request body for POST test-marks
    public class TestMarkDto
    {
        public int StudentId { get; set; }
        public int CourseId { get; set; }
        public string Title { get; set; } = "";
        public string? Topic { get; set; }
        public decimal Obtained { get; set; }
        public decimal Total { get; set; }
        public string TestDate { get; set; } = "";
    }

    // [TASK-13: Make-up class] request body for POST create-makeup
    public class OutsideRadiusDto
    {
        public bool Accept { get; set; }
        public double? MaximumRadius { get; set; }
    }

    public class CreateMakeUpRequest
    {
        public int? StudyGroupId { get; set; }
        public int? StudentId { get; set; }
        public int? CourseId { get; set; }
        public string ClassDate { get; set; } = "";
        public string Time { get; set; } = "";
        public List<string>? Topics { get; set; }
        public List<int>? StudentIds { get; set; } // [MARYAM-M2] group members to invite; null = all
    }

    // [TASK-11: Group attendance] START - request bodies for POST save-group-attendance
    public class SaveGroupAttendanceRequest
    {
        public int StudyGroupId { get; set; }
        public string? ClassDate { get; set; }
        public string? ClassTime { get; set; }
        public string? Topic { get; set; }
        public List<string>? Topics { get; set; } // [TASK-11: Course topics] titles picked from the admin topic list
        public List<GroupAttendanceItem>? Attendance { get; set; }
    }

    public class GroupAttendanceItem
    {
        public int StudentId { get; set; }
        public bool Present { get; set; }
        public string? Status { get; set; } // [MARYAM-M3] "Late" / "Excused", optional
        public string? Remarks { get; set; } // [MESAM] optional
    }
    // [TASK-11] END
    public class TutorFeedbackRequest
    {
        public int StudentId { get; set; }

        public int CourseId { get; set; }

        public int Rating { get; set; }

        public string Comment { get; set; }
    }

    public class PaymentStatusModel
    {
        public int PaymentId { get; set; }
        public string Status { get; set; } // Received / NotReceived
    }

    public class RescheduleRequestDto
    {
        public int ParentRequestId { get; set; }

        public DateTime NewClassDate { get; set; }

        public string Day { get; set; }

        public string Time { get; set; }
    }

    // DTO for POST /Tutor/reschedule (auto re-schedule)
    public class RescheduleRequestIdDto
    {
        public int RequestId { get; set; }
    }

    // DTO for POST /Tutor/manual-schedule (manual re-schedule fallback)
    public class ManualScheduleDto
    {
        public int RequestId { get; set; }

        public string? Day { get; set; }

        public string? Time { get; set; }

        public DateTime? ClassDate { get; set; }

        public string? RequestType { get; set; }
    }

    public class AvailableSlotDto
    {
        public string Day { get; set; }

        public string Time { get; set; }

        public DateTime ClassDate { get; set; }
    }

}

