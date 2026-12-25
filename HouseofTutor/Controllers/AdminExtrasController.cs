using HouseofTutor.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace HouseofTutorAPI.Controllers
{
    // [FRIEND-B1] Edit subject, edit/delete LT room, verify tutor transcripts.
    [ApiController]
    [Authorize(Roles = "Admin")]
    [Route("api/Admin")]
    public class AdminExtrasController : ControllerBase
    {
        private readonly HouseofTutorContext db;

        public AdminExtrasController(HouseofTutorContext context) => db = context;

        [HttpPut("update-subject/{courseId:int}")]
        public async Task<IActionResult> UpdateSubject(int courseId, [FromBody] SubjectDto dto)
        {
            var course = await db.Courses.FirstOrDefaultAsync(c => c.CourseId == courseId);
            if (course == null) return NotFound(new { message = "Subject not found." });

            string title = (dto.CourseTitle ?? "").Trim();
            if (title == "") return BadRequest(new { message = "Course title is required." });
            if (await db.Courses.AnyAsync(c => c.CourseId != courseId && c.CourseTitle == title))
                return BadRequest(new { message = "Another subject already has this title." });
            if (dto.StandardDurationWeeks <= 0 || dto.StandardClassesPerWeek <= 0)
                return BadRequest(new { message = "Weeks and classes per week must be greater than zero." });
            if (dto.MinRate < 0 || dto.MaxRate < 0 || dto.MinRate > dto.MaxRate)
                return BadRequest(new { message = "Enter a valid rate range." });

            // [FRIEND-B3]
            var feeError = HouseofTutor.Services.FeeRangeHelper.ValidateFeeRanges(dto.MinRate, dto.MaxRate,
                dto.VisitingMinRate, dto.VisitingMaxRate, dto.NonVisitingMinRate, dto.NonVisitingMaxRate);
            if (feeError != null) return BadRequest(new { message = feeError });

            course.CourseTitle = title;
            course.VisitingAdminSetMinHourlyRate = dto.VisitingMinRate ?? dto.MinRate;
            course.VisitingAdminSetMaxHourlyRate = dto.VisitingMaxRate ?? dto.MaxRate;
            course.NonVisitingAdminSetMinHourlyRate = dto.NonVisitingMinRate ?? dto.MinRate;
            course.NonVisitingAdminSetMaxHourlyRate = dto.NonVisitingMaxRate ?? dto.MaxRate;
            course.AdminSetMinHourlyRate = dto.MinRate;
            course.AdminSetMaxHourlyRate = dto.MaxRate;
            course.StandardDurationWeeks = dto.StandardDurationWeeks;
            course.StandardClassesPerWeek = dto.StandardClassesPerWeek;
            course.IsProgramming = dto.IsProgramming ?? course.IsProgramming;
            course.HasLabComponent = dto.HasLabComponent ?? course.HasLabComponent;

            await db.SaveChangesAsync();
            return Ok(new { message = "Subject updated." });
        }

        [HttpPut("update-lt-room/{roomId:int}")]
        public async Task<IActionResult> UpdateRoom(int roomId, [FromBody] RoomDto dto)
        {
            var room = await db.LtRooms.FirstOrDefaultAsync(r => r.LtRoomId == roomId);
            if (room == null) return NotFound(new { message = "Room not found." });

            string name = (dto.RoomName ?? "").Trim();
            if (name == "" || dto.Capacity <= 0)
                return BadRequest(new { message = "Room name and a capacity above 0 are required." });
            if (await db.LtRooms.AnyAsync(r => r.LtRoomId != roomId && r.RoomName == name))
                return BadRequest(new { message = "Another room already has this name." });

            room.RoomName = name;
            room.Capacity = dto.Capacity;
            await db.SaveChangesAsync();
            return Ok(new { message = "Room updated." });
        }

        [HttpDelete("delete-lt-room/{roomId:int}")]
        public async Task<IActionResult> DeleteRoom(int roomId)
        {
            var room = await db.LtRooms.FirstOrDefaultAsync(r => r.LtRoomId == roomId);
            if (room == null) return NotFound(new { message = "Room not found." });

            if (await db.LtRoomBookings.AnyAsync(b => b.LtRoomId == roomId))
                return BadRequest(new { message = "This room has bookings and cannot be deleted." });

            db.LtRoomSchedules.RemoveRange(db.LtRoomSchedules.Where(s => s.LtRoomId == roomId));
            db.LtRooms.Remove(room);
            await db.SaveChangesAsync();
            return Ok(new { message = "Room deleted." });
        }

        [HttpGet("pending-tutor-courses")]
        public async Task<IActionResult> PendingTranscripts()
        {
            var items = await db.TutorCourseEvidences.AsNoTracking()
                .Where(e => e.EvidenceType == "Transcript" && e.VerificationStatus == "Pending")
                .OrderByDescending(e => e.EvidenceId)
                .Select(e => new
                {
                    e.EvidenceId,
                    tutorName = e.TutorCourse.Tutor.User.FullName,
                    courseTitle = e.TutorCourse.Course.CourseTitle,
                    e.TutorCourse.Grade,
                    e.TutorCourse.Institute,
                    e.FileName,
                    e.FilePath,
                    e.UploadedDate
                })
                .ToListAsync();
            return Ok(new { items });
        }

        [HttpPut("verify-tutor-course/{evidenceId:int}")]
        public async Task<IActionResult> Verify(int evidenceId, [FromBody] VerifyDto dto)
        {
            if (dto.Status != "Verified" && dto.Status != "Rejected")
                return BadRequest(new { message = "Status must be Verified or Rejected." });
            if (dto.Status == "Rejected" && string.IsNullOrWhiteSpace(dto.Remarks))
                return BadRequest(new { message = "Give a reason for rejecting." });

            var evidence = await db.TutorCourseEvidences.Include(e => e.TutorCourse)
                .FirstOrDefaultAsync(e => e.EvidenceId == evidenceId);
            if (evidence == null) return NotFound(new { message = "Transcript not found." });

            int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out int adminId);

            evidence.VerificationStatus = dto.Status;
            evidence.VerifiedBy = adminId;
            evidence.VerifiedDate = DateTime.Now;
            evidence.Remarks = dto.Remarks?.Trim();
            evidence.TutorCourse.GradeVerificationStatus = dto.Status;
            evidence.TutorCourse.VerifiedBy = adminId;
            evidence.TutorCourse.VerifiedDate = DateTime.Now;
            evidence.TutorCourse.VerificationRemarks = dto.Remarks?.Trim();

            await db.SaveChangesAsync();
            return Ok(new { message = dto.Status == "Verified" ? "Transcript approved." : "Transcript rejected." });
        }

        public class SubjectDto
        {
        // [FRIEND-B3] separate ranges; when left out they follow MinRate / MaxRate
        public decimal? VisitingMinRate { get; set; }
        public decimal? VisitingMaxRate { get; set; }
        public decimal? NonVisitingMinRate { get; set; }
        public decimal? NonVisitingMaxRate { get; set; }
            public string? CourseTitle { get; set; }
            public decimal MinRate { get; set; }
            public decimal MaxRate { get; set; }
            public int StandardDurationWeeks { get; set; }
            public int StandardClassesPerWeek { get; set; }
            public bool? IsProgramming { get; set; }
            public bool? HasLabComponent { get; set; }
        }

        public class RoomDto
        {
            public string? RoomName { get; set; }
            public int Capacity { get; set; }
        }

        public class VerifyDto
        {
            public string? Status { get; set; }
            public string? Remarks { get; set; }
        }
    }
}
