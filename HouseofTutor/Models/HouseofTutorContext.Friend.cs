using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Models;

// Tables added with the FRIEND-B* batches. Kept out of the scaffolded context
// so that re-scaffolding does not remove them.
public partial class HouseofTutorContext
{
    public virtual DbSet<StudentFavouriteTutor> StudentFavouriteTutors { get; set; }
    public virtual DbSet<Notification> Notifications { get; set; }
    public virtual DbSet<ClassReminder> ClassReminders { get; set; }
    public virtual DbSet<TutorPaymentAccount> TutorPaymentAccounts { get; set; }
    public virtual DbSet<PaymentAdminAudit> PaymentAdminAudits { get; set; }

    public virtual DbSet<CourseLeaveSettlement> CourseLeaveSettlements { get; set; }
    public virtual DbSet<ClassCancellationRequest> ClassCancellationRequests { get; set; }

    public virtual DbSet<AccountRestoreRequest> AccountRestoreRequests { get; set; }

    public virtual DbSet<MakeupRoom> MakeupRooms { get; set; }
    public virtual DbSet<ComplaintStatusHistory> ComplaintStatusHistories { get; set; }

    public virtual DbSet<ChatMessage> ChatMessages { get; set; }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder)
    {
        ConfigureAcademics(modelBuilder); // [FRIEND-B7]
        ReplacementModel(modelBuilder); // [MARYAM-M7]
        GroupFeeModel(modelBuilder); // [GROUPFEE]

        // [FRIEND-B8: Chat]
        modelBuilder.Entity<ChatMessage>(entity =>
        {
            entity.HasKey(e => e.MessageId);
            entity.ToTable("Chat_Message");
            entity.Property(e => e.MessageId).HasColumnName("message_id");
            entity.Property(e => e.StudentId).HasColumnName("student_id");
            entity.Property(e => e.TutorId).HasColumnName("tutor_id");
            entity.Property(e => e.SenderUserId).HasColumnName("sender_user_id");
            entity.Property(e => e.ReceiverUserId).HasColumnName("receiver_user_id");
            entity.Property(e => e.RelatedRequestId).HasColumnName("related_request_id");
            entity.Property(e => e.MessageText).HasColumnName("message_text");
            entity.Property(e => e.SentAt).HasColumnName("sent_at");
            entity.Property(e => e.IsRead).HasColumnName("is_read");
            entity.Property(e => e.ReadAt).HasColumnName("read_at");
        });

        // [FRIEND-B6: Make-up room and complaint history]
        modelBuilder.Entity<MakeupRoom>(entity =>
        {
            entity.HasKey(e => e.MakeupRoomId);
            entity.ToTable("Makeup_Room");
            entity.Property(e => e.MakeupRoomId).HasColumnName("makeup_room_id");
            entity.Property(e => e.LtRoomId).HasColumnName("lt_room_id");
            entity.Property(e => e.TutorId).HasColumnName("tutor_id");
            entity.Property(e => e.CourseId).HasColumnName("course_id");
            entity.Property(e => e.StudyGroupId).HasColumnName("study_group_id");
            entity.Property(e => e.StudentId).HasColumnName("student_id");
            entity.Property(e => e.ClassDate).HasColumnName("class_date");
            entity.Property(e => e.StartTime).HasColumnName("start_time");
            entity.Property(e => e.EndTime).HasColumnName("end_time");
        });

        modelBuilder.Entity<ComplaintStatusHistory>(entity =>
        {
            entity.HasKey(e => e.HistoryId);
            entity.ToTable("Complaint_Status_History");
            entity.Property(e => e.HistoryId).HasColumnName("history_id");
            entity.Property(e => e.ComplaintId).HasColumnName("complaint_id");
            entity.Property(e => e.PreviousStatus).HasColumnName("previous_status");
            entity.Property(e => e.NewStatus).HasColumnName("new_status");
            entity.Property(e => e.AdminResponse).HasColumnName("admin_response");
            entity.Property(e => e.ChangedByUserId).HasColumnName("changed_by_user_id");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");
        });

        // [FRIEND-B5: Restore appeals]
        modelBuilder.Entity<AccountRestoreRequest>(entity =>
        {
            entity.HasKey(e => e.RestoreRequestId);
            entity.ToTable("Account_Restore_Request");
            entity.Property(e => e.RestoreRequestId).HasColumnName("restore_request_id");
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.RequestMessage).HasColumnName("request_message");
            entity.Property(e => e.RequestStatus).HasColumnName("request_status");
            entity.Property(e => e.RequestedAt).HasColumnName("requested_at");
            entity.Property(e => e.ReviewedByUserId).HasColumnName("reviewed_by_user_id");
            entity.Property(e => e.ReviewedAt).HasColumnName("reviewed_at");
            entity.Property(e => e.AdminRemarks).HasColumnName("admin_remarks");
        });

        // [FRIEND-B4: Leave course]
        modelBuilder.Entity<CourseLeaveSettlement>(entity =>
        {
            entity.HasKey(e => e.SettlementId);
            entity.ToTable("Course_Leave_Settlement");
            entity.Property(e => e.SettlementId).HasColumnName("settlement_id");
            entity.Property(e => e.RequestGroupId).HasColumnName("request_group_id");
            entity.Property(e => e.FeeId).HasColumnName("fee_id");
            entity.Property(e => e.StudentId).HasColumnName("student_id");
            entity.Property(e => e.TutorId).HasColumnName("tutor_id");
            entity.Property(e => e.CourseId).HasColumnName("course_id");
            entity.Property(e => e.InitiatedByUserId).HasColumnName("initiated_by_user_id");
            entity.Property(e => e.InitiatedByRole).HasColumnName("initiated_by_role");
            entity.Property(e => e.CompletedClassCount).HasColumnName("completed_class_count");
            entity.Property(e => e.CompletedHours).HasColumnName("completed_hours").HasColumnType("decimal(10, 2)");
            entity.Property(e => e.HourlyRate).HasColumnName("hourly_rate").HasColumnType("decimal(10, 2)");
            entity.Property(e => e.PayableAmount).HasColumnName("payable_amount").HasColumnType("decimal(10, 2)");
            entity.Property(e => e.CreatedDate).HasColumnName("created_date").HasColumnType("datetime");
        });

        // [FRIEND-B1: Favourite tutors]
        modelBuilder.Entity<StudentFavouriteTutor>(entity =>
        {
            entity.HasKey(e => e.FavouriteId);
            entity.ToTable("Student_Favourite_Tutor");
            entity.Property(e => e.FavouriteId).HasColumnName("favourite_id");
            entity.Property(e => e.StudentId).HasColumnName("student_id");
            entity.Property(e => e.TutorId).HasColumnName("tutor_id");
            entity.Property(e => e.CreatedDate).HasColumnName("created_date").HasColumnType("datetime");
        });

        // [FRIEND-B2: Notifications and class reminders]
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasKey(e => e.NotificationId);
            entity.ToTable("Notification");
            entity.Property(e => e.NotificationId).HasColumnName("notification_id");
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.NotificationType).HasColumnName("notification_type").HasMaxLength(40).IsUnicode(false);
            entity.Property(e => e.Title).HasColumnName("title").HasMaxLength(160);
            entity.Property(e => e.Message).HasColumnName("message").HasMaxLength(1000);
            entity.Property(e => e.RelatedRequestId).HasColumnName("related_request_id");
            entity.Property(e => e.IsRead).HasColumnName("is_read");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at").HasColumnType("datetime2(0)");
            entity.Property(e => e.ReadAt).HasColumnName("read_at").HasColumnType("datetime2(0)");
            entity.Property(e => e.DedupeKey).HasColumnName("dedupe_key").HasMaxLength(200).IsUnicode(false);
        });

        modelBuilder.Entity<ClassReminder>(entity =>
        {
            entity.HasKey(e => e.ReminderId);
            entity.ToTable("Class_Reminder");
            entity.Property(e => e.ReminderId).HasColumnName("reminder_id");
            entity.Property(e => e.RequestId).HasColumnName("request_id");
            entity.Property(e => e.RecipientRole).HasColumnName("recipient_role").HasMaxLength(20).IsUnicode(false);
            entity.Property(e => e.SentCount).HasColumnName("sent_count");
            entity.Property(e => e.LastSentAt).HasColumnName("last_sent_at").HasColumnType("datetime");
            entity.Property(e => e.IsAccepted).HasColumnName("is_accepted");
            entity.Property(e => e.AcceptedAt).HasColumnName("accepted_at").HasColumnType("datetime");
            entity.Property(e => e.CreatedDate).HasColumnName("created_date").HasColumnType("datetime");
        });

        // [FRIEND-B3: Payments]
        modelBuilder.Entity<Payment>(entity =>
        {
            entity.Property(e => e.PaymentStatus).HasColumnName("payment_status").HasMaxLength(20).IsUnicode(false);
            entity.Property(e => e.SubmittedByUserId).HasColumnName("submitted_by_user_id");
            entity.Property(e => e.TransactionReference).HasColumnName("transaction_reference").HasMaxLength(100).IsUnicode(false);
            entity.Property(e => e.PaymentProofPath).HasColumnName("payment_proof_path").HasMaxLength(300).IsUnicode(false);
            entity.Property(e => e.RejectionReason).HasColumnName("rejection_reason").HasMaxLength(500);
            entity.Property(e => e.ReviewedAt).HasColumnName("reviewed_at").HasColumnType("datetime");
            entity.Property(e => e.ReviewedByTutorId).HasColumnName("reviewed_by_tutor_id");
            entity.Property(e => e.AccountId).HasColumnName("account_id");
            entity.Property(e => e.PaidToBankName).HasColumnName("paid_to_bank_name").HasMaxLength(100).IsUnicode(false);
            entity.Property(e => e.PaidToAccountHolder).HasColumnName("paid_to_account_holder").HasMaxLength(150).IsUnicode(false);
            entity.Property(e => e.PaidToAccountNumber).HasColumnName("paid_to_account_number").HasMaxLength(50).IsUnicode(false);
        });

        modelBuilder.Entity<Course>(entity =>
        {
            entity.Property(e => e.VisitingAdminSetMinHourlyRate).HasColumnName("visiting_min_hourly_rate").HasColumnType("decimal(10, 2)");
            entity.Property(e => e.VisitingAdminSetMaxHourlyRate).HasColumnName("visiting_max_hourly_rate").HasColumnType("decimal(10, 2)");
            entity.Property(e => e.NonVisitingAdminSetMinHourlyRate).HasColumnName("non_visiting_min_hourly_rate").HasColumnType("decimal(10, 2)");
            entity.Property(e => e.NonVisitingAdminSetMaxHourlyRate).HasColumnName("non_visiting_max_hourly_rate").HasColumnType("decimal(10, 2)");
        });

        modelBuilder.Entity<TutorPaymentAccount>(entity =>
        {
            entity.HasKey(e => e.AccountId);
            entity.ToTable("Tutor_Payment_Account");
            entity.Property(e => e.AccountId).HasColumnName("account_id");
            entity.Property(e => e.TutorId).HasColumnName("tutor_id");
            entity.Property(e => e.BankName).HasColumnName("bank_name").HasMaxLength(100).IsUnicode(false);
            entity.Property(e => e.AccountHolderName).HasColumnName("account_holder_name").HasMaxLength(150).IsUnicode(false);
            entity.Property(e => e.AccountNumber).HasColumnName("account_number").HasMaxLength(50).IsUnicode(false);
            entity.Property(e => e.AccountType).HasColumnName("account_type").HasMaxLength(20).IsUnicode(false);
            entity.Property(e => e.IsActive).HasColumnName("is_active");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at").HasColumnType("datetime");
            entity.Property(e => e.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime");
        });

        modelBuilder.Entity<PaymentAdminAudit>(entity =>
        {
            entity.HasKey(e => e.AuditId);
            entity.ToTable("Payment_Admin_Audit");
            entity.Property(e => e.AuditId).HasColumnName("audit_id");
            entity.Property(e => e.PaymentId).HasColumnName("payment_id");
            entity.Property(e => e.AdminUserId).HasColumnName("admin_user_id");
            entity.Property(e => e.Action).HasColumnName("action").HasMaxLength(30).IsUnicode(false);
            entity.Property(e => e.PreviousStatus).HasColumnName("previous_status").HasMaxLength(20).IsUnicode(false);
            entity.Property(e => e.NewStatus).HasColumnName("new_status").HasMaxLength(20).IsUnicode(false);
            entity.Property(e => e.ConfirmationReference).HasColumnName("confirmation_reference").HasMaxLength(100);
            entity.Property(e => e.Note).HasColumnName("note").HasMaxLength(500);
            entity.Property(e => e.CreatedAt).HasColumnName("created_at").HasColumnType("datetime2(0)");
        });
    }
}
