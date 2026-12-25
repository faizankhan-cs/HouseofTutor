// [MARYAM-M7]
namespace HouseofTutor.Models;

public class TutorReplacementRequest
{
    public int ReplacementId { get; set; }
    public int StudentId { get; set; }
    public int CourseId { get; set; }
    public int RequestGroupId { get; set; }
    public int CurrentTutorId { get; set; }
    public int? PreferredTutorId { get; set; }
    public int? AssignedTutorId { get; set; }
    public string Reason { get; set; } = "";
    public string? Description { get; set; }
    public string Status { get; set; } = "Pending";
    public string? AdminRemarks { get; set; }
    public string? TutorRejectReason { get; set; }
    public int? CompletedClasses { get; set; }
    public int? TransferredClasses { get; set; }
    public decimal? SettledFee { get; set; }
    public decimal? PreviousRate { get; set; }
    public decimal? NewRate { get; set; }
    public DateTime RequestDate { get; set; }
    public DateTime? TransferDate { get; set; }
}

public class TutorReplacementTransfer
{
    public int TransferId { get; set; }
    public int ReplacementId { get; set; }
    public int RequestId { get; set; }
    public int FromTutorId { get; set; }
    public int ToTutorId { get; set; }
    public DateTime TransferredAt { get; set; }
}
