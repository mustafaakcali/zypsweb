import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import type { AspNetFileSummary, ClinicDatabase } from '../src/types/clinic.ts';
import { loadDatabase } from './store.ts';

const ASPNET_ROOT = path.resolve(process.cwd(), 'aspnet48');
const UPLOADS_ROOT = path.resolve(process.cwd(), 'data', 'uploads');

const TEXT_EXTENSIONS = new Set([
  '.config',
  '.asax',
  '.ashx',
  '.aspx',
  '.master',
  '.cs',
  '.css',
  '.js',
  '.json',
  '.md',
  '.txt',
]);

const FILE_META: Record<string, { category: AspNetFileSummary['category']; description: string }> = {
  'Web.config': {
    category: 'Güvenlik',
    description: 'IIS / ASP.NET 4.8.0 yapılandırması, güvenlik başlıkları, FormsAuth ve data/ erişim engeli.',
  },
  'data/web.config': {
    category: 'Güvenlik',
    description: 'data/ klasörüne dışarıdan doğrudan HTTP erişimini kapatan IIS güvenlik kuralı.',
  },
  'data/clinic-db.json': {
    category: 'Veritabanı',
    description: 'Tüm klinik ayarları, slaytlar, hekimler ve uygulamalar (parola ve hasta verisi içermez).',
  },
  'Global.asax': {
    category: 'Güvenlik',
    description: 'Başlangıçta data/ klasörünü hazırlar ve sunucu sürüm başlıklarını temizler.',
  },
  'Uploads.ashx': {
    category: 'Güvenlik',
    description: 'data/uploads/ içindeki gerçek görselleri güvenli yol kontrolü ile sunan işleyici.',
  },
  'App_Code/ClinicModels.cs': {
    category: 'Veritabanı',
    description: 'data/clinic-db.json ile birebir uyumlu C# veri modelleri.',
  },
  'App_Code/ClinicStore.cs': {
    category: 'Veritabanı',
    description: 'Kilitli ve atomik yazma yapan dosya tabanlı JSON veri katmanı.',
  },
  'App_Code/SecurityHelper.cs': {
    category: 'Güvenlik',
    description: 'PBKDF2-SHA256 parola özetleme, Anti-CSRF, kilitleme ve magic-byte dosya yükleme güvenliği.',
  },
  'App_Code/LocalizationHelper.cs': {
    category: 'Arayüz',
    description: 'Türkçe, İngilizce, Almanca ve Arapça (RTL) çok dilli destek yardımcısı.',
  },
  'Content/site.css': {
    category: 'Arayüz',
    description: 'Modern mavi klinik temasının duyarlı stil dosyası.',
  },
  'Site.master': {
    category: 'Arayüz',
    description: 'Şeffaf logolu üst menü, dil seçici, alt bilgi ve WhatsApp bağlantısı.',
  },
  'Site.master.cs': {
    category: 'Arayüz',
    description: 'Master sayfa veri yükleme ve güvenli WhatsApp bağlantısı üretimi.',
  },
  'Default.aspx': {
    category: 'Arayüz',
    description: '4 fotoğraflı slider (sayaçsız), uygulamalar, hekimler ve uygulama seçimsiz randevu formu.',
  },
  'Default.aspx.cs': {
    category: 'Arayüz',
    description: 'Ana sayfa veri bağlama ve çift randevu engelli kayıt işlemi.',
  },
  'Kurumsal.aspx': {
    category: 'Arayüz',
    description: 'Klinik hikayesi, misyon, vizyon, sterilizasyon ve KVKK aydınlatma metni.',
  },
  'Kurumsal.aspx.cs': {
    category: 'Arayüz',
    description: 'Kurumsal sayfa verilerini data/clinic-db.json dosyasından yükler.',
  },
  'Hekimlerimiz.aspx': {
    category: 'Arayüz',
    description: 'Unvan ve deneyim yılı satırı olmadan sade hekim kartları.',
  },
  'Hekimlerimiz.aspx.cs': {
    category: 'Arayüz',
    description: 'Hekim kadrosunu ve görsellerini güvenli biçimde bağlar.',
  },
  'Uygulamalar.aspx': {
    category: 'Arayüz',
    description: 'Kategori filtreli tedavi ve uygulamalar sayfası.',
  },
  'Uygulamalar.aspx.cs': {
    category: 'Arayüz',
    description: 'Uygulamaları kategoriye göre filtreleyerek listeler.',
  },
  'Iletisim.aspx': {
    category: 'Arayüz',
    description: 'Adana adres, telefon, güncel çalışma saatleri (acil hatsız) ve iletişim formu.',
  },
  'Iletisim.aspx.cs': {
    category: 'Arayüz',
    description: 'CSRF ve hız sınırlı iletişim mesajı kayıt kodu.',
  },
  'Admin/Login.aspx': {
    category: 'Yönetim',
    description: 'İlk yönetici kurulumu ve çıkış sonrası boş gelen giriş ekranı.',
  },
  'Admin/Login.aspx.cs': {
    category: 'Yönetim',
    description: 'PBKDF2 çoklu kullanıcı doğrulama ve 5 hatalı deneme kilidi.',
  },
  'Admin/Logout.aspx': {
    category: 'Yönetim',
    description: 'Oturum çıkış sayfası.',
  },
  'Admin/Logout.aspx.cs': {
    category: 'Yönetim',
    description: 'Çerez ve oturumu temizleyip giriş ekranına yönlendirir.',
  },
  'Admin/Panel.aspx': {
    category: 'Yönetim',
    description: 'Rol bazlı yönetim paneli (Kullanıcı: Randevular & Mesajlar; Yönetici: Tam yetki).',
  },
  'Admin/Panel.aspx.cs': {
    category: 'Yönetim',
    description: 'Tüm yönetim paneli işlemleri, dosya yükleme ve kısıtsız kullanıcı şifresi desteği.',
  },
  'KURULUM_PLESK_IIS.md': {
    category: 'Kurulum',
    description: 'Plesk/IIS httpdocs yükleme, data/ yazma izni ve ilk yönetici kurulum kılavuzu.',
  },
};

const HERO_IMAGE_REWRITES: Record<string, string> = {
  '/src/assets/images/hero_clinic_lobby_1798131220092.jpg': '~/images/hero_clinic_lobby.jpg',
  '/src/assets/images/hero_dental_suite_1798131222850.jpg': '~/images/hero_dental_suite.jpg',
  '/src/assets/images/hero_smile_portrait_1798131221159.jpg': '~/images/hero_smile_portrait.jpg',
  '/src/assets/images/hero_digital_scan_1798131223470.jpg': '~/images/hero_digital_scan.jpg',
};

function resolveSafeChild(baseDir: string, relativePath: string): string | null {
  const normalized = path.normalize(relativePath).replace(/^[/\\]+/, '');
  const fullPath = path.resolve(baseDir, normalized);
  const baseWithSep = baseDir.endsWith(path.sep) ? baseDir : baseDir + path.sep;
  if (fullPath !== baseDir && !fullPath.startsWith(baseWithSep)) {
    return null;
  }
  return fullPath;
}

function collectFilesRecursive(dir: string, root: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(abs, root));
    } else if (entry.isFile()) {
      const rel = path.relative(root, abs).replace(/\\/g, '/');
      results.push(rel);
    }
  }
  return results.sort();
}

function inferMeta(relPath: string): { category: AspNetFileSummary['category']; description: string } {
  if (FILE_META[relPath]) return FILE_META[relPath];
  if (relPath.startsWith('Admin/')) return { category: 'Yönetim', description: 'Yönetim paneli dosyası.' };
  if (relPath.startsWith('data/')) return { category: 'Veritabanı', description: 'data/ klasörü dosyası.' };
  if (relPath.startsWith('App_Code/')) return { category: 'Veritabanı', description: 'ASP.NET arka plan sınıfı.' };
  return { category: 'Arayüz', description: 'Web arayüz dosyası.' };
}

function buildSanitizedClinicDbJson(): { json: string; uploadFiles: string[] } {
  const live: ClinicDatabase = loadDatabase();
  const uploadFiles = new Set<string>();

  const rewriteImageUrl = (rawUrl: string): string => {
    const trimmed = (rawUrl || '').trim();
    if (!trimmed) return '';
    if (HERO_IMAGE_REWRITES[trimmed]) return HERO_IMAGE_REWRITES[trimmed];
    if (trimmed.startsWith('/api/uploads/')) {
      const fileName = path.basename(trimmed.slice('/api/uploads/'.length));
      if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(fileName)) {
        return '';
      }
      const candidate = resolveSafeChild(UPLOADS_ROOT, fileName);
      const existsOnDisk = Boolean(candidate && fs.existsSync(candidate) && fs.statSync(candidate).isFile());
      const existsInDb = Boolean(
        live.uploads &&
          Object.prototype.hasOwnProperty.call(live.uploads, fileName) &&
          typeof live.uploads[fileName] === 'string' &&
          live.uploads[fileName].length > 0
      );
      if (existsOnDisk || existsInDb) {
        uploadFiles.add(fileName);
        return `~/Uploads.ashx?f=${fileName}`;
      }
      return '';
    }
    if (trimmed.startsWith('~/') || trimmed.startsWith('https://')) {
      return trimmed;
    }
    return '';
  };

  const sanitized: ClinicDatabase = {
    settings: {
      ...live.settings,
      emergencyPhone: '',
      city: '',
      stats: {
        patientsServed: '',
        yearsExperience: '',
        specialistsCount: '',
        sterilizationRate: '',
      },
    },
    heroSlides: live.heroSlides.map((s) => ({
      ...s,
      imageUrl: rewriteImageUrl(s.imageUrl),
    })),
    doctors: live.doctors.map((d, idx) => ({
      ...d,
      order: idx + 1,
      photoUrl: rewriteImageUrl(d.photoUrl),
    })),
    treatments: live.treatments,
    appointments: [],
    contactMessages: [],
    auditLogs: [],
    adminUser: null,
    users: [],
  };

  return {
    json: JSON.stringify(sanitized, null, 2),
    uploadFiles: Array.from(uploadFiles),
  };
}

export function listAspNetFiles(): AspNetFileSummary[] {
  const allRelPaths = collectFilesRecursive(ASPNET_ROOT, ASPNET_ROOT);
  const { json } = buildSanitizedClinicDbJson();

  return allRelPaths
    .filter((rel) => TEXT_EXTENSIONS.has(path.extname(rel).toLowerCase()))
    .map((rel) => {
      const meta = inferMeta(rel);
      const sizeBytes =
        rel === 'data/clinic-db.json'
          ? Buffer.byteLength(json, 'utf8')
          : fs.statSync(path.join(ASPNET_ROOT, rel)).size;
      return {
        path: rel,
        description: meta.description,
        category: meta.category,
        sizeBytes,
      };
    });
}

export function getAspNetFileContent(requestedPath: string): {
  path: string;
  description: string;
  category: AspNetFileSummary['category'];
  content: string;
} | null {
  const rel = (requestedPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (!rel || !TEXT_EXTENSIONS.has(path.extname(rel).toLowerCase())) {
    return null;
  }
  const abs = resolveSafeChild(ASPNET_ROOT, rel);
  if (!abs || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    return null;
  }
  const meta = inferMeta(rel);
  const content =
    rel === 'data/clinic-db.json'
      ? buildSanitizedClinicDbJson().json
      : fs.readFileSync(abs, 'utf8');

  return {
    path: rel,
    description: meta.description,
    category: meta.category,
    content,
  };
}

export async function buildAspNetZipBuffer(): Promise<Buffer> {
  const zip = new JSZip();
  const allRelPaths = collectFilesRecursive(ASPNET_ROOT, ASPNET_ROOT);
  const { json, uploadFiles } = buildSanitizedClinicDbJson();

  for (const rel of allRelPaths) {
    if (rel === 'data/clinic-db.json') {
      zip.file('data/clinic-db.json', json);
      continue;
    }
    const abs = resolveSafeChild(ASPNET_ROOT, rel);
    if (!abs || !fs.existsSync(abs)) continue;
    zip.file(rel, fs.readFileSync(abs));
  }

  // Ensure data/uploads folder exists in ZIP and copy referenced live uploads (from disk or clinic-db.json backup)
  const live: ClinicDatabase = loadDatabase();
  zip.folder('data/uploads');
  for (const fileName of uploadFiles) {
    const abs = resolveSafeChild(UPLOADS_ROOT, fileName);
    if (abs && fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      zip.file(`data/uploads/${fileName}`, fs.readFileSync(abs));
    } else if (
      live.uploads &&
      Object.prototype.hasOwnProperty.call(live.uploads, fileName) &&
      typeof live.uploads[fileName] === 'string' &&
      live.uploads[fileName].length > 0
    ) {
      zip.file(`data/uploads/${fileName}`, Buffer.from(live.uploads[fileName], 'base64'));
    }
  }

  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
