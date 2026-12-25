using System;
using System.Collections.Generic;
using System.Web;

public static class LocalizationHelper
{
    private const string LangCookieName = "ziyapasa_lang";

    public static string GetCurrentLanguage()
    {
        HttpContext ctx = HttpContext.Current;
        if (ctx == null) return "tr";

        string qLang = ctx.Request.QueryString["lang"];
        if (IsSupported(qLang))
        {
            string normalized = qLang.ToLowerInvariant();
            HttpCookie cookie = new HttpCookie(LangCookieName, normalized);
            cookie.HttpOnly = true;
            cookie.SameSite = SameSiteMode.Lax;
            cookie.Expires = DateTime.Now.AddYears(1);
            if (ctx.Request.IsSecureConnection) cookie.Secure = true;
            ctx.Response.Cookies.Set(cookie);
            return normalized;
        }

        HttpCookie existing = ctx.Request.Cookies[LangCookieName];
        if (existing != null && IsSupported(existing.Value))
        {
            return existing.Value.ToLowerInvariant();
        }
        return "tr";
    }

    public static bool IsSupported(string lang)
    {
        if (string.IsNullOrEmpty(lang)) return false;
        string l = lang.ToLowerInvariant();
        return l == "tr" || l == "en" || l == "de" || l == "ar";
    }

    public static bool IsRtl(string lang)
    {
        return lang == "ar";
    }

    public static string T(string lang, string key)
    {
        Dictionary<string, string> dict;
        if (!Dictionaries.TryGetValue(lang, out dict))
        {
            dict = Dictionaries["tr"];
        }
        string val;
        if (dict.TryGetValue(key, out val)) return val;
        if (Dictionaries["tr"].TryGetValue(key, out val)) return val;
        return key;
    }

    private static readonly Dictionary<string, Dictionary<string, string>> Dictionaries = BuildDictionaries();

    private static Dictionary<string, Dictionary<string, string>> BuildDictionaries()
    {
        Dictionary<string, Dictionary<string, string>> all = new Dictionary<string, Dictionary<string, string>>();

        Dictionary<string, string> tr = new Dictionary<string, string>();
        tr["nav_home"] = "Ana Sayfa";
        tr["nav_about"] = "Kurumsal";
        tr["nav_doctors"] = "Hekimlerimiz";
        tr["nav_treatments"] = "Uygulamalar";
        tr["nav_contact"] = "İletişim";
        tr["btn_login"] = "Giriş";
        tr["btn_panel"] = "Yönetim Paneli";
        tr["footer_pages"] = "Sayfalar";
        tr["footer_contact"] = "İletişim & Saatler";
        tr["footer_phone"] = "Telefon";
        tr["footer_email"] = "E-posta";
        tr["footer_weekdays"] = "Hafta içi";
        tr["footer_sat"] = "Cmt";
        tr["footer_sun"] = "Paz";
        tr["footer_copy"] = "Tüm hakları saklıdır.";
        tr["footer_wa_note"] = "WhatsApp üzerinden hızlı randevu desteği sunulur.";
        tr["home_treatments_kicker"] = "Tedavi Alanları";
        tr["home_treatments_heading"] = "Modern yöntemlerle ağız ve diş sağlığı";
        tr["home_all_treatments"] = "Tüm uygulamalar";
        tr["home_doctors_kicker"] = "Uzman Kadro";
        tr["home_doctors_heading"] = "Hekimlerimiz";
        tr["home_all_doctors"] = "Tüm hekimler";
        tr["home_book_btn"] = "Randevu Al";
        tr["appt_kicker"] = "Online Randevu";
        tr["appt_heading"] = "Dakikalar içinde randevu talebi oluşturun";
        tr["appt_desc"] = "Uygun hekim, tarih ve saat dilimini seçerek talebinizi iletin. Ekibimiz randevunuzu onaylamak için telefonla dönüş yapar.";
        tr["appt_name"] = "Adınız Soyadınız";
        tr["appt_phone"] = "Telefon Numaranız";
        tr["appt_email"] = "E-posta (isteğe bağlı)";
        tr["appt_doctor"] = "Hekim";
        tr["appt_date"] = "Tercih Edilen Tarih";
        tr["appt_time"] = "Tercih Edilen Saat";
        tr["appt_notes"] = "Kısa Not (isteğe bağlı)";
        tr["appt_submit"] = "Randevu Talebini Gönder";
        tr["about_kicker"] = "Kurumsal";
        tr["about_mission"] = "Misyonumuz";
        tr["about_vision"] = "Vizyonumuz";
        tr["about_sterilization"] = "Sterilizasyon Standardımız";
        tr["kvkk_kicker"] = "KVKK";
        tr["kvkk_heading"] = "Kişisel Verilerin Korunması Aydınlatma Metni";
        tr["kvkk_intro"] = "6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında; randevu talepleri, iletişim formları ve klinik hizmet süreçlerinde paylaşılan ad, soyad, telefon, e-posta ve sağlık beyanı niteliğindeki bilgiler yalnızca hizmetin yürütülmesi ve hasta iletişimi amacıyla işlenir.";
        tr["kvkk_rights_title"] = "Veri Sahibi Olarak Haklarınız";
        tr["kvkk_r1"] = "Kişisel verilerinizin işlenip işlenmediğini öğrenme ve bilgi talep etme";
        tr["kvkk_r2"] = "İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme";
        tr["kvkk_r3"] = "Eksik veya yanlış işlenen verilerin düzeltilmesini isteme";
        tr["kvkk_r4"] = "Kanunda öngörülen şartlar çerçevesinde verilerin silinmesini veya yok edilmesini talep etme";
        tr["kvkk_contact"] = "KVKK başvuruları için";
        tr["doctors_kicker"] = "Uzman Kadro";
        tr["doctors_heading"] = "Hekimlerimiz";
        tr["treatments_kicker"] = "Uygulamalar";
        tr["treatments_heading"] = "Tedavi ve Uygulamalarımız";
        tr["treatments_all"] = "Tümü";
        tr["contact_kicker"] = "İletişim";
        tr["contact_heading"] = "Bize Ulaşın";
        tr["contact_address"] = "Adres";
        tr["contact_phone"] = "Telefon";
        tr["contact_email"] = "E-posta";
        tr["contact_hours"] = "Çalışma Saatleri";
        tr["contact_weekdays_full"] = "Pazartesi – Cuma";
        tr["contact_sat_full"] = "Cumartesi";
        tr["contact_sun_full"] = "Pazar";
        tr["contact_wa"] = "WhatsApp üzerinden yazın";
        tr["contact_form_title"] = "Mesaj Gönderin";
        tr["contact_send"] = "Mesajı Gönder";
        all["tr"] = tr;

        Dictionary<string, string> en = new Dictionary<string, string>(tr);
        en["nav_home"] = "Home";
        en["nav_about"] = "About";
        en["nav_doctors"] = "Doctors";
        en["nav_treatments"] = "Treatments";
        en["nav_contact"] = "Contact";
        en["btn_login"] = "Sign In";
        en["btn_panel"] = "Admin Panel";
        en["footer_pages"] = "Pages";
        en["footer_contact"] = "Contact & Hours";
        en["footer_phone"] = "Phone";
        en["footer_email"] = "Email";
        en["footer_weekdays"] = "Weekdays";
        en["footer_sat"] = "Sat";
        en["footer_sun"] = "Sun";
        en["footer_copy"] = "All rights reserved.";
        en["footer_wa_note"] = "Quick appointment support is available via WhatsApp.";
        en["home_treatments_kicker"] = "Treatments";
        en["home_treatments_heading"] = "Modern oral and dental healthcare";
        en["home_all_treatments"] = "All treatments";
        en["home_doctors_kicker"] = "Our Team";
        en["home_doctors_heading"] = "Our Doctors";
        en["home_all_doctors"] = "All doctors";
        en["home_book_btn"] = "Book Now";
        en["appt_kicker"] = "Online Booking";
        en["appt_heading"] = "Request an appointment in minutes";
        en["appt_desc"] = "Select your preferred doctor, date, and time. Our team will confirm your appointment by phone.";
        en["appt_name"] = "Full Name";
        en["appt_phone"] = "Phone Number";
        en["appt_email"] = "Email (optional)";
        en["appt_doctor"] = "Doctor";
        en["appt_date"] = "Preferred Date";
        en["appt_time"] = "Preferred Time";
        en["appt_notes"] = "Short Note (optional)";
        en["appt_submit"] = "Submit Appointment Request";
        en["about_kicker"] = "About Us";
        en["about_mission"] = "Our Mission";
        en["about_vision"] = "Our Vision";
        en["about_sterilization"] = "Sterilization Standard";
        en["kvkk_kicker"] = "Data Protection";
        en["kvkk_heading"] = "Personal Data Protection Notice (KVKK)";
        en["kvkk_intro"] = "Under Law No. 6698 on the Protection of Personal Data, contact details and appointment information submitted through our forms are processed solely to manage dental care and patient communication.";
        en["kvkk_rights_title"] = "Your Rights";
        en["kvkk_r1"] = "Learn whether your personal data is being processed";
        en["kvkk_r2"] = "Request information on the purpose of processing";
        en["kvkk_r3"] = "Request correction of incomplete or inaccurate data";
        en["kvkk_r4"] = "Request deletion or destruction under applicable legal conditions";
        en["kvkk_contact"] = "For data requests";
        en["doctors_kicker"] = "Our Team";
        en["doctors_heading"] = "Our Doctors";
        en["treatments_kicker"] = "Treatments";
        en["treatments_heading"] = "Dental Treatments";
        en["treatments_all"] = "All";
        en["contact_kicker"] = "Contact";
        en["contact_heading"] = "Contact Us";
        en["contact_address"] = "Address";
        en["contact_phone"] = "Phone";
        en["contact_email"] = "Email";
        en["contact_hours"] = "Working Hours";
        en["contact_weekdays_full"] = "Monday – Friday";
        en["contact_sat_full"] = "Saturday";
        en["contact_sun_full"] = "Sunday";
        en["contact_wa"] = "Message on WhatsApp";
        en["contact_form_title"] = "Send a Message";
        en["contact_send"] = "Send Message";
        all["en"] = en;

        Dictionary<string, string> de = new Dictionary<string, string>(tr);
        de["nav_home"] = "Startseite";
        de["nav_about"] = "Über uns";
        de["nav_doctors"] = "Ärzte";
        de["nav_treatments"] = "Leistungen";
        de["nav_contact"] = "Kontakt";
        de["btn_login"] = "Anmelden";
        de["btn_panel"] = "Verwaltung";
        de["footer_pages"] = "Seiten";
        de["footer_contact"] = "Kontakt & Zeiten";
        de["footer_phone"] = "Telefon";
        de["footer_email"] = "E-Mail";
        de["footer_weekdays"] = "Mo–Fr";
        de["footer_sat"] = "Sa";
        de["footer_sun"] = "So";
        de["footer_copy"] = "Alle Rechte vorbehalten.";
        de["footer_wa_note"] = "Schnelle Terminhilfe über WhatsApp verfügbar.";
        de["home_treatments_kicker"] = "Leistungen";
        de["home_treatments_heading"] = "Moderne Zahnmedizin";
        de["home_all_treatments"] = "Alle Leistungen";
        de["home_doctors_kicker"] = "Unser Team";
        de["home_doctors_heading"] = "Unsere Ärzte";
        de["home_all_doctors"] = "Alle Ärzte";
        de["home_book_btn"] = "Termin buchen";
        de["appt_kicker"] = "Online-Termin";
        de["appt_heading"] = "In wenigen Minuten einen Termin anfragen";
        de["appt_desc"] = "Wählen Sie Arzt, Datum und Uhrzeit. Unser Team bestätigt Ihren Termin telefonisch.";
        de["appt_name"] = "Vor- und Nachname";
        de["appt_phone"] = "Telefonnummer";
        de["appt_email"] = "E-Mail (optional)";
        de["appt_doctor"] = "Arzt";
        de["appt_date"] = "Wunschdatum";
        de["appt_time"] = "Wunschzeit";
        de["appt_notes"] = "Notiz (optional)";
        de["appt_submit"] = "Termin anfragen";
        de["about_kicker"] = "Über uns";
        de["about_mission"] = "Mission";
        de["about_vision"] = "Vision";
        de["about_sterilization"] = "Sterilisationsstandard";
        de["kvkk_kicker"] = "Datenschutz";
        de["kvkk_heading"] = "Datenschutzhinweis (KVKK)";
        de["kvkk_intro"] = "Gemäß dem Gesetz Nr. 6698 zum Schutz personenbezogener Daten werden Angaben aus Termin- und Kontaktformularen ausschließlich zur Patientenkommunikation verarbeitet.";
        de["kvkk_rights_title"] = "Ihre Rechte";
        de["kvkk_r1"] = "Auskunft über die Verarbeitung Ihrer Daten";
        de["kvkk_r2"] = "Information über den Verarbeitungszweck";
        de["kvkk_r3"] = "Berichtigung unvollständiger oder unrichtiger Daten";
        de["kvkk_r4"] = "Löschung gemäß den gesetzlichen Vorgaben";
        de["kvkk_contact"] = "Für Datenschutzanfragen";
        de["doctors_kicker"] = "Unser Team";
        de["doctors_heading"] = "Unsere Ärzte";
        de["treatments_kicker"] = "Leistungen";
        de["treatments_heading"] = "Behandlungen";
        de["treatments_all"] = "Alle";
        de["contact_kicker"] = "Kontakt";
        de["contact_heading"] = "Kontakt";
        de["contact_address"] = "Adresse";
        de["contact_phone"] = "Telefon";
        de["contact_email"] = "E-Mail";
        de["contact_hours"] = "Öffnungszeiten";
        de["contact_weekdays_full"] = "Montag – Freitag";
        de["contact_sat_full"] = "Samstag";
        de["contact_sun_full"] = "Sonntag";
        de["contact_wa"] = "Über WhatsApp schreiben";
        de["contact_form_title"] = "Nachricht senden";
        de["contact_send"] = "Nachricht senden";
        all["de"] = de;

        Dictionary<string, string> ar = new Dictionary<string, string>(tr);
        ar["nav_home"] = "الرئيسية";
        ar["nav_about"] = "عن العيادة";
        ar["nav_doctors"] = "الأطباء";
        ar["nav_treatments"] = "العلاجات";
        ar["nav_contact"] = "اتصل بنا";
        ar["btn_login"] = "دخول";
        ar["btn_panel"] = "لوحة التحكم";
        ar["footer_pages"] = "الصفحات";
        ar["footer_contact"] = "التواصل والمواعيد";
        ar["footer_phone"] = "الهاتف";
        ar["footer_email"] = "البريد الإلكتروني";
        ar["footer_weekdays"] = "أيام العمل";
        ar["footer_sat"] = "السبت";
        ar["footer_sun"] = "الأحد";
        ar["footer_copy"] = "جميع الحقوق محفوظة.";
        ar["footer_wa_note"] = "دعم سريع لحجز المواعيد عبر واتساب.";
        ar["home_treatments_kicker"] = "العلاجات";
        ar["home_treatments_heading"] = "رعاية حديثة لصحة الفم والأسنان";
        ar["home_all_treatments"] = "جميع العلاجات";
        ar["home_doctors_kicker"] = "الفريق الطبي";
        ar["home_doctors_heading"] = "أطباؤنا";
        ar["home_all_doctors"] = "جميع الأطباء";
        ar["home_book_btn"] = "احجز موعداً";
        ar["appt_kicker"] = "حجز موعد عبر الإنترنت";
        ar["appt_heading"] = "اطلب موعدك خلال دقائق";
        ar["appt_desc"] = "اختر الطبيب والتاريخ والوقت المناسب وسيتواصل معك فريقنا لتأكيد الموعد.";
        ar["appt_name"] = "الاسم الكامل";
        ar["appt_phone"] = "رقم الهاتف";
        ar["appt_email"] = "البريد الإلكتروني (اختياري)";
        ar["appt_doctor"] = "الطبيب";
        ar["appt_date"] = "التاريخ المفضل";
        ar["appt_time"] = "الوقت المفضل";
        ar["appt_notes"] = "ملاحظة قصيرة (اختياري)";
        ar["appt_submit"] = "إرسال طلب الموعد";
        ar["about_kicker"] = "عن العيادة";
        ar["about_mission"] = "رسالتنا";
        ar["about_vision"] = "رؤيتنا";
        ar["about_sterilization"] = "معيار التعقيم";
        ar["kvkk_kicker"] = "حماية البيانات";
        ar["kvkk_heading"] = "إشعار حماية البيانات الشخصية (KVKK)";
        ar["kvkk_intro"] = "وفقاً للقانون رقم 6698 لحماية البيانات الشخصية، تُعالج البيانات المقدمة عبر نماذج الحجز والتواصل حصراً لتنظيم الرعاية الطبية والتواصل مع المرضى.";
        ar["kvkk_rights_title"] = "حقوقك";
        ar["kvkk_r1"] = "معرفة ما إذا كانت بياناتك الشخصية قيد المعالجة";
        ar["kvkk_r2"] = "طلب معلومات حول غرض المعالجة";
        ar["kvkk_r3"] = "طلب تصحيح البيانات غير الدقيقة أو غير المكتملة";
        ar["kvkk_r4"] = "طلب حذف البيانات وفق الشروط القانونية";
        ar["kvkk_contact"] = "لطلبات البيانات";
        ar["doctors_kicker"] = "الفريق الطبي";
        ar["doctors_heading"] = "أطباؤنا";
        ar["treatments_kicker"] = "العلاجات";
        ar["treatments_heading"] = "العلاجات والتطبيقات";
        ar["treatments_all"] = "الكل";
        ar["contact_kicker"] = "اتصل بنا";
        ar["contact_heading"] = "تواصل معنا";
        ar["contact_address"] = "العنوان";
        ar["contact_phone"] = "الهاتف";
        ar["contact_email"] = "البريد الإلكتروني";
        ar["contact_hours"] = "ساعات العمل";
        ar["contact_weekdays_full"] = "الاثنين – الجمعة";
        ar["contact_sat_full"] = "السبت";
        ar["contact_sun_full"] = "الأحد";
        ar["contact_wa"] = "راسلنا عبر واتساب";
        ar["contact_form_title"] = "أرسل رسالة";
        ar["contact_send"] = "إرسال الرسالة";
        all["ar"] = ar;

        return all;
    }
}
