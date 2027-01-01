import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Link2, Share2 } from 'lucide-react';
import { LANGUAGE_LABELS, type Dictionary } from '../data/i18n';
import { getPublishedPublications } from '../data/publications';
import type { ContentLang, DestinationId, InterfaceLang, Publication } from '../types/content';
import { CreatorSignature } from './BrandMark';
import { SafeImage } from './SafeImage';

interface ReaderViewProps {
  publication: Publication;
  lang: InterfaceLang;
  dict: Dictionary;
  onOpenDestination: (id: DestinationId) => void;
  onOpenPublication: (slug: string) => void;
  onReturnJourney: () => void;
}

function formatDate(dateStr: string, lang: InterfaceLang): string {
  const locale = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  return new Date(dateStr).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  publication,
  lang,
  dict,
  onOpenDestination,
  onOpenPublication,
  onReturnJourney,
}) => {
  const [activeContentLang, setActiveContentLang] = useState<ContentLang>(
    publication.originalLanguage,
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setActiveContentLang(publication.originalLanguage);
    setCopied(false);
  }, [publication]);

  const allPublished = getPublishedPublications();
  const currentIdx = allPublished.findIndex((p) => p.slug === publication.slug);
  const prevPub = currentIdx > 0 ? allPublished[currentIdx - 1] : null;
  const nextPub = currentIdx >= 0 && currentIdx < allPublished.length - 1 ? allPublished[currentIdx + 1] : null;
  const related = allPublished
    .filter((p) => p.slug !== publication.slug)
    .slice(0, 2);

  const manualTranslation =
    activeContentLang !== publication.originalLanguage
      ? publication.translations?.[activeContentLang]
      : undefined;

  const displayTitle = manualTranslation?.title ?? publication.title;
  const displaySubtitle = manualTranslation?.subtitle ?? publication.subtitle;
  const displayParagraphs = manualTranslation?.paragraphs ?? publication.paragraphs;
  const isDev = activeContentLang !== 'en';
  const readingClass =
    activeContentLang === 'mr'
      ? 'font-reading-mr'
      : activeContentLang === 'hi'
        ? 'font-reading-hi'
        : 'font-reading-en';

  const availableVersions: ContentLang[] = [
    publication.originalLanguage,
    ...(publication.translations ? (Object.keys(publication.translations) as ContentLang[]) : []),
  ];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${displayTitle} — ऋह (RUH)`,
          text: displaySubtitle,
          url: window.location.href,
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      await handleCopyLink();
    }
  };

  return (
    <main className="min-h-screen paper-grain text-[#1C1917] pt-16">
      <article className="max-w-3xl mx-auto px-6 sm:px-8 pt-12 pb-20">
        {/* Top breadcrumb links */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10 text-xs text-[#575049]">
          <button
            type="button"
            onClick={() => onOpenDestination(publication.category)}
            className="inline-flex items-center gap-1.5 font-medium hover:text-[#A8553A] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{dict.destinations[publication.category].title}</span>
          </button>

          <button
            type="button"
            onClick={onReturnJourney}
            className="hover:text-[#A8553A] transition-colors"
          >
            {dict.reader.returnToJourney}
          </button>
        </div>

        {/* Unboxed editorial metadata line */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B6156]">
          <span className="font-medium text-[#A8553A]">
            {dict.destinations[publication.category].title}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {dict.reader.originalLanguage}: {LANGUAGE_LABELS[publication.originalLanguage]}
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={publication.date} className="tabular-nums">
            {formatDate(publication.date, lang)}
          </time>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {publication.readingTimeMinutes} {dict.reader.minRead}
          </span>
        </div>

        {/* Headline & subtitle */}
        <h1
          className={`mt-4 text-3xl sm:text-5xl font-medium text-[#1C1917] leading-[1.2] prose-text-balance ${
            isDev ? 'font-devanagari' : 'font-editorial'
          }`}
          lang={activeContentLang}
        >
          {displayTitle}
        </h1>
        <p
          className={`mt-4 text-lg sm:text-xl text-[#4E463F] leading-relaxed ${
            isDev ? 'font-devanagari' : 'font-editorial italic'
          }`}
          lang={activeContentLang}
        >
          {displaySubtitle}
        </p>

        {/* Manual translation switcher (ONLY shown if a real translation exists) */}
        {availableVersions.length > 1 && (
          <div className="mt-6 pt-5 border-t border-[#1C1917]/12 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#575049]">
              {dict.reader.availableTranslation}
            </span>
            <div className="inline-flex items-center gap-1 p-1 rounded bg-[#E6DDD0]">
              {availableVersions.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setActiveContentLang(code)}
                  aria-pressed={activeContentLang === code}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    activeContentLang === code
                      ? 'bg-[#1C1917] text-[#F4EDE1]'
                      : 'text-[#575049] hover:text-[#1C1917]'
                  }`}
                >
                  {LANGUAGE_LABELS[code]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Cover plate */}
        <figure className="mt-10 mb-12">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-sm bg-[#DDD4C6]">
            <SafeImage
              src={publication.coverImage}
              alt={publication.coverAlt}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
          {publication.location && (
            <figcaption className="mt-2.5 text-xs text-[#6B6156] italic font-editorial">
              {publication.location}
            </figcaption>
          )}
        </figure>

        {/* Narrow calm reading column */}
        <div
          className={`max-w-[68ch] mx-auto text-[17px] sm:text-[18.5px] text-[#241F1B] space-y-6 ${readingClass}`}
          lang={activeContentLang}
        >
          {displayParagraphs.map((para, idx) => (
            <p
              key={idx}
              className={idx === 0 && !isDev ? 'drop-cap-en' : ''}
            >
              {para}
            </p>
          ))}

          {publication.pullQuote && !manualTranslation && (
            <blockquote className="my-10 py-6 border-t border-b border-[#1C1917]/15 text-center">
              <p
                className={`text-xl sm:text-2xl text-[#1C1917] leading-relaxed ${
                  isDev ? 'font-devanagari' : 'font-editorial italic'
                }`}
              >
                “{publication.pullQuote}”
              </p>
            </blockquote>
          )}
        </div>

        {/* Creator signature & sharing bar */}
        <div className="max-w-[68ch] mx-auto mt-14 pt-8 border-t border-[#1C1917]/14 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <CreatorSignature tone="dark" size="lg" />
            <div className="text-xs text-[#575049]">
              <p>{dict.reader.writtenBy} ऋऋ</p>
              <p className="mt-0.5 text-[#7A6F63]">ऋह (RUH)</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#1C1917]/20 text-xs font-medium text-[#1C1917] hover:border-[#A8553A] hover:text-[#A8553A] transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
              <span>{copied ? dict.reader.copied : dict.reader.copyLink}</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1C1917] text-[#F4EDE1] text-xs font-medium hover:bg-[#332D28] transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{dict.reader.share}</span>
            </button>
          </div>
        </div>

        {/* Preservation note */}
        <p className="max-w-[68ch] mx-auto mt-6 text-xs text-[#6B6156]">
          {manualTranslation?.translatorNote ?? dict.reader.translationNotice}
        </p>

        {/* Previous / Next Navigation */}
        {(prevPub || nextPub) && (
          <nav
            className="mt-14 pt-8 border-t border-[#1C1917]/12 grid grid-cols-1 sm:grid-cols-2 gap-6"
            aria-label="Article navigation"
          >
            <div>
              {prevPub && (
                <button
                  type="button"
                  onClick={() => onOpenPublication(prevPub.slug)}
                  className="text-left group"
                >
                  <span className="inline-flex items-center gap-1 text-xs text-[#6B6156] group-hover:text-[#A8553A]">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{dict.reader.previous}</span>
                  </span>
                  <p className="mt-1 font-editorial text-lg text-[#1C1917] group-hover:text-[#A8553A] transition-colors">
                    {prevPub.title}
                  </p>
                </button>
              )}
            </div>
            <div className="sm:text-right">
              {nextPub && (
                <button
                  type="button"
                  onClick={() => onOpenPublication(nextPub.slug)}
                  className="sm:ml-auto text-left sm:text-right group"
                >
                  <span className="inline-flex items-center gap-1 text-xs text-[#6B6156] group-hover:text-[#A8553A]">
                    <span>{dict.reader.next}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <p className="mt-1 font-editorial text-lg text-[#1C1917] group-hover:text-[#A8553A] transition-colors">
                    {nextPub.title}
                  </p>
                </button>
              )}
            </div>
          </nav>
        )}

        {/* Related reading */}
        {related.length > 0 && (
          <section className="mt-16 pt-10 border-t border-[#1C1917]/12">
            <h2 className="font-editorial text-xl text-[#1C1917] mb-6">
              {dict.reader.relatedHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onOpenPublication(rel.slug)}
                  className="group text-left flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-sm bg-[#DDD4C6]">
                    <SafeImage
                      src={rel.coverImage}
                      alt={rel.coverAlt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <span className="mt-3 text-xs text-[#6B6156]">
                    {dict.destinations[rel.category].title} · {LANGUAGE_LABELS[rel.originalLanguage]}
                  </span>
                  <h3 className="mt-1 font-editorial text-lg text-[#1C1917] group-hover:text-[#A8553A] transition-colors">
                    {rel.title}
                  </h3>
                </button>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
};
