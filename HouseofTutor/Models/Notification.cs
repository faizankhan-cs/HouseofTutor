namespace HouseofTutor.Models;

// [FRIEND-B2: Notifications]
public class Notification
{
    public long NotificationId { get; set; }
    public int UserId { get; set; }
    public string NotificationType { get; set; } = null!;
    public string Title { get; set; } = null!;
    public string Message { get; set; } = null!;
    public int? RelatedRequestId { get; set; }
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? ReadAt { get; set; }
    public string DedupeKey { get; set; } = null!;
}
