/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PageId, PanelUserRole, PublicSitePayload } from './types/clinic.ts';
import {
  localizeDoctors,
  localizeHeroSlides,
  localizeSettings,
  localizeTreatments,
  UI_STRINGS,
  type Language,
} from './i18n/translations.ts';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { WhatsAppWidget } from './components/WhatsAppWidget.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { DoctorsPage } from './pages/DoctorsPage.tsx';
import { TreatmentsPage } from './pages/TreatmentsPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { AdminLoginModal } from './pages/AdminLoginModal.tsx';
import { AdminPanel } from './pages/AdminPanel.tsx';

const LANG_STORAGE_KEY = 'mavident_lang';
const THEME_STORAGE_KEY = 'ziyapasa_theme';

function readInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'tr' || saved === 'en' || saved === 'de' || saved === 'ar') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'tr';
}

function readInitialDarkMode(): boolean {
  let isDark = false;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') isDark = true;
    else if (saved === 'light') isDark = false;
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      isDark = true;
    }
  } catch {
    // Ignore storage access errors
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', isDark);
  }
  return isDark;
}

export default function App() {
  const [siteData, setSiteData] = useState<PublicSitePayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<PageId>('home');
  const [loginOpen, setLoginOpen] = useState(false);
  const [lang, setLang] = useState<Language>(readInitialLanguage);
  const [darkMode, setDarkMode] = useState<boolean>(readInitialDarkMode);

  // Admin/user session token held strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [userRole, setUserRole] = useState<PanelUserRole>('admin');

  const [preselectedTreatmentId, setPreselectedTreatmentId] = useState<string | undefined>();
  const [preselectedDoctorId, setPreselectedDoctorId] = useState<string | undefined>();

  const t = UI_STRINGS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage access errors
    }
  }, [darkMode]);

  const loadPublicSite = useCallback(async () => {
    try {
      const res = await fetch('/api/public/site');
      if (!res.ok) throw new Error('Site verileri alınamadı');
      const data = (await res.json()) as PublicSitePayload;
      setSiteData(data);
      setLoadError(null);
    } catch {
      setLoadError('error');
    }
  }, []);

  useEffect(() => {
    loadPublicSite();
  }, [loadPublicSite]);

  const localizedSettings = useMemo(
    () => (siteData ? localizeSettings(siteData.settings, lang) : null),
    [siteData, lang]
  );
  const localizedSlides = useMemo(
    () => (siteData ? localizeHeroSlides(siteData.heroSlides, lang) : []),
    [siteData, lang]
  );
  const localizedDoctors = useMemo(
    () => (siteData ? localizeDoctors(siteData.doctors, lang) : []),
    [siteData, lang]
  );
  const localizedTreatments = useMemo(
    () => (siteData ? localizeTreatments(siteData.treatments, lang) : []),
    [siteData, lang]
  );

  const handleNavigate = (page: PageId) => {
    if (page === 'admin' && !adminToken) {
      setLoginOpen(true);
      return;
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToAppointment = () => {
    if (activePage !== 'home') {
      setActivePage('home');
      window.setTimeout(() => {
        document.getElementById('randevu')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById('randevu')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBookTreatment = (treatmentId: string) => {
    setPreselectedTreatmentId(treatmentId);
    scrollToAppointment();
  };

  const handleBookDoctor = (doctorId: string) => {
    setPreselectedDoctorId(doctorId);
    scrollToAppointment();
  };

  const handleAuthenticated = (token: string, email: string, role: PanelUserRole) => {
    setAdminToken(token);
    setAdminEmail(email);
    setUserRole(role);
    setActivePage('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    if (adminToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => undefined);
    }
    setAdminToken(null);
    setAdminEmail('');
    setUserRole('admin');
    setActivePage('home');
  };

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center">
        <p className="font-display text-lg font-bold text-[#0C2340]">{t.common.loadError}</p>
        <button
          type="button"
          onClick={loadPublicSite}
          className="mt-4 h-10 rounded-lg bg-[#0B63B6] px-5 text-sm font-semibold text-white"
        >
          {t.common.retry}
        </button>
      </div>
    );
  }

  if (!siteData || !localizedSettings) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <p className="text-sm font-medium text-slate-500">{t.common.loading}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        clinicName={localizedSettings.clinicName}
        activePage={activePage}
        isAdminAuthenticated={Boolean(adminToken)}
        lang={lang}
        darkMode={darkMode}
        t={t}
        onChangeLang={setLang}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onNavigate={handleNavigate}
        onOpenLogin={() => setLoginOpen(true)}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            settings={localizedSettings}
            heroSlides={localizedSlides}
            doctors={localizedDoctors}
            treatments={localizedTreatments}
            t={t}
            onNavigate={handleNavigate}
            onBookTreatment={handleBookTreatment}
            onBookDoctor={handleBookDoctor}
            preselectedTreatmentId={preselectedTreatmentId}
            preselectedDoctorId={preselectedDoctorId}
          />
        )}

        {activePage === 'about' && (
          <AboutPage
            settings={localizedSettings}
            heroSlides={localizedSlides}
            t={t}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'doctors' && (
          <DoctorsPage
            doctors={localizedDoctors}
            t={t}
            onBookDoctor={handleBookDoctor}
          />
        )}

        {activePage === 'treatments' && (
          <TreatmentsPage
            treatments={localizedTreatments}
            t={t}
            onBookTreatment={handleBookTreatment}
          />
        )}

        {activePage === 'contact' && <ContactPage settings={localizedSettings} t={t} />}

        {activePage === 'admin' && adminToken && (
          <AdminPanel
            token={adminToken}
            adminEmail={adminEmail}
            userRole={userRole}
            onLogout={handleLogout}
            onTokenRotated={(newToken) => setAdminToken(newToken)}
            onSiteContentUpdated={loadPublicSite}
            onBackToSite={() => handleNavigate('home')}
          />
        )}
      </main>

      {activePage !== 'admin' && (
        <>
          <Footer settings={localizedSettings} t={t} onNavigate={handleNavigate} />
          <WhatsAppWidget
            clinicName={localizedSettings.clinicName}
            whatsappNumber={localizedSettings.whatsappNumber}
            defaultGreeting={localizedSettings.whatsappGreeting}
            t={t}
          />
        </>
      )}

      <AdminLoginModal
        open={loginOpen}
        t={t}
        onClose={() => setLoginOpen(false)}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}
