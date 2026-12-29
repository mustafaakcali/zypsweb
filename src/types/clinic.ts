export type PageId = 'home' | 'about' | 'doctors' | 'treatments' | 'contact' | 'admin';

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  kicker: string;
  imageUrl: string;
  ctaLabel: string;
  order: number;
}

export interface Doctor {
  id: string;
  name: string;
  title: string;
  specialty: string;
  experienceYears: number;
  education: string;
  bio: string;
  photoUrl: string;
  order: number;
}

export interface Treatment {
  id: string;
  title: string;
  category: 'Estetik' | 'Cerrahi' | 'Ortodonti' | 'Koruyucu';
  duration: string;
  shortDescription: string;
  details: string;
  order: number;
}

export interface SiteSettings {
  clinicName: string;
  tagline: string;
  phone: string;
  emergencyPhone: string;
  whatsappNumber: string;
  whatsappGreeting: string;
  email: string;
  address: string;
  city: string;
  workingHoursWeekdays: string;
  workingHoursSaturday: string;
  workingHoursSunday: string;
  aboutHeadline: string;
  aboutStory: string;
  mission: string;
  vision: string;
  sterilizationNote: string;
  stats: {
    patientsServed: string;
    yearsExperience: string;
    specialistsCount: string;
    sterilizationRate: string;
  };
  updatedAt: string;
}

export type AppointmentStatus = 'Beklemede' | 'Onaylandı' | 'Tamamlandı' | 'İptal';

export interface Appointment {
  id: string;
  referenceCode: string;
  patientName: string;
  phone: string;
  email: string;
  treatmentId: string;
  treatmentTitle: string;
  doctorId: string;
  doctorName: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  actor: string;
  detail: string;
  ip: string;
  createdAt: string;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  canonicalUrl: string;
  ogImageUrl: string;
  googleVerification: string;
  allowIndexing: boolean;
  localArea: string;
  updatedAt: string;
}

export interface PublicSitePayload {
  settings: SiteSettings;
  heroSlides: HeroSlide[];
  doctors: Doctor[];
  treatments: Treatment[];
  seo?: SeoSettings;
}

export type PanelUserRole = 'admin' | 'user';

export interface AdminUserRecord {
  email: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface PanelUserRecord {
  id: string;
  name: string;
  email: string;
  role: PanelUserRole;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface PanelUserSummary {
  id: string;
  name: string;
  email: string;
  role: PanelUserRole;
  isPrimary?: boolean;
  isEnvManaged?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClinicDatabase {
  settings: SiteSettings;
  heroSlides: HeroSlide[];
  doctors: Doctor[];
  treatments: Treatment[];
  appointments: Appointment[];
  contactMessages: ContactMessage[];
  auditLogs: AuditLogEntry[];
  adminUser: AdminUserRecord | null;
  users?: PanelUserRecord[];
  uploads?: Record<string, string>;
  seo?: SeoSettings;
}

export interface AspNetFileSummary {
  path: string;
  description: string;
  sizeBytes: number;
  category: 'Güvenlik' | 'Arayüz' | 'Yönetim' | 'Veritabanı' | 'Kurulum';
}
