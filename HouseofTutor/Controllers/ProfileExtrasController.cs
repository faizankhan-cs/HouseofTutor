using HouseofTutor.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace HouseofTutorAPI.Controllers
{
    // [FRIEND-B1] Edit profile, payment history, course content edit/delete, transcript upload.
    [ApiController]
    public class ProfileExtrasController : ControllerBase
    {
        private static readonly string[] ContentTypes = { ".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png" };
        private static readonly string[] TranscriptTypes = { ".pdf", ".jpg", ".jpeg", ".png" };

        private readonly HouseofTutorContext db;
        private readonly IWebHostEnvironment env;

        public ProfileExtrasController(HouseofTutorContext context, IWebHostEnvironment environment)
        {
            db = context;
            env = environment;
        }

        private int UserId => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out int id) ? id : 0;

        private Task<Student?> CurrentStudent() =>
            db.Students.Include(s => s.User).FirstOrDefaultAsync(s => s.UserId == UserId);

        private async Task<string?> SaveDetails(User user, ProfileDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.FullName)) return "Full name is required.";
            if (string.IsNullOrWhiteSpace(dto.Phone)) return "Phone number is required.";

            string cnic = (dto.Cnic ?? "").Trim();
            if (cnic != "" && await db.Users.AnyAsync(u => u.Cnic == cnic && u.UserId != user.UserId))
                return "This CNIC is already registered.";

            if ((dto.Latitude == null) != (dto.Longitude == null)
                || dto.Latitude is < -90 or > 90 || dto.Longitude is < -180 or > 180)
                return "Enter a valid latitude and longitude, or leave both empty.";

            user.FullName = dto.FullName.Trim();
            user.Phone = dto.Phone.Trim();
            if (cnic != "") user.Cnic = cnic;
            return null;
        }

        [Authorize(Roles = "Student")]
        [HttpPut("api/Student/edit-profile")]
        public async Task<IActionResult> EditStudent([FromBody] ProfileDto dto)
        {
            var student = await CurrentStudent();
            if (student == null) return NotFound(new { message = "Student not found." });

            var error = await SaveDetails(student.User, dto);
            if (error != null) return BadRequest(new { message = error });

            if (!string.IsNullOrWhiteSpace(dto.Location)) student.Location = dto.Location.Trim();
            if (dto.Latitude != null)
            {
                student.Latitude = dto.Latitude;
                student.Longitude = dto.Longitude;
            }

            await db.SaveChangesAsync();
            return Ok(new { message = "Profile updated." });
        }

        [Authorize(Roles = "Tutor")]
        [HttpPut("api/Tutor/edit-profile")]
        public async Task<IActionResult> EditTutor([FromBody] ProfileDto dto)
        {
            var tutor = await db.Tutors.Include(t => t.User).FirstOrDefaultAsync(t => t.UserId == UserId);
            if (tutor == null) return NotFound(new { message = "Tutor not found." });

            var error = await SaveDetails(tutor.User, dto);
            if (error == null && dto.Experience is < 0 or > 60) error = "Experience must be 0 to 60 years.";
            // Only Visiting tutors have a location and radius (same as signup).
            bool visiting = tutor.TeachingMode == "Visiting";
            if (error == null && visiting && dto.Radius is <= 0)
                error = "Radius must be greater than zero.";
            if (error != null) return BadRequest(new { message = error });

            if (!string.IsNullOrWhiteSpace(dto.Qualification)) tutor.Qualification = dto.Qualification.Trim();
            if (dto.Experience != null) tutor.Experience = dto.Experience.Value;
            if (visiting)
            {
                if (dto.Radius != null) tutor.Radius = dto.Radius;
                if (!string.IsNullOrWhiteSpace(dto.Location)) tutor.Location = dto.Location.Trim();
                if (dto.Latitude != null)
                {
                    tutor.Latitude = dto.Latitude;
                    tutor.Longitude = dto.Longitude;
                }
            }

            await db.SaveChangesAsync();
            return Ok(new { message = "Profile updated." });
        }

        [Authorize(Roles = "Student")]
        [HttpGet("api/Student/student-payment-history")]
        public async Task<IActionResult> PaymentHistory()
        {
            var student = await CurrentStudent();
            if (student == null) return NotFound(new { message = "Student not found." });

            var payments = await (
                from p in db.Payments.AsNoTracking()
                join f in db.StudentCourseFees.AsNoTracking() on p.FeeId equals f.FeeId
                join c in db.Courses.AsNoTracking() on f.CourseId equals c.CourseId
                join t in db.Tutors.AsNoTracking() on f.TutorId equals t.TutorId
                where f.StudentId == student.StudentId
                orderby p.PaymentDate descending
                select new
                {
                    p.PaymentId,
                    course = c.CourseTitle,
                    tutor = t.User.FullName,
                    p.Amount,
                    p.PaymentType,
                    p.PaymentDate,
                    p.TutorStatus,
                    p.ParentStatus
                }).ToListAsync();

            // [GROUPFEE]
            var groupPayments = await (
                from p in db.Payments.AsNoTracking()
                join f in db.StudyGroupFees.AsNoTracking() on p.GroupFeeId equals (int?)f.GroupFeeId
                join s in db.Students.AsNoTracking() on f.StudentId equals s.StudentId
                join c in db.Courses.AsNoTracking() on f.CourseId equals c.CourseId
                join t in db.Tutors.AsNoTracking() on f.TutorId equals t.TutorId
                where f.StudentId == student.StudentId
                select new
                {
                    p.PaymentId,
                    course = c.CourseTitle + " (group)",
                    tutor = t.User.FullName,
                    p.Amount,
                    p.PaymentType,
                    p.PaymentDate,
                    p.TutorStatus,
                    p.ParentStatus
                }).ToListAsync();
            payments.AddRange(groupPayments);
            payments = payments.OrderByDescending(p => p.PaymentDate).ToList();

            return Ok(new { payments });
        }

        [Authorize(Roles = "Student")]
        [HttpPut("api/Student/update-course-content/{contentId:int}")]
        public async Task<IActionResult> UpdateContent(int contentId, [FromForm] ContentDto dto)
        {
            var student = await CurrentStudent();
            if (student == null) return NotFound(new { message = "Student not found." });

            var content = await db.StudentCourseContents.FirstOrDefaultAsync(c =>
                c.ContentId == contentId && c.StudentId == student.StudentId);
            if (content == null) return NotFound(new { message = "Course content not found." });

            if (string.IsNullOrWhiteSpace(dto.title))
                return BadRequest(new { message = "Title is required." });

            string? oldPath = null;
            if (dto.file != null)
            {
                if (!Allowed(dto.file, ContentTypes, 100))
                    return BadRequest(new { message = "Only PDF, DOC, DOCX, JPG, JPEG and PNG files up to 100 MB are allowed." });

                oldPath = content.FilePath;
                content.FilePath = await Save(dto.file, "CourseContent");
                content.FileName = Path.GetFileName(dto.file.FileName);
            }

            content.Title = dto.title.Trim();
            content.Description = string.IsNullOrWhiteSpace(dto.description) ? null : dto.description.Trim();
            await db.SaveChangesAsync();
            await DeleteIfUnused(oldPath);

            return Ok(new { message = "Course content updated." });
        }

        [Authorize(Roles = "Student")]
        [HttpDelete("api/Student/delete-course-content/{contentId:int}")]
        public async Task<IActionResult> DeleteContent(int contentId)
        {
            var student = await CurrentStudent();
            if (student == null) return NotFound(new { message = "Student not found." });

            var content = await db.StudentCourseContents.FirstOrDefaultAsync(c =>
                c.ContentId == contentId && c.StudentId == student.StudentId);
            if (content == null) return NotFound(new { message = "Course content not found." });

            string path = content.FilePath;
            db.StudentCourseContents.Remove(content);
            await db.SaveChangesAsync();
            await DeleteIfUnused(path);

            return Ok(new { message = "Course content deleted." });
        }

        // Optional proof of the grade for a course the tutor already added. The admin verifies it.
        [Authorize(Roles = "Tutor")]
        [HttpPost("api/Tutor/upload-transcript/{courseId:int}")]
        public async Task<IActionResult> UploadTranscript(int courseId, IFormFile? file)
        {
            var tutor = await db.Tutors.FirstOrDefaultAsync(t => t.UserId == UserId);
            if (tutor == null) return NotFound(new { message = "Tutor not found." });

            var course = await db.TutorCourses.FirstOrDefaultAsync(tc =>
                tc.TutorId == tutor.TutorId && tc.CourseId == courseId);
            if (course == null) return NotFound(new { message = "You have not added this course." });

            if (file == null || !Allowed(file, TranscriptTypes, 10))
                return BadRequest(new { message = "Choose a PDF, JPG or PNG transcript up to 10 MB." });

            db.TutorCourseEvidences.Add(new TutorCourseEvidence
            {
                TutorId = tutor.TutorId,
                CourseId = courseId,
                EvidenceType = "Transcript",
                FileName = Path.GetFileName(file.FileName),
                FilePath = await Save(file, "uploads/tutor-course-transcripts"),
                UploadedDate = DateTime.Now,
                VerificationStatus = "Pending"
            });
            course.GradeVerificationStatus = "Pending";
            await db.SaveChangesAsync();

            return Ok(new { message = "Transcript sent to the admin for verification." });
        }

        private static bool Allowed(IFormFile file, string[] types, int maxMb) =>
            file.Length > 0 && file.Length <= maxMb * 1024L * 1024
            && types.Contains(Path.GetExtension(file.FileName).ToLowerInvariant());

        private string WebRoot => env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot");

        private async Task<string> Save(IFormFile file, string folder)
        {
            string name = Guid.NewGuid().ToString("N") + Path.GetExtension(file.FileName).ToLowerInvariant();
            Directory.CreateDirectory(Path.Combine(WebRoot, folder));
            await using var stream = System.IO.File.Create(Path.Combine(WebRoot, folder, name));
            await file.CopyToAsync(stream);
            return $"/{folder}/{name}";
        }

        // Older uploads can share one file between rows, so it is removed only when no row uses it.
        private async Task DeleteIfUnused(string? path)
        {
            if (string.IsNullOrWhiteSpace(path)
                || await db.StudentCourseContents.AnyAsync(c => c.FilePath == path)) return;

            string root = Path.GetFullPath(WebRoot) + Path.DirectorySeparatorChar;
            string full = Path.GetFullPath(Path.Combine(root, path.TrimStart('/', '\\')));
            if (full.StartsWith(root, StringComparison.OrdinalIgnoreCase) && System.IO.File.Exists(full))
                System.IO.File.Delete(full);
        }

        public class ProfileDto
        {
            public string? FullName { get; set; }
            public string? Phone { get; set; }
            public string? Cnic { get; set; }
            public string? Location { get; set; }
            public double? Latitude { get; set; }
            public double? Longitude { get; set; }
            public string? Qualification { get; set; }
            public int? Experience { get; set; }
            public int? Radius { get; set; }
        }

        public class ContentDto
        {
            public string? title { get; set; }
            public string? description { get; set; }
            public IFormFile? file { get; set; }
        }
    }
}
