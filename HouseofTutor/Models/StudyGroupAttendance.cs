using System;
using System.Collections.Generic;

namespace HouseofTutor.Models;

// [TASK-11: Group attendance] START (DB table Study_Group_Attendance)
// Attendance of a study group for one class date: topic + present/absent per member.
public partial class StudyGroupAttendance
{
    public int AttendanceId { get; set; }

    public int StudyGroupId { get; set; }

    public DateOnly ClassDate { get; set; }

    public string ClassTime { get; set; } = null!;

    public string Topic { get; set; } = null!;

    public int StudentId { get; set; }

    public bool IsPresent { get; set; }

    public string? AttendanceStatus { get; set; } // [MARYAM-M3] null, "Late" or "Excused"

    public DateTime MarkedDate { get; set; }

    public string? AttendanceRemarks { get; set; } // [MESAM]
    public string? VerificationStatus { get; set; } // null = waiting, "Accepted" or "Rejected"
    public string? RejectionReason { get; set; }
    public DateTime? VerifiedDate { get; set; }
}
// [TASK-11] END