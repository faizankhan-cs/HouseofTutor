// [FRIEND-B7]
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Models
{
    public sealed class AssessmentStudent
    {
        public int AssessmentStudentId { get; set; }
        public int AssessmentId { get; set; }
        public int StudentId { get; set; }
        public decimal? ObtainedMarks { get; set; }
        public bool IsAbsent { get; set; }
        public string? Feedback { get; set; }
        public DateTime? SubmittedAt { get; set; }
        public bool IsLate { get; set; }
        public DateTime? ResubmissionUntil { get; set; }
        public DateTime? ReviewedAt { get; set; }
        public DateTime? MarkedAt { get; set; }
        public DateTime? ResultPublishedAt { get; set; }
        public byte[]? RowVersion { get; set; }

        public Assessment Assessment { get; set; } = null!;
        public List<AssessmentSubmissionFile> Files { get; set; } = new();
    }
   
}
