import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { ClinicDatabase, SeoSettings } from '../src/types/clinic.ts';

export function createDefaultSeo(): SeoSettings {
  return {
    metaTitle: 'Özel Ziyapaşa Diş Polikliniği | Adana Diş Hekimi',
    metaDescription:
      'Adana Seyhan’da uzman hekim kadrosuyla implant, zirkonyum, lamina, ortodonti ve estetik diş hekimliği. Hemen online randevu alın.',
    keywords:
      'adana diş kliniği, seyhan diş hekimi, ziyapaşa diş polikliniği, implant adana, zirkonyum kaplama, gülüş tasarımı, şeffaf plak',
    canonicalUrl: '',
    ogImageUrl: '',
    googleVerification: '',
    allowIndexing: true,
    localArea: 'Seyhan, Adana',
    updatedAt: new Date().toISOString(),
  };
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'clinic-db.json');

function createInitialDatabase(): ClinicDatabase {
  const now = new Date().toISOString();
  return {
    settings: {
      clinicName: 'Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği',
      tagline: 'Modern Ağız ve Diş Sağlığı Kliniği',
      phone: '+90 530 646 82 92',
      emergencyPhone: '+90 532 555 01 48',
      whatsappNumber: '905306468292',
      whatsappGreeting:
        "Merhaba, Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği'nden randevu ve tedavi bilgisi almak istiyorum.",
      email: 'info@ziyapasadis.com',
      address: 'Kurtuluş, 64009. Sk. Atakan Apt B Blok Kat:2 Daire:4, 01130 Seyhan/Adana',
      city: '',
      workingHoursWeekdays: '09:00 – 18:00',
      workingHoursSaturday: '09:00 – 12:00',
      workingHoursSunday: 'Kapalı',
      aboutHeadline: 'Bilimsel tanı, sakin ortam ve şeffaf tedavi planlaması',
      aboutStory:
        'Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği, dijital görüntüleme ve minimal invaziv diş hekimliği yaklaşımını bir araya getirerek hastalarına konforlu ve öngörülebilir tedaviler sunmak amacıyla kuruldu. Her hasta için ayrıntılı ilk muayene, üç boyutlu tarama ve yazılı tedavi takvimi ile ilerliyoruz.',
      mission:
        'Kanıta dayalı yöntemler, yüksek sterilizasyon disiplini ve açık iletişim ile her yaştan hastanın ağız ve diş sağlığını uzun yıllar korumak.',
      vision:
        'Türkiye’de dijital diş hekimliği standartlarını belirleyen, hasta güvenini ve klinik kaliteyi merkeze alan öncü bir sağlık kurumu olmak.',
      sterilizationNote:
        'Tüm el aletleri her hasta sonrasında Avrupa EN 13060 B-sınıfı otoklav cihazlarında sterilize edilir ve tek kullanımlık koruyucu paketlerde saklanır.',
      stats: {
        patientsServed: '14.800+',
        yearsExperience: '16 Yıl',
        specialistsCount: '6 Uzman',
        sterilizationRate: 'EN 13060 B',
      },
      updatedAt: now,
    },
    heroSlides: [
      {
        id: 'slide-1',
        kicker: 'Kadıköy · İstanbul',
        title: 'Sakin, ferah ve modern klinik deneyimi',
        subtitle:
          'Gün ışığı alan bekleme alanlarımız ve kişiye özel randevu akışımızla diş hekimi ziyaretinizi konforlu hale getiriyoruz.',
        imageUrl: '/src/assets/images/hero_clinic_lobby_1798131220092.jpg',
        ctaLabel: 'Online Randevu Al',
        order: 1,
      },
      {
        id: 'slide-2',
        kicker: 'İleri Teknoloji',
        title: 'Dijital planlama ile hassas tedaviler',
        subtitle:
          'Ergonomik tedavi ünitelerimiz ve uluslararası standartlarda sterilizasyon protokollerimizle güvenle hizmet veriyoruz.',
        imageUrl: '/src/assets/images/hero_dental_suite_1798131222850.jpg',
        ctaLabel: 'Uygulamaları İncele',
        order: 2,
      },
      {
        id: 'slide-3',
        kicker: 'Estetik Diş Hekimliği',
        title: 'Yüzünüzle uyumlu, doğal gülüş tasarımı',
        subtitle:
          'Zirkonyum, porselen lamina ve profesyonel beyazlatma uygulamalarında doğallığı ve diş dokusunu koruyoruz.',
        imageUrl: '/src/assets/images/hero_smile_portrait_1798131221159.jpg',
        ctaLabel: 'Hekimlerimizle Tanışın',
        order: 3,
      },
      {
        id: 'slide-4',
        kicker: '3B Tarama & İmplant',
        title: 'Ölçüsüz dijital tarama ve cerrahi rehber',
        subtitle:
          'Üç boyutlu tomografi destekli implant ve şeffaf plak planlaması sayesinde işlem süresini kısaltıyoruz.',
        imageUrl: '/src/assets/images/hero_digital_scan_1798131223470.jpg',
        ctaLabel: 'Randevu Oluştur',
        order: 4,
      },
    ],
    doctors: [
      {
        id: 'doc-1',
        name: 'Uzm. Dt. Kerem Aydın',
        title: 'Kurucu Hekim',
        specialty: 'Ağız, Diş ve Çene Cerrahisi · İmplantoloji',
        experienceYears: 16,
        education: 'İstanbul Üniversitesi Diş Hekimliği Fakültesi (2009), Doktora (2014)',
        bio: 'İleri implant cerrahisi, sinüs lifting ve üç boyutlu cerrahi rehber destekli tam çene rehabilitasyonları üzerine çalışmaktadır.',
        photoUrl: '/src/assets/images/doctor_male_lead_1798131222877.jpg',
        order: 1,
      },
      {
        id: 'doc-2',
        name: 'Uzm. Dt. Zeynep Kaya',
        title: 'Başhekim Yardımcısı',
        specialty: 'Estetik ve Protetik Diş Hekimliği',
        experienceYears: 12,
        education: 'Marmara Üniversitesi Diş Hekimliği Fakültesi (2013), Uzmanlık (2017)',
        bio: 'Dijital gülüş tasarımı, ultra ince porselen laminalar ve biyolojik uyumlu zirkonyum restorasyonlarda uzmanlaşmıştır.',
        photoUrl: '/src/assets/images/doctor_female_aesthetic_1798131223642.jpg',
        order: 2,
      },
      {
        id: 'doc-3',
        name: 'Uzm. Dt. Emre Demir',
        title: 'Uzman Diş Hekimi',
        specialty: 'Ortodonti · Şeffaf Plak Tedavisi',
        experienceYears: 10,
        education: 'Hacettepe Üniversitesi Diş Hekimliği Fakültesi (2015), Uzmanlık (2019)',
        bio: 'Yetişkin ve ergenlerde telsiz şeffaf plak tedavileri, çene eklemi bozuklukları ve koruyucu ortodonti alanlarında hizmet vermektedir.',
        photoUrl: '',
        order: 3,
      },
    ],
    treatments: [
      {
        id: 'tr-1',
        title: 'Dijital İmplant Tedavisi',
        category: 'Cerrahi',
        duration: '45–60 dk',
        shortDescription: '3B tomografi rehberliğinde titanyum veya seramik implant uygulamaları.',
        details:
          'Eksik dişlerin fonksiyon ve estetiğini komşu dişlere zarar vermeden geri kazandırıyoruz. Planlama aşamasında kemik yoğunluğu dijital olarak ölçülür ve işlem kişiye özel rehberlerle uygulanır.',
        order: 1,
      },
      {
        id: 'tr-2',
        title: 'Porselen Lamina & Gülüş Tasarımı',
        category: 'Estetik',
        duration: '2–3 Seans',
        shortDescription: 'Diş minesini minimum düzeyde aşındıran ultra ince yaprak porselenler.',
        details:
          'Yüz oranları, dudak hattı ve doğal diş rengi dijital ortamda analiz edilerek tedavi öncesinde geçici prova ile yeni gülüşünüzü görmeniz sağlanır.',
        order: 2,
      },
      {
        id: 'tr-3',
        title: 'Zirkonyum Kaplama',
        category: 'Estetik',
        duration: '5–7 Gün',
        shortDescription: 'Metal desteksiz, ışık geçirgenliği yüksek ve biyouyumlu restorasyonlar.',
        details:
          'Diş eti uyumu yüksek olan zirkonyum altyapılar, hem ön bölge estetiğinde hem de arka bölge çiğneme direncinde uzun ömürlü çözüm sunar.',
        order: 3,
      },
      {
        id: 'tr-4',
        title: 'Şeffaf Plak (Telsiz Ortodonti)',
        category: 'Ortodonti',
        duration: '6–18 Ay',
        shortDescription: 'Dışarıdan fark edilmeyen, çıkarılabilir plaklarla kademeli diş hizalama.',
        details:
          'Ağız içi 3B tarayıcı ile ölçü alınarak tüm tedavi süreci simüle edilir. Yemek ve diş fırçalama sırasında kolayca çıkarılabilir.',
        order: 4,
      },
      {
        id: 'tr-5',
        title: 'Ofis Tipi Diş Beyazlatma',
        category: 'Estetik',
        duration: '45 dk',
        shortDescription: 'Diş eti bariyerli, kontrollü klinik beyazlatma uygulaması.',
        details:
          'Hassasiyet kontrolü için koruyucu jeller eşliğinde tek seansta birkaç ton daha aydınlık ve doğal bir görünüm elde edilir.',
        order: 5,
      },
      {
        id: 'tr-6',
        title: 'Koruyucu Bakım & Kanal Tedavisi',
        category: 'Koruyucu',
        duration: '30–60 dk',
        shortDescription: 'Diş taşı temizliği, periyodik kontroller ve mikroskop destekli endodonti.',
        details:
          'Doğal dişleri korumayı önceliklendiren yaklaşımımızla altı aylık düzenli bakım ve hassas kanal tedavileri uyguluyoruz.',
        order: 6,
      },
    ],
    appointments: [],
    contactMessages: [],
    auditLogs: [],
    adminUser: null,
    users: [],
    uploads: {},
    seo: createDefaultSeo(),
  };
}

let cachedDb: ClinicDatabase | null = null;

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function loadDatabase(): ClinicDatabase {
  if (cachedDb) return cachedDb;
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDatabase();
    saveDatabase(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as ClinicDatabase;
    if (!Array.isArray(parsed.users)) {
      parsed.users = [];
    }
    if (!parsed.uploads || typeof parsed.uploads !== 'object' || Array.isArray(parsed.uploads)) {
      parsed.uploads = {};
    }
    const defaultSeo = createDefaultSeo();
    if (!parsed.seo || typeof parsed.seo !== 'object') {
      parsed.seo = defaultSeo;
    } else {
      parsed.seo = {
        ...defaultSeo,
        ...parsed.seo,
        allowIndexing: parsed.seo.allowIndexing !== false,
      };
    }
    cachedDb = parsed;
    return parsed;
  } catch {
    const initial = createInitialDatabase();
    saveDatabase(initial);
    return initial;
  }
}

export function saveDatabase(db: ClinicDatabase): void {
  ensureDirs();
  const tmpPath = `${DB_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, DB_PATH);
  cachedDb = db;
}

export function appendAuditLog(
  db: ClinicDatabase,
  action: string,
  actor: string,
  detail: string,
  ip: string
): void {
  db.auditLogs.unshift({
    id: crypto.randomUUID(),
    action: action.slice(0, 80),
    actor: actor.slice(0, 120),
    detail: detail.slice(0, 240),
    ip: ip.slice(0, 64),
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 200) {
    db.auditLogs = db.auditLogs.slice(0, 200);
  }
}
