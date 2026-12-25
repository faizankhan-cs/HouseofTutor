using System;
using System.Collections.Generic;

namespace HouseofTutor.Models;

public partial class Request
{
    public int RequestId { get; set; }

    public int? StudentId { get; set; }

    public int? TutorId { get; set; }

    public int? CourseId { get; set; }

    public DateTime? RequestDate { get; set; }

    // Original class date before rescheduling
    public DateOnly? OriginalClassDate { get; set; }

    public string? Status { get; set; }

    public string? Time { get; set; }

    public DateOnly? ClassDate { get; set; }

    public string? Day { get; set; }

    public string? RequestType { get; set; }

    public int? ParentRequestId { get; set; }

    public string? LearningMode { get; set; }

    public int? LearningDuration { get; set; }

    public string? LearningDurationUnit { get; set; }

    public int? RequestGroupId { get; set; }

    public int? TutorSequence { get; set; }

    public DateTime? ResponseDeadline { get; set; }

    public int? StudyGroupId { get; set; }

    public decimal? FeeMultiplier { get; set; } // [MARYAM-M6] 2 = booked beyond the tutor's normal radius

    // [TASK-11: Class attendance] START (DB: Request.topic_covered, Request.is_present)
    // Topic the tutor taught in this class
    public string? TopicCovered { get; set; }

    // Attendance of this student in this class: null = not marked, true = Present, false = Absent
    public bool? IsPresent { get; set; }

    public string? AttendanceStatus { get; set; } // [MARYAM-M3] null, "Late" or "Excused"

    public string? AttendanceRemarks { get; set; } // [MESAM]
    public string? VerificationStatus { get; set; } // null = waiting, "Accepted" or "Rejected"
    public string? RejectionReason { get; set; }
    public DateTime? VerifiedDate { get; set; }

    // [TASK-16: Leave request] null = not asked, "Pending" / "Approved" / "Rejected"
    public string? LeaveStatus { get; set; }
    public string? LeaveReason { get; set; }
    // [TASK-11] END

    public virtual Course? Course { get; set; }

    public virtual RequestGroup? RequestGroup { get; set; }

    public virtual Student? Student { get; set; }

    public virtual StudyGroup? StudyGroup { get; set; }

    public virtual Tutor? Tutor { get; set; }

}
