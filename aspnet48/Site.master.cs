using System;
using System.Web;

public partial class SiteMaster : System.Web.UI.MasterPage
{
    public string CurrentLang { get; private set; }
    public string CurrentDir { get; private set; }
    public string ClinicNameEncoded { get; private set; }
    public string AddressEncoded { get; private set; }
    public string PhoneEncoded { get; private set; }
    public string EmailEncoded { get; private set; }
    public string HoursWeekdaysEncoded { get; private set; }
    public string HoursSaturdayEncoded { get; private set; }
    public string HoursSundayEncoded { get; private set; }
    public string WhatsappHref { get; private set; }

    protected void Page_Load(object sender, EventArgs e)
    {
        CurrentLang = LocalizationHelper.GetCurrentLanguage();
        CurrentDir = LocalizationHelper.IsRtl(CurrentLang) ? "rtl" : "ltr";

        ClinicDatabase db = ClinicStore.Load();
        SiteSettings s = db.settings;

        ClinicNameEncoded = SecurityHelper.Encode(s.clinicName);
        AddressEncoded = SecurityHelper.Encode(string.IsNullOrEmpty(s.city) ? s.address : s.address + ", " + s.city);
        PhoneEncoded = SecurityHelper.Encode(s.phone);
        EmailEncoded = SecurityHelper.Encode(s.email);
        HoursWeekdaysEncoded = SecurityHelper.Encode(s.workingHoursWeekdays);
        HoursSaturdayEncoded = SecurityHelper.Encode(s.workingHoursSaturday);
        HoursSundayEncoded = SecurityHelper.Encode(s.workingHoursSunday);

        string digits = SecurityHelper.SanitizePhoneDigits(s.whatsappNumber);
        if (string.IsNullOrEmpty(digits)) digits = "905306468292";
        string greeting = Uri.EscapeDataString(s.whatsappGreeting ?? "");
        WhatsappHref = "https://wa.me/" + digits + "?text=" + greeting;
    }

    public string T(string key)
    {
        return SecurityHelper.Encode(LocalizationHelper.T(CurrentLang, key));
    }

    public string NavClass(string pageName)
    {
        string path = Request.AppRelativeCurrentExecutionFilePath ?? "";
        if (path.EndsWith(pageName, StringComparison.OrdinalIgnoreCase)) return "active";
        return "";
    }
}
