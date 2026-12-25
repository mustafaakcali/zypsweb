using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Security;
using System.Web.UI.WebControls;

public partial class AdminPanelPage : System.Web.UI.Page
{
    public bool IsAdmin { get; private set; }
    public string CurrentUserEmail { get; private set; }
    public string PrimaryAdminEmail { get; private set; }

    protected void Page_Load(object sender, EventArgs e)
    {
        Response.Cache.SetCacheability(HttpCacheability.NoCache);
        Response.Cache.SetNoStore();

        ClinicDatabase db = ClinicStore.Load();
        string email = Request.IsAuthenticated ? (User.Identity.Name ?? "") : "";
        string role = ClinicStore.GetActiveUserRole(db, email);

        if (string.IsNullOrEmpty(role))
        {
            FormsAuthentication.SignOut();
            Session.Clear();
            Response.Redirect("~/Admin/Login.aspx", false);
            Context.ApplicationInstance.CompleteRequest();
            return;
        }

        CurrentUserEmail = email;
        IsAdmin = (role == "admin");
        PrimaryAdminEmail = (db.adminUser != null && !string.IsNullOrEmpty(db.adminUser.email)) ? db.adminUser.email : "";

        if (!IsPostBack)
        {
            hfCsrf.Value = SecurityHelper.EnsureCsrfToken();
            hfActiveTab.Value = "appointments";
            ApplyTabVisibility(db);
        }
    }

    private bool VerifyCsrf()
    {
        if (!SecurityHelper.VerifyCsrfToken(hfCsrf.Value))
        {
            ShowNotice("Güvenlik doğrulaması başarısız. Lütfen sayfayı yenileyip tekrar deneyin.", true);
            return false;
        }
        return true;
    }

    private void ApplyTabVisibility(ClinicDatabase db)
    {
        string tab = hfActiveTab.Value;
        if (!IsAdmin && tab != "appointments" && tab != "messages")
        {
            tab = "appointments";
            hfActiveTab.Value = tab;
        }

        pnlAppointments.Visible = (tab == "appointments");
        pnlMessages.Visible = (tab == "messages");
        pnlSlides.Visible = IsAdmin && (tab == "slides");
        pnlSettings.Visible = IsAdmin && (tab == "settings");
        pnlDoctors.Visible = IsAdmin && (tab == "doctors");
        pnlTreatments.Visible = IsAdmin && (tab == "treatments");
        pnlUsers.Visible = IsAdmin && (tab == "users");
        pnlSecurity.Visible = IsAdmin && (tab == "security");

        tabAppointments.CssClass = (tab == "appointments") ? "active" : "";
        tabMessages.CssClass = (tab == "messages") ? "active" : "";
        if (IsAdmin)
        {
            tabSlides.CssClass = (tab == "slides") ? "active" : "";
            tabSettings.CssClass = (tab == "settings") ? "active" : "";
            tabDoctors.CssClass = (tab == "doctors") ? "active" : "";
            tabTreatments.CssClass = (tab == "treatments") ? "active" : "";
            tabUsers.CssClass = (tab == "users") ? "active" : "";
            tabSecurity.CssClass = (tab == "security") ? "active" : "";
        }

        btnSaveDoctor.Text = string.IsNullOrEmpty(hfEditingDoctorId.Value) ? "Hekimi Ekle" : "Düzenle ve Kaydet";
        btnCancelEditDoc.Visible = !string.IsNullOrEmpty(hfEditingDoctorId.Value);
        btnSaveTreatment.Text = string.IsNullOrEmpty(hfEditingTreatmentId.Value) ? "Uygulamayı Ekle" : "Düzenle ve Kaydet";
        btnCancelEditTr.Visible = !string.IsNullOrEmpty(hfEditingTreatmentId.Value);

        if (pnlAppointments.Visible)
        {
            rptAppointments.DataSource = db.appointments;
            rptAppointments.DataBind();
            lblNoAppointments.Visible = (db.appointments.Count == 0);
        }
        if (pnlMessages.Visible)
        {
            rptMessages.DataSource = db.contactMessages;
            rptMessages.DataBind();
            lblNoMessages.Visible = (db.contactMessages.Count == 0);
        }
        if (pnlSlides.Visible)
        {
            rptSlides.DataSource = db.heroSlides.OrderBy(delegate(HeroSlide s) { return s.order; }).ToList();
            rptSlides.DataBind();
        }
        if (pnlSettings.Visible)
        {
            SiteSettings s = db.settings ?? new SiteSettings();
            txtClinicName.Text = s.clinicName;
            txtClinicPhone.Text = s.phone;
            txtClinicEmail.Text = s.email;
            txtWhatsappNumber.Text = s.whatsappNumber;
            txtWhatsappGreeting.Text = s.whatsappGreeting;
            txtClinicAddress.Text = s.address;
            txtHoursWeekdays.Text = s.workingHoursWeekdays;
            txtHoursSat.Text = s.workingHoursSaturday;
            txtHoursSun.Text = s.workingHoursSunday;
            txtAboutHeadline.Text = s.aboutHeadline;
            txtAboutStory.Text = s.aboutStory;
            txtMission.Text = s.mission;
            txtVision.Text = s.vision;
            txtSterilization.Text = s.sterilizationNote;
        }
        if (pnlDoctors.Visible)
        {
            rptDoctors.DataSource = db.doctors.OrderBy(delegate(Doctor d) { return d.order; }).ToList();
            rptDoctors.DataBind();
        }
        if (pnlTreatments.Visible)
        {
            rptTreatments.DataSource = db.treatments.OrderBy(delegate(Treatment t) { return t.order; }).ToList();
            rptTreatments.DataBind();
        }
        if (pnlUsers.Visible)
        {
            rptUsers.DataSource = db.users;
            rptUsers.DataBind();
        }
        if (pnlSecurity.Visible)
        {
            rptAuditLogs.DataSource = db.auditLogs.Take(50).ToList();
            rptAuditLogs.DataBind();
        }
    }

    protected void SwitchTab_Click(object sender, EventArgs e)
    {
        Button btn = sender as Button;
        if (btn == null) return;
        string requested = btn.CommandArgument;
        if (!IsAdmin && requested != "appointments" && requested != "messages")
        {
            ShowNotice("Bu bölüm için yönetici yetkisi gereklidir.", true);
            return;
        }
        hfActiveTab.Value = requested;
        lblNotice.Visible = false;
        ApplyTabVisibility(ClinicStore.Load());
    }

    protected void rptAppointments_ItemCommand(object source, RepeaterCommandEventArgs e)
    {
        if (!VerifyCsrf()) return;
        string id = Convert.ToString(e.CommandArgument ?? "");
        string newStatus = null;
        if (e.CommandName == "Confirm") newStatus = "Onaylandı";
        else if (e.CommandName == "Complete") newStatus = "Tamamlandı";
        else if (e.CommandName == "Cancel") newStatus = "İptal";
        if (newStatus == null) return;

        ClinicDatabase db = ClinicStore.Load();
        Appointment appt = db.appointments.FirstOrDefault(delegate(Appointment a) { return a.id == id; });
        if (appt != null)
        {
            appt.status = newStatus;
            ClinicStore.AppendAuditLog(db, "RANDEVU_DURUM", CurrentUserEmail, appt.referenceCode + " -> " + newStatus, SecurityHelper.GetClientIp());
            ClinicStore.Save(db);
            ShowNotice("Randevu durumu güncellendi: " + newStatus, false);
        }
        ApplyTabVisibility(db);
    }

    protected void rptMessages_ItemCommand(object source, RepeaterCommandEventArgs e)
    {
        if (!VerifyCsrf()) return;
        if (e.CommandName != "DeleteMsg") return;
        string id = Convert.ToString(e.CommandArgument ?? "");
        ClinicDatabase db = ClinicStore.Load();
        int removed = db.contactMessages.RemoveAll(delegate(ContactMessage m) { return m.id == id; });
        if (removed > 0)
        {
            ClinicStore.AppendAuditLog(db, "MESAJ_SILME", CurrentUserEmail, id, SecurityHelper.GetClientIp());
            ClinicStore.Save(db);
            ShowNotice("Mesaj silindi.", false);
        }
        ApplyTabVisibility(db);
    }

    protected void rptSlides_ItemCommand(object source, RepeaterCommandEventArgs e)
    {
        if (!IsAdmin || !VerifyCsrf()) return;
        ClinicDatabase db = ClinicStore.Load();

        if (e.CommandName == "CancelSlide")
        {
            lblNotice.Visible = false;
            ApplyTabVisibility(db);
            return;
        }

        if (e.CommandName != "UpdateSlide") return;

        string targetId = Convert.ToString(e.CommandArgument ?? "");
        RepeaterItem item = e.Item;
        if (item == null || string.IsNullOrEmpty(targetId)) return;

        HeroSlide slide = db.heroSlides.FirstOrDefault(delegate(HeroSlide s) { return s.id == targetId; });
        if (slide == null) return;

        HiddenField hfImg = item.FindControl("hfSlideImageUrl") as HiddenField;
        TextBox txtKicker = item.FindControl("txtSlideKicker") as TextBox;
        TextBox txtCta = item.FindControl("txtSlideCta") as TextBox;
        TextBox txtTitle = item.FindControl("txtSlideTitle") as TextBox;
        TextBox txtSub = item.FindControl("txtSlideSubtitle") as TextBox;
        FileUpload fu = item.FindControl("fuSlideImage") as FileUpload;

        if (txtKicker != null) slide.kicker = SecurityHelper.SanitizeText(txtKicker.Text, 80);
        if (txtCta != null) slide.ctaLabel = SecurityHelper.SanitizeText(txtCta.Text, 60);
        if (txtTitle != null) slide.title = SecurityHelper.SanitizeText(txtTitle.Text, 140);
        if (txtSub != null) slide.subtitle = SecurityHelper.SanitizeText(txtSub.Text, 400);
        if (hfImg != null) slide.imageUrl = SecurityHelper.SanitizeSafeUrl(hfImg.Value);

        if (fu != null && fu.HasFile)
        {
            string uploadErr;
            string savedUrl = SecurityHelper.SaveUploadedImage(fu.PostedFile, out uploadErr);
            if (savedUrl == null)
            {
                ShowNotice("Slayt görseli yüklenemedi: " + uploadErr, true);
                ApplyTabVisibility(db);
                return;
            }
            slide.imageUrl = savedUrl;
        }

        ClinicStore.AppendAuditLog(db, "SLAYT_GUNCELLEME", CurrentUserEmail, slide.title + " güncellendi.", SecurityHelper.GetClientIp());
        ClinicStore.Save(db);
        ShowNotice("Slayt güncellendi.", false);
        ApplyTabVisibility(db);
    }

    protected void btnSaveSettings_Click(object sender, EventArgs e)
    {
        if (!IsAdmin || !VerifyCsrf()) return;
        ClinicDatabase db = ClinicStore.Load();
        if (db.settings == null) db.settings = new SiteSettings();

        db.settings.clinicName = SecurityHelper.SanitizeText(txtClinicName.Text, 140);
        db.settings.phone = SecurityHelper.SanitizeText(txtClinicPhone.Text, 40);
        db.settings.email = SecurityHelper.SanitizeText(txtClinicEmail.Text, 160);
        db.settings.whatsappNumber = SecurityHelper.SanitizePhoneDigits(txtWhatsappNumber.Text);
        db.settings.whatsappGreeting = SecurityHelper.SanitizeText(txtWhatsappGreeting.Text, 300);
        db.settings.address = SecurityHelper.SanitizeText(txtClinicAddress.Text, 300);
        db.settings.city = "";
        db.settings.workingHoursWeekdays = SecurityHelper.SanitizeText(txtHoursWeekdays.Text, 40);
        db.settings.workingHoursSaturday = SecurityHelper.SanitizeText(txtHoursSat.Text, 40);
        db.settings.workingHoursSunday = SecurityHelper.SanitizeText(txtHoursSun.Text, 40);
        db.settings.aboutHeadline = SecurityHelper.SanitizeText(txtAboutHeadline.Text, 200);
        db.settings.aboutStory = SecurityHelper.SanitizeText(txtAboutStory.Text, 2000);
        db.settings.mission = SecurityHelper.SanitizeText(txtMission.Text, 800);
        db.settings.vision = SecurityHelper.SanitizeText(txtVision.Text, 800);
        db.settings.sterilizationNote = SecurityHelper.SanitizeText(txtSterilization.Text, 800);
        db.settings.updatedAt = DateTime.UtcNow.ToString("o");

        ClinicStore.AppendAuditLog(db, "AYAR_GUNCELLEME", CurrentUserEmail, "Kurumsal ve iletişim ayarları güncellendi.", SecurityHelper.GetClientIp());
        ClinicStore.Save(db);
        ShowNotice("Ayarlar kaydedildi.", false);
        ApplyTabVisibility(db);
    }

    protected void rptDoctors_ItemCommand(object source, RepeaterCommandEventArgs e)
    {
        if (!IsAdmin || !VerifyCsrf()) return;
        string id = Convert.ToString(e.CommandArgument ?? "");
        ClinicDatabase db = ClinicStore.Load();

        if (e.CommandName == "EditDoc")
        {
            Doctor doc = db.doctors.FirstOrDefault(delegate(Doctor d) { return d.id == id; });
            if (doc != null)
            {
                hfEditingDoctorId.Value = doc.id;
                hfEditingDoctorPhoto.Value = doc.photoUrl ?? "";
                txtDocName.Text = doc.name;
                txtDocTitle.Text = doc.title;
                txtDocBio.Text = doc.bio;
            }
            ApplyTabVisibility(db);
            return;
        }

        if (e.CommandName == "DeleteDoc")
        {
            Doctor doc = db.doctors.FirstOrDefault(delegate(Doctor d) { return d.id == id; });
            if (doc != null)
            {
                db.doctors.Remove(doc);
                if (hfEditingDoctorId.Value == id) ResetDoctorForm();
                ClinicStore.AppendAuditLog(db, "HEKIM_SILME", CurrentUserEmail, doc.name, SecurityHelper.GetClientIp());
                ClinicStore.Save(db);
                ShowNotice("Hekim silindi.", false);
            }
            ApplyTabVisibility(db);
        }
    }

    protected void btnCancelEditDoc_Click(object sender, EventArgs e)
    {
        ResetDoctorForm();
        ApplyTabVisibility(ClinicStore.Load());
    }

    protected void btnSaveDoctor_Click(object sender, EventArgs e)
    {
        if (!IsAdmin || !VerifyCsrf()) return;
        string name = SecurityHelper.SanitizeText(txtDocName.Text, 120);
        string title = SecurityHelper.SanitizeText(txtDocTitle.Text, 80);
        string bio = SecurityHelper.SanitizeText(txtDocBio.Text, 1000);

        if (name.Length < 2)
        {
            ShowNotice("Lütfen hekimin adını ve soyadını girin.", true);
            ApplyTabVisibility(ClinicStore.Load());
            return;
        }

        string photoUrl = SecurityHelper.SanitizeSafeUrl(hfEditingDoctorPhoto.Value);
        if (fuDocPhoto.HasFile)
        {
            string uploadErr;
            string savedUrl = SecurityHelper.SaveUploadedImage(fuDocPhoto.PostedFile, out uploadErr);
            if (savedUrl == null)
            {
                ShowNotice("Hekim fotoğrafı yüklenemedi: " + uploadErr, true);
                ApplyTabVisibility(ClinicStore.Load());
                return;
            }
            photoUrl = savedUrl;
        }

        ClinicDatabase db = ClinicStore.Load();
        string editingId = hfEditingDoctorId.Value;

        if (!string.IsNullOrEmpty(editingId))
        {
            Doctor existing = db.doctors.FirstOrDefault(delegate(Doctor d) { return d.id == editingId; });
            if (existing != null)
            {
                existing.name = name;
                existing.title = string.IsNullOrEmpty(title) ? "Diş Hekimi" : title;
                existing.bio = bio;
                existing.photoUrl = photoUrl;
                ClinicStore.AppendAuditLog(db, "HEKIM_GUNCELLEME", CurrentUserEmail, name, SecurityHelper.GetClientIp());
                ClinicStore.Save(db);
                ShowNotice("Hekim bilgileri güncellendi.", false);
            }
        }
        else
        {
            int nextOrder = db.doctors.Count > 0
                ? db.doctors.Max(delegate(Doctor d) { return d.order; }) + 1
                : 1;
            Doctor created = new Doctor();
            created.id = Guid.NewGuid().ToString("D");
            created.name = name;
            created.title = string.IsNullOrEmpty(title) ? "Diş Hekimi" : title;
            created.specialty = created.title;
            created.experienceYears = 0;
            created.education = "";
            created.bio = bio;
            created.photoUrl = photoUrl;
            created.order = nextOrder;
            db.doctors.Add(created);
            ClinicStore.AppendAuditLog(db, "HEKIM_EKLEME", CurrentUserEmail, name, SecurityHelper.GetClientIp());
            ClinicStore.Save(db);
            ShowNotice("Hekim eklendi.", false);
        }

        ResetDoctorForm();
        ApplyTabVisibility(db);
    }

    private void ResetDoctorForm()
    {
        hfEditingDoctorId.Value = "";
        hfEditingDoctorPhoto.Value = "";
        txtDocName.Text = "";
        txtDocTitle.Text = "";
        txtDocBio.Text = "";
    }

    protected void rptTreatments_ItemCommand(object source, RepeaterCommandEventArgs e)
    {
        if (!IsAdmin || !VerifyCsrf()) return;
        string id = Convert.ToString(e.CommandArgument ?? "");
        ClinicDatabase db = ClinicStore.Load();

        if (e.CommandName == "EditTr")
        {
            Treatment existing = db.treatments.FirstOrDefault(delegate(Treatment t) { return t.id == id; });
            if (existing != null)
            {
                hfEditingTreatmentId.Value = existing.id;
                txtTrTitle.Text = existing.title;
                txtTrCategory.Text = existing.category;
                txtTrShort.Text = existing.shortDescription;
                txtTrDetails.Text = existing.details;
            }
            ApplyTabVisibility(db);
            return;
        }

        if (e.CommandName == "DeleteTr")
        {
            Treatment tr = db.treatments.FirstOrDefault(delegate(Treatment t) { return t.id == id; });
            if (tr != null)
            {
                db.treatments.Remove(tr);
                if (hfEditingTreatmentId.Value == id) ResetTreatmentForm();
                ClinicStore.AppendAuditLog(db, "UYGULAMA_SILME", CurrentUserEmail, tr.title, SecurityHelper.GetClientIp());
                ClinicStore.Save(db);
                ShowNotice("Uygulama silindi.", false);
            }
            ApplyTabVisibility(db);
        }
    }

    protected void btnCancelEditTr_Click(object sender, EventArgs e)
    {
        ResetTreatmentForm();
        ApplyTabVisibility(ClinicStore.Load());
    }

    protected void btnSaveTreatment_Click(object sender, EventArgs e)
    {
        if (!IsAdmin || !VerifyCsrf()) return;
        string title = SecurityHelper.SanitizeText(txtTrTitle.Text, 140);
        if (title.Length < 2)
        {
            ShowNotice("Lütfen uygulama başlığını girin.", true);
            ApplyTabVisibility(ClinicStore.Load());
            return;
        }

        ClinicDatabase db = ClinicStore.Load();
        string editingId = hfEditingTreatmentId.Value;

        if (!string.IsNullOrEmpty(editingId))
        {
            Treatment existing = db.treatments.FirstOrDefault(delegate(Treatment t) { return t.id == editingId; });
            if (existing != null)
            {
                existing.title = title;
                existing.category = SecurityHelper.SanitizeText(txtTrCategory.Text, 60);
                existing.shortDescription = SecurityHelper.SanitizeText(txtTrShort.Text, 300);
                existing.details = SecurityHelper.SanitizeText(txtTrDetails.Text, 1200);
                ClinicStore.AppendAuditLog(db, "UYGULAMA_GUNCELLEME", CurrentUserEmail, title, SecurityHelper.GetClientIp());
                ClinicStore.Save(db);
                ShowNotice("Uygulama bilgileri güncellendi.", false);
            }
        }
        else
        {
            int nextOrder = db.treatments.Count > 0 ? db.treatments.Max(delegate(Treatment t) { return t.order; }) + 1 : 1;
            Treatment tr = new Treatment();
            tr.id = Guid.NewGuid().ToString("D");
            tr.title = title;
            tr.category = SecurityHelper.SanitizeText(txtTrCategory.Text, 60);
            tr.duration = "";
            tr.shortDescription = SecurityHelper.SanitizeText(txtTrShort.Text, 300);
            tr.details = SecurityHelper.SanitizeText(txtTrDetails.Text, 1200);
            tr.order = nextOrder;
            db.treatments.Add(tr);
            ClinicStore.AppendAuditLog(db, "UYGULAMA_EKLEME", CurrentUserEmail, title, SecurityHelper.GetClientIp());
            ClinicStore.Save(db);
            ShowNotice("Uygulama eklendi.", false);
        }

        ResetTreatmentForm();
        ApplyTabVisibility(db);
    }

    private void ResetTreatmentForm()
    {
        hfEditingTreatmentId.Value = "";
        txtTrTitle.Text = "";
        txtTrCategory.Text = "Estetik";
        txtTrShort.Text = "";
        txtTrDetails.Text = "";
    }

    protected void btnAddUser_Click(object sender, EventArgs e)
    {
        if (!IsAdmin || !VerifyCsrf()) return;
        string name = SecurityHelper.SanitizeText(txtNewUserName.Text, 120);
        string email = SecurityHelper.SanitizeText(txtNewUserEmail.Text, 160).ToLowerInvariant();
        string password = txtNewUserPassword.Text ?? "";
        string role = (ddlNewUserRole.SelectedValue == "admin") ? "admin" : "user";

        if (name.Length < 2)
        {
            ShowNotice("Lütfen ad soyad girin.", true);
            ApplyTabVisibility(ClinicStore.Load());
            return;
        }
        if (!SecurityHelper.IsValidEmail(email))
        {
            ShowNotice("Lütfen geçerli bir e-posta adresi girin.", true);
            ApplyTabVisibility(ClinicStore.Load());
            return;
        }
        // Panel kullanıcı şifrelerinde karmaşıklık veya alt sınır kısıtı uygulanmaz
        string pwErr = SecurityHelper.ValidatePanelUserPassword(password);
        if (pwErr != null)
        {
            ShowNotice(pwErr, true);
            ApplyTabVisibility(ClinicStore.Load());
            return;
        }

        ClinicDatabase db = ClinicStore.Load();
        bool exists = (db.adminUser != null && db.adminUser.email != null && db.adminUser.email.Trim().ToLowerInvariant() == email) ||
                      db.users.Any(delegate(PanelUserRecord u) { return u != null && u.email != null && u.email.Trim().ToLowerInvariant() == email; });
        if (exists)
        {
            ShowNotice("Bu e-posta adresiyle kayıtlı bir kullanıcı zaten mevcut.", true);
            ApplyTabVisibility(db);
            return;
        }

        string salt;
        string hash;
        SecurityHelper.HashPassword(password, out salt, out hash);

        PanelUserRecord user = new PanelUserRecord();
        user.id = Guid.NewGuid().ToString("D");
        user.name = name;
        user.email = email;
        user.role = role;
        user.passwordSalt = salt;
        user.passwordHash = hash;
        user.createdAt = DateTime.UtcNow.ToString("o");
        user.updatedAt = user.createdAt;
        db.users.Add(user);

        ClinicStore.AppendAuditLog(db, "KULLANICI_EKLEME", CurrentUserEmail, email + " (" + role + ")", SecurityHelper.GetClientIp());
        ClinicStore.Save(db);

        txtNewUserName.Text = "";
        txtNewUserEmail.Text = "";
        txtNewUserPassword.Text = "";
        ShowNotice("Kullanıcı oluşturuldu.", false);
        ApplyTabVisibility(db);
    }

    protected void rptUsers_ItemCommand(object source, RepeaterCommandEventArgs e)
    {
        if (!IsAdmin || !VerifyCsrf()) return;
        string id = Convert.ToString(e.CommandArgument ?? "");
        ClinicDatabase db = ClinicStore.Load();
        PanelUserRecord user = db.users.FirstOrDefault(delegate(PanelUserRecord u) { return u.id == id; });
        if (user == null)
        {
            ApplyTabVisibility(db);
            return;
        }

        bool isSelf = user.email.Trim().ToLowerInvariant() == CurrentUserEmail.Trim().ToLowerInvariant();
        if (e.CommandName == "ToggleRole")
        {
            if (isSelf)
            {
                ShowNotice("Kendi yetkinizi değiştiremezsiniz.", true);
            }
            else
            {
                user.role = (user.role == "admin") ? "user" : "admin";
                user.updatedAt = DateTime.UtcNow.ToString("o");
                ClinicStore.AppendAuditLog(db, "KULLANICI_YETKI", CurrentUserEmail, user.email + " -> " + user.role, SecurityHelper.GetClientIp());
                ClinicStore.Save(db);
                ShowNotice("Kullanıcı yetkisi güncellendi.", false);
            }
        }
        else if (e.CommandName == "DeleteUser")
        {
            if (isSelf)
            {
                ShowNotice("Aktif olarak giriş yaptığınız hesabı silemezsiniz.", true);
            }
            else
            {
                db.users.Remove(user);
                ClinicStore.AppendAuditLog(db, "KULLANICI_SILME", CurrentUserEmail, user.email, SecurityHelper.GetClientIp());
                ClinicStore.Save(db);
                ShowNotice("Kullanıcı silindi.", false);
            }
        }
        ApplyTabVisibility(db);
    }

    protected void btnChangePassword_Click(object sender, EventArgs e)
    {
        if (!IsAdmin || !VerifyCsrf()) return;
        string current = txtCurrentPass.Text ?? "";
        string next = txtNewPass.Text ?? "";
        string confirm = txtNewPassConfirm.Text ?? "";

        if (next != confirm)
        {
            ShowNotice("Yeni şifreler birbiriyle eşleşmiyor.", true);
            ApplyTabVisibility(ClinicStore.Load());
            return;
        }

        ClinicDatabase db = ClinicStore.Load();
        string lower = CurrentUserEmail.Trim().ToLowerInvariant();

        if (db.adminUser != null && db.adminUser.email != null && db.adminUser.email.Trim().ToLowerInvariant() == lower)
        {
            if (!SecurityHelper.VerifyPassword(current, db.adminUser.passwordSalt, db.adminUser.passwordHash))
            {
                ShowNotice("Mevcut şifre hatalı.", true);
                ApplyTabVisibility(db);
                return;
            }
            string strengthErr = SecurityHelper.ValidatePrimaryAdminPassword(next);
            if (strengthErr != null)
            {
                ShowNotice(strengthErr, true);
                ApplyTabVisibility(db);
                return;
            }
            string salt;
            string hash;
            SecurityHelper.HashPassword(next, out salt, out hash);
            db.adminUser.passwordSalt = salt;
            db.adminUser.passwordHash = hash;
            db.adminUser.updatedAt = DateTime.UtcNow.ToString("o");
        }
        else
        {
            PanelUserRecord u = db.users.FirstOrDefault(delegate(PanelUserRecord item) { return item != null && item.email != null && item.email.Trim().ToLowerInvariant() == lower; });
            if (u == null || !SecurityHelper.VerifyPassword(current, u.passwordSalt, u.passwordHash))
            {
                ShowNotice("Mevcut şifre hatalı.", true);
                ApplyTabVisibility(db);
                return;
            }
            string pwErr = SecurityHelper.ValidatePanelUserPassword(next);
            if (pwErr != null)
            {
                ShowNotice(pwErr, true);
                ApplyTabVisibility(db);
                return;
            }
            string salt;
            string hash;
            SecurityHelper.HashPassword(next, out salt, out hash);
            u.passwordSalt = salt;
            u.passwordHash = hash;
            u.updatedAt = DateTime.UtcNow.ToString("o");
        }

        ClinicStore.AppendAuditLog(db, "SIFRE_DEGISTIRME", CurrentUserEmail, "Şifre güncellendi.", SecurityHelper.GetClientIp());
        ClinicStore.Save(db);
        txtCurrentPass.Text = "";
        txtNewPass.Text = "";
        txtNewPassConfirm.Text = "";
        ShowNotice("Şifreniz güncellendi.", false);
        ApplyTabVisibility(db);
    }

    private void ShowNotice(string text, bool isError)
    {
        lblNotice.Text = SecurityHelper.Encode(text);
        lblNotice.CssClass = isError ? "notice error" : "notice";
        lblNotice.Visible = true;
    }

    public string ResolveImageUrl(object raw)
    {
        string safe = SecurityHelper.SanitizeSafeUrl(Convert.ToString(raw ?? ""));
        if (string.IsNullOrEmpty(safe)) return "";
        return ResolveUrl(safe);
    }

    public string RenderDoctorThumb(object photoObj, object nameObj)
    {
        string photo = SecurityHelper.SanitizeSafeUrl(Convert.ToString(photoObj ?? ""));
        string name = Convert.ToString(nameObj ?? "");
        if (!string.IsNullOrEmpty(photo))
        {
            return "<img class=\"thumb\" src=\"" + SecurityHelper.Encode(ResolveUrl(photo)) + "\" alt=\"" + SecurityHelper.Encode(name) + "\" />";
        }
        return "<div class=\"thumb\">" + SecurityHelper.Encode(SecurityHelper.GetDoctorInitials(name)) + "</div>";
    }
}
