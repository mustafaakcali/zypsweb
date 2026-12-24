/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import type { PageId, PublicSitePayload } from './types/clinic.ts';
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

export default function App() {
  const [siteData, setSiteData] = useState<PublicSitePayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<PageId>('home');
  const [loginOpen, setLoginOpen] = useState(false);

  // Admin session token held strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>('');

  const [preselectedTreatmentId, setPreselectedTreatmentId] = useState<string | undefined>();
  const [preselectedDoctorId, setPreselectedDoctorId] = useState<string | undefined>();

  const loadPublicSite = useCallback(async () => {
    try {
      const res = await fetch('/api/public/site');
      if (!res.ok) throw new Error('Site verileri alınamadı');
      const data = (await res.json()) as PublicSitePayload;
      setSiteData(data);
      setLoadError(null);
    } catch {
      setLoadError('Klinik içerikleri yüklenirken bir sorun oluştu. Lütfen sayfayı yenileyin.');
    }
  }, []);

  useEffect(() => {
    loadPublicSite();
  }, [loadPublicSite]);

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

  const handleAuthenticated = (token: string, email: string) => {
    setAdminToken(token);
    setAdminEmail(email);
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
    setActivePage('home');
  };

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center">
        <p className="font-display text-lg font-bold text-[#0C2340]">{loadError}</p>
        <button
          type="button"
          onClick={loadPublicSite}
          className="mt-4 h-10 rounded-lg bg-[#0B63B6] px-5 text-sm font-semibold text-white"
        >
          Tekrar Dene
        </button>
      </div>
    );
  }

  if (!siteData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <p className="text-sm font-medium text-slate-500">Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        clinicName={siteData.settings.clinicName}
        activePage={activePage}
        isAdminAuthenticated={Boolean(adminToken)}
        onNavigate={handleNavigate}
        onOpenLogin={() => setLoginOpen(true)}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            settings={siteData.settings}
            heroSlides={siteData.heroSlides}
            doctors={siteData.doctors}
            treatments={siteData.treatments}
            onNavigate={handleNavigate}
            onBookTreatment={handleBookTreatment}
            onBookDoctor={handleBookDoctor}
            preselectedTreatmentId={preselectedTreatmentId}
            preselectedDoctorId={preselectedDoctorId}
          />
        )}

        {activePage === 'about' && (
          <AboutPage
            settings={siteData.settings}
            heroSlides={siteData.heroSlides}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'doctors' && (
          <DoctorsPage doctors={siteData.doctors} onBookDoctor={handleBookDoctor} />
        )}

        {activePage === 'treatments' && (
          <TreatmentsPage
            treatments={siteData.treatments}
            onBookTreatment={handleBookTreatment}
          />
        )}

        {activePage === 'contact' && <ContactPage settings={siteData.settings} />}

        {activePage === 'admin' && adminToken && (
          <AdminPanel
            token={adminToken}
            adminEmail={adminEmail}
            onLogout={handleLogout}
            onTokenRotated={(newToken) => setAdminToken(newToken)}
            onSiteContentUpdated={loadPublicSite}
            onBackToSite={() => handleNavigate('home')}
          />
        )}
      </main>

      {activePage !== 'admin' && (
        <>
          <Footer settings={siteData.settings} onNavigate={handleNavigate} />
          <WhatsAppWidget
            clinicName={siteData.settings.clinicName}
            whatsappNumber={siteData.settings.whatsappNumber}
            defaultGreeting={siteData.settings.whatsappGreeting}
          />
        </>
      )}

      <AdminLoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}
