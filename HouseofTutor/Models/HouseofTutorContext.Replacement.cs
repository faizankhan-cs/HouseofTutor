// [MARYAM-M7]
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Models;

public partial class HouseofTutorContext
{
    public virtual DbSet<TutorReplacementRequest> TutorReplacementRequests { get; set; }
    public virtual DbSet<TutorReplacementTransfer> TutorReplacementTransfers { get; set; }

    private static void ReplacementModel(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<TutorReplacementRequest>(e =>
        {
            e.ToTable("Tutor_Replacement_Request");
            e.HasKey(x => x.ReplacementId);
            e.Property(x => x.ReplacementId).HasColumnName("replacement_id");
            e.Property(x => x.StudentId).HasColumnName("student_id");
            e.Property(x => x.CourseId).HasColumnName("course_id");
            e.Property(x => x.RequestGroupId).HasColumnName("request_group_id");
            e.Property(x => x.CurrentTutorId).HasColumnName("current_tutor_id");
            e.Property(x => x.PreferredTutorId).HasColumnName("preferred_tutor_id");
            e.Property(x => x.AssignedTutorId).HasColumnName("assigned_tutor_id");
            e.Property(x => x.Reason).HasColumnName("reason");
            e.Property(x => x.Description).HasColumnName("description");
            e.Property(x => x.Status).HasColumnName("status");
            e.Property(x => x.AdminRemarks).HasColumnName("admin_remarks");
            e.Property(x => x.TutorRejectReason).HasColumnName("tutor_reject_reason");
            e.Property(x => x.CompletedClasses).HasColumnName("completed_classes");
            e.Property(x => x.TransferredClasses).HasColumnName("transferred_classes");
            e.Property(x => x.SettledFee).HasColumnType("decimal(10, 2)").HasColumnName("settled_fee");
            e.Property(x => x.PreviousRate).HasColumnType("decimal(10, 2)").HasColumnName("previous_rate");
            e.Property(x => x.NewRate).HasColumnType("decimal(10, 2)").HasColumnName("new_rate");
            e.Property(x => x.RequestDate).HasColumnType("datetime").HasColumnName("request_date");
            e.Property(x => x.TransferDate).HasColumnType("datetime").HasColumnName("transfer_date");
        });
        modelBuilder.Entity<TutorReplacementTransfer>(e =>
        {
            e.ToTable("Tutor_Replacement_Transfer");
            e.HasKey(x => x.TransferId);
            e.Property(x => x.TransferId).HasColumnName("transfer_id");
            e.Property(x => x.ReplacementId).HasColumnName("replacement_id");
            e.Property(x => x.RequestId).HasColumnName("request_id");
            e.Property(x => x.FromTutorId).HasColumnName("from_tutor_id");
            e.Property(x => x.ToTutorId).HasColumnName("to_tutor_id");
            e.Property(x => x.TransferredAt).HasColumnType("datetime").HasColumnName("transferred_at");
        });
    }
}
