// [FRIEND-B5] a blocked student's or tutor's appeal
namespace HouseofTutor.Models;

public class AccountRestoreRequest
{
    public int RestoreRequestId { get; set; }
    public int UserId { get; set; }
    public string? RequestMessage { get; set; }
    public string RequestStatus { get; set; } = "Pending";
    public DateTime RequestedAt { get; set; }
    public int? ReviewedByUserId { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public string? AdminRemarks { get; set; }
}
