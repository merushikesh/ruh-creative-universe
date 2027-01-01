import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { LANGUAGE_LABELS, type Dictionary } from '../data/i18n';
import { DESTINATIONS, getPublishedPublications } from '../data/publications';
import type { ContentLang, DestinationId, InterfaceLang } from '../types/content';
import { SafeImage } from './SafeImage';

interface DestinationViewProps {
  destination: 'storyland' | 'perspective' | 'journey';
  lang: InterfaceLang;
  dict: Dictionary;
  onOpenPublication: (slug: string) => void;
  onReturnJourney: () => void;
  onSwitchDestination: (id: DestinationId) => void;
}

type FilterLang = 'all' | ContentLang;

function formatDate(dateStr: string, lang: InterfaceLang): string {
  const locale = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  return new Date(dateStr).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const DestinationView: React.FC<DestinationViewProps> = ({
  destination,
  lang,
  dict,
  onOpenPublication,
  onReturnJourney,
  onSwitchDestination,
}) => {
  const [langFilter, setLangFilter] = useState<FilterLang>('all');
  const [query, setQuery] = useState('');

  const meta = DESTINATIONS.find((d) => d.id === destination)!;
  const copy = dict.destinations[destination];

  const items = useMemo(() => {
    const all = getPublishedPublications().filter((p) => p.category === destination);
    const trimmed = query.trim().toLowerCase();
    return all.filter((item) => {
      if (langFilter !== 'all' && item.originalLanguage !== langFilter) return false;
      if (!trimmed) return true;
      return (
        item.title.toLowerCase().includes(trimmed) ||
        item.subtitle.toLowerCase().includes(trimmed) ||
        item.description.toLowerCase().includes(trimmed)
      );
    });
  }, [destination, langFilter, query]);

  const filterButtons: { key: FilterLang; label: string }[] = [
    { key: 'all', label: dict.filters.all },
    { key: 'en', label: dict.filters.english },
    { key: 'mr', label: dict.filters.marathi },
    { key: 'hi', label: dict.filters.hindi },
  ];

  return (
    <main className="min-h-screen bg-[#15171A] text-[#F4EDE1] pt-16">
      <div className="relative w-full h-64 sm:h-72 overflow-hidden bg-[#101214]">
        <SafeImage
          src={meta.coverImage}
          alt={copy.title}
          loading="eager"
          className="w-full h-full object-cover opacity-58"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,18,20,0.42) 0%, rgba(21,23,26,0.97) 100%)',
          }}
        />
        <div className="absolute inset-0 max-w-6xl mx-auto px-6 sm:px-8 flex flex-col justify-end pb-8">
          <button
            type="button"
            onClick={onReturnJourney}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D8D0C2] hover:text-[#F2B15B] transition-colors mb-5 self-start"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{dict.reader.returnToJourney}</span>
          </button>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-sm tabular-nums text-[#F2B15B] font-medium">
              {meta.number}
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#F4EDE1]">
              {copy.title}
            </h1>
            <span className="text-xs text-[#C8C0B2] hidden sm:inline">
              · {copy.environmentLabel}
            </span>
          </div>
          <p className="mt-2.5 text-sm sm:text-base text-[#C8C0B2] max-w-2xl leading-relaxed">
            {copy.description}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-8 border-b border-[#F4EDE1]/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter by original language"
          className="inline-flex items-center gap-1 p-1 rounded-md bg-[#101214] border border-[#F4EDE1]/12 overflow-x-auto self-start"
        >
          {filterButtons.map((btn) => (
            <button
              key={btn.key}
              type="button"
              onClick={() => setLangFilter(btn.key)}
              aria-pressed={langFilter === btn.key}
              className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                langFilter === btn.key
                  ? 'bg-[#F2B15B] text-[#14120F]'
                  : 'text-[#CFC7B9] hover:text-[#F4EDE1]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#9E9689] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.filters.searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 rounded-md bg-[#101214] border border-[#F4EDE1]/15 text-sm text-[#F4EDE1] placeholder:text-[#8A8276] focus:border-[#F2B15B] focus:outline-none"
          />
        </div>
      </div>

      <section className="max-w-6xl mx-auto px-6 sm:px-8 py-12 pb-20">
        {items.length === 0 ? (
          <div className="py-16 text-center border border-[#F4EDE1]/10 rounded-md">
            <p className="font-editorial text-lg text-[#D0C7B8]">{dict.filters.noResults}</p>
            <button
              type="button"
              onClick={() => {
                setLangFilter('all');
                setQuery('');
              }}
              className="mt-4 px-4 py-2 rounded-md border border-[#F2B15B]/50 text-xs font-medium text-[#F2B15B] hover:bg-[#F2B15B] hover:text-[#14120F] transition-colors"
            >
              {dict.filters.resetFilters}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#F4EDE1]/12">
            {items.map((item) => {
              const isDev = item.originalLanguage !== 'en';
              return (
                <article
                  key={item.id}
                  className="group py-10 first:pt-2 grid grid-cols-1 md:grid-cols-12 gap-7 items-center"
                >
                  <button
                    type="button"
                    onClick={() => onOpenPublication(item.slug)}
                    className="md:col-span-5 aspect-[16/10] overflow-hidden rounded-sm bg-[#101214] text-left"
                  >
                    <SafeImage
                      src={item.coverImage}
                      alt={item.coverAlt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="md:col-span-7 flex flex-col">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#B5AD9E]">
                      <span className="text-[#F2B15B] font-medium">
                        {LANGUAGE_LABELS[item.originalLanguage]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={item.date} className="tabular-nums">
                        {formatDate(item.date, lang)}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {item.readingTimeMinutes} {dict.latest.minRead}
                      </span>
                      {item.translations && Object.keys(item.translations).length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {dict.reader.availableTranslation}:{' '}
                            {Object.keys(item.translations)
                              .map((k) => LANGUAGE_LABELS[k as ContentLang])
                              .join(', ')}
                          </span>
                        </>
                      )}
                    </div>

                    <h2
                      className={`mt-3 text-2xl sm:text-3xl font-medium text-[#F4EDE1] leading-snug group-hover:text-[#F2B15B] transition-colors ${
                        isDev ? 'font-devanagari' : 'font-editorial'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenPublication(item.slug)}
                        className="text-left"
                      >
                        {item.title}
                      </button>
                    </h2>

                    <p
                      className={`mt-2 text-sm text-[#A9A194] italic ${
                        isDev ? 'font-devanagari not-italic' : 'font-editorial'
                      }`}
                    >
                      {item.subtitle}
                    </p>

                    <p
                      className={`mt-3 text-sm sm:text-base text-[#CFC7B9] leading-relaxed max-w-xl ${
                        isDev ? 'font-devanagari' : ''
                      }`}
                    >
                      {item.description}
                    </p>

                    <button
                      type="button"
                      onClick={() => onOpenPublication(item.slug)}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#F2B15B] hover:text-[#f6c47e] self-start"
                    >
                      <span>{dict.latest.readAction}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-16 pt-8 border-t border-[#F4EDE1]/10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#B5AD9E]">
          {DESTINATIONS.filter((d) => d.id !== destination).map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onSwitchDestination(d.id)}
              className="hover:text-[#F2B15B] transition-colors whitespace-nowrap shrink-0"
            >
              <span className="tabular-nums opacity-65 mr-1.5">{d.number}</span>
              <span>{dict.destinations[d.id].title}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
};
