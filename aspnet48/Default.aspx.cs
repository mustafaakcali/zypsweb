using System;
using System.Collections.Generic;
using System.Linq;
using System.Web.UI.WebControls;

public partial class DefaultPage : System.Web.UI.Page
{
    private static readonly HashSet<string> AllowedTimes = new HashSet<string>(new string[]
    {
        "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
        "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00"
    });

    public string CurrentLang { get; private set; }

    protected void Page_Load(object sender, EventArgs e)
    {
        CurrentLang = LocalizationHelper.GetCurrentLanguage();
        btnBook.Text = LocalizationHelper.T(CurrentLang, "appt_submit");

        if (!IsPostBack)
        {
            hfCsrf.Value = SecurityHelper.EnsureCsrfToken();
            txtDate.Text = DateTime.Today.ToString("yyyy-MM-dd");
            BindData();
            string preDoctor = Request.QueryString["doctor"];
            if (!string.IsNullOrEmpty(preDoctor) && ddlDoctor.Items.FindByValue(preDoctor) != null)
            {
                ddlDoctor.SelectedValue = preDoctor;
            }
        }
    }

    private void BindData()
    {
        ClinicDatabase db = ClinicStore.Load();
        List<HeroSlide> slides = db.heroSlides.OrderBy(delegate(HeroSlide s) { return s.order; }).ToList();
        rptSlides.DataSource = slides;
        rptSlides.DataBind();
        rptDots.DataSource = slides;
        rptDots.DataBind();

        rptTreatments.DataSource = db.treatments.OrderBy(delegate(Treatment t) { return t.order; }).Take(6).ToList();
        rptTreatments.DataBind();

        List<Doctor> doctors = db.doctors.OrderBy(delegate(Doctor d) { return d.order; }).ToList();
        rptDoctors.DataSource = doctors;
        rptDoctors.DataBind();

        ddlDoctor.Items.Clear();
        for (int i = 0; i < doctors.Count; i++)
        {
            ddlDoctor.Items.Add(new ListItem(doctors[i].name, doctors[i].id));
        }
    }

    protected void btnBook_Click(object sender, EventArgs e)
    {
        if (!SecurityHelper.VerifyCsrfToken(hfCsrf.Value))
        {
            ShowNotice("Güvenlik doğrulaması başarısız. Lütfen sayfayı yenileyip tekrar deneyin.", true);
            BindData();
            return;
        }

        string ip = SecurityHelper.GetClientIp();
        if (!SecurityHelper.CheckRateLimit("appt:" + ip, 10, 600))
        {
            ShowNotice("Çok fazla randevu isteği gönderildi. Lütfen biraz sonra tekrar deneyin.", true);
            return;
        }

        string name = SecurityHelper.SanitizeText(txtName.Text, 120);
        string phone = SecurityHelper.SanitizeText(txtPhone.Text, 30);
        string email = SecurityHelper.SanitizeText(txtEmail.Text, 160).ToLowerInvariant();
        string doctorId = SecurityHelper.SanitizeText(ddlDoctor.SelectedValue, 60);
        string date = SecurityHelper.SanitizeText(txtDate.Text, 20);
        string time = SecurityHelper.SanitizeText(ddlTime.SelectedValue, 10);
        string notes = SecurityHelper.SanitizeText(txtNotes.Text, 600);

        if (name.Length < 3)
        {
            ShowNotice("Lütfen ad ve soyadınızı girin.", true);
            return;
        }
        if (!SecurityHelper.IsValidPhone(phone))
        {
            ShowNotice("Lütfen geçerli bir telefon numarası girin.", true);
            return;
        }
        if (!string.IsNullOrEmpty(email) && !SecurityHelper.IsValidEmail(email))
        {
            ShowNotice("Lütfen geçerli bir e-posta adresi girin.", true);
            return;
        }
        if (!SecurityHelper.IsValidDateYmd(date))
        {
            ShowNotice("Lütfen bugünden başlayan geçerli bir randevu tarihi seçin.", true);
            return;
        }
        if (!AllowedTimes.Contains(time))
        {
            ShowNotice("Lütfen geçerli bir saat dilimi seçin.", true);
            return;
        }

        ClinicDatabase db = ClinicStore.Load();
        Doctor doctor = db.doctors.FirstOrDefault(delegate(Doctor d) { return d.id == doctorId; });
        if (doctor == null)
        {
            ShowNotice("Seçilen hekim bulunamadı.", true);
            return;
        }

        bool slotTaken = db.appointments.Any(delegate(Appointment a)
        {
            return a.doctorId == doctor.id && a.preferredDate == date && a.preferredTime == time && a.status != "İptal";
        });
        if (slotTaken)
        {
            ShowNotice("Seçilen hekim için bu tarih ve saat doludur. Lütfen başka bir saat seçin.", true);
            return;
        }

        Appointment appt = new Appointment();
        appt.id = Guid.NewGuid().ToString("D");
        appt.referenceCode = SecurityHelper.GenerateReferenceCode();
        appt.patientName = name;
        appt.phone = phone;
        appt.email = email;
        appt.treatmentId = "";
        appt.treatmentTitle = "Genel Muayene";
        appt.doctorId = doctor.id;
        appt.doctorName = doctor.name;
        appt.preferredDate = date;
        appt.preferredTime = time;
        appt.notes = notes;
        appt.status = "Beklemede";
        appt.createdAt = DateTime.UtcNow.ToString("o");

        db.appointments.Insert(0, appt);
        ClinicStore.AppendAuditLog(db, "YENI_RANDEVU", name, appt.referenceCode + " - " + doctor.name + " (" + date + " " + time + ")", ip);
        ClinicStore.Save(db);

        ShowNotice("Randevu talebiniz alındı. Takip kodunuz: " + appt.referenceCode, false);
        txtName.Text = "";
        txtPhone.Text = "";
        txtEmail.Text = "";
        txtNotes.Text = "";
        BindData();
    }

    private void ShowNotice(string message, bool isError)
    {
        lblBookingNotice.Text = SecurityHelper.Encode(message);
        lblBookingNotice.CssClass = isError ? "notice error" : "notice";
        lblBookingNotice.Visible = true;
    }

    public string T(string key)
    {
        return SecurityHelper.Encode(LocalizationHelper.T(CurrentLang, key));
    }

    public string ResolveImageUrl(object raw)
    {
        string safe = SecurityHelper.SanitizeSafeUrl(Convert.ToString(raw ?? ""));
        if (string.IsNullOrEmpty(safe)) return "";
        return ResolveUrl(safe);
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
