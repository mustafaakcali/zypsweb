import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronDown, Globe, Menu, Moon, Sun, X } from 'lucide-react';
import type { PageId } from '../types/clinic.ts';
import { LANGUAGE_OPTIONS, type Language, type UIStrings } from '../i18n/translations.ts';

interface HeaderProps {
  clinicName: string;
  activePage: PageId;
  isAdminAuthenticated: boolean;
  lang: Language;
  darkMode: boolean;
  t: UIStrings;
  onChangeLang: (lang: Language) => void;
  onToggleDarkMode: () => void;
  onNavigate: (page: PageId) => void;
  onOpenLogin: () => void;
  onBookAppointment: () => void;
}

export function Header({
  clinicName,
  activePage,
  isAdminAuthenticated,
  lang,
  darkMode,
  t,
  onChangeLang,
  onToggleDarkMode,
  onNavigate,
  onOpenLogin,
  onBookAppointment,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  const navItems: { id: PageId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: t.nav.about },
    { id: 'doctors', label: t.nav.doctors },
    { id: 'treatments', label: t.nav.treatments },
    { id: 'contact', label: t.nav.contact },
  ];

  const currentLangOption =
    LANGUAGE_OPTIONS.find((item) => item.code === lang) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleNav = (page: PageId) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-28 max-w-7xl items-center justify-between gap-6 px-4 sm:h-32 sm:px-6 lg:h-36 lg:px-8">
        {/* Zone 1: Clinic Logo (Transparent PNG) */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği"
          className="flex shrink-0 items-center bg-transparent py-1 transition-opacity hover:opacity-85"
        >
          <img
            src="/assets/aistudio/ziyapasa_logo_transparent.png"
            alt={clinicName || 'Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği'}
            className="h-24 w-auto object-contain sm:h-28 lg:h-[124px]"
            referrerPolicy="no-referrer"
          />
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label={t.nav.mainMenuLabel} className="hidden items-center gap-6 lg:flex xl:gap-7">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#0B63B6] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-[#0B63B6]'
                    : 'text-slate-600 hover:text-[#0C2340]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language selector + Login button */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div ref={langRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label={t.nav.languageLabel}
              aria-expanded={langMenuOpen}
              aria-haspopup="listbox"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:text-[#0C2340]"
            >
              <Globe className="h-3.5 w-3.5 text-[#0B63B6]" />
              <span>{currentLangOption.shortLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {langMenuOpen && (
              <ul
                role="listbox"
                aria-label={t.nav.languageLabel}
                className="absolute end-0 z-50 mt-2 w-36 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
              >
                {LANGUAGE_OPTIONS.map((opt) => {
                  const selected = opt.code === lang;
                  return (
                    <li key={opt.code} role="option" aria-selected={selected}>
                      <button
                        type="button"
                        onClick={() => {
                          onChangeLang(opt.code);
                          setLangMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between px-3.5 py-2 text-start text-xs font-medium transition-colors ${
                          selected
                            ? 'bg-[#E6F1FB] font-semibold text-[#0B63B6]'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {opt.shortLabel}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookAppointment();
            }}
            className="hidden h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0B63B6] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#094F94] sm:inline-flex"
          >
            <Calendar className="h-4 w-4" />
            <span>{t.nav.bookAppointment}</span>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? t.nav.lightModeLabel : t.nav.darkModeLabel}
            title={darkMode ? t.nav.lightModeLabel : t.nav.darkModeLabel}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:text-[#0C2340]"
          >
            {darkMode ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-[#0B63B6]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              if (isAdminAuthenticated) {
                onNavigate('admin');
              } else {
                onOpenLogin();
              }
            }}
            className="h-10 shrink-0 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:text-[#0C2340]"
          >
            {isAdminAuthenticated ? t.nav.adminPanel : t.nav.login}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label={t.nav.mainMenuLabel}
          className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex h-11 items-center rounded-lg px-3 text-start text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E6F1FB] text-[#0B63B6]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookAppointment();
              }}
              className="mt-2 flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0B63B6] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#094F94] sm:hidden"
            >
              <Calendar className="h-4 w-4" />
              <span>{t.nav.bookAppointment}</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
