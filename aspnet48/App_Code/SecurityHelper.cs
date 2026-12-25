using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Web;

public static class SecurityHelper
{
    private const int Pbkdf2Iterations = 210000;
    private const int SaltBytes = 32;
    private const int HashBytes = 32;
    private const string CsrfSessionKey = "__ZIYAPASA_CSRF";

    private static readonly ConcurrentDictionary<string, List<DateTime>> FailedAttempts =
        new ConcurrentDictionary<string, List<DateTime>>();
    private static readonly ConcurrentDictionary<string, DateTime> Lockouts =
        new ConcurrentDictionary<string, DateTime>();
    private static readonly ConcurrentDictionary<string, List<DateTime>> RateBuckets =
        new ConcurrentDictionary<string, List<DateTime>>();

    private static readonly Regex EmailRegex =
        new Regex(@"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$", RegexOptions.Compiled);
    private static readonly Regex DateRegex =
        new Regex(@"^\d{4}-\d{2}-\d{2}$", RegexOptions.Compiled);

    public static string Encode(object value)
    {
        return HttpUtility.HtmlEncode(Convert.ToString(value ?? ""));
    }

    public static string SanitizeText(string value, int maxLength)
    {
        if (string.IsNullOrEmpty(value)) return "";
        StringBuilder sb = new StringBuilder(value.Length);
        for (int i = 0; i < value.Length; i++)
        {
            char c = value[i];
            if (c >= 0x20 || c == '\n' || c == '\r' || c == '\t')
            {
                if (c != 0x7F)
                {
                    sb.Append(c);
                }
            }
        }
        string cleaned = sb.ToString().Trim();
        if (cleaned.Length > maxLength)
        {
            cleaned = cleaned.Substring(0, maxLength);
        }
        return cleaned;
    }

    public static string SanitizePhoneDigits(string value)
    {
        if (string.IsNullOrEmpty(value)) return "";
        string digits = Regex.Replace(value, @"[^\d]", "");
        if (digits.Length > 15) digits = digits.Substring(0, 15);
        return digits;
    }

    public static bool IsValidEmail(string email)
    {
        if (string.IsNullOrEmpty(email) || email.Length > 160) return false;
        return EmailRegex.IsMatch(email);
    }

    public static bool IsValidPhone(string phone)
    {
        string digits = SanitizePhoneDigits(phone);
        return digits.Length >= 10 && digits.Length <= 15;
    }

    public static bool IsValidDateYmd(string value)
    {
        if (string.IsNullOrEmpty(value) || !DateRegex.IsMatch(value)) return false;
        DateTime parsed;
        if (!DateTime.TryParseExact(value, "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture,
            System.Globalization.DateTimeStyles.None, out parsed))
        {
            return false;
        }
        DateTime today = DateTime.Today;
        return parsed >= today && parsed <= today.AddDays(180);
    }

    public static string SanitizeSafeUrl(string url)
    {
        if (string.IsNullOrEmpty(url)) return "";
        string trimmed = url.Trim();
        if (trimmed.Length > 500) return "";
        if (trimmed.StartsWith("~/") || trimmed.StartsWith("/"))
        {
            if (trimmed.StartsWith("//") || trimmed.Contains("..") || trimmed.Contains("\\"))
            {
                return "";
            }
            return trimmed;
        }
        Uri parsed;
        if (Uri.TryCreate(trimmed, UriKind.Absolute, out parsed))
        {
            if (parsed.Scheme == Uri.UriSchemeHttps)
            {
                return parsed.ToString();
            }
        }
        return "";
    }

    public static string ValidatePrimaryAdminPassword(string password)
    {
        if (string.IsNullOrEmpty(password) || password.Length < 10)
        {
            return "Şifre en az 10 karakter olmalıdır.";
        }
        if (password.Length > 128)
        {
            return "Şifre en fazla 128 karakter olabilir.";
        }
        bool hasLower = false;
        bool hasUpper = false;
        bool hasDigit = false;
        for (int i = 0; i < password.Length; i++)
        {
            char c = password[i];
            if (char.IsLower(c)) hasLower = true;
            else if (char.IsUpper(c)) hasUpper = true;
            else if (char.IsDigit(c)) hasDigit = true;
        }
        if (!hasLower || !hasUpper || !hasDigit)
        {
            return "Şifre en az bir büyük harf, bir küçük harf ve bir rakam içermelidir.";
        }
        return null;
    }

    public static string ValidatePanelUserPassword(string password)
    {
        if (string.IsNullOrEmpty(password))
        {
            return "Lütfen bir şifre girin.";
        }
        if (password.Length > 128)
        {
            return "Şifre en fazla 128 karakter olabilir.";
        }
        return null;
    }

    public static void HashPassword(string password, out string saltBase64, out string hashBase64)
    {
        byte[] salt = new byte[SaltBytes];
        using (RNGCryptoServiceProvider rng = new RNGCryptoServiceProvider())
        {
            rng.GetBytes(salt);
        }
        using (Rfc2898DeriveBytes pbkdf2 = new Rfc2898DeriveBytes(password, salt, Pbkdf2Iterations, HashAlgorithmName.SHA256))
        {
            byte[] hash = pbkdf2.GetBytes(HashBytes);
            saltBase64 = Convert.ToBase64String(salt);
            hashBase64 = Convert.ToBase64String(hash);
        }
    }

    public static bool VerifyPassword(string password, string saltBase64, string expectedHashBase64)
    {
        if (string.IsNullOrEmpty(password) || string.IsNullOrEmpty(saltBase64) || string.IsNullOrEmpty(expectedHashBase64))
        {
            return false;
        }
        try
        {
            byte[] salt = Convert.FromBase64String(saltBase64);
            byte[] expected = Convert.FromBase64String(expectedHashBase64);
            using (Rfc2898DeriveBytes pbkdf2 = new Rfc2898DeriveBytes(password, salt, Pbkdf2Iterations, HashAlgorithmName.SHA256))
            {
                byte[] actual = pbkdf2.GetBytes(expected.Length);
                return FixedTimeEquals(actual, expected);
            }
        }
        catch
        {
            return false;
        }
    }

    public static bool FixedTimeEquals(byte[] a, byte[] b)
    {
        if (a == null || b == null || a.Length != b.Length) return false;
        int diff = 0;
        for (int i = 0; i < a.Length; i++)
        {
            diff |= a[i] ^ b[i];
        }
        return diff == 0;
    }

    public static string EnsureCsrfToken()
    {
        HttpContext ctx = HttpContext.Current;
        if (ctx == null || ctx.Session == null) return "";
        string existing = ctx.Session[CsrfSessionKey] as string;
        if (!string.IsNullOrEmpty(existing)) return existing;

        byte[] bytes = new byte[32];
        using (RNGCryptoServiceProvider rng = new RNGCryptoServiceProvider())
        {
            rng.GetBytes(bytes);
        }
        string token = Convert.ToBase64String(bytes);
        ctx.Session[CsrfSessionKey] = token;
        return token;
    }

    public static bool VerifyCsrfToken(string submittedToken)
    {
        HttpContext ctx = HttpContext.Current;
        if (ctx == null || ctx.Session == null || string.IsNullOrEmpty(submittedToken)) return false;
        string expected = ctx.Session[CsrfSessionKey] as string;
        if (string.IsNullOrEmpty(expected)) return false;
        return FixedTimeEquals(Encoding.UTF8.GetBytes(submittedToken), Encoding.UTF8.GetBytes(expected));
    }

    public static string GetClientIp()
    {
        HttpContext ctx = HttpContext.Current;
        if (ctx == null || ctx.Request == null) return "unknown";
        string forwarded = ctx.Request.Headers["X-Forwarded-For"];
        if (!string.IsNullOrEmpty(forwarded))
        {
            string first = forwarded.Split(',')[0].Trim();
            if (first.Length > 64) first = first.Substring(0, 64);
            return first;
        }
        string addr = ctx.Request.UserHostAddress ?? "unknown";
        if (addr.Length > 64) addr = addr.Substring(0, 64);
        return addr;
    }

    public static bool CheckRateLimit(string key, int maxRequests, int windowSeconds)
    {
        DateTime now = DateTime.UtcNow;
        DateTime cutoff = now.AddSeconds(-windowSeconds);
        List<DateTime> bucket = RateBuckets.GetOrAdd(key, delegate { return new List<DateTime>(); });
        lock (bucket)
        {
            bucket.RemoveAll(delegate(DateTime ts) { return ts < cutoff; });
            if (bucket.Count >= maxRequests)
            {
                return false;
            }
            bucket.Add(now);
            return true;
        }
    }

    public static bool IsLockedOut(string key, out int remainingSeconds)
    {
        remainingSeconds = 0;
        DateTime until;
        if (!Lockouts.TryGetValue(key, out until)) return false;
        int sec = (int)Math.Ceiling((until - DateTime.UtcNow).TotalSeconds);
        if (sec <= 0)
        {
            DateTime removed;
            Lockouts.TryRemove(key, out removed);
            return false;
        }
        remainingSeconds = sec;
        return true;
    }

    public static bool RecordFailedLogin(string key)
    {
        DateTime now = DateTime.UtcNow;
        DateTime cutoff = now.AddMinutes(-15);
        List<DateTime> bucket = FailedAttempts.GetOrAdd(key, delegate { return new List<DateTime>(); });
        lock (bucket)
        {
            bucket.RemoveAll(delegate(DateTime ts) { return ts < cutoff; });
            bucket.Add(now);
            if (bucket.Count >= 5)
            {
                Lockouts[key] = now.AddMinutes(15);
                bucket.Clear();
                return true;
            }
            return false;
        }
    }

    public static void ClearFailedLogins(string key)
    {
        List<DateTime> removedList;
        FailedAttempts.TryRemove(key, out removedList);
        DateTime removedDate;
        Lockouts.TryRemove(key, out removedDate);
    }

    public static string ResolveSafeChildPath(string baseDir, string childName)
    {
        if (string.IsNullOrEmpty(baseDir) || string.IsNullOrEmpty(childName)) return null;
        string normalizedBase = Path.GetFullPath(baseDir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar) + Path.DirectorySeparatorChar;
        string resolved = Path.GetFullPath(Path.Combine(normalizedBase, childName));
        if (!resolved.StartsWith(normalizedBase, StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }
        return resolved;
    }

    public static string DetectImageExtension(byte[] buffer)
    {
        if (buffer == null || buffer.Length < 12) return null;
        // JPEG
        if (buffer[0] == 0xFF && buffer[1] == 0xD8 && buffer[2] == 0xFF) return ".jpg";
        // PNG
        if (buffer[0] == 0x89 && buffer[1] == 0x50 && buffer[2] == 0x4E && buffer[3] == 0x47 &&
            buffer[4] == 0x0D && buffer[5] == 0x0A && buffer[6] == 0x1A && buffer[7] == 0x0A)
        {
            return ".png";
        }
        // WebP
        if (buffer[0] == 'R' && buffer[1] == 'I' && buffer[2] == 'F' && buffer[3] == 'F' &&
            buffer[8] == 'W' && buffer[9] == 'E' && buffer[10] == 'B' && buffer[11] == 'P')
        {
            return ".webp";
        }
        return null;
    }

    public static string SaveUploadedImage(HttpPostedFile file, out string error)
    {
        error = null;
        if (file == null || file.ContentLength <= 0)
        {
            error = "Lütfen bir görsel dosyası seçin.";
            return null;
        }
        if (file.ContentLength > 2 * 1024 * 1024)
        {
            error = "Görsel boyutu en fazla 2 MB olabilir.";
            return null;
        }

        byte[] bytes = new byte[file.ContentLength];
        using (BinaryReader br = new BinaryReader(file.InputStream))
        {
            bytes = br.ReadBytes(file.ContentLength);
        }

        string ext = DetectImageExtension(bytes);
        if (string.IsNullOrEmpty(ext))
        {
            error = "Yalnızca gerçek JPG, PNG veya WebP görselleri yüklenebilir.";
            return null;
        }

        string filename = Guid.NewGuid().ToString("D") + ext;
        string uploadsRoot = ClinicStore.GetUploadsDirectory();
        string targetPath = ResolveSafeChildPath(uploadsRoot, filename);
        if (string.IsNullOrEmpty(targetPath))
        {
            error = "Geçersiz dosya yolu.";
            return null;
        }

        File.WriteAllBytes(targetPath, bytes);
        return "~/Uploads.ashx?f=" + filename;
    }

    public static string GenerateReferenceCode()
    {
        const string chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        byte[] rnd = new byte[6];
        using (RNGCryptoServiceProvider rng = new RNGCryptoServiceProvider())
        {
            rng.GetBytes(rnd);
        }
        StringBuilder sb = new StringBuilder("ZP-");
        for (int i = 0; i < rnd.Length; i++)
        {
            sb.Append(chars[rnd[i] % chars.Length]);
        }
        return sb.ToString();
    }

    public static string GetDoctorInitials(string name)
    {
        if (string.IsNullOrEmpty(name)) return "DR";
        string cleaned = Regex.Replace(name, @"(Uzm\.|Dt\.|Dr\.|Prof\.|Doç\.)", "", RegexOptions.IgnoreCase).Trim();
        string[] parts = cleaned.Split(new char[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length == 0) return "DR";
        if (parts.Length == 1) return parts[0].Substring(0, Math.Min(2, parts[0].Length)).ToUpperInvariant();
        return (parts[0][0].ToString() + parts[1][0].ToString()).ToUpperInvariant();
    }
}
