// [FRIEND-B4] CourseLeaveSettlement
namespace HouseofTutor.Models;

public sealed class CourseLeaveSettlement
{
    public int SettlementId { get; set; }

    public int RequestGroupId { get; set; }

    public int FeeId { get; set; }

    public int StudentId { get; set; }

    public int TutorId { get; set; }

    public int CourseId { get; set; }

    public int InitiatedByUserId { get; set; }

    public string InitiatedByRole { get; set; } = null!;

    public int CompletedClassCount { get; set; }

    public decimal CompletedHours { get; set; }

    public decimal HourlyRate { get; set; }

    public decimal PayableAmount { get; set; }

    public DateTime CreatedDate { get; set; }
}
