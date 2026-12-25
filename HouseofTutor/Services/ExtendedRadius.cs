// [MARYAM-M6] visiting tutor beyond the normal radius: "Urgent Tutor / Double Fee"
using HouseofTutor.Models;
using Microsoft.EntityFrameworkCore;

namespace HouseofTutor.Services;

public static class ExtendedRadius
{
    public const decimal FeeMultiplier = 2m;
    public const double MaxKm = 500;

    public static bool Accepts(Tutor t) =>
        t.TeachingMode == "Visiting" && t.TeachOutsideRadius && t.Radius > 0 && t.MaximumExtendedRadius > t.Radius;

    // true when the distance is outside the normal radius but inside the extended one
    public static bool IsUrgent(Tutor t, double km) => Accepts(t) && km > t.Radius && km <= t.MaximumExtendedRadius;

    // the multiplier agreed when this booking (request group) was made with the tutor
    public static async Task<decimal> ForGroupAsync(HouseofTutorContext db, int tutorId, int? requestGroupId) =>
        requestGroupId == null ? 1m : await db.Requests
            .Where(r => r.TutorId == tutorId && r.RequestGroupId == requestGroupId)
            .MaxAsync(r => r.FeeMultiplier) ?? 1m;

    public static string? Problem(int? radius, double? maximum) =>
        radius is not > 0 ? "Set your normal teaching radius first."
        : maximum == null || !double.IsFinite(maximum.Value) || maximum <= radius ? "The maximum extended radius must be greater than your normal radius."
        : maximum > MaxKm ? $"The maximum extended radius cannot exceed {MaxKm} km."
        : null;
}
