// [GROUPFEE] tutor ends a group and bills it; students and parents see their group fees
using System.Data;
using System.Security.Claims;
using HouseofTutor.Models;
using HouseofTutor.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutorAPI.Controllers;

[ApiController]
[Route("api/GroupFee")]
[Authorize]
public sealed class GroupFeeController : ControllerBase
{
    private readonly HouseofTutorContext db;
    private readonly NotificationService notifications;

    public GroupFeeController(HouseofTutorContext db, NotificationService notifications)
    {
        this.db = db;
        this.notifications = notifications;
    }

    private int UserId => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : 0;

    private async Task<StudyGroup?> MyGroupAsync(int groupId) =>
        await db.StudyGroups.FirstOrDefaultAsync(g => g.StudyGroupId == groupId && db.Tutors.Any(t => t.TutorId == g.TutorId && t.UserId == UserId));

    private Task<Dictionary<int, string?>> NamesAsync(IEnumerable<int> studentIds)
    {
        var ids = studentIds.Distinct().ToList();
        return db.Students.Where(s => ids.Contains(s.StudentId))
            .Select(s => new { s.StudentId, s.User!.FullName }).ToDictionaryAsync(s => s.StudentId, s => (string?)s.FullName);
    }

    private static bool Ended(StudyGroup g) => g.Status == "Completed" || g.Status == "Cancelled";

    [Authorize(Roles = "Tutor"), HttpGet("tutor/{groupId:int}/preview")]
    public async Task<IActionResult> Preview(int groupId)
    {
        var group = await MyGroupAsync(groupId);
        if (group == null) return NotFound(new { message = "Group not found." });
        var lines = await GroupBilling.UnbilledAsync(db, groupId);
        var names = await NamesAsync(lines.Select(l => l.StudentId));
        return Ok(new
        {
            ended = Ended(group),
            students = lines.GroupBy(l => l.StudentId).Select(g => new
            {
                studentId = g.Key,
                student = names.GetValueOrDefault(g.Key),
                sessions = g.Count(l => !l.Rejected),
                amount = g.Where(l => !l.Rejected).Sum(l => l.Share)
            }),
            disputed = lines.Where(l => l.Rejected).Select(l => new
            {
                l.Kind, l.Id, student = names.GetValueOrDefault(l.StudentId), date = l.Date.ToString("yyyy-MM-dd"), l.Time, amount = l.Share
            })
        });
    }

    [Authorize(Roles = "Tutor"), HttpPost("tutor/{groupId:int}/end")]
    public async Task<IActionResult> End(int groupId, [FromBody] EndGroupDto dto)
    {
        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var group = await MyGroupAsync(groupId);
        if (group == null) return NotFound(new { message = "Group not found." });
        if (Ended(group)) return Conflict(new { message = "This group has already ended." });

        var lines = await GroupBilling.UnbilledAsync(db, groupId);
        var decisions = dto?.Decisions ?? new();
        bool? Decision(GroupBilling.Line l) => decisions.FirstOrDefault(d => d.Kind == l.Kind && d.Id == l.Id)?.Charge;
        if (lines.Any(l => l.Rejected && Decision(l) == null))
            return BadRequest(new { message = "Choose Charge or Waive for every disputed record." });

        await GroupBilling.MarkAsync(db, lines.Where(l => l.Rejected && Decision(l) == false).ToList(), GroupBilling.Waived);
        var fees = new List<StudyGroupFee>();
        foreach (var student in lines.Where(l => !l.Rejected || Decision(l) == true).GroupBy(l => l.StudentId))
        {
            var fee = await GroupBilling.BillAsync(db, group, student.Key, student.ToList());
            if (fee != null) fees.Add(fee);
        }

        group.Status = "Completed";
        // group classes that were booked and not held are cancelled
        foreach (var cls in await db.Requests.Where(r => r.StudyGroupId == groupId && r.Status == "Accepted").ToListAsync())
            cls.Status = "Left";
        var members = await db.StudyGroupMembers.Where(m => m.StudyGroupId == groupId && m.Status == "Active")
            .Select(m => m.StudentId).ToListAsync();
        await db.SaveChangesAsync();
        await tx.CommitAsync();

        foreach (var studentId in members.Union(fees.Select(f => f.StudentId)))
        {
            var amount = fees.Where(f => f.StudentId == studentId).Sum(f => f.Amount);
            var text = $"The study group {group.GroupName} has ended." + (amount > 0 ? $" Group fee to pay: Rs. {amount:#,##0.##}." : "");
            try
            {
                var users = await db.ParentUserIds(studentId);
                var own = await db.Students.Where(s => s.StudentId == studentId).Select(s => s.UserId).FirstOrDefaultAsync();
                foreach (int? userId in users.Select(u => (int?)u).Append(own))
                    await notifications.CreateAsync(userId, "GroupFee", "Study group ended", text, $"groupfee:end:{groupId}:{studentId}:{userId}", null);
            }
            catch (Exception) { /* the group is already billed */ }
        }
        return Ok(new { message = $"Group ended. {fees.Count} student fee(s) created, total Rs. {fees.Sum(f => f.Amount):#,##0.##}." });
    }

    // student: own fees. parent: the children's. canPay follows the fee responsibility
    [Authorize(Roles = "Student,Parent"), HttpGet("mine")]
    public async Task<IActionResult> Mine()
    {
        var parent = User.IsInRole("Parent");
        var children = parent ? await db.ChildIds(UserId) : new List<int>();
        var students = await db.Students.AsNoTracking()
            .Where(s => parent ? children.Contains(s.StudentId) : s.UserId == UserId)
            .Select(s => new { s.StudentId, s.FeeResponsibility, s.User!.FullName }).ToListAsync();
        var ids = students.Select(s => s.StudentId).ToList();
        var payer = parent ? "ByParent" : "ByMe";

        var fees = await (
            from f in db.StudyGroupFees.AsNoTracking()
            join g in db.StudyGroups on f.StudyGroupId equals g.StudyGroupId
            join c in db.Courses on f.CourseId equals c.CourseId
            join t in db.Tutors on f.TutorId equals t.TutorId
            where ids.Contains(f.StudentId)
            orderby f.CreatedDate descending
            select new { f, g.GroupName, c.CourseTitle, Tutor = t.User.FullName }).ToListAsync();
        var feeIds = fees.Select(x => x.f.GroupFeeId).ToList();
        var payments = await db.Payments.AsNoTracking()
            .Where(p => p.GroupFeeId != null && feeIds.Contains(p.GroupFeeId.Value)).ToListAsync();
        var tutorIds = fees.Select(x => x.f.TutorId).ToList();
        var accounts = await db.TutorPaymentAccounts.AsNoTracking().Where(a => a.IsActive && tutorIds.Contains(a.TutorId)).ToListAsync();

        // not payable yet: sessions of groups that are still running
        var groupIds = await db.StudyGroupMembers.Where(m => ids.Contains(m.StudentId)).Select(m => m.StudyGroupId).Distinct().ToListAsync();
        var soFar = new List<object>();
        foreach (var groupId in groupIds)
        {
            var lines = (await GroupBilling.UnbilledAsync(db, groupId)).Where(l => ids.Contains(l.StudentId) && !l.Rejected).ToList();
            if (lines.Count == 0) continue;
            var info = await (from g in db.StudyGroups join c in db.Courses on g.CourseId equals c.CourseId
                              where g.StudyGroupId == groupId select new { g.GroupName, c.CourseTitle }).FirstAsync();
            soFar.AddRange(lines.GroupBy(l => l.StudentId).Select(x => (object)new
            {
                studentId = x.Key,
                student = students.First(s => s.StudentId == x.Key).FullName,
                group = info.GroupName,
                course = info.CourseTitle,
                sessions = x.Count(),
                amount = x.Sum(l => l.Share)
            }));
        }

        return Ok(new
        {
            fees = fees.Select(x =>
            {
                var mine = payments.Where(p => p.GroupFeeId == x.f.GroupFeeId).ToList();
                var account = accounts.FirstOrDefault(a => a.TutorId == x.f.TutorId);
                return new
                {
                    groupFeeId = x.f.GroupFeeId,
                    studentId = x.f.StudentId,
                    student = students.First(s => s.StudentId == x.f.StudentId).FullName,
                    group = x.GroupName,
                    course = x.CourseTitle,
                    tutor = x.Tutor,
                    sessions = x.f.Sessions,
                    amount = x.f.Amount,
                    date = x.f.CreatedDate.ToString("yyyy-MM-dd"),
                    paid = mine.Where(p => p.PaymentStatus == "Accepted" || p.TutorStatus == "Received").Sum(p => p.Amount ?? 0),
                    awaiting = mine.Any(p => p.PaymentStatus == "Pending" && p.TutorStatus == "Pending"),
                    canPay = students.First(s => s.StudentId == x.f.StudentId).FeeResponsibility == payer,
                    account = account == null ? null : new { account.BankName, account.AccountHolderName, account.AccountNumber }
                };
            }),
            soFar
        });
    }
}

public sealed class EndGroupDto
{
    public List<DisputeDecision>? Decisions { get; set; }
}

public sealed class DisputeDecision
{
    public string? Kind { get; set; }
    public int Id { get; set; }
    public bool Charge { get; set; }
}
