// [GROUPFEE] a session's price is split among the students who attended it
using HouseofTutor.Models;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Services;

public static class GroupBilling
{
    public const int Waived = 0; // value of group_fee_id for a record the tutor decided not to charge

    // the tutor's hourly rate for the course x the length of the class; null = cannot be charged
    public static async Task<decimal?> SessionPriceAsync(HouseofTutorContext db, int tutorId, int courseId, string? time)
    {
        var rate = await db.TutorCourseRates.Where(r => r.TutorId == tutorId && r.CourseId == courseId)
            .Select(r => (decimal?)r.HourlyRate).FirstOrDefaultAsync();
        return rate == null || !Scheduling.TryRange(time, out var from, out var to)
            ? null : Math.Round(rate.Value * (decimal)(to - from).TotalHours, 2);
    }

    // one attended, chargeable record that is not billed yet
    public sealed record Line(bool Group, int Id, int StudentId, DateOnly Date, string Time, decimal Share, bool Rejected)
    {
        public string Kind => Group ? "Group" : "Class"; // "Class" = a group make-up class
    }

    private sealed record Row(bool Group, int Id, int StudentId, DateOnly Date, string Time, decimal? Price, int? FeeId, string? Verification);

    public static async Task<List<Line>> UnbilledAsync(HouseofTutorContext db, int studyGroupId)
    {
        var rows = await db.StudyGroupAttendances.AsNoTracking()
            .Where(a => a.StudyGroupId == studyGroupId && a.IsPresent)
            .Select(a => new Row(true, a.AttendanceId, a.StudentId, a.ClassDate, a.ClassTime, a.SessionPrice, a.GroupFeeId, a.VerificationStatus))
            .ToListAsync();
        var makeUps = await db.Requests.AsNoTracking()
            .Where(r => r.StudyGroupId == studyGroupId && r.Status == "Complete" && r.IsPresent == true && r.StudentId != null && r.ClassDate != null)
            .Select(r => new { r.RequestId, r.StudentId, r.ClassDate, r.Time, r.SessionPrice, r.GroupFeeId, r.VerificationStatus })
            .ToListAsync();
        rows.AddRange(makeUps.Select(r => new Row(false, r.RequestId, r.StudentId!.Value, r.ClassDate!.Value, r.Time ?? "", r.SessionPrice, r.GroupFeeId, r.VerificationStatus)));

        var joined = (await db.StudyGroupMembers.AsNoTracking().Where(m => m.StudyGroupId == studyGroupId).ToListAsync())
            .GroupBy(m => m.StudentId)
            .ToDictionary(g => g.Key, g => g.Max(m => m.JoinedDate));
        // a date before the student joined never counts (unless it was already billed)
        bool Counts(Row r) => r.FeeId != null ||
            !(joined.GetValueOrDefault(r.StudentId) is DateTime j && r.Date < DateOnly.FromDateTime(j));

        var lines = new List<Line>();
        foreach (var session in rows.Where(Counts).GroupBy(r => (r.Group, r.Date, r.Time)))
        {
            var attended = session.Count();
            lines.AddRange(session.Where(r => r.FeeId == null && r.Price != null).Select(r => new Line(
                r.Group, r.Id, r.StudentId, r.Date, r.Time, Math.Round(r.Price!.Value / attended, 2), r.Verification == "Rejected")));
        }
        return lines;
    }

    // creates one fee for the lines of one student and marks them billed; call inside a transaction
    public static async Task<StudyGroupFee?> BillAsync(HouseofTutorContext db, StudyGroup group, int studentId, List<Line> lines)
    {
        if (lines.Count == 0) return null;
        var fee = new StudyGroupFee
        {
            StudyGroupId = group.StudyGroupId, StudentId = studentId, TutorId = group.TutorId!.Value, CourseId = group.CourseId,
            Amount = lines.Sum(l => l.Share), Sessions = lines.Count, CreatedDate = DateTime.Now
        };
        db.StudyGroupFees.Add(fee);
        await db.SaveChangesAsync();
        await MarkAsync(db, lines, fee.GroupFeeId);
        return fee;
    }

    public static async Task MarkAsync(HouseofTutorContext db, List<Line> lines, int feeId)
    {
        var groupIds = lines.Where(l => l.Group).Select(l => l.Id).ToList();
        var classIds = lines.Where(l => !l.Group).Select(l => l.Id).ToList();
        foreach (var row in await db.StudyGroupAttendances.Where(a => groupIds.Contains(a.AttendanceId)).ToListAsync())
            row.GroupFeeId = feeId;
        foreach (var row in await db.Requests.Where(r => classIds.Contains(r.RequestId)).ToListAsync())
            row.GroupFeeId = feeId;
        await db.SaveChangesAsync();
    }
}
