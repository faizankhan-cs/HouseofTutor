// [FRIEND-B5] a blocked or rejected account is refused on every request, not only at login
using System.Security.Claims;
using HouseofTutor.Models;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Services;

public sealed class AccountStatusMiddleware
{
    private readonly RequestDelegate _next;

    public AccountStatusMiddleware(RequestDelegate next) => _next = next;

    public async Task InvokeAsync(HttpContext context, HouseofTutorContext db)
    {
        var role = context.User.FindFirstValue(ClaimTypes.Role);
        if ((role == "Student" || role == "Tutor") &&
            !context.Request.Path.StartsWithSegments("/api/Auth") &&
            int.TryParse(context.User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
        {
            var status = role == "Tutor"
                ? await db.Tutors.Where(t => t.UserId == userId).Select(t => t.Status).FirstOrDefaultAsync()
                : await db.Students.Where(s => s.UserId == userId).Select(s => s.Status).FirstOrDefaultAsync();

            if (status == "Blocked" || status == "Rejected")
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                await context.Response.WriteAsJsonAsync(new
                {
                    message = $"Your account is {status.ToLower()}. Contact the admin.",
                    accountStatus = status
                });
                return;
            }
        }

        await _next(context);
    }
}
