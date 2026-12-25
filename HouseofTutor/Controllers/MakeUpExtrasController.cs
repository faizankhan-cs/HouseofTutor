// [FRIEND-B6] room and cancel for a booked make-up class
using System.Security.Claims;
using HouseofTutor.Models;
using HouseofTutor.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutorAPI.Controllers;

[ApiController]
[Route("api/MakeUp")]
[Authorize(Roles = "Tutor")]
public sealed class MakeUpExtrasController : ControllerBase
{
    private readonly HouseofTutorContext _db;
    private readonly NotificationService _notifications;

    public MakeUpExtrasController(HouseofTutorContext db, NotificationService notifications)
    {
        _db = db;
        _notifications = notifications;
    }

    // the upcoming make-up rows of one student + course, or of one study group
    private async Task<(int TutorId, List<Request> Rows)> BookedAsync(MakeUpTargetDto t)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var tutorId = await _db.Tutors.Where(x => x.UserId == userId).Select(x => x.TutorId).FirstOrDefaultAsync();
        var today = DateOnly.FromDateTime(DateTime.Today);
        var query = _db.Requests.Where(r => r.TutorId == tutorId && r.RequestType == "MakeUp" &&
                                            r.Status == "Accepted" && r.ClassDate >= today);
        query = t.StudyGroupId != null
            ? query.Where(r => r.StudyGroupId == t.StudyGroupId)
            : query.Where(r => r.StudyGroupId == null && r.StudentId == t.StudentId && r.CourseId == t.CourseId);
        var rows = await query.OrderBy(r => r.ClassDate).ToListAsync();
        // only the earliest booked date + time
        return (tutorId, rows.Where(r => r.ClassDate == rows[0].ClassDate && r.Time == rows[0].Time).ToList());
    }

    private static string Day3(string? day) => (day ?? "").Trim().ToLower() is { Length: >= 3 } d ? d[..3] : "";

    private async Task<List<LtRoom>> FreeRoomsAsync(DateOnly date, TimeOnly from, TimeOnly to, int seats, int? ownId)
    {
        var day = Day3(date.DayOfWeek.ToString());
        var weekly = await _db.LtRoomBookings.AsNoTracking()
            .Where(b => b.Status == "Booked" && (b.ClassDate == null || b.ClassDate == date) && b.StartTime < to && from < b.EndTime)
            .Select(b => new { b.LtRoomId, b.Day }).ToListAsync();
        var taken = weekly.Where(b => Day3(b.Day) == day).Select(b => b.LtRoomId).ToHashSet();
        var makeups = await _db.MakeupRooms.AsNoTracking()
            .Where(m => m.MakeupRoomId != ownId && m.ClassDate == date && m.StartTime < to && from < m.EndTime)
            .Select(m => m.LtRoomId).ToListAsync();
        taken.UnionWith(makeups);
        var rooms = await _db.LtRooms.AsNoTracking().Where(r => r.Status == "Active" && r.Capacity >= seats).ToListAsync();
        return rooms.Where(r => !taken.Contains(r.LtRoomId)).OrderBy(r => r.RoomName).ToList();
    }

    private Task<MakeupRoom?> RoomOfAsync(int tutorId, Request first, TimeOnly from) =>
        _db.MakeupRooms.FirstOrDefaultAsync(m => m.TutorId == tutorId && m.ClassDate == first.ClassDate && m.StartTime == from);

    [HttpGet("rooms")]
    public async Task<IActionResult> Rooms([FromQuery] MakeUpTargetDto target)
    {
        var (tutorId, rows) = await BookedAsync(target);
        if (rows.Count == 0) return NotFound(new { message = "No booked make-up class." });
        if (!Scheduling.TryRange(rows[0].Time, out var from, out var to))
            return BadRequest(new { message = "The class time could not be read." });
        var current = await RoomOfAsync(tutorId, rows[0], from);
        var rooms = await FreeRoomsAsync(rows[0].ClassDate!.Value, from, to, rows.Count, current?.MakeupRoomId);
        return Ok(new { currentRoomId = current?.LtRoomId, rooms = rooms.Select(r => new { r.LtRoomId, r.RoomName, r.Capacity }) });
    }

    [HttpPost("room")]
    public async Task<IActionResult> SetRoom([FromBody] MakeUpTargetDto target)
    {
        await using var tx = await _db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        var (tutorId, rows) = await BookedAsync(target);
        if (rows.Count == 0) return NotFound(new { message = "No booked make-up class." });
        if (!Scheduling.TryRange(rows[0].Time, out var from, out var to))
            return BadRequest(new { message = "The class time could not be read." });
        var current = await RoomOfAsync(tutorId, rows[0], from);
        var free = await FreeRoomsAsync(rows[0].ClassDate!.Value, from, to, rows.Count, current?.MakeupRoomId);
        var room = free.FirstOrDefault(r => r.LtRoomId == target.LtRoomId);
        if (room == null) return Conflict(new { message = "That room is not free at this time." });

        if (current == null)
        {
            current = new MakeupRoom
            {
                TutorId = tutorId, CourseId = rows[0].CourseId ?? 0, StudyGroupId = rows[0].StudyGroupId,
                StudentId = rows[0].StudyGroupId == null ? rows[0].StudentId : null,
                ClassDate = rows[0].ClassDate!.Value, StartTime = from, EndTime = to
            };
            _db.MakeupRooms.Add(current);
        }
        current.LtRoomId = room.LtRoomId;
        await _db.SaveChangesAsync();
        await tx.CommitAsync();
        await NotifyAsync(rows, "Make-up class room", $"Your make-up class on {rows[0].ClassDate:dd MMM} is in {room.RoomName}.", "room" + room.LtRoomId);
        return Ok(new { message = $"{room.RoomName} booked for this class." });
    }

    [HttpPost("cancel")]
    public async Task<IActionResult> Cancel([FromBody] MakeUpTargetDto target)
    {
        var (tutorId, rows) = await BookedAsync(target);
        if (rows.Count == 0) return NotFound(new { message = "No booked make-up class." });
        rows.ForEach(r => r.Status = "Cancelled");
        if (Scheduling.TryRange(rows[0].Time, out var from, out _) && await RoomOfAsync(tutorId, rows[0], from) is { } room)
            _db.MakeupRooms.Remove(room);
        await _db.SaveChangesAsync();
        await NotifyAsync(rows, "Make-up class cancelled", $"Your make-up class on {rows[0].ClassDate:dd MMM} at {rows[0].Time} was cancelled.", "cancel");
        return Ok(new { message = "Make-up class cancelled." });
    }

    private async Task NotifyAsync(List<Request> rows, string title, string message, string key)
    {
        foreach (var r in rows)
        {
            var userId = await _db.Students.Where(s => s.StudentId == r.StudentId).Select(s => s.UserId).FirstOrDefaultAsync();
            try
            {
                await _notifications.CreateAsync(userId, "MakeUpUpdate", title, message, $"makeup:{key}:{r.RequestId}", r.RequestId);
            }
            catch (Exception) { /* the change is already saved */ }
        }
    }
}

public sealed class MakeUpTargetDto
{
    public int? StudyGroupId { get; set; }
    public int? StudentId { get; set; }
    public int? CourseId { get; set; }
    public int? LtRoomId { get; set; }
}
