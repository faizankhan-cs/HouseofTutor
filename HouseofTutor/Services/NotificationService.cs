using HouseofTutor.Models;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Services;

// [FRIEND-B2: Notifications] Stores in-app notifications. A failure here is logged and
// never breaks the action that caused it, so call these after that action has been saved.
public class NotificationService
{
    private readonly HouseofTutorContext _db;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(HouseofTutorContext db, ILogger<NotificationService> logger)
    {
        _db = db;
        _logger = logger;
    }

    private record ClassInfo(string Course, DateOnly? Date, string? Time, int? StudentUserId, int? TutorUserId, string? Tutor);

    private Task<ClassInfo?> Info(int requestId) =>
        _db.Requests.AsNoTracking()
            .Where(r => r.RequestId == requestId)
            .Select(r => new ClassInfo(
                r.Course != null ? r.Course.CourseTitle : "a class",
                r.ClassDate,
                r.Time,
                _db.Students.Where(s => s.StudentId == r.StudentId).Select(s => (int?)s.UserId).FirstOrDefault(),
                _db.Tutors.Where(t => t.TutorId == r.TutorId).Select(t => (int?)t.UserId).FirstOrDefault(),
                _db.Tutors.Where(t => t.TutorId == r.TutorId).Select(t => t.User.FullName).FirstOrDefault()))
            .FirstOrDefaultAsync();

    public Task NewRequestAsync(int requestId) => Safe(async () =>
    {
        var info = await Info(requestId);
        await CreateAsync(info?.TutorUserId, "NewTutorRequest", "New tutor request",
            $"A student sent you a new request for {info?.Course}.", $"request:new:{requestId}", requestId);
    });

    public Task DecisionAsync(int requestId, bool accepted) => Safe(async () =>
    {
        var info = await Info(requestId);
        var outcome = accepted ? "accepted" : "rejected";
        await CreateAsync(info?.StudentUserId, accepted ? "RequestAccepted" : "RequestRejected", $"Request {outcome}",
            accepted
                ? $"Your request for {info?.Course} was accepted by {info?.Tutor}."
                : $"Your request for {info?.Course} was not accepted by any tutor.",
            $"request:{outcome}:{requestId}", requestId);
    });

    public Task RescheduledAsync(int requestId) => Safe(async () =>
    {
        var info = await Info(requestId);
        if (info == null) return;
        var when = info.Date?.ToString("dd MMM yyyy") + (string.IsNullOrWhiteSpace(info.Time) ? "" : $", {info.Time}");
        foreach (var userId in new[] { info.StudentUserId, info.TutorUserId })
            await CreateAsync(userId, "ClassRescheduled", "Class rescheduled",
                $"Your {info.Course} class is now on {when}.", $"class:rescheduled:{requestId}", requestId);
    });

    // [FRIEND-B3] kind: Recorded, Confirmed or Rejected. detail = who confirmed, or why it was rejected.
    public Task PaymentAsync(int paymentId, string kind, string? detail = null) => Safe(async () =>
    {
        var p = await _db.Payments.AsNoTracking()
            .Where(x => x.PaymentId == paymentId && x.Fee != null)
            .Select(x => new
            {
                x.Amount, x.SubmittedByUserId,
                TutorUserId = x.Fee!.Tutor.UserId,
                StudentUserId = x.Fee.Student.UserId,
                Course = x.Fee.Course.CourseTitle
            }).FirstOrDefaultAsync();
        // [GROUPFEE] a group fee payment has no course fee row
        p ??= await (from x in _db.Payments.AsNoTracking()
                     join f in _db.StudyGroupFees on x.GroupFeeId equals (int?)f.GroupFeeId
                     join t in _db.Tutors on f.TutorId equals t.TutorId
                     join s in _db.Students on f.StudentId equals s.StudentId
                     join c in _db.Courses on f.CourseId equals c.CourseId
                     where x.PaymentId == paymentId
                     select new { x.Amount, x.SubmittedByUserId, TutorUserId = t.UserId, StudentUserId = s.UserId, Course = c.CourseTitle })
            .FirstOrDefaultAsync();
        if (p == null) return;
        var amount = $"Rs. {p.Amount:#,##0.##}";
        var payer = p.SubmittedByUserId ?? p.StudentUserId;
        var key = $"payment:{kind}:{paymentId}";
        if (kind == "Recorded")
        {
            await CreateAsync(p.TutorUserId, "PaymentRecorded", "Payment submitted", $"A payment of {amount} for {p.Course} is waiting for your confirmation.", key, null);
            await CreateAsync(payer, "PaymentRecorded", "Payment recorded", $"Your payment of {amount} for {p.Course} was submitted.", key, null);
        }
        else if (kind == "Confirmed")
        {
            foreach (var userId in new int?[] { payer, p.StudentUserId, p.TutorUserId })
                await CreateAsync(userId, "PaymentConfirmed", "Payment confirmed", $"A payment of {amount} for {p.Course} was confirmed by {detail}.", key, null);
        }
        else
        {
            foreach (var userId in new int?[] { payer, p.StudentUserId })
                await CreateAsync(userId, "PaymentRejected", "Payment rejected", $"A payment of {amount} for {p.Course} was rejected. Reason: {detail}", key, null);
        }
    });

    public async Task CreateAsync(int? userId, string type, string title, string message, string dedupeKey, int? requestId)
    {
        if (userId == null) return;
        if (await _db.Notifications.AnyAsync(n => n.UserId == userId && n.DedupeKey == dedupeKey)) return;

        var row = new Notification
        {
            UserId = userId.Value,
            NotificationType = type,
            Title = title,
            Message = message,
            RelatedRequestId = requestId,
            CreatedAt = DateTime.Now,
            DedupeKey = dedupeKey
        };
        _db.Notifications.Add(row);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch
        {
            _db.Entry(row).State = EntityState.Detached;
            throw;
        }
    }

    private async Task Safe(Func<Task> write)
    {
        try { await write(); }
        catch (Exception ex) { _logger.LogError(ex, "Could not store a notification."); }
    }
}
