// [FRIEND-B2] reads the start time out of class time text such as "5:00-6:00 pm"
using System.Globalization;
using System.Text.RegularExpressions;

namespace HouseofTutor.Services
{
    public static class ClassTimeHelper
    {
        private static readonly string[] DayNames =
        {
            "sunday", "monday", "tuesday", "wednesday",
            "thursday", "friday", "saturday"
        };

        private static readonly string[] DayPrefixes =
            new[]
            {
                "sunday", "monday", "tuesday", "wednesday",
                "thursday", "friday", "saturday",
                "thurs", "tues", "weds", "thur",
                "sun", "mon", "tue", "wed", "thu", "fri", "sat",
                "m", "t", "w", "r", "f", "s", "u"
            }
            .OrderByDescending(p => p.Length)
            .ToArray();

        private static readonly Dictionary<string, DayOfWeek> SingleLetterDays =
            new(StringComparer.OrdinalIgnoreCase)
            {
                ["m"] = DayOfWeek.Monday,
                ["t"] = DayOfWeek.Tuesday,
                ["w"] = DayOfWeek.Wednesday,
                ["r"] = DayOfWeek.Thursday,
                ["f"] = DayOfWeek.Friday,
                ["s"] = DayOfWeek.Saturday,
                ["u"] = DayOfWeek.Sunday
            };

        public static bool TryGetClassStart(
            DateOnly? classDate,
            string? time,
            string? day,
            DateTime now,
            out DateTime classStart)
        {
            classStart = default;

            if (string.IsNullOrWhiteSpace(time))
                return false;

            if (!TryParseStartTime(time, out var startTime))
                return false;

            DateOnly date;

            if (classDate.HasValue)
            {
                date = classDate.Value;
            }
            else
            {
                var next = NextDateOfDay(day, now, startTime);

                if (next == null)
                    return false;

                date = next.Value;
            }

            classStart = date.ToDateTime(startTime);
            return true;
        }

        public static bool TryParseStartTime(string raw, out TimeOnly startTime)
        {
            startTime = default;

            if (string.IsNullOrWhiteSpace(raw))
                return false;

            var t = raw.Trim();

            t = t.Replace('\u2013', '-')   // en dash
                 .Replace('\u2014', '-')   // em dash
                 .Replace('\u2212', '-');  // minus sign

            t = Regex.Replace(
                t,
                @"([ap])\s*\.\s*m\s*\.?",
                "$1m",
                RegexOptions.IgnoreCase);

            t = Regex.Replace(
                t,
                @"\s+(to|through|till)\s+",
                "-",
                RegexOptions.IgnoreCase);

            t = StripDayPrefix(t);

            if (string.IsNullOrWhiteSpace(t))
                return false;

            var range = t.Split('-', StringSplitOptions.TrimEntries);

            var startToken = range[0];

            if (HasMeridiem(startToken))
            {
                return TryParseTimeToken(startToken, out startTime);
            }

            if (!TryParseTimeToken(startToken, out var start))
                return false;

            string? meridiem = null;

            if (range.Length > 1)
            {
                if (range[1].EndsWith("pm", StringComparison.OrdinalIgnoreCase))
                    meridiem = "PM";
                else if (range[1].EndsWith("am", StringComparison.OrdinalIgnoreCase))
                    meridiem = "AM";
            }

            if (meridiem != null)
            {
                if (meridiem == "PM" && start.Hour < 12)
                    start = start.AddHours(12);
                else if (meridiem == "AM" && start.Hour == 12)
                    start = new TimeOnly(0, start.Minute);

                if (range.Length > 1 &&
                    TryParseTimeToken(range[1], out var end) &&
                    start >= end)
                {
                    start = start.Hour < 12
                        ? start.AddHours(12)    // "11:00-12:00 am" -> 11 PM
                        : start.AddHours(-12);  // "11:00-12:00 pm" -> 11 AM
                }
            }

            startTime = start;
            return true;
        }

        private static bool TryParseTimeToken(string token, out TimeOnly result)
        {
            result = default;

            if (string.IsNullOrWhiteSpace(token))
                return false;

            token = Regex.Replace(token, @"\s*:\s*", ":").Trim();

            if (TimeOnly.TryParse(
                    token,
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out result))
            {
                return true;
            }

            var shortAmPm = Regex.Match(
                token,
                @"^(\d{1,2})\s*(am|pm)$",
                RegexOptions.IgnoreCase);

            if (shortAmPm.Success &&
                int.TryParse(shortAmPm.Groups[1].Value, out var hh) &&
                hh >= 0 && hh <= 12)
            {
                var fixedToken =
                    $"{hh:00}:00 {shortAmPm.Groups[2].Value.ToLower()}";

                if (TimeOnly.TryParse(
                        fixedToken,
                        CultureInfo.InvariantCulture,
                        DateTimeStyles.None,
                        out result))
                {
                    return true;
                }
            }

            if (token.Length <= 2 &&
                int.TryParse(token, out var bareHour) &&
                bareHour >= 0 && bareHour <= 23)
            {
                if (TimeOnly.TryParse(
                        $"{bareHour:00}:00",
                        CultureInfo.InvariantCulture,
                        DateTimeStyles.None,
                        out result))
                {
                    return true;
                }
            }

            if (token.Contains('.'))
            {
                var fixedToken = Regex.Replace(
                    token,
                    @"(?<=\d)\.(?=\d)",
                    ":");

                if (TimeOnly.TryParse(
                        fixedToken,
                        CultureInfo.InvariantCulture,
                        DateTimeStyles.None,
                        out result))
                {
                    return true;
                }
            }

            result = default;
            return false;
        }

        private static string StripDayPrefix(string t)
        {
            foreach (var prefix in DayPrefixes)
            {
                if (t.Length < prefix.Length ||
                    !t.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
                {
                    continue;
                }

                if (t.Length > prefix.Length && char.IsLetter(t[prefix.Length]))
                    continue;

                t = t.Substring(prefix.Length);
                break;
            }

            return t.TrimStart(' ', '\t', ',', '.');
        }

        private static DateOnly? NextDateOfDay(
            string? day,
            DateTime after,
            TimeOnly startTime)
        {
            if (string.IsNullOrWhiteSpace(day))
                return null;

            var wanted = day.Trim();

            for (int i = 0; i < 8; i++)
            {
                var candidate = DateOnly.FromDateTime(after).AddDays(i);

                if (!DayMatches(wanted, candidate.DayOfWeek))
                    continue;

                if (candidate.ToDateTime(startTime) > after)
                    return candidate;
            }

            return null;
        }

        private static bool DayMatches(string wanted, DayOfWeek dow)
        {
            wanted = wanted.Trim().Trim('.', ',').ToLowerInvariant();

            if (wanted.Length == 0)
                return false;

            var full = DayNames[(int)dow];

            if (wanted == full)
                return true;

            if (wanted.Length == 1)
            {
                return SingleLetterDays.TryGetValue(wanted, out var mapped) &&
                       mapped == dow;
            }

            if (full.StartsWith(wanted, StringComparison.Ordinal))
                return true;

            if (wanted.StartsWith(full, StringComparison.Ordinal))
                return true;

            return false;
        }

        private static bool HasMeridiem(string token) =>
            token.EndsWith("am", StringComparison.OrdinalIgnoreCase) ||
            token.EndsWith("pm", StringComparison.OrdinalIgnoreCase);
    }
}
