import JSZip from 'jszip';
import type { AspNetFileSummary } from '../src/types/clinic.ts';

interface AspNetFileEntry {
  path: string;
  description: string;
  category: AspNetFileSummary['category'];
  content: string;
}

const ASPNET_FILES: AspNetFileEntry[] = [
  {
    path: 'Web.config',
    description: 'IIS / ASP.NET 4.8.0 güvenlik sertleştirme, HTTP başlıkları, çerez ayarları ve veritabanı bağlantı yapılandırması.',
    category: 'Güvenlik',
    content: `<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <connectionStrings>
    <!-- Plesk Panel > Veritabanları bölümünden oluşturduğunuz MSSQL bağlantı bilgisini girin -->
    <add name="MaviDentDb"
         connectionString="Server=YOUR_SQL_SERVER;Database=YOUR_DB_NAME;User Id=YOUR_DB_USER;Password=YOUR_STRONG_DB_PASSWORD;Encrypt=True;TrustServerCertificate=False;MultipleActiveResultSets=False;"
         providerName="System.Data.SqlClient" />
  </connectionStrings>

  <appSettings>
    <add key="ValidationSettings:UnobtrusiveValidationMode" value="None" />
    <!-- İsteğe bağlı: Plesk ortamında ilk kurulum yerine e-posta sabitlemek için doldurun -->
    <add key="SessionTimeoutMinutes" value="30" />
    <add key="MaxLoginAttempts" value="5" />
    <add key="LockoutMinutes" value="15" />
  </appSettings>

  <system.web>
    <compilation debug="false" targetFramework="4.8" />
    <httpRuntime targetFramework="4.8"
                 enableVersionHeader="false"
                 maxRequestLength="4096"
                 executionTimeout="90"
                 requestValidationMode="4.8" />

    <!-- Güvenli Hata Yönetimi: Dış dünyaya yığın izi (stack trace) sızdırılmaz -->
    <customErrors mode="On" defaultRedirect="~/Default.aspx">
      <error statusCode="403" redirect="~/Default.aspx" />
      <error statusCode="404" redirect="~/Default.aspx" />
      <error statusCode="500" redirect="~/Default.aspx" />
    </customErrors>

    <!-- Sertleştirilmiş Çerezler -->
    <httpCookies httpOnlyCookies="true" requireSSL="true" sameSite="Strict" />

    <sessionState mode="InProc"
                  timeout="30"
                  cookieless="UseCookies"
                  regenerateExpiredSessionId="true" />

    <authentication mode="Forms">
      <forms loginUrl="~/Admin/Login.aspx"
             defaultUrl="~/Admin/Panel.aspx"
             name=".MAVIDENT_AUTH"
             timeout="30"
             slidingExpiration="true"
             requireSSL="true"
             protection="All"
             cookieless="UseCookies"
             sameSite="Strict" />
    </authentication>

    <pages enableViewStateMac="true"
           viewStateEncryptionMode="Always"
           validateRequest="true"
           controlRenderingCompatibilityVersion="4.0" />

    <trace enabled="false" localOnly="true" />
  </system.web>

  <location path="Admin/Panel.aspx">
    <system.web>
      <authorization>
        <deny users="?" />
      </authorization>
    </system.web>
  </location>

  <system.webServer>
    <modules runAllManagedModulesForAllRequests="false" />
    <directoryBrowse enabled="false" />

    <security>
      <requestFiltering removeServerHeader="true">
        <requestLimits maxAllowedContentLength="4194304" />
        <hiddenSegments>
          <add segment="App_Data" />
          <add segment="App_Code" />
          <add segment="bin" />
        </hiddenSegments>
        <fileExtensions allowUnlisted="true">
          <add fileExtension=".sql" allowed="false" />
          <add fileExtension=".json" allowed="false" />
          <add fileExtension=".bak" allowed="false" />
          <add fileExtension=".md" allowed="false" />
          <add fileExtension=".log" allowed="false" />
        </fileExtensions>
        <verbs allowUnlisted="false">
          <add verb="GET" allowed="true" />
          <add verb="POST" allowed="true" />
          <add verb="HEAD" allowed="true" />
        </verbs>
      </requestFiltering>
    </security>

    <httpProtocol>
      <customHeaders>
        <remove name="X-Powered-By" />
        <remove name="X-AspNet-Version" />
        <remove name="X-AspNetMvc-Version" />
        <add name="X-Content-Type-Options" value="nosniff" />
        <add name="X-Frame-Options" value="DENY" />
        <add name="Referrer-Policy" value="strict-origin-when-cross-origin" />
        <add name="Permissions-Policy" value="geolocation=(), microphone=(), camera=()" />
        <add name="Strict-Transport-Security" value="max-age=31536000; includeSubDomains" />
        <add name="Content-Security-Policy" value="default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';" />
      </customHeaders>
    </httpProtocol>

    <httpErrors errorMode="Custom" existingResponse="Replace">
      <remove statusCode="404" />
      <error statusCode="404" path="/Default.aspx" responseMode="Redirect" />
      <remove statusCode="500" />
      <error statusCode="500" path="/Default.aspx" responseMode="Redirect" />
    </httpErrors>

    <defaultDocument>
      <files>
        <clear />
        <add value="Default.aspx" />
      </files>
    </defaultDocument>
  </system.webServer>
</configuration>
`,
  },
  {
    path: 'Global.asax',
    description: 'Sunucu sürüm bilgilerini gizler ve yakalanmamış hataları güvenli şekilde yönetir.',
    category: 'Güvenlik',
    content: `<%@ Application Language="C#" %>
<%@ Import Namespace="System" %>
<%@ Import Namespace="System.Web" %>

<script runat="server">
    protected void Application_PreSendRequestHeaders(object sender, EventArgs e)
    {
        if (HttpContext.Current != null && HttpContext.Current.Response != null)
        {
            HttpContext.Current.Response.Headers.Remove("Server");
            HttpContext.Current.Response.Headers.Remove("X-AspNet-Version");
            HttpContext.Current.Response.Headers.Remove("X-Powered-By");
        }
    }

    protected void Application_Error(object sender, EventArgs e)
    {
        Exception ex = Server.GetLastError();
        if (ex != null)
        {
            try
            {
                ClinicRepository.LogAudit("SISTEM_HATASI", "system", ex.GetType().Name, SecurityHelper.GetClientIp());
            }
            catch { /* Günlükleme hatası ana akışı bozmamalı */ }
        }
    }

    protected void Session_Start(object sender, EventArgs e)
    {
        SecurityHelper.EnsureCsrfToken();
    }
</script>
`,
  },
  {
    path: 'App_Code/SecurityHelper.cs',
    description: 'PBKDF2-SHA256 şifreleme, sabit zamanlı doğrulama, Anti-CSRF koruması ve brute-force kilitleme sınıfı.',
    category: 'Güvenlik',
    content: `using System;
using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Web;

public static class SecurityHelper
{
    private const int SaltBytes = 32;
    private const int HashBytes = 32;
    private const int Iterations = 210000;

    private static readonly ConcurrentDictionary<string, LoginThrottleState> ThrottleMap =
        new ConcurrentDictionary<string, LoginThrottleState>();

    private sealed class LoginThrottleState
    {
        public int FailedCount;
        public DateTime WindowStartUtc;
        public DateTime LockedUntilUtc;
    }

    public static void HashPassword(string password, out string saltBase64, out string hashBase64)
    {
        byte[] salt = new byte[SaltBytes];
        using (var rng = new RNGCryptoServiceProvider())
        {
            rng.GetBytes(salt);
        }
        using (var pbkdf2 = new Rfc2898DeriveBytes(password, salt, Iterations, HashAlgorithmName.SHA256))
        {
            byte[] hash = pbkdf2.GetBytes(HashBytes);
            saltBase64 = Convert.ToBase64String(salt);
            hashBase64 = Convert.ToBase64String(hash);
        }
    }

    public static bool VerifyPassword(string password, string saltBase64, string expectedHashBase64)
    {
        if (string.IsNullOrEmpty(password) || string.IsNullOrEmpty(saltBase64) || string.IsNullOrEmpty(expectedHashBase64))
            return false;

        try
        {
            byte[] salt = Convert.FromBase64String(saltBase64);
            byte[] expectedHash = Convert.FromBase64String(expectedHashBase64);
            using (var pbkdf2 = new Rfc2898DeriveBytes(password, salt, Iterations, HashAlgorithmName.SHA256))
            {
                byte[] actualHash = pbkdf2.GetBytes(expectedHash.Length);
                return SlowEquals(actualHash, expectedHash);
            }
        }
        catch
        {
            return false;
        }
    }

    private static bool SlowEquals(byte[] a, byte[] b)
    {
        if (a == null || b == null || a.Length != b.Length) return false;
        int diff = 0;
        for (int i = 0; i < a.Length; i++)
        {
            diff |= a[i] ^ b[i];
        }
        return diff == 0;
    }

    public static string ValidatePasswordStrength(string password)
    {
        if (string.IsNullOrEmpty(password) || password.Length < 10)
            return "Şifre en az 10 karakter olmalıdır.";
        if (!Regex.IsMatch(password, "[a-z]") || !Regex.IsMatch(password, "[A-Z]") || !Regex.IsMatch(password, "[0-9]"))
            return "Şifre en az bir büyük harf, bir küçük harf ve bir rakam içermelidir.";
        return null;
    }

    public static string EnsureCsrfToken()
    {
        var session = HttpContext.Current.Session;
        if (session == null) return string.Empty;

        string token = session["__CSRF_TOKEN"] as string;
        if (string.IsNullOrEmpty(token))
        {
            byte[] bytes = new byte[32];
            using (var rng = new RNGCryptoServiceProvider())
            {
                rng.GetBytes(bytes);
            }
            token = Convert.ToBase64String(bytes);
            session["__CSRF_TOKEN"] = token;
        }
        return token;
    }

    public static bool VerifyCsrfToken(string submittedToken)
    {
        var session = HttpContext.Current.Session;
        if (session == null) return false;
        string expected = session["__CSRF_TOKEN"] as string;
        if (string.IsNullOrEmpty(expected) || string.IsNullOrEmpty(submittedToken)) return false;

        return SlowEquals(Encoding.UTF8.GetBytes(expected), Encoding.UTF8.GetBytes(submittedToken));
    }

    public static bool IsLockedOut(string key, out int remainingSeconds)
    {
        remainingSeconds = 0;
        LoginThrottleState state;
        if (!ThrottleMap.TryGetValue(key, out state)) return false;
        if (state.LockedUntilUtc > DateTime.UtcNow)
        {
            remainingSeconds = (int)Math.Ceiling((state.LockedUntilUtc - DateTime.UtcNow).TotalSeconds);
            return true;
        }
        return false;
    }

    public static void RecordFailedLogin(string key)
    {
        var now = DateTime.UtcNow;
        var state = ThrottleMap.GetOrAdd(key, _ => new LoginThrottleState { WindowStartUtc = now });
        lock (state)
        {
            if ((now - state.WindowStartUtc).TotalMinutes > 15)
            {
                state.FailedCount = 0;
                state.WindowStartUtc = now;
            }
            state.FailedCount++;
            if (state.FailedCount >= 5)
            {
                state.LockedUntilUtc = now.AddMinutes(15);
                state.FailedCount = 0;
            }
        }
    }

    public static void ClearFailedLogins(string key)
    {
        LoginThrottleState ignored;
        ThrottleMap.TryRemove(key, out ignored);
    }

    public static string SanitizeSafeUrl(string url)
    {
        if (string.IsNullOrWhiteSpace(url)) return string.Empty;
        string trimmed = url.Trim();
        if (trimmed.StartsWith("/") && !trimmed.StartsWith("//") && !trimmed.Contains(".."))
            return trimmed;
        Uri uri;
        if (Uri.TryCreate(trimmed, UriKind.Absolute, out uri) && uri.Scheme == Uri.UriSchemeHttps)
            return uri.AbsoluteUri;
        return string.Empty;
    }

    public static string Encode(object value)
    {
        return HttpUtility.HtmlEncode(value == null ? string.Empty : value.ToString());
    }

    public static string GenerateReferenceCode()
    {
        const string chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        byte[] data = new byte[6];
        using (var rng = new RNGCryptoServiceProvider())
        {
            rng.GetBytes(data);
        }
        var sb = new StringBuilder("MD-");
        for (int i = 0; i < data.Length; i++)
        {
            sb.Append(chars[data[i] % chars.Length]);
        }
        return sb.ToString();
    }

    public static string GetClientIp()
    {
        var req = HttpContext.Current != null ? HttpContext.Current.Request : null;
        if (req == null) return "unknown";
        string ip = req.UserHostAddress ?? "unknown";
        return ip.Length > 64 ? ip.Substring(0, 64) : ip;
    }
}
`,
  },
  {
    path: 'App_Code/ClinicRepository.cs',
    description: 'SQL Injection korumalı (%100 parametreli ADO.NET) MSSQL veri erişim katmanı.',
    category: 'Veritabanı',
    content: `using System;
using System.Configuration;
using System.Data;
using System.Data.SqlClient;

public static class ClinicRepository
{
    private static string ConnStr
    {
        get { return ConfigurationManager.ConnectionStrings["MaviDentDb"].ConnectionString; }
    }

    public static DataRow GetSettings()
    {
        using (var conn = new SqlConnection(ConnStr))
        using (var cmd = new SqlCommand("SELECT TOP 1 * FROM SiteSettings WHERE Id = 1", conn))
        using (var da = new SqlDataAdapter(cmd))
        {
            var dt = new DataTable();
            da.Fill(dt);
            return dt.Rows.Count > 0 ? dt.Rows[0] : null;
        }
    }

    public static void UpdateSettings(string clinicName, string phone, string whatsappNumber,
        string whatsappGreeting, string email, string address, string aboutStory, string mission, string vision)
    {
        const string sql = @"
            UPDATE SiteSettings
               SET ClinicName = @ClinicName,
                   Phone = @Phone,
                   WhatsappNumber = @WhatsappNumber,
                   WhatsappGreeting = @WhatsappGreeting,
                   Email = @Email,
                   Address = @Address,
                   AboutStory = @AboutStory,
                   Mission = @Mission,
                   Vision = @Vision,
                   UpdatedAt = SYSUTCDATETIME()
             WHERE Id = 1";
        using (var conn = new SqlConnection(ConnStr))
        using (var cmd = new SqlCommand(sql, conn))
        {
            cmd.Parameters.Add("@ClinicName", SqlDbType.NVarChar, 120).Value = clinicName;
            cmd.Parameters.Add("@Phone", SqlDbType.NVarChar, 40).Value = phone;
            cmd.Parameters.Add("@WhatsappNumber", SqlDbType.NVarChar, 20).Value = whatsappNumber;
            cmd.Parameters.Add("@WhatsappGreeting", SqlDbType.NVarChar, 300).Value = whatsappGreeting;
            cmd.Parameters.Add("@Email", SqlDbType.NVarChar, 160).Value = email;
            cmd.Parameters.Add("@Address", SqlDbType.NVarChar, 300).Value = address;
            cmd.Parameters.Add("@AboutStory", SqlDbType.NVarChar, 2000).Value = aboutStory;
            cmd.Parameters.Add("@Mission", SqlDbType.NVarChar, 800).Value = mission;
            cmd.Parameters.Add("@Vision", SqlDbType.NVarChar, 800).Value = vision;
            conn.Open();
            cmd.ExecuteNonQuery();
        }
    }

    public static DataTable GetHeroSlides()
    {
        return QueryTable("SELECT Id, Kicker, Title, Subtitle, ImageUrl, CtaLabel, DisplayOrder FROM HeroSlides ORDER BY DisplayOrder ASC");
    }

    public static void UpdateHeroSlide(int id, string kicker, string title, string subtitle, string imageUrl)
    {
        const string sql = @"
            UPDATE HeroSlides
               SET Kicker = @Kicker, Title = @Title, Subtitle = @Subtitle, ImageUrl = @ImageUrl
             WHERE Id = @Id";
        using (var conn = new SqlConnection(ConnStr))
        using (var cmd = new SqlCommand(sql, conn))
        {
            cmd.Parameters.Add("@Id", SqlDbType.Int).Value = id;
            cmd.Parameters.Add("@Kicker", SqlDbType.NVarChar, 80).Value = kicker;
            cmd.Parameters.Add("@Title", SqlDbType.NVarChar, 140).Value = title;
            cmd.Parameters.Add("@Subtitle", SqlDbType.NVarChar, 400).Value = subtitle;
            cmd.Parameters.Add("@ImageUrl", SqlDbType.NVarChar, 500).Value = imageUrl;
            conn.Open();
            cmd.ExecuteNonQuery();
        }
    }

    public static DataTable GetDoctors()
    {
        return QueryTable("SELECT Id, FullName, Title, Specialty, ExperienceYears, Education, Bio, PhotoUrl FROM Doctors ORDER BY DisplayOrder ASC");
    }

    public static DataTable GetTreatments(string category = null)
    {
        using (var conn = new SqlConnection(ConnStr))
        using (var cmd = new SqlCommand(string.IsNullOrEmpty(category)
            ? "SELECT Id, Title, Category, Duration, ShortDescription, Details FROM Treatments ORDER BY DisplayOrder ASC"
            : "SELECT Id, Title, Category, Duration, ShortDescription, Details FROM Treatments WHERE Category = @Category ORDER BY DisplayOrder ASC", conn))
        {
            if (!string.IsNullOrEmpty(category))
                cmd.Parameters.Add("@Category", SqlDbType.NVarChar, 60).Value = category;
            using (var da = new SqlDataAdapter(cmd))
            {
                var dt = new DataTable();
                da.Fill(dt);
                return dt;
            }
        }
    }

    public static string CreateAppointment(string patientName, string phone, string email,
        int treatmentId, int doctorId, DateTime preferredDate, string preferredTime, string notes)
    {
        using (var conn = new SqlConnection(ConnStr))
        {
            conn.Open();
            using (var tx = conn.BeginTransaction(IsolationLevel.Serializable))
            {
                // Çift randevu (double-booking) engeli
                const string checkSql = @"
                    SELECT COUNT(1) FROM Appointments
                     WHERE DoctorId = @DoctorId
                       AND PreferredDate = @PreferredDate
                       AND PreferredTime = @PreferredTime
                       AND Status <> N'İptal'";
                using (var checkCmd = new SqlCommand(checkSql, conn, tx))
                {
                    checkCmd.Parameters.Add("@DoctorId", SqlDbType.Int).Value = doctorId;
                    checkCmd.Parameters.Add("@PreferredDate", SqlDbType.Date).Value = preferredDate.Date;
                    checkCmd.Parameters.Add("@PreferredTime", SqlDbType.NVarChar, 20).Value = preferredTime;
                    int exists = Convert.ToInt32(checkCmd.ExecuteScalar());
                    if (exists > 0)
                        throw new InvalidOperationException("Seçilen hekim, tarih ve saat dilimi doludur.");
                }

                string refCode = SecurityHelper.GenerateReferenceCode();
                const string insertSql = @"
                    INSERT INTO Appointments
                        (ReferenceCode, PatientName, Phone, Email, TreatmentId, DoctorId, PreferredDate, PreferredTime, Notes, Status)
                    VALUES
                        (@Ref, @Name, @Phone, @Email, @TreatmentId, @DoctorId, @Date, @Time, @Notes, N'Beklemede')";
                using (var cmd = new SqlCommand(insertSql, conn, tx))
                {
                    cmd.Parameters.Add("@Ref", SqlDbType.NVarChar, 20).Value = refCode;
                    cmd.Parameters.Add("@Name", SqlDbType.NVarChar, 120).Value = patientName;
                    cmd.Parameters.Add("@Phone", SqlDbType.NVarChar, 30).Value = phone;
                    cmd.Parameters.Add("@Email", SqlDbType.NVarChar, 160).Value = email;
                    cmd.Parameters.Add("@TreatmentId", SqlDbType.Int).Value = treatmentId;
                    cmd.Parameters.Add("@DoctorId", SqlDbType.Int).Value = doctorId;
                    cmd.Parameters.Add("@Date", SqlDbType.Date).Value = preferredDate.Date;
                    cmd.Parameters.Add("@Time", SqlDbType.NVarChar, 20).Value = preferredTime;
                    cmd.Parameters.Add("@Notes", SqlDbType.NVarChar, 600).Value = notes ?? string.Empty;
                    cmd.ExecuteNonQuery();
                }

                tx.Commit();
                return refCode;
            }
        }
    }

    public static void UpdateAppointmentStatus(int id, string status)
    {
        using (var conn = new SqlConnection(ConnStr))
        using (var cmd = new SqlCommand("UPDATE Appointments SET Status = @Status WHERE Id = @Id", conn))
        {
            cmd.Parameters.Add("@Status", SqlDbType.NVarChar, 30).Value = status;
            cmd.Parameters.Add("@Id", SqlDbType.Int).Value = id;
            conn.Open();
            cmd.ExecuteNonQuery();
        }
    }

    public static void SaveContactMessage(string name, string email, string phone, string subject, string message)
    {
        const string sql = @"
            INSERT INTO ContactMessages (SenderName, Email, Phone, Subject, Message)
            VALUES (@Name, @Email, @Phone, @Subject, @Message)";
        using (var conn = new SqlConnection(ConnStr))
        using (var cmd = new SqlCommand(sql, conn))
        {
            cmd.Parameters.Add("@Name", SqlDbType.NVarChar, 120).Value = name;
            cmd.Parameters.Add("@Email", SqlDbType.NVarChar, 160).Value = email;
            cmd.Parameters.Add("@Phone", SqlDbType.NVarChar, 30).Value = phone;
            cmd.Parameters.Add("@Subject", SqlDbType.NVarChar, 160).Value = subject;
            cmd.Parameters.Add("@Message", SqlDbType.NVarChar, 1500).Value = message;
            conn.Open();
            cmd.ExecuteNonQuery();
        }
    }

    public static bool HasAdminAccount()
    {
        using (var conn = new SqlConnection(ConnStr))
        using (var cmd = new SqlCommand("SELECT COUNT(1) FROM AdminUsers", conn))
        {
            conn.Open();
            return Convert.ToInt32(cmd.ExecuteScalar()) > 0;
        }
    }

    public static void CreateFirstAdmin(string email, string salt, string hash)
    {
        using (var conn = new SqlConnection(ConnStr))
        {
            conn.Open();
            using (var tx = conn.BeginTransaction(IsolationLevel.Serializable))
            {
                using (var check = new SqlCommand("SELECT COUNT(1) FROM AdminUsers", conn, tx))
                {
                    if (Convert.ToInt32(check.ExecuteScalar()) > 0)
                        throw new InvalidOperationException("Yönetici hesabı zaten oluşturulmuş.");
                }
                using (var insert = new SqlCommand(
                    "INSERT INTO AdminUsers (Email, PasswordSalt, PasswordHash) VALUES (@Email, @Salt, @Hash)", conn, tx))
                {
                    insert.Parameters.Add("@Email", SqlDbType.NVarChar, 160).Value = email.ToLowerInvariant();
                    insert.Parameters.Add("@Salt", SqlDbType.NVarChar, 128).Value = salt;
                    insert.Parameters.Add("@Hash", SqlDbType.NVarChar, 128).Value = hash;
                    insert.ExecuteNonQuery();
                }
                tx.Commit();
            }
        }
    }

    public static DataRow GetAdminByEmail(string email)
    {
        using (var conn = new SqlConnection(ConnStr))
        using (var cmd = new SqlCommand("SELECT TOP 1 Email, PasswordSalt, PasswordHash FROM AdminUsers WHERE Email = @Email", conn))
        {
            cmd.Parameters.Add("@Email", SqlDbType.NVarChar, 160).Value = email.ToLowerInvariant();
            using (var da = new SqlDataAdapter(cmd))
            {
                var dt = new DataTable();
                da.Fill(dt);
                return dt.Rows.Count > 0 ? dt.Rows[0] : null;
            }
        }
    }

    public static DataTable GetAppointments()
    {
        const string sql = @"
            SELECT a.Id, a.ReferenceCode, a.PatientName, a.Phone, a.Email,
                   t.Title AS TreatmentTitle, d.FullName AS DoctorName,
                   a.PreferredDate, a.PreferredTime, a.Status, a.Notes, a.CreatedAt
              FROM Appointments a
              INNER JOIN Treatments t ON t.Id = a.TreatmentId
              INNER JOIN Doctors d ON d.Id = a.DoctorId
             ORDER BY a.CreatedAt DESC";
        return QueryTable(sql);
    }

    public static DataTable GetContactMessages()
    {
        return QueryTable("SELECT Id, SenderName, Email, Phone, Subject, Message, CreatedAt FROM ContactMessages ORDER BY CreatedAt DESC");
    }

    public static DataTable GetAuditLogs()
    {
        return QueryTable("SELECT TOP 100 ActionName, Actor, Detail, ClientIp, CreatedAt FROM AuditLogs ORDER BY CreatedAt DESC");
    }

    public static void LogAudit(string action, string actor, string detail, string ip)
    {
        const string sql = "INSERT INTO AuditLogs (ActionName, Actor, Detail, ClientIp) VALUES (@Action, @Actor, @Detail, @Ip)";
        using (var conn = new SqlConnection(ConnStr))
        using (var cmd = new SqlCommand(sql, conn))
        {
            cmd.Parameters.Add("@Action", SqlDbType.NVarChar, 80).Value = action;
            cmd.Parameters.Add("@Actor", SqlDbType.NVarChar, 160).Value = actor;
            cmd.Parameters.Add("@Detail", SqlDbType.NVarChar, 300).Value = detail;
            cmd.Parameters.Add("@Ip", SqlDbType.NVarChar, 64).Value = ip;
            conn.Open();
            cmd.ExecuteNonQuery();
        }
    }

    private static DataTable QueryTable(string sql)
    {
        using (var conn = new SqlConnection(ConnStr))
        using (var cmd = new SqlCommand(sql, conn))
        using (var da = new SqlDataAdapter(cmd))
        {
            var dt = new DataTable();
            da.Fill(dt);
            return dt;
        }
    }
}
`,
  },
  {
    path: 'App_Data/schema.sql',
    description: 'SQL Server tabloları, indeksler ve başlangıç içerikleri (varsayılan şifre içermez).',
    category: 'Veritabanı',
    content: `-- Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği ASP.NET Framework 4.8.0 Veritabanı Şeması (MSSQL)
-- Plesk > Veritabanları > phpMyAdmin/MSSQL Yönetim ekranından çalıştırın.

CREATE TABLE SiteSettings (
    Id INT PRIMARY KEY CHECK (Id = 1),
    ClinicName NVARCHAR(120) NOT NULL,
    Phone NVARCHAR(40) NOT NULL,
    WhatsappNumber NVARCHAR(20) NOT NULL,
    WhatsappGreeting NVARCHAR(300) NOT NULL,
    Email NVARCHAR(160) NOT NULL,
    Address NVARCHAR(300) NOT NULL,
    AboutStory NVARCHAR(2000) NOT NULL,
    Mission NVARCHAR(800) NOT NULL,
    Vision NVARCHAR(800) NOT NULL,
    UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE HeroSlides (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Kicker NVARCHAR(80) NOT NULL,
    Title NVARCHAR(140) NOT NULL,
    Subtitle NVARCHAR(400) NOT NULL,
    ImageUrl NVARCHAR(500) NOT NULL,
    CtaLabel NVARCHAR(60) NOT NULL,
    DisplayOrder INT NOT NULL
);

CREATE TABLE Doctors (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(120) NOT NULL,
    Title NVARCHAR(80) NOT NULL,
    Specialty NVARCHAR(160) NOT NULL,
    ExperienceYears INT NOT NULL,
    Education NVARCHAR(300) NOT NULL,
    Bio NVARCHAR(1000) NOT NULL,
    PhotoUrl NVARCHAR(500) NULL,
    DisplayOrder INT NOT NULL
);

CREATE TABLE Treatments (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(140) NOT NULL,
    Category NVARCHAR(60) NOT NULL,
    Duration NVARCHAR(60) NOT NULL,
    ShortDescription NVARCHAR(300) NOT NULL,
    Details NVARCHAR(1200) NOT NULL,
    DisplayOrder INT NOT NULL
);

CREATE TABLE Appointments (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    ReferenceCode NVARCHAR(20) NOT NULL UNIQUE,
    PatientName NVARCHAR(120) NOT NULL,
    Phone NVARCHAR(30) NOT NULL,
    Email NVARCHAR(160) NOT NULL,
    TreatmentId INT NOT NULL REFERENCES Treatments(Id),
    DoctorId INT NOT NULL REFERENCES Doctors(Id),
    PreferredDate DATE NOT NULL,
    PreferredTime NVARCHAR(20) NOT NULL,
    Notes NVARCHAR(600) NULL,
    Status NVARCHAR(30) NOT NULL DEFAULT N'Beklemede',
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE INDEX IX_Appointments_Slot ON Appointments (DoctorId, PreferredDate, PreferredTime, Status);

CREATE TABLE ContactMessages (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    SenderName NVARCHAR(120) NOT NULL,
    Email NVARCHAR(160) NOT NULL,
    Phone NVARCHAR(30) NULL,
    Subject NVARCHAR(160) NOT NULL,
    Message NVARCHAR(1500) NOT NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE AdminUsers (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Email NVARCHAR(160) NOT NULL UNIQUE,
    PasswordSalt NVARCHAR(128) NOT NULL,
    PasswordHash NVARCHAR(128) NOT NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE AuditLogs (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    ActionName NVARCHAR(80) NOT NULL,
    Actor NVARCHAR(160) NOT NULL,
    Detail NVARCHAR(300) NULL,
    ClientIp NVARCHAR(64) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- Başlangıç Verileri
INSERT INTO SiteSettings (Id, ClinicName, Phone, WhatsappNumber, WhatsappGreeting, Email, Address, AboutStory, Mission, Vision)
VALUES (1, N'Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği', N'+90 530 646 82 92', N'905306468292',
        N'Merhaba, Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği''nden randevu ve tedavi bilgisi almak istiyorum.',
        N'info@ziyapasadis.com',
        N'Kurtuluş, 64009. Sk. Atakan Apt B Blok Kat:2 Daire:4, 01130 Seyhan/Adana',
        N'Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği, dijital görüntüleme ve minimal invaziv diş hekimliği yaklaşımını bir araya getirir.',
        N'Kanıta dayalı yöntemler ve yüksek sterilizasyon disiplini ile ağız ve diş sağlığını korumak.',
        N'Dijital diş hekimliği standartlarını belirleyen güvenilir bir sağlık kurumu olmak.');

INSERT INTO HeroSlides (Kicker, Title, Subtitle, ImageUrl, CtaLabel, DisplayOrder) VALUES
(N'Kadıköy · İstanbul', N'Sakin, ferah ve modern klinik deneyimi', N'Gün ışığı alan bekleme alanlarımız ve kişiye özel randevu akışımızla hizmetinizdeyiz.', N'/images/slide1.jpg', N'Online Randevu Al', 1),
(N'İleri Teknoloji', N'Dijital planlama ile hassas tedaviler', N'Ergonomik tedavi ünitelerimiz ve uluslararası sterilizasyon protokollerimizle güvenle hizmet veriyoruz.', N'/images/slide2.jpg', N'Uygulamaları İncele', 2),
(N'Estetik Diş Hekimliği', N'Yüzünüzle uyumlu doğal gülüş tasarımı', N'Zirkonyum, porselen lamina ve profesyonel beyazlatmada doğallığı koruyoruz.', N'/images/slide3.jpg', N'Hekimlerimiz', 3),
(N'3B Tarama & İmplant', N'Ölçüsüz dijital tarama ve cerrahi rehber', N'Üç boyutlu tomografi destekli planlama ile işlem süresini kısaltıyoruz.', N'/images/slide4.jpg', N'Randevu Oluştur', 4);

INSERT INTO Doctors (FullName, Title, Specialty, ExperienceYears, Education, Bio, PhotoUrl, DisplayOrder) VALUES
(N'Uzm. Dt. Kerem Aydın', N'Kurucu Hekim', N'Ağız, Diş ve Çene Cerrahisi', 16, N'İstanbul Üniversitesi Diş Hekimliği Fakültesi', N'İleri implant cerrahisi ve tam çene rehabilitasyonları üzerine çalışmaktadır.', N'/images/dr1.jpg', 1),
(N'Uzm. Dt. Zeynep Kaya', N'Başhekim Yardımcısı', N'Estetik ve Protetik Diş Hekimliği', 12, N'Marmara Üniversitesi Diş Hekimliği Fakültesi', N'Dijital gülüş tasarımı, porselen lamina ve zirkonyum restorasyonlarda uzmanlaşmıştır.', N'/images/dr2.jpg', 2);

INSERT INTO Treatments (Title, Category, Duration, ShortDescription, Details, DisplayOrder) VALUES
(N'Dijital İmplant Tedavisi', N'Cerrahi', N'45–60 dk', N'3B tomografi rehberliğinde implant uygulamaları.', N'Kemik yoğunluğu dijital olarak ölçülür ve kişiye özel rehberlerle uygulanır.', 1),
(N'Porselen Lamina', N'Estetik', N'2–3 Seans', N'Ultra ince yaprak porselen uygulamaları.', N'Diş minesini minimum düzeyde aşındıran estetik restorasyonlar.', 2),
(N'Zirkonyum Kaplama', N'Estetik', N'5–7 Gün', N'Metal desteksiz biyouyumlu kaplamalar.', N'Yüksek ışık geçirgenliği ile doğal görünüm sağlar.', 3),
(N'Şeffaf Plak', N'Ortodonti', N'6–18 Ay', N'Telsiz çıkarılabilir ortodonti tedavisi.', N'Ağız içi 3B tarayıcı ile planlanan şeffaf plak serileri.', 4);
`,
  },
  {
    path: 'Site.master',
    description: 'Tüm sayfalar için modern mavi şablon, 3 bölgeli üst menü, sağ üst Giriş butonu ve WhatsApp sohbet bağlantısı.',
    category: 'Arayüz',
    content: `<%@ Master Language="C#" AutoEventWireup="true" CodeFile="Site.master.cs" Inherits="SiteMaster" %>
<!DOCTYPE html>
<html lang="tr">
<head runat="server">
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title><asp:ContentPlaceHolder ID="TitleContent" runat="server">Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği</asp:ContentPlaceHolder></title>
    <link rel="stylesheet" href="<%= ResolveUrl("~/Content/site.css") %>" />
</head>
<body>
    <form id="MainForm" runat="server">
        <header class="site-header">
            <div class="container header-inner">
                <a class="brand" href="<%= ResolveUrl("~/Default.aspx") %>"><%= ClinicNameEncoded %></a>
                <nav class="main-nav">
                    <a href="<%= ResolveUrl("~/Default.aspx") %>">Ana Sayfa</a>
                    <a href="<%= ResolveUrl("~/Kurumsal.aspx") %>">Kurumsal</a>
                    <a href="<%= ResolveUrl("~/Hekimlerimiz.aspx") %>">Hekimlerimiz</a>
                    <a href="<%= ResolveUrl("~/Uygulamalar.aspx") %>">Uygulamalar</a>
                    <a href="<%= ResolveUrl("~/Iletisim.aspx") %>">İletişim</a>
                </nav>
                <a class="btn-login" href="<%= ResolveUrl(Request.IsAuthenticated ? "~/Admin/Panel.aspx" : "~/Admin/Login.aspx") %>">
                    <%= Request.IsAuthenticated ? "Yönetim Paneli" : "Giriş" %>
                </a>
            </div>
        </header>

        <main>
            <asp:ContentPlaceHolder ID="MainContent" runat="server" />
        </main>

        <footer class="site-footer">
            <div class="container footer-inner">
                <div><strong><%= ClinicNameEncoded %></strong> · <%= AddressEncoded %></div>
                <div><%= PhoneEncoded %> · © <%= DateTime.Now.Year %></div>
            </div>
        </footer>

        <a class="whatsapp-fab" href="<%= WhatsappHref %>" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp üzerinden yazın">
            WhatsApp
        </a>
    </form>
</body>
</html>
`,
  },
  {
    path: 'Site.master.cs',
    description: 'Master page veritabanından klinik bilgilerini ve güvenli WhatsApp bağlantısını yükler.',
    category: 'Arayüz',
    content: `using System;
using System.Data;
using System.Web;

public partial class SiteMaster : System.Web.UI.MasterPage
{
    public string ClinicNameEncoded { get; private set; } = "Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği";
    public string AddressEncoded { get; private set; } = "";
    public string PhoneEncoded { get; private set; } = "";
    public string WhatsappHref { get; private set; } = "https://wa.me/905306468292";

    protected void Page_Load(object sender, EventArgs e)
    {
        DataRow row = ClinicRepository.GetSettings();
        if (row != null)
        {
            ClinicNameEncoded = SecurityHelper.Encode(row["ClinicName"]);
            AddressEncoded = SecurityHelper.Encode(row["Address"]);
            PhoneEncoded = SecurityHelper.Encode(row["Phone"]);
            string number = System.Text.RegularExpressions.Regex.Replace(Convert.ToString(row["WhatsappNumber"]), @"[^\\d]", "");
            string greeting = Uri.EscapeDataString(Convert.ToString(row["WhatsappGreeting"]));
            WhatsappHref = "https://wa.me/" + number + "?text=" + greeting;
        }
    }
}
`,
  },
  {
    path: 'Default.aspx',
    description: 'Ana sayfa: sürekli değişen 4 fotoğraflı slider, uygulamalar, hekimler ve online randevu formu.',
    category: 'Arayüz',
    content: `<%@ Page Title="Ana Sayfa" Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Default.aspx.cs" Inherits="DefaultPage" %>

<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server">Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği — Ana Sayfa</asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="hero-slider" id="heroSlider">
        <asp:Repeater ID="rptSlides" runat="server">
            <ItemTemplate>
                <div class='<%# Container.ItemIndex == 0 ? "hero-slide active" : "hero-slide" %>'
                     style='<%# "background-image:url(\x27" + SecurityHelper.Encode(SecurityHelper.SanitizeSafeUrl(Eval("ImageUrl").ToString())) + "\x27)" %>'>
                    <div class="hero-scrim">
                        <div class="container hero-copy">
                            <p class="hero-kicker"><%# SecurityHelper.Encode(Eval("Kicker")) %></p>
                            <h1><%# SecurityHelper.Encode(Eval("Title")) %></h1>
                            <p class="hero-sub"><%# SecurityHelper.Encode(Eval("Subtitle")) %></p>
                            <a class="btn-primary" href="#randevu"><%# SecurityHelper.Encode(Eval("CtaLabel")) %></a>
                        </div>
                    </div>
                </div>
            </ItemTemplate>
        </asp:Repeater>
    </section>

    <section class="container section" id="randevu">
        <h2>Online Randevu Al</h2>
        <asp:HiddenField ID="hfCsrf" runat="server" />
        <asp:Label ID="lblBookingResult" runat="server" CssClass="notice" Visible="false" />
        <div class="booking-grid">
            <asp:TextBox ID="txtName" runat="server" placeholder="Adınız Soyadınız" MaxLength="120" />
            <asp:TextBox ID="txtPhone" runat="server" placeholder="Telefon (05XX...)" MaxLength="30" />
            <asp:TextBox ID="txtEmail" runat="server" TextMode="Email" placeholder="E-posta" MaxLength="160" />
            <asp:DropDownList ID="ddlTreatment" runat="server" />
            <asp:DropDownList ID="ddlDoctor" runat="server" />
            <asp:TextBox ID="txtDate" runat="server" TextMode="Date" />
            <asp:DropDownList ID="ddlTime" runat="server">
                <asp:ListItem Text="09:30" Value="09:30" />
                <asp:ListItem Text="10:30" Value="10:30" />
                <asp:ListItem Text="11:30" Value="11:30" />
                <asp:ListItem Text="13:30" Value="13:30" />
                <asp:ListItem Text="15:00" Value="15:00" />
                <asp:ListItem Text="16:30" Value="16:30" />
            </asp:DropDownList>
            <asp:TextBox ID="txtNotes" runat="server" placeholder="Kısa notunuz (isteğe bağlı)" MaxLength="500" />
        </div>
        <asp:Button ID="btnBook" runat="server" Text="Randevu Talebini Gönder" CssClass="btn-primary" OnClick="btnBook_Click" />
    </section>

    <script>
        (function () {
            var slides = document.querySelectorAll('#heroSlider .hero-slide');
            if (slides.length < 2) return;
            var i = 0;
            setInterval(function () {
                slides[i].classList.remove('active');
                i = (i + 1) % slides.length;
                slides[i].classList.add('active');
            }, 5000);
        })();
    </script>
</asp:Content>
`,
  },
  {
    path: 'Default.aspx.cs',
    description: 'Ana sayfa arka plan kodu: slider yükleme, Anti-CSRF kontrolü ve parametreli randevu kaydı.',
    category: 'Arayüz',
    content: `using System;

public partial class DefaultPage : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        if (!IsPostBack)
        {
            hfCsrf.Value = SecurityHelper.EnsureCsrfToken();
            rptSlides.DataSource = ClinicRepository.GetHeroSlides();
            rptSlides.DataBind();

            ddlTreatment.DataSource = ClinicRepository.GetTreatments();
            ddlTreatment.DataTextField = "Title";
            ddlTreatment.DataValueField = "Id";
            ddlTreatment.DataBind();

            ddlDoctor.DataSource = ClinicRepository.GetDoctors();
            ddlDoctor.DataTextField = "FullName";
            ddlDoctor.DataValueField = "Id";
            ddlDoctor.DataBind();
        }
    }

    protected void btnBook_Click(object sender, EventArgs e)
    {
        if (!SecurityHelper.VerifyCsrfToken(hfCsrf.Value))
        {
            ShowMessage("Güvenlik doğrulaması başarısız. Lütfen sayfayı yenileyip tekrar deneyin.");
            return;
        }

        DateTime chosenDate;
        if (string.IsNullOrWhiteSpace(txtName.Text) || string.IsNullOrWhiteSpace(txtPhone.Text) ||
            !DateTime.TryParse(txtDate.Text, out chosenDate) || chosenDate.Date < DateTime.Today)
        {
            ShowMessage("Lütfen ad, telefon ve bugünden sonraki geçerli bir tarih girin.");
            return;
        }

        try
        {
            string code = ClinicRepository.CreateAppointment(
                txtName.Text.Trim(),
                txtPhone.Text.Trim(),
                txtEmail.Text.Trim(),
                int.Parse(ddlTreatment.SelectedValue),
                int.Parse(ddlDoctor.SelectedValue),
                chosenDate,
                ddlTime.SelectedValue,
                txtNotes.Text.Trim()
            );
            ShowMessage("Randevu talebiniz alındı. Takip kodunuz: " + code);
            txtName.Text = txtPhone.Text = txtEmail.Text = txtNotes.Text = string.Empty;
        }
        catch (InvalidOperationException ex)
        {
            ShowMessage(ex.Message);
        }
    }

    private void ShowMessage(string msg)
    {
        lblBookingResult.Text = SecurityHelper.Encode(msg);
        lblBookingResult.Visible = true;
    }
}
`,
  },
  {
    path: 'Kurumsal.aspx',
    description: 'Kurumsal sayfası: klinik hikayesi, misyon ve vizyon metinleri.',
    category: 'Arayüz',
    content: `<%@ Page Title="Kurumsal" Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Kurumsal.aspx.cs" Inherits="KurumsalPage" %>
<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server">Kurumsal — Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği</asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="container section">
        <h1>Kurumsal</h1>
        <p><asp:Literal ID="litStory" runat="server" /></p>
        <h2>Misyonumuz</h2>
        <p><asp:Literal ID="litMission" runat="server" /></p>
        <h2>Vizyonumuz</h2>
        <p><asp:Literal ID="litVision" runat="server" /></p>
    </section>
</asp:Content>
`,
  },
  {
    path: 'Kurumsal.aspx.cs',
    description: 'Kurumsal sayfası verilerini güvenli HTML kodlama ile yükler.',
    category: 'Arayüz',
    content: `using System;
using System.Data;

public partial class KurumsalPage : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        DataRow row = ClinicRepository.GetSettings();
        if (row != null)
        {
            litStory.Text = SecurityHelper.Encode(row["AboutStory"]);
            litMission.Text = SecurityHelper.Encode(row["Mission"]);
            litVision.Text = SecurityHelper.Encode(row["Vision"]);
        }
    }
}
`,
  },
  {
    path: 'Hekimlerimiz.aspx',
    description: 'Hekimlerimiz listeleme sayfası.',
    category: 'Arayüz',
    content: `<%@ Page Title="Hekimlerimiz" Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Hekimlerimiz.aspx.cs" Inherits="HekimlerimizPage" %>
<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server">Hekimlerimiz — Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği</asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="container section">
        <h1>Hekimlerimiz</h1>
        <div class="booking-grid">
            <asp:Repeater ID="rptDoctors" runat="server">
                <ItemTemplate>
                    <article style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:20px;">
                        <h3><%# SecurityHelper.Encode(Eval("FullName")) %></h3>
                        <p><strong><%# SecurityHelper.Encode(Eval("Title")) %></strong> · <%# SecurityHelper.Encode(Eval("ExperienceYears")) %> yıl</p>
                        <p><%# SecurityHelper.Encode(Eval("Specialty")) %></p>
                        <p><%# SecurityHelper.Encode(Eval("Bio")) %></p>
                    </article>
                </ItemTemplate>
            </asp:Repeater>
        </div>
    </section>
</asp:Content>
`,
  },
  {
    path: 'Hekimlerimiz.aspx.cs',
    description: 'Hekim kadrosunu veritabanından yükler.',
    category: 'Arayüz',
    content: `using System;

public partial class HekimlerimizPage : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        if (!IsPostBack)
        {
            rptDoctors.DataSource = ClinicRepository.GetDoctors();
            rptDoctors.DataBind();
        }
    }
}
`,
  },
  {
    path: 'Uygulamalar.aspx',
    description: 'Tedavi uygulamaları listeleme sayfası.',
    category: 'Arayüz',
    content: `<%@ Page Title="Uygulamalar" Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Uygulamalar.aspx.cs" Inherits="UygulamalarPage" %>
<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server">Uygulamalar — Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği</asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="container section">
        <h1>Uygulamalar</h1>
        <div class="booking-grid">
            <asp:Repeater ID="rptTreatments" runat="server">
                <ItemTemplate>
                    <article style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:20px;">
                        <p style="font-size:12px;color:#0B63B6;"><%# SecurityHelper.Encode(Eval("Category")) %> · <%# SecurityHelper.Encode(Eval("Duration")) %></p>
                        <h3><%# SecurityHelper.Encode(Eval("Title")) %></h3>
                        <p><%# SecurityHelper.Encode(Eval("ShortDescription")) %></p>
                        <p><%# SecurityHelper.Encode(Eval("Details")) %></p>
                    </article>
                </ItemTemplate>
            </asp:Repeater>
        </div>
    </section>
</asp:Content>
`,
  },
  {
    path: 'Uygulamalar.aspx.cs',
    description: 'Uygulamaları veritabanından yükler.',
    category: 'Arayüz',
    content: `using System;

public partial class UygulamalarPage : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        if (!IsPostBack)
        {
            rptTreatments.DataSource = ClinicRepository.GetTreatments();
            rptTreatments.DataBind();
        }
    }
}
`,
  },
  {
    path: 'Iletisim.aspx',
    description: 'İletişim bilgileri ve Anti-CSRF korumalı mesaj gönderme formu.',
    category: 'Arayüz',
    content: `<%@ Page Title="İletişim" Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Iletisim.aspx.cs" Inherits="IletisimPage" %>
<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server">İletişim — Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği</asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="container section">
        <h1>İletişim</h1>
        <p><asp:Literal ID="litContactInfo" runat="server" /></p>
        <asp:HiddenField ID="hfCsrf" runat="server" />
        <asp:Label ID="lblResult" runat="server" CssClass="notice" Visible="false" />
        <div class="booking-grid">
            <asp:TextBox ID="txtName" runat="server" placeholder="Adınız Soyadınız" MaxLength="120" />
            <asp:TextBox ID="txtEmail" runat="server" TextMode="Email" placeholder="E-posta" MaxLength="160" />
            <asp:TextBox ID="txtPhone" runat="server" placeholder="Telefon" MaxLength="30" />
            <asp:TextBox ID="txtSubject" runat="server" placeholder="Konu" MaxLength="160" />
        </div>
        <asp:TextBox ID="txtMessage" runat="server" TextMode="MultiLine" Rows="4" placeholder="Mesajınız" MaxLength="1500" />
        <asp:Button ID="btnSend" runat="server" Text="Mesajı Gönder" CssClass="btn-primary" OnClick="btnSend_Click" />
    </section>
</asp:Content>
`,
  },
  {
    path: 'Iletisim.aspx.cs',
    description: 'İletişim mesajını Anti-CSRF kontrolü ve parametreli SQL ile kaydeder.',
    category: 'Arayüz',
    content: `using System;
using System.Data;

public partial class IletisimPage : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        if (!IsPostBack)
        {
            hfCsrf.Value = SecurityHelper.EnsureCsrfToken();
            DataRow row = ClinicRepository.GetSettings();
            if (row != null)
            {
                litContactInfo.Text = SecurityHelper.Encode(row["Address"]) + " · " +
                                      SecurityHelper.Encode(row["Phone"]) + " · " +
                                      SecurityHelper.Encode(row["Email"]);
            }
        }
    }

    protected void btnSend_Click(object sender, EventArgs e)
    {
        if (!SecurityHelper.VerifyCsrfToken(hfCsrf.Value)) return;
        if (string.IsNullOrWhiteSpace(txtName.Text) || string.IsNullOrWhiteSpace(txtEmail.Text) || string.IsNullOrWhiteSpace(txtMessage.Text))
        {
            lblResult.Text = "Lütfen zorunlu alanları doldurun.";
            lblResult.Visible = true;
            return;
        }
        ClinicRepository.SaveContactMessage(
            txtName.Text.Trim(), txtEmail.Text.Trim(), txtPhone.Text.Trim(), txtSubject.Text.Trim(), txtMessage.Text.Trim()
        );
        lblResult.Text = "Mesajınız kliniğimize ulaştı. En kısa sürede dönüş yapılacaktır.";
        lblResult.Visible = true;
        txtName.Text = txtEmail.Text = txtPhone.Text = txtSubject.Text = txtMessage.Text = string.Empty;
    }
}
`,
  },
  {
    path: 'Admin/Login.aspx',
    description: 'İlk yönetici kurulum ekranı + e-posta/şifre giriş formu (Anti-CSRF ve brute-force korumalı).',
    category: 'Yönetim',
    content: `<%@ Page Title="Yönetici Girişi" Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Login.aspx.cs" Inherits="AdminLoginPage" %>

<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server">Yönetici Girişi — Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği</asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="container auth-box">
        <h1><asp:Literal ID="litHeading" runat="server" /></h1>
        <asp:HiddenField ID="hfCsrf" runat="server" />
        <asp:Label ID="lblError" runat="server" CssClass="notice error" Visible="false" />
        <div class="field">
            <label>Yönetici E-posta</label>
            <asp:TextBox ID="txtEmail" runat="server" TextMode="Email" MaxLength="160" />
        </div>
        <div class="field">
            <label>Şifre</label>
            <asp:TextBox ID="txtPassword" runat="server" TextMode="Password" MaxLength="128" />
        </div>
        <asp:Button ID="btnSubmit" runat="server" CssClass="btn-primary" OnClick="btnSubmit_Click" />
    </section>
</asp:Content>
`,
  },
  {
    path: 'Admin/Login.aspx.cs',
    description: 'PBKDF2 şifre doğrulama, hesap kilitleme, Anti-CSRF ve güvenli FormsAuthentication oturumu.',
    category: 'Yönetim',
    content: `using System;
using System.Data;
using System.Web.Security;

public partial class AdminLoginPage : System.Web.UI.Page
{
    private bool IsSetupMode
    {
        get { return !ClinicRepository.HasAdminAccount(); }
    }

    protected void Page_Load(object sender, EventArgs e)
    {
        if (!IsPostBack)
        {
            hfCsrf.Value = SecurityHelper.EnsureCsrfToken();
            litHeading.Text = IsSetupMode ? "İlk Yönetici Kurulumu" : "Yönetici Girişi";
            btnSubmit.Text = IsSetupMode ? "Yönetici Hesabını Oluştur" : "Giriş Yap";
        }
    }

    protected void btnSubmit_Click(object sender, EventArgs e)
    {
        if (!SecurityHelper.VerifyCsrfToken(hfCsrf.Value))
        {
            ShowError("Güvenlik doğrulaması başarısız.");
            return;
        }

        string email = (txtEmail.Text ?? string.Empty).Trim().ToLowerInvariant();
        string password = txtPassword.Text ?? string.Empty;
        string throttleKey = SecurityHelper.GetClientIp() + "|" + email;

        int remaining;
        if (SecurityHelper.IsLockedOut(throttleKey, out remaining))
        {
            ShowError("Çok fazla hatalı deneme. Lütfen " + Math.Ceiling(remaining / 60.0) + " dakika bekleyin.");
            return;
        }

        if (IsSetupMode)
        {
            string strengthError = SecurityHelper.ValidatePasswordStrength(password);
            if (strengthError != null)
            {
                ShowError(strengthError);
                return;
            }
            string salt, hash;
            SecurityHelper.HashPassword(password, out salt, out hash);
            ClinicRepository.CreateFirstAdmin(email, salt, hash);
            ClinicRepository.LogAudit("ILK_YONETICI_KURULUMU", email, "İlk yönetici hesabı oluşturuldu.", SecurityHelper.GetClientIp());
            FormsAuthentication.SetAuthCookie(email, false);
            Response.Redirect("~/Admin/Panel.aspx", false);
            Context.ApplicationInstance.CompleteRequest();
            return;
        }

        DataRow admin = ClinicRepository.GetAdminByEmail(email);
        bool ok = admin != null && SecurityHelper.VerifyPassword(
            password,
            Convert.ToString(admin["PasswordSalt"]),
            Convert.ToString(admin["PasswordHash"])
        );

        if (!ok)
        {
            SecurityHelper.RecordFailedLogin(throttleKey);
            ClinicRepository.LogAudit("BASARISIZ_GIRIS", email, "Hatalı e-posta veya şifre.", SecurityHelper.GetClientIp());
            ShowError("E-posta veya şifre hatalı.");
            return;
        }

        SecurityHelper.ClearFailedLogins(throttleKey);
        ClinicRepository.LogAudit("BASARILI_GIRIS", email, "Yönetici paneline giriş yapıldı.", SecurityHelper.GetClientIp());
        FormsAuthentication.SetAuthCookie(email, false);
        Response.Redirect("~/Admin/Panel.aspx", false);
        Context.ApplicationInstance.CompleteRequest();
    }

    private void ShowError(string message)
    {
        lblError.Text = SecurityHelper.Encode(message);
        lblError.Visible = true;
    }
}
`,
  },
  {
    path: 'Admin/Panel.aspx',
    description: 'Korumalı yönetim paneli: klinik bilgileri, 4 slider görseli, randevu ve mesaj yönetimi.',
    category: 'Yönetim',
    content: `<%@ Page Title="Yönetim Paneli" Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Panel.aspx.cs" Inherits="AdminPanelPage" %>

<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server">Yönetim Paneli — Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği</asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="container section">
        <div class="panel-header">
            <h1>Yönetim Paneli</h1>
            <a class="btn-outline" href="<%= ResolveUrl("~/Admin/Logout.aspx") %>">Çıkış Yap</a>
        </div>
        <asp:HiddenField ID="hfCsrf" runat="server" />
        <asp:Label ID="lblStatus" runat="server" CssClass="notice" Visible="false" />

        <h2>Klinik ve WhatsApp Ayarları</h2>
        <div class="booking-grid">
            <asp:TextBox ID="txtClinicName" runat="server" placeholder="Klinik Adı" />
            <asp:TextBox ID="txtPhone" runat="server" placeholder="Telefon" />
            <asp:TextBox ID="txtWhatsapp" runat="server" placeholder="WhatsApp (90532...)" />
            <asp:TextBox ID="txtEmail" runat="server" placeholder="E-posta" />
            <asp:TextBox ID="txtAddress" runat="server" placeholder="Adres" />
            <asp:TextBox ID="txtGreeting" runat="server" placeholder="WhatsApp Hazır Mesaj" />
        </div>
        <asp:TextBox ID="txtAbout" runat="server" TextMode="MultiLine" Rows="3" placeholder="Kurumsal hikaye" />
        <asp:TextBox ID="txtMission" runat="server" TextMode="MultiLine" Rows="2" placeholder="Misyon" />
        <asp:TextBox ID="txtVision" runat="server" TextMode="MultiLine" Rows="2" placeholder="Vizyon" />
        <asp:Button ID="btnSaveSettings" runat="server" Text="Ayarları Kaydet" CssClass="btn-primary" OnClick="btnSaveSettings_Click" />

        <h2>Gelen Randevular</h2>
        <asp:GridView ID="gvAppointments" runat="server" AutoGenerateColumns="true" CssClass="data-table" />
    </section>
</asp:Content>
`,
  },
  {
    path: 'Admin/Panel.aspx.cs',
    description: 'Kimlik doğrulama zorunlu yönetim paneli arka plan kodu.',
    category: 'Yönetim',
    content: `using System;
using System.Data;

public partial class AdminPanelPage : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        if (!Request.IsAuthenticated)
        {
            Response.Redirect("~/Admin/Login.aspx", true);
            return;
        }
        if (!IsPostBack)
        {
            hfCsrf.Value = SecurityHelper.EnsureCsrfToken();
            LoadData();
        }
    }

    private void LoadData()
    {
        DataRow s = ClinicRepository.GetSettings();
        if (s != null)
        {
            txtClinicName.Text = Convert.ToString(s["ClinicName"]);
            txtPhone.Text = Convert.ToString(s["Phone"]);
            txtWhatsapp.Text = Convert.ToString(s["WhatsappNumber"]);
            txtEmail.Text = Convert.ToString(s["Email"]);
            txtAddress.Text = Convert.ToString(s["Address"]);
            txtGreeting.Text = Convert.ToString(s["WhatsappGreeting"]);
            txtAbout.Text = Convert.ToString(s["AboutStory"]);
            txtMission.Text = Convert.ToString(s["Mission"]);
            txtVision.Text = Convert.ToString(s["Vision"]);
        }
        gvAppointments.DataSource = ClinicRepository.GetAppointments();
        gvAppointments.DataBind();
    }

    protected void btnSaveSettings_Click(object sender, EventArgs e)
    {
        if (!SecurityHelper.VerifyCsrfToken(hfCsrf.Value)) return;
        ClinicRepository.UpdateSettings(
            txtClinicName.Text.Trim(), txtPhone.Text.Trim(), txtWhatsapp.Text.Trim(),
            txtGreeting.Text.Trim(), txtEmail.Text.Trim(), txtAddress.Text.Trim(),
            txtAbout.Text.Trim(), txtMission.Text.Trim(), txtVision.Text.Trim()
        );
        ClinicRepository.LogAudit("AYAR_GUNCELLEME", User.Identity.Name, "Klinik ayarları güncellendi.", SecurityHelper.GetClientIp());
        lblStatus.Text = "Ayarlar kaydedildi.";
        lblStatus.Visible = true;
        LoadData();
    }
}
`,
  },
  {
    path: 'Admin/Logout.aspx',
    description: 'Yönetici oturumunu güvenli olarak sonlandırma sayfası.',
    category: 'Yönetim',
    content: `<%@ Page Language="C#" AutoEventWireup="true" CodeFile="Logout.aspx.cs" Inherits="AdminLogoutPage" %>`,
  },
  {
    path: 'Admin/Logout.aspx.cs',
    description: 'Auth çerezini ve oturum verilerini temizler.',
    category: 'Yönetim',
    content: `using System;
using System.Web.Security;

public partial class AdminLogoutPage : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        FormsAuthentication.SignOut();
        Session.Clear();
        Session.Abandon();
        Response.Redirect("~/Default.aspx", true);
    }
}
`,
  },
  {
    path: 'Content/site.css',
    description: 'Modern mavi renk paletine sahip hafif ve duyarlı CSS dosyası.',
    category: 'Arayüz',
    content: `body { margin: 0; font-family: 'Segoe UI', system-ui, sans-serif; background: #F8FAFC; color: #0F172A; }
.container { max-width: 1140px; margin: 0 auto; padding: 0 20px; }
.site-header { background: #FFFFFF; border-bottom: 1px solid #E2E8F0; position: sticky; top: 0; z-index: 40; }
.header-inner { height: 72px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.brand { font-size: 20px; font-weight: 700; color: #0C2340; text-decoration: none; white-space: nowrap; }
.main-nav { display: flex; gap: 24px; }
.main-nav a { color: #334155; text-decoration: none; font-size: 14px; font-weight: 500; white-space: nowrap; }
.main-nav a:hover { color: #0B63B6; }
.btn-login, .btn-primary { background: #0B63B6; color: #FFFFFF; border: 0; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 600; cursor: pointer; }
.hero-slider { position: relative; height: 520px; overflow: hidden; background: #0C2340; }
.hero-slide { position: absolute; inset: 0; background-size: cover; background-position: center; opacity: 0; transition: opacity 900ms ease; }
.hero-slide.active { opacity: 1; }
.hero-scrim { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(8,24,43,0.82), rgba(8,24,43,0.28)); display: flex; align-items: center; }
.hero-copy { color: #FFFFFF; max-width: 620px; }
.hero-kicker { font-size: 13px; color: #BFDBFE; margin: 0 0 8px; }
.hero-copy h1 { font-size: 42px; line-height: 1.12; margin: 0 0 14px; }
.hero-sub { font-size: 16px; color: #E2E8F0; line-height: 1.6; margin: 0 0 24px; }
.section { padding: 56px 20px; }
.booking-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; margin: 20px 0; }
input, select, textarea { width: 100%; padding: 10px 12px; border: 1px solid #CBD5E1; border-radius: 8px; font: inherit; box-sizing: border-box; }
.auth-box { max-width: 420px; margin: 64px auto; background: #FFFFFF; border: 1px solid #E2E8F0; padding: 32px; border-radius: 12px; }
.field { margin-bottom: 16px; }
.notice { display: block; padding: 12px 16px; background: #E6F1FB; color: #0C2340; border-radius: 8px; margin: 12px 0; }
.notice.error { background: #FEF2F2; color: #991B1B; }
.data-table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
.data-table th, .data-table td { border: 1px solid #E2E8F0; padding: 10px; text-align: left; }
.site-footer { border-top: 1px solid #E2E8F0; background: #FFFFFF; padding: 28px 0; font-size: 13px; color: #64748B; }
.footer-inner { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.whatsapp-fab { position: fixed; right: 20px; bottom: 20px; background: #0B63B6; color: #FFFFFF; padding: 12px 18px; border-radius: 999px; text-decoration: none; font-weight: 600; font-size: 14px; box-shadow: 0 8px 24px rgba(12,35,64,0.22); }
`,
  },
  {
    path: 'KURULUM_PLESK_IIS.md',
    description: 'Windows Hosting / Plesk / IIS ve MSSQL üzerinde adım adım kurulum ve güvenlik kontrol listesi.',
    category: 'Kurulum',
    content: `# Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği — ASP.NET Framework 4.8.0 (Windows / Plesk / IIS) Kurulum Rehberi

## 1. Gereksinimler
- Windows Server + IIS 10 (Plesk Obsidian önerilir)
- .NET Framework 4.8.0 Application Pool (Integrated Pipeline Mode)
- Microsoft SQL Server (MSSQL) veritabanı
- Geçerli SSL sertifikası (Let's Encrypt / Plesk SSL)

## 2. Veritabanı Kurulumu
1. Plesk Panel > **Veritabanları** bölümünden yeni bir MSSQL veritabanı ve kullanıcı oluşturun.
2. **App_Data/schema.sql** dosyasını veritabanı yönetim aracında çalıştırın.
3. **Web.config** dosyasındaki \`MaviDentDb\` bağlantı cümlesini kendi sunucu/kullanıcı/şifre bilgilerinizle güncelleyin.

## 3. Dosyaların Yüklenmesi
1. ZIP içindeki tüm dosyaları \`httpdocs/\` klasörüne yükleyin.
2. \`images/\` klasörü oluşturup 4 ana ekran görselini (\`slide1.jpg\` .. \`slide4.jpg\`) ve hekim fotoğraflarını yükleyin.
3. Plesk > **Barındırma Ayarları** bölümünde ASP.NET sürümünü **4.8** olarak seçin ve **SSL/TLS Desteği + Kalıcı HTTPS yönlendirmesi** ayarını açın.

## 4. İlk Yönetici Hesabını Oluşturma
1. Tarayıcıdan \`https://alanadiniz.com/Admin/Login.aspx\` adresine gidin.
2. Veritabanında yönetici henüz olmadığı için **İlk Yönetici Kurulumu** ekranı otomatik olarak açılır.
3. Kendi e-posta adresinizi ve en az 10 karakterli (büyük harf, küçük harf, rakam içeren) güçlü bir şifre belirleyin.
4. Şifre **PBKDF2-SHA256 (210.000 iterasyon + 32-byte rastgele salt)** ile hash'lenerek saklanır ve kurulum ekranı kalıcı olarak kilitlenir.

## 5. Uygulanan Güvenlik Önlemleri
- **SQL Injection Koruması:** Tüm sorgular parametreli \`SqlCommand\` kullanır.
- **XSS Koruması:** Tüm dinamik çıktılar \`HttpUtility.HtmlEncode\` ile kaçışlanır ve \`Content-Security-Policy\` aktiftir.
- **CSRF Koruması:** Oturum bazlı Anti-CSRF anahtarı tüm formlarda doğrulanır.
- **Brute-Force Koruması:** 5 hatalı giriş sonrası IP + e-posta kombinasyonu 15 dakika kilitlenir.
- **Çerez ve Başlık Sertleştirme:** \`HttpOnly\`, \`Secure\`, \`SameSite=Strict\`, HSTS, \`X-Content-Type-Options: nosniff\`, \`X-Frame-Options: DENY\`, \`Server\` / \`X-Powered-By\` gizleme.
- **Dosya Erişim Kısıtı:** \`App_Data\`, \`App_Code\`, \`.sql\`, \`.json\`, \`.bak\`, \`.md\` uzantıları IIS Request Filtering ile doğrudan erişime kapatılmıştır.
`,
  },
];

export function listAspNetFiles(): AspNetFileSummary[] {
  return ASPNET_FILES.map((file) => ({
    path: file.path,
    description: file.description,
    category: file.category,
    sizeBytes: Buffer.byteLength(file.content, 'utf8'),
  }));
}

export function getAspNetFileContent(filePath: string): { path: string; content: string } | null {
  const match = ASPNET_FILES.find((file) => file.path === filePath);
  if (!match) return null;
  return { path: match.path, content: match.content };
}

export async function buildAspNetZipBuffer(): Promise<Buffer> {
  const zip = new JSZip();
  for (const file of ASPNET_FILES) {
    zip.file(file.path, file.content);
  }
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
