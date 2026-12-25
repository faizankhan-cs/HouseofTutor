// [TASK-21: Complaints] student / parent files, admin replies and resolves (Open -> Resolved)
using System.Security.Claims;
using HouseofTutor.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ComplaintController : ControllerBase
    {
        private readonly HouseofTutorContext db;

        public ComplaintController(HouseofTutorContext context) => db = context;

        // [MARYAM-M4] students and tutors complain about someone they have had classes with
        private static readonly string[] Reasons =
        {
            "Misbehavior / Misconduct", "Unprofessional Behavior", "Payment Issues", "Attendance Issues",
            "Harassment / Inappropriate Behavior", "Violation of Terms and Conditions", "Communication Issues", "Other"
        };
        private static readonly string[] ClassStatuses = { "Accepted", "Complete", "Cancelled", "Rescheduled", "Left" };

        private sealed record Person(int UserId, string Name, int RequestId, string Course, DateOnly? Date, string? Time);

        // the other side of every class of this student / tutor
        private async Task<List<Person>> RelatedAsync(User user)
        {
            var requests = db.Requests.AsNoTracking().Where(r => ClassStatuses.Contains(r.Status!));
            var rows = user.Role == "Student"
                ? from r in requests
                  join s in db.Students on r.StudentId equals s.StudentId
                  join t in db.Tutors on r.TutorId equals t.TutorId
                  join c in db.Courses on r.CourseId equals c.CourseId
                  where s.UserId == user.UserId
                  select new { t.User.UserId, t.User.FullName, r.RequestId, c.CourseTitle, r.ClassDate, r.Time }
                : from r in requests
                  join t in db.Tutors on r.TutorId equals t.TutorId
                  join s in db.Students on r.StudentId equals s.StudentId
                  join c in db.Courses on r.CourseId equals c.CourseId
                  where t.UserId == user.UserId
                  select new { s.User.UserId, s.User.FullName, r.RequestId, c.CourseTitle, r.ClassDate, r.Time };
            return (await rows.ToListAsync())
                .Select(x => new Person(x.UserId, x.FullName ?? "", x.RequestId, x.CourseTitle ?? "", x.ClassDate, x.Time))
                .ToList();
        }

        [HttpGet("eligible-people")]
        public async Task<IActionResult> EligiblePeople()
        {
            var user = await CurrentUser();
            if (user == null || (user.Role != "Student" && user.Role != "Tutor"))
                return StatusCode(403, new { message = "Only students and tutors can use this." });
            var people = (await RelatedAsync(user))
                .GroupBy(p => new { p.UserId, p.Name })
                .OrderBy(g => g.Key.Name)
                .Select(g => new
                {
                    userId = g.Key.UserId,
                    name = g.Key.Name,
                    classes = g.OrderByDescending(p => p.Date).Select(p => new
                    {
                        requestId = p.RequestId,
                        label = $"{p.Course} - {p.Date?.ToString("dd MMM yyyy") ?? "no date"} {p.Time}".Trim()
                    })
                });
            return Ok(new { people, reasons = Reasons });
        }

        private async Task<User?> CurrentUser()
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out int id))
                return null;
            return await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UserId == id);
        }

        // [FRIEND-B6] every status change is kept
        private async Task AddHistoryAsync(int complaintId, string? previous, string status, string? response, int userId)
        {
            db.ComplaintStatusHistories.Add(new ComplaintStatusHistory
            {
                ComplaintId = complaintId, PreviousStatus = previous, NewStatus = status,
                AdminResponse = response, ChangedByUserId = userId, CreatedAt = DateTime.Now
            });
            await db.SaveChangesAsync();
        }

        [HttpGet("{id}/history")]
        public async Task<IActionResult> History(int id)
        {
            var user = await CurrentUser();
            var row = await db.Complaints.AsNoTracking().FirstOrDefaultAsync(c => c.ComplaintId == id);
            if (user == null || row == null || (user.Role != "Admin" && row.UserId != user.UserId))
                return NotFound(new { message = "Complaint not found." });
            var rows = await db.ComplaintStatusHistories.AsNoTracking()
                .Where(h => h.ComplaintId == id).OrderBy(h => h.HistoryId)
                .Select(h => new { h.HistoryId, h.PreviousStatus, h.NewStatus, h.AdminResponse, h.CreatedAt })
                .ToListAsync();
            return Ok(rows);
        }

        // [FRIEND-B6] "In review" or "Rejected"; resolving stays as before
        [HttpPut("{id}/review")]
        public async Task<IActionResult> Review(int id, [FromBody] ReviewDto dto)
        {
            var user = await CurrentUser();
            if (user?.Role != "Admin")
                return StatusCode(403, new { message = "Only the admin can do this." });
            var reply = (dto.Reply ?? "").Trim();
            if (dto.Status != "InReview" && dto.Status != "Rejected")
                return BadRequest(new { message = "Status must be InReview or Rejected." });
            if (reply.Length == 0 || reply.Length > 1000)
                return BadRequest(new { message = "Write a reply (1000 characters at most)." });
            var row = await db.Complaints.FindAsync(id);
            if (row == null) return NotFound(new { message = "Complaint not found." });
            if (row.Status == "Resolved" || row.Status == "Rejected")
                return BadRequest(new { message = "This complaint is already closed." });

            var previous = row.Status;
            row.Status = dto.Status;
            row.Reply = reply;
            row.ResolvedDate = dto.Status == "Rejected" ? DateTime.Now : null;
            await db.SaveChangesAsync();
            await AddHistoryAsync(id, previous, dto.Status, reply, user.UserId);
            return Ok(new { message = "Complaint updated." });
        }

        private async Task<List<object>> ListAsync(int? userId)
        {
            var rows = await (
                from c in db.Complaints.AsNoTracking()
                join u in db.Users on c.UserId equals u.UserId
                where userId == null || c.UserId == userId
                orderby c.Status, c.CreatedDate descending // "Open" sorts before "Resolved"
                select new
                {
                    c, u.FullName, u.Role,
                    Against = db.Users.Where(a => a.UserId == c.AccusedUserId).Select(a => a.FullName).FirstOrDefault(),
                    AgainstRole = db.Users.Where(a => a.UserId == c.AccusedUserId).Select(a => a.Role).FirstOrDefault(),
                    Class = (from r in db.Requests
                             join course in db.Courses on r.CourseId equals course.CourseId
                             where r.RequestId == c.RelatedRequestId
                             select new { course.CourseTitle, r.ClassDate, r.Time }).FirstOrDefault()
                }
            ).ToListAsync();

            return rows.Select(x => (object)new
            {
                complaintId = x.c.ComplaintId,
                fullName = x.FullName,
                role = x.Role,
                against = x.Against, // [MARYAM-M4]
                againstRole = x.AgainstRole,
                relatedClass = x.Class == null ? null : $"{x.Class.CourseTitle} - {x.Class.ClassDate?.ToString("dd MMM yyyy")} {x.Class.Time}",
                subject = x.c.Subject,
                message = x.c.Message,
                status = x.c.Status,
                reply = x.c.Reply,
                date = x.c.CreatedDate.ToString("yyyy-MM-dd"),
                resolvedDate = x.c.ResolvedDate?.ToString("yyyy-MM-dd")
            }).ToList();
        }

        // GET api/Complaint/my
        [HttpGet("my")]
        public async Task<IActionResult> Mine()
        {
            var user = await CurrentUser();
            if (user == null) return Unauthorized(new { message = "Invalid token" });
            return Ok(new { complaints = await ListAsync(user.UserId) });
        }

        // POST api/Complaint
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] ComplaintDto dto)
        {
            var user = await CurrentUser();
            if (user == null || (user.Role != "Student" && user.Role != "Parent" && user.Role != "Tutor"))
                return StatusCode(403, new { message = "Only students, parents and tutors can file a complaint." });

            var subject = (dto.Subject ?? "").Trim();
            var message = (dto.Message ?? "").Trim();
            string? reason = null, other = null;

            if (user.Role == "Parent")
            {
                if (subject.Length == 0 || subject.Length > 100 || message.Length == 0 || message.Length > 1000)
                    return BadRequest(new { message = "Enter a subject (100 characters at most) and details (1000 at most)." });
            }
            else // [MARYAM-M4] against one tutor / student
            {
                reason = Reasons.FirstOrDefault(r => r == dto.Reason);
                if (reason == null) return BadRequest(new { message = "Select a reason." });
                other = reason == "Other" ? (dto.OtherReason ?? "").Trim() : null;
                if (other is { Length: 0 or > 200 })
                    return BadRequest(new { message = "Write the other reason (200 characters at most)." });
                if (message.Length == 0 || message.Length > 1000)
                    return BadRequest(new { message = "Describe the problem (1000 characters at most)." });

                var related = (await RelatedAsync(user)).Where(p => p.UserId == dto.AccusedUserId).ToList();
                if (related.Count == 0)
                    return BadRequest(new { message = "You can only complain about someone you have had classes with." });
                if (dto.RelatedRequestId != null && related.All(p => p.RequestId != dto.RelatedRequestId))
                    return BadRequest(new { message = "That class is not with this person." });

                var recent = DateTime.Now.AddMinutes(-5);
                if (await db.Complaints.AnyAsync(c => c.UserId == user.UserId && c.AccusedUserId == dto.AccusedUserId &&
                        c.Reason == reason && c.CreatedDate >= recent && (c.Status == "Open" || c.Status == "InReview")))
                    return Conflict(new { message = "The same complaint was just submitted. Please wait before sending it again." });

                subject = other ?? reason;
                if (subject.Length > 100) subject = subject[..100];
            }

            var complaint = new Complaint // [FRIEND-B6]
            {
                UserId = user.UserId,
                Subject = subject,
                Message = message,
                AccusedUserId = user.Role == "Parent" ? null : dto.AccusedUserId,
                RelatedRequestId = user.Role == "Parent" ? null : dto.RelatedRequestId,
                Reason = reason,
                OtherReason = other,
                Status = "Open",
                CreatedDate = DateTime.Now
            };
            db.Complaints.Add(complaint);
            await db.SaveChangesAsync();
            await AddHistoryAsync(complaint.ComplaintId, null, "Open", null, user.UserId);
            return Ok(new { message = "Complaint sent to the admin." });
        }

        // GET api/Complaint/all   (admin)
        [HttpGet("all")]
        public async Task<IActionResult> All()
        {
            if ((await CurrentUser())?.Role != "Admin")
                return StatusCode(403, new { message = "Only the admin can do this." });
            return Ok(new { complaints = await ListAsync(null) });
        }

        // PUT api/Complaint/{id}/resolve   (admin)
        [HttpPut("{id}/resolve")]
        public async Task<IActionResult> Resolve(int id, [FromBody] ResolveDto dto)
        {
            if ((await CurrentUser())?.Role != "Admin")
                return StatusCode(403, new { message = "Only the admin can do this." });

            var reply = (dto.Reply ?? "").Trim();
            if (reply.Length == 0 || reply.Length > 1000)
                return BadRequest(new { message = "Write a reply (1000 characters at most)." });

            var row = await db.Complaints.FindAsync(id);
            if (row == null) return NotFound(new { message = "Complaint not found." });
            if (row.Status == "Resolved") return BadRequest(new { message = "It is already resolved." });

            row.Reply = reply;
            var previous = row.Status;
            row.Status = "Resolved";
            row.ResolvedDate = DateTime.Now;
            await db.SaveChangesAsync();
            await AddHistoryAsync(id, previous, "Resolved", reply, (await CurrentUser())!.UserId); // [FRIEND-B6]
            return Ok(new { message = "Complaint resolved." });
        }
    }

    public class ComplaintDto
    {
        public string? Subject { get; set; }
        public string? Message { get; set; }
        // [MARYAM-M4] students and tutors
        public int? AccusedUserId { get; set; }
        public int? RelatedRequestId { get; set; }
        public string? Reason { get; set; }
        public string? OtherReason { get; set; }
    }

    public class ReviewDto
    {
        public string? Status { get; set; }
        public string? Reply { get; set; }
    }

    public class ResolveDto
    {
        public string? Reply { get; set; }
    }
}
