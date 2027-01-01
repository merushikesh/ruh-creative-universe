import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { LANGUAGE_SHORT_LABELS, type Dictionary } from '../data/i18n';
import type { AppView, DestinationId, InterfaceLang } from '../types/content';
import { RuhLogo } from './BrandMark';

interface TopNavProps {
  lang: InterfaceLang;
  dict: Dictionary;
  view: AppView;
  onChangeLang: (lang: InterfaceLang) => void;
  onNavigateHome: () => void;
  onNavigateDestination: (id: DestinationId) => void;
  onNavigateAbout: () => void;
}

const LANGS: InterfaceLang[] = ['en', 'mr', 'hi'];

export const TopNav: React.FC<TopNavProps> = ({
  lang,
  dict,
  view,
  onChangeLang,
  onNavigateHome,
  onNavigateDestination,
  onNavigateAbout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isReadingMode = view.kind === 'reader' || view.kind === 'about';
  const shellBg = isReadingMode
    ? 'bg-[#F4EDE1]/95 border-[#1C1917]/12 text-[#1C1917]'
    : 'bg-[#0E1012]/90 border-[#F4EDE1]/10 text-[#F4EDE1]';

  const navItems: { key: string; label: string; active: boolean; action: () => void }[] = [
    {
      key: 'storyland',
      label: dict.nav.storyland,
      active: view.kind === 'destination' && view.destination === 'storyland',
      action: () => onNavigateDestination('storyland'),
    },
    {
      key: 'perspective',
      label: dict.nav.perspective,
      active: view.kind === 'destination' && view.destination === 'perspective',
      action: () => onNavigateDestination('perspective'),
    },
    {
      key: 'journey',
      label: dict.nav.journey,
      active: view.kind === 'destination' && view.destination === 'journey',
      action: () => onNavigateDestination('journey'),
    },
    {
      key: 'art-studio',
      label: dict.nav.artStudio,
      active: view.kind === 'destination' && view.destination === 'art-studio',
      action: () => onNavigateDestination('art-studio'),
    },
    {
      key: 'frame',
      label: dict.nav.frame,
      active: view.kind === 'destination' && view.destination === 'frame',
      action: () => onNavigateDestination('frame'),
    },
  ];

  const handleLinkClick = (fn: () => void) => {
    setMobileOpen(false);
    fn();
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 border-b transition-colors duration-300 ${shellBg}`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element primary brand wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick(onNavigateHome)}
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-offset-4"
          aria-label="ऋह — RUH Home"
        >
          <RuhLogo size="nav" tone={isReadingMode ? 'dark' : 'light'} />
        </button>

        {/* Zone 2: 5 concise single-line global English-first nav links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          aria-label="Primary"
        >
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={item.action}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                item.active
                  ? isReadingMode
                    ? 'border-[#A8553A] text-[#1C1917]'
                    : 'border-[#F2B15B] text-[#F2B15B]'
                  : isReadingMode
                    ? 'border-transparent text-[#575049] hover:text-[#1C1917]'
                    : 'border-transparent text-[#D8D0C2] hover:text-[#F4EDE1]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Optional interface language selector (EN | मराठी | हिन्दी) */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label={dict.footer.languages}
            className="flex items-center gap-1.5 text-xs font-medium"
          >
            {LANGS.map((code, index) => (
              <React.Fragment key={code}>
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className={isReadingMode ? 'text-[#1C1917]/25' : 'text-[#F4EDE1]/25'}
                  >
                    |
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onChangeLang(code)}
                  aria-pressed={lang === code}
                  className={`px-1 py-1 whitespace-nowrap shrink-0 transition-colors ${
                    lang === code
                      ? isReadingMode
                        ? 'text-[#A8553A] font-semibold underline underline-offset-4'
                        : 'text-[#F2B15B] font-semibold underline underline-offset-4'
                      : isReadingMode
                        ? 'text-[#575049] hover:text-[#1C1917]'
                        : 'text-[#C8C0B2] hover:text-[#F4EDE1]'
                  }`}
                >
                  {LANGUAGE_SHORT_LABELS[code]}
                </button>
              </React.Fragment>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 -mr-2 rounded-md whitespace-nowrap shrink-0"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {mobileOpen && (
        <div
          className={`md:hidden border-t px-5 py-4 flex flex-col gap-1 ${
            isReadingMode
              ? 'bg-[#F4EDE1] border-[#1C1917]/12'
              : 'bg-[#0E1012] border-[#F4EDE1]/12'
          }`}
        >
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handleLinkClick(item.action)}
              className={`w-full text-left py-2.5 text-sm font-medium border-b ${
                isReadingMode
                  ? 'border-[#1C1917]/8 text-[#1C1917]'
                  : 'border-[#F4EDE1]/8 text-[#F4EDE1]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleLinkClick(onNavigateAbout)}
            className={`w-full text-left py-2.5 text-sm font-medium ${
              isReadingMode ? 'text-[#575049]' : 'text-[#C8C0B2]'
            }`}
          >
            {dict.nav.about}
          </button>
        </div>
      )}
    </header>
  );
};
