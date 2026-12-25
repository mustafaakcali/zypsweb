using System;
using System.Linq;
using System.Web;
using System.Web.Security;

public partial class AdminLoginPage : System.Web.UI.Page
{
    public bool IsSetupMode { get; private set; }

    protected void Page_Load(object sender, EventArgs e)
    {
        ClinicDatabase db = ClinicStore.Load();
        IsSetupMode = !ClinicStore.HasAnyUser(db);

        if (Request.IsAuthenticated && ClinicStore.GetActiveUserRole(db, User.Identity.Name) != null)
        {
            Response.Redirect("~/Admin/Panel.aspx", false);
            Context.ApplicationInstance.CompleteRequest();
            return;
        }

        btnSubmit.Text = IsSetupMode ? "Yönetici Hesabını Oluştur ve Giriş Yap" : "Giriş Yap";

        if (!IsPostBack)
        {
            // Tarayıcının önceki oturumdaki e-postayı doldurmasını önle
            txtEmail.Text = "";
            txtPassword.Text = "";
            txtPasswordConfirm.Text = "";
            hfCsrf.Value = SecurityHelper.EnsureCsrfToken();

            // Geri butonu / önbellek üzerinden eski form verisi gelmesini engelle
            Response.Cache.SetCacheability(HttpCacheability.NoCache);
            Response.Cache.SetNoStore();
            Response.Cache.SetExpires(DateTime.UtcNow.AddDays(-1));
        }
    }

    protected void btnSubmit_Click(object sender, EventArgs e)
    {
        if (!SecurityHelper.VerifyCsrfToken(hfCsrf.Value))
        {
            ShowError("Güvenlik doğrulaması başarısız. Lütfen sayfayı yenileyip tekrar deneyin.");
            return;
        }

        string ip = SecurityHelper.GetClientIp();
        string email = SecurityHelper.SanitizeText(txtEmail.Text, 160).ToLowerInvariant();
        string password = txtPassword.Text ?? "";

        if (!SecurityHelper.IsValidEmail(email))
        {
            ShowError("Lütfen geçerli bir e-posta adresi girin.");
            return;
        }

        ClinicDatabase db = ClinicStore.Load();
        IsSetupMode = !ClinicStore.HasAnyUser(db);

        if (IsSetupMode)
        {
            string confirm = txtPasswordConfirm.Text ?? "";
            string strengthErr = SecurityHelper.ValidatePrimaryAdminPassword(password);
            if (strengthErr != null)
            {
                ShowError(strengthErr);
                return;
            }
            if (password != confirm)
            {
                ShowError("Girilen şifreler birbiriyle eşleşmiyor.");
                return;
            }

            string salt;
            string hash;
            SecurityHelper.HashPassword(password, out salt, out hash);

            AdminUserRecord admin = new AdminUserRecord();
            admin.email = email;
            admin.passwordSalt = salt;
            admin.passwordHash = hash;
            admin.createdAt = DateTime.UtcNow.ToString("o");
            admin.updatedAt = admin.createdAt;
            db.adminUser = admin;

            ClinicStore.AppendAuditLog(db, "ILK_YONETICI_KURULUMU", email, "İlk yönetici hesabı oluşturuldu.", ip);
            ClinicStore.Save(db);

            SignInAndRedirect(email, "admin");
            return;
        }

        string throttleKey = ip + ":" + email;
        int remainingSec;
        if (SecurityHelper.IsLockedOut(throttleKey, out remainingSec))
        {
            int mins = Math.Max(1, (int)Math.Ceiling(remainingSec / 60.0));
            ShowError("Çok fazla hatalı deneme nedeniyle giriş geçici olarak kilitlendi. Yaklaşık " + mins + " dakika sonra tekrar deneyin.");
            return;
        }

        string matchedRole = null;
        string matchedEmail = null;

        if (db.adminUser != null && !string.IsNullOrEmpty(db.adminUser.email) &&
            db.adminUser.email.Trim().ToLowerInvariant() == email)
        {
            if (SecurityHelper.VerifyPassword(password, db.adminUser.passwordSalt, db.adminUser.passwordHash))
            {
                matchedRole = "admin";
                matchedEmail = db.adminUser.email;
            }
        }
        else if (db.users != null)
        {
            PanelUserRecord u = db.users.FirstOrDefault(
                delegate(PanelUserRecord item) { return item != null && item.email != null && item.email.Trim().ToLowerInvariant() == email; });
            if (u != null && SecurityHelper.VerifyPassword(password, u.passwordSalt, u.passwordHash))
            {
                matchedRole = u.role == "admin" ? "admin" : "user";
                matchedEmail = u.email;
            }
        }

        if (matchedRole == null)
        {
            bool locked = SecurityHelper.RecordFailedLogin(throttleKey);
            ClinicStore.AppendAuditLog(db, "BASARISIZ_GIRIS", email, locked ? "5 hatalı deneme sonrası kilitlendi." : "Hatalı e-posta veya şifre.", ip);
            ClinicStore.Save(db);
            txtPassword.Text = "";
            ShowError(locked
                ? "5 hatalı deneme nedeniyle hesap 15 dakika kilitlendi."
                : "E-posta veya şifre hatalı.");
            return;
        }

        SecurityHelper.ClearFailedLogins(throttleKey);
        ClinicStore.AppendAuditLog(db, "BASARILI_GIRIS", matchedEmail, "Yönetim paneline giriş yapıldı (" + matchedRole + ").", ip);
        ClinicStore.Save(db);

        SignInAndRedirect(matchedEmail, matchedRole);
    }

    private void SignInAndRedirect(string email, string role)
    {
        // Oturum sabitleme (session fixation) önlemi için yeni CSRF anahtarı
        Session.Clear();
        Session["__ZIYAPASA_ROLE"] = role;
        SecurityHelper.EnsureCsrfToken();

        FormsAuthenticationTicket ticket = new FormsAuthenticationTicket(
            1,
            email,
            DateTime.Now,
            DateTime.Now.AddMinutes(30),
            false,
            role,
            FormsAuthentication.FormsCookiePath
        );
        string encrypted = FormsAuthentication.Encrypt(ticket);
        HttpCookie cookie = new HttpCookie(FormsAuthentication.FormsCookieName, encrypted);
        cookie.HttpOnly = true;
        cookie.SameSite = SameSiteMode.Strict;
        cookie.Path = FormsAuthentication.FormsCookiePath;
        if (Request.IsSecureConnection) cookie.Secure = true;
        Response.Cookies.Add(cookie);

        txtEmail.Text = "";
        txtPassword.Text = "";

        Response.Redirect("~/Admin/Panel.aspx", false);
        Context.ApplicationInstance.CompleteRequest();
    }

    private void ShowError(string msg)
    {
        lblNotice.Text = SecurityHelper.Encode(msg);
        lblNotice.CssClass = "notice error";
        lblNotice.Visible = true;
    }
}
