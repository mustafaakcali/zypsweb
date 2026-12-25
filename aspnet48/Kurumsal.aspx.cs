using System;

public partial class KurumsalPage : System.Web.UI.Page
{
    public string CurrentLang { get; private set; }
    public string ClinicNameEncoded { get; private set; }
    public string AboutHeadlineEncoded { get; private set; }
    public string AboutStoryEncoded { get; private set; }
    public string MissionEncoded { get; private set; }
    public string VisionEncoded { get; private set; }
    public string SterilizationNoteEncoded { get; private set; }
    public string EmailEncoded { get; private set; }

    protected void Page_Load(object sender, EventArgs e)
    {
        CurrentLang = LocalizationHelper.GetCurrentLanguage();
        ClinicDatabase db = ClinicStore.Load();
        SiteSettings s = db.settings ?? new SiteSettings();

        ClinicNameEncoded = SecurityHelper.Encode(s.clinicName);
        AboutHeadlineEncoded = SecurityHelper.Encode(s.aboutHeadline);
        AboutStoryEncoded = SecurityHelper.Encode(s.aboutStory);
        MissionEncoded = SecurityHelper.Encode(s.mission);
        VisionEncoded = SecurityHelper.Encode(s.vision);
        SterilizationNoteEncoded = SecurityHelper.Encode(s.sterilizationNote);
        EmailEncoded = SecurityHelper.Encode(s.email);
    }

    public string T(string key)
    {
        return SecurityHelper.Encode(LocalizationHelper.T(CurrentLang, key));
    }
}
