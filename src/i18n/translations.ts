import type { Doctor, HeroSlide, SiteSettings, Treatment } from '../types/clinic.ts';

export type Language = 'tr' | 'en' | 'de' | 'ar';

export const LANGUAGE_OPTIONS: { code: Language; shortLabel: string; label: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'tr', shortLabel: 'TR', label: 'Türkçe', dir: 'ltr' },
  { code: 'en', shortLabel: 'EN', label: 'English', dir: 'ltr' },
  { code: 'de', shortLabel: 'DE', label: 'Deutsch', dir: 'ltr' },
  { code: 'ar', shortLabel: 'AR', label: 'العربية', dir: 'rtl' },
];

export interface UIStrings {
  nav: {
    home: string;
    about: string;
    doctors: string;
    treatments: string;
    contact: string;
    login: string;
    adminPanel: string;
    openMenu: string;
    closeMenu: string;
    mainMenuLabel: string;
    languageLabel: string;
    darkModeLabel: string;
    lightModeLabel: string;
    bookAppointment: string;
  };
  stats: {
    patientsServed: string;
    yearsExperience: string;
    specialistsCount: string;
    sterilizationRate: string;
  };
  hero: {
    sectionLabel: string;
    prevSlide: string;
    nextSlide: string;
    slideTabLabel: string;
    photoLabel: string;
  };
  home: {
    treatmentsKicker: string;
    treatmentsHeading: string;
    seeAllTreatments: string;
    bookForTreatment: string;
    doctorsKicker: string;
    doctorsHeading: string;
    seeAllDoctors: string;
    scheduleAppointment: string;
    yearsExpSuffix: string;
  };
  about: {
    kicker: string;
    meetDoctors: string;
    contactUs: string;
    missionTitle: string;
    visionTitle: string;
    sterilizationTitle: string;
    happyPatients: string;
    experience: string;
    specialists: string;
    autoclaveClass: string;
    kvkkKicker: string;
    kvkkHeading: string;
    kvkkIntro: string;
    kvkkPurposeTitle: string;
    kvkkPurposeBody: string;
    kvkkSecurityTitle: string;
    kvkkSecurityBody: string;
    kvkkRightsTitle: string;
    kvkkRightsList: string[];
    kvkkContactLabel: string;
  };
  doctors: {
    kicker: string;
    heading: string;
    subtitle: string;
    yearsExpSuffix: string;
    educationLabel: string;
    bookButton: string;
  };
  treatments: {
    kicker: string;
    heading: string;
    subtitle: string;
    filterLabel: string;
    categories: {
      all: string;
      Estetik: string;
      Cerrahi: string;
      Ortodonti: string;
      Koruyucu: string;
    };
    bookLink: string;
    emptyState: string;
  };
  contact: {
    kicker: string;
    heading: string;
    subtitle: string;
    addressLabel: string;
    phoneLabel: string;
    emergencyLabel: string;
    emailLabel: string;
    hoursHeading: string;
    weekdays: string;
    saturday: string;
    sunday: string;
    whatsappButton: string;
    formHeading: string;
    sentTitle: string;
    sentDesc: string;
    newMessageBtn: string;
    nameLabel: string;
    emailFieldLabel: string;
    phoneFieldLabel: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendButton: string;
    sendingButton: string;
    validationError: string;
    sendError: string;
    connectionError: string;
  };
  appointment: {
    kicker: string;
    heading: string;
    description: string;
    point2: string;
    successTitle: string;
    successDesc: string;
    refCodeLabel: string;
    newBookingBtn: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    treatmentLabel: string;
    doctorLabel: string;
    dateLabel: string;
    timeLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitButton: string;
    submittingButton: string;
    errorName: string;
    errorPhone: string;
    errorSubmit: string;
    errorConnection: string;
  };
  footer: {
    pagesHeading: string;
    contactHeading: string;
    phoneLabel: string;
    emailLabel: string;
    weekdays: string;
    saturday: string;
    sunday: string;
    copyright: string;
    whatsappNote: string;
  };
  whatsapp: {
    dialogLabel: string;
    subtitle: string;
    closeLabel: string;
    helperText: string;
    textareaLabel: string;
    textareaPlaceholder: string;
    sendButton: string;
    fabLabel: string;
  };
  login: {
    checking: string;
    setupTitle: string;
    loginTitle: string;
    setupSubtitle: string;
    loginSubtitle: string;
    closeLabel: string;
    emailLabel: string;
    passwordLabel: string;
    passwordPlaceholderSetup: string;
    passwordPlaceholderLogin: string;
    passwordConfirmLabel: string;
    passwordConfirmPlaceholder: string;
    submitSetup: string;
    submitLogin: string;
    submitting: string;
    mismatchError: string;
    genericError: string;
    connectionError: string;
    securityNote: string;
  };
  common: {
    loading: string;
    retry: string;
    loadError: string;
  };
}

export const UI_STRINGS: Record<Language, UIStrings> = {
  tr: {
    nav: {
      home: 'Ana Sayfa',
      about: 'Kurumsal',
      doctors: 'Hekimlerimiz',
      treatments: 'Uygulamalar',
      contact: 'İletişim',
      login: 'Giriş',
      adminPanel: 'Yönetim Paneli',
      openMenu: 'Menüyü aç',
      closeMenu: 'Menüyü kapat',
      mainMenuLabel: 'Ana menü',
      languageLabel: 'Dil seçimi',
      darkModeLabel: 'Karanlık mod',
      lightModeLabel: 'Aydınlık mod',
      bookAppointment: 'Randevu Al',
    },
    stats: {
      patientsServed: 'Tedavi edilen hasta',
      yearsExperience: 'Klinik deneyim',
      specialistsCount: 'Uzman hekim kadrosu',
      sterilizationRate: 'Otoklav sterilizasyon standardı',
    },
    hero: {
      sectionLabel: 'Klinik vitrin görselleri',
      prevSlide: 'Önceki fotoğraf',
      nextSlide: 'Sonraki fotoğraf',
      slideTabLabel: 'Slayt seçimi',
      photoLabel: 'fotoğraf',
    },
    home: {
      treatmentsKicker: 'Uygulamalarımız',
      treatmentsHeading: 'Kanıta dayalı, modern diş tedavileri',
      seeAllTreatments: 'Tüm uygulamaları gör',
      bookForTreatment: 'Bu uygulama için randevu al',
      doctorsKicker: 'Hekimlerimiz',
      doctorsHeading: 'Alanında uzman klinik ekibimiz',
      seeAllDoctors: 'Tüm kadroyu incele',
      scheduleAppointment: 'Randevu planla',
      yearsExpSuffix: 'yıl deneyim',
    },
    about: {
      kicker: 'Kurumsal',
      meetDoctors: 'Hekimlerimizi Tanıyın',
      contactUs: 'Bize Ulaşın',
      missionTitle: '01. Misyonumuz',
      visionTitle: '02. Vizyonumuz',
      sterilizationTitle: '03. Sterilizasyon',
      happyPatients: 'Mutlu hasta',
      experience: 'Deneyim',
      specialists: 'Uzman hekim',
      autoclaveClass: 'Otoklav sınıfı',
      kvkkKicker: '6698 Sayılı Kanun Kapsamında',
      kvkkHeading: 'Kişisel Verilerin Korunması (KVKK) Aydınlatma Metni',
      kvkkIntro:
        'Kliniğimiz, hastalarımızın ve ziyaretçilerimizin kişisel ve özel nitelikli sağlık verilerini 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve ilgili mevzuata uygun olarak işler, saklar ve korur.',
      kvkkPurposeTitle: 'İşleme Amaçları',
      kvkkPurposeBody:
        'Ad, soyad, iletişim bilgileri, randevu talepleri ve tıbbi kayıtlarınız; randevu oluşturma ve onay süreçlerinin yürütülmesi, tıbbi teşhis, tedavi ve bakım hizmetlerinin sunulması ile yasal yükümlülüklerin yerine getirilmesi amacıyla işlenir.',
      kvkkSecurityTitle: 'Veri Güvenliği ve Saklama',
      kvkkSecurityBody:
        'Kişisel verileriniz yetkisiz erişime karşı teknik ve idari tedbirlerle korunur, üçüncü kişilerle yalnızca yasal zorunluluk veya açık rızanız kapsamında paylaşılır ve mevzuatta öngörülen süre boyunca saklanır.',
      kvkkRightsTitle: 'KVKK Madde 11 Kapsamındaki Haklarınız',
      kvkkRightsList: [
        'Kişisel verilerinizin işlenip işlenmediğini öğrenme ve bilgi talep etme',
        'İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme',
        'Eksik veya yanlış işlenen verilerin düzeltilmesini isteme',
        'Yasal şartlar çerçevesinde verilerin silinmesini veya yok edilmesini talep etme',
      ],
      kvkkContactLabel: 'Başvuru ve iletişim',
    },
    doctors: {
      kicker: 'Hekimlerimiz',
      heading: 'Uzman diş hekimi kadromuz',
      subtitle:
        'Her tedavi planı ilgili uzmanlık alanındaki hekimimiz tarafından değerlendirilir ve yazılı olarak sizinle paylaşılır.',
      yearsExpSuffix: 'yıl deneyim',
      educationLabel: 'Eğitim',
      bookButton: 'Bu Hekimden Randevu Al',
    },
    treatments: {
      kicker: 'Uygulamalar',
      heading: 'Tedavi alanlarımız',
      subtitle:
        'Tüm uygulamalarımız ön muayene ve dijital görüntüleme sonrasında kişiye özel olarak planlanır.',
      filterLabel: 'Uygulama kategorisi filtrele',
      categories: {
        all: 'Tümü',
        Estetik: 'Estetik',
        Cerrahi: 'Cerrahi',
        Ortodonti: 'Ortodonti',
        Koruyucu: 'Koruyucu',
      },
      bookLink: 'Randevu oluştur',
      emptyState: 'Bu kategoride kayıtlı uygulama bulunmuyor.',
    },
    contact: {
      kicker: 'İletişim',
      heading: 'Kliniğimize ulaşın',
      subtitle:
        'Sorularınız, ön bilgi talepleriniz veya randevu değişiklikleri için telefon, WhatsApp veya iletişim formunu kullanabilirsiniz.',
      addressLabel: 'Adres',
      phoneLabel: 'Telefon',
      emergencyLabel: 'Acil hat',
      emailLabel: 'E-posta',
      hoursHeading: 'Çalışma Saatleri',
      weekdays: 'Pazartesi – Cuma',
      saturday: 'Cumartesi',
      sunday: 'Pazar',
      whatsappButton: 'WhatsApp Üzerinden Yazın',
      formHeading: 'Bize Mesaj Gönderin',
      sentTitle: 'Mesajınız iletildi',
      sentDesc: 'Ekibimiz en kısa sürede e-posta veya telefon ile dönüş yapacaktır.',
      newMessageBtn: 'Yeni Mesaj Yaz',
      nameLabel: 'Adınız Soyadınız *',
      emailFieldLabel: 'E-posta Adresiniz *',
      phoneFieldLabel: 'Telefon (isteğe bağlı)',
      subjectLabel: 'Konu',
      subjectPlaceholder: 'Örn. İmplant bilgi talebi',
      messageLabel: 'Mesajınız *',
      messagePlaceholder: 'Sorularınızı buraya yazabilirsiniz...',
      sendButton: 'Mesajı Gönder',
      sendingButton: 'Gönderiliyor...',
      validationError: 'Lütfen ad, geçerli e-posta ve en az 10 karakterlik mesaj girin.',
      sendError: 'Mesajınız gönderilemedi.',
      connectionError: 'Bağlantı hatası oluştu. Lütfen tekrar deneyin.',
    },
    appointment: {
      kicker: 'Online Randevu',
      heading: 'Uygun tarih ve hekiminizi hemen seçin',
      description:
        'Talebiniz kaydedildiğinde size özel bir takip kodu oluşturulur ve kliniğimiz onay için sizi arar.',
      point2: 'İlk muayene ortalama 30 dakika sürer',
      successTitle: 'Randevu talebiniz alındı',
      successDesc: 'Klinik ekibimiz onay için en kısa sürede sizinle iletişime geçecektir.',
      refCodeLabel: 'Takip Kodu',
      newBookingBtn: 'Yeni Randevu Oluştur',
      nameLabel: 'Adınız Soyadınız *',
      namePlaceholder: 'Örn. Ayşe Yılmaz',
      phoneLabel: 'Telefon Numaranız *',
      phonePlaceholder: '05XX XXX XX XX',
      emailLabel: 'E-posta (isteğe bağlı)',
      treatmentLabel: 'Uygulama Seçimi *',
      doctorLabel: 'Hekim Tercihi *',
      dateLabel: 'Tercih Edilen Tarih *',
      timeLabel: 'Saat Dilimi *',
      notesLabel: 'Kısa Notunuz (isteğe bağlı)',
      notesPlaceholder: 'Şikayetiniz veya iletmek istediğiniz detaylar...',
      submitButton: 'Randevu Talebini Gönder',
      submittingButton: 'Kaydediliyor...',
      errorName: 'Lütfen ad ve soyadınızı girin.',
      errorPhone: 'Lütfen geçerli bir telefon numarası girin.',
      errorSubmit: 'Randevu talebi gönderilemedi.',
      errorConnection: 'Bağlantı hatası oluştu. Lütfen tekrar deneyin.',
    },
    footer: {
      pagesHeading: 'Sayfalar',
      contactHeading: 'İletişim & Saatler',
      phoneLabel: 'Telefon',
      emailLabel: 'E-posta',
      weekdays: 'Hafta içi',
      saturday: 'Cumartesi',
      sunday: 'Pazar',
      copyright: 'Tüm hakları saklıdır.',
      whatsappNote: 'Randevu ve bilgi için WhatsApp hattımızdan bize ulaşabilirsiniz.',
    },
    whatsapp: {
      dialogLabel: 'WhatsApp mesaj penceresi',
      subtitle: 'WhatsApp Bilgi ve Randevu Hattı',
      closeLabel: 'Kapat',
      helperText:
        'Sorunuzu veya tercih ettiğiniz randevu gününü yazıp doğrudan WhatsApp üzerinden ekibimize iletebilirsiniz.',
      textareaLabel: 'WhatsApp mesajınız',
      textareaPlaceholder: 'Mesajınızı yazın...',
      sendButton: 'WhatsApp ile Gönder',
      fabLabel: 'WhatsApp üzerinden yazın',
    },
    login: {
      checking: 'Kontrol Ediliyor...',
      setupTitle: 'İlk Yönetici Kurulumu',
      loginTitle: 'Yönetici Girişi',
      setupSubtitle:
        'Henüz yönetici hesabı tanımlanmadı. Kendi e-posta ve güçlü şifrenizi oluşturarak paneli kilitleyin.',
      loginSubtitle: 'Site içeriklerini, fotoğrafları ve randevuları yönetmek için giriş yapın.',
      closeLabel: 'Kapat',
      emailLabel: 'Yönetici E-posta Adresi',
      passwordLabel: 'Şifre',
      passwordPlaceholderSetup: 'En az 10 karakter (A-Z, a-z, 0-9)',
      passwordPlaceholderLogin: 'Şifreniz',
      passwordConfirmLabel: 'Şifre Tekrar',
      passwordConfirmPlaceholder: 'Şifrenizi tekrar girin',
      submitSetup: 'Yönetici Hesabını Oluştur ve Giriş Yap',
      submitLogin: 'Giriş Yap',
      submitting: 'Doğrulanıyor...',
      mismatchError: 'Girdiğiniz şifreler eşleşmiyor.',
      genericError: 'İşlem tamamlanamadı.',
      connectionError: 'Sunucuya bağlanılamadı. Lütfen tekrar deneyin.',
      securityNote:
        'Şifreler sunucuda güçlü tek yönlü hash ile korunur ve 5 hatalı denemede giriş geçici olarak kilitlenir.',
    },
    common: {
      loading: 'Yükleniyor...',
      retry: 'Tekrar Dene',
      loadError: 'Klinik içerikleri yüklenirken bir sorun oluştu. Lütfen sayfayı yenileyin.',
    },
  },

  en: {
    nav: {
      home: 'Home',
      about: 'About',
      doctors: 'Doctors',
      treatments: 'Treatments',
      contact: 'Contact',
      login: 'Login',
      adminPanel: 'Admin Panel',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      mainMenuLabel: 'Main menu',
      languageLabel: 'Select language',
      darkModeLabel: 'Dark mode',
      lightModeLabel: 'Light mode',
      bookAppointment: 'Book Appointment',
    },
    stats: {
      patientsServed: 'Patients treated',
      yearsExperience: 'Clinical experience',
      specialistsCount: 'Specialist dentists',
      sterilizationRate: 'Autoclave sterilization standard',
    },
    hero: {
      sectionLabel: 'Clinic showcase images',
      prevSlide: 'Previous photo',
      nextSlide: 'Next photo',
      slideTabLabel: 'Slide selection',
      photoLabel: 'photo',
    },
    home: {
      treatmentsKicker: 'Treatments',
      treatmentsHeading: 'Evidence-based modern dental care',
      seeAllTreatments: 'View all treatments',
      bookForTreatment: 'Book this treatment',
      doctorsKicker: 'Our Doctors',
      doctorsHeading: 'Experienced specialist team',
      seeAllDoctors: 'Meet the full team',
      scheduleAppointment: 'Book appointment',
      yearsExpSuffix: 'years experience',
    },
    about: {
      kicker: 'About Us',
      meetDoctors: 'Meet Our Doctors',
      contactUs: 'Contact Us',
      missionTitle: '01. Our Mission',
      visionTitle: '02. Our Vision',
      sterilizationTitle: '03. Sterilization',
      happyPatients: 'Happy patients',
      experience: 'Experience',
      specialists: 'Specialists',
      autoclaveClass: 'Autoclave class',
      kvkkKicker: 'Data Protection Notice',
      kvkkHeading: 'Personal Data Protection (KVKK Law No. 6698)',
      kvkkIntro:
        'Our clinic processes, stores, and safeguards personal and health-related data of patients and visitors strictly in compliance with Turkish Personal Data Protection Law No. 6698 (KVKK) and applicable regulations.',
      kvkkPurposeTitle: 'Purpose of Processing',
      kvkkPurposeBody:
        'Your name, contact details, appointment requests, and medical records are processed to schedule and confirm appointments, deliver dental diagnosis and treatment services, and fulfill statutory obligations.',
      kvkkSecurityTitle: 'Data Security & Retention',
      kvkkSecurityBody:
        'Your data is protected by technical and administrative safeguards against unauthorized access, shared only where legally required or with explicit consent, and retained strictly for legally mandated periods.',
      kvkkRightsTitle: 'Your Rights Under Article 11',
      kvkkRightsList: [
        'Learn whether your personal data is processed and request related information',
        'Learn the purpose of processing and whether it is used accordingly',
        'Request correction of incomplete or inaccurately processed data',
        'Request deletion or destruction of data under statutory conditions',
      ],
      kvkkContactLabel: 'Data controller contact',
    },
    doctors: {
      kicker: 'Our Doctors',
      heading: 'Specialist dental team',
      subtitle:
        'Every treatment plan is evaluated by the relevant specialist and shared with you in writing.',
      yearsExpSuffix: 'years experience',
      educationLabel: 'Education',
      bookButton: 'Book with This Doctor',
    },
    treatments: {
      kicker: 'Treatments',
      heading: 'Our areas of care',
      subtitle:
        'All treatments are individually planned after an initial examination and digital imaging.',
      filterLabel: 'Filter treatment category',
      categories: {
        all: 'All',
        Estetik: 'Aesthetic',
        Cerrahi: 'Surgical',
        Ortodonti: 'Orthodontics',
        Koruyucu: 'Preventive',
      },
      bookLink: 'Book appointment',
      emptyState: 'No treatments found in this category.',
    },
    contact: {
      kicker: 'Contact',
      heading: 'Reach our clinic',
      subtitle:
        'Use phone, WhatsApp, or the contact form for inquiries, consultations, or appointment changes.',
      addressLabel: 'Address',
      phoneLabel: 'Phone',
      emergencyLabel: 'Emergency line',
      emailLabel: 'Email',
      hoursHeading: 'Opening Hours',
      weekdays: 'Monday – Friday',
      saturday: 'Saturday',
      sunday: 'Sunday',
      whatsappButton: 'Chat on WhatsApp',
      formHeading: 'Send Us a Message',
      sentTitle: 'Message received',
      sentDesc: 'Our team will get back to you shortly by email or phone.',
      newMessageBtn: 'Send Another Message',
      nameLabel: 'Full Name *',
      emailFieldLabel: 'Email Address *',
      phoneFieldLabel: 'Phone (optional)',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'e.g. Implant inquiry',
      messageLabel: 'Message *',
      messagePlaceholder: 'Write your questions here...',
      sendButton: 'Send Message',
      sendingButton: 'Sending...',
      validationError: 'Please enter your name, a valid email, and a message of at least 10 characters.',
      sendError: 'Could not send your message.',
      connectionError: 'Connection error. Please try again.',
    },
    appointment: {
      kicker: 'Online Appointment',
      heading: 'Choose your preferred date and dentist',
      description:
        'Once submitted, you receive a reference code and our clinic calls to confirm.',
      point2: 'Initial examination takes about 30 minutes',
      successTitle: 'Appointment request received',
      successDesc: 'Our clinic team will contact you shortly to confirm.',
      refCodeLabel: 'Reference Code',
      newBookingBtn: 'Book Another Appointment',
      nameLabel: 'Full Name *',
      namePlaceholder: 'e.g. John Smith',
      phoneLabel: 'Phone Number *',
      phonePlaceholder: '+90 5XX XXX XX XX',
      emailLabel: 'Email (optional)',
      treatmentLabel: 'Treatment *',
      doctorLabel: 'Preferred Dentist *',
      dateLabel: 'Preferred Date *',
      timeLabel: 'Time Slot *',
      notesLabel: 'Short Note (optional)',
      notesPlaceholder: 'Symptoms or additional details...',
      submitButton: 'Submit Appointment Request',
      submittingButton: 'Submitting...',
      errorName: 'Please enter your full name.',
      errorPhone: 'Please enter a valid phone number.',
      errorSubmit: 'Could not submit your appointment request.',
      errorConnection: 'Connection error. Please try again.',
    },
    footer: {
      pagesHeading: 'Pages',
      contactHeading: 'Contact & Hours',
      phoneLabel: 'Phone',
      emailLabel: 'Email',
      weekdays: 'Weekdays',
      saturday: 'Saturday',
      sunday: 'Sunday',
      copyright: 'All rights reserved.',
      whatsappNote: 'Reach us on WhatsApp for appointments and information.',
    },
    whatsapp: {
      dialogLabel: 'WhatsApp chat window',
      subtitle: 'WhatsApp Info & Appointment Line',
      closeLabel: 'Close',
      helperText: 'Write your question or preferred date and send it directly to our team via WhatsApp.',
      textareaLabel: 'Your WhatsApp message',
      textareaPlaceholder: 'Type your message...',
      sendButton: 'Send via WhatsApp',
      fabLabel: 'Chat on WhatsApp',
    },
    login: {
      checking: 'Checking...',
      setupTitle: 'Initial Admin Setup',
      loginTitle: 'Admin Login',
      setupSubtitle:
        'No admin account is set yet. Create your email and strong password to lock the panel.',
      loginSubtitle: 'Sign in to manage site content, photos, and appointments.',
      closeLabel: 'Close',
      emailLabel: 'Admin Email Address',
      passwordLabel: 'Password',
      passwordPlaceholderSetup: 'At least 10 chars (A-Z, a-z, 0-9)',
      passwordPlaceholderLogin: 'Your password',
      passwordConfirmLabel: 'Confirm Password',
      passwordConfirmPlaceholder: 'Re-enter your password',
      submitSetup: 'Create Admin Account & Sign In',
      submitLogin: 'Sign In',
      submitting: 'Verifying...',
      mismatchError: 'Passwords do not match.',
      genericError: 'Could not complete request.',
      connectionError: 'Could not reach server. Please try again.',
      securityNote:
        'Passwords are stored using strong one-way hashing on the server and lock temporarily after 5 failed attempts.',
    },
    common: {
      loading: 'Loading...',
      retry: 'Try Again',
      loadError: 'Failed to load clinic content. Please refresh the page.',
    },
  },

  de: {
    nav: {
      home: 'Startseite',
      about: 'Über uns',
      doctors: 'Ärzte',
      treatments: 'Behandlungen',
      contact: 'Kontakt',
      login: 'Anmelden',
      adminPanel: 'Verwaltung',
      openMenu: 'Menü öffnen',
      closeMenu: 'Menü schließen',
      mainMenuLabel: 'Hauptmenü',
      languageLabel: 'Sprache wählen',
      darkModeLabel: 'Dunkelmodus',
      lightModeLabel: 'Hellmodus',
      bookAppointment: 'Termin buchen',
    },
    stats: {
      patientsServed: 'Behandelte Patienten',
      yearsExperience: 'Klinische Erfahrung',
      specialistsCount: 'Fachzahnärzte',
      sterilizationRate: 'Autoklav-Sterilisationsstandard',
    },
    hero: {
      sectionLabel: 'Klinik-Bildergalerie',
      prevSlide: 'Vorheriges Foto',
      nextSlide: 'Nächstes Foto',
      slideTabLabel: 'Folienauswahl',
      photoLabel: 'Foto',
    },
    home: {
      treatmentsKicker: 'Behandlungen',
      treatmentsHeading: 'Evidenzbasierte moderne Zahnmedizin',
      seeAllTreatments: 'Alle Behandlungen',
      bookForTreatment: 'Termin für diese Behandlung',
      doctorsKicker: 'Unser Team',
      doctorsHeading: 'Erfahrene Fachzahnärzte',
      seeAllDoctors: 'Gesamtes Team ansehen',
      scheduleAppointment: 'Termin planen',
      yearsExpSuffix: 'Jahre Erfahrung',
    },
    about: {
      kicker: 'Über uns',
      meetDoctors: 'Unsere Ärzte kennenlernen',
      contactUs: 'Kontakt aufnehmen',
      missionTitle: '01. Unsere Mission',
      visionTitle: '02. Unsere Vision',
      sterilizationTitle: '03. Sterilisation',
      happyPatients: 'Zufriedene Patienten',
      experience: 'Erfahrung',
      specialists: 'Fachärzte',
      autoclaveClass: 'Autoklav-Klasse',
      kvkkKicker: 'Datenschutzhinweis',
      kvkkHeading: 'Schutz personenbezogener Daten (KVKK Gesetz Nr. 6698)',
      kvkkIntro:
        'Unsere Klinik verarbeitet, speichert und schützt personenbezogene Daten sowie Gesundheitsdaten von Patienten und Besuchern gemäß dem türkischen Datenschutzgesetz Nr. 6698 (KVKK) und geltenden Vorschriften.',
      kvkkPurposeTitle: 'Zweck der Verarbeitung',
      kvkkPurposeBody:
        'Name, Kontaktdaten, Terminanfragen und medizinische Unterlagen werden zur Terminplanung, zur Durchführung zahnärztlicher Diagnostik und Behandlung sowie zur Erfüllung gesetzlicher Pflichten verarbeitet.',
      kvkkSecurityTitle: 'Datensicherheit & Aufbewahrung',
      kvkkSecurityBody:
        'Ihre Daten werden durch technische und organisatorische Maßnahmen vor unbefugtem Zugriff geschützt, nur bei gesetzlicher Pflicht oder Einwilligung weitergegeben und nur für die vorgeschriebene Dauer gespeichert.',
      kvkkRightsTitle: 'Ihre Rechte nach Artikel 11',
      kvkkRightsList: [
        'Auskunft darüber, ob und wie Ihre personenbezogenen Daten verarbeitet werden',
        'Information über den Verarbeitungszweck und die zweckgemäße Nutzung',
        'Berichtigung unvollständiger oder unrichtig verarbeiteter Daten',
        'Löschung oder Vernichtung der Daten im Rahmen der gesetzlichen Vorgaben',
      ],
      kvkkContactLabel: 'Kontakt Datenschutz',
    },
    doctors: {
      kicker: 'Unsere Ärzte',
      heading: 'Unser Fachärzteteam',
      subtitle:
        'Jeder Behandlungsplan wird von unseren Fachzahnärzten geprüft und schriftlich mit Ihnen geteilt.',
      yearsExpSuffix: 'Jahre Erfahrung',
      educationLabel: 'Ausbildung',
      bookButton: 'Termin bei diesem Arzt',
    },
    treatments: {
      kicker: 'Behandlungen',
      heading: 'Unsere Behandlungsbereiche',
      subtitle:
        'Alle Behandlungen werden nach Erstuntersuchung und digitaler Bildgebung individuell geplant.',
      filterLabel: 'Behandlungskategorie filtern',
      categories: {
        all: 'Alle',
        Estetik: 'Ästhetik',
        Cerrahi: 'Chirurgie',
        Ortodonti: 'Kieferorthopädie',
        Koruyucu: 'Prophylaxe',
      },
      bookLink: 'Termin vereinbaren',
      emptyState: 'Keine Behandlungen in dieser Kategorie.',
    },
    contact: {
      kicker: 'Kontakt',
      heading: 'Kontaktieren Sie uns',
      subtitle:
        'Für Fragen, Erstberatungen oder Terminänderungen erreichen Sie uns telefonisch, per WhatsApp oder über das Formular.',
      addressLabel: 'Adresse',
      phoneLabel: 'Telefon',
      emergencyLabel: 'Notfallnummer',
      emailLabel: 'E-Mail',
      hoursHeading: 'Öffnungszeiten',
      weekdays: 'Montag – Freitag',
      saturday: 'Samstag',
      sunday: 'Sonntag',
      whatsappButton: 'Per WhatsApp schreiben',
      formHeading: 'Nachricht senden',
      sentTitle: 'Nachricht gesendet',
      sentDesc: 'Unser Team meldet sich in Kürze per E-Mail oder Telefon.',
      newMessageBtn: 'Neue Nachricht',
      nameLabel: 'Vollständiger Name *',
      emailFieldLabel: 'E-Mail-Adresse *',
      phoneFieldLabel: 'Telefon (optional)',
      subjectLabel: 'Betreff',
      subjectPlaceholder: 'z. B. Implantat-Anfrage',
      messageLabel: 'Nachricht *',
      messagePlaceholder: 'Schreiben Sie Ihre Frage hier...',
      sendButton: 'Nachricht senden',
      sendingButton: 'Wird gesendet...',
      validationError:
        'Bitte geben Sie Name, gültige E-Mail und mindestens 10 Zeichen Nachricht ein.',
      sendError: 'Nachricht konnte nicht gesendet werden.',
      connectionError: 'Verbindungsfehler. Bitte erneut versuchen.',
    },
    appointment: {
      kicker: 'Online-Termin',
      heading: 'Wunschtermin und Zahnarzt wählen',
      description:
        'Sie erhalten einen Referenzcode und unser Team ruft zur Bestätigung an.',
      point2: 'Erstberatung dauert ca. 30 Minuten',
      successTitle: 'Terminanfrage erhalten',
      successDesc: 'Unser Team wird sich in Kürze zur Bestätigung melden.',
      refCodeLabel: 'Referenzcode',
      newBookingBtn: 'Neuen Termin buchen',
      nameLabel: 'Vollständiger Name *',
      namePlaceholder: 'z. B. Anna Müller',
      phoneLabel: 'Telefonnummer *',
      phonePlaceholder: '+90 5XX XXX XX XX',
      emailLabel: 'E-Mail (optional)',
      treatmentLabel: 'Behandlung *',
      doctorLabel: 'Zahnarzt *',
      dateLabel: 'Wunschdatum *',
      timeLabel: 'Uhrzeit *',
      notesLabel: 'Kurze Notiz (optional)',
      notesPlaceholder: 'Beschwerden oder Hinweise...',
      submitButton: 'Terminanfrage senden',
      submittingButton: 'Wird gespeichert...',
      errorName: 'Bitte geben Sie Ihren vollständigen Namen ein.',
      errorPhone: 'Bitte geben Sie eine gültige Telefonnummer ein.',
      errorSubmit: 'Terminanfrage konnte nicht gesendet werden.',
      errorConnection: 'Verbindungsfehler. Bitte erneut versuchen.',
    },
    footer: {
      pagesHeading: 'Seiten',
      contactHeading: 'Kontakt & Zeiten',
      phoneLabel: 'Telefon',
      emailLabel: 'E-Mail',
      weekdays: 'Mo–Fr',
      saturday: 'Samstag',
      sunday: 'Sonntag',
      copyright: 'Alle Rechte vorbehalten.',
      whatsappNote: 'Für Termine und Infos erreichen Sie uns auch über WhatsApp.',
    },
    whatsapp: {
      dialogLabel: 'WhatsApp-Nachrichtenfenster',
      subtitle: 'WhatsApp Info- & Terminservice',
      closeLabel: 'Schließen',
      helperText:
        'Schreiben Sie Ihre Frage oder Ihren Wunschtermin und senden Sie sie direkt über WhatsApp.',
      textareaLabel: 'Ihre WhatsApp-Nachricht',
      textareaPlaceholder: 'Nachricht eingeben...',
      sendButton: 'Mit WhatsApp senden',
      fabLabel: 'Über WhatsApp schreiben',
    },
    login: {
      checking: 'Wird geprüft...',
      setupTitle: 'Erste Admin-Einrichtung',
      loginTitle: 'Admin-Anmeldung',
      setupSubtitle:
        'Noch kein Administrator angelegt. Erstellen Sie E-Mail und starkes Passwort, um das Panel zu sichern.',
      loginSubtitle: 'Melden Sie sich an, um Inhalte, Fotos und Termine zu verwalten.',
      closeLabel: 'Schließen',
      emailLabel: 'Admin-E-Mail-Adresse',
      passwordLabel: 'Passwort',
      passwordPlaceholderSetup: 'Mind. 10 Zeichen (A-Z, a-z, 0-9)',
      passwordPlaceholderLogin: 'Ihr Passwort',
      passwordConfirmLabel: 'Passwort bestätigen',
      passwordConfirmPlaceholder: 'Passwort erneut eingeben',
      submitSetup: 'Konto erstellen & anmelden',
      submitLogin: 'Anmelden',
      submitting: 'Wird geprüft...',
      mismatchError: 'Die Passwörter stimmen nicht überein.',
      genericError: 'Vorgang konnte nicht abgeschlossen werden.',
      connectionError: 'Server nicht erreichbar. Bitte erneut versuchen.',
      securityNote:
        'Passwörter werden sicher gehasht und nach 5 Fehlversuchen vorübergehend gesperrt.',
    },
    common: {
      loading: 'Wird geladen...',
      retry: 'Erneut versuchen',
      loadError: 'Klinikinhalte konnten nicht geladen werden. Bitte Seite neu laden.',
    },
  },

  ar: {
    nav: {
      home: 'الرئيسية',
      about: 'عن العيادة',
      doctors: 'أطباؤنا',
      treatments: 'العلاجات',
      contact: 'اتصل بنا',
      login: 'تسجيل الدخول',
      adminPanel: 'لوحة الإدارة',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
      mainMenuLabel: 'القائمة الرئيسية',
      languageLabel: 'اختيار اللغة',
      darkModeLabel: 'الوضع الداكن',
      lightModeLabel: 'الوضع الفاتح',
      bookAppointment: 'احجز موعداً',
    },
    stats: {
      patientsServed: 'مريض تم علاجه',
      yearsExperience: 'سنوات الخبرة السريرية',
      specialistsCount: 'أطباء متخصصون',
      sterilizationRate: 'معيار تعقيم الأوتوكلاف',
    },
    hero: {
      sectionLabel: 'صور واجهة العيادة',
      prevSlide: 'الصورة السابقة',
      nextSlide: 'الصورة التالية',
      slideTabLabel: 'اختيار الشريحة',
      photoLabel: 'صورة',
    },
    home: {
      treatmentsKicker: 'علاجاتنا',
      treatmentsHeading: 'رعاية أسنان حديثة قائمة على الدليل العلمي',
      seeAllTreatments: 'عرض جميع العلاجات',
      bookForTreatment: 'احجز لهذا العلاج',
      doctorsKicker: 'أطباؤنا',
      doctorsHeading: 'فريق طبي متخصص ذو خبرة',
      seeAllDoctors: 'التعرف على كامل الفريق',
      scheduleAppointment: 'حجز موعد',
      yearsExpSuffix: 'سنوات خبرة',
    },
    about: {
      kicker: 'عن العيادة',
      meetDoctors: 'تعرّف على أطبائنا',
      contactUs: 'تواصل معنا',
      missionTitle: '01. رسالتنا',
      visionTitle: '02. رؤيتنا',
      sterilizationTitle: '03. التعقيم',
      happyPatients: 'مرضى سعداء',
      experience: 'الخبرة',
      specialists: 'أطباء متخصصون',
      autoclaveClass: 'فئة التعقيم',
      kvkkKicker: 'إشعار حماية البيانات',
      kvkkHeading: 'حماية البيانات الشخصية (قانون KVKK رقم 6698)',
      kvkkIntro:
        'تقوم عيادتنا بمعالجة وتخزين وحماية البيانات الشخصية والصحية للمرضى والزوار وفقاً لقانون حماية البيانات الشخصية التركي رقم 6698 (KVKK) واللوائح المعمول بها.',
      kvkkPurposeTitle: 'أغراض المعالجة',
      kvkkPurposeBody:
        'تُعالج بيانات الاسم والتواصل وطلبات المواعيد والسجلات الطبية لتنظيم وتأكيد المواعيد، وتقديم خدمات التشخيص والعلاج الطبي، والوفاء بالالتزامات القانونية.',
      kvkkSecurityTitle: 'أمن البيانات والاحتفاظ بها',
      kvkkSecurityBody:
        'تُحمى بياناتك بتدابير تقنية وإدارية ضد أي وصول غير مصرح به، ولا تتم مشاركتها إلا عند الضرورة القانونية أو بموافقة صريحة، وتُحفظ خلال المدد القانونية المقررة.',
      kvkkRightsTitle: 'حقوقك بموجب المادة 11 من القانون',
      kvkkRightsList: [
        'معرفة ما إذا كانت بياناتك الشخصية تُعالج وطلب معلومات عنها',
        'معرفة الغرض من المعالجة والتحقق من استخدامها وفق ذلك الغرض',
        'طلب تصحيح البيانات غير المكتملة أو غير الصحيحة',
        'طلب حذف البيانات أو إتلافها وفق الشروط القانونية',
      ],
      kvkkContactLabel: 'التواصل بشأن البيانات',
    },
    doctors: {
      kicker: 'أطباؤنا',
      heading: 'كادر أطباء الأسنان المتخصص',
      subtitle: 'يتم تقييم كل خطة علاجية من قِبل الطبيب المختص ومشاركتها معك خطياً بوضوح.',
      yearsExpSuffix: 'سنوات خبرة',
      educationLabel: 'التعليم',
      bookButton: 'احجز مع هذا الطبيب',
    },
    treatments: {
      kicker: 'العلاجات',
      heading: 'مجالات العلاج لدينا',
      subtitle: 'يتم تخطيط جميع العلاجات بشكل فردي بعد الفحص الأولي والتصوير الرقمي.',
      filterLabel: 'تصفية فئة العلاج',
      categories: {
        all: 'الكل',
        Estetik: 'تجميلي',
        Cerrahi: 'جراحي',
        Ortodonti: 'تقويم الأسنان',
        Koruyucu: 'وقائي',
      },
      bookLink: 'حجز موعد',
      emptyState: 'لا توجد علاجات مسجلة في هذه الفئة.',
    },
    contact: {
      kicker: 'اتصل بنا',
      heading: 'تواصل مع عيادتنا',
      subtitle:
        'للاستفسارات أو طلبات المعلومات أو تعديل المواعيد يمكنك التواصل عبر الهاتف أو واتساب أو النموذج.',
      addressLabel: 'العنوان',
      phoneLabel: 'الهاتف',
      emergencyLabel: 'خط الطوارئ',
      emailLabel: 'البريد الإلكتروني',
      hoursHeading: 'ساعات العمل',
      weekdays: 'الاثنين – الجمعة',
      saturday: 'السبت',
      sunday: 'الأحد',
      whatsappButton: 'راسلنا عبر واتساب',
      formHeading: 'أرسل لنا رسالة',
      sentTitle: 'تم استلام رسالتك',
      sentDesc: 'سيتواصل معك فريقنا في أقرب وقت عبر البريد الإلكتروني أو الهاتف.',
      newMessageBtn: 'إرسال رسالة جديدة',
      nameLabel: 'الاسم الكامل *',
      emailFieldLabel: 'البريد الإلكتروني *',
      phoneFieldLabel: 'الهاتف (اختياري)',
      subjectLabel: 'الموضوع',
      subjectPlaceholder: 'مثال: استفسار عن زراعة الأسنان',
      messageLabel: 'الرسالة *',
      messagePlaceholder: 'اكتب سؤالك هنا...',
      sendButton: 'إرسال الرسالة',
      sendingButton: 'جارٍ الإرسال...',
      validationError: 'يرجى إدخال الاسم وبريد إلكتروني صحيح ورسالة لا تقل عن 10 أحرف.',
      sendError: 'تعذّر إرسال رسالتك.',
      connectionError: 'خطأ في الاتصال. يرجى المحاولة مرة أخرى.',
    },
    appointment: {
      kicker: 'حجز موعد إلكتروني',
      heading: 'اختر التاريخ والطبيب المناسب لك الآن',
      description:
        'عند إرسال طلبك تحصل على رمز متابعة وسيتصل بك فريقنا للتأكيد.',
      point2: 'يستغرق الفحص الأولي قرابة 30 دقيقة',
      successTitle: 'تم استلام طلب الموعد',
      successDesc: 'سيتواصل معك فريق العيادة قريباً لتأكيد الموعد.',
      refCodeLabel: 'رمز المتابعة',
      newBookingBtn: 'حجز موعد جديد',
      nameLabel: 'الاسم الكامل *',
      namePlaceholder: 'مثال: أحمد علي',
      phoneLabel: 'رقم الهاتف *',
      phonePlaceholder: '+90 5XX XXX XX XX',
      emailLabel: 'البريد الإلكتروني (اختياري)',
      treatmentLabel: 'العلاج المطلوب *',
      doctorLabel: 'الطبيب المفضل *',
      dateLabel: 'التاريخ المفضل *',
      timeLabel: 'الوقت *',
      notesLabel: 'ملاحظة قصيرة (اختياري)',
      notesPlaceholder: 'الأعراض أو أي تفاصيل إضافية...',
      submitButton: 'إرسال طلب الموعد',
      submittingButton: 'جارٍ الحفظ...',
      errorName: 'يرجى إدخال الاسم الكامل.',
      errorPhone: 'يرجى إدخال رقم هاتف صحيح.',
      errorSubmit: 'تعذّر إرسال طلب الموعد.',
      errorConnection: 'خطأ في الاتصال. يرجى المحاولة مرة أخرى.',
    },
    footer: {
      pagesHeading: 'الصفحات',
      contactHeading: 'التواصل وساعات العمل',
      phoneLabel: 'الهاتف',
      emailLabel: 'البريد الإلكتروني',
      weekdays: 'أيام الأسبوع',
      saturday: 'السبت',
      sunday: 'الأحد',
      copyright: 'جميع الحقوق محفوظة.',
      whatsappNote: 'يمكنك التواصل معنا عبر واتساب للمواعيد والاستفسارات.',
    },
    whatsapp: {
      dialogLabel: 'نافذة رسائل واتساب',
      subtitle: 'خط واتساب للمعلومات والمواعيد',
      closeLabel: 'إغلاق',
      helperText: 'اكتب سؤالك أو اليوم المفضل للموعد وأرسله مباشرة إلى فريقنا عبر واتساب.',
      textareaLabel: 'رسالة واتساب',
      textareaPlaceholder: 'اكتب رسالتك...',
      sendButton: 'إرسال عبر واتساب',
      fabLabel: 'راسلنا عبر واتساب',
    },
    login: {
      checking: 'جارٍ التحقق...',
      setupTitle: 'إعداد المدير الأول',
      loginTitle: 'دخول الإدارة',
      setupSubtitle: 'لم يتم إنشاء حساب مدير بعد. أدخل بريدك وكلمة مرور قوية لتأمين اللوحة.',
      loginSubtitle: 'سجّل الدخول لإدارة محتوى الموقع والصور والمواعيد.',
      closeLabel: 'إغلاق',
      emailLabel: 'البريد الإلكتروني للإدارة',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholderSetup: '10 أحرف على الأقل (A-Z, a-z, 0-9)',
      passwordPlaceholderLogin: 'كلمة المرور',
      passwordConfirmLabel: 'تأكيد كلمة المرور',
      passwordConfirmPlaceholder: 'أعد إدخال كلمة المرور',
      submitSetup: 'إنشاء حساب المدير والدخول',
      submitLogin: 'تسجيل الدخول',
      submitting: 'جارٍ التحقق...',
      mismatchError: 'كلمتا المرور غير متطابقتين.',
      genericError: 'تعذّر إتمام العملية.',
      connectionError: 'تعذّر الاتصال بالخادم. يرجى المحاولة مجدداً.',
      securityNote:
        'تُحفظ كلمات المرور بتجزئة آمنة على الخادم ويُقفل الدخول مؤقتاً بعد 5 محاولات خاطئة.',
    },
    common: {
      loading: 'جارٍ التحميل...',
      retry: 'إعادة المحاولة',
      loadError: 'حدث خطأ أثناء تحميل محتوى العيادة. يرجى تحديث الصفحة.',
    },
  },
};

const SETTINGS_TRANSLATIONS: Record<
  Exclude<Language, 'tr'>,
  Partial<SiteSettings> & { stats?: SiteSettings['stats'] }
> = {
  en: {
    tagline: 'Modern Oral & Dental Health Clinic',
    whatsappGreeting:
      'Hello, I would like to book an appointment and ask about treatments at Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği.',
    workingHoursSunday: 'Closed',
    aboutHeadline: 'Scientific diagnosis, calm atmosphere, and transparent planning',
    aboutStory:
      'Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği brings together digital imaging and minimally invasive dentistry to provide comfortable, predictable care. Every patient starts with a detailed examination, 3D scanning, and a written treatment schedule.',
    mission:
      'To protect oral health for patients of all ages through evidence-based methods, strict sterilization, and transparent communication.',
    vision:
      'To set the standard for digital dentistry with patient trust and clinical excellence at the center.',
    sterilizationNote:
      'All handpieces are sterilized after every patient in European EN 13060 Class-B autoclaves and stored in single-use sealed pouches.',
    stats: {
      patientsServed: '14,800+',
      yearsExperience: '16 Years',
      specialistsCount: '6 Specialists',
      sterilizationRate: 'EN 13060 B',
    },
  },
  de: {
    tagline: 'Moderne Klinik für Mund- und Zahngesundheit',
    whatsappGreeting:
      'Hallo, ich möchte einen Termin bei Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği vereinbaren und Infos zu Behandlungen erhalten.',
    workingHoursSunday: 'Geschlossen',
    aboutHeadline: 'Wissenschaftliche Diagnose, ruhige Atmosphäre und transparente Planung',
    aboutStory:
      'Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği verbindet digitale Bildgebung mit minimalinvasiver Zahnmedizin für angenehme und planbare Behandlungen. Jeder Patient beginnt mit einer gründlichen Untersuchung, 3D-Scans und einem schriftlichen Behandlungsplan.',
    mission:
      'Durch evidenzbasierte Methoden, strenge Sterilisation und offene Kommunikation die Zahngesundheit in jedem Alter langfristig zu schützen.',
    vision:
      'Maßstäbe in der digitalen Zahnmedizin zu setzen – mit Patientenvertrauen und klinischer Qualität im Mittelpunkt.',
    sterilizationNote:
      'Alle Instrumente werden nach jedem Patienten in europäischen Klasse-B-Autoklaven (EN 13060) sterilisiert und einzeln verpackt.',
    stats: {
      patientsServed: '14.800+',
      yearsExperience: '16 Jahre',
      specialistsCount: '6 Fachärzte',
      sterilizationRate: 'EN 13060 B',
    },
  },
  ar: {
    tagline: 'عيادة حديثة لصحة الفم والأسنان',
    whatsappGreeting:
      'مرحباً، أرغب في حجز موعد والحصول على معلومات عن العلاجات في Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği.',
    workingHoursSunday: 'مغلق',
    aboutHeadline: 'تشخيص علمي، بيئة هادئة وتخطيط علاجي شفاف',
    aboutStory:
      'تجمع Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği بين التصوير الرقمي وطب الأسنان طفيف التوغل لتقديم علاجات مريحة ونتائج متوقعة. يبدأ كل مريض بفحص شامل ومسح ثلاثي الأبعاد وجدول علاجي واضح.',
    mission:
      'حماية صحة الفم والأسنان لجميع الأعمار عبر أساليب علمية ومعايير تعقيم صارمة وتواصل شفاف.',
    vision:
      'أن نكون نموذجاً رائداً في طب الأسنان الرقمي يضع ثقة المريض وجودة الرعاية في المقام الأول.',
    sterilizationNote:
      'تُعقم جميع الأدوات بعد كل مريض بأجهزة أوتوكلاف أوروبية من الفئة B (EN 13060) وتُحفظ في عبوات معقمة للاستخدام الفردي.',
    stats: {
      patientsServed: '+14,800',
      yearsExperience: '16 عاماً',
      specialistsCount: '6 أطباء',
      sterilizationRate: 'EN 13060 B',
    },
  },
};

const SLIDE_TRANSLATIONS: Record<
  Exclude<Language, 'tr'>,
  Record<string, Partial<Pick<HeroSlide, 'kicker' | 'title' | 'subtitle' | 'ctaLabel'>>>
> = {
  en: {
    'slide-1': {
      kicker: 'Kadıköy · Istanbul',
      title: 'Calm, bright, and modern clinic experience',
      subtitle:
        'Daylit waiting areas and personalized scheduling make every dental visit comfortable.',
      ctaLabel: 'Book Online',
    },
    'slide-2': {
      kicker: 'Advanced Technology',
      title: 'Precision care with digital planning',
      subtitle:
        'Ergonomic treatment suites and international sterilization protocols for safe care.',
      ctaLabel: 'View Treatments',
    },
    'slide-3': {
      kicker: 'Aesthetic Dentistry',
      title: 'Natural smile design tailored to your face',
      subtitle:
        'We preserve natural tooth structure across zirconia, porcelain veneers, and whitening.',
      ctaLabel: 'Meet Our Doctors',
    },
    'slide-4': {
      kicker: '3D Scan & Implants',
      title: 'Digital scanning and guided implant surgery',
      subtitle:
        '3D tomography-guided implants and clear aligner planning shorten treatment times.',
      ctaLabel: 'Book Appointment',
    },
  },
  de: {
    'slide-1': {
      kicker: 'Kadıköy · Istanbul',
      title: 'Ruhige, helle und moderne Klinikatmosphäre',
      subtitle:
        'Tageslichtdurchflutete Wartebereiche und persönliche Terminplanung für entspannte Besuche.',
      ctaLabel: 'Online-Termin',
    },
    'slide-2': {
      kicker: 'Moderne Technik',
      title: 'Präzise Behandlungen dank digitaler Planung',
      subtitle:
        'Ergonomische Behandlungszimmer und internationale Sterilisationsprotokolle für Ihre Sicherheit.',
      ctaLabel: 'Behandlungen ansehen',
    },
    'slide-3': {
      kicker: 'Ästhetische Zahnmedizin',
      title: 'Natürliches Smile Design passend zu Ihrem Gesicht',
      subtitle:
        'Bei Zirkon, Veneers und Bleaching bewahren wir die natürliche Zahnsubstanz.',
      ctaLabel: 'Unsere Ärzte',
    },
    'slide-4': {
      kicker: '3D-Scan & Implantate',
      title: 'Digitaler Scan und schablonengeführte Chirurgie',
      subtitle:
        '3D-Tomografie für Implantate und Aligner verkürzt die Behandlungszeit spürbar.',
      ctaLabel: 'Termin buchen',
    },
  },
  ar: {
    'slide-1': {
      kicker: 'كاديكوي · إسطنبول',
      title: 'تجربة عيادة هادئة ومشرقة وعصرية',
      subtitle:
        'مساحات انتظار مضاءة بنور الشمس ومواعيد شخصية تجعل زيارتك لطبيب الأسنان مريحة.',
      ctaLabel: 'احجز الآن',
    },
    'slide-2': {
      kicker: 'تقنيات متقدمة',
      title: 'علاجات دقيقة بتخطيط رقمي متكامل',
      subtitle:
        'غرف علاج مريحة وبروتوكولات تعقيم وفق المعايير الدولية لسلامتك.',
      ctaLabel: 'تصفح العلاجات',
    },
    'slide-3': {
      kicker: 'تجميل الأسنان',
      title: 'تصميم ابتسامة طبيعية متناغمة مع ملامحك',
      subtitle:
        'نحافظ على بنية الأسنان الطبيعية في علاجات الزركونيوم والفينير والتبييض.',
      ctaLabel: 'تعرّف على أطبائنا',
    },
    'slide-4': {
      kicker: 'مسح ثلاثي الأبعاد وزراعة',
      title: 'تصوير رقمي دقيق وجراحة زراعة موجهة',
      subtitle:
        'تخطيط الزراعة والتقويم الشفاف بالأشعة ثلاثية الأبعاد يختصر مدة العلاج.',
      ctaLabel: 'حجز موعد',
    },
  },
};

const DOCTOR_TRANSLATIONS: Record<
  Exclude<Language, 'tr'>,
  Record<string, Partial<Pick<Doctor, 'title' | 'specialty' | 'education' | 'bio'>>>
> = {
  en: {
    'doc-1': {
      title: 'Founder Dentist',
      specialty: 'Oral & Maxillofacial Surgery · Implantology',
      education: 'Istanbul University Faculty of Dentistry (2009), PhD (2014)',
      bio: 'Focuses on advanced implant surgery, sinus lifting, and 3D guided full-arch rehabilitation.',
    },
    'doc-2': {
      title: 'Deputy Chief Dentist',
      specialty: 'Aesthetic & Prosthetic Dentistry',
      education: 'Marmara University Faculty of Dentistry (2013), Specialization (2017)',
      bio: 'Specializes in digital smile design, ultra-thin porcelain veneers, and biocompatible zirconia crowns.',
    },
    'doc-3': {
      title: 'Orthodontist',
      specialty: 'Orthodontics · Clear Aligner Therapy',
      education: 'Hacettepe University Faculty of Dentistry (2015), Specialization (2019)',
      bio: 'Provides invisible clear aligners for adults and teens, TMJ care, and preventive orthodontics.',
    },
  },
  de: {
    'doc-1': {
      title: 'Gründungszahnarzt',
      specialty: 'Oral- & Kieferchirurgie · Implantologie',
      education: 'Universität Istanbul, Zahnmedizin (2009), Promotion (2014)',
      bio: 'Schwerpunkt auf moderner Implantologie, Sinuslift und 3D-geführter Komplettrehabilitation.',
    },
    'doc-2': {
      title: 'Stellv. Chefärztin',
      specialty: 'Ästhetische & Prothetische Zahnmedizin',
      education: 'Marmara-Universität, Zahnmedizin (2013), Facharztausbildung (2017)',
      bio: 'Spezialisiert auf digitales Smile Design, hauchdünne Veneers und biokompatible Zirkonkronen.',
    },
    'doc-3': {
      title: 'Kieferorthopäde',
      specialty: 'Kieferorthopädie · Transparente Schienen',
      education: 'Hacettepe-Universität, Zahnmedizin (2015), Facharztausbildung (2019)',
      bio: 'Spezialisiert auf unsichtbare Aligner für Erwachsene und Jugendliche sowie Kiefergelenktherapie.',
    },
  },
  ar: {
    'doc-1': {
      title: 'الطبيب المؤسس',
      specialty: 'جراحة الفم والوجه والفكين · زراعة الأسنان',
      education: 'كلية طب الأسنان بجامعة إسطنبول (2009)، دكتوراه (2014)',
      bio: 'يركز على جراحة الزراعة المتقدمة ورفع الجيب الأنفي وإعادة التأهيل الكامل الموجه رقمياً.',
    },
    'doc-2': {
      title: 'نائبة كبير الأطباء',
      specialty: 'طب الأسنان التجميلي والتعويضي',
      education: 'كلية طب الأسنان بجامعة مرمرة (2013)، اختصاص (2017)',
      bio: 'متخصصة في تصميم الابتسامة الرقمي والقشور الخزفية الرقيقة وتيجان الزركونيوم.',
    },
    'doc-3': {
      title: 'أخصائي تقويم الأسنان',
      specialty: 'تقويم الأسنان · القوالب الشفافة',
      education: 'كلية طب الأسنان بجامعة حجة تبه (2015)، اختصاص (2019)',
      bio: 'يقدم علاجات التقويم الشفاف للبالغين واليافعين وعلاج اضطرابات مفصل الفك.',
    },
  },
};

const TREATMENT_TRANSLATIONS: Record<
  Exclude<Language, 'tr'>,
  Record<string, Partial<Pick<Treatment, 'title' | 'duration' | 'shortDescription' | 'details'>>>
> = {
  en: {
    'tr-1': {
      title: 'Digital Dental Implants',
      duration: '45–60 min',
      shortDescription: 'Titanium or ceramic implants guided by 3D tomography.',
      details:
        'Missing teeth are restored without affecting neighboring teeth. Bone density is measured digitally and placed using custom guides.',
    },
    'tr-2': {
      title: 'Porcelain Veneers & Smile Design',
      duration: '2–3 Visits',
      shortDescription: 'Ultra-thin ceramic shells requiring minimal enamel preparation.',
      details:
        'Facial proportions, lip line, and natural shade are analyzed digitally with a mock-up preview before final bonding.',
    },
    'tr-3': {
      title: 'Zirconia Crowns',
      duration: '5–7 Days',
      shortDescription: 'Metal-free, highly translucent, biocompatible restorations.',
      details:
        'Strong gum compatibility makes zirconia ideal for both front-tooth aesthetics and durable molar chewing support.',
    },
    'tr-4': {
      title: 'Clear Aligners',
      duration: '6–18 Months',
      shortDescription: 'Discreet, removable trays for gradual teeth alignment.',
      details:
        'Planned via 3D intraoral scanning so you can preview progress and easily remove trays while eating or brushing.',
    },
    'tr-5': {
      title: 'In-Office Whitening',
      duration: '45 min',
      shortDescription: 'Supervised clinical brightening with protective gum barriers.',
      details:
        'Desensitizing gels support patient comfort while achieving several shades brighter in a single appointment.',
    },
    'tr-6': {
      title: 'Preventive Care & Endodontics',
      duration: '30–60 min',
      shortDescription: 'Scaling, routine check-ups, and microscope-assisted root canals.',
      details:
        'Focused on preserving natural teeth with regular six-month maintenance and precise endodontic treatment.',
    },
  },
  de: {
    'tr-1': {
      title: 'Digitale Implantologie',
      duration: '45–60 Min.',
      shortDescription: 'Titan- oder Keramikimplantate mit 3D-Tomografie-Führung.',
      details:
        'Fehlende Zähne werden schonend ersetzt, ohne Nachbarzähne zu beschleifen. Die Knochendichte wird digital vermessen.',
    },
    'tr-2': {
      title: 'Veneers & Smile Design',
      duration: '2–3 Termine',
      shortDescription: 'Hauchdünne Keramikschalen mit minimalem Zahnsubstanzverlust.',
      details:
        'Gesichtsproportionen und Zahnfarbe werden digital analysiert und vorab als Mock-up anprobiert.',
    },
    'tr-3': {
      title: 'Zirkonkronen',
      duration: '5–7 Tage',
      shortDescription: 'Metallfreie, lichtdurchlässige und biokompatible Restaurationen.',
      details:
        'Ausgezeichnete Zahnfleischverträglichkeit für natürliche Ästhetik im Front- und Seitenzahnbereich.',
    },
    'tr-4': {
      title: 'Transparente Zahnschienen',
      duration: '6–18 Monate',
      shortDescription: 'Unauffällige, herausnehmbare Schienen für gerade Zähne.',
      details:
        'Mit 3D-Intraoralscanner geplant; beim Essen und Zähneputzen einfach herausnehmbar.',
    },
    'tr-5': {
      title: 'Praxis-Bleaching',
      duration: '45 Min.',
      shortDescription: 'Kontrollierte Zahnaufhellung mit Zahnfleischschutz.',
      details:
        'Schützende Gele minimieren Empfindlichkeit für ein natürlich helleres Ergebnis in einer Sitzung.',
    },
    'tr-6': {
      title: 'Prophylaxe & Wurzelbehandlung',
      duration: '30–60 Min.',
      shortDescription: 'Zahnreinigung, Vorsorge und mikroskopgestützte Endodontie.',
      details:
        'Unser Fokus liegt auf dem Erhalt Ihrer natürlichen Zähne durch halbjährliche Kontrollen und präzise Therapie.',
    },
  },
  ar: {
    'tr-1': {
      title: 'زراعة الأسنان الرقمية',
      duration: '45–60 دقيقة',
      shortDescription: 'غرسات تيتانيوم أو سيراميك بتوجيه الأشعة ثلاثية الأبعاد.',
      details:
        'نستعيد الأسنان المفقودة دون الإضرار بالأسنان المجاورة، مع قياس كثافة العظم رقمياً واستخدام أدلة جراحية مخصصة.',
    },
    'tr-2': {
      title: 'الفينير وتصميم الابتسامة',
      duration: '2–3 جلسات',
      shortDescription: 'قشور خزفية فائقة الرقة تحافظ على مينا الأسنان.',
      details:
        'يتم تحليل تناسب الوجه ولون الأسنان رقمياً مع تجربة مؤقتة لرؤية ابتسامتك الجديدة قبل التثبيت النهائي.',
    },
    'tr-3': {
      title: 'تيجان الزركونيوم',
      duration: '5–7 أيام',
      shortDescription: 'تركيبات خالية من المعدن عالية الشفافية ومتوافقة حيوياً.',
      details:
        'تتميز بتوافق ممتاز مع اللثة وتمنح مظهراً طبيعياً للأسنان الأمامية وقوة مضغ عالية للخلفية.',
    },
    'tr-4': {
      title: 'التقويم الشفاف',
      duration: '6–18 شهراً',
      shortDescription: 'قوالب شفافة قابلة للإزالة لترتيب الأسنان تدريجياً.',
      details:
        'تُخطط عبر ماسح ثلاثي الأبعاد داخل الفم، ويمكن إزالتها بسهولة أثناء الأكل وتنظيف الأسنان.',
    },
    'tr-5': {
      title: 'تبييض الأسنان بالعيادة',
      duration: '45 دقيقة',
      shortDescription: 'تبييض سريري آمن مع حماية كاملة للثة.',
      details:
        'تساعد المواد الواقية على تقليل الحساسية لتحقيق إشراقة طبيعية بعدة درجات خلال جلسة واحدة.',
    },
    'tr-6': {
      title: 'العناية الوقائية وعلاج الجذور',
      duration: '30–60 دقيقة',
      shortDescription: 'تنظيف الجير والفحوصات الدورية وعلاج العصب بالمجهر.',
      details:
        'نركز على الحفاظ على الأسنان الطبيعية عبر المتابعة كل ستة أشهر والعلاج الدقيق لقنوات الجذور.',
    },
  },
};

export function localizeSettings(settings: SiteSettings, lang: Language): SiteSettings {
  if (lang === 'tr') return settings;
  const tr = SETTINGS_TRANSLATIONS[lang];
  return {
    ...settings,
    ...tr,
    stats: tr.stats ? { ...settings.stats, ...tr.stats } : settings.stats,
  };
}

export function localizeHeroSlides(slides: HeroSlide[], lang: Language): HeroSlide[] {
  if (lang === 'tr') return slides;
  const map = SLIDE_TRANSLATIONS[lang];
  return slides.map((slide) => (map[slide.id] ? { ...slide, ...map[slide.id] } : slide));
}

export function localizeDoctors(doctors: Doctor[], lang: Language): Doctor[] {
  if (lang === 'tr') return doctors;
  const map = DOCTOR_TRANSLATIONS[lang];
  return doctors.map((doctor) => (map[doctor.id] ? { ...doctor, ...map[doctor.id] } : doctor));
}

export function localizeTreatments(treatments: Treatment[], lang: Language): Treatment[] {
  if (lang === 'tr') return treatments;
  const map = TREATMENT_TRANSLATIONS[lang];
  return treatments.map((item) => (map[item.id] ? { ...item, ...map[item.id] } : item));
}
