using System;
using System.Collections.Generic;
using System.Linq;

public partial class UygulamalarPage : System.Web.UI.Page
{
    public string CurrentLang { get; private set; }
    public string ClinicNameEncoded { get; private set; }
    public string SelectedCategory { get; private set; }

    protected void Page_Load(object sender, EventArgs e)
    {
        CurrentLang = LocalizationHelper.GetCurrentLanguage();
        SelectedCategory = SecurityHelper.SanitizeText(Request.QueryString["cat"] ?? "", 60);

        ClinicDatabase db = ClinicStore.Load();
        ClinicNameEncoded = SecurityHelper.Encode((db.settings != null ? db.settings.clinicName : "Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği"));

        List<Treatment> all = db.treatments.OrderBy(delegate(Treatment t) { return t.order; }).ToList();
        List<string> categories = all
            .Select(delegate(Treatment t) { return t.category ?? ""; })
            .Where(delegate(string c) { return !string.IsNullOrEmpty(c); })
            .Distinct()
            .ToList();

        if (!string.IsNullOrEmpty(SelectedCategory) && !categories.Contains(SelectedCategory))
        {
            SelectedCategory = "";
        }

        List<Treatment> filtered = string.IsNullOrEmpty(SelectedCategory)
            ? all
            : all.Where(delegate(Treatment t) { return t.category == SelectedCategory; }).ToList();

        rptCategories.DataSource = categories;
        rptCategories.DataBind();

        rptTreatments.DataSource = filtered;
        rptTreatments.DataBind();
    }

    public string T(string key)
    {
        return SecurityHelper.Encode(LocalizationHelper.T(CurrentLang, key));
    }
}
