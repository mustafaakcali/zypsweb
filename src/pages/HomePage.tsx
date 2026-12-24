import { ArrowRight } from 'lucide-react';
import type { Doctor, HeroSlide, PageId, SiteSettings, Treatment } from '../types/clinic.ts';
import { HeroSlider } from '../components/HeroSlider.tsx';
import { ClinicImage } from '../components/ClinicImage.tsx';
import { AppointmentSection } from '../components/AppointmentSection.tsx';

interface HomePageProps {
  settings: SiteSettings;
  heroSlides: HeroSlide[];
  doctors: Doctor[];
  treatments: Treatment[];
  onNavigate: (page: PageId) => void;
  onBookTreatment: (treatmentId: string) => void;
  onBookDoctor: (doctorId: string) => void;
  preselectedTreatmentId?: string;
  preselectedDoctorId?: string;
}

function getInitials(name: string): string {
  const parts = name
    .replace(/Uzm\.|Dt\.|Dr\.|Prof\.|Doç\./gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function HomePage({
  settings,
  heroSlides,
  doctors,
  treatments,
  onNavigate,
  onBookTreatment,
  onBookDoctor,
  preselectedTreatmentId,
  preselectedDoctorId,
}: HomePageProps) {
  const handleHeroAction = (index: number) => {
    if (index === 1) {
      onNavigate('treatments');
      return;
    }
    if (index === 2) {
      onNavigate('doctors');
      return;
    }
    const el = document.getElementById('randevu');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* 4-photo continuously rotating hero slider */}
      <HeroSlider slides={heroSlides} onPrimaryAction={handleHeroAction} />

      {/* Full-width 4-column clinic proof strip below hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-slate-200/80 sm:grid-cols-4 sm:divide-y-0">
          <div className="px-5 py-7 sm:px-6">
            <p className="font-display text-2xl font-bold tabular-nums text-[#0C2340]">
              {settings.stats.patientsServed}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Tedavi edilen hasta</p>
          </div>
          <div className="px-5 py-7 sm:px-6">
            <p className="font-display text-2xl font-bold tabular-nums text-[#0C2340]">
              {settings.stats.yearsExperience}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Klinik deneyim</p>
          </div>
          <div className="px-5 py-7 sm:px-6">
            <p className="font-display text-2xl font-bold tabular-nums text-[#0C2340]">
              {settings.stats.specialistsCount}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Uzman hekim kadrosu</p>
          </div>
          <div className="px-5 py-7 sm:px-6">
            <p className="font-display text-2xl font-bold tabular-nums text-[#0C2340]">
              {settings.stats.sterilizationRate}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Otoklav sterilizasyon standardı</p>
          </div>
        </div>
      </section>

      {/* Featured Treatments (Numbered editorial layout) */}
      <section className="bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-[#0B63B6]">Uygulamalarımız</p>
              <h2 className="font-display mt-1.5 text-balance text-3xl font-bold tracking-tight text-[#0C2340]">
                Kanıta dayalı, modern diş tedavileri
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('treatments')}
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#0B63B6] transition-colors hover:text-[#0C2340]"
            >
              <span>Tüm uygulamaları gör</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {treatments.slice(0, 6).map((treatment, idx) => (
              <article
                key={treatment.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-[#0B63B6]/40"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {treatment.category} <span aria-hidden="true">·</span> {treatment.duration}
                  </p>
                  <h3 className="font-display mt-2.5 text-lg font-bold text-[#0C2340]">
                    {String(idx + 1).padStart(2, '0')}. {treatment.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {treatment.shortDescription}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onBookTreatment(treatment.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B63B6] transition-colors hover:text-[#0C2340]"
                  >
                    <span>Bu uygulama için randevu al</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Doctors Spotlight */}
      <section className="border-t border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-[#0B63B6]">Hekimlerimiz</p>
              <h2 className="font-display mt-1.5 text-balance text-3xl font-bold tracking-tight text-[#0C2340]">
                Alanında uzman klinik ekibimiz
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('doctors')}
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#0B63B6] transition-colors hover:text-[#0C2340]"
            >
              <span>Tüm kadroyu incele</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {doctors.slice(0, 3).map((doctor) => (
              <article key={doctor.id} className="flex flex-col">
                <div className="aspect-[3/4] overflow-hidden rounded-xl border border-slate-200 bg-[#F2F7FC]">
                  <ClinicImage
                    src={doctor.photoUrl}
                    alt={doctor.name}
                    initials={getInitials(doctor.name)}
                    fallbackLabel={doctor.title}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="mt-4 flex flex-1 flex-col justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {doctor.title} <span aria-hidden="true">·</span>{' '}
                      <span className="tabular-nums">{doctor.experienceYears} yıl deneyim</span>
                    </p>
                    <h3 className="font-display mt-1 text-lg font-bold text-[#0C2340]">
                      {doctor.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{doctor.specialty}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBookDoctor(doctor.id)}
                    className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#0B63B6] transition-colors hover:text-[#0C2340]"
                  >
                    <span>Randevu planla</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Online Appointment Section */}
      <AppointmentSection
        doctors={doctors}
        treatments={treatments}
        preselectedTreatmentId={preselectedTreatmentId}
        preselectedDoctorId={preselectedDoctorId}
      />
    </div>
  );
}
