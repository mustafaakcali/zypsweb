import { ArrowRight } from 'lucide-react';
import type { Doctor } from '../types/clinic.ts';
import { ClinicImage } from '../components/ClinicImage.tsx';

interface DoctorsPageProps {
  doctors: Doctor[];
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

export function DoctorsPage({ doctors, onBookDoctor }: DoctorsPageProps) {
  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl border-b border-slate-200 pb-8">
          <p className="text-sm font-semibold text-[#0B63B6]">Hekimlerimiz</p>
          <h1 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#0C2340] sm:text-4xl">
            Uzman diş hekimi kadromuz
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Her tedavi planı ilgili uzmanlık alanındaki hekimimiz tarafından değerlendirilir ve yazılı olarak sizinle paylaşılır.
          </p>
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
                  <p className="text-xs font-medium text-slate-500">
                    {doctor.title} <span aria-hidden="true">·</span>{' '}
                    <span className="tabular-nums">{doctor.experienceYears} yıl deneyim</span>
                  </p>
                  <h2 className="font-display mt-1.5 text-xl font-bold text-[#0C2340]">
                    {doctor.name}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[#0B63B6]">{doctor.specialty}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{doctor.bio}</p>
                  {doctor.education && (
                    <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                      Eğitim: {doctor.education}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onBookDoctor(doctor.id)}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0B63B6] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#094F94]"
                >
                  <span>Bu Hekimden Randevu Al</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
