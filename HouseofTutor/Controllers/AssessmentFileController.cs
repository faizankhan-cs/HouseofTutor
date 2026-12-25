// Optional question file of an assessment: the tutor attaches it to a draft, its students download it
using HouseofTutor.Models;
using HouseofTutor.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutorAPI.Controllers;

[ApiController]
[Route("api/assessments/{id:int}/question-file")]
[Authorize(Roles = "Tutor,Student")]
public sealed class AssessmentFileController : ControllerBase
{
    private readonly HouseofTutorContext db;
    private readonly SubmissionStorage storage;

    public AssessmentFileController(HouseofTutorContext db, SubmissionStorage storage)
    {
        this.db = db;
        this.storage = storage;
    }

    private async Task<Assessment?> OwnDraft(int id)
    {
        var tutor = await db.ActiveTutor(User.UserId());
        return tutor == null ? null
            : await db.Assessments.FirstOrDefaultAsync(a => a.AssessmentId == id && a.TutorId == tutor.TutorId);
    }

    [HttpPost]
    [Authorize(Roles = "Tutor")]
    [RequestSizeLimit(SubmissionStorage.MaxBytes + 1_000_000)]
    public async Task<IActionResult> Upload(int id, IFormFile? file)
    {
        var a = await OwnDraft(id);
        if (a == null) return NotFound(new { message = "Assessment not found." });
        if (a.Status != "Draft") return Conflict(new { message = "A published assessment cannot be edited." });
        var error = SubmissionStorage.Validate(file == null ? Array.Empty<IFormFile>() : new[] { file });
        if (error != null) return BadRequest(new { message = error });

        var old = a.QuestionFileStored;
        var (stored, original, _) = await storage.Save(file!);
        a.QuestionFileStored = stored;
        a.QuestionFileName = original;
        try
        {
            await db.SaveChangesAsync();
        }
        catch
        {
            storage.Delete(stored);
            throw;
        }
        if (old != null) storage.Delete(old);
        return Ok(new { message = "Question file saved." });
    }

    [HttpDelete]
    [Authorize(Roles = "Tutor")]
    public async Task<IActionResult> Remove(int id)
    {
        var a = await OwnDraft(id);
        if (a == null) return NotFound(new { message = "Assessment not found." });
        if (a.Status != "Draft") return Conflict(new { message = "A published assessment cannot be edited." });
        var old = a.QuestionFileStored;
        a.QuestionFileStored = null;
        a.QuestionFileName = null;
        await db.SaveChangesAsync();
        if (old != null) storage.Delete(old);
        return Ok(new { message = "Question file removed." });
    }

    [HttpGet]
    public async Task<IActionResult> Download(int id)
    {
        Assessment? a;
        if (User.IsInRole("Tutor"))
        {
            a = await OwnDraft(id);
        }
        else
        {
            var studentId = await db.StudentIdOf(User.UserId());
            a = await db.AssessmentStudents.AsNoTracking()
                .Where(s => s.AssessmentId == id && s.StudentId == studentId && s.Assessment.Status != "Draft")
                .Select(s => s.Assessment).FirstOrDefaultAsync();
        }
        var path = a?.QuestionFileStored == null ? null : storage.Find(a.QuestionFileStored);
        return path == null
            ? NotFound(new { message = "File not found." })
            : PhysicalFile(path, "application/octet-stream", a!.QuestionFileName);
    }
}
