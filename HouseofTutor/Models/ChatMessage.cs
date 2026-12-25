// [FRIEND-B8]
namespace HouseofTutor.Models;

public sealed class ChatMessage
{
    public long MessageId { get; set; }
    public int StudentId { get; set; }
    public int TutorId { get; set; }
    public int SenderUserId { get; set; }
    public int ReceiverUserId { get; set; }
    public int? RelatedRequestId { get; set; }
    public string MessageText { get; set; } = string.Empty;
    public DateTime SentAt { get; set; }
    public bool IsRead { get; set; }
    public DateTime? ReadAt { get; set; }
}
