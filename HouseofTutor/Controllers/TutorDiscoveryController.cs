using HouseofTutor.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace HouseofTutorAPI.Controllers
{
    // [FRIEND-B1] Favourite, top, compare and profile views of tutors (students only).
    [ApiController]
    [Authorize(Roles = "Student")]
    public class TutorDiscoveryController : ControllerBase
    {
        private readonly HouseofTutorContext db;

        public TutorDiscoveryController(HouseofTutorContext context) => db = context;

        private Task<Student?> CurrentStudent()
        {
            int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out int userId);
            return db.Students.FirstOrDefaultAsync(s => s.UserId == userId);
        }

        // Approved tutors with their subjects, ratings and fees.
        // courseId limits the rating, fee and teaching details to that course.
        private async Task<List<TutorCard>> Cards(List<int> tutorIds, int? courseId = null)
        {
            var tutors = await db.Tutors.AsNoTracking()
                .Where(t => tutorIds.Contains(t.TutorId) && t.Status == "Approved")
                .Select(t => new
                {
                    t.TutorId, t.User.FullName, t.Qualification, t.Experience,
                    t.TeachingMode, t.Location, t.Latitude, t.Longitude
                })
                .ToListAsync();

            var courses = await (
                from tc in db.TutorCourses.AsNoTracking()
                join c in db.Courses.AsNoTracking() on tc.CourseId equals c.CourseId
                where tutorIds.Contains(tc.TutorId) && tc.GradeVerificationStatus != "Rejected"
                select new
                {
                    tc.TutorId, tc.CourseId, c.CourseTitle, tc.Grade, tc.Institute,
                    tc.LabCompleted, tc.GradeVerificationStatus
                }).ToListAsync();

            var rates = await db.TutorCourseRates.AsNoTracking()
                .Where(r => tutorIds.Contains(r.TutorId))
                .ToListAsync();

            var reviews = await db.Feedbacks.AsNoTracking()
                .Where(f => f.FeedbackBy == "Student" && f.Rating != null && f.TutorId != null
                    && tutorIds.Contains(f.TutorId.Value)
                    && (courseId == null || f.CourseId == courseId))
                .Select(f => new { TutorId = f.TutorId!.Value, Rating = f.Rating!.Value })
                .ToListAsync();

            var languages = await (
                from tl in db.TutorCourseProgrammingLanguages.AsNoTracking()
                join l in db.ProgrammingLanguages.AsNoTracking() on tl.LanguageId equals l.LanguageId
                where tutorIds.Contains(tl.TutorId) && (courseId == null || tl.CourseId == courseId)
                select new { tl.TutorId, l.LanguageName }).ToListAsync();

            return tutors.Select(t =>
            {
                var own = courses.Where(c => c.TutorId == t.TutorId).ToList();
                var selected = courseId == null ? null : own.FirstOrDefault(c => c.CourseId == courseId);
                var ratings = reviews.Where(r => r.TutorId == t.TutorId).ToList();

                return new TutorCard
                {
                    tutorId = t.TutorId,
                    tutorName = t.FullName,
                    qualification = t.Qualification,
                    experience = t.Experience,
                    teachingMode = t.TeachingMode,
                    location = t.Location,
                    latitude = t.Latitude,
                    longitude = t.Longitude,
                    averageRating = ratings.Count == 0 ? 0 : Math.Round(ratings.Average(r => (double)r.Rating), 1),
                    totalReviews = ratings.Count,
                    subjects = own.Select(c => c.CourseTitle).OrderBy(x => x).ToList(),
                    languages = languages.Where(l => l.TutorId == t.TutorId)
                        .Select(l => l.LanguageName).Distinct().ToList(),
                    grade = selected?.Grade,
                    institute = selected?.Institute,
                    labCompleted = selected?.LabCompleted,
                    verificationStatus = selected?.GradeVerificationStatus,
                    hourlyRate = courseId == null ? null : rates
                        .Where(r => r.TutorId == t.TutorId && r.CourseId == courseId)
                        .Select(r => (decimal?)r.HourlyRate).FirstOrDefault()
                };
            }).ToList();
        }

        [HttpGet("api/FavouriteTutor/my-favourites")]
        public async Task<IActionResult> MyFavourites()
        {
            var student = await CurrentStudent();
            if (student == null) return NotFound(new { message = "Student not found." });

            var ids = await db.StudentFavouriteTutors.AsNoTracking()
                .Where(f => f.StudentId == student.StudentId)
                .OrderByDescending(f => f.CreatedDate)
                .Select(f => f.TutorId)
                .ToListAsync();

            var cards = await Cards(ids);
            return Ok(new { tutors = cards.OrderBy(c => ids.IndexOf(c.tutorId)) });
        }

        [HttpGet("api/FavouriteTutor/favourite-ids")]
        public async Task<IActionResult> FavouriteIds()
        {
            var student = await CurrentStudent();
            if (student == null) return NotFound(new { message = "Student not found." });

            var ids = await db.StudentFavouriteTutors.AsNoTracking()
                .Where(f => f.StudentId == student.StudentId)
                .Select(f => f.TutorId)
                .ToListAsync();
            return Ok(new { tutorIds = ids });
        }

        [HttpPost("api/FavouriteTutor/add")]
        public async Task<IActionResult> AddFavourite([FromBody] FavouriteDto dto)
        {
            var student = await CurrentStudent();
            if (student == null) return NotFound(new { message = "Student not found." });

            if (!await db.Tutors.AnyAsync(t => t.TutorId == dto.TutorId && t.Status == "Approved"))
                return NotFound(new { message = "This tutor is not available." });

            if (!await db.StudentFavouriteTutors.AnyAsync(f =>
                    f.StudentId == student.StudentId && f.TutorId == dto.TutorId))
            {
                db.StudentFavouriteTutors.Add(new StudentFavouriteTutor
                {
                    StudentId = student.StudentId,
                    TutorId = dto.TutorId,
                    CreatedDate = DateTime.Now
                });
                await db.SaveChangesAsync();
            }

            return Ok(new { message = "Tutor added to your favourites." });
        }

        [HttpDelete("api/FavouriteTutor/remove/{tutorId:int}")]
        public async Task<IActionResult> RemoveFavourite(int tutorId)
        {
            var student = await CurrentStudent();
            if (student == null) return NotFound(new { message = "Student not found." });

            var favourite = await db.StudentFavouriteTutors.FirstOrDefaultAsync(f =>
                f.StudentId == student.StudentId && f.TutorId == tutorId);
            if (favourite != null)
            {
                db.StudentFavouriteTutors.Remove(favourite);
                await db.SaveChangesAsync();
            }

            return Ok(new { message = "Tutor removed from your favourites." });
        }

        // Five best rated tutors of one course.
        [HttpGet("api/Student/top-tutors")]
        public async Task<IActionResult> TopTutors([FromQuery] int courseId)
        {
            var ids = await db.TutorCourses.AsNoTracking()
                .Where(tc => tc.CourseId == courseId && tc.GradeVerificationStatus != "Rejected")
                .Select(tc => tc.TutorId)
                .ToListAsync();

            var top = (await Cards(ids, courseId))
                .OrderByDescending(c => c.averageRating)
                .ThenByDescending(c => c.totalReviews)
                .ThenBy(c => c.tutorName)
                .Take(5);
            return Ok(new { tutors = top });
        }

        // tutorIds is a comma separated list of 2 or 3 tutors.
        [HttpGet("api/Student/compare-tutors")]
        public async Task<IActionResult> CompareTutors([FromQuery] int courseId, [FromQuery] string? tutorIds)
        {
            var ids = (tutorIds ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries)
                .Select(x => int.TryParse(x, out int id) ? id : 0)
                .Where(id => id > 0).Distinct().ToList();
            if (ids.Count < 2 || ids.Count > 3)
                return BadRequest(new { message = "Choose 2 or 3 tutors to compare." });

            var student = await CurrentStudent();
            if (student == null) return NotFound(new { message = "Student not found." });

            var teaching = await db.TutorCourses.AsNoTracking()
                .Where(tc => tc.CourseId == courseId && ids.Contains(tc.TutorId))
                .Select(tc => tc.TutorId)
                .ToListAsync();

            var cards = await Cards(teaching, courseId);
            foreach (var card in cards)
                card.distanceKm = Distance(student.Latitude, student.Longitude, card.latitude, card.longitude);

            return Ok(new { tutors = cards.OrderBy(c => ids.IndexOf(c.tutorId)) });
        }

        [HttpGet("api/Student/tutor-profile/{tutorId:int}")]
        public async Task<IActionResult> TutorProfile(int tutorId, [FromQuery] int? courseId = null)
        {
            var card = (await Cards(new List<int> { tutorId }, courseId)).FirstOrDefault();
            if (card == null) return NotFound(new { message = "Tutor not found." });

            var reviews = await db.Feedbacks.AsNoTracking()
                .Where(f => f.TutorId == tutorId && f.FeedbackBy == "Student"
                    && f.Rating != null && f.Comment != null && f.Comment != "")
                .OrderByDescending(f => f.FeedbackDate)
                .Take(10)
                .Select(f => new { f.Rating, f.Comment, f.FeedbackDate })
                .ToListAsync();

            var previousTeachers = await db.TutorPreviousTeachers.AsNoTracking()
                .Where(p => p.TutorId == tutorId
                    && (courseId == null || p.CourseId == null || p.CourseId == courseId))
                .Select(p => new { p.TeacherName, p.Institute, p.StudyYear, p.Description })
                .ToListAsync();

            return Ok(new { tutor = card, reviews, previousTeachers });
        }

        // [FRIEND-B9] driving distance and time from the student's saved location
        [HttpGet("api/Student/travel-times")]
        public async Task<IActionResult> TravelTimes([FromQuery] List<int> tutorIds,
            [FromServices] HouseofTutor.Services.ITravelTimeService travel, CancellationToken ct)
        {
            var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
            var me = await HttpContext.RequestServices.GetRequiredService<HouseofTutor.Models.HouseofTutorContext>()
                .Students.Where(s => s.UserId == userId).Select(s => new { s.Latitude, s.Longitude }).FirstOrDefaultAsync(ct);
            if (me == null || !HouseofTutor.Services.TravelTimeService.IsValidCoordinate((double?)me.Latitude, (double?)me.Longitude))
                return Ok(new { times = Array.Empty<object>(), message = "Add your location to see travel times." });

            var ids = (tutorIds ?? new()).Distinct().Take(50).ToList();
            var tutors = await HttpContext.RequestServices.GetRequiredService<HouseofTutor.Models.HouseofTutorContext>()
                .Tutors.Where(t => ids.Contains(t.TutorId) && t.Latitude != null && t.Longitude != null)
                .Select(t => new { t.TutorId, t.Latitude, t.Longitude }).ToListAsync(ct);
            var found = await travel.GetDrivingTravelEstimatesAsync((double)me.Latitude!, (double)me.Longitude!,
                tutors.Select(t => new HouseofTutor.Services.TravelDestination(t.TutorId, (double)t.Latitude!, (double)t.Longitude!)).ToList(), ct);
            return Ok(new
            {
                times = found.Where(x => x.Value.Status == "ok")
                    .Select(x => new { tutorId = x.Key, distanceKm = x.Value.DistanceKm, minutes = x.Value.TravelTimeMinutes })
            });
        }

        // Straight line distance in km, or null when a location is missing.
        private static double? Distance(double? lat1, double? lng1, double? lat2, double? lng2)
        {
            if (lat1 == null || lng1 == null || lat2 == null || lng2 == null) return null;

            double Rad(double d) => d * Math.PI / 180;
            double a = Math.Pow(Math.Sin(Rad(lat2.Value - lat1.Value) / 2), 2)
                + Math.Cos(Rad(lat1.Value)) * Math.Cos(Rad(lat2.Value))
                * Math.Pow(Math.Sin(Rad(lng2.Value - lng1.Value) / 2), 2);
            return Math.Round(6371 * 2 * Math.Asin(Math.Sqrt(a)), 1);
        }

        public class FavouriteDto
        {
            public int TutorId { get; set; }
        }

        public class TutorCard
        {
            public int tutorId { get; set; }
            public string? tutorName { get; set; }
            public string? qualification { get; set; }
            public int? experience { get; set; }
            public string? teachingMode { get; set; }
            public string? location { get; set; }
            [System.Text.Json.Serialization.JsonIgnore] public double? latitude { get; set; }
            [System.Text.Json.Serialization.JsonIgnore] public double? longitude { get; set; }
            public double? distanceKm { get; set; }
            public double averageRating { get; set; }
            public int totalReviews { get; set; }
            public List<string> subjects { get; set; } = new();
            public List<string> languages { get; set; } = new();
            public string? grade { get; set; }
            public string? institute { get; set; }
            public bool? labCompleted { get; set; }
            public string? verificationStatus { get; set; }
            public decimal? hourlyRate { get; set; }
        }
    }
}
