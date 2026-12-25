namespace HouseofTutor.Models;

// [TASK-21: Complaints] DB table Complaint
public partial class Complaint
{
    public int ComplaintId { get; set; }
    public int UserId { get; set; }
    public string Subject { get; set; } = "";
    public string Message { get; set; } = "";
    public string Status { get; set; } = "Open"; // Open / Resolved
    public string? Reply { get; set; }
    public DateTime CreatedDate { get; set; }
    public DateTime? ResolvedDate { get; set; }
    // [MARYAM-M4] only for complaints of students / tutors
    public int? AccusedUserId { get; set; }
    public int? RelatedRequestId { get; set; }
    public string? Reason { get; set; }
    public string? OtherReason { get; set; }
}
