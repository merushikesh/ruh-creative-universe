import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { LANGUAGE_LABELS, type Dictionary } from '../data/i18n';
import { DESTINATIONS, getLatestEntries } from '../data/publications';
import type { DestinationId, InterfaceLang } from '../types/content';
import { SafeImage } from './SafeImage';

interface LatestEntriesProps {
  lang: InterfaceLang;
  dict: Dictionary;
  collectedStamps: DestinationId[];
  onOpenPublication: (slug: string) => void;
  onOpenDestination: (id: DestinationId) => void;
  onOpenAbout: () => void;
  onOpenBasecamp: () => void;
}

function formatDate(dateStr: string, lang: InterfaceLang): string {
  const d = new Date(dateStr);
  const locale = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  return d.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const LatestEntries: React.FC<LatestEntriesProps> = ({
  lang,
  dict,
  collectedStamps,
  onOpenPublication,
  onOpenDestination,
  onOpenAbout,
  onOpenBasecamp,
}) => {
  const latest = getLatestEntries(3);

  return (
    <div id="latest-entries" className="bg-[#15171A] text-[#F4EDE1]">
      {/* Section 1: The Rider's Journal — Latest Entries */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-20 sm:py-28 border-b border-[#F4EDE1]/10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#F4EDE1] prose-text-balance">
              {dict.latest.heading}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#C4BCB0] leading-relaxed">
              {dict.latest.subheading}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenDestination('storyland')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#F2B15B] hover:text-[#f6c47e] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <span>{dict.latest.viewAll}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
          {latest.map((entry) => {
            const destCopy = dict.destinations[entry.category];
            const isDev = entry.originalLanguage !== 'en';

            return (
              <article
                key={entry.id}
                className="group flex flex-col border-b border-[#F4EDE1]/12 pb-8"
              >
                <button
                  type="button"
                  onClick={() => onOpenPublication(entry.slug)}
                  className="block w-full aspect-[16/10] overflow-hidden rounded-sm bg-[#101214] text-left focus-visible:outline-offset-4"
                >
                  <SafeImage
                    src={entry.coverImage}
                    alt={entry.coverAlt}
                    fallbackTitle={entry.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </button>

                <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#B5AD9E]">
                  <span className="text-[#F2B15B] font-medium">{destCopy.title}</span>
                  <span aria-hidden="true">·</span>
                  <span>{LANGUAGE_LABELS[entry.originalLanguage]}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={entry.date} className="tabular-nums">
                    {formatDate(entry.date, lang)}
                  </time>
                </div>

                <h3
                  className={`mt-2.5 text-xl sm:text-2xl font-medium text-[#F4EDE1] leading-snug group-hover:text-[#F2B15B] transition-colors ${
                    isDev ? 'font-devanagari' : 'font-editorial'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onOpenPublication(entry.slug)}
                    className="text-left"
                  >
                    {entry.title}
                  </button>
                </h3>

                <p
                  className={`mt-2.5 text-sm text-[#C8C0B2] leading-relaxed line-clamp-3 flex-1 ${
                    isDev ? 'font-devanagari' : ''
                  }`}
                >
                  {entry.description}
                </p>

                <div className="mt-6 flex items-center justify-between text-xs text-[#B5AD9E]">
                  <button
                    type="button"
                    onClick={() => onOpenPublication(entry.slug)}
                    className="inline-flex items-center gap-1.5 font-medium text-[#F4EDE1] group-hover:text-[#F2B15B] transition-colors"
                  >
                    <span>{dict.latest.readAction}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <span className="tabular-nums">
                    {entry.readingTimeMinutes} {dict.latest.minRead}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 2: Five Creative Destinations Directory */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-20 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div className="max-w-xl">
            <h2 className="font-editorial text-2xl sm:text-3xl font-normal text-[#F4EDE1]">
              {dict.footer.quickDestinations}
            </h2>
            <p className="mt-2.5 text-sm text-[#B8B0A2] leading-relaxed">
              {dict.footer.tagline}
            </p>
          </div>
          <p className="text-xs text-[#F2B15B] tabular-nums">
            {collectedStamps.length}/5 {dict.game.stampsCollected}
          </p>
        </div>

        <div className="divide-y divide-[#F4EDE1]/12 border-t border-b border-[#F4EDE1]/12">
          {DESTINATIONS.map((dest) => {
            const copy = dict.destinations[dest.id];
            const stamped = collectedStamps.includes(dest.id);
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => onOpenDestination(dest.id)}
                className="group w-full py-7 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left hover:bg-[#F4EDE1]/[0.025] transition-colors px-2 -mx-2"
              >
                <div className="flex items-baseline gap-6 min-w-0">
                  <span className="text-sm tabular-nums text-[#F2B15B]/85 font-medium shrink-0">
                    {dest.number}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-editorial text-2xl font-medium text-[#F4EDE1] group-hover:text-[#F2B15B] transition-colors">
                        {copy.title}
                      </span>
                      {stamped && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#F2B15B]">
                          <Check className="w-3 h-3" />
                          <span>{dict.stamps[dest.id].name}</span>
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm text-[#A9A194] max-w-xl">
                      {copy.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-[#C8C0B2] pl-10 md:pl-0 shrink-0">
                  <span className="hidden lg:inline text-[#9A9284]">{copy.environmentLabel}</span>
                  <ArrowRight className="w-4 h-4 text-[#F2B15B] transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Quiet invitations to About & Basecamp */}
        <div className="mt-16 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <p className="font-editorial italic text-xl text-[#E5DDD0]">
            {dict.basecamp.heading}
          </p>
          <div className="flex items-center gap-4 self-start sm:self-auto">
            <button
              type="button"
              onClick={onOpenAbout}
              className="text-sm text-[#D8D0C2] hover:text-[#F2B15B] transition-colors whitespace-nowrap"
            >
              {dict.about.heading}
            </button>
            <button
              type="button"
              onClick={onOpenBasecamp}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#F2B15B]/55 text-sm font-medium text-[#F2B15B] hover:bg-[#F2B15B] hover:text-[#14120F] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{dict.nav.basecamp}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
