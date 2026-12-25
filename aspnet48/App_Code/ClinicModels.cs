using System;
using System.Collections.Generic;

public class SiteStats
{
    public string patientsServed { get; set; }
    public string yearsExperience { get; set; }
    public string specialistsCount { get; set; }
    public string sterilizationRate { get; set; }

    public SiteStats()
    {
        patientsServed = "";
        yearsExperience = "";
        specialistsCount = "";
        sterilizationRate = "";
    }
}

public class SiteSettings
{
    public string clinicName { get; set; }
    public string tagline { get; set; }
    public string phone { get; set; }
    public string emergencyPhone { get; set; }
    public string whatsappNumber { get; set; }
    public string whatsappGreeting { get; set; }
    public string email { get; set; }
    public string address { get; set; }
    public string city { get; set; }
    public string workingHoursWeekdays { get; set; }
    public string workingHoursSaturday { get; set; }
    public string workingHoursSunday { get; set; }
    public string aboutHeadline { get; set; }
    public string aboutStory { get; set; }
    public string mission { get; set; }
    public string vision { get; set; }
    public string sterilizationNote { get; set; }
    public SiteStats stats { get; set; }
    public string updatedAt { get; set; }

    public SiteSettings()
    {
        clinicName = "Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği";
        tagline = "Modern Ağız ve Diş Sağlığı Kliniği";
        phone = "+90 530 646 82 92";
        emergencyPhone = "";
        whatsappNumber = "905306468292";
        whatsappGreeting = "Merhaba, Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği'nden randevu ve tedavi bilgisi almak istiyorum.";
        email = "info@ziyapasadis.com";
        address = "Kurtuluş, 64009. Sk. Atakan Apt B Blok Kat:2 Daire:4, 01130 Seyhan/Adana";
        city = "";
        workingHoursWeekdays = "09:00 – 18:00";
        workingHoursSaturday = "09:00 – 12:00";
        workingHoursSunday = "Kapalı";
        aboutHeadline = "Bilimsel tanı, sakin ortam ve şeffaf tedavi planlaması";
        aboutStory = "Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği, dijital görüntüleme ve minimal invaziv diş hekimliği yaklaşımını bir araya getirerek hastalarına konforlu ve öngörülebilir tedaviler sunmak amacıyla kuruldu.";
        mission = "Kanıta dayalı yöntemler, yüksek sterilizasyon disiplini ve açık iletişim ile her yaştan hastanın ağız ve diş sağlığını uzun yıllar korumak.";
        vision = "Dijital diş hekimliği standartlarını belirleyen, hasta güvenini ve klinik kaliteyi merkeze alan öncü bir sağlık kurumu olmak.";
        sterilizationNote = "Tüm el aletleri her hasta sonrasında Avrupa EN 13060 B-sınıfı otoklav cihazlarında sterilize edilir ve tek kullanımlık koruyucu paketlerde saklanır.";
        stats = new SiteStats();
        updatedAt = DateTime.UtcNow.ToString("o");
    }
}

public class HeroSlide
{
    public string id { get; set; }
    public string kicker { get; set; }
    public string title { get; set; }
    public string subtitle { get; set; }
    public string imageUrl { get; set; }
    public string ctaLabel { get; set; }
    public int order { get; set; }
}

public class Doctor
{
    public string id { get; set; }
    public string name { get; set; }
    public string title { get; set; }
    public string specialty { get; set; }
    public int experienceYears { get; set; }
    public string education { get; set; }
    public string bio { get; set; }
    public string photoUrl { get; set; }
    public int order { get; set; }
}

public class Treatment
{
    public string id { get; set; }
    public string title { get; set; }
    public string category { get; set; }
    public string duration { get; set; }
    public string shortDescription { get; set; }
    public string details { get; set; }
    public int order { get; set; }
}

public class Appointment
{
    public string id { get; set; }
    public string referenceCode { get; set; }
    public string patientName { get; set; }
    public string phone { get; set; }
    public string email { get; set; }
    public string treatmentId { get; set; }
    public string treatmentTitle { get; set; }
    public string doctorId { get; set; }
    public string doctorName { get; set; }
    public string preferredDate { get; set; }
    public string preferredTime { get; set; }
    public string notes { get; set; }
    public string status { get; set; }
    public string createdAt { get; set; }
}

public class ContactMessage
{
    public string id { get; set; }
    public string name { get; set; }
    public string email { get; set; }
    public string phone { get; set; }
    public string subject { get; set; }
    public string message { get; set; }
    public bool isRead { get; set; }
    public string createdAt { get; set; }
}

public class AuditLogEntry
{
    public string id { get; set; }
    public string action { get; set; }
    public string actor { get; set; }
    public string detail { get; set; }
    public string ip { get; set; }
    public string createdAt { get; set; }
}

public class AdminUserRecord
{
    public string email { get; set; }
    public string passwordSalt { get; set; }
    public string passwordHash { get; set; }
    public string createdAt { get; set; }
    public string updatedAt { get; set; }
}

public class PanelUserRecord
{
    public string id { get; set; }
    public string name { get; set; }
    public string email { get; set; }
    public string role { get; set; } // "admin" veya "user"
    public string passwordSalt { get; set; }
    public string passwordHash { get; set; }
    public string createdAt { get; set; }
    public string updatedAt { get; set; }
}

public class ClinicDatabase
{
    public SiteSettings settings { get; set; }
    public List<HeroSlide> heroSlides { get; set; }
    public List<Doctor> doctors { get; set; }
    public List<Treatment> treatments { get; set; }
    public List<Appointment> appointments { get; set; }
    public List<ContactMessage> contactMessages { get; set; }
    public List<AuditLogEntry> auditLogs { get; set; }
    public AdminUserRecord adminUser { get; set; }
    public List<PanelUserRecord> users { get; set; }

    public ClinicDatabase()
    {
        settings = new SiteSettings();
        heroSlides = new List<HeroSlide>();
        doctors = new List<Doctor>();
        treatments = new List<Treatment>();
        appointments = new List<Appointment>();
        contactMessages = new List<ContactMessage>();
        auditLogs = new List<AuditLogEntry>();
        adminUser = null;
        users = new List<PanelUserRecord>();
    }
}
