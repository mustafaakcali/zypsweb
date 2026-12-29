import 'dotenv/config';
import crypto from 'crypto';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  checkRateLimit,
  clearFailedLogins,
  createSession,
  detectImageExtensionByMagicBytes,
  generateReferenceCode,
  getClientIp,
  getLockoutRemainingSeconds,
  hashPassword,
  isValidDateYmd,
  isValidEmail,
  isValidPhone,
  recordFailedLogin,
  resolveSafeChildPath,
  revokeAllSessions,
  revokeSessionsForEmail,
  revokeSessionToken,
  safeEqualString,
  sanitizePhoneDigits,
  sanitizeSafeImageUrl,
  sanitizeText,
  validatePasswordStrength,
  verifyPassword,
  verifySessionToken,
} from './server/security.ts';
import {
  appendAuditLog,
  createDefaultSeo,
  loadDatabase,
  saveDatabase,
  UPLOADS_DIR,
} from './server/store.ts';
import { buildAspNetZipBuffer, getAspNetFileContent, listAspNetFiles } from './server/aspnetPackage.ts';
import type {
  AppointmentStatus,
  ClinicDatabase,
  Doctor,
  HeroSlide,
  PanelUserRecord,
  PanelUserRole,
  PanelUserSummary,
  SeoSettings,
  Treatment,
} from './src/types/clinic.ts';

function sanitizeCanonicalUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 300) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return '';
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSafeBaseUrl(req: Request, seo: SeoSettings): string {
  if (seo.canonicalUrl) return seo.canonicalUrl;
  const envUrl = process.env.APP_URL;
  if (envUrl) {
    const safeEnv = sanitizeCanonicalUrl(envUrl);
    if (safeEnv) return safeEnv;
  }
  const proto = req.protocol === 'https' ? 'https' : 'http';
  const rawHost = String(req.get('host') ?? '').trim();
  const safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost) ? rawHost : `localhost:${PORT}`;
  return `${proto}://${safeHost}`;
}

function buildDentistJsonLd(db: ClinicDatabase, baseUrl: string, seo: SeoSettings): string {
  const ogAbs = seo.ogImageUrl
    ? seo.ogImageUrl.startsWith('/')
      ? `${baseUrl}${seo.ogImageUrl}`
      : seo.ogImageUrl
    : undefined;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: db.settings.clinicName,
    description: seo.metaDescription,
    url: baseUrl,
    ...(db.settings.phone ? { telephone: db.settings.phone } : {}),
    ...(db.settings.email ? { email: db.settings.email } : {}),
    ...(ogAbs ? { image: ogAbs } : {}),
    medicalSpecialty: 'Dentistry',
    ...(seo.localArea ? { areaServed: seo.localArea } : {}),
    ...(db.settings.address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: db.settings.address,
            addressLocality: seo.localArea ? seo.localArea.split(',')[0].trim() : 'Seyhan',
            addressRegion: 'Adana',
            addressCountry: 'TR',
          },
        }
      : {}),
    ...(db.treatments.length > 0
      ? {
          availableService: db.treatments.slice(0, 12).map((tr) => ({
            '@type': 'MedicalProcedure',
            name: tr.title,
            description: tr.shortDescription,
          })),
        }
      : {}),
  };
  return JSON.stringify(ld)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

function injectSeoIntoHtml(html: string, db: ClinicDatabase, baseUrl: string): string {
  const seo = db.seo ?? createDefaultSeo();
  const title = escapeHtmlAttr(seo.metaTitle || db.settings.clinicName);
  const desc = escapeHtmlAttr(seo.metaDescription || db.settings.tagline);
  const robots = seo.allowIndexing ? 'index, follow' : 'noindex, nofollow';
  const siteName = escapeHtmlAttr(db.settings.clinicName);
  const safeBaseUrl = escapeHtmlAttr(baseUrl);
  const ogAbs = seo.ogImageUrl
    ? seo.ogImageUrl.startsWith('/')
      ? `${baseUrl}${seo.ogImageUrl}`
      : seo.ogImageUrl
    : '';
  const extraTags: string[] = [
    `<link rel="canonical" href="${safeBaseUrl}/" />`,
    `<meta property="og:url" content="${safeBaseUrl}/" />`,
  ];
  if (seo.keywords) {
    extraTags.push(`<meta name="keywords" content="${escapeHtmlAttr(seo.keywords)}" />`);
  }
  if (seo.googleVerification) {
    extraTags.push(
      `<meta name="google-site-verification" content="${escapeHtmlAttr(seo.googleVerification)}" />`
    );
  }
  if (ogAbs) {
    const safeOg = escapeHtmlAttr(ogAbs);
    extraTags.push(`<meta property="og:image" content="${safeOg}" />`);
    extraTags.push(`<meta name="twitter:image" content="${safeOg}" />`);
  }
  const jsonLd = buildDentistJsonLd(db, baseUrl, seo);

  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/i,
      `<meta name="description" content="${desc}" />`
    )
    .replace(
      /<meta\s+name="robots"[\s\S]*?\/>/i,
      `<meta name="robots" content="${robots}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/i,
      `<meta property="og:title" content="${title}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/i,
      `<meta property="og:description" content="${desc}" />`
    )
    .replace(
      /<meta\s+property="og:site_name"[\s\S]*?\/>/i,
      `<meta property="og:site_name" content="${siteName}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
      `<meta name="twitter:title" content="${title}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
      `<meta name="twitter:description" content="${desc}" />`
    )
    .replace(
      /<script id="clinic-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script id="clinic-jsonld" type="application/ld+json">${jsonLd}</script>`
    )
    .replace('</head>', `    ${extraTags.join('\n    ')}\n  </head>`);
}

const PORT = 3000;
const ALLOWED_TREATMENT_CATEGORIES = new Set<Treatment['category']>([
  'Estetik',
  'Cerrahi',
  'Ortodonti',
  'Koruyucu',
]);
const ALLOWED_APPOINTMENT_STATUSES = new Set<AppointmentStatus>([
  'Beklemede',
  'Onaylandı',
  'Tamamlandı',
  'İptal',
]);
const ALLOWED_TIME_SLOTS = new Set([
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
  '18:00',
]);

function getEnvAdminCredentials(): { email: string; password: string } | null {
  const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (email && password) {
    return { email, password };
  }
  return null;
}

function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return undefined;
  const parts = header.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') return undefined;
  return parts[1].trim();
}

interface AuthedRequest extends Request {
  adminEmail?: string;
  userRole?: PanelUserRole;
  rawToken?: string;
}

const ALLOWED_PANEL_ROLES = new Set<PanelUserRole>(['admin', 'user']);

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Oturum geçersiz veya süresi doldu. Lütfen tekrar giriş yapın.' });
    return;
  }
  req.adminEmail = session.email;
  req.userRole = session.role;
  req.rawToken = token;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.userRole !== 'admin') {
      res.status(403).json({ error: 'Bu işlem için yönetici yetkisi gereklidir.' });
      return;
    }
    next();
  });
}

function toUserSummary(user: PanelUserRecord): PanelUserSummary {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function listAllPanelUsers(db: ReturnType<typeof loadDatabase>): PanelUserSummary[] {
  const envAdmin = getEnvAdminCredentials();
  const list: PanelUserSummary[] = [];
  if (envAdmin) {
    list.push({
      id: 'env-admin',
      name: 'Ana Yönetici',
      email: envAdmin.email,
      role: 'admin',
      isPrimary: true,
      isEnvManaged: true,
      createdAt: '',
      updatedAt: '',
    });
  }
  if (db.adminUser && (!envAdmin || db.adminUser.email.toLowerCase() !== envAdmin.email)) {
    list.push({
      id: 'primary-admin',
      name: 'Ana Yönetici',
      email: db.adminUser.email,
      role: 'admin',
      isPrimary: true,
      createdAt: db.adminUser.createdAt,
      updatedAt: db.adminUser.updatedAt,
    });
  }
  for (const user of db.users ?? []) {
    list.push(toUserSummary(user));
  }
  return list;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers (preserving iframe embedding for preview environment)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    next();
  });

  app.use(express.json({ limit: '3mb' }));

  // Serve validated uploaded images safely (restoring from clinic-db.json if disk cache was cleared)
  app.get('/api/uploads/:filename', (req, res) => {
    const filename = req.params.filename;
    if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(filename)) {
      res.status(404).end();
      return;
    }
    const resolved = resolveSafeChildPath(UPLOADS_DIR, filename);
    if (!resolved) {
      res.status(404).end();
      return;
    }
    const ext = path.extname(filename).slice(1);
    const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';

    if (!fs.existsSync(resolved)) {
      const db = loadDatabase();
      const encoded =
        db.uploads && Object.prototype.hasOwnProperty.call(db.uploads, filename)
          ? db.uploads[filename]
          : undefined;
      if (typeof encoded !== 'string' || !encoded) {
        res.status(404).end();
        return;
      }
      const buffer = Buffer.from(encoded, 'base64');
      const detectedExt = detectImageExtensionByMagicBytes(buffer);
      if (!detectedExt || buffer.length === 0 || buffer.length > 2 * 1024 * 1024 || detectedExt !== ext) {
        res.status(404).end();
        return;
      }
      try {
        if (!fs.existsSync(UPLOADS_DIR)) {
          fs.mkdirSync(UPLOADS_DIR, { recursive: true });
        }
        fs.writeFileSync(resolved, buffer);
      } catch {
        // Best-effort disk restore; image is still served directly from clinic-db.json
      }
      res.setHeader('Content-Type', mime);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.end(buffer);
      return;
    }

    res.setHeader('Content-Type', mime);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    fs.createReadStream(resolved).pipe(res);
  });

  // Public site content endpoint
  app.get('/api/public/site', (_req, res) => {
    const db = loadDatabase();
    res.json({
      settings: db.settings,
      heroSlides: [...db.heroSlides].sort((a, b) => a.order - b.order),
      doctors: [...db.doctors].sort((a, b) => a.order - b.order),
      treatments: [...db.treatments].sort((a, b) => a.order - b.order),
      seo: db.seo ?? createDefaultSeo(),
    });
  });

  // Dynamic robots.txt for search engines
  app.get('/robots.txt', (req, res) => {
    const db = loadDatabase();
    const seo = db.seo ?? createDefaultSeo();
    const baseUrl = getSafeBaseUrl(req, seo);
    const lines = seo.allowIndexing
      ? [
          'User-agent: *',
          'Allow: /',
          'Disallow: /api/admin/',
          'Disallow: /api/auth/',
          `Sitemap: ${baseUrl}/sitemap.xml`,
        ]
      : ['User-agent: *', 'Disallow: /'];
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(lines.join('\n'));
  });

  // Dynamic sitemap.xml for Google Search Console
  app.get('/sitemap.xml', (req, res) => {
    const db = loadDatabase();
    const seo = db.seo ?? createDefaultSeo();
    const baseUrl = getSafeBaseUrl(req, seo);
    const lastMod = (seo.updatedAt || db.settings.updatedAt || new Date().toISOString()).slice(0, 10);
    const entries = [
      { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'weekly' },
      { loc: `${baseUrl}/#kurumsal`, priority: '0.8', changefreq: 'monthly' },
      { loc: `${baseUrl}/#hekimlerimiz`, priority: '0.9', changefreq: 'monthly' },
      { loc: `${baseUrl}/#uygulamalar`, priority: '0.9', changefreq: 'weekly' },
      { loc: `${baseUrl}/#iletisim`, priority: '0.8', changefreq: 'monthly' },
    ];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...entries.map(
        (item) =>
          `  <url><loc>${escapeXml(item.loc)}</loc><lastmod>${escapeXml(lastMod)}</lastmod><changefreq>${item.changefreq}</changefreq><priority>${item.priority}</priority></url>`
      ),
      '</urlset>',
    ].join('\n');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(xml);
  });

  // Public appointment slots availability for a doctor+date
  app.get('/api/public/availability', (req, res) => {
    const doctorId = sanitizeText(req.query.doctorId, 60);
    const date = sanitizeText(req.query.date, 20);
    if (!doctorId || !isValidDateYmd(date)) {
      res.json({ bookedSlots: [] });
      return;
    }
    const db = loadDatabase();
    const bookedSlots = db.appointments
      .filter((a) => a.doctorId === doctorId && a.preferredDate === date && a.status !== 'İptal')
      .map((a) => a.preferredTime);
    res.json({ bookedSlots });
  });

  // Public online appointment booking
  app.post('/api/public/appointments', (req, res) => {
    const ip = getClientIp(req.headers, req.socket.remoteAddress);
    if (!checkRateLimit(`appt:${ip}`, 10, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Çok fazla randevu isteği gönderildi. Lütfen biraz sonra tekrar deneyin.' });
      return;
    }

    const patientName = sanitizeText(req.body?.patientName, 120);
    const phone = sanitizeText(req.body?.phone, 30);
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const treatmentId = sanitizeText(req.body?.treatmentId, 60);
    const doctorId = sanitizeText(req.body?.doctorId, 60);
    const preferredDate = sanitizeText(req.body?.preferredDate, 20);
    const preferredTime = sanitizeText(req.body?.preferredTime, 10);
    const notes = sanitizeText(req.body?.notes, 600);

    if (patientName.length < 3) {
      res.status(400).json({ error: 'Lütfen ad ve soyadınızı girin.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Lütfen geçerli bir telefon numarası girin.' });
      return;
    }
    if (email && !isValidEmail(email)) {
      res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi girin.' });
      return;
    }
    if (!isValidDateYmd(preferredDate)) {
      res.status(400).json({ error: 'Lütfen bugünden başlayan geçerli bir randevu tarihi seçin.' });
      return;
    }
    if (!ALLOWED_TIME_SLOTS.has(preferredTime)) {
      res.status(400).json({ error: 'Lütfen geçerli bir saat dilimi seçin.' });
      return;
    }

    const db = loadDatabase();
    const treatment = treatmentId ? db.treatments.find((t) => t.id === treatmentId) : undefined;
    const doctor = db.doctors.find((d) => d.id === doctorId);
    if (!doctor) {
      res.status(400).json({ error: 'Seçilen hekim bulunamadı.' });
      return;
    }

    const slotTaken = db.appointments.some(
      (a) =>
        a.doctorId === doctor.id &&
        a.preferredDate === preferredDate &&
        a.preferredTime === preferredTime &&
        a.status !== 'İptal'
    );
    if (slotTaken) {
      res.status(409).json({
        error: 'Seçilen hekim için bu tarih ve saat doludur. Lütfen başka bir saat seçin.',
      });
      return;
    }

    const appointment = {
      id: crypto.randomUUID(),
      referenceCode: generateReferenceCode(),
      patientName,
      phone,
      email,
      treatmentId: treatment?.id ?? '',
      treatmentTitle: treatment?.title ?? 'Genel Muayene',
      doctorId: doctor.id,
      doctorName: doctor.name,
      preferredDate,
      preferredTime,
      notes,
      status: 'Beklemede' as AppointmentStatus,
      createdAt: new Date().toISOString(),
    };

    db.appointments.unshift(appointment);
    appendAuditLog(
      db,
      'YENI_RANDEVU',
      patientName,
      `${appointment.referenceCode} - ${doctor.name} (${preferredDate} ${preferredTime})`,
      ip
    );
    saveDatabase(db);

    res.status(201).json({
      referenceCode: appointment.referenceCode,
      message: 'Randevu talebiniz başarıyla alındı.',
      appointment,
    });
  });

  // Public contact message submission
  app.post('/api/public/contact', (req, res) => {
    const ip = getClientIp(req.headers, req.socket.remoteAddress);
    if (!checkRateLimit(`contact:${ip}`, 8, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Çok fazla mesaj gönderildi. Lütfen biraz sonra tekrar deneyin.' });
      return;
    }

    const name = sanitizeText(req.body?.name, 120);
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const phone = sanitizeText(req.body?.phone, 30);
    const subject = sanitizeText(req.body?.subject, 160);
    const message = sanitizeText(req.body?.message, 1500);

    if (name.length < 2 || !isValidEmail(email) || message.length < 10) {
      res.status(400).json({ error: 'Lütfen ad, geçerli e-posta ve en az 10 karakterlik mesaj girin.' });
      return;
    }

    const db = loadDatabase();
    db.contactMessages.unshift({
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      subject: subject || 'Genel Bilgi',
      message,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    appendAuditLog(db, 'ILETISIM_MESAJI', email, subject || 'Genel Bilgi', ip);
    saveDatabase(db);

    res.status(201).json({ message: 'Mesajınız kliniğimize ulaştı. En kısa sürede dönüş yapılacaktır.' });
  });

  // Auth status (checks whether first-run setup is needed)
  app.get('/api/auth/status', (_req, res) => {
    const envAdmin = getEnvAdminCredentials();
    const db = loadDatabase();
    const configured = Boolean(envAdmin || db.adminUser || (db.users && db.users.length > 0));
    res.json({
      requiresSetup: !configured,
      usingEnvOverride: Boolean(envAdmin),
    });
  });

  // First-run admin setup claim (atomically locks once claimed or when env override is set)
  app.post('/api/auth/setup', (req, res) => {
    const ip = getClientIp(req.headers, req.socket.remoteAddress);
    if (!checkRateLimit(`setup:${ip}`, 8, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Çok fazla deneme yapıldı. Lütfen bekleyin.' });
      return;
    }

    const envAdmin = getEnvAdminCredentials();
    const db = loadDatabase();
    if (envAdmin || db.adminUser) {
      res.status(409).json({ error: 'Yönetici hesabı zaten oluşturulmuş.' });
      return;
    }

    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Lütfen geçerli bir yönetici e-posta adresi girin.' });
      return;
    }
    const strengthError = validatePasswordStrength(password);
    if (strengthError) {
      res.status(400).json({ error: strengthError });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const now = new Date().toISOString();
    db.adminUser = {
      email,
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: now,
      updatedAt: now,
    };
    appendAuditLog(db, 'ILK_KURULUM', email, 'İlk yönetici hesabı oluşturuldu ve kurulum kilitlendi.', ip);
    saveDatabase(db);

    const token = createSession(email, 'admin');
    res.status(201).json({
      token,
      email,
      role: 'admin' as PanelUserRole,
      message: 'Yönetici hesabınız güvenli şekilde oluşturuldu.',
    });
  });

  // Admin login
  app.post('/api/auth/login', (req, res) => {
    const ip = getClientIp(req.headers, req.socket.remoteAddress);
    if (!checkRateLimit(`login:${ip}`, 20, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Çok fazla giriş denemesi. Lütfen 15 dakika sonra tekrar deneyin.' });
      return;
    }

    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const throttleKey = `${ip}|${email}`;

    const lockedSec = getLockoutRemainingSeconds(throttleKey);
    if (lockedSec > 0) {
      res.status(429).json({
        error: `Çok fazla hatalı deneme nedeniyle giriş ${Math.ceil(lockedSec / 60)} dakika kilitlendi.`,
      });
      return;
    }

    const db = loadDatabase();
    const envAdmin = getEnvAdminCredentials();
    const panelUsers = db.users ?? [];
    let valid = false;
    let role: PanelUserRole = 'admin';

    if (!envAdmin && !db.adminUser && panelUsers.length === 0) {
      res.status(409).json({
        error: 'Henüz yönetici hesabı kurulmamış. Lütfen ilk kurulum ekranını kullanın.',
        requiresSetup: true,
      });
      return;
    }

    if (envAdmin && safeEqualString(email, envAdmin.email)) {
      valid = safeEqualString(password, envAdmin.password);
      role = 'admin';
    } else if (db.adminUser && safeEqualString(email, db.adminUser.email.toLowerCase())) {
      valid = verifyPassword(password, db.adminUser.passwordSalt, db.adminUser.passwordHash);
      role = 'admin';
    } else {
      const matched = panelUsers.find((u) => u.email.toLowerCase() === email);
      if (matched) {
        valid = verifyPassword(password, matched.passwordSalt, matched.passwordHash);
        role = ALLOWED_PANEL_ROLES.has(matched.role) ? matched.role : 'user';
      }
    }

    if (!valid) {
      const result = recordFailedLogin(throttleKey);
      appendAuditLog(db, 'BASARISIZ_GIRIS', email || 'bilinmiyor', 'Hatalı kimlik bilgileri.', ip);
      saveDatabase(db);
      res.status(401).json({
        error: result.locked
          ? '5 hatalı deneme nedeniyle giriş 15 dakika süreyle kilitlendi.'
          : 'E-posta veya şifre hatalı.',
      });
      return;
    }

    clearFailedLogins(throttleKey);
    const token = createSession(email, role);
    appendAuditLog(
      db,
      'BASARILI_GIRIS',
      email,
      role === 'admin' ? 'Yönetici olarak panele giriş yapıldı.' : 'Kullanıcı olarak panele giriş yapıldı.',
      ip
    );
    saveDatabase(db);

    res.json({ token, email, role });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ email: req.adminEmail, role: req.userRole ?? 'user' });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    const session = verifySessionToken(token);
    revokeSessionToken(token);
    if (session) {
      const db = loadDatabase();
      appendAuditLog(
        db,
        'CIKIS',
        session.email,
        'Oturum sonlandırıldı.',
        getClientIp(req.headers, req.socket.remoteAddress)
      );
      saveDatabase(db);
    }
    res.json({ ok: true });
  });

  // Protected Dashboard route (strictly scoped by role)
  app.get('/api/admin/dashboard', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    if (req.userRole !== 'admin') {
      res.json({
        userRole: 'user' as PanelUserRole,
        appointments: db.appointments,
        contactMessages: db.contactMessages,
      });
      return;
    }
    res.json({
      userRole: 'admin' as PanelUserRole,
      settings: db.settings,
      heroSlides: [...db.heroSlides].sort((a, b) => a.order - b.order),
      doctors: [...db.doctors].sort((a, b) => a.order - b.order),
      treatments: [...db.treatments].sort((a, b) => a.order - b.order),
      appointments: db.appointments,
      contactMessages: db.contactMessages,
      auditLogs: db.auditLogs.slice(0, 60),
      users: listAllPanelUsers(db),
      seo: db.seo ?? createDefaultSeo(),
      adminEmail: db.adminUser?.email ?? getEnvAdminCredentials()?.email ?? '',
      usingEnvOverride: Boolean(getEnvAdminCredentials()),
    });
  });

  // Admin-only user management routes
  app.get('/api/admin/users', requireAdmin, (_req: AuthedRequest, res) => {
    const db = loadDatabase();
    res.json({ users: listAllPanelUsers(db) });
  });

  app.post('/api/admin/users', requireAdmin, (req: AuthedRequest, res) => {
    const ip = getClientIp(req.headers, req.socket.remoteAddress);
    const name = sanitizeText(req.body?.name, 100);
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const roleRaw = sanitizeText(req.body?.role, 20) as PanelUserRole;
    const role: PanelUserRole = ALLOWED_PANEL_ROLES.has(roleRaw) ? roleRaw : 'user';

    if (name.length < 2) {
      res.status(400).json({ error: 'Lütfen geçerli bir ad soyad girin.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi girin.' });
      return;
    }
    if (!password) {
      res.status(400).json({ error: 'Lütfen bir şifre girin.' });
      return;
    }
    if (password.length > 128) {
      res.status(400).json({ error: 'Şifre en fazla 128 karakter olabilir.' });
      return;
    }

    const db = loadDatabase();
    if (!Array.isArray(db.users)) db.users = [];
    const envAdmin = getEnvAdminCredentials();
    const duplicate =
      (envAdmin && envAdmin.email === email) ||
      (db.adminUser && db.adminUser.email.toLowerCase() === email) ||
      db.users.some((u) => u.email.toLowerCase() === email);
    if (duplicate) {
      res.status(409).json({ error: 'Bu e-posta adresiyle kayıtlı bir kullanıcı zaten var.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const now = new Date().toISOString();
    const user: PanelUserRecord = {
      id: crypto.randomUUID(),
      name,
      email,
      role,
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(user);
    appendAuditLog(
      db,
      'KULLANICI_EKLEME',
      req.adminEmail ?? 'admin',
      `${email} (${role === 'admin' ? 'Yönetici' : 'Kullanıcı'})`,
      ip
    );
    saveDatabase(db);
    res.status(201).json({ user: toUserSummary(user), users: listAllPanelUsers(db) });
  });

  app.patch('/api/admin/users/:id/role', requireAdmin, (req: AuthedRequest, res) => {
    const ip = getClientIp(req.headers, req.socket.remoteAddress);
    const roleRaw = sanitizeText(req.body?.role, 20) as PanelUserRole;
    if (!ALLOWED_PANEL_ROLES.has(roleRaw)) {
      res.status(400).json({ error: 'Geçersiz yetki türü.' });
      return;
    }
    const targetId = req.params.id;
    if (targetId === 'env-admin' || targetId === 'primary-admin') {
      res.status(400).json({ error: 'Ana yönetici yetkisi değiştirilemez.' });
      return;
    }

    const db = loadDatabase();
    if (!Array.isArray(db.users)) db.users = [];
    const target = db.users.find((u) => u.id === targetId);
    if (!target) {
      res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
      return;
    }
    if (req.adminEmail && target.email.toLowerCase() === req.adminEmail.toLowerCase() && roleRaw !== 'admin') {
      res.status(400).json({ error: 'Kendi yönetici yetkinizi kaldıramazsınız.' });
      return;
    }

    const otherAdminExists =
      Boolean(getEnvAdminCredentials()) ||
      Boolean(db.adminUser) ||
      db.users.some((u) => u.id !== target.id && u.role === 'admin');
    if (target.role === 'admin' && roleRaw !== 'admin' && !otherAdminExists) {
      res.status(400).json({ error: 'Sistemde en az bir yönetici hesabı bulunmalıdır.' });
      return;
    }

    target.role = roleRaw;
    target.updatedAt = new Date().toISOString();
    revokeSessionsForEmail(target.email);
    appendAuditLog(
      db,
      'KULLANICI_YETKI',
      req.adminEmail ?? 'admin',
      `${target.email} -> ${roleRaw === 'admin' ? 'Yönetici' : 'Kullanıcı'}`,
      ip
    );
    saveDatabase(db);
    res.json({ user: toUserSummary(target), users: listAllPanelUsers(db) });
  });

  app.delete('/api/admin/users/:id', requireAdmin, (req: AuthedRequest, res) => {
    const ip = getClientIp(req.headers, req.socket.remoteAddress);
    const targetId = req.params.id;
    if (targetId === 'env-admin' || targetId === 'primary-admin') {
      res.status(400).json({ error: 'Ana yönetici hesabı silinemez.' });
      return;
    }

    const db = loadDatabase();
    if (!Array.isArray(db.users)) db.users = [];
    const idx = db.users.findIndex((u) => u.id === targetId);
    if (idx === -1) {
      res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
      return;
    }
    const target = db.users[idx];
    if (req.adminEmail && target.email.toLowerCase() === req.adminEmail.toLowerCase()) {
      res.status(400).json({ error: 'Kendi aktif hesabınızı silemezsiniz.' });
      return;
    }
    const otherAdminExists =
      Boolean(getEnvAdminCredentials()) ||
      Boolean(db.adminUser) ||
      db.users.some((u) => u.id !== target.id && u.role === 'admin');
    if (target.role === 'admin' && !otherAdminExists) {
      res.status(400).json({ error: 'Sistemde en az bir yönetici hesabı bulunmalıdır.' });
      return;
    }

    db.users.splice(idx, 1);
    revokeSessionsForEmail(target.email);
    appendAuditLog(db, 'KULLANICI_SILME', req.adminEmail ?? 'admin', target.email, ip);
    saveDatabase(db);
    res.json({ ok: true, users: listAllPanelUsers(db) });
  });

  app.put('/api/admin/settings', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const body = req.body ?? {};
    db.settings = {
      ...db.settings,
      clinicName: sanitizeText(body.clinicName, 120) || db.settings.clinicName,
      tagline: sanitizeText(body.tagline, 180) || db.settings.tagline,
      phone: sanitizeText(body.phone, 40) || db.settings.phone,
      emergencyPhone: sanitizeText(body.emergencyPhone, 40) || db.settings.emergencyPhone,
      whatsappNumber: sanitizePhoneDigits(body.whatsappNumber ?? db.settings.whatsappNumber) || db.settings.whatsappNumber,
      whatsappGreeting: sanitizeText(body.whatsappGreeting, 300) || db.settings.whatsappGreeting,
      email: isValidEmail(sanitizeText(body.email, 160))
        ? sanitizeText(body.email, 160).toLowerCase()
        : db.settings.email,
      address: sanitizeText(body.address, 260) || db.settings.address,
      city: typeof body.city === 'string' ? sanitizeText(body.city, 80) : db.settings.city,
      workingHoursWeekdays: sanitizeText(body.workingHoursWeekdays, 80) || db.settings.workingHoursWeekdays,
      workingHoursSaturday: sanitizeText(body.workingHoursSaturday, 80) || db.settings.workingHoursSaturday,
      workingHoursSunday: sanitizeText(body.workingHoursSunday, 80) || db.settings.workingHoursSunday,
      aboutHeadline: sanitizeText(body.aboutHeadline, 200) || db.settings.aboutHeadline,
      aboutStory: sanitizeText(body.aboutStory, 2000) || db.settings.aboutStory,
      mission: sanitizeText(body.mission, 800) || db.settings.mission,
      vision: sanitizeText(body.vision, 800) || db.settings.vision,
      sterilizationNote: sanitizeText(body.sterilizationNote, 800) || db.settings.sterilizationNote,
      stats: {
        patientsServed: sanitizeText(body.stats?.patientsServed, 30) || db.settings.stats.patientsServed,
        yearsExperience: sanitizeText(body.stats?.yearsExperience, 30) || db.settings.stats.yearsExperience,
        specialistsCount: sanitizeText(body.stats?.specialistsCount, 30) || db.settings.stats.specialistsCount,
        sterilizationRate: sanitizeText(body.stats?.sterilizationRate, 30) || db.settings.stats.sterilizationRate,
      },
      updatedAt: new Date().toISOString(),
    };
    appendAuditLog(
      db,
      'AYAR_GUNCELLEME',
      req.adminEmail ?? 'admin',
      'Klinik, iletişim ve kurumsal bilgiler güncellendi.',
      getClientIp(req.headers, req.socket.remoteAddress)
    );
    saveDatabase(db);
    res.json({ settings: db.settings });
  });

  app.put('/api/admin/seo', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const current = db.seo ?? createDefaultSeo();
    const body = req.body ?? {};
    const rawCanonical = typeof body.canonicalUrl === 'string' ? body.canonicalUrl.trim() : '';
    if (rawCanonical && !sanitizeCanonicalUrl(rawCanonical)) {
      res.status(400).json({ error: 'Site adresi https:// veya http:// ile başlayan geçerli bir URL olmalıdır.' });
      return;
    }
    const rawVerification = sanitizeText(body.googleVerification, 128);
    if (rawVerification && !/^[A-Za-z0-9_-]+$/.test(rawVerification)) {
      res.status(400).json({
        error: 'Google doğrulama kodu yalnızca harf, rakam, tire (-) ve alt çizgi (_) içerebilir.',
      });
      return;
    }
    const metaTitle = sanitizeText(body.metaTitle, 100);
    const metaDescription = sanitizeText(body.metaDescription, 240);
    if (!metaTitle) {
      res.status(400).json({ error: 'SEO başlığı boş bırakılamaz.' });
      return;
    }
    if (!metaDescription) {
      res.status(400).json({ error: 'Meta açıklaması boş bırakılamaz.' });
      return;
    }
    db.seo = {
      metaTitle,
      metaDescription,
      keywords: sanitizeText(body.keywords, 400),
      canonicalUrl: rawCanonical ? sanitizeCanonicalUrl(rawCanonical) : '',
      ogImageUrl: body.ogImageUrl !== undefined ? sanitizeSafeImageUrl(body.ogImageUrl) : current.ogImageUrl,
      googleVerification: rawVerification,
      allowIndexing: Boolean(body.allowIndexing),
      localArea: sanitizeText(body.localArea, 100),
      updatedAt: new Date().toISOString(),
    };
    appendAuditLog(
      db,
      'SEO_GUNCELLEME',
      req.adminEmail ?? 'admin',
      `SEO ayarları güncellendi (indeksleme: ${db.seo.allowIndexing ? 'açık' : 'kapalı'}).`,
      getClientIp(req.headers, req.socket.remoteAddress)
    );
    saveDatabase(db);
    res.json({ seo: db.seo });
  });

  app.put('/api/admin/slides', requireAdmin, (req: AuthedRequest, res) => {
    const incoming = req.body?.heroSlides;
    if (!Array.isArray(incoming) || incoming.length !== 4) {
      res.status(400).json({ error: 'Ana ekran için tam olarak 4 slayt girilmelidir.' });
      return;
    }
    const slides: HeroSlide[] = incoming.map((s, index) => ({
      id: sanitizeText(s?.id, 60) || `slide-${index + 1}`,
      kicker: sanitizeText(s?.kicker, 80),
      title: sanitizeText(s?.title, 140) || `Slayt ${index + 1}`,
      subtitle: sanitizeText(s?.subtitle, 400),
      imageUrl: sanitizeSafeImageUrl(s?.imageUrl),
      ctaLabel: sanitizeText(s?.ctaLabel, 60) || 'Online Randevu Al',
      order: index + 1,
    }));

    const db = loadDatabase();
    db.heroSlides = slides;
    appendAuditLog(
      db,
      'SLIDER_GUNCELLEME',
      req.adminEmail ?? 'admin',
      'Ana ekran 4 fotoğraflı slider güncellendi.',
      getClientIp(req.headers, req.socket.remoteAddress)
    );
    saveDatabase(db);
    res.json({ heroSlides: db.heroSlides });
  });

  app.post('/api/admin/doctors', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const doctor: Doctor = {
      id: crypto.randomUUID(),
      name: sanitizeText(req.body?.name, 120),
      title: sanitizeText(req.body?.title, 80) || 'Diş Hekimi',
      specialty: sanitizeText(req.body?.specialty, 160),
      experienceYears:
        req.body?.experienceYears !== undefined
          ? Math.max(0, Math.min(60, Number(req.body?.experienceYears) || 0))
          : 0,
      education: sanitizeText(req.body?.education, 260),
      bio: sanitizeText(req.body?.bio, 1000),
      photoUrl: sanitizeSafeImageUrl(req.body?.photoUrl),
      order: db.doctors.length + 1,
    };
    if (!doctor.name) {
      res.status(400).json({ error: 'Hekim adı zorunludur.' });
      return;
    }
    db.doctors.push(doctor);
    appendAuditLog(db, 'HEKIM_EKLEME', req.adminEmail ?? 'admin', doctor.name, getClientIp(req.headers, req.socket.remoteAddress));
    saveDatabase(db);
    res.status(201).json({ doctor });
  });

  app.put('/api/admin/doctors/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const idx = db.doctors.findIndex((d) => d.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Hekim bulunamadı.' });
      return;
    }
    const existing = db.doctors[idx];
    db.doctors[idx] = {
      ...existing,
      name: sanitizeText(req.body?.name, 120) || existing.name,
      title: sanitizeText(req.body?.title, 80) || existing.title,
      specialty:
        typeof req.body?.specialty === 'string'
          ? sanitizeText(req.body.specialty, 160)
          : existing.specialty,
      experienceYears:
        req.body?.experienceYears !== undefined
          ? Math.max(0, Math.min(60, Number(req.body.experienceYears) || 0))
          : existing.experienceYears,
      education:
        typeof req.body?.education === 'string'
          ? sanitizeText(req.body.education, 260)
          : existing.education,
      bio: sanitizeText(req.body?.bio, 1000),
      photoUrl: sanitizeSafeImageUrl(req.body?.photoUrl),
    };
    appendAuditLog(db, 'HEKIM_GUNCELLEME', req.adminEmail ?? 'admin', db.doctors[idx].name, getClientIp(req.headers, req.socket.remoteAddress));
    saveDatabase(db);
    res.json({ doctor: db.doctors[idx] });
  });

  app.delete('/api/admin/doctors/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const idx = db.doctors.findIndex((d) => d.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Hekim bulunamadı.' });
      return;
    }
    const [removed] = db.doctors.splice(idx, 1);
    appendAuditLog(db, 'HEKIM_SILME', req.adminEmail ?? 'admin', removed.name, getClientIp(req.headers, req.socket.remoteAddress));
    saveDatabase(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/treatments', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const categoryRaw = sanitizeText(req.body?.category, 40) as Treatment['category'];
    const treatment: Treatment = {
      id: crypto.randomUUID(),
      title: sanitizeText(req.body?.title, 140),
      category: ALLOWED_TREATMENT_CATEGORIES.has(categoryRaw) ? categoryRaw : 'Koruyucu',
      duration: sanitizeText(req.body?.duration, 60),
      shortDescription: sanitizeText(req.body?.shortDescription, 300),
      details: sanitizeText(req.body?.details, 1500),
      order: db.treatments.length + 1,
    };
    if (!treatment.title || !treatment.shortDescription) {
      res.status(400).json({ error: 'Uygulama başlığı ve kısa açıklama zorunludur.' });
      return;
    }
    db.treatments.push(treatment);
    appendAuditLog(db, 'UYGULAMA_EKLEME', req.adminEmail ?? 'admin', treatment.title, getClientIp(req.headers, req.socket.remoteAddress));
    saveDatabase(db);
    res.status(201).json({ treatment });
  });

  app.put('/api/admin/treatments/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const idx = db.treatments.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Uygulama bulunamadı.' });
      return;
    }
    const existing = db.treatments[idx];
    const categoryRaw = sanitizeText(req.body?.category, 40) as Treatment['category'];
    db.treatments[idx] = {
      ...existing,
      title: sanitizeText(req.body?.title, 140) || existing.title,
      category: ALLOWED_TREATMENT_CATEGORIES.has(categoryRaw) ? categoryRaw : existing.category,
      duration: req.body?.duration !== undefined ? sanitizeText(req.body.duration, 60) : existing.duration,
      shortDescription: sanitizeText(req.body?.shortDescription, 300) || existing.shortDescription,
      details: sanitizeText(req.body?.details, 1500),
    };
    appendAuditLog(db, 'UYGULAMA_GUNCELLEME', req.adminEmail ?? 'admin', db.treatments[idx].title, getClientIp(req.headers, req.socket.remoteAddress));
    saveDatabase(db);
    res.json({ treatment: db.treatments[idx] });
  });

  app.delete('/api/admin/treatments/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const idx = db.treatments.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Uygulama bulunamadı.' });
      return;
    }
    const [removed] = db.treatments.splice(idx, 1);
    appendAuditLog(db, 'UYGULAMA_SILME', req.adminEmail ?? 'admin', removed.title, getClientIp(req.headers, req.socket.remoteAddress));
    saveDatabase(db);
    res.json({ ok: true });
  });

  app.patch('/api/admin/appointments/:id', requireAuth, (req: AuthedRequest, res) => {
    const status = sanitizeText(req.body?.status, 30) as AppointmentStatus;
    if (!ALLOWED_APPOINTMENT_STATUSES.has(status)) {
      res.status(400).json({ error: 'Geçersiz randevu durumu.' });
      return;
    }
    const db = loadDatabase();
    const appt = db.appointments.find((a) => a.id === req.params.id);
    if (!appt) {
      res.status(404).json({ error: 'Randevu bulunamadı.' });
      return;
    }
    appt.status = status;
    appendAuditLog(
      db,
      'RANDEVU_DURUM',
      req.adminEmail ?? 'kullanici',
      `${appt.referenceCode} -> ${status}`,
      getClientIp(req.headers, req.socket.remoteAddress)
    );
    saveDatabase(db);
    res.json({ appointment: appt });
  });

  app.patch('/api/admin/messages/:id/read', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const msg = db.contactMessages.find((m) => m.id === req.params.id);
    if (!msg) {
      res.status(404).json({ error: 'Mesaj bulunamadı.' });
      return;
    }
    msg.isRead = true;
    saveDatabase(db);
    res.json({ message: msg });
  });

  // Safe image upload validated via magic bytes (max 2MB)
  app.post('/api/admin/upload', requireAdmin, (req: AuthedRequest, res) => {
    const rawData = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';
    const cleaned = rawData.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
    if (!cleaned || cleaned.length > 2_800_000) {
      res.status(400).json({ error: 'Geçersiz dosya boyutu (maksimum 2 MB).' });
      return;
    }
    let buffer: Buffer;
    try {
      buffer = Buffer.from(cleaned, 'base64');
    } catch {
      res.status(400).json({ error: 'Dosya çözümlenemedi.' });
      return;
    }
    if (buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({ error: 'Görsel boyutu en fazla 2 MB olabilir.' });
      return;
    }
    const ext = detectImageExtensionByMagicBytes(buffer);
    if (!ext) {
      res.status(400).json({ error: 'Yalnızca gerçek JPG, PNG veya WebP görselleri yüklenebilir.' });
      return;
    }
    const filename = `${crypto.randomUUID()}.${ext}`;
    const targetPath = resolveSafeChildPath(UPLOADS_DIR, filename);
    if (!targetPath) {
      res.status(400).json({ error: 'Geçersiz dosya yolu.' });
      return;
    }
    const db = loadDatabase();
    if (!db.uploads || typeof db.uploads !== 'object' || Array.isArray(db.uploads)) {
      db.uploads = {};
    }
    db.uploads[filename] = buffer.toString('base64');
    try {
      if (!fs.existsSync(UPLOADS_DIR)) {
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      }
      fs.writeFileSync(targetPath, buffer);
    } catch {
      // File bytes remain persisted inside data/clinic-db.json
    }
    appendAuditLog(db, 'GORSEL_YUKLEME', req.adminEmail ?? 'admin', filename, getClientIp(req.headers, req.socket.remoteAddress));
    saveDatabase(db);
    res.status(201).json({ url: `/api/uploads/${filename}` });
  });

  // Change own password (for adminUser or panel users; blocked for env-managed admin)
  app.post('/api/admin/password', requireAuth, (req: AuthedRequest, res) => {
    const envAdmin = getEnvAdminCredentials();
    const actorEmail = (req.adminEmail ?? '').toLowerCase();
    if (envAdmin && actorEmail === envAdmin.email) {
      res.status(400).json({ error: 'Ana yönetici bilgileri sunucu ortam değişkenlerinden yönetiliyor.' });
      return;
    }
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!newPassword) {
      res.status(400).json({ error: 'Lütfen yeni bir şifre girin.' });
      return;
    }
    if (newPassword.length > 128) {
      res.status(400).json({ error: 'Şifre en fazla 128 karakter olabilir.' });
      return;
    }

    const db = loadDatabase();

    if (db.adminUser && db.adminUser.email.toLowerCase() === actorEmail) {
      const strengthError = validatePasswordStrength(newPassword);
      if (strengthError) {
        res.status(400).json({ error: strengthError });
        return;
      }
      if (!verifyPassword(currentPassword, db.adminUser.passwordSalt, db.adminUser.passwordHash)) {
        res.status(400).json({ error: 'Mevcut şifreniz doğrulanamadı.' });
        return;
      }
      const { salt, hash } = hashPassword(newPassword);
      db.adminUser.passwordSalt = salt;
      db.adminUser.passwordHash = hash;
      db.adminUser.updatedAt = new Date().toISOString();
      appendAuditLog(db, 'SIFRE_DEGISIKLIGI', actorEmail, 'Yönetici şifresi yenilendi.', getClientIp(req.headers, req.socket.remoteAddress));
      saveDatabase(db);
      revokeAllSessions();
      const newToken = createSession(db.adminUser.email, 'admin');
      res.json({ token: newToken, message: 'Şifreniz güncellendi ve diğer oturumlar kapatıldı.' });
      return;
    }

    const userRecord = (db.users ?? []).find((u) => u.email.toLowerCase() === actorEmail);
    if (!userRecord || !verifyPassword(currentPassword, userRecord.passwordSalt, userRecord.passwordHash)) {
      res.status(400).json({ error: 'Mevcut şifreniz doğrulanamadı.' });
      return;
    }
    const { salt, hash } = hashPassword(newPassword);
    userRecord.passwordSalt = salt;
    userRecord.passwordHash = hash;
    userRecord.updatedAt = new Date().toISOString();
    appendAuditLog(db, 'SIFRE_DEGISIKLIGI', actorEmail, 'Kullanıcı şifresi yenilendi.', getClientIp(req.headers, req.socket.remoteAddress));
    saveDatabase(db);
    revokeSessionsForEmail(userRecord.email);
    const newToken = createSession(userRecord.email, userRecord.role);
    res.json({ token: newToken, message: 'Şifreniz güncellendi.' });
  });

  // ASP.NET Framework 4.8.0 (Windows / Plesk / IIS) package preview & ZIP export
  app.get('/api/admin/aspnet-files', requireAdmin, (_req: AuthedRequest, res) => {
    res.json({ files: listAspNetFiles() });
  });

  app.get('/api/admin/aspnet-file', requireAdmin, (req: AuthedRequest, res) => {
    const requestedPath = sanitizeText(req.query.path, 120);
    const file = getAspNetFileContent(requestedPath);
    if (!file) {
      res.status(404).json({ error: 'Dosya bulunamadı.' });
      return;
    }
    res.json(file);
  });

  app.get('/api/admin/export-aspnet', requireAdmin, async (req: AuthedRequest, res) => {
    try {
      const zipBuffer = await buildAspNetZipBuffer();
      const db = loadDatabase();
      appendAuditLog(
        db,
        'ASPNET_PAKET_INDIRME',
        req.adminEmail ?? 'admin',
        'ASP.NET Framework 4.8.0 (IIS/Plesk) ZIP paketi indirildi.',
        getClientIp(req.headers, req.socket.remoteAddress)
      );
      saveDatabase(db);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="ziyapasa-aspnet48-data-iis.zip"');
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.send(zipBuffer);
    } catch {
      res.status(500).json({ error: 'Paket oluşturulurken bir hata oluştu.' });
    }
  });

  // Mount Vite middleware in dev or static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      try {
        const template = fs.readFileSync(indexHtmlPath, 'utf8');
        const db = loadDatabase();
        const seo = db.seo ?? createDefaultSeo();
        const html = injectSeoIntoHtml(template, db, getSafeBaseUrl(req, seo));
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.send(html);
      } catch {
        res.sendFile(indexHtmlPath);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
