using HouseofTutor.Models;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Services
{
    // [TASK-17: Test marks] the marks list shown to Student / Parent / Tutor
    public static class TestMarks
    {
        public static async Task<object> BuildAsync(HouseofTutorContext db, int studentId, int? tutorId = null)
        {
            var rows = await (
                from m in db.TestMarks.AsNoTracking()
                join c in db.Courses on m.CourseId equals c.CourseId
                join t in db.Tutors on m.TutorId equals t.TutorId
                join u in db.Users on t.UserId equals u.UserId
                where m.StudentId == studentId && (tutorId == null || m.TutorId == tutorId)
                orderby m.TestDate descending, m.TestMarkId descending
                select new { m.TestMarkId, c.CourseTitle, m.Title, m.Topic, m.Obtained, m.Total, m.TestDate, TutorName = u.FullName }
            ).ToListAsync();

            var total = rows.Sum(x => x.Total);
            return new
            {
                success = true,
                average = total == 0 ? 0 : (int)Math.Round(rows.Sum(x => x.Obtained) * 100 / total, MidpointRounding.AwayFromZero),
                marks = rows.Select(x => new
                {
                    testMarkId = x.TestMarkId,
                    courseTitle = x.CourseTitle,
                    title = x.Title,
                    topic = x.Topic,
                    obtained = x.Obtained,
                    total = x.Total,
                    date = x.TestDate.ToString("yyyy-MM-dd"),
                    tutorName = x.TutorName
                })
            };
        }
    }
}
