import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Treatment } from '../types/clinic.ts';
import type { UIStrings } from '../i18n/translations.ts';

interface TreatmentsPageProps {
  treatments: Treatment[];
  t: UIStrings;
  onBookTreatment: (treatmentId: string) => void;
}

const CATEGORIES: ('all' | Treatment['category'])[] = [
  'all',
  'Estetik',
  'Cerrahi',
  'Ortodonti',
  'Koruyucu',
];

export function TreatmentsPage({ treatments, t, onBookTreatment }: TreatmentsPageProps) {
  const [filter, setFilter] = useState<'all' | Treatment['category']>('all');

  const visible =
    filter === 'all' ? treatments : treatments.filter((item) => item.category === filter);

  return (
    <div className="bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-[#0B63B6]">{t.treatments.kicker}</p>
            <h1 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#0C2340] sm:text-4xl">
              {t.treatments.heading}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {t.treatments.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={t.treatments.filterLabel}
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
                  {t.treatments.categories[category]}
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
                  {t.treatments.categories[treatment.category]} <span aria-hidden="true">·</span>{' '}
                  {treatment.duration}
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
                  <span>{t.treatments.bookLink}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {visible.length === 0 && (
          <p className="py-12 text-center text-sm text-slate-500">{t.treatments.emptyState}</p>
        )}
      </div>
    </div>
  );
}
