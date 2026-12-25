// [MARYAM-M5] attendance, classes, course grades and tutor notes of one student,
// shown under the progress report (marks come from AcademicReportBuilder)
using System.Security.Claims;
using HouseofTutor.Models;
using HouseofTutor.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutorAPI.Controllers;

[ApiController]
[Route("api/performance")]
[Authorize]
public sealed class PerformanceController : ControllerBase
{
    private readonly HouseofTutorContext db;

    public PerformanceController(HouseofTutorContext db) => this.db = db;

    [HttpGet("students/{studentId:int}")]
    public async Task<IActionResult> Student(int studentId)
    {
        int? userId = int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;
        int? tutorId = null; // a tutor only sees their own classes of the student
        bool allowed;
        if (User.IsInRole("Admin")) allowed = true;
        else if (User.IsInRole("Student")) allowed = await db.StudentIdOf(userId) == studentId;
        else if (User.IsInRole("Parent")) allowed = (await db.ChildIds(userId ?? 0)).Contains(studentId);
        else
        {
            tutorId = (await db.ActiveTutor(userId))?.TutorId;
            allowed = tutorId != null && (await db.Teaching(tutorId.Value)).Any(x => x.StudentId == studentId);
        }
        if (!allowed) return StatusCode(403, new { message = "You cannot view this student." });

        var classes = await (
            from r in db.Requests.AsNoTracking()
            join c in db.Courses on r.CourseId equals c.CourseId
            where r.StudentId == studentId && (r.Status == "Accepted" || r.Status == "Complete")
                  && (tutorId == null || r.TutorId == tutorId)
            group r by new { c.CourseId, c.CourseTitle } into g
            select new
            {
                g.Key.CourseId,
                g.Key.CourseTitle,
                total = g.Count(),
                completed = g.Count(x => x.Status == "Complete")
            }).ToListAsync();

        var courseIds = classes.Select(c => c.CourseId).ToList();
        var grades = await db.StudentCourses.AsNoTracking()
            .Where(s => s.StudentId == studentId && courseIds.Contains(s.CourseId))
            .Select(s => new { s.CourseId, s.Grade }).ToListAsync();

        var notes = await (
            from f in db.Feedbacks.AsNoTracking()
            join t in db.Tutors on f.TutorId equals t.TutorId
            join c in db.Courses on f.CourseId equals c.CourseId
            where f.StudentId == studentId && f.FeedbackBy == "Tutor" && (tutorId == null || f.TutorId == tutorId)
            orderby f.FeedbackDate descending
            select new { f.FeedbackId, c.CourseTitle, tutor = t.User.FullName, f.Rating, f.Comment, f.FeedbackDate })
            .ToListAsync();

        return Ok(new
        {
            courses = classes.OrderBy(c => c.CourseTitle).Select(c => new
            {
                courseId = c.CourseId,
                courseTitle = c.CourseTitle,
                c.total,
                c.completed,
                grade = grades.FirstOrDefault(g => g.CourseId == c.CourseId)?.Grade
            }),
            attendance = await AttendanceReport.BuildAsync(db, studentId, tutorId),
            notes
        });
    }
}
