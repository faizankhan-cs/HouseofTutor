// [FRIEND-B3] adapted from the friend's project
using HouseofTutor.Models;

namespace HouseofTutor.Services;

public static class FeeRangeHelper
{
    public const string Visiting = "Visiting";
    public const string NonVisiting = "Non-Visiting";

    public static bool IsVisiting(string? teachingMode) =>
        string.Equals(teachingMode?.Trim(), Visiting, StringComparison.OrdinalIgnoreCase);

    public static bool IsNonVisiting(string? teachingMode) =>
        string.Equals(teachingMode?.Trim(), NonVisiting, StringComparison.OrdinalIgnoreCase);

    public static string Label(string? teachingMode) =>
        IsVisiting(teachingMode) ? Visiting :
        IsNonVisiting(teachingMode) ? NonVisiting : "Tutor";

    private static bool HasPair(decimal? min, decimal? max) => min.HasValue && max.HasValue;

    private static bool IsCompletePair(decimal? min, decimal? max, out decimal lo, out decimal hi)
    {
        lo = min ?? 0;
        hi = max ?? 0;
        return min.HasValue && max.HasValue;
    }

    public static (decimal Min, decimal Max)? EffectiveVisitingRange(Course course)
    {
        if (IsCompletePair(course.VisitingAdminSetMinHourlyRate,
                           course.VisitingAdminSetMaxHourlyRate, out var lo, out var hi))
            return (lo, hi);

        if (IsCompletePair(course.AdminSetMinHourlyRate,
                           course.AdminSetMaxHourlyRate, out lo, out hi))
            return (lo, hi);

        return null;
    }

    public static (decimal Min, decimal Max)? EffectiveNonVisitingRange(Course course)
    {
        if (IsCompletePair(course.NonVisitingAdminSetMinHourlyRate,
                           course.NonVisitingAdminSetMaxHourlyRate, out var lo, out var hi))
            return (lo, hi);

        if (IsCompletePair(course.AdminSetMinHourlyRate,
                           course.AdminSetMaxHourlyRate, out lo, out hi))
            return (lo, hi);

        return null;
    }

    public static (decimal Min, decimal Max)? ResolveApplicableRange(
        Course course, string? teachingMode)
    {
        if (IsVisiting(teachingMode))
            return EffectiveVisitingRange(course);

        if (IsNonVisiting(teachingMode))
            return EffectiveNonVisitingRange(course);

        if (IsCompletePair(course.AdminSetMinHourlyRate,
                           course.AdminSetMaxHourlyRate, out var lo, out var hi))
            return (lo, hi);

        return EffectiveVisitingRange(course) ?? EffectiveNonVisitingRange(course);
    }

    public static string? ValidateFeeRanges(
        decimal? legacyMin, decimal? legacyMax,
        decimal? visitingMin, decimal? visitingMax,
        decimal? nonVisitingMin, decimal? nonVisitingMax)
    {
        var error = ValidatePair(legacyMin, legacyMax,
            "Both legacy minimum and maximum rates must be provided together.");
        if (error != null) return error;

        error = ValidatePair(visitingMin, visitingMax,
            "Both Visiting minimum and maximum rates must be provided together.");
        if (error != null) return error;

        error = ValidatePair(nonVisitingMin, nonVisitingMax,
            "Both Non-Visiting minimum and maximum rates must be provided together.");
        if (error != null) return error;

        if (HasPair(visitingMin, visitingMax) && HasPair(nonVisitingMin, nonVisitingMax))
        {
            if (visitingMin!.Value < nonVisitingMin!.Value ||
                visitingMax!.Value < nonVisitingMax!.Value)
            {
                return "Visiting tutor fee range must be higher than the Non-Visiting tutor fee range.";
            }
        }

        return null;
    }

    private static string? ValidatePair(decimal? min, decimal? max, string pairMessage)
    {
        if (min.HasValue != max.HasValue)
            return pairMessage;

        if (!min.HasValue)
            return null;

        if (min.Value < 0 || max!.Value < 0)
            return "Rates cannot be negative.";

        if (min.Value <= 0 || max.Value <= 0)
            return "Rates must be greater than zero.";

        if (min.Value > max.Value)
            return "Minimum rate cannot be greater than maximum rate.";

        return null;
    }
}
