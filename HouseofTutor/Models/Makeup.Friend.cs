// [FRIEND-B6] room of a make-up class, and the history of a complaint
namespace HouseofTutor.Models;

public class MakeupRoom
{
    public int MakeupRoomId { get; set; }
    public int LtRoomId { get; set; }
    public int TutorId { get; set; }
    public int CourseId { get; set; }
    public int? StudyGroupId { get; set; }
    public int? StudentId { get; set; }
    public DateOnly ClassDate { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
}

public class ComplaintStatusHistory
{
    public int HistoryId { get; set; }
    public int ComplaintId { get; set; }
    public string? PreviousStatus { get; set; }
    public string NewStatus { get; set; } = "";
    public string? AdminResponse { get; set; }
    public int ChangedByUserId { get; set; }
    public DateTime CreatedAt { get; set; }
}
