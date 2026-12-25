namespace HouseofTutor.Services;

// [FRIEND-B1: Strong password] Used when a new password is chosen.
public static class PasswordRule
{
    public static string? Check(string password)
    {
        if (password.Length < 8 || password.Length > 50)
            return "Password must be 8 to 50 characters long.";
        if (!password.Any(char.IsUpper))
            return "Password must contain at least one capital letter (A-Z).";
        if (!password.Any(char.IsLower))
            return "Password must contain at least one small letter (a-z).";
        if (!password.Any(char.IsDigit))
            return "Password must contain at least one number (0-9).";
        if (!password.Any(c => !char.IsLetterOrDigit(c)))
            return "Password must contain at least one special character (@, #, $, !, etc.).";
        return null;
    }
}
