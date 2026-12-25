// [FRIEND-B3] adapted from the friend's project
using System.Globalization;

namespace HouseofTutor.Services;

public static class Scheduling
{
    public static bool TryRange(string? range, out TimeOnly from, out TimeOnly to)
    {
        from = to = default;
        var parts = (range ?? "").ToLowerInvariant().Replace(" ", "").Replace("–", "-").Split('-');
        if (parts.Length != 2) return false;

        var suffix = parts[1].EndsWith("pm") ? "pm" : parts[1].EndsWith("am") ? "am" : "";
        if (!TryTime(parts[1], out to)) return false;
        var first = parts[0].EndsWith("m") ? parts[0] : parts[0] + suffix;
        if (!TryTime(first, out from)) return false;
        if (from >= to && from.Hour >= 12) from = from.AddHours(-12);
        return from < to;
    }

    private static bool TryTime(string value, out TimeOnly time) =>
        TimeOnly.TryParseExact(value, new[] { "h:mmtt", "htt", "H:mm" },
            CultureInfo.InvariantCulture, DateTimeStyles.None, out time);
}
