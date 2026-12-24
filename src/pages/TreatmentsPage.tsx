import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Treatment } from '../types/clinic.ts';

interface TreatmentsPageProps {
  treatments: Treatment[];
  onBookTreatment: (treatmentId: string) => void;
}

const CATEGORIES: ('Tümü' | Treatment['category'])[] = [
  'Tümü',
  'Estetik',
  'Cerrahi',
  'Ortodonti',
  'Koruyucu',
];

export function TreatmentsPage({ treatments, onBookTreatment }: TreatmentsPageProps) {
  const [filter, setFilter] = useState<'Tümü' | Treatment['category']>('Tümü');

  const visible =
    filter === 'Tümü' ? treatments : treatments.filter((t) => t.category === filter);

  return (
    <div className="bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-[#0B63B6]">Uygulamalar</p>
            <h1 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#0C2340] sm:text-4xl">
              Tedavi alanlarımız
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Tüm uygulamalarımız ön muayene ve dijital görüntüleme sonrasında kişiye özel olarak planlanır.
            </p>
          </div>

          {/* Interactive segmented filter control */}
          <div
            role="tablist"
            aria-label="Uygulama kategorisi filtrele"
            className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1"
          >
            {CATEGORIES.map((category) => {
              const active = filter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(category)}
                  className={`h-9 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-white text-[#0C2340] shadow-sm'
                      : 'text-slate-600 hover:text-[#0C2340]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {visible.map((treatment, idx) => (
            <article
              key={treatment.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {treatment.category} <span aria-hidden="true">·</span> {treatment.duration}
                </p>
                <h2 className="font-display mt-2 text-xl font-bold text-[#0C2340]">
                  {String(idx + 1).padStart(2, '0')}. {treatment.title}
                </h2>
                <p className="mt-3 text-sm font-medium text-slate-700">
                  {treatment.shortDescription}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {treatment.details}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => onBookTreatment(treatment.id)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B63B6] transition-colors hover:text-[#0C2340]"
                >
                  <span>Randevu oluştur</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {visible.length === 0 && (
          <p className="py-12 text-center text-sm text-slate-500">
            Bu kategoride kayıtlı uygulama bulunmuyor.
          </p>
        )}
      </div>
    </div>
  );
}
