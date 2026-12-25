using System.Security.Claims;
using HouseofTutor.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutorAPI.Controllers
{
    // [FRIEND-B2: Notifications]
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class NotificationController : ControllerBase
    {
        private readonly HouseofTutorContext db;
        public NotificationController(HouseofTutorContext _db) => db = _db;

        private IQueryable<Notification> Mine()
        {
            int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId);
            return db.Notifications.Where(n => n.UserId == userId);
        }

        [HttpGet("my-notifications")]
        public async Task<IActionResult> MyNotifications()
        {
            var rows = await Mine().AsNoTracking()
                .OrderByDescending(n => n.CreatedAt).ThenByDescending(n => n.NotificationId)
                .Take(100)
                .Select(n => new { n.NotificationId, n.NotificationType, n.Title, n.Message, n.RelatedRequestId, n.IsRead, n.CreatedAt, n.ReadAt })
                .ToListAsync();
            return Ok(new { notifications = rows, unreadCount = await Mine().CountAsync(n => !n.IsRead) });
        }

        // types = comma separated list, to count only some kinds
        [HttpGet("unread-count")]
        public async Task<IActionResult> UnreadCount([FromQuery] string? types)
        {
            var unread = Mine().Where(n => !n.IsRead);
            if (!string.IsNullOrWhiteSpace(types))
            {
                var wanted = types.Split(',').ToList();
                unread = unread.Where(n => wanted.Contains(n.NotificationType));
            }
            return Ok(new { count = await unread.CountAsync() });
        }

        [HttpPut("mark-read/{notificationId:long}")]
        public async Task<IActionResult> MarkRead(long notificationId)
        {
            var row = await Mine().FirstOrDefaultAsync(n => n.NotificationId == notificationId);
            if (row == null) return NotFound(new { message = "Notification not found" });
            if (!row.IsRead)
            {
                row.IsRead = true;
                row.ReadAt = DateTime.Now;
                await db.SaveChangesAsync();
            }
            return Ok(new { message = "Marked as read" });
        }

        [HttpPut("mark-all-read")]
        public async Task<IActionResult> MarkAllRead()
        {
            var now = DateTime.Now;
            await Mine().Where(n => !n.IsRead)
                .ExecuteUpdateAsync(s => s.SetProperty(n => n.IsRead, true).SetProperty(n => n.ReadAt, now));
            return Ok(new { message = "All marked as read" });
        }
    }
}
