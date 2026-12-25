// [FRIEND-B5] restore appeals. A blocked user gets no token, so they appeal with their login details.
using System.Security.Claims;
using HouseofTutor.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutorAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AccountRestoreController : ControllerBase
{
    private readonly HouseofTutorContext _db;

    private readonly HouseofTutor.Services.NotificationService _notifications;

    public AccountRestoreController(HouseofTutorContext db, HouseofTutor.Services.NotificationService notifications)
    {
        _db = db;
        _notifications = notifications;
    }

    private async Task<(User? User, string? Status)> FindAsync(string? email, string? password)
    {
        var login = (email ?? "").Trim().ToLower();
        var cnic = login.Replace("-", "");
        if (login == "" || string.IsNullOrWhiteSpace(password)) return (null, null);
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email!.ToLower() == login || u.Cnic!.Replace("-", "") == cnic);
        if (user == null || (user.Password ?? "").Trim() != password.Trim()) return (null, null);
        var status = user.Role == "Tutor"
            ? await _db.Tutors.Where(t => t.UserId == user.UserId).Select(t => t.Status).FirstOrDefaultAsync()
            : await _db.Students.Where(s => s.UserId == user.UserId).Select(s => s.Status).FirstOrDefaultAsync();
        return (user, status);
    }

    [AllowAnonymous]
    [HttpPost("appeal/status")]
    public async Task<IActionResult> Status([FromBody] RestoreAppealDto dto)
    {
        var (user, status) = await FindAsync(dto.Email, dto.Password);
        if (user == null) return Unauthorized(new { message = "Invalid login details." });
        var request = await _db.AccountRestoreRequests.AsNoTracking()
            .Where(r => r.UserId == user.UserId)
            .OrderByDescending(r => r.RequestedAt)
            .Select(r => new { r.RequestStatus, r.RequestMessage, r.RequestedAt, r.ReviewedAt, r.AdminRemarks })
            .FirstOrDefaultAsync();
        return Ok(new { accountStatus = status, request });
    }

    [AllowAnonymous]
    [HttpPost("appeal")]
    public async Task<IActionResult> Appeal([FromBody] RestoreAppealDto dto)
    {
        var (user, status) = await FindAsync(dto.Email, dto.Password);
        if (user == null) return Unauthorized(new { message = "Invalid login details." });
        if (status != "Blocked") return Conflict(new { message = "Only a blocked account can request restoration." });
        if (await _db.AccountRestoreRequests.AnyAsync(r => r.UserId == user.UserId && r.RequestStatus == "Pending"))
            return Conflict(new { message = "You already have a pending restoration request." });

        var text = dto.RequestMessage?.Trim();
        if (text?.Length > 1000) return BadRequest(new { message = "Please keep the message under 1000 characters." });
        _db.AccountRestoreRequests.Add(new AccountRestoreRequest
        {
            UserId = user.UserId,
            RequestMessage = string.IsNullOrEmpty(text) ? null : text,
            RequestedAt = DateTime.UtcNow
        });
        await _db.SaveChangesAsync();
        return Ok(new { message = "Restoration request submitted." });
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("admin/pending")]
    public async Task<IActionResult> Pending()
    {
        var rows = await (from r in _db.AccountRestoreRequests.AsNoTracking()
                          join u in _db.Users on r.UserId equals u.UserId
                          where r.RequestStatus == "Pending"
                          orderby r.RequestedAt
                          select new { r.RestoreRequestId, r.UserId, fullName = u.FullName, email = u.Email, role = u.Role, r.RequestMessage, r.RequestedAt })
            .ToListAsync();
        return Ok(rows);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("admin/{requestId:int}/decision")]
    public async Task<IActionResult> Decide(int requestId, [FromBody] RestoreDecisionDto dto)
    {
        var request = await _db.AccountRestoreRequests.FirstOrDefaultAsync(r => r.RestoreRequestId == requestId);
        if (request == null) return NotFound(new { message = "Restoration request not found." });
        if (request.RequestStatus != "Pending") return Conflict(new { message = "This request has already been reviewed." });

        var tutor = await _db.Tutors.FirstOrDefaultAsync(t => t.UserId == request.UserId);
        var student = await _db.Students.FirstOrDefaultAsync(s => s.UserId == request.UserId);
        if ((tutor?.Status ?? student?.Status) != "Blocked")
            return Conflict(new { message = "The account is no longer blocked." });

        request.RequestStatus = dto.Approve ? "Approved" : "Rejected";
        request.ReviewedByUserId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        request.ReviewedAt = DateTime.UtcNow;
        request.AdminRemarks = string.IsNullOrWhiteSpace(dto.AdminRemarks) ? null : dto.AdminRemarks.Trim();
        if (dto.Approve)
        {
            if (tutor != null) tutor.Status = "Approved";
            else if (student != null) student.Status = "Active";
        }

        await _db.SaveChangesAsync();

        // tell the user the decision and the admin's note
        var text = dto.Approve ? "Your account has been restored." : "Your restore request was rejected.";
        if (request.AdminRemarks != null) text += $" Admin note: {request.AdminRemarks}";
        await _notifications.CreateAsync(request.UserId,
            dto.Approve ? "AccountRestoreApproved" : "AccountRestoreRejected",
            dto.Approve ? "Account restored" : "Restore request rejected",
            text.Length > 1000 ? text[..1000] : text,
            $"account-restore:{request.RestoreRequestId}", null);

        return Ok(new { message = dto.Approve ? "Restoration approved." : "Restoration rejected; the account stays blocked." });
    }
}

public sealed class RestoreAppealDto
{
    public string? Email { get; set; }
    public string? Password { get; set; }
    public string? RequestMessage { get; set; }
}

public sealed class RestoreDecisionDto
{
    public bool Approve { get; set; }
    public string? AdminRemarks { get; set; }
}
