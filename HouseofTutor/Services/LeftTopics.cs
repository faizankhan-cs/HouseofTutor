using HouseofTutor.Models;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Services
{
    // [TASK-13: Make-up class] START
    // A "left topic" is an admin topic of the course (Course_Topic) that the student has never been
    // marked Present for. Sources are the two attendance stores of Task 11:
    //   Request.topic_covered + Request.is_present (single and make-up classes)
    //   Study_Group_Attendance                     (group classes)
    public static class LeftTopics
    {
        public const string Missed = "Missed (absent)";
        public const string NotTaught = "Not taught yet";

        public record Item(string Topic, string Reason);

        public static async Task<List<Item>> ForStudentAsync(HouseofTutorContext db, int studentId, int courseId)
        {
            var topics = await db.CourseTopics.AsNoTracking()
                .Where(t => t.CourseId == courseId && t.IsActive)
                .OrderBy(t => t.SortOrder).ThenBy(t => t.TopicId)
                .Select(t => t.Title)
                .ToListAsync();
            if (topics.Count == 0) return new List<Item>();

            var single = await db.Requests.AsNoTracking()
                .Where(r => r.StudentId == studentId && r.CourseId == courseId
                            && r.Status == "Complete" && r.IsPresent != null)
                .Select(r => new { Topic = r.TopicCovered, IsPresent = r.IsPresent!.Value })
                .ToListAsync();

            var group = await (
                from a in db.StudyGroupAttendances.AsNoTracking()
                join g in db.StudyGroups on a.StudyGroupId equals g.StudyGroupId
                where a.StudentId == studentId && g.CourseId == courseId
                select new { Topic = (string?)a.Topic, a.IsPresent }
            ).ToListAsync();

            var records = single.Select(x => (x.Topic, x.IsPresent))
                .Concat(group.Select(x => (x.Topic, x.IsPresent)))
                .ToList();

            var left = new List<Item>();
            foreach (var title in topics)
            {
                var taught = records.Where(r => Contains(r.Topic, title)).ToList();
                if (taught.Any(r => r.IsPresent)) continue;
                left.Add(new Item(title, taught.Count > 0 ? Missed : NotTaught));
            }
            return left;
        }

        // saved text is "A, B"; match a whole entry, not a part of a longer title
        private static bool Contains(string? saved, string title) =>
            (", " + (saved ?? "") + ", ").Contains(", " + title + ", ", StringComparison.OrdinalIgnoreCase);
    }
    // [TASK-13] END
}
