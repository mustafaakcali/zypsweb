using System;

public partial class IletisimPage : System.Web.UI.Page
{
    public string CurrentLang { get; private set; }
    public string ClinicNameEncoded { get; private set; }
    public string AddressEncoded { get; private set; }
    public string PhoneEncoded { get; private set; }
    public string PhoneDigits { get; private set; }
    public string EmailEncoded { get; private set; }
    public string HoursWeekdaysEncoded { get; private set; }
    public string HoursSaturdayEncoded { get; private set; }
    public string HoursSundayEncoded { get; private set; }
    public string WhatsappHref { get; private set; }

    protected void Page_Load(object sender, EventArgs e)
    {
        CurrentLang = LocalizationHelper.GetCurrentLanguage();
        btnSend.Text = LocalizationHelper.T(CurrentLang, "contact_send");

        ClinicDatabase db = ClinicStore.Load();
        SiteSettings s = db.settings ?? new SiteSettings();

        ClinicNameEncoded = SecurityHelper.Encode(s.clinicName);
        AddressEncoded = SecurityHelper.Encode(string.IsNullOrEmpty(s.city) ? s.address : s.address + ", " + s.city);
        PhoneEncoded = SecurityHelper.Encode(s.phone);
        PhoneDigits = SecurityHelper.Encode(SecurityHelper.SanitizePhoneDigits(s.phone));
        EmailEncoded = SecurityHelper.Encode(s.email);
        HoursWeekdaysEncoded = SecurityHelper.Encode(s.workingHoursWeekdays);
        HoursSaturdayEncoded = SecurityHelper.Encode(s.workingHoursSaturday);
        HoursSundayEncoded = SecurityHelper.Encode(s.workingHoursSunday);

        string waDigits = SecurityHelper.SanitizePhoneDigits(s.whatsappNumber);
        if (string.IsNullOrEmpty(waDigits)) waDigits = "905306468292";
        string greeting = Uri.EscapeDataString(s.whatsappGreeting ?? "");
        WhatsappHref = "https://wa.me/" + waDigits + "?text=" + greeting;

        if (!IsPostBack)
        {
            hfCsrf.Value = SecurityHelper.EnsureCsrfToken();
        }
    }

    protected void btnSend_Click(object sender, EventArgs e)
    {
        if (!SecurityHelper.VerifyCsrfToken(hfCsrf.Value))
        {
            ShowNotice("Güvenlik doğrulaması başarısız. Lütfen sayfayı yenileyip tekrar deneyin.", true);
            return;
        }

        string ip = SecurityHelper.GetClientIp();
        if (!SecurityHelper.CheckRateLimit("contact:" + ip, 8, 600))
        {
            ShowNotice("Çok fazla mesaj gönderildi. Lütfen biraz sonra tekrar deneyin.", true);
            return;
        }

        string name = SecurityHelper.SanitizeText(txtName.Text, 120);
        string phone = SecurityHelper.SanitizeText(txtPhone.Text, 30);
        string email = SecurityHelper.SanitizeText(txtEmail.Text, 160).ToLowerInvariant();
        string subject = SecurityHelper.SanitizeText(txtSubject.Text, 160);
        string message = SecurityHelper.SanitizeText(txtMessage.Text, 1500);

        if (name.Length < 2)
        {
            ShowNotice("Lütfen adınızı ve soyadınızı girin.", true);
            return;
        }
        if (!SecurityHelper.IsValidEmail(email))
        {
            ShowNotice("Lütfen geçerli bir e-posta adresi girin.", true);
            return;
        }
        if (message.Length < 5)
        {
            ShowNotice("Lütfen en az 5 karakterlik bir mesaj yazın.", true);
            return;
        }

        ClinicDatabase db = ClinicStore.Load();
        ContactMessage item = new ContactMessage();
        item.id = Guid.NewGuid().ToString("D");
        item.name = name;
        item.email = email;
        item.phone = phone;
        item.subject = string.IsNullOrEmpty(subject) ? "Genel Bilgi" : subject;
        item.message = message;
        item.isRead = false;
        item.createdAt = DateTime.UtcNow.ToString("o");

        db.contactMessages.Insert(0, item);
        ClinicStore.AppendAuditLog(db, "ILETISIM_MESAJI", name, item.subject, ip);
        ClinicStore.Save(db);

        ShowNotice("Mesajınız başarıyla iletildi. En kısa sürede dönüş yapılacaktır.", false);
        txtName.Text = "";
        txtPhone.Text = "";
        txtEmail.Text = "";
        txtSubject.Text = "";
        txtMessage.Text = "";
    }

    private void ShowNotice(string text, bool isError)
    {
        lblContactNotice.Text = SecurityHelper.Encode(text);
        lblContactNotice.CssClass = isError ? "notice error" : "notice";
        lblContactNotice.Visible = true;
    }

    public string T(string key)
    {
        return SecurityHelper.Encode(LocalizationHelper.T(CurrentLang, key));
    }
}
