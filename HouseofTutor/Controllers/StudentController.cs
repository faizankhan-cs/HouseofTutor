using HouseofTutor.Models;
using HouseofTutor.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace HouseofTutorAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StudentController : ControllerBase
    {
        private readonly HouseofTutorContext db;
        public StudentController(HouseofTutorContext _db)
        {
            db = _db;
        }

        //Save Schedule like Tutor(Multiple)
        [Authorize]
        [HttpPost("save-student-schedule")]
        public async Task<IActionResult> SaveStudentSchedule([FromBody] StudentSaveScheduleDto dto)
        {
            // ====================================================
            // VALIDATE DTO
            // ====================================================
            if (dto == null)
            {
                return BadRequest(new
                {
                    message = "No data provided"
                });
            }

            // ====================================================
            // GET USER
            // ====================================================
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

            var student = await db.Students
                .FirstOrDefaultAsync(s =>
                    s.UserId == userId);

            if (student == null)
            {
                return NotFound(new
                {
                    message = "Student not found"
                });
            }

            // ====================================================
            // REMOVE OLD SCHEDULES
            // ====================================================
            var oldSchedules = await db.StudentSchedules
                .Where(s => s.StudentId == student.StudentId)
                .ToListAsync();

            if (oldSchedules.Any())
            {
                db.StudentSchedules.RemoveRange(oldSchedules);
                await db.SaveChangesAsync();
            }

            // ====================================================
            // VALIDATION
            // ====================================================
            if (dto.slots == null || dto.slots.Count == 0)
            {
                return BadRequest(new
                {
                    message = "Please select schedule slots"
                });
            }

            var newSchedules = new List<StudentSchedule>();

            // ====================================================
            // SPECIFIC TIME
            // ====================================================
            if (dto.availabilityType?.ToLower() == "specific")
            {
                if (dto.startDate == null ||
                    dto.endDate == null)
                {
                    return BadRequest(new
                    {
                        message =
                            "Start date and End date required"
                    });
                }

                foreach (var slot in dto.slots)
                {
                    newSchedules.Add(new StudentSchedule
                    {
                        StudentId = student.StudentId,

                        Day = slot.day.Trim(),
                        Time = slot.time.Trim(),

                        StartDate = dto.startDate,
                        EndDate = dto.endDate,

                        Type = "Specific Time"
                    });
                }
            }

            // ====================================================
            // FULL TIME
            // ====================================================
            else
            {
                foreach (var slot in dto.slots)
                {
                    newSchedules.Add(new StudentSchedule
                    {
                        StudentId = student.StudentId,

                        Day = slot.day.Trim(),
                        Time = slot.time.Trim(),

                        StartDate = null,
                        EndDate = null,

                        Type = "Full Time"
                    });
                }
            }

            // ====================================================
            // SAVE NEW SCHEDULE
            // ====================================================
            await db.StudentSchedules
                .AddRangeAsync(newSchedules);

            await db.SaveChangesAsync();

            return Ok(new
            {
                message =
                    "Student schedule updated successfully",

                total = newSchedules.Count
            });
        }

        //Shown in StudentHome Slots
        [Authorize]
        [HttpGet("get-student-schedules")]
        public async Task<IActionResult> GetStudentSchedules()
        {
            try
            {
                // =========================================
                // GET USER
                // =========================================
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

                // =========================================
                // FIND STUDENT
                // =========================================
                var student = await db.Students
                    .FirstOrDefaultAsync(s =>
                        s.UserId == userId);

                if (student == null)
                {
                    return NotFound(new
                    {
                        message = "Student not found"
                    });
                }

                // =========================================
                // GET SCHEDULES
                // =========================================
                var schedules = await db.StudentSchedules
                    .Where(s =>
                        s.StudentId == student.StudentId)
                    .Select(s => new
                    {
                        id = s.ScheduleId,

                        day = s.Day,

                        time = s.Time,

                        startDate = s.StartDate,

                        endDate = s.EndDate,

                        type = s.Type
                    })
                    .ToListAsync();

                // =========================================
                // RETURN
                // =========================================
                return Ok(schedules);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = ex.InnerException?.Message ?? ex.Message
                });
            }
        }

        //Get The Schedule from Database to show in DropDown
        [Authorize]
        [HttpGet("get-student-schedule")]
        public async Task<IActionResult> GetStudentSchedule()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null)
                    return Unauthorized(new { message = "Invalid token" });

                int userId = int.Parse(userIdClaim.Value);

                var student = await db.Students
                    .FirstOrDefaultAsync(s => s.UserId == userId);

                if (student == null)
                    return NotFound(new { message = "Student not found" });

                var schedules = await db.StudentSchedules
                    .Where(s => s.StudentId == student.StudentId)
                    .Select(s => new
                    {
                        day = s.Day,
                        time = s.Time
                    })
                    .OrderBy(s => s.day)
                    .ThenBy(s => s.time)
                    .ToListAsync();

                return Ok(new
                {
                    success = true,
                    message = "Student schedule fetched successfully",
                    data = schedules
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error fetching schedule",
                    error = ex.Message
                });
            }
        }

        // GET MY COURSES 
        [Authorize]
        [HttpGet("my-courses")]
        public async Task<IActionResult> GetStudentCourses()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)
                              ?? User.FindFirst("sub");

            if (userIdClaim == null)
                return Unauthorized(new { message = "Invalid token" });

            int userId = int.Parse(userIdClaim.Value);

            var student = await db.Students
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null)
                return NotFound(new { message = "Student not found" });

            var courses = await db.StudentCourses
                .Where(sc => sc.StudentId == student.StudentId)
                .Include(sc => sc.Course)
                .Select(sc => new CourseDto
                {
                    course_id = sc.Course.CourseId,
                    course_name = sc.Course.CourseTitle
                })
                .ToListAsync();

            return Ok(courses);
        }

        // GET ALL COURSES
        [Authorize]
        [HttpGet("all-courses")]
        public async Task<IActionResult> GetAllCourses()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)
                              ?? User.FindFirst("sub");

            if (userIdClaim == null)
                return Unauthorized(new { message = "Invalid token" });

            int userId = int.Parse(userIdClaim.Value);

            var student = await db.Students
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null)
                return NotFound(new { message = "Student not found" });

            var selectedCourseIds = await db.StudentCourses
                .Where(sc => sc.StudentId == student.StudentId)
                .Select(sc => sc.CourseId)
                .ToListAsync();

            var courses = await db.Courses
                .Where(c => !selectedCourseIds.Contains(c.CourseId))
                .Select(c => new CourseDto
                {
                    course_id = c.CourseId,
                    course_name = c.CourseTitle
                })
                .ToListAsync();

            return Ok(courses);
        }

        // ADD COURSES
        [Authorize]
        [HttpPost("add-courses")]
        public async Task<IActionResult> AddStudentCourses([FromBody] AddStudentCoursesDto dto)
        {
            if (dto == null || dto.courseIds == null || dto.courseIds.Count == 0)
                return BadRequest(new { message = "No courses selected" });

            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)
                              ?? User.FindFirst("sub");

            if (userIdClaim == null)
                return Unauthorized(new { message = "Invalid token" });

            int userId = int.Parse(userIdClaim.Value);

            var student = await db.Students
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null)
                return NotFound(new { message = "Student not found" });

            var newEntries = new List<StudentCourse>();

            foreach (var courseId in dto.courseIds)
            {
                bool exists = await db.StudentCourses.AnyAsync(sc =>
                    sc.StudentId == student.StudentId &&
                    sc.CourseId == courseId
                );

                if (!exists)
                {
                    newEntries.Add(new StudentCourse
                    {
                        StudentId = student.StudentId,
                        CourseId = courseId
                    });
                }
            }

            if (newEntries.Count > 0)
            {
                await db.StudentCourses.AddRangeAsync(newEntries);
                await db.SaveChangesAsync();
            }

            return Ok(new
            {
                message = "Courses added successfully",
                added = newEntries.Count
            });
        }

        //Search Tutor based on schedule and tutor's Radius
        [HttpGet("search-by-time-location")]
        public async Task<IActionResult> SearchTutorByTimeAndLocation(string day, string time, double userLat, double userLng, int courseId)
        {
            try
            {
                if (string.IsNullOrEmpty(day) ||
                    string.IsNullOrEmpty(time))
                {
                    return BadRequest(new
                    {
                        message = "Day or time missing"
                    });
                }

                string inputDay = day.Trim().ToLower();

                string inputTime = time
                    .Trim()
                    .ToLower()
                    .Replace(" ", "");

                Console.WriteLine("INPUT DAY: " + inputDay);
                Console.WriteLine("INPUT TIME: " + inputTime);

                // =========================================
                // GET BUSY TUTORS
                // =========================================
                var busyTutorIds = await db.Requests
                    .Where(r => r.Status.ToLower() == "accepted")
                    .Select(r => new
                    {
                        r.TutorId,
                        Time = r.Time.ToLower().Replace(" ", "")
                    })
                    .ToListAsync();

                var filteredBusyTutors = busyTutorIds
                    .Where(x =>
                        x.Time.Contains(inputDay) &&
                        x.Time.Contains(inputTime))
                    .Select(x => x.TutorId)
                    .Distinct()
                    .ToList();

                // =========================================
                // AVAILABLE TUTORS
                // =========================================
                var tutors = await (
                    from sch in db.Schedules

                    join t in db.Tutors
                        on sch.TutorId equals t.TutorId

                    join u in db.Users
                        on t.UserId equals u.UserId

                    join tc in db.TutorCourses
                        on t.TutorId equals tc.TutorId

                    where
                        sch.Day.ToLower().Trim() == inputDay
                        &&
                        sch.Time.ToLower().Replace(" ", "") == inputTime
                        &&
                        tc.CourseId == courseId
                        &&
                        !filteredBusyTutors.Contains(t.TutorId)
                        &&
                        t.Latitude != null
                        &&
                        t.Longitude != null

                    select new
                    {
                        Tutor = t,
                        User = u,
                        ScheduleTime = sch.Time,
                        ScheduleDay = sch.Day
                    }
                )
                .Distinct()
                .ToListAsync();

                Console.WriteLine("TUTORS FOUND: " + tutors.Count);

                // =========================================
                // GET RATINGS
                // =========================================
                var tutorRatings = await db.Feedbacks
                    .Where(f => f.FeedbackBy == "Student")
                    .GroupBy(f => f.TutorId)
                    .Select(g => new
                    {
                        TutorId = g.Key,
                        AverageRating = g.Average(x => x.Rating),
                        TotalReviews = g.Count()
                    })
                    .ToListAsync();

                // =========================================
                // DISTANCE + RATING FILTER
                // =========================================
                var result = tutors
                    .Select(x =>
                    {
                        double distance = CalculateDistance(
                            userLat,
                            userLng,
                            x.Tutor.Latitude ?? 0,
                            x.Tutor.Longitude ?? 0
                        );

                        double tutorRadius =
                            (double)(x.Tutor.Radius ?? 0);

                        var ratingInfo = tutorRatings
                            .FirstOrDefault(r =>
                                r.TutorId == x.Tutor.TutorId);

                        return new TutorSearchResultDto
                        {
                            tutor_id = x.Tutor.TutorId,
                            tutor_name = x.User.FullName,
                            location = x.Tutor.Location,
                            distance = distance,
                            tutor_radius = tutorRadius,

                            average_rating = ratingInfo != null
                                            ? Math.Round((double)ratingInfo.AverageRating, 1) : 0,

                            total_reviews = ratingInfo != null
                                ? ratingInfo.TotalReviews
                                : 0
                        };
                    })
                    .Where(t =>
                        t.distance <= t.tutor_radius
                    )

                    // Highest Rated First
                    .OrderByDescending(t => t.average_rating)

                    // More Reviews First
                    .ThenByDescending(t => t.total_reviews)

                    // Nearest Tutor First
                    .ThenBy(t => t.distance)

                    .ToList();

                // =========================================
                // NO TUTORS FOUND
                // =========================================
                if (result.Count == 0)
                {
                    return NotFound(new
                    {
                        message = "No tutors available in your area"
                    });
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = ex.InnerException?.Message ?? ex.Message
                });
            }
        }

        //All Classes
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
                // Find Student
                var student = await db.Students
                    .FirstOrDefaultAsync(s => s.UserId == userId);

                if (student == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Student not found"
                    });
                }
                // Fetch Student Classes
                var classes = await (
                    from r in db.Requests
                    join t in db.Tutors
                        on r.TutorId equals t.TutorId
                    join tu in db.Users
                        on t.UserId equals tu.UserId
                    join c in db.Courses
                        on r.CourseId equals c.CourseId
                    where r.StudentId == student.StudentId
                          && r.Status == "Accepted"
                    orderby r.ClassDate descending
                    select new
                    {
                        request_id = r.RequestId,
                        tutor_id = t.TutorId,
                        tutor_name = tu.FullName,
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
                    message = "Student classes fetched successfully",
                    data = classes
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.InnerException?.Message ?? ex.Message
                });
            }
        }

        //Today Classes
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

                var student = await db.Students
                    .FirstOrDefaultAsync(s => s.UserId == userId);

                if (student == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Student not found"
                    });
                }

                var today = DateOnly.FromDateTime(DateTime.Today);

                var classes = await (
                    from r in db.Requests
                    join t in db.Tutors
                        on r.TutorId equals t.TutorId
                    join tu in db.Users
                        on t.UserId equals tu.UserId
                    join c in db.Courses
                        on r.CourseId equals c.CourseId
                    where r.StudentId == student.StudentId
                          && r.Status == "Accepted"
                          && r.ClassDate == today
                    orderby r.Time
                    select new
                    {
                        request_id = r.RequestId,
                        tutor_id = t.TutorId,
                        tutor_name = tu.FullName,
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
                    message = ex.InnerException?.Message ?? ex.Message
                });
            }
        }

        //Tutor available slots 
        [HttpGet("available-slots/{requestId}")]
        public async Task<IActionResult> GetAvailableRescheduleSlots(int requestId)
        {
            var request = await db.Requests
                .FirstOrDefaultAsync(x => x.RequestId == requestId);

            if (request == null)
                return NotFound("Request not found");

            // =====================================================
            // GET TUTOR SCHEDULES
            // =====================================================

            var tutorSchedules = await db.Schedules
                .Where(x => x.TutorId == request.TutorId)
                .ToListAsync();

            // =====================================================
            // GET ACCEPTED CLASSES OF TUTOR
            // =====================================================

            var bookedRequests = await db.Requests
                .Where(x =>
                    x.TutorId == request.TutorId &&
                    x.Status == "Accepted")
                .ToListAsync();

            List<AvailableSlotDto> availableSlots = new();

            foreach (var slot in tutorSchedules)
            {
                bool alreadyAdded = availableSlots.Any(x =>
                    x.Day.Trim().ToLower() ==
                    slot.Day.Trim().ToLower()
                    &&
                    x.Time.Replace(" ", "").ToLower() ==
                    slot.Time.Replace(" ", "").ToLower());

                if (alreadyAdded)
                    continue;

                availableSlots.Add(new AvailableSlotDto
                {
                    Day = slot.Day,
                    Time = slot.Time,
                    ClassDate = DateTime.Today
                });
            }

            return Ok(availableSlots);
        }

        //Request for Re-Schedule to tutor
        [HttpPost("create-reschedule")]
        public async Task<IActionResult> CreateReschedule(RescheduleRequestDto dto)
        {
            var oldRequest = await db.Requests
                .FirstOrDefaultAsync(x => x.RequestId == dto.ParentRequestId);

            if (oldRequest == null)
                return NotFound("Original class not found");

            // Check accepted class conflict

            bool slotBusy = await db.Requests.AnyAsync(x =>
                x.Status == "Accepted"
                && x.ClassDate == DateOnly.FromDateTime(dto.NewClassDate)
                && x.Time == dto.Time
                && (
                    x.TutorId == oldRequest.TutorId
                    || x.StudentId == oldRequest.StudentId
                ));

            if (slotBusy)
                return BadRequest("Slot already booked");

            // Prevent duplicate pending request

            bool pendingExists = await db.Requests.AnyAsync(x =>
                x.ParentRequestId == dto.ParentRequestId
                && x.RequestType == "Reschedule"
                && x.Status == "Pending");

            if (pendingExists)
                return BadRequest("Reschedule request already pending");

            var newRequest = new Request
            {
                StudentId = oldRequest.StudentId,
                TutorId = oldRequest.TutorId,
                CourseId = oldRequest.CourseId,

                Day = dto.Day,
                Time = dto.Time,

                ClassDate = DateOnly.FromDateTime(dto.NewClassDate),

                Status = "RequestedByStudent",
                RequestType = "Reschedule",

                ParentRequestId = oldRequest.RequestId,

                RequestDate = DateTime.Now
            };

            db.Requests.Add(newRequest);

            await db.SaveChangesAsync();

            return Ok(new
            {
                message = "Reschedule request sent successfully"
            });
        }

        //Request for Pre-Schedule to tutor 
        [HttpPost("create-preschedule")]
        public async Task<IActionResult> CreatePreschedule(RescheduleRequestDto dto)
        {
            var oldRequest = await db.Requests
                .FirstOrDefaultAsync(x => x.RequestId == dto.ParentRequestId);

            if (oldRequest == null)
                return NotFound("Original class not found");

            bool slotBusy = await db.Requests.AnyAsync(x =>
                x.Status == "Accepted"
                && x.ClassDate == DateOnly.FromDateTime(dto.NewClassDate)
                && x.Time == dto.Time
                && (
                    x.TutorId == oldRequest.TutorId
                    || x.StudentId == oldRequest.StudentId
                ));

            if (slotBusy)
                return BadRequest("Slot already booked");

            bool pendingExists = await db.Requests.AnyAsync(x =>
                x.ParentRequestId == dto.ParentRequestId
                && x.RequestType == "Preschedule"
                && x.Status == "Pending");

            if (pendingExists)
                return BadRequest("Preschedule request already pending");

            var request = new Request
            {
                StudentId = oldRequest.StudentId,
                TutorId = oldRequest.TutorId,
                CourseId = oldRequest.CourseId,

                Day = dto.Day,
                Time = dto.Time,

                ClassDate = DateOnly.FromDateTime(dto.NewClassDate),

                Status = "RequestedByStudent",
                RequestType = "Preschedule",

                ParentRequestId = oldRequest.RequestId,

                RequestDate = DateTime.Now
            };

            db.Requests.Add(request);

            await db.SaveChangesAsync();

            return Ok(new
            {
                message = "Pre-schedule request sent successfully"
            });
        }

        //Request to Tutor for normal class
        [HttpPost("create-request")]
        public async Task<IActionResult> CreateRequest([FromBody] CreateRequestDto dto)
        {
            try
            {
                Console.WriteLine($"DAY: {dto.day}, TIME: {dto.time}");

                if (string.IsNullOrEmpty(dto.day) ||
                    string.IsNullOrEmpty(dto.time))
                {
                    return BadRequest(new { message = "Day or time missing" });
                }

                var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);

                var student = await db.Students
                    .FirstOrDefaultAsync(s => s.UserId == userId);

                if (student == null)
                {
                    return NotFound(new { message = "Student not found" });
                }
                string fullTime = $"{dto.day}, {dto.time}";
                var request = new Request
                {
                    StudentId = student.StudentId,
                    TutorId = dto.tutor_id,
                    CourseId = dto.course_id,
                    Time = fullTime,
                    RequestDate = DateTime.Now,
                    Status = "Pending",
                    ClassDate = dto.class_date,
                    Day = dto.day,
                    RequestType = "Normal",
                    ParentRequestId = null
                };

                db.Requests.Add(request);

                await db.SaveChangesAsync();

                return Ok(new
                {
                    message = "Class request created successfully",
                    request_id = request.RequestId,
                    request_type = request.RequestType
                });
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
        [HttpGet("my-profile")]
        public async Task<IActionResult> GetStudentProfile()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null)
                    return Unauthorized(new { message = "Invalid token" });

                int userId = int.Parse(userIdClaim.Value);

                var studentData = await db.Students
                    .Include(s => s.User)
                    .Where(s => s.UserId == userId)
                    .Select(s => new
                    {
                        student_id = s.StudentId,
                        full_name = s.User.FullName,
                        email = s.User.Email,
                        cnic = s.User.Cnic,
                        phone = s.User.Phone,
                        location = s.Location,
                        latitude = s.Latitude,
                        longitude = s.Longitude
                    })
                    .FirstOrDefaultAsync();

                if (studentData == null)
                    return NotFound(new { message = "Student not found" });

                return Ok(studentData);
            }
            catch (Exception ex)
            {
                Console.WriteLine("ERROR: " + ex.Message);

                return StatusCode(500, new
                {
                    message = "Internal server error",
                    error = ex.Message
                });
            }
        }

        //Accept re-Schedule request sended by Tutor
        [HttpPost("accept-reschedule/{requestId}")]
        public async Task<IActionResult> AcceptReschedule(int requestId)
        {
            var newRequest = await db.Requests
                .FirstOrDefaultAsync(x => x.RequestId == requestId);

            if (newRequest == null)
                return NotFound();

            var oldRequest = await db.Requests
                .FirstOrDefaultAsync(x =>
                    x.RequestId == newRequest.ParentRequestId);

            if (oldRequest == null)
                return NotFound("Old request not found");

            // ACCEPT NEW CLASS
            newRequest.Status = "Accepted";

            // OLD CLASS REPLACED
            oldRequest.Status = "Rescheduled";

            await db.SaveChangesAsync();

            return Ok(new
            {
                message = "Class rescheduled successfully"
            });
        }
        //Accept pre-Schedule request sended by Tutor
        [HttpPost("accept-preschedule/{requestId}")]
        public async Task<IActionResult> AcceptPreschedule(int requestId)
        {
            var request = await db.Requests
                .FirstOrDefaultAsync(x => x.RequestId == requestId);

            if (request == null)
                return NotFound();

            request.Status = "Accepted";

            await db.SaveChangesAsync();

            return Ok(new
            {
                message = "Pre-schedule accepted successfully"
            });
        }

        [Authorize]
        [HttpGet("pre-reschedule-requests")]
        public async Task<IActionResult> GetPreRescheduleRequests()
        {
            try
            {
                // =====================================
                // GET USER ID FROM TOKEN
                // =====================================

                var userIdClaim =
                    User.FindFirst(ClaimTypes.NameIdentifier);

                if (userIdClaim == null)
                {
                    return Unauthorized(new
                    {
                        message = "Invalid token"
                    });
                }

                int userId =
                    int.Parse(userIdClaim.Value);

                // =====================================
                // GET STUDENT
                // =====================================

                var student = await db.Students
                    .FirstOrDefaultAsync(x =>
                        x.UserId == userId);

                if (student == null)
                {
                    return NotFound(new
                    {
                        message = "Student not found"
                    });
                }

                // =====================================
                // GET REQUESTS
                // =====================================

                var requests = await (

                    from r in db.Requests

                    join c in db.Courses
                    on r.CourseId equals c.CourseId

                    join t in db.Tutors
                    on r.TutorId equals t.TutorId

                    join u in db.Users
                    on t.UserId equals u.UserId

                    where
                        r.StudentId == student.StudentId
                        &&
                        r.Status == "RequestedByTutor"
                        &&
                        (
                            r.RequestType == "Reschedule"
                            ||
                            r.RequestType == "Preschedule"
                        )

                    orderby r.RequestDate descending

                    select new
                    {
                        request_id = r.RequestId,

                        tutor_name = u.FullName,

                        course_name = c.CourseTitle,

                        day = r.Day,

                        time = r.Time,

                        class_date = r.ClassDate,

                        request_type = r.RequestType,

                        status = r.Status
                    }

                ).ToListAsync();

                return Ok(requests);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = ex.InnerException?.Message ?? ex.Message,

                    inner =
                        ex.InnerException != null
                        ? ex.InnerException.Message
                        : ""
                });
            }
        }

        [HttpPost("reject-request/{requestId}")]
        public async Task<IActionResult> RejectRequest(int requestId)
        {
            var request = await db.Requests
                .FirstOrDefaultAsync(x => x.RequestId == requestId);

            if (request == null)
                return NotFound("Request not found");

            request.Status = "Rejected";

            await db.SaveChangesAsync();

            return Ok(new
            {
                message = "Request rejected successfully"
            });
        }

        [Authorize]
        [HttpGet("student-class-history")]
        public async Task<IActionResult> GetStudentClassHistory()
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

                // Find Student using UserId
                var student = await db.Students
                    .FirstOrDefaultAsync(s => s.UserId == userId);

                if (student == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Student not found"
                    });
                }

                int studentId = student.StudentId;

                // Fetch Completed Classes
                var history = await (
                    from r in db.Requests

                    join t in db.Tutors
                        on r.TutorId equals t.TutorId

                    join tu in db.Users
                        on t.UserId equals tu.UserId

                    join c in db.Courses
                        on r.CourseId equals c.CourseId

                    where r.StudentId == studentId
                          && r.Status == "Complete"

                    orderby r.ClassDate descending

                    select new
                    {
                        request_id = r.RequestId,

                        tutor_id = t.TutorId,
                        tutor_name = tu.FullName,

                        student_id = r.StudentId,

                        course_id = c.CourseId,
                        course_name = c.CourseTitle,

                        status = r.Status,
                        request_type = r.RequestType,

                        class_date = r.ClassDate,
                        day = r.Day,
                        time = r.Time,

                        request_date = r.RequestDate
                    }

                ).ToListAsync();

                return Ok(new
                {
                    success = true,
                    message = "Student class history fetched successfully",
                    data = history
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.InnerException?.Message ?? ex.Message
                });
            }
        }

        [Authorize]
        [HttpGet("my-tutors")]
        public async Task<IActionResult> GetMyTutors()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized(new { message = "Invalid token" });

            int userId = int.Parse(userIdClaim.Value);

            var student = await db.Students
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null)
                return NotFound(new { message = "Student not found" });

            var tutors = await db.Requests
                .Where(r =>
                    r.StudentId == student.StudentId &&
                    r.Status == "Accepted")
                .Select(r => new StudentTutorCourseDto
                {
                    TutorId = r.Tutor.TutorId,
                    TutorName = r.Tutor.User.FullName,

                    CourseId = r.CourseId.Value,
                    CourseName = r.Course.CourseTitle,

                    IsCompleted =
                        db.TutorCourses
                        .Where(tc =>
                            tc.TutorId == r.TutorId &&
                            tc.CourseId == r.CourseId)
                        .Select(tc => tc.is_completed)
                        .FirstOrDefault(),

                    CompletedDate =
                        db.TutorCourses
                        .Where(tc =>
                            tc.TutorId == r.TutorId &&
                            tc.CourseId == r.CourseId)
                        .Select(tc => tc.completed_date)
                        .FirstOrDefault(),

                    FeedbackGiven =
                        db.Feedbacks.Any(f =>
                            f.StudentId == student.StudentId &&
                            f.TutorId == r.TutorId &&
                            f.CourseId == r.CourseId &&
                            f.FeedbackBy == "Student")
                })
                .Distinct()
                .ToListAsync();

            return Ok(tutors);
        }

        [Authorize]
        [HttpPost("give-feedback")]
        public async Task<IActionResult> GiveFeedback([FromBody] StudentFeedbackRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                return Unauthorized(new { message = "Invalid token" });

            int userId = int.Parse(userIdClaim.Value);

            var student = await db.Students
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null)
                return NotFound();

            bool exists = await db.Feedbacks.AnyAsync(f =>
                f.StudentId == student.StudentId &&
                f.TutorId == request.TutorId &&
                f.CourseId == request.CourseId &&
                f.FeedbackBy == "Student");

            if (exists)
            {
                return BadRequest(new
                {
                    message = "Feedback already submitted"
                });
            }

            Feedback feedback = new Feedback
            {
                StudentId = student.StudentId,
                TutorId = request.TutorId,
                CourseId = request.CourseId,
                Rating = request.Rating,
                Comment = request.Comment,
                FeedbackBy = "Student",
                FeedbackDate = DateTime.UtcNow
            };

            db.Feedbacks.Add(feedback);

            await db.SaveChangesAsync();

            return Ok(new
            {
                message = "Feedback submitted successfully"
            });
        }

        //tp get how many notifications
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

            var student = await db.Students
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null)
                return NotFound(new
                {
                    message = "Student not found"
                });

            var count = await db.Requests.CountAsync(x =>
                x.StudentId == student.StudentId &&
                x.Status == "RequestedByTutor" &&
                (
                    x.RequestType == "Reschedule" ||
                    x.RequestType == "Preschedule"
                )
            );

            return Ok(new
            {
                count
            });
        }

        //Help Method to Calulate Radius 
        private double CalculateDistance(double lat1, double lon1, double lat2, double lon2)
        {
            // Earth radius in kilometers
            const double R = 6371;

            // Convert degrees to radians
            double dLat = DegreesToRadians(lat2 - lat1);
            double dLon = DegreesToRadians(lon2 - lon1);

            double a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                       Math.Cos(DegreesToRadians(lat1)) *
                       Math.Cos(DegreesToRadians(lat2)) *
                       Math.Sin(dLon / 2) * Math.Sin(dLon / 2);

            double c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));

            double distance = R * c;

            return distance;
        }
        private double DegreesToRadians(double degrees)
        {
            return degrees * (Math.PI / 180);
        }

    }
    public class TutorSearchResultDto
    {
        public int tutor_id { get; set; }
        public string tutor_name { get; set; }
        public string location { get; set; }
        public double distance { get; set; }
        public double tutor_radius { get; set; }
        // New Fields
        public double average_rating { get; set; }
        public int total_reviews { get; set; }
    }

    //to get all classes of student
    public class StudentClassDto
    {
        public int request_id { get; set; }
        public string tutor_name { get; set; }
        public string course_name { get; set; }
        public DateTime? request_date { get; set; }
        public string time { get; set; }
    }

    //Student request tutor for class
    public class CreateRequestDto
    {
        public int tutor_id { get; set; }

        public int course_id { get; set; }

        public string day { get; set; }

        public string time { get; set; }

        public DateOnly class_date { get; set; }
    }
    public class StudentSaveScheduleDto
    {
        public string? availabilityType { get; set; }

        public DateTime? startDate { get; set; }

        public DateTime? endDate { get; set; }

        public List<StudentSlotDto>? slots { get; set; }
    }

    public class StudentSlotDto
    {
        public string? day { get; set; }

        public string? time { get; set; }
    }

    public class AddStudentCoursesDto
    {
        public List<int> courseIds { get; set; }
    }

    //Get tutor with Course
    public class StudentTutorCourseDto
    {
        public int TutorId { get; set; }
        public string TutorName { get; set; }

        public int CourseId { get; set; }
        public string CourseName { get; set; }

        public bool IsCompleted { get; set; }
        public DateTime? CompletedDate { get; set; }

        public bool FeedbackGiven { get; set; }
    }

    //Give Feedback
    public class StudentFeedbackRequest
    {
        public int TutorId { get; set; }
        public int CourseId { get; set; }
        public int Rating { get; set; }
        public string Comment { get; set; }
    }
}
