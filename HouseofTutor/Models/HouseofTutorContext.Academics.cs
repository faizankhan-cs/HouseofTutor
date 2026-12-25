// [FRIEND-B7] assessment tables
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Models;

public partial class HouseofTutorContext
{
    public virtual DbSet<Assessment> Assessments { get; set; }
    public virtual DbSet<AssessmentTopic> AssessmentTopics { get; set; }
    public virtual DbSet<AssessmentStudent> AssessmentStudents { get; set; }
    public virtual DbSet<AssessmentSubmissionFile> AssessmentSubmissionFiles { get; set; }
    public virtual DbSet<AssessmentMarkCorrection> AssessmentMarkCorrections { get; set; }
    public virtual DbSet<AcademicSetting> AcademicSettings { get; set; }

    private static void ConfigureAcademics(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Assessment>(e =>
        {
            e.ToTable("Assessment");
            e.HasKey(x => x.AssessmentId);
            e.Property(x => x.AssessmentId).HasColumnName("assessment_id");
            e.Property(x => x.TutorId).HasColumnName("tutor_id");
            e.Property(x => x.CourseId).HasColumnName("course_id");
            e.Property(x => x.StudyGroupId).HasColumnName("study_group_id");
            e.Property(x => x.AssessmentType).HasColumnName("assessment_type").HasMaxLength(20).IsUnicode(false);
            e.Property(x => x.Title).HasColumnName("title").HasMaxLength(150);
            e.Property(x => x.Description).HasColumnName("description").HasMaxLength(1000);
            e.Property(x => x.Instructions).HasColumnName("instructions").HasMaxLength(2000);
            e.Property(x => x.QuestionFileStored).HasColumnName("question_file_stored").HasMaxLength(100);
            e.Property(x => x.QuestionFileName).HasColumnName("question_file_name").HasMaxLength(200);
            e.Property(x => x.TotalMarks).HasColumnName("total_marks").HasPrecision(7, 2);
            e.Property(x => x.PassingMarks).HasColumnName("passing_marks").HasPrecision(7, 2);
            e.Property(x => x.AssessmentDate).HasColumnName("assessment_date");
            e.Property(x => x.SubmissionDeadline).HasColumnName("submission_deadline").HasColumnType("datetime2(0)");
            e.Property(x => x.Status).HasColumnName("status").HasMaxLength(10).IsUnicode(false);
            e.Property(x => x.RetakeOfAssessmentId).HasColumnName("retake_of_assessment_id");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetime2(0)");
            e.Property(x => x.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime2(0)");
            e.Property(x => x.PublishedAt).HasColumnName("published_at").HasColumnType("datetime2(0)");
            e.Property(x => x.ClosedAt).HasColumnName("closed_at").HasColumnType("datetime2(0)");
        });

        modelBuilder.Entity<AssessmentTopic>(e =>
        {
            e.ToTable("Assessment_Topic");
            e.HasKey(x => new { x.AssessmentId, x.TopicId });
            e.Property(x => x.AssessmentId).HasColumnName("assessment_id");
            e.Property(x => x.TopicId).HasColumnName("topic_id");
            e.HasOne(x => x.Assessment).WithMany(x => x.Topics).HasForeignKey(x => x.AssessmentId);
        });

        modelBuilder.Entity<AssessmentStudent>(e =>
        {
            e.ToTable("Assessment_Student");
            e.HasKey(x => x.AssessmentStudentId);
            e.Property(x => x.AssessmentStudentId).HasColumnName("assessment_student_id");
            e.Property(x => x.AssessmentId).HasColumnName("assessment_id");
            e.Property(x => x.StudentId).HasColumnName("student_id");
            e.Property(x => x.ObtainedMarks).HasColumnName("obtained_marks").HasPrecision(7, 2);
            e.Property(x => x.IsAbsent).HasColumnName("is_absent");
            e.Property(x => x.Feedback).HasColumnName("feedback").HasMaxLength(2000);
            e.Property(x => x.SubmittedAt).HasColumnName("submitted_at").HasColumnType("datetime2(0)");
            e.Property(x => x.IsLate).HasColumnName("is_late");
            e.Property(x => x.ResubmissionUntil).HasColumnName("resubmission_until").HasColumnType("datetime2(0)");
            e.Property(x => x.ReviewedAt).HasColumnName("reviewed_at").HasColumnType("datetime2(0)");
            e.Property(x => x.MarkedAt).HasColumnName("marked_at").HasColumnType("datetime2(0)");
            e.Property(x => x.ResultPublishedAt).HasColumnName("result_published_at").HasColumnType("datetime2(0)");
            e.Property(x => x.RowVersion).HasColumnName("row_version").IsRowVersion();
            e.HasIndex(x => new { x.AssessmentId, x.StudentId }).IsUnique();
            e.HasOne(x => x.Assessment).WithMany(x => x.Students).HasForeignKey(x => x.AssessmentId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<AssessmentSubmissionFile>(e =>
        {
            e.ToTable("Assessment_Submission_File");
            e.HasKey(x => x.FileId);
            e.Property(x => x.FileId).HasColumnName("file_id");
            e.Property(x => x.AssessmentStudentId).HasColumnName("assessment_student_id");
            e.Property(x => x.OriginalName).HasColumnName("original_name").HasMaxLength(255);
            e.Property(x => x.StoredName).HasColumnName("stored_name").HasMaxLength(100).IsUnicode(false);
            e.Property(x => x.ContentType).HasColumnName("content_type").HasMaxLength(100).IsUnicode(false);
            e.Property(x => x.SizeBytes).HasColumnName("size_bytes");
            e.Property(x => x.UploadedAt).HasColumnName("uploaded_at").HasColumnType("datetime2(0)");
            e.Property(x => x.IsCurrent).HasColumnName("is_current");
            e.HasOne(x => x.AssessmentStudent).WithMany(x => x.Files).HasForeignKey(x => x.AssessmentStudentId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<AssessmentMarkCorrection>(e =>
        {
            e.ToTable("Assessment_Mark_Correction");
            e.HasKey(x => x.CorrectionId);
            e.Property(x => x.CorrectionId).HasColumnName("correction_id");
            e.Property(x => x.AssessmentStudentId).HasColumnName("assessment_student_id");
            e.Property(x => x.OldMarks).HasColumnName("old_marks").HasPrecision(7, 2);
            e.Property(x => x.OldIsAbsent).HasColumnName("old_is_absent");
            e.Property(x => x.NewMarks).HasColumnName("new_marks").HasPrecision(7, 2);
            e.Property(x => x.NewIsAbsent).HasColumnName("new_is_absent");
            e.Property(x => x.Reason).HasColumnName("reason").HasMaxLength(500);
            e.Property(x => x.CorrectedByTutorId).HasColumnName("corrected_by_tutor_id");
            e.Property(x => x.CorrectedAt).HasColumnName("corrected_at").HasColumnType("datetime2(0)");
        });

        modelBuilder.Entity<AcademicSetting>(e =>
        {
            e.ToTable("Academic_Setting");
            e.HasKey(x => x.SettingId);
            e.Property(x => x.SettingId).HasColumnName("setting_id").ValueGeneratedNever();
            e.Property(x => x.WeakThreshold).HasColumnName("weak_threshold").HasPrecision(5, 2);
            e.Property(x => x.StrongThreshold).HasColumnName("strong_threshold").HasPrecision(5, 2);
            e.Property(x => x.TrendMargin).HasColumnName("trend_margin").HasPrecision(5, 2);
            e.Property(x => x.DeadlineReminderHours).HasColumnName("deadline_reminder_hours");
            e.Property(x => x.RetakePolicy).HasColumnName("retake_policy").HasMaxLength(10).IsUnicode(false);
            e.Property(x => x.UpdatedByUserId).HasColumnName("updated_by_user_id");
            e.Property(x => x.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime2(0)");
        });
    }
}
