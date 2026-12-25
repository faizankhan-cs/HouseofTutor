// [MESAM] the student verifies marked attendance and can leave a study group
using System.Security.Claims;
using HouseofTutor.Models;
using HouseofTutor.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutorAPI.Controllers;

[ApiController]
[Route("api/Student")]
[Authorize(Roles = "Student")]
public sealed class StudentExtrasController : ControllerBase
{
    private readonly HouseofTutorContext db;
    private readonly NotificationService notifications;

    public StudentExtrasController(HouseofTutorContext db, NotificationService notifications)
    {
        this.db = db;
        this.notifications = notifications;
    }

    private Task<Student?> Me()
    {
        int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId);
        return db.Students.FirstOrDefaultAsync(s => s.UserId == userId);
    }

    private async Task TellTutorAsync(int? tutorId, string title, string message, string key)
    {
        try
        {
            var userId = await db.Tutors.Where(t => t.TutorId == tutorId).Select(t => (int?)t.UserId).FirstOrDefaultAsync();
            await notifications.CreateAsync(userId, "Attendance", title, message, $"{key}:{DateTime.Now.Ticks}", null);
        }
        catch (Exception) { /* the change is already saved */ }
    }

    [HttpPut("verify-attendance")]
    public async Task<IActionResult> Verify([FromBody] VerifyAttendanceDto dto)
    {
        var student = await Me();
        if (student == null) return NotFound(new { message = "Student not found." });
        var reason = dto.Accept ? null : (dto.Reason ?? "").Trim();
        if (reason != null && (reason.Length < 5 || reason.Length > 500))
            return BadRequest(new { message = "Write why you reject it (5 to 500 characters)." });
        var verdict = dto.Accept ? "Accepted" : "Rejected";

        int? tutorId;
        string when;
        // the condition on verification_status makes a second answer change nothing
        int changed;
        if (string.Equals(dto.Kind, "Group", StringComparison.OrdinalIgnoreCase))
        {
            var row = await db.StudyGroupAttendances.AsNoTracking()
                .FirstOrDefaultAsync(a => a.AttendanceId == dto.Id && a.StudentId == student.StudentId);
            if (row == null) return NotFound(new { message = "Attendance record not found." });
            tutorId = await db.StudyGroups.Where(g => g.StudyGroupId == row.StudyGroupId).Select(g => (int?)g.TutorId).FirstOrDefaultAsync();
            when = $"{row.ClassDate:dd MMM yyyy} {row.ClassTime}";
            changed = await db.StudyGroupAttendances
                .Where(a => a.AttendanceId == dto.Id && a.VerificationStatus == null)
                .ExecuteUpdateAsync(u => u.SetProperty(a => a.VerificationStatus, verdict)
                    .SetProperty(a => a.RejectionReason, reason).SetProperty(a => a.VerifiedDate, DateTime.Now));
        }
        else
        {
            var row = await db.Requests.AsNoTracking().FirstOrDefaultAsync(r =>
                r.RequestId == dto.Id && r.StudentId == student.StudentId && r.Status == "Complete" && r.IsPresent != null);
            if (row == null) return NotFound(new { message = "Attendance record not found." });
            tutorId = row.TutorId;
            when = $"{row.ClassDate:dd MMM yyyy} {row.Time}";
            changed = await db.Requests
                .Where(r => r.RequestId == dto.Id && r.VerificationStatus == null)
                .ExecuteUpdateAsync(u => u.SetProperty(r => r.VerificationStatus, verdict)
                    .SetProperty(r => r.RejectionReason, reason).SetProperty(r => r.VerifiedDate, DateTime.Now));
        }
        if (changed == 0) return Conflict(new { message = "You have already answered for this class." });

        var name = await db.Students.Where(s => s.StudentId == student.StudentId).Select(s => s.User!.FullName).FirstOrDefaultAsync();
        await TellTutorAsync(tutorId, $"Attendance {verdict.ToLower()}",
            dto.Accept ? $"{name} accepted the attendance of {when}." : $"{name} rejected the attendance of {when}: {reason}",
            $"attendance:{dto.Kind}:{dto.Id}");
        return Ok(new { message = $"Attendance {verdict.ToLower()}." });
    }

    [HttpPost("leave-study-group/{studyGroupId:int}")]
    public async Task<IActionResult> LeaveGroup(int studyGroupId)
    {
        var student = await Me();
        if (student == null) return NotFound(new { message = "Student not found." });

        await using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        var group = await db.StudyGroups.FirstOrDefaultAsync(g => g.StudyGroupId == studyGroupId);
        var member = await db.StudyGroupMembers.FirstOrDefaultAsync(m =>
            m.StudyGroupId == studyGroupId && m.StudentId == student.StudentId && m.Status == "Active");
        if (group == null || member == null)
            return NotFound(new { message = "You are not a member of this group." });

        member.Status = "Left";
        var today = DateOnly.FromDateTime(DateTime.Today);
        var future = await db.Requests
            .Where(r => r.StudyGroupId == studyGroupId && r.StudentId == student.StudentId && r.ClassDate >= today &&
                        (r.Status == "Accepted" || r.Status == "Pending" || r.Status == "Queued"))
            .ToListAsync();
        foreach (var cls in future) cls.Status = "Left";
        if (group.Status == "Full") group.Status = "Open";
        await db.SaveChangesAsync();
        // [GROUPFEE] what this student attended is payable now; disputed records wait for the tutor
        var due = (await GroupBilling.UnbilledAsync(db, studyGroupId))
            .Where(l => l.StudentId == student.StudentId && !l.Rejected).ToList();
        var fee = await GroupBilling.BillAsync(db, group, student.StudentId, due);
        await tx.CommitAsync();

        var name = await db.Students.Where(s => s.StudentId == student.StudentId).Select(s => s.User!.FullName).FirstOrDefaultAsync();
        await TellTutorAsync(group.TutorId, "Student left a group", $"{name} left the study group {group.GroupName}.",
            $"group:left:{studyGroupId}:{student.StudentId}");
        return Ok(new { message = "You have left the group." + (fee == null ? "" : $" Group fee to pay: Rs. {fee.Amount:#,##0.##}.") });
    }
}

public sealed class VerifyAttendanceDto
{
    public string? Kind { get; set; } // "Group" or anything else for a class
    public int Id { get; set; }
    public bool Accept { get; set; }
    public string? Reason { get; set; }
}
