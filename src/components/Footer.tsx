import React from 'react';
import { ArrowUp } from 'lucide-react';
import { LANGUAGE_SHORT_LABELS, type Dictionary } from '../data/i18n';
import { DESTINATIONS } from '../data/publications';
import type { DestinationId, InterfaceLang } from '../types/content';
import { CreatorSignature, RuhLogo } from './BrandMark';

interface FooterProps {
  lang: InterfaceLang;
  dict: Dictionary;
  onChangeLang: (lang: InterfaceLang) => void;
  onNavigateDestination: (id: DestinationId) => void;
  onNavigateAbout: () => void;
  onNavigateBasecamp: () => void;
}

const LANGS: InterfaceLang[] = ['en', 'mr', 'hi'];

export const Footer: React.FC<FooterProps> = ({
  lang,
  dict,
  onChangeLang,
  onNavigateDestination,
  onNavigateAbout,
  onNavigateBasecamp,
}) => {
  return (
    <footer className="bg-[#0E1012] text-[#D8D0C2] border-t border-[#F4EDE1]/10">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#F4EDE1]/10">
          <div className="md:col-span-5">
            <RuhLogo size="footer" showLatin tone="light" />
            <p className="mt-3 font-editorial text-sm text-[#E5DDD0]">{dict.tagline}</p>
            <p className="mt-2 text-xs text-[#9E9689] leading-relaxed max-w-sm">
              {dict.footer.tagline}
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-medium tracking-[0.14em] text-[#F2B15B] mb-4">
              {dict.footer.quickDestinations}
            </h2>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              {DESTINATIONS.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => onNavigateDestination(d.id)}
                    className="text-[#CFC7B9] hover:text-[#F2B15B] transition-colors text-left"
                  >
                    {dict.destinations[d.id].title}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onNavigateAbout}
                  className="text-[#CFC7B9] hover:text-[#F2B15B] transition-colors text-left"
                >
                  {dict.nav.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onNavigateBasecamp}
                  className="text-[#CFC7B9] hover:text-[#F2B15B] transition-colors text-left"
                >
                  {dict.nav.basecamp}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-medium tracking-[0.14em] text-[#F2B15B] mb-4">
              {dict.footer.languages}
            </h2>
            <div className="flex items-center gap-3 text-xs">
              {LANGS.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`transition-colors ${
                    lang === code
                      ? 'text-[#F2B15B] font-semibold underline underline-offset-4'
                      : 'text-[#B5AD9E] hover:text-[#F4EDE1]'
                  }`}
                >
                  {LANGUAGE_SHORT_LABELS[code]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#9E9689]">
          <div className="flex items-center gap-3">
            <CreatorSignature tone="light" size="sm" />
            <span>{dict.footer.credit}</span>
            <span aria-hidden="true">·</span>
            <span>{dict.footer.rights}</span>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 text-[#CFC7B9] hover:text-[#F2B15B] transition-colors self-start sm:self-auto"
          >
            <span>{dict.footer.backToTop}</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
