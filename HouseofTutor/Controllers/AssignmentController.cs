// [TASK-18: Assignments] tutor posts, student uploads, tutor marks, student and parent see the result
using System.Security.Claims;
using HouseofTutor.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AssignmentController : ControllerBase
    {
        private const long MaxFileBytes = 10 * 1024 * 1024;
        private static readonly string[] AllowedExtensions = { ".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png" };

        private readonly HouseofTutorContext db;
        private readonly IWebHostEnvironment env;

        public AssignmentController(HouseofTutorContext context, IWebHostEnvironment environment)
        {
            db = context;
            env = environment;
        }

        // NOT under wwwroot: files are only served by the download endpoint below
        private string Folder => Path.Combine(env.ContentRootPath, "App_Data", "Assignments");

        private int UserId => int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out int id) ? id : 0;

        private Task<Tutor?> CurrentTutor() => db.Tutors.AsNoTracking().FirstOrDefaultAsync(t => t.UserId == UserId);

        private Task<Student?> CurrentStudent() => db.Students.AsNoTracking().FirstOrDefaultAsync(s => s.UserId == UserId);

        private async Task<bool> IsMyChild(int studentId)
        {
            var parent = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UserId == UserId);
            return parent != null && await db.Students.AnyAsync(s => s.StudentId == studentId && s.FatherCnic == parent.Cnic);
        }

        private async Task<List<(int CourseId, string Title)>> TaughtCourses(int tutorId, int studentId)
        {
            var rows = await (
                from r in db.Requests.AsNoTracking()
                join c in db.Courses on r.CourseId equals c.CourseId
                where r.TutorId == tutorId && r.StudentId == studentId
                      && (r.Status == "Accepted" || r.Status == "Complete")
                select new { c.CourseId, c.CourseTitle }
            ).Distinct().ToListAsync();
            return rows.Select(x => (x.CourseId, x.CourseTitle)).ToList();
        }

        // null when the file is acceptable
        private static string? FileProblem(IFormFile file)
        {
            if (file.Length == 0)
                return "The file is empty.";
            if (file.Length > MaxFileBytes)
                return "The file must be 10 MB or smaller.";
            if (!AllowedExtensions.Contains(Path.GetExtension(file.FileName).ToLowerInvariant()))
                return "Only PDF, Word, JPG and PNG files are allowed.";
            return null;
        }

        // saves under a random name and returns (stored name, original name)
        private async Task<(string Stored, string Name)> SaveFile(IFormFile file)
        {
            Directory.CreateDirectory(Folder);
            var stored = Guid.NewGuid().ToString("N") + Path.GetExtension(file.FileName).ToLowerInvariant();
            await using (var stream = new FileStream(Path.Combine(Folder, stored), FileMode.CreateNew))
            {
                await file.CopyToAsync(stream);
            }
            var name = Path.GetFileName(file.FileName);
            return (stored, name.Length > 200 ? name[^200..] : name);
        }

        private async Task<List<object>> ListAsync(System.Linq.Expressions.Expression<Func<Assignment, bool>> filter)
        {
            var rows = await (
                from a in db.Assignments.AsNoTracking().Where(filter)
                join c in db.Courses on a.CourseId equals c.CourseId
                join t in db.Tutors on a.TutorId equals t.TutorId
                join tu in db.Users on t.UserId equals tu.UserId
                join s in db.Students on a.StudentId equals s.StudentId
                join su in db.Users on s.UserId equals su.UserId
                orderby a.DueDate descending, a.AssignmentId descending
                select new { a, c.CourseTitle, TutorName = tu.FullName, StudentName = su.FullName }
            ).ToListAsync();

            var today = DateOnly.FromDateTime(DateTime.Today);
            return rows.Select(x =>
            {
                var a = x.a;
                bool late = a.SubmittedDate != null && DateOnly.FromDateTime(a.SubmittedDate.Value) > a.DueDate;
                string status = a.CheckedDate != null ? "Checked"
                    : a.SubmittedDate != null ? "Submitted"
                    : today > a.DueDate ? "Overdue" : "Pending";

                return (object)new
                {
                    assignmentId = a.AssignmentId,
                    studentId = a.StudentId,
                    studentName = x.StudentName,
                    tutorName = x.TutorName,
                    courseTitle = x.CourseTitle,
                    title = a.Title,
                    instructions = a.Instructions,
                    dueDate = a.DueDate.ToString("yyyy-MM-dd"),
                    total = a.Total,
                    questionName = a.QuestionName,
                    fileName = a.FileName,
                    submittedDate = a.SubmittedDate?.ToString("yyyy-MM-dd"),
                    late,
                    status,
                    obtained = a.Obtained,
                    remarks = a.Remarks
                };
            }).ToList();
        }

        // ---------- TUTOR ----------

        // GET api/Assignment/tutor/{studentId}
        [HttpGet("tutor/{studentId}")]
        public async Task<IActionResult> ForTutor(int studentId)
        {
            var tutor = await CurrentTutor();
            if (tutor == null)
                return NotFound(new { message = "Tutor not found." });

            var courses = await TaughtCourses(tutor.TutorId, studentId);
            if (courses.Count == 0)
                return StatusCode(403, new { message = "This student is not yours." });

            return Ok(new
            {
                courses = courses.Select(c => new { courseId = c.CourseId, courseTitle = c.Title }),
                assignments = await ListAsync(a => a.TutorId == tutor.TutorId && a.StudentId == studentId)
            });
        }

        // GET api/Assignment/to-mark  - uploaded but not marked yet
        [HttpGet("to-mark")]
        public async Task<IActionResult> ToMark()
        {
            var tutor = await CurrentTutor();
            if (tutor == null)
                return NotFound(new { message = "Tutor not found." });

            return Ok(new
            {
                assignments = await ListAsync(a => a.TutorId == tutor.TutorId && a.SubmittedDate != null && a.CheckedDate == null)
            });
        }

        // POST api/Assignment
        [HttpPost]
        [RequestSizeLimit(MaxFileBytes + 1024 * 1024)]
        public async Task<IActionResult> Create([FromForm] NewAssignmentDto dto)
        {
            var tutor = await CurrentTutor();
            if (tutor == null)
                return NotFound(new { message = "Tutor not found." });

            if (!(await TaughtCourses(tutor.TutorId, dto.StudentId)).Any(c => c.CourseId == dto.CourseId))
                return StatusCode(403, new { message = "You do not teach this course to this student." });

            var title = (dto.Title ?? "").Trim();
            var instructions = (dto.Instructions ?? "").Trim();
            if (title.Length == 0 || title.Length > 100 || instructions.Length > 500)
                return BadRequest(new { message = "Enter a title (100 characters at most; instructions 500)." });
            if (dto.Total <= 0 || dto.Total > 1000)
                return BadRequest(new { message = "Total marks must be between 1 and 1000." });
            if (!DateOnly.TryParse(dto.DueDate, out DateOnly due) || due < DateOnly.FromDateTime(DateTime.Today))
                return BadRequest(new { message = "Choose a due date that is today or later." });

            if (dto.File != null && FileProblem(dto.File) is string problem)
                return BadRequest(new { message = problem });
            (string Stored, string Name)? question = dto.File == null ? null : await SaveFile(dto.File);

            db.Assignments.Add(new Assignment
            {
                QuestionPath = question?.Stored,
                QuestionName = question?.Name,
                TutorId = tutor.TutorId,
                StudentId = dto.StudentId,
                CourseId = dto.CourseId,
                Title = title,
                Instructions = instructions.Length == 0 ? null : instructions,
                DueDate = due,
                Total = dto.Total,
                CreatedDate = DateTime.Now
            });
            await db.SaveChangesAsync();

            return Ok(new { message = "Assignment posted." });
        }

        // PUT api/Assignment/{id}/mark
        [HttpPut("{id}/mark")]
        public async Task<IActionResult> Mark(int id, [FromBody] MarkAssignmentDto dto)
        {
            var tutor = await CurrentTutor();
            var a = tutor == null ? null : await db.Assignments.FirstOrDefaultAsync(x => x.AssignmentId == id && x.TutorId == tutor.TutorId);
            if (a == null)
                return NotFound(new { message = "Assignment not found." });
            if (a.SubmittedDate == null)
                return BadRequest(new { message = "The student has not uploaded a file yet." });

            var remarks = (dto.Remarks ?? "").Trim();
            if (dto.Obtained < 0 || dto.Obtained > a.Total || remarks.Length > 300)
                return BadRequest(new { message = $"Marks must be between 0 and {a.Total:0.##} (remarks 300 characters at most)." });

            a.Obtained = dto.Obtained;
            a.Remarks = remarks.Length == 0 ? null : remarks;
            a.CheckedDate = DateTime.Now;
            await db.SaveChangesAsync();

            return Ok(new { message = "Marks saved." });
        }

        // DELETE api/Assignment/{id}  - only while nothing has been uploaded
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var tutor = await CurrentTutor();
            var a = tutor == null ? null : await db.Assignments.FirstOrDefaultAsync(x => x.AssignmentId == id && x.TutorId == tutor.TutorId);
            if (a == null)
                return NotFound(new { message = "Assignment not found." });
            if (a.SubmittedDate != null)
                return BadRequest(new { message = "The student has already uploaded a file, so it cannot be deleted." });

            db.Assignments.Remove(a);
            await db.SaveChangesAsync();
            if (a.QuestionPath != null)
                System.IO.File.Delete(Path.Combine(Folder, a.QuestionPath));
            return Ok(new { message = "Assignment deleted." });
        }

        // ---------- STUDENT ----------

        // GET api/Assignment/my
        [HttpGet("my")]
        public async Task<IActionResult> Mine()
        {
            var student = await CurrentStudent();
            if (student == null)
                return NotFound(new { message = "Student not found." });

            return Ok(new { assignments = await ListAsync(a => a.StudentId == student.StudentId) });
        }

        // POST api/Assignment/{id}/upload  (multipart, field "file")
        [HttpPost("{id}/upload")]
        [RequestSizeLimit(MaxFileBytes + 1024 * 1024)]
        public async Task<IActionResult> Upload(int id, IFormFile? file)
        {
            var student = await CurrentStudent();
            var a = student == null ? null : await db.Assignments.FirstOrDefaultAsync(x => x.AssignmentId == id && x.StudentId == student.StudentId);
            if (a == null)
                return NotFound(new { message = "Assignment not found." });
            if (a.CheckedDate != null)
                return BadRequest(new { message = "It is already marked, so the file cannot be changed." });
            if (file == null)
                return BadRequest(new { message = "Choose a file." });
            if (FileProblem(file) is string problem)
                return BadRequest(new { message = problem });

            var old = a.FilePath;
            (a.FilePath, a.FileName) = await SaveFile(file);
            a.SubmittedDate = DateTime.Now;
            await db.SaveChangesAsync();

            if (old != null)
                System.IO.File.Delete(Path.Combine(Folder, old));

            return Ok(new { message = "File uploaded." });
        }

        // ---------- PARENT ----------

        // GET api/Assignment/child/{studentId}
        [HttpGet("child/{studentId}")]
        public async Task<IActionResult> ForParent(int studentId)
        {
            if (!await IsMyChild(studentId))
                return Unauthorized(new { message = "This student does not belong to you." });

            return Ok(new { assignments = await ListAsync(a => a.StudentId == studentId) });
        }

        // ---------- FILE (that tutor, that student or the student's parent) ----------

        // GET api/Assignment/{id}/file      - the student's answer
        // GET api/Assignment/{id}/question  - the tutor's attachment
        [HttpGet("{id}/{kind:regex(^(file|question)$)}")]
        public async Task<IActionResult> Download(int id, string kind)
        {
            var a = await db.Assignments.AsNoTracking().FirstOrDefaultAsync(x => x.AssignmentId == id);
            bool isQuestion = kind.Equals("question", StringComparison.OrdinalIgnoreCase);
            var stored = isQuestion ? a?.QuestionPath : a?.FilePath;
            if (a == null || stored == null)
                return NotFound(new { message = "File not found." });

            var tutor = await CurrentTutor();
            var student = await CurrentStudent();
            bool allowed = tutor?.TutorId == a.TutorId
                           || student?.StudentId == a.StudentId
                           || await IsMyChild(a.StudentId);
            if (!allowed)
                return StatusCode(403, new { message = "You cannot open this file." });

            var path = Path.Combine(Folder, stored);
            if (!System.IO.File.Exists(path))
                return NotFound(new { message = "File not found." });

            return PhysicalFile(path, "application/octet-stream", isQuestion ? a.QuestionName : a.FileName);
        }
    }

    public class NewAssignmentDto
    {
        public int StudentId { get; set; }
        public int CourseId { get; set; }
        public string Title { get; set; } = "";
        public string? Instructions { get; set; }
        public string DueDate { get; set; } = "";
        public decimal Total { get; set; }
        public IFormFile? File { get; set; }
    }

    public class MarkAssignmentDto
    {
        public decimal Obtained { get; set; }
        public string? Remarks { get; set; }
    }
}
