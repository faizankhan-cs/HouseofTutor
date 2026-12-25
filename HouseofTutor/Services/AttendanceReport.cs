using HouseofTutor.Models;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Services
{
    // [TASK-12: Attendance view] START
    // Builds the attendance report shown to Student / Parent / Tutor.
    // Sources (written by Task 11): Request.topic_covered + Request.is_present  (single classes)
    //                               Study_Group_Attendance                      (group classes)
    // attendance % = Present / (Present + Absent) over the classes where attendance was marked.
    public static class AttendanceReport
    {
        public static async Task<object> BuildAsync(HouseofTutorContext db, int studentId, int? tutorId = null)
        {
            // (a) single classes that were held and marked
            var classRows = await (
                from r in db.Requests.AsNoTracking()
                join c in db.Courses on r.CourseId equals c.CourseId
                join t in db.Tutors on r.TutorId equals t.TutorId
                join u in db.Users on t.UserId equals u.UserId
                where r.StudentId == studentId
                      && r.Status == "Complete"
                      && r.IsPresent != null
                      && (tutorId == null || r.TutorId == tutorId)
                select new
                {
                    Date = r.ClassDate,
                    Time = r.Time,
                    CourseId = c.CourseId,
                    CourseTitle = c.CourseTitle,
                    TutorName = u.FullName,
                    Topic = r.TopicCovered,
                    IsPresent = r.IsPresent!.Value,
                    LeaveStatus = r.LeaveStatus, // [TASK-16]
                    Mark = r.AttendanceStatus, // [MARYAM-M3]
                    Id = r.RequestId, // [MESAM]
                    Remarks = r.AttendanceRemarks,
                    Verification = r.VerificationStatus,
                    Reason = r.RejectionReason,
                    Kind = r.RequestType == "MakeUp" ? "Make-up" : "Class" // [TASK-13]
                }
            ).ToListAsync();

            // (b) group classes marked by the tutor
            var groupRows = await (
                from a in db.StudyGroupAttendances.AsNoTracking()
                join g in db.StudyGroups on a.StudyGroupId equals g.StudyGroupId
                join c in db.Courses on g.CourseId equals c.CourseId
                join t in db.Tutors on g.TutorId equals t.TutorId
                join u in db.Users on t.UserId equals u.UserId
                where a.StudentId == studentId
                      && (tutorId == null || g.TutorId == tutorId)
                select new
                {
                    Date = (DateOnly?)a.ClassDate,
                    Time = (string?)a.ClassTime,
                    CourseId = c.CourseId,
                    CourseTitle = c.CourseTitle,
                    TutorName = u.FullName,
                    Topic = (string?)a.Topic,
                    IsPresent = a.IsPresent,
                    LeaveStatus = (string?)null,
                    Mark = a.AttendanceStatus, // [MARYAM-M3]
                    Id = a.AttendanceId, // [MESAM]
                    Remarks = a.AttendanceRemarks,
                    Verification = a.VerificationStatus,
                    Reason = a.RejectionReason,
                    Kind = "Group"
                }
            ).ToListAsync();

            var records = classRows.Concat(groupRows)
                .OrderByDescending(x => x.Date)
                .ThenBy(x => x.Time)
                .ToList();

            // [TASK-16] an approved leave that was marked Absent is shown as "Leave" and not counted
            static bool IsLeave(string? status, bool isPresent) => status == "Approved" && !isPresent;
            // [MARYAM-M3] Excused classes are not counted either
            var counted = records.Where(x => !IsLeave(x.LeaveStatus, x.IsPresent) && x.Mark != "Excused").ToList();

            int present = counted.Count(x => x.IsPresent);
            int total = counted.Count;

            var courses = records
                .GroupBy(x => new { x.CourseId, x.CourseTitle })
                .Select(g => new
                {
                    courseId = g.Key.CourseId,
                    courseTitle = g.Key.CourseTitle,
                    present = g.Count(x => x.IsPresent),
                    absent = g.Count(x => !x.IsPresent && !IsLeave(x.LeaveStatus, x.IsPresent) && x.Mark != "Excused"),
                    leave = g.Count(x => IsLeave(x.LeaveStatus, x.IsPresent) && x.Mark != "Excused"),
                    excused = g.Count(x => x.Mark == "Excused"),
                    total = g.Count(x => !IsLeave(x.LeaveStatus, x.IsPresent) && x.Mark != "Excused")
                })
                .OrderBy(x => x.courseTitle)
                .ToList();

            var byCourse = new List<object>();
            foreach (var c in courses)
            {
                // [TASK-14: Course progress] topics attended out of the course's topics
                int topicsTotal = await db.CourseTopics.CountAsync(t => t.CourseId == c.courseId && t.IsActive);
                int topicsDone = topicsTotal - (await LeftTopics.ForStudentAsync(db, studentId, c.courseId)).Count;
                int percent = Percent(c.present, c.total);

                byCourse.Add(new
                {
                    c.courseId,
                    c.courseTitle,
                    c.present,
                    c.absent,
                    c.leave,
                    c.excused,
                    c.total,
                    percent,
                    // [TASK-15: Low attendance] at least 3 marked classes, so one missed class is not enough
                    lowAttendance = c.total >= MinClassesForWarning && percent < MinPercent,
                    topicsDone,
                    topicsTotal
                });
            }

            return new
            {
                success = true,
                overall = new { present, absent = total - present, total, percent = Percent(present, total) },
                byCourse,
                records = records.Select(x => new
                {
                    date = x.Date?.ToString("yyyy-MM-dd"),
                    time = x.Time,
                    courseId = x.CourseId,
                    courseTitle = x.CourseTitle,
                    tutorName = x.TutorName,
                    topic = x.Topic,
                    isPresent = x.IsPresent,
                    isLeave = IsLeave(x.LeaveStatus, x.IsPresent),
                    status = x.Mark, // [MARYAM-M3]
                    attendanceId = x.Id, // [MESAM]
                    remarks = x.Remarks,
                    verification = x.Verification ?? "Pending",
                    rejectionReason = x.Reason,
                    kind = x.Kind
                })
            };
        }

        private const int MinPercent = 75;          // [TASK-15]
        private const int MinClassesForWarning = 3; // [TASK-15]

        // whole-number percentage (e.g. 13 of 20 -> 65); 0 when nothing is marked
        private static int Percent(int present, int total) =>
            total == 0 ? 0 : (int)Math.Round(present * 100.0 / total, MidpointRounding.AwayFromZero);
    }
    // [TASK-12] END
}