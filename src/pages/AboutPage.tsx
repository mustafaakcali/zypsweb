import type { HeroSlide, PageId, SiteSettings } from '../types/clinic.ts';
import type { UIStrings } from '../i18n/translations.ts';
import { ClinicImage } from '../components/ClinicImage.tsx';

interface AboutPageProps {
  settings: SiteSettings;
  heroSlides: HeroSlide[];
  t: UIStrings;
  onNavigate: (page: PageId) => void;
}

export function AboutPage({ settings, heroSlides, t, onNavigate }: AboutPageProps) {
  const clinicPhoto = heroSlides[0]?.imageUrl || '';

  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-semibold text-[#0B63B6]">{t.about.kicker}</p>
            <h1 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#0C2340] sm:text-4xl">
              {settings.aboutHeadline}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600">{settings.aboutStory}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('doctors')}
                className="h-11 rounded-lg bg-[#0B63B6] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#094F94]"
              >
                {t.about.meetDoctors}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="h-11 rounded-lg border border-slate-300 px-5 text-sm font-semibold text-[#0C2340] transition-colors hover:bg-slate-50"
              >
                {t.about.contactUs}
              </button>
            </div>
          </div>

          <div className="min-h-[300px] overflow-hidden rounded-2xl border border-slate-200 lg:col-span-6">
            <ClinicImage
              src={clinicPhoto}
              alt={`${settings.clinicName}`}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="mt-20 grid gap-8 border-t border-slate-200 pt-14 md:grid-cols-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C2340]">
              {t.about.missionTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{settings.mission}</p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C2340]">
              {t.about.visionTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{settings.vision}</p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0C2340]">
              {t.about.sterilizationTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {settings.sterilizationNote}
            </p>
          </div>
        </div>

        {/* KVKK / Data Protection Section */}
        <section
          id="kvkk"
          aria-labelledby="kvkk-heading"
          className="mt-20 rounded-2xl border border-slate-200 bg-[#F2F7FC] p-7 sm:p-10"
        >
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-[#0B63B6]">{t.about.kvkkKicker}</p>
            <h2
              id="kvkk-heading"
              className="font-display mt-1.5 text-balance text-2xl font-bold tracking-tight text-[#0C2340] sm:text-3xl"
            >
              {t.about.kvkkHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
              {t.about.kvkkIntro}
            </p>
          </div>

          <div className="mt-8 grid gap-8 border-t border-slate-200/90 pt-8 md:grid-cols-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#0C2340]">
                {t.about.kvkkPurposeTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t.about.kvkkPurposeBody}
              </p>
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#0C2340]">
                {t.about.kvkkSecurityTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t.about.kvkkSecurityBody}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-200/90 pt-8">
            <h3 className="font-display text-base font-bold text-[#0C2340]">
              {t.about.kvkkRightsTitle}
            </h3>
            <ul className="mt-3 grid gap-2.5 text-sm text-slate-700 sm:grid-cols-2">
              {t.about.kvkkRightsList.map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  {String(idx + 1).padStart(2, '0')}. {item}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-xs text-slate-600">
              {t.about.kvkkContactLabel}:{' '}
              <span className="font-semibold text-[#0C2340]" dir="ltr">
                {settings.email}
              </span>{' '}
              <span aria-hidden="true">·</span>{' '}
              {settings.city ? `${settings.address}, ${settings.city}` : settings.address}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
