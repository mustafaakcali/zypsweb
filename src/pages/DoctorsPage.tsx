import { ArrowRight } from 'lucide-react';
import type { Doctor } from '../types/clinic.ts';
import type { UIStrings } from '../i18n/translations.ts';
import { ClinicImage } from '../components/ClinicImage.tsx';

interface DoctorsPageProps {
  doctors: Doctor[];
  t: UIStrings;
  onBookDoctor: (doctorId: string) => void;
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

export function DoctorsPage({ doctors, t, onBookDoctor }: DoctorsPageProps) {
  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl border-b border-slate-200 pb-8">
          <p className="text-sm font-semibold text-[#0B63B6]">{t.doctors.kicker}</p>
          <h1 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#0C2340] sm:text-4xl">
            {t.doctors.heading}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">{t.doctors.subtitle}</p>
        </div>

        <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor) => (
            <article
              key={doctor.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <div className="aspect-[3/4] overflow-hidden bg-[#F2F7FC]">
                <ClinicImage
                  src={doctor.photoUrl}
                  alt={doctor.name}
                  initials={getInitials(doctor.name)}
                  fallbackLabel={doctor.title}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0C2340]">
                    {doctor.name}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[#0B63B6]">{doctor.specialty}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{doctor.bio}</p>
                  {doctor.education && (
                    <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                      {t.doctors.educationLabel}: {doctor.education}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onBookDoctor(doctor.id)}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0B63B6] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#094F94]"
                >
                  <span>{t.doctors.bookButton}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
