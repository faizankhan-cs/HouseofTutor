namespace HouseofTutor.Models;

// [FRIEND-B3: Payments] new columns are declared here so re-scaffolding keeps them
public partial class Payment
{
    public string PaymentStatus { get; set; } = "Pending";
    public int? SubmittedByUserId { get; set; }
    public string? TransactionReference { get; set; }
    public string? PaymentProofPath { get; set; }
    public string? RejectionReason { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public int? ReviewedByTutorId { get; set; }
    public int? AccountId { get; set; }
    public string? PaidToBankName { get; set; }
    public string? PaidToAccountHolder { get; set; }
    public string? PaidToAccountNumber { get; set; }
}

public partial class Course
{
    public decimal? VisitingAdminSetMinHourlyRate { get; set; }
    public decimal? VisitingAdminSetMaxHourlyRate { get; set; }
    public decimal? NonVisitingAdminSetMinHourlyRate { get; set; }
    public decimal? NonVisitingAdminSetMaxHourlyRate { get; set; }
}

public class TutorPaymentAccount
{
    public int AccountId { get; set; }
    public int TutorId { get; set; }
    public string BankName { get; set; } = null!;
    public string AccountHolderName { get; set; } = null!;
    public string AccountNumber { get; set; } = null!;
    public string AccountType { get; set; } = "Bank";
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class PaymentAdminAudit
{
    public int AuditId { get; set; }
    public int PaymentId { get; set; }
    public int AdminUserId { get; set; }
    public string Action { get; set; } = null!;
    public string PreviousStatus { get; set; } = null!;
    public string NewStatus { get; set; } = null!;
    public string ConfirmationReference { get; set; } = null!;
    public string? Note { get; set; }
    public DateTime CreatedAt { get; set; }
}
