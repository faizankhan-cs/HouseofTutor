// [GROUPFEE]
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Models;

public partial class HouseofTutorContext
{
    public virtual DbSet<StudyGroupFee> StudyGroupFees { get; set; }

    private static void GroupFeeModel(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<StudyGroupFee>(e =>
        {
            e.ToTable("Study_Group_Fee");
            e.HasKey(x => x.GroupFeeId);
            e.Property(x => x.GroupFeeId).HasColumnName("group_fee_id");
            e.Property(x => x.StudyGroupId).HasColumnName("study_group_id");
            e.Property(x => x.StudentId).HasColumnName("student_id");
            e.Property(x => x.TutorId).HasColumnName("tutor_id");
            e.Property(x => x.CourseId).HasColumnName("course_id");
            e.Property(x => x.Amount).HasColumnType("decimal(10, 2)").HasColumnName("amount");
            e.Property(x => x.Sessions).HasColumnName("sessions");
            e.Property(x => x.CreatedDate).HasColumnType("datetime").HasColumnName("created_date");
        });
        modelBuilder.Entity<StudyGroupAttendance>().Property(x => x.SessionPrice).HasColumnType("decimal(10, 2)").HasColumnName("session_price");
        modelBuilder.Entity<StudyGroupAttendance>().Property(x => x.GroupFeeId).HasColumnName("group_fee_id");
        modelBuilder.Entity<Request>().Property(x => x.SessionPrice).HasColumnType("decimal(10, 2)").HasColumnName("session_price");
        modelBuilder.Entity<Request>().Property(x => x.GroupFeeId).HasColumnName("group_fee_id");
        modelBuilder.Entity<Payment>().Property(x => x.GroupFeeId).HasColumnName("group_fee_id");
    }
}
