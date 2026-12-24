import type { PageId, SiteSettings } from '../types/clinic.ts';
import type { UIStrings } from '../i18n/translations.ts';

interface FooterProps {
  settings: SiteSettings;
  t: UIStrings;
  onNavigate: (page: PageId) => void;
}

export function Footer({ settings, t, onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-[#0C2340] text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-xl font-bold tracking-tight text-white">
              {settings.clinicName}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="font-display text-sm font-semibold text-white">{t.footer.pagesHeading}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="transition-colors hover:text-white"
                >
                  {t.nav.home}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="transition-colors hover:text-white"
                >
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('doctors')}
                  className="transition-colors hover:text-white"
                >
                  {t.nav.doctors}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('treatments')}
                  className="transition-colors hover:text-white"
                >
                  {t.nav.treatments}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="transition-colors hover:text-white"
                >
                  {t.nav.contact}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="font-display text-sm font-semibold text-white">{t.footer.contactHeading}</p>
            <div className="mt-4 space-y-2 text-sm text-slate-300/90">
              <p>
                {settings.city ? `${settings.address}, ${settings.city}` : settings.address}
              </p>
              <p className="tabular-nums" dir="ltr">
                {t.footer.phoneLabel}: {settings.phone}
              </p>
              <p>
                {t.footer.emailLabel}: {settings.email}
              </p>
              <p className="pt-2 tabular-nums text-xs text-slate-400">
                {t.footer.weekdays} {settings.workingHoursWeekdays} · {t.footer.saturday}{' '}
                {settings.workingHoursSaturday} · {t.footer.sunday} {settings.workingHoursSunday}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.clinicName}. {t.footer.copyright}
          </p>
          <p>{t.footer.whatsappNote}</p>
        </div>
      </div>
    </footer>
  );
}
