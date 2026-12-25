// [FRIEND-B7] lookups the friend's code expects, on this database's tables
using System.Security.Claims;
using HouseofTutor.Models;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Services;

public static class AcademicHelpers
{
    public static int? UserId(this ClaimsPrincipal user) =>
        int.TryParse(user.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var id) ? id : null;

    public static async Task<Dictionary<int, string>> StudentNames(this HouseofTutorContext db, IEnumerable<int> studentIds)
    {
        var ids = studentIds.Distinct().ToList();
        return await (from s in db.Students
                      join u in db.Users on s.UserId equals u.UserId
                      where ids.Contains(s.StudentId)
                      select new { s.StudentId, u.FullName })
            .ToDictionaryAsync(x => x.StudentId, x => x.FullName ?? "Student");
    }

    public static async Task<Dictionary<int, string>> TopicNames(this HouseofTutorContext db, IEnumerable<int> topicIds)
    {
        var ids = topicIds.Distinct().ToList();
        return await db.CourseTopics.Where(t => ids.Contains(t.TopicId)).ToDictionaryAsync(t => t.TopicId, t => t.Title);
    }

    // children of a parent: the same CNIC link the parent screens use
    public static async Task<List<int>> ChildIds(this HouseofTutorContext db, int parentUserId)
    {
        var cnic = await db.Users.Where(u => u.UserId == parentUserId && u.Role == "Parent").Select(u => u.Cnic).FirstOrDefaultAsync();
        if (string.IsNullOrWhiteSpace(cnic)) return new List<int>();
        return await db.Students.Where(s => s.FatherCnic == cnic).Select(s => s.StudentId).ToListAsync();
    }

    public static async Task<List<int>> ParentUserIds(this HouseofTutorContext db, int studentId)
    {
        var cnic = await db.Students.Where(s => s.StudentId == studentId).Select(s => s.FatherCnic).FirstOrDefaultAsync();
        if (string.IsNullOrWhiteSpace(cnic)) return new List<int>();
        return await db.Users.Where(u => u.Role == "Parent" && u.Cnic == cnic).Select(u => u.UserId).ToListAsync();
    }

    // of the given topics, those the student attended (topics are saved as comma separated titles)
    public static async Task<HashSet<int>> AttendedTopicIds(this HouseofTutorContext db, int studentId, ICollection<int> topicIds)
    {
        var topics = await db.CourseTopics.AsNoTracking().Where(t => topicIds.Contains(t.TopicId)).ToListAsync();
        var result = new HashSet<int>();
        foreach (var course in topics.GroupBy(t => t.CourseId))
        {
            var left = (await LeftTopics.ForStudentAsync(db, studentId, course.Key)).Select(x => x.Topic).ToHashSet();
            result.UnionWith(course.Where(t => !left.Contains(t.Title)).Select(t => t.TopicId));
        }
        return result;
    }

    // of the given topics, those this tutor has already taught
    public static async Task<HashSet<int>> TaughtTopicIds(this HouseofTutorContext db, int tutorId, ICollection<int> topicIds)
    {
        var topics = await db.CourseTopics.AsNoTracking().Where(t => topicIds.Contains(t.TopicId)).ToListAsync();
        var single = await db.Requests.Where(r => r.TutorId == tutorId && r.Status == "Complete" && r.TopicCovered != null)
            .Select(r => new { r.CourseId, Topic = r.TopicCovered! }).ToListAsync();
        var group = await (from a in db.StudyGroupAttendances
                           join g in db.StudyGroups on a.StudyGroupId equals g.StudyGroupId
                           where g.TutorId == tutorId
                           select new { CourseId = (int?)g.CourseId, a.Topic }).Distinct().ToListAsync();
        var taught = single.Concat(group).ToList();
        return topics.Where(t => taught.Any(x => x.CourseId == t.CourseId &&
                (", " + x.Topic + ", ").Contains(", " + t.Title + ", ", StringComparison.OrdinalIgnoreCase)))
            .Select(t => t.TopicId).ToHashSet();
    }
}
