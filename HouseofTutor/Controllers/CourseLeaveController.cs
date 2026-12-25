// [FRIEND-B4] leaving a course; only completed classes are billed
using System.Security.Claims;
using HouseofTutor.Models;
using HouseofTutor.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutorAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Student,Tutor")]
public sealed class CourseLeaveController : ControllerBase
{
    private readonly HouseofTutorContext _db;
    private readonly CourseLeaveService _service;
    private readonly NotificationService _notifications;

    public CourseLeaveController(HouseofTutorContext db, CourseLeaveService service, NotificationService notifications)
    {
        _db = db;
        _service = service;
        _notifications = notifications;
    }

    private int UserId => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

    // courses that can be left, and the ones already left with their bill
    [HttpGet("my-courses")]
    public async Task<IActionResult> MyCourses()
    {
        var isStudent = User.IsInRole("Student");
        var mine = isStudent
            ? await _db.Students.Where(s => s.UserId == UserId).Select(s => s.StudentId).FirstOrDefaultAsync()
            : await _db.Tutors.Where(t => t.UserId == UserId).Select(t => t.TutorId).FirstOrDefaultAsync();

        var accepted = await _db.Requests.AsNoTracking()
            .Where(r => r.RequestGroupId != null && r.TutorId != null &&
                        (r.Status == "Accepted" || r.Status == "Complete") &&
                        (isStudent ? r.StudentId == mine : r.TutorId == mine))
            .Select(r => new { GroupId = r.RequestGroupId!.Value, r.StudentId, r.TutorId, r.CourseId, r.Status })
            .ToListAsync();

        var ids = accepted.Select(r => r.GroupId).Distinct().ToList();
        var closed = await _db.RequestGroups
            .Where(g => ids.Contains(g.RequestGroupId) && (g.Status == "Left" || g.Status == "Cancelled"))
            .Select(g => g.RequestGroupId).ToListAsync();
        var finished = await _db.RequestCoursePlans
            .Where(p => ids.Contains(p.RequestGroupId) && p.Status == "Completed")
            .Select(p => p.RequestGroupId).ToListAsync();

        var students = await _db.Students.Select(s => new { s.StudentId, s.User!.FullName }).ToListAsync();
        var tutors = await _db.Tutors.Select(t => new { t.TutorId, t.User!.FullName }).ToListAsync();
        var courses = await _db.Courses.Select(c => new { c.CourseId, c.CourseTitle }).ToListAsync();
        string? Student(int? id) => students.FirstOrDefault(s => s.StudentId == id)?.FullName;
        string? Tutor(int? id) => tutors.FirstOrDefault(t => t.TutorId == id)?.FullName;
        string? Course(int? id) => courses.FirstOrDefault(c => c.CourseId == id)?.CourseTitle;

        var active = accepted.Where(r => !closed.Contains(r.GroupId) && !finished.Contains(r.GroupId))
            .GroupBy(r => r.GroupId)
            .Select(g => new
            {
                requestGroupId = g.Key,
                student = Student(g.First().StudentId),
                tutor = Tutor(g.First().TutorId),
                course = Course(g.First().CourseId),
                completedClasses = g.Count(r => r.Status == "Complete")
            }).ToList();

        var settlements = await _db.CourseLeaveSettlements.AsNoTracking()
            .Where(s => isStudent ? s.StudentId == mine : s.TutorId == mine)
            .OrderByDescending(s => s.CreatedDate).ToListAsync();
        var left = settlements.Select(s => new
        {
            s.SettlementId,
            student = Student(s.StudentId),
            tutor = Tutor(s.TutorId),
            course = Course(s.CourseId),
            leftBy = s.InitiatedByRole,
            s.CompletedClassCount,
            s.CompletedHours,
            s.PayableAmount,
            s.CreatedDate
        });

        return Ok(new { active, left });
    }

    [HttpPost("leave")]
    public async Task<IActionResult> Leave([FromBody] LeaveCourseDto dto, CancellationToken ct)
    {
        var role = User.IsInRole("Student") ? "Student" : "Tutor";
        try
        {
            var result = await _service.LeaveAsync(dto.RequestGroupId, UserId, role, ct);
            if (!result.AlreadyProcessed)
            {
                var other = role == "Student"
                    ? await _db.Tutors.Where(t => t.TutorId == result.TutorId).Select(t => t.UserId).FirstOrDefaultAsync(ct)
                    : await _db.Students.Where(s => s.StudentId == result.StudentId).Select(s => s.UserId).FirstOrDefaultAsync(ct);
                try
                {
                    await _notifications.CreateAsync(other, "CourseLeft", "Course left",
                        $"The {role.ToLower()} left a course. Payable for completed classes: Rs. {result.PayableAmount:0.##}.",
                        $"course:left:{result.RequestGroupId}", null);
                }
                catch (Exception) { /* leaving has already been saved */ }
            }
            return Ok(result);
        }
        catch (CourseLeaveException e)
        {
            return StatusCode(e.StatusCode, new { message = e.Message });
        }
    }
}

public sealed class LeaveCourseDto
{
    public int RequestGroupId { get; set; }
}
