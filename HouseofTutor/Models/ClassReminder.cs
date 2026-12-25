namespace HouseofTutor.Models;

// [FRIEND-B2: Class reminders] one row per class and recipient
public class ClassReminder
{
    public int ReminderId { get; set; }
    public int RequestId { get; set; }
    public string RecipientRole { get; set; } = null!; // "Student" or "Tutor"
    public int SentCount { get; set; }
    public DateTime? LastSentAt { get; set; }
    public bool IsAccepted { get; set; }
    public DateTime? AcceptedAt { get; set; }
    public DateTime CreatedDate { get; set; }
}
