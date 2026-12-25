using HouseofTutor.Models;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Services;

// [FRIEND-B2: Class reminders] Every 30 seconds: for each accepted class starting within
// 15 minutes, stores an "Upcoming class" notification once and re-sends the reminder
// every 2 minutes until that person accepts it.
public class ClassReminderService : BackgroundService
{
    private const int PollSeconds = 30;
    private const int LeadMinutes = 15;
    private const int ResendSeconds = 120;

    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<ClassReminderService> _logger;

    public ClassReminderService(IServiceScopeFactory scopeFactory, ILogger<ClassReminderService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try { await RunAsync(stoppingToken); }
            catch (OperationCanceledException) { break; }
            catch (Exception ex) { _logger.LogError(ex, "Error processing class reminders."); }

            try { await Task.Delay(TimeSpan.FromSeconds(PollSeconds), stoppingToken); }
            catch (OperationCanceledException) { break; }
        }
    }

    private async Task RunAsync(CancellationToken ct)
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<HouseofTutorContext>();
        var notifications = scope.ServiceProvider.GetRequiredService<NotificationService>();

        var now = DateTime.Now;
        var today = DateOnly.FromDateTime(now);
        var tomorrow = today.AddDays(1);

        var classes = await db.Requests.AsNoTracking()
            .Where(r => r.Status == "Accepted" && r.StudentId != null && r.TutorId != null
                        && r.LeaveStatus != "Approved"
                        && (r.ClassDate == null || r.ClassDate == today || r.ClassDate == tomorrow))
            .Select(r => new
            {
                r.RequestId, r.ClassDate, r.Time, r.Day,
                Course = r.Course != null ? r.Course.CourseTitle : "Your",
                StudentUserId = db.Students.Where(s => s.StudentId == r.StudentId).Select(s => (int?)s.UserId).FirstOrDefault(),
                TutorUserId = db.Tutors.Where(t => t.TutorId == r.TutorId).Select(t => (int?)t.UserId).FirstOrDefault()
            })
            .ToListAsync(ct);

        foreach (var cls in classes)
        {
            if (!ClassTimeHelper.TryGetClassStart(cls.ClassDate, cls.Time, cls.Day, now, out var start)) continue;
            if (now < start.AddMinutes(-LeadMinutes) || now >= start) continue;

            var rows = await db.ClassReminders.Where(r => r.RequestId == cls.RequestId).ToListAsync(ct);
            foreach (var role in new[] { "Tutor", "Student" })
            {
                var reminder = rows.FirstOrDefault(r => r.RecipientRole == role);
                if (reminder != null && (reminder.IsAccepted
                    || (now - reminder.LastSentAt.GetValueOrDefault()).TotalSeconds < ResendSeconds)) continue;

                if (reminder == null)
                {
                    reminder = new ClassReminder { RequestId = cls.RequestId, RecipientRole = role, CreatedDate = now };
                    db.ClassReminders.Add(reminder);
                }
                reminder.SentCount++;
                reminder.LastSentAt = now;
            }
            await db.SaveChangesAsync(ct);

            // the date is part of the key so a weekly class without a fixed date reminds every week
            foreach (var userId in new[] { cls.StudentUserId, cls.TutorUserId })
                await notifications.CreateAsync(userId, "UpcomingClassReminder", "Upcoming class",
                    $"{cls.Course} class starts at {start:hh:mm tt} on {start:dd MMM yyyy}.",
                    $"class:reminder:{cls.RequestId}:{start:yyyyMMdd}", cls.RequestId);
        }
    }
}
