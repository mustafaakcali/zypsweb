import type { PageId, SiteSettings } from '../types/clinic.ts';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (page: PageId) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-[#0C2340] text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-xl font-bold tracking-tight text-white">
              {settings.clinicName}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-300/90">
              {settings.tagline}. {settings.sterilizationNote}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="font-display text-sm font-semibold text-white">Sayfalar</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="transition-colors hover:text-white"
                >
                  Ana Sayfa
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="transition-colors hover:text-white"
                >
                  Kurumsal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('doctors')}
                  className="transition-colors hover:text-white"
                >
                  Hekimlerimiz
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('treatments')}
                  className="transition-colors hover:text-white"
                >
                  Uygulamalar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="transition-colors hover:text-white"
                >
                  İletişim
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="font-display text-sm font-semibold text-white">İletişim & Saatler</p>
            <div className="mt-4 space-y-2 text-sm text-slate-300/90">
              <p>{settings.address}, {settings.city}</p>
              <p className="tabular-nums">Telefon: {settings.phone}</p>
              <p>E-posta: {settings.email}</p>
              <p className="pt-2 tabular-nums text-xs text-slate-400">
                Hafta içi {settings.workingHoursWeekdays} · Cumartesi {settings.workingHoursSaturday} · Pazar {settings.workingHoursSunday}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {settings.clinicName}. Tüm hakları saklıdır.</p>
          <p>Randevu ve bilgi için WhatsApp hattımızdan bize ulaşabilirsiniz.</p>
        </div>
      </div>
    </footer>
  );
}
