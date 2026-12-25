using System.Security.Claims;
using HouseofTutor.Models;
using HouseofTutor.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutorAPI.Controllers
{
    // [FRIEND-B2: Class reminders]
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Student,Tutor")]
    public class ReminderController : ControllerBase
    {
        private readonly HouseofTutorContext db;
        public ReminderController(HouseofTutorContext _db) => db = _db;

        private string Role => User.IsInRole("Tutor") ? "Tutor" : "Student";

        // the signed-in person's own classes
        private IQueryable<Request> MyClasses()
        {
            int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId);
            return Role == "Tutor"
                ? db.Requests.Where(r => db.Tutors.Any(t => t.TutorId == r.TutorId && t.UserId == userId))
                : db.Requests.Where(r => db.Students.Any(s => s.StudentId == r.StudentId && s.UserId == userId));
        }

        [HttpGet("pending")]
        public async Task<IActionResult> Pending()
        {
            var role = Role;
            var rows = await (
                from m in db.ClassReminders.AsNoTracking()
                join r in MyClasses().AsNoTracking() on m.RequestId equals r.RequestId
                where m.RecipientRole == role && !m.IsAccepted && r.Status == "Accepted" && r.LeaveStatus != "Approved"
                select new
                {
                    r.RequestId, r.Day, r.Time, r.ClassDate, m.SentCount,
                    CourseTitle = r.Course != null ? r.Course.CourseTitle : null,
                    TutorName = db.Tutors.Where(t => t.TutorId == r.TutorId).Select(t => t.User.FullName).FirstOrDefault(),
                    StudentName = db.Students.Where(s => s.StudentId == r.StudentId).Select(s => s.User.FullName).FirstOrDefault()
                }).ToListAsync();

            var now = DateTime.Now;
            var reminders = rows
                .Select(r =>
                {
                    bool known = ClassTimeHelper.TryGetClassStart(r.ClassDate, r.Time, r.Day, now, out var start);
                    return new
                    {
                        r.RequestId, r.CourseTitle, r.Day, r.Time, r.SentCount, r.TutorName, r.StudentName,
                        classStart = start,
                        // only today's class is still waiting; an old row has a start far from now
                        minutesUntilClass = known ? (int)Math.Ceiling((start - now).TotalMinutes) : -1
                    };
                })
                .Where(r => r.minutesUntilClass >= 0 && r.minutesUntilClass <= 15)
                .OrderBy(r => r.minutesUntilClass)
                .ToList();

            return Ok(new { count = reminders.Count, reminders });
        }

        public class AcceptReminderDto { public int RequestId { get; set; } }

        [HttpPost("accept")]
        public async Task<IActionResult> Accept([FromBody] AcceptReminderDto dto)
        {
            var role = Role;
            var reminder = await db.ClassReminders.FirstOrDefaultAsync(m =>
                m.RequestId == dto.RequestId && m.RecipientRole == role && MyClasses().Any(r => r.RequestId == m.RequestId));
            if (reminder == null) return NotFound(new { message = "No reminder found for this class" });

            if (!reminder.IsAccepted)
            {
                reminder.IsAccepted = true;
                reminder.AcceptedAt = DateTime.Now;
                await db.SaveChangesAsync();
            }
            return Ok(new { message = "Reminder accepted" });
        }
    }
}
