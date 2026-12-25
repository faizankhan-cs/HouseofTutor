// [MARYAM-M7] student asks -> admin assigns -> new tutor accepts -> remaining classes move
using System.Security.Claims;
using HouseofTutor.Models;
using HouseofTutor.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutorAPI.Controllers;

[ApiController]
[Route("api/TutorReplacement")]
[Authorize]
public sealed class TutorReplacementController : ControllerBase
{
    private static readonly string[] Reasons =
    {
        "Tutor unavailable", "Tutor frequently cancels classes", "Not satisfied with teaching quality",
        "Difficulty understanding the tutor", "Tutor is taking a long-term leave", "Personal preference", "Other"
    };
    private const string Pending = "Pending", UnderReview = "Under Review", Assigning = "Tutor Assignment Pending",
        Completed = "Completed", Rejected = "Rejected", Cancelled = "Cancelled";
    private static readonly string[] Active = { Pending, UnderReview, Assigning };

    private readonly HouseofTutorContext db;
    private readonly NotificationService notifications;

    public TutorReplacementController(HouseofTutorContext db, NotificationService notifications)
    {
        this.db = db;
        this.notifications = notifications;
    }

    private int UserId => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : 0;
    private Task<Student?> Me() => db.Students.FirstOrDefaultAsync(s => s.UserId == UserId);
    private Task<Tutor?> MeTutor() => db.Tutors.FirstOrDefaultAsync(t => t.UserId == UserId);
    private static IActionResult Bad(string message) => new BadRequestObjectResult(new { message });

    // ---------------- the classes of an assignment ----------------

    private async Task<List<Request>> ClassesAsync(int studentId, int tutorId, int groupId) =>
        await db.Requests.Where(r => r.StudentId == studentId && r.TutorId == tutorId &&
                                     r.RequestGroupId == groupId && r.StudyGroupId == null).ToListAsync();

    // accepted classes from today on: these move to the new tutor
    private static List<Request> Future(List<Request> classes)
    {
        var today = DateOnly.FromDateTime(DateTime.Today);
        var replaced = classes.Where(c => c.ParentRequestId != null).Select(c => c.ParentRequestId!.Value).ToHashSet();
        return classes.Where(c => c.Status == "Accepted" && c.ClassDate >= today && !replaced.Contains(c.RequestId)).ToList();
    }

    private static string Day3(string? day) => (day ?? "").Trim().ToLower() is { Length: >= 3 } d ? d[..3] : "";

    private static bool Overlap(string? a, string? b) =>
        Scheduling.TryRange(a, out var f1, out var t1) && Scheduling.TryRange(b, out var f2, out var t2) && f1 < t2 && f2 < t1;

    private static double Km(double lat1, double lon1, double lat2, double lon2)
    {
        static double Rad(double d) => d * Math.PI / 180;
        var a = Math.Pow(Math.Sin(Rad(lat2 - lat1) / 2), 2) +
                Math.Cos(Rad(lat1)) * Math.Cos(Rad(lat2)) * Math.Pow(Math.Sin(Rad(lon2 - lon1) / 2), 2);
        return 6371 * 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
    }

    private sealed record Candidate(int TutorId, string Name, string? Qualification, int? Experience,
        decimal Rate, double Rating, double? Distance, bool Urgent)
    {
        public double Score { get; init; } // [MESAM] higher is a better match
    }

    // approved tutors of the same teaching mode who teach the course, can reach the student
    // and are free at every remaining class time
    private async Task<List<Candidate>> CandidatesAsync(int studentId, int courseId, int currentTutorId, int groupId)
    {
        var current = await db.Tutors.AsNoTracking().FirstAsync(t => t.TutorId == currentTutorId);
        var student = await db.Students.AsNoTracking().FirstAsync(s => s.StudentId == studentId);
        var future = Future(await ClassesAsync(studentId, currentTutorId, groupId));

        var rows = await (
            from tc in db.TutorCourses.AsNoTracking()
            join t in db.Tutors.AsNoTracking() on tc.TutorId equals t.TutorId
            join u in db.Users on t.UserId equals u.UserId
            join r in db.TutorCourseRates on new { tc.TutorId, tc.CourseId } equals new { r.TutorId, r.CourseId }
            where tc.CourseId == courseId && t.TutorId != currentTutorId && t.TeachingMode == current.TeachingMode &&
                  (t.Status == "Approved" || t.Status == "Active")
            select new { t, u.FullName, r.HourlyRate }).ToListAsync();
        var ids = rows.Select(x => x.t.TutorId).ToList();
        var schedules = await db.Schedules.AsNoTracking()
            .Where(s => s.TutorId != null && ids.Contains(s.TutorId.Value)).ToListAsync();
        var dates = future.Select(c => c.ClassDate).ToList();
        var busy = await db.Requests.AsNoTracking()
            .Where(r => r.TutorId != null && ids.Contains(r.TutorId.Value) && r.Status == "Accepted" && dates.Contains(r.ClassDate))
            .ToListAsync();
        var ratings = await db.Feedbacks.AsNoTracking()
            .Where(f => f.FeedbackBy == "Student" && f.TutorId != null && ids.Contains(f.TutorId.Value) && f.Rating != null)
            .GroupBy(f => f.TutorId!.Value)
            .Select(g => new { g.Key, Average = g.Average(f => (double)f.Rating!.Value) }).ToListAsync();

        // [MESAM] what the ranking score looks at
        var workload = await db.Requests.AsNoTracking()
            .Where(r => r.TutorId != null && ids.Contains(r.TutorId.Value) && r.Status == "Accepted")
            .GroupBy(r => r.TutorId!.Value).Select(g => new { g.Key, Count = g.Count() }).ToDictionaryAsync(g => g.Key, g => g.Count);
        var mine = await db.StudentSchedules.AsNoTracking().Where(s => s.StudentId == studentId).ToListAsync();
        var lowest = rows.Count == 0 ? 0 : rows.Min(x => x.HourlyRate);
        var highest = rows.Count == 0 ? 0 : rows.Max(x => x.HourlyRate);

        var result = new List<Candidate>();
        foreach (var x in rows)
        {
            var id = x.t.TutorId;
            double? km = null;
            var urgent = false;
            if (x.t.TeachingMode == "Visiting")
            {
                if (student.Latitude == null || student.Longitude == null || x.t.Latitude == null || x.t.Longitude == null) continue;
                km = Math.Round(Km(student.Latitude.Value, student.Longitude.Value, x.t.Latitude.Value, x.t.Longitude.Value), 2);
                urgent = ExtendedRadius.IsUrgent(x.t, km.Value);
                if (km > (x.t.Radius ?? 0) && !urgent) continue;
            }
            var free = future.All(c =>
                schedules.Any(s => s.TutorId == id && Day3(s.Day) == Day3(c.Day) && Overlap(s.Time, c.Time)) &&
                !busy.Any(b => b.TutorId == id && b.ClassDate == c.ClassDate && Overlap(b.Time, c.Time)));
            if (!free) continue;
            var rate = urgent ? x.HourlyRate * ExtendedRadius.FeeMultiplier : x.HourlyRate;
            var rating = Math.Round(ratings.FirstOrDefault(r => r.Key == id)?.Average ?? 0, 1);
            var common = schedules.Where(s => s.TutorId == id && mine.Any(m => Day3(m.Day) == Day3(s.Day) && m.Time == s.Time))
                .Select(s => (Day3(s.Day), s.Time)).Distinct().Count();
            var reach = x.t.MaximumExtendedRadius ?? x.t.Radius ?? 0;
            var score = rating / 5 * 30
                + (highest == lowest ? 15 : Math.Max(0, (double)((highest - rate) / (highest - lowest)) * 15))
                + (km == null ? 20 : Math.Max(0, 1 - km.Value / Math.Max(1, (double)reach)) * 20)
                + Math.Min(x.t.Experience ?? 0, 10) / 10.0 * 10
                + (mine.Count == 0 ? 9 : Math.Min(common, 3) / 3.0 * 15)
                + (1 - Math.Min(workload.GetValueOrDefault(id), 10) / 10.0) * 10;
            result.Add(new Candidate(id, x.FullName ?? "", x.t.Qualification, x.t.Experience, rate, rating, km, urgent)
            {
                Score = Math.Round(score, 1)
            });
        }
        return result.OrderByDescending(c => c.Score).ThenBy(c => c.Rate).ToList();
    }

    private Task<List<Candidate>> CandidatesAsync(TutorReplacementRequest r) =>
        CandidatesAsync(r.StudentId, r.CourseId, r.CurrentTutorId, r.RequestGroupId);

    // ---------------- lists and notifications ----------------

    private async Task<List<object>> ProjectAsync(IQueryable<TutorReplacementRequest> query)
    {
        var rows = await query.AsNoTracking().OrderByDescending(r => r.RequestDate).ToListAsync();
        var tutorIds = rows.SelectMany(r => new[] { r.CurrentTutorId, r.PreferredTutorId ?? 0, r.AssignedTutorId ?? 0 }).Distinct().ToList();
        var tutors = await db.Tutors.Where(t => tutorIds.Contains(t.TutorId))
            .Select(t => new { t.TutorId, t.User.FullName }).ToDictionaryAsync(t => t.TutorId, t => t.FullName);
        var studentIds = rows.Select(r => r.StudentId).ToList();
        var students = await db.Students.Where(s => studentIds.Contains(s.StudentId))
            .Select(s => new { s.StudentId, s.User!.FullName }).ToDictionaryAsync(s => s.StudentId, s => s.FullName);
        var courseIds = rows.Select(r => r.CourseId).ToList();
        var courses = await db.Courses.Where(c => courseIds.Contains(c.CourseId))
            .ToDictionaryAsync(c => c.CourseId, c => c.CourseTitle);
        string? Name(int? id) => id != null && tutors.TryGetValue(id.Value, out var n) ? n : null;

        return rows.Select(r => (object)new
        {
            r.ReplacementId, r.CourseId, r.Reason, r.Description, r.Status, r.AdminRemarks, r.TutorRejectReason,
            r.CompletedClasses, r.TransferredClasses, r.SettledFee, r.PreviousRate, r.NewRate,
            r.CurrentTutorId, r.PreferredTutorId, r.AssignedTutorId,
            student = students.GetValueOrDefault(r.StudentId),
            course = courses.GetValueOrDefault(r.CourseId),
            currentTutor = Name(r.CurrentTutorId),
            preferredTutor = Name(r.PreferredTutorId),
            assignedTutor = Name(r.AssignedTutorId),
            requestDate = r.RequestDate.ToString("yyyy-MM-dd"),
            transferDate = r.TransferDate?.ToString("yyyy-MM-dd")
        }).ToList();
    }

    private async Task TellAsync(int? userId, TutorReplacementRequest r, string title, string message)
    {
        try
        {
            await notifications.CreateAsync(userId, "TutorReplacement", title, message,
                $"replacement:{r.ReplacementId}:{title}:{DateTime.Now.Ticks}", null);
        }
        catch (Exception) { /* the change is already saved */ }
    }

    private Task<int?> TutorUser(int? tutorId) =>
        db.Tutors.Where(t => t.TutorId == tutorId).Select(t => (int?)t.UserId).FirstOrDefaultAsync();

    private async Task TellFamilyAsync(TutorReplacementRequest r, string title, string message)
    {
        await TellAsync(await db.Students.Where(s => s.StudentId == r.StudentId).Select(s => s.UserId).FirstOrDefaultAsync(), r, title, message);
        foreach (var parent in await db.ParentUserIds(r.StudentId))
            await TellAsync(parent, r, title, message);
    }

    private async Task TellAdminsAsync(TutorReplacementRequest r, string title, string message)
    {
        foreach (var admin in await db.Users.Where(u => u.Role == "Admin").Select(u => u.UserId).ToListAsync())
            await TellAsync(admin, r, title, message);
    }

    // ---------------- student ----------------

    [Authorize(Roles = "Student"), HttpGet("options")]
    public async Task<IActionResult> Options()
    {
        var student = await Me();
        if (student == null) return NotFound(new { message = "Student not found." });
        var today = DateOnly.FromDateTime(DateTime.Today);
        var rows = await (
            from r in db.Requests.AsNoTracking()
            join t in db.Tutors on r.TutorId equals t.TutorId
            join c in db.Courses on r.CourseId equals c.CourseId
            where r.StudentId == student.StudentId && r.Status == "Accepted" && r.ClassDate >= today &&
                  r.StudyGroupId == null && r.RequestGroupId != null
            select new { requestGroupId = r.RequestGroupId!.Value, tutorId = t.TutorId, tutor = t.User.FullName, course = c.CourseTitle })
            .ToListAsync();
        return Ok(new
        {
            reasons = Reasons,
            assignments = rows.GroupBy(x => new { x.requestGroupId, x.tutorId, x.tutor, x.course })
                .Select(g => new { g.Key.requestGroupId, g.Key.tutorId, g.Key.tutor, g.Key.course, classesLeft = g.Count() })
        });
    }

    private async Task<(int CourseId, int TutorId)?> AssignmentAsync(int studentId, int groupId)
    {
        var today = DateOnly.FromDateTime(DateTime.Today);
        var row = await db.Requests.AsNoTracking()
            .Where(r => r.StudentId == studentId && r.RequestGroupId == groupId && r.Status == "Accepted" &&
                        r.ClassDate >= today && r.StudyGroupId == null && r.TutorId != null && r.CourseId != null)
            .OrderBy(r => r.ClassDate).FirstOrDefaultAsync();
        return row == null ? null : (row.CourseId!.Value, row.TutorId!.Value);
    }

    [Authorize(Roles = "Student"), HttpGet("candidates/{requestGroupId:int}")]
    public async Task<IActionResult> MyCandidates(int requestGroupId)
    {
        var student = await Me();
        var found = student == null ? null : await AssignmentAsync(student.StudentId, requestGroupId);
        if (found == null) return NotFound(new { message = "No running course found." });
        return Ok(await CandidatesAsync(student!.StudentId, found.Value.CourseId, found.Value.TutorId, requestGroupId));
    }

    [Authorize(Roles = "Student"), HttpPost("request")]
    public async Task<IActionResult> Create([FromBody] CreateReplacementDto dto)
    {
        var student = await Me();
        if (student == null) return NotFound(new { message = "Student not found." });
        var reason = Reasons.FirstOrDefault(r => r == dto.Reason);
        if (reason == null) return Bad("Select a reason.");
        var description = string.IsNullOrWhiteSpace(dto.Description) ? null : dto.Description.Trim();
        if (description?.Length > 1000) return Bad("The description can be at most 1000 characters.");

        await using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        var found = await AssignmentAsync(student.StudentId, dto.RequestGroupId);
        if (found == null) return Bad("You have no running one-to-one course with this tutor.");
        if (await db.TutorReplacementRequests.AnyAsync(r => r.RequestGroupId == dto.RequestGroupId && Active.Contains(r.Status)))
            return Bad("A replacement request for this course is already open.");
        if (dto.PreferredTutorId != null &&
            (await CandidatesAsync(student.StudentId, found.Value.CourseId, found.Value.TutorId, dto.RequestGroupId))
                .All(c => c.TutorId != dto.PreferredTutorId))
            return Bad("That tutor cannot take over your remaining classes.");

        var row = new TutorReplacementRequest
        {
            StudentId = student.StudentId, CourseId = found.Value.CourseId, RequestGroupId = dto.RequestGroupId,
            CurrentTutorId = found.Value.TutorId, PreferredTutorId = dto.PreferredTutorId,
            Reason = reason, Description = description, Status = Pending, RequestDate = DateTime.Now
        };
        db.TutorReplacementRequests.Add(row);
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        await TellAdminsAsync(row, "New tutor replacement request", "A tutor replacement request is waiting for review.");
        await TellAsync(await TutorUser(row.CurrentTutorId), row, "Replacement requested",
            $"A student asked to change tutor. Reason: {reason}.");
        return Ok(new { message = "Request sent to the admin.", replacementId = row.ReplacementId });
    }

    [Authorize(Roles = "Student"), HttpGet("my-requests")]
    public async Task<IActionResult> Mine()
    {
        var student = await Me();
        if (student == null) return NotFound(new { message = "Student not found." });
        return Ok(await ProjectAsync(db.TutorReplacementRequests.Where(r => r.StudentId == student.StudentId)));
    }

    private async Task<TutorReplacementRequest?> OwnAsync(int id)
    {
        var student = await Me();
        return student == null ? null
            : await db.TutorReplacementRequests.FirstOrDefaultAsync(r => r.ReplacementId == id && r.StudentId == student.StudentId);
    }

    [Authorize(Roles = "Student"), HttpPut("cancel/{id:int}")]
    public async Task<IActionResult> Cancel(int id)
    {
        var row = await OwnAsync(id);
        if (row == null) return NotFound(new { message = "Request not found." });
        // also open again after the chosen tutor said no
        var waitingForChoice = row.Status == Assigning && row.AssignedTutorId == null;
        if (row.Status != Pending && !waitingForChoice) return Bad("This request can no longer be cancelled.");
        row.Status = Cancelled;
        await db.SaveChangesAsync();
        await TellAsync(await TutorUser(row.CurrentTutorId), row, "Replacement request cancelled", "The student cancelled the request.");
        return Ok(new { message = "Request cancelled." });
    }

    // candidates of one request: the student who owns it, or the admin
    [Authorize(Roles = "Student,Admin"), HttpGet("requests/{id:int}/candidates")]
    public async Task<IActionResult> RequestCandidates(int id)
    {
        var row = User.IsInRole("Admin")
            ? await db.TutorReplacementRequests.FirstOrDefaultAsync(r => r.ReplacementId == id)
            : await OwnAsync(id);
        if (row == null) return NotFound(new { message = "Request not found." });
        return Ok(Active.Contains(row.Status) ? await CandidatesAsync(row) : new List<Candidate>());
    }

    // after the assigned tutor said no, the student picks another one
    [Authorize(Roles = "Student"), HttpPut("select-tutor/{id:int}")]
    public async Task<IActionResult> SelectTutor(int id, [FromBody] SelectTutorDto dto)
    {
        var row = await OwnAsync(id);
        if (row == null) return NotFound(new { message = "Request not found." });
        if (row.Status != Assigning || row.AssignedTutorId != null) return Bad("This request cannot take a new tutor now.");
        if ((await CandidatesAsync(row)).All(c => c.TutorId != dto.TutorId))
            return Bad("That tutor cannot take over your remaining classes.");
        row.PreferredTutorId = row.AssignedTutorId = dto.TutorId;
        row.TutorRejectReason = null;
        await db.SaveChangesAsync();
        await TellAsync(await TutorUser(dto.TutorId), row, "New student assignment", "A student chose you as the replacement tutor. Accept or reject it.");
        return Ok(new { message = "Sent to the tutor." });
    }

    // ---------------- admin ----------------

    [Authorize(Roles = "Admin"), HttpGet("admin/requests")]
    public async Task<IActionResult> All() => Ok(await ProjectAsync(db.TutorReplacementRequests));

    [Authorize(Roles = "Admin"), HttpPut("admin/review/{id:int}")]
    public async Task<IActionResult> Review(int id, [FromBody] ReviewReplacementDto dto)
    {
        var row = await db.TutorReplacementRequests.FirstOrDefaultAsync(r => r.ReplacementId == id);
        if (row == null) return NotFound(new { message = "Request not found." });
        if (!Active.Contains(row.Status)) return Bad($"This request is already {row.Status}.");
        var remarks = string.IsNullOrWhiteSpace(dto.Remarks) ? null : dto.Remarks.Trim();
        if (remarks?.Length > 500) return Bad("Remarks can be at most 500 characters.");

        if (dto.Decision == UnderReview)
        {
            row.Status = UnderReview;
            row.AdminRemarks = remarks ?? row.AdminRemarks;
            await db.SaveChangesAsync();
            await TellFamilyAsync(row, "Replacement request under review", "The admin is reviewing the tutor replacement request.");
            return Ok(new { message = "Marked as under review." });
        }
        if (dto.Decision == Rejected)
        {
            if (remarks == null) return Bad("Write why the request is rejected.");
            row.Status = Rejected;
            row.AdminRemarks = remarks;
            await db.SaveChangesAsync();
            await TellFamilyAsync(row, "Replacement request rejected", $"The tutor replacement request was rejected: {remarks}");
            return Ok(new { message = "Request rejected." });
        }
        if (dto.Decision != "Approved") return Bad("Unknown decision.");

        var tutorId = dto.TutorId ?? row.PreferredTutorId;
        if (tutorId == null) return Bad("Select the new tutor.");
        if ((await CandidatesAsync(row)).All(c => c.TutorId != tutorId))
            return Bad("That tutor cannot take over the remaining classes.");
        row.Status = Assigning;
        row.AssignedTutorId = tutorId;
        row.AdminRemarks = remarks ?? row.AdminRemarks;
        row.TutorRejectReason = null;
        await db.SaveChangesAsync();
        await TellAsync(await TutorUser(tutorId), row, "New student assignment", "You were selected as a replacement tutor. Accept or reject it.");
        await TellFamilyAsync(row, "Replacement request approved", "The request was approved. Waiting for the new tutor to accept.");
        await TellAsync(await TutorUser(row.CurrentTutorId), row, "Student transfer approved",
            "A replacement was approved. Please mark the classes you have already held before the new tutor accepts.");
        return Ok(new { message = "Sent to the new tutor." });
    }

    // ---------------- tutor ----------------

    [Authorize(Roles = "Tutor"), HttpGet("tutor")]
    public async Task<IActionResult> ForTutor()
    {
        var tutor = await MeTutor();
        if (tutor == null) return NotFound(new { message = "Tutor not found." });
        var id = tutor.TutorId;
        return Ok(new
        {
            pending = await ProjectAsync(db.TutorReplacementRequests.Where(r => r.AssignedTutorId == id && r.Status == Assigning)),
            taken = await ProjectAsync(db.TutorReplacementRequests.Where(r => r.AssignedTutorId == id && r.Status == Completed)),
            leaving = await ProjectAsync(db.TutorReplacementRequests.Where(r => r.CurrentTutorId == id && r.Status != Cancelled))
        });
    }

    [Authorize(Roles = "Tutor"), HttpPut("tutor/respond/{id:int}")]
    public async Task<IActionResult> Respond(int id, [FromBody] RespondReplacementDto dto)
    {
        var tutor = await MeTutor();
        await using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        var row = await db.TutorReplacementRequests.FirstOrDefaultAsync(r => r.ReplacementId == id);
        if (tutor == null || row == null || row.AssignedTutorId != tutor.TutorId)
            return NotFound(new { message = "Request not found." });
        if (row.Status != Assigning) return Bad("This request is no longer waiting for you.");

        if (!dto.Accept)
        {
            var why = (dto.Reason ?? "").Trim();
            row.TutorRejectReason = why.Length > 500 ? why[..500] : why;
            row.AssignedTutorId = row.PreferredTutorId = null;
            await db.SaveChangesAsync();
            await tx.CommitAsync();
            await TellFamilyAsync(row, "New tutor declined", "The selected tutor declined. Please choose another tutor.");
            await TellAdminsAsync(row, "Replacement tutor declined", "The assigned tutor declined a replacement request.");
            return Ok(new { message = "Declined." });
        }

        var classes = await ClassesAsync(row.StudentId, row.CurrentTutorId, row.RequestGroupId);
        var future = Future(classes);
        if (future.Count == 0) return Bad("There are no remaining classes to take over.");
        if (classes.Any(c => c.Status == "RequestedByStudent" || c.Status == "RequestedByTutor"))
            return Bad("A reschedule request of this course is still waiting for an answer.");
        var me = (await CandidatesAsync(row)).FirstOrDefault(c => c.TutorId == tutor.TutorId);
        if (me == null) return Bad("Your schedule or location no longer fits the remaining class times.");

        // pay the old tutor for the classes already held (same rule as leaving a course)
        var replaced = classes.Where(c => c.ParentRequestId != null).Select(c => c.ParentRequestId!.Value).ToHashSet();
        var held = classes.Where(c => c.Status == "Complete" && c.SessionPrice == null && !replaced.Contains(c.RequestId)).ToList(); // [GROUPFEE]
        var oldRate = await db.TutorCourseRates
            .Where(r => r.TutorId == row.CurrentTutorId && r.CourseId == row.CourseId)
            .Select(r => (decimal?)r.HourlyRate).FirstOrDefaultAsync();
        decimal settled = 0;
        if (held.Count > 0)
        {
            if (oldRate == null) return Bad("The old tutor's rate is missing. Ask the admin.");
            decimal hours = 0;
            foreach (var c in held)
            {
                if (!Scheduling.TryRange(c.Time, out var from, out var to))
                    return Bad("A held class has an unreadable time. Ask the admin.");
                hours += (decimal)(to - from).TotalHours;
            }
            settled = Math.Round(hours * oldRate.Value * await ExtendedRadius.ForGroupAsync(db, row.CurrentTutorId, row.RequestGroupId), 2);
            var fee = await db.StudentCourseFees.FirstOrDefaultAsync(f =>
                f.StudentId == row.StudentId && f.TutorId == row.CurrentTutorId && f.CourseId == row.CourseId);
            if (fee == null)
            {
                var responsibility = await db.Students.Where(s => s.StudentId == row.StudentId)
                    .Select(s => s.FeeResponsibility).FirstOrDefaultAsync();
                fee = new StudentCourseFee
                {
                    StudentId = row.StudentId, TutorId = row.CurrentTutorId, CourseId = row.CourseId,
                    FeeResponsibility = string.IsNullOrWhiteSpace(responsibility) ? "ByMe" : responsibility
                };
                db.StudentCourseFees.Add(fee);
            }
            fee.TotalFee = settled;
            fee.CreatedDate = DateTime.Now;
        }

        var moving = future.Select(c => c.RequestId).ToHashSet();
        foreach (var c in classes.Where(c => c.Status == "Accepted" && !moving.Contains(c.RequestId)))
            c.Status = "Left"; // past classes that were never marked
        foreach (var c in future)
        {
            db.TutorReplacementTransfers.Add(new TutorReplacementTransfer
            {
                ReplacementId = row.ReplacementId, RequestId = c.RequestId,
                FromTutorId = row.CurrentTutorId, ToTutorId = tutor.TutorId, TransferredAt = DateTime.Now
            });
            c.TutorId = tutor.TutorId;
            c.FeeMultiplier = me.Urgent ? ExtendedRadius.FeeMultiplier : null;
        }
        var plan = await db.RequestCoursePlans.FirstOrDefaultAsync(p => p.RequestGroupId == row.RequestGroupId);
        if (plan?.ApprovedByTutorId == row.CurrentTutorId) plan.ApprovedByTutorId = tutor.TutorId;
        var group = await db.RequestGroups.FirstOrDefaultAsync(g => g.RequestGroupId == row.RequestGroupId);
        if (group != null) group.CurrentRequestId = future.OrderBy(c => c.ClassDate).First().RequestId;

        row.Status = Completed;
        row.CompletedClasses = held.Count;
        row.TransferredClasses = future.Count;
        row.SettledFee = settled;
        row.PreviousRate = oldRate;
        row.NewRate = me.Rate;
        row.TransferDate = DateTime.Now;
        await db.SaveChangesAsync();
        await tx.CommitAsync();

        await TellFamilyAsync(row, "New tutor confirmed", $"{future.Count} remaining class(es) moved to {me.Name}.");
        await TellAsync(await TutorUser(row.CurrentTutorId), row, "Student transferred",
            $"Your remaining classes with this student moved to another tutor. Fee for held classes: {settled:0.##}.");
        return Ok(new { message = $"Accepted. {future.Count} class(es) are now yours." });
    }

    // ---------------- parent ----------------

    [Authorize(Roles = "Parent"), HttpGet("parent/child/{studentId:int}")]
    public async Task<IActionResult> Child(int studentId)
    {
        if (!(await db.ChildIds(UserId)).Contains(studentId))
            return StatusCode(403, new { message = "This student does not belong to you." });
        return Ok(await ProjectAsync(db.TutorReplacementRequests.Where(r => r.StudentId == studentId)));
    }
}

public sealed class CreateReplacementDto
{
    public int RequestGroupId { get; set; }
    public string? Reason { get; set; }
    public string? Description { get; set; }
    public int? PreferredTutorId { get; set; }
}

public sealed class SelectTutorDto { public int TutorId { get; set; } }

public sealed class ReviewReplacementDto
{
    public string? Decision { get; set; } // "Under Review" | "Approved" | "Rejected"
    public string? Remarks { get; set; }
    public int? TutorId { get; set; }
}

public sealed class RespondReplacementDto
{
    public bool Accept { get; set; }
    public string? Reason { get; set; }
}
