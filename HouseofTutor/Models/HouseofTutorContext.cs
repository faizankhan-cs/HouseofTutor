using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Models;

public partial class HouseofTutorContext : DbContext
{
    public HouseofTutorContext()
    {
    }

    public HouseofTutorContext(DbContextOptions<HouseofTutorContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Course> Courses { get; set; }

    public virtual DbSet<Feedback> Feedbacks { get; set; }

    public virtual DbSet<Payment> Payments { get; set; }

    public virtual DbSet<Request> Requests { get; set; }

    public virtual DbSet<Schedule> Schedules { get; set; }

    public virtual DbSet<Student> Students { get; set; }

    public virtual DbSet<StudentCourse> StudentCourses { get; set; }

    public virtual DbSet<StudentCourseFee> StudentCourseFees { get; set; }

    public virtual DbSet<StudentSchedule> StudentSchedules { get; set; }

    public virtual DbSet<Tutor> Tutors { get; set; }

    public virtual DbSet<TutorCourse> TutorCourses { get; set; }

    public virtual DbSet<TutorCourseRate> TutorCourseRates { get; set; }

    public virtual DbSet<User> Users { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
#warning To protect potentially sensitive information in your connection string, you should move it out of source code. You can avoid scaffolding the connection string by using the Name= syntax to read it from configuration - see https://go.microsoft.com/fwlink/?linkid=2131148. For more guidance on storing connection strings, see https://go.microsoft.com/fwlink/?LinkId=723263.
        => optionsBuilder.UseSqlServer("server=FAIZANTHINKBOOK\\SQLEXPRESS03;database=HouseofTutor;trusted_connection=true;Encrypt=False;");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Course>(entity =>
        {
            entity.HasKey(e => e.CourseId).HasName("PK__Course__8F1EF7AEA6F5DC34");

            entity.ToTable("Course");

            entity.Property(e => e.CourseId).HasColumnName("course_id");
            entity.Property(e => e.AdminSetMaxHourlyRate)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("admin_set_max_hourly_rate");
            entity.Property(e => e.AdminSetMinHourlyRate)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("admin_set_min_hourly_rate");
            entity.Property(e => e.CourseTitle)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("course_title");
        });

        modelBuilder.Entity<Feedback>(entity =>
        {
            entity.HasKey(e => e.FeedbackId).HasName("PK__Feedback__7A6B2B8C2F13BE80");

            entity.ToTable("Feedback");

            entity.Property(e => e.FeedbackId).HasColumnName("feedback_id");
            entity.Property(e => e.Comment)
                .HasMaxLength(255)
                .IsUnicode(false)
                .HasColumnName("comment");
            entity.Property(e => e.CourseId).HasColumnName("course_id");
            entity.Property(e => e.FeedbackBy)
                .HasMaxLength(20)
                .HasColumnName("feedback_by");
            entity.Property(e => e.FeedbackDate)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("feedback_date");
            entity.Property(e => e.Rating).HasColumnName("rating");
            entity.Property(e => e.StudentId).HasColumnName("student_id");
            entity.Property(e => e.TutorId).HasColumnName("tutor_id");

            entity.HasOne(d => d.Course).WithMany(p => p.Feedbacks)
                .HasForeignKey(d => d.CourseId)
                .HasConstraintName("FK__Feedback__course__6C190EBB");

            entity.HasOne(d => d.Student).WithMany(p => p.Feedbacks)
                .HasForeignKey(d => d.StudentId)
                .HasConstraintName("FK__Feedback__studen__6A30C649");

            entity.HasOne(d => d.Tutor).WithMany(p => p.Feedbacks)
                .HasForeignKey(d => d.TutorId)
                .HasConstraintName("FK__Feedback__tutor___6B24EA82");
        });

        modelBuilder.Entity<Payment>(entity =>
        {
            entity.HasKey(e => e.PaymentId).HasName("PK__Payment__ED1FC9EA3301AC52");

            entity.ToTable("Payment");

            entity.Property(e => e.PaymentId).HasColumnName("payment_id");
            entity.Property(e => e.Amount)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("amount");
            entity.Property(e => e.FeeId).HasColumnName("fee_id");
            entity.Property(e => e.ParentStatus)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("parent_status");
            entity.Property(e => e.PaymentDate)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("payment_date");
            entity.Property(e => e.PaymentType)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("payment_type");
            entity.Property(e => e.Remarks)
                .HasMaxLength(200)
                .IsUnicode(false)
                .HasColumnName("remarks");
            entity.Property(e => e.TutorStatus)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("tutor_status");

            entity.HasOne(d => d.Fee).WithMany(p => p.Payments)
                .HasForeignKey(d => d.FeeId)
                .HasConstraintName("FK__Payment__fee_id__7A672E12");
        });

        modelBuilder.Entity<Request>(entity =>
        {
            entity.HasKey(e => e.RequestId).HasName("PK__Request__18D3B90F5EFBCF7B");

            entity.ToTable("Request");

            entity.Property(e => e.RequestId).HasColumnName("request_id");
            entity.Property(e => e.ClassDate).HasColumnName("class_date");
            entity.Property(e => e.CourseId).HasColumnName("course_id");
            entity.Property(e => e.Day)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("day");
            entity.Property(e => e.LearningDuration).HasColumnName("learning_duration");
            entity.Property(e => e.LearningDurationUnit)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("learning_duration_unit");
            entity.Property(e => e.LearningMode)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("learning_mode");
            entity.Property(e => e.ParentRequestId).HasColumnName("parent_request_id");
            entity.Property(e => e.RequestDate)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("request_date");
            entity.Property(e => e.RequestType)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("request_type");
            entity.Property(e => e.Status)
                .HasMaxLength(50)
                .IsUnicode(false);
            entity.Property(e => e.StudentId).HasColumnName("student_id");
            entity.Property(e => e.Time)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.TutorId).HasColumnName("tutor_id");

            entity.HasOne(d => d.Course).WithMany(p => p.Requests)
                .HasForeignKey(d => d.CourseId)
                .HasConstraintName("FK__Request__course___656C112C");

            entity.HasOne(d => d.Student).WithMany(p => p.Requests)
                .HasForeignKey(d => d.StudentId)
                .HasConstraintName("FK__Request__student__6383C8BA");

            entity.HasOne(d => d.Tutor).WithMany(p => p.Requests)
                .HasForeignKey(d => d.TutorId)
                .HasConstraintName("FK__Request__tutor_i__6477ECF3");
        });

        modelBuilder.Entity<Schedule>(entity =>
        {
            entity.HasKey(e => e.ScheduleId).HasName("PK__Schedule__C46A8A6F51BD45EC");

            entity.ToTable("Schedule");

            entity.Property(e => e.ScheduleId).HasColumnName("schedule_id");
            entity.Property(e => e.Day)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("day");
            entity.Property(e => e.EndDate).HasColumnName("end_date");
            entity.Property(e => e.StartDate).HasColumnName("start_date");
            entity.Property(e => e.Time)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("time");
            entity.Property(e => e.TutorId).HasColumnName("tutor_id");
            entity.Property(e => e.Type)
                .HasMaxLength(50)
                .IsUnicode(false);

            entity.HasOne(d => d.Tutor).WithMany(p => p.Schedules)
                .HasForeignKey(d => d.TutorId)
                .HasConstraintName("FK__Schedule__tutor___5535A963");
        });

        modelBuilder.Entity<Student>(entity =>
        {
            entity.HasKey(e => e.StudentId).HasName("PK__Student__2A33069A44906F86");

            entity.ToTable("Student");

            entity.Property(e => e.StudentId).HasColumnName("student_id");
            entity.Property(e => e.FatherCnic)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("Father_Cnic");
            entity.Property(e => e.Location)
                .IsUnicode(false)
                .HasColumnName("location");
            entity.Property(e => e.Status)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("status");
            entity.Property(e => e.UserId).HasColumnName("user_id");

            entity.HasOne(d => d.User).WithMany(p => p.Students)
                .HasForeignKey(d => d.UserId)
                .HasConstraintName("FK__Student__user_id__5070F446");
        });

        modelBuilder.Entity<StudentCourse>(entity =>
        {
            entity.HasKey(e => new { e.StudentId, e.CourseId }).HasName("PK__Student___D2C2E9E0D9B1A485");

            entity.ToTable("Student_Course");

            entity.Property(e => e.StudentId).HasColumnName("student_id");
            entity.Property(e => e.CourseId).HasColumnName("course_id");
            entity.Property(e => e.Grade)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasColumnName("grade");

            entity.HasOne(d => d.Course).WithMany(p => p.StudentCourses)
                .HasForeignKey(d => d.CourseId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Student_C__cours__5FB337D6");
        });

        modelBuilder.Entity<StudentCourseFee>(entity =>
        {
            entity.HasKey(e => e.FeeId).HasName("PK__Student___A19C8AFBFB895366");

            entity.ToTable("Student_Course_Fee");

            entity.HasIndex(e => new { e.StudentId, e.TutorId, e.CourseId }, "UQ__Student___80B1FDBCAEC058B5").IsUnique();

            entity.Property(e => e.FeeId).HasColumnName("fee_id");
            entity.Property(e => e.CourseId).HasColumnName("course_id");
            entity.Property(e => e.CreatedDate)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("created_date");
            entity.Property(e => e.StudentId).HasColumnName("student_id");
            entity.Property(e => e.TotalFee)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("total_fee");
            entity.Property(e => e.TutorId).HasColumnName("tutor_id");

            entity.HasOne(d => d.Course).WithMany(p => p.StudentCourseFees)
                .HasForeignKey(d => d.CourseId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Student_C__cours__76969D2E");

            entity.HasOne(d => d.Student).WithMany(p => p.StudentCourseFees)
                .HasForeignKey(d => d.StudentId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Student_C__stude__74AE54BC");

            entity.HasOne(d => d.Tutor).WithMany(p => p.StudentCourseFees)
                .HasForeignKey(d => d.TutorId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Student_C__tutor__75A278F5");
        });

        modelBuilder.Entity<StudentSchedule>(entity =>
        {
            entity.HasKey(e => e.ScheduleId).HasName("PK__Student___C46A8A6F0C130EAF");

            entity.ToTable("Student_Schedule");

            entity.Property(e => e.ScheduleId).HasColumnName("schedule_id");
            entity.Property(e => e.Day)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("day");
            entity.Property(e => e.EndDate).HasColumnName("end_date");
            entity.Property(e => e.StartDate).HasColumnName("start_date");
            entity.Property(e => e.StudentId).HasColumnName("student_id");
            entity.Property(e => e.Time)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("time");
            entity.Property(e => e.Type)
                .HasMaxLength(50)
                .IsUnicode(false);

            entity.HasOne(d => d.Student).WithMany(p => p.StudentSchedules)
                .HasForeignKey(d => d.StudentId)
                .HasConstraintName("FK__Student_S__stude__5812160E");
        });

        modelBuilder.Entity<Tutor>(entity =>
        {
            entity.HasKey(e => e.TutorId).HasName("PK__Tutor__50DE5D0169515F70");

            entity.ToTable("Tutor");

            entity.Property(e => e.TutorId).HasColumnName("tutor_id");
            entity.Property(e => e.Experience).HasColumnName("experience");
            entity.Property(e => e.Location)
                .IsUnicode(false)
                .HasColumnName("location");
            entity.Property(e => e.Qualification)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("qualification");
            entity.Property(e => e.Radius).HasColumnName("radius");
            entity.Property(e => e.Status)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("status");
            entity.Property(e => e.UserId).HasColumnName("user_id");

            entity.HasOne(d => d.User).WithMany(p => p.Tutors)
                .HasForeignKey(d => d.UserId)
                .HasConstraintName("FK__Tutor__user_id__4D94879B");
        });

        modelBuilder.Entity<TutorCourse>(entity =>
        {
            entity.HasKey(e => new { e.TutorId, e.CourseId }).HasName("PK__Tutor_Co__A82FB27B2BF7BEA0");

            entity.ToTable("Tutor_Course");

            entity.Property(e => e.TutorId).HasColumnName("tutor_id");
            entity.Property(e => e.CourseId).HasColumnName("course_id");
            entity.Property(e => e.CompletedDate)
                .HasColumnType("datetime")
                .HasColumnName("completed_date");
            entity.Property(e => e.Grade)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasColumnName("grade");
            entity.Property(e => e.IsCompleted).HasColumnName("is_completed");

            entity.HasOne(d => d.Course).WithMany(p => p.TutorCourses)
                .HasForeignKey(d => d.CourseId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Tutor_Cou__cours__5CD6CB2B");

            entity.HasOne(d => d.Tutor).WithMany(p => p.TutorCourses)
                .HasForeignKey(d => d.TutorId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Tutor_Cou__tutor__5BE2A6F2");
        });

        modelBuilder.Entity<TutorCourseRate>(entity =>
        {
            entity.HasKey(e => e.RateId).HasName("PK__Tutor_Co__75920B42893E598B");

            entity.ToTable("Tutor_Course_Rate");

            entity.Property(e => e.RateId).HasColumnName("rate_id");
            entity.Property(e => e.AdminSetMaxHourlyRate)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("admin_set_max_hourly_rate");
            entity.Property(e => e.AdminSetMinHourlyRate)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("admin_set_min_hourly_rate");
            entity.Property(e => e.CourseId).HasColumnName("course_id");
            entity.Property(e => e.HourlyRate)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("hourly_rate");
            entity.Property(e => e.TutorId).HasColumnName("tutor_id");

            entity.HasOne(d => d.Course).WithMany(p => p.TutorCourseRates)
                .HasForeignKey(d => d.CourseId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Tutor_Cou__cours__6FE99F9F");

            entity.HasOne(d => d.Tutor).WithMany(p => p.TutorCourseRates)
                .HasForeignKey(d => d.TutorId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Tutor_Cou__tutor__6EF57B66");
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.UserId).HasName("PK__Users__B9BE370FE561DF6D");

            entity.HasIndex(e => e.Email, "UQ__Users__AB6E6164FFCBEB01").IsUnique();

            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.Cnic)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("cnic");
            entity.Property(e => e.Email)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("email");
            entity.Property(e => e.FullName)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("full_name");
            entity.Property(e => e.Password)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("password");
            entity.Property(e => e.Phone)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("phone");
            entity.Property(e => e.Role)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("role");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
