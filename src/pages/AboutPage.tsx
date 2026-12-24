import type { HeroSlide, PageId, SiteSettings } from '../types/clinic.ts';
import { ClinicImage } from '../components/ClinicImage.tsx';

interface AboutPageProps {
  settings: SiteSettings;
  heroSlides: HeroSlide[];
  onNavigate: (page: PageId) => void;
}

export function AboutPage({ settings, heroSlides, onNavigate }: AboutPageProps) {
  const clinicPhoto = heroSlides[0]?.imageUrl || '';

  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-semibold text-[#0B63B6]">Kurumsal</p>
            <h1 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#0C2340] sm:text-4xl">
              {settings.aboutHeadline}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              {settings.aboutStory}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('doctors')}
                className="h-11 rounded-lg bg-[#0B63B6] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#094F94]"
              >
                Hekimlerimizi Tanıyın
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="h-11 rounded-lg border border-slate-300 px-5 text-sm font-semibold text-[#0C2340] transition-colors hover:bg-slate-50"
              >
                Bize Ulaşın
              </button>
            </div>
          </div>

          <div className="min-h-[300px] overflow-hidden rounded-2xl border border-slate-200 lg:col-span-6">
            <ClinicImage
              src={clinicPhoto}
              alt={`${settings.clinicName} klinik ortamı`}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="mt-20 grid gap-8 border-t border-slate-200 pt-14 md:grid-cols-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C2340]">01. Misyonumuz</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{settings.mission}</p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C2340]">02. Vizyonumuz</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{settings.vision}</p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C2340]">03. Sterilizasyon</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {settings.sterilizationNote}
            </p>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-6 rounded-2xl border border-slate-200 bg-[#F2F7FC] p-8 sm:grid-cols-4">
          <div>
            <p className="font-display text-2xl font-bold tabular-nums text-[#0C2340]">
              {settings.stats.patientsServed}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Mutlu hasta</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold tabular-nums text-[#0C2340]">
              {settings.stats.yearsExperience}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Deneyim</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold tabular-nums text-[#0C2340]">
              {settings.stats.specialistsCount}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Uzman hekim</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold tabular-nums text-[#0C2340]">
              {settings.stats.sterilizationRate}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">Otoklav sınıfı</p>
          </div>
        </div>
      </div>
    </div>
  );
}
