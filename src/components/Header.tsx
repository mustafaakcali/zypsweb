import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageId } from '../types/clinic.ts';

interface HeaderProps {
  clinicName: string;
  activePage: PageId;
  isAdminAuthenticated: boolean;
  onNavigate: (page: PageId) => void;
  onOpenLogin: () => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Ana Sayfa' },
  { id: 'about', label: 'Kurumsal' },
  { id: 'doctors', label: 'Hekimlerimiz' },
  { id: 'treatments', label: 'Uygulamalar' },
  { id: 'contact', label: 'İletişim' },
];

export function Header({
  clinicName,
  activePage,
  isAdminAuthenticated,
  onNavigate,
  onOpenLogin,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageId) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display shrink-0 whitespace-nowrap text-xl font-bold tracking-tight text-[#0C2340] transition-colors hover:text-[#0B63B6]"
        >
          {clinicName}
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Ana menü" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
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

        {/* Zone 3: Single primary action (top-right Giriş button) */}
        <div className="flex shrink-0 items-center gap-3">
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
            className="shrink-0 whitespace-nowrap rounded-lg bg-[#0B63B6] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#094F94]"
          >
            {isAdminAuthenticated ? 'Yönetim Paneli' : 'Giriş'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
            aria-label={mobileOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobil menü"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E6F1FB] text-[#0B63B6]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
