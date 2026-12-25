// [TASK-20: Announcements] admin adds / edits / deletes, everyone reads what is meant for their role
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
    public class AnnouncementController : ControllerBase
    {
        private static readonly string[] Audiences = { "All", "Student", "Tutor", "Parent" };
        private readonly HouseofTutorContext db;

        public AnnouncementController(HouseofTutorContext context) => db = context;

        // role is read from the database, not trusted from the client
        private async Task<string?> Role()
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out int id))
                return null;
            return await db.Users.Where(u => u.UserId == id).Select(u => u.Role).FirstOrDefaultAsync();
        }

        private IActionResult OnlyAdmin() => StatusCode(403, new { message = "Only the admin can do this." });

        private static string? Problem(AnnouncementDto dto)
        {
            var title = (dto.Title ?? "").Trim();
            var message = (dto.Message ?? "").Trim();
            if (title.Length == 0 || title.Length > 100)
                return "Enter a title (100 characters at most).";
            if (message.Length == 0 || message.Length > 1000)
                return "Enter a message (1000 characters at most).";
            if (!Audiences.Contains(dto.Audience))
                return "Choose who should see it.";
            return null;
        }

        // GET api/Announcement
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var role = await Role();
            var rows = await db.Announcements.AsNoTracking()
                .Where(a => role == "Admin" || a.Audience == "All" || a.Audience == role)
                .OrderByDescending(a => a.CreatedDate)
                .ToListAsync();

            return Ok(new
            {
                announcements = rows.Select(a => new
                {
                    announcementId = a.AnnouncementId,
                    title = a.Title,
                    message = a.Message,
                    audience = a.Audience,
                    date = a.CreatedDate.ToString("yyyy-MM-dd")
                })
            });
        }

        // POST api/Announcement
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] AnnouncementDto dto)
        {
            if (await Role() != "Admin") return OnlyAdmin();
            if (Problem(dto) is string problem) return BadRequest(new { message = problem });

            db.Announcements.Add(new Announcement
            {
                Title = dto.Title!.Trim(),
                Message = dto.Message!.Trim(),
                Audience = dto.Audience!,
                CreatedDate = DateTime.Now
            });
            await db.SaveChangesAsync();
            return Ok(new { message = "Announcement posted." });
        }

        // PUT api/Announcement/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] AnnouncementDto dto)
        {
            if (await Role() != "Admin") return OnlyAdmin();
            if (Problem(dto) is string problem) return BadRequest(new { message = problem });

            var row = await db.Announcements.FindAsync(id);
            if (row == null) return NotFound(new { message = "Announcement not found." });

            row.Title = dto.Title!.Trim();
            row.Message = dto.Message!.Trim();
            row.Audience = dto.Audience!;
            await db.SaveChangesAsync();
            return Ok(new { message = "Announcement updated." });
        }

        // DELETE api/Announcement/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (await Role() != "Admin") return OnlyAdmin();

            var row = await db.Announcements.FindAsync(id);
            if (row == null) return NotFound(new { message = "Announcement not found." });

            db.Announcements.Remove(row);
            await db.SaveChangesAsync();
            return Ok(new { message = "Announcement deleted." });
        }
    }

    public class AnnouncementDto
    {
        public string? Title { get; set; }
        public string? Message { get; set; }
        public string? Audience { get; set; }
    }
}
