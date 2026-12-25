using System;
using System.Collections.Generic;
using System.Linq;

public partial class HekimlerimizPage : System.Web.UI.Page
{
    public string CurrentLang { get; private set; }
    public string ClinicNameEncoded { get; private set; }

    protected void Page_Load(object sender, EventArgs e)
    {
        CurrentLang = LocalizationHelper.GetCurrentLanguage();
        ClinicDatabase db = ClinicStore.Load();
        ClinicNameEncoded = SecurityHelper.Encode((db.settings != null ? db.settings.clinicName : "Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği"));

        if (!IsPostBack)
        {
            List<Doctor> doctors = db.doctors.OrderBy(delegate(Doctor d) { return d.order; }).ToList();
            rptDoctors.DataSource = doctors;
            rptDoctors.DataBind();
        }
    }

    public string T(string key)
    {
        return SecurityHelper.Encode(LocalizationHelper.T(CurrentLang, key));
    }

    public string RenderDoctorVisual(object photoObj, object nameObj)
    {
        string photo = SecurityHelper.SanitizeSafeUrl(Convert.ToString(photoObj ?? ""));
        string name = Convert.ToString(nameObj ?? "");
        if (!string.IsNullOrEmpty(photo))
        {
            return "<img src=\"" + SecurityHelper.Encode(ResolveUrl(photo)) + "\" alt=\"" + SecurityHelper.Encode(name) + "\" referrerpolicy=\"no-referrer\" />";
        }
        return "<div class=\"doctor-initials\">" + SecurityHelper.Encode(SecurityHelper.GetDoctorInitials(name)) + "</div>";
    }
}
