using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Web;
using System.Web.Hosting;
using System.Web.Script.Serialization;

public static class ClinicStore
{
    private static readonly object SyncLock = new object();

    public static string GetDataDirectory()
    {
        string path = HostingEnvironment.MapPath("~/data");
        if (string.IsNullOrEmpty(path))
        {
            path = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "data");
        }
        return path;
    }

    public static string GetUploadsDirectory()
    {
        return Path.Combine(GetDataDirectory(), "uploads");
    }

    public static string GetDbPath()
    {
        return Path.Combine(GetDataDirectory(), "clinic-db.json");
    }

    private static JavaScriptSerializer CreateSerializer()
    {
        JavaScriptSerializer js = new JavaScriptSerializer();
        js.MaxJsonLength = 20 * 1024 * 1024;
        return js;
    }

    public static void EnsureInitialized()
    {
        lock (SyncLock)
        {
            string dataDir = GetDataDirectory();
            string uploadsDir = GetUploadsDirectory();
            if (!Directory.Exists(dataDir)) Directory.CreateDirectory(dataDir);
            if (!Directory.Exists(uploadsDir)) Directory.CreateDirectory(uploadsDir);

            string dbPath = GetDbPath();
            if (!File.Exists(dbPath))
            {
                ClinicDatabase initial = CreateDefaultDatabase();
                SaveInternal(initial, dbPath);
            }
        }
    }

    public static ClinicDatabase Load()
    {
        lock (SyncLock)
        {
            EnsureInitialized();
            string dbPath = GetDbPath();
            try
            {
                string json = File.ReadAllText(dbPath, Encoding.UTF8);
                JavaScriptSerializer js = CreateSerializer();
                ClinicDatabase db = js.Deserialize<ClinicDatabase>(json);
                if (db == null) db = CreateDefaultDatabase();
                Normalize(db);
                return db;
            }
            catch
            {
                ClinicDatabase fallback = CreateDefaultDatabase();
                return fallback;
            }
        }
    }

    public static void Save(ClinicDatabase db)
    {
        if (db == null) return;
        lock (SyncLock)
        {
            EnsureInitialized();
            Normalize(db);
            SaveInternal(db, GetDbPath());
        }
    }

    private static void SaveInternal(ClinicDatabase db, string dbPath)
    {
        JavaScriptSerializer js = CreateSerializer();
        string json = js.Serialize(db);
        string tmpPath = dbPath + "." + Guid.NewGuid().ToString("N") + ".tmp";
        File.WriteAllText(tmpPath, json, new UTF8Encoding(false));
        if (File.Exists(dbPath))
        {
            try
            {
                File.Replace(tmpPath, dbPath, null);
                return;
            }
            catch
            {
                File.Copy(tmpPath, dbPath, true);
                File.Delete(tmpPath);
                return;
            }
        }
        File.Move(tmpPath, dbPath);
    }

    private static void Normalize(ClinicDatabase db)
    {
        if (db.settings == null) db.settings = new SiteSettings();
        if (db.settings.stats == null) db.settings.stats = new SiteStats();
        if (db.heroSlides == null) db.heroSlides = new List<HeroSlide>();
        if (db.doctors == null) db.doctors = new List<Doctor>();
        if (db.treatments == null) db.treatments = new List<Treatment>();
        if (db.appointments == null) db.appointments = new List<Appointment>();
        if (db.contactMessages == null) db.contactMessages = new List<ContactMessage>();
        if (db.auditLogs == null) db.auditLogs = new List<AuditLogEntry>();
        if (db.users == null) db.users = new List<PanelUserRecord>();
    }

    public static void AppendAuditLog(ClinicDatabase db, string action, string actor, string detail, string ip)
    {
        if (db == null) return;
        if (db.auditLogs == null) db.auditLogs = new List<AuditLogEntry>();
        AuditLogEntry entry = new AuditLogEntry();
        entry.id = Guid.NewGuid().ToString("D");
        entry.action = SecurityHelper.SanitizeText(action, 80);
        entry.actor = SecurityHelper.SanitizeText(actor, 160);
        entry.detail = SecurityHelper.SanitizeText(detail, 240);
        entry.ip = SecurityHelper.SanitizeText(ip, 64);
        entry.createdAt = DateTime.UtcNow.ToString("o");
        db.auditLogs.Insert(0, entry);
        if (db.auditLogs.Count > 200)
        {
            db.auditLogs.RemoveRange(200, db.auditLogs.Count - 200);
        }
    }

    public static bool HasAnyUser(ClinicDatabase db)
    {
        if (db == null) return false;
        if (db.adminUser != null && !string.IsNullOrEmpty(db.adminUser.email)) return true;
        return db.users != null && db.users.Count > 0;
    }

    public static string GetActiveUserRole(ClinicDatabase db, string email)
    {
        if (db == null || string.IsNullOrEmpty(email)) return null;
        string lower = email.Trim().ToLowerInvariant();
        if (db.adminUser != null && !string.IsNullOrEmpty(db.adminUser.email) &&
            db.adminUser.email.Trim().ToLowerInvariant() == lower)
        {
            return "admin";
        }
        if (db.users != null)
        {
            PanelUserRecord match = db.users.FirstOrDefault(
                delegate(PanelUserRecord u) { return u != null && u.email != null && u.email.Trim().ToLowerInvariant() == lower; });
            if (match != null)
            {
                return match.role == "admin" ? "admin" : "user";
            }
        }
        return null;
    }

    public static ClinicDatabase CreateDefaultDatabase()
    {
        ClinicDatabase db = new ClinicDatabase();
        db.settings = new SiteSettings();

        HeroSlide s1 = new HeroSlide();
        s1.id = "slide-1"; s1.kicker = "Seyhan · Adana"; s1.title = "Sakin, ferah ve modern klinik deneyimi";
        s1.subtitle = "Gün ışığı alan bekleme alanlarımız ve kişiye özel randevu akışımızla diş hekimi ziyaretinizi konforlu hale getiriyoruz.";
        s1.imageUrl = "~/images/hero_clinic_lobby.jpg"; s1.ctaLabel = "Online Randevu Al"; s1.order = 1;

        HeroSlide s2 = new HeroSlide();
        s2.id = "slide-2"; s2.kicker = "İleri Teknoloji"; s2.title = "Dijital planlama ile hassas tedaviler";
        s2.subtitle = "Ergonomik tedavi ünitelerimiz ve uluslararası standartlarda sterilizasyon protokollerimizle güvenle hizmet veriyoruz.";
        s2.imageUrl = "~/images/hero_dental_suite.jpg"; s2.ctaLabel = "Uygulamaları İncele"; s2.order = 2;

        HeroSlide s3 = new HeroSlide();
        s3.id = "slide-3"; s3.kicker = "Estetik Diş Hekimliği"; s3.title = "Yüzünüzle uyumlu, doğal gülüş tasarımı";
        s3.subtitle = "Zirkonyum, porselen lamina ve profesyonel beyazlatma uygulamalarında doğallığı ve diş dokusunu koruyoruz.";
        s3.imageUrl = "~/images/hero_smile_portrait.jpg"; s3.ctaLabel = "Hekimlerimizle Tanışın"; s3.order = 3;

        HeroSlide s4 = new HeroSlide();
        s4.id = "slide-4"; s4.kicker = "3B Tarama & İmplant"; s4.title = "Ölçüsüz dijital tarama ve cerrahi rehber";
        s4.subtitle = "Üç boyutlu tomografi destekli implant ve şeffaf plak planlaması sayesinde işlem süresini kısaltıyoruz.";
        s4.imageUrl = "~/images/hero_digital_scan.jpg"; s4.ctaLabel = "Randevu Oluştur"; s4.order = 4;

        db.heroSlides.Add(s1);
        db.heroSlides.Add(s2);
        db.heroSlides.Add(s3);
        db.heroSlides.Add(s4);

        Doctor d1 = new Doctor();
        d1.id = "doc-1"; d1.name = "Buket Ünal Uğuz"; d1.title = "Diş Hekimi"; d1.specialty = "Diş Hekimi";
        d1.experienceYears = 0; d1.education = "";
        d1.bio = "Gazi Üniversitesi mezunu. Beyazlatma, diş taşı temizliği, kompozit dolgu, cerrahi implant, botulinum toksin uygulaması (botoks), çocuk diş sağlığı, köprü ve lamina işlemleri yapmaktadır.";
        d1.photoUrl = ""; d1.order = 1;

        Doctor d2 = new Doctor();
        d2.id = "doc-2"; d2.name = "Mustafa Bilgilioğlu"; d2.title = "Diş Hekimi"; d2.specialty = "Diş Hekimi";
        d2.experienceYears = 0; d2.education = "";
        d2.bio = "Gazi Üniversitesi Diş Hekimliği Fakültesi'nden 1988 yılında mezun oldu. İmplant, kanal tedavisi, estetik dolgular ve diş beyazlatma işlemleri yapmaktadır.";
        d2.photoUrl = ""; d2.order = 2;

        db.doctors.Add(d1);
        db.doctors.Add(d2);

        Treatment t1 = new Treatment();
        t1.id = "tr-1"; t1.title = "Dijital İmplant Tedavisi"; t1.category = "Cerrahi"; t1.duration = "45–60 dk";
        t1.shortDescription = "3B tomografi rehberliğinde titanyum veya seramik implant uygulamaları.";
        t1.details = "Eksik dişlerin fonksiyon ve estetiğini komşu dişlere zarar vermeden geri kazandırıyoruz.";
        t1.order = 1;

        Treatment t2 = new Treatment();
        t2.id = "tr-2"; t2.title = "Porselen Lamina & Gülüş Tasarımı"; t2.category = "Estetik"; t2.duration = "2–3 Seans";
        t2.shortDescription = "Diş minesini minimum düzeyde aşındıran ultra ince yaprak porselenler.";
        t2.details = "Yüz oranları, dudak hattı ve doğal diş rengi dijital ortamda analiz edilerek planlanır.";
        t2.order = 2;

        Treatment t3 = new Treatment();
        t3.id = "tr-3"; t3.title = "Zirkonyum Kaplama"; t3.category = "Estetik"; t3.duration = "5–7 Gün";
        t3.shortDescription = "Metal desteksiz, ışık geçirgenliği yüksek ve biyouyumlu restorasyonlar.";
        t3.details = "Diş eti uyumu yüksek zirkonyum altyapılar ile uzun ömürlü estetik çözüm.";
        t3.order = 3;

        Treatment t4 = new Treatment();
        t4.id = "tr-4"; t4.title = "Şeffaf Plak (Telsiz Ortodonti)"; t4.category = "Ortodonti"; t4.duration = "6–18 Ay";
        t4.shortDescription = "Dışarıdan fark edilmeyen, çıkarılabilir plaklarla kademeli diş hizalama.";
        t4.details = "Ağız içi 3B tarayıcı ile ölçü alınarak tüm tedavi süreci simüle edilir.";
        t4.order = 4;

        Treatment t5 = new Treatment();
        t5.id = "tr-5"; t5.title = "Ofis Tipi Diş Beyazlatma"; t5.category = "Estetik"; t5.duration = "45 dk";
        t5.shortDescription = "Diş eti bariyerli, kontrollü klinik beyazlatma uygulaması.";
        t5.details = "Koruyucu jeller eşliğinde tek seansta aydınlık ve doğal bir görünüm.";
        t5.order = 5;

        Treatment t6 = new Treatment();
        t6.id = "tr-6"; t6.title = "Koruyucu Bakım & Kanal Tedavisi"; t6.category = "Koruyucu"; t6.duration = "30–60 dk";
        t6.shortDescription = "Diş taşı temizliği, periyodik kontroller ve mikroskop destekli endodonti.";
        t6.details = "Doğal dişleri korumayı önceliklendiren düzenli bakım ve hassas kanal tedavileri.";
        t6.order = 6;

        db.treatments.Add(t1);
        db.treatments.Add(t2);
        db.treatments.Add(t3);
        db.treatments.Add(t4);
        db.treatments.Add(t5);
        db.treatments.Add(t6);

        return db;
    }
}
