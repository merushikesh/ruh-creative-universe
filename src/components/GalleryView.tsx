import React, { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { LANGUAGE_LABELS, type Dictionary } from '../data/i18n';
import { ARTWORKS, DESTINATIONS, PHOTOS } from '../data/publications';
import type { ArtworkItem, DestinationId, InterfaceLang } from '../types/content';
import { CreatorSignature } from './BrandMark';
import { ArchivalStudyPlate, SafeImage } from './SafeImage';

interface GalleryViewProps {
  destination: 'art-studio' | 'frame';
  lang: InterfaceLang;
  dict: Dictionary;
  onReturnJourney: () => void;
  onSwitchDestination: (id: DestinationId) => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  destination,
  dict,
  onReturnJourney,
  onSwitchDestination,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const items: ArtworkItem[] =
    destination === 'art-studio'
      ? ARTWORKS.filter((i) => i.status === 'published')
      : PHOTOS.filter((i) => i.status === 'published');

  const meta = DESTINATIONS.find((d) => d.id === destination)!;
  const copy = dict.destinations[destination];
  const isSketches = destination === 'art-studio';

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, items.length]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <main className="min-h-screen bg-[#15171A] text-[#F4EDE1] pt-16">
      {/* Cinematic banner plate for The Art Studio or The Frame */}
      <div className="relative w-full h-64 sm:h-72 overflow-hidden bg-[#101214]">
        <SafeImage
          src={meta.coverImage}
          alt={copy.title}
          loading="eager"
          className="w-full h-full object-cover opacity-60"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,18,20,0.4) 0%, rgba(21,23,26,0.97) 100%)',
          }}
        />
        <div className="absolute inset-0 max-w-7xl mx-auto px-6 sm:px-8 flex flex-col justify-end pb-8">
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

      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 pb-20">
        <p className="text-xs text-[#A8A092] mb-10">
          {isSketches ? dict.gallery.artworkNote : dict.gallery.photoNote}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12">
          {items.map((item, idx) => {
            const isDev = item.originalLanguage !== 'en';
            const aspectClass =
              item.aspect === 'portrait'
                ? 'aspect-[4/5]'
                : item.aspect === 'square'
                  ? 'aspect-[4/3]'
                  : 'aspect-[16/10]';

            return (
              <figure key={item.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative w-full ${aspectClass} overflow-hidden rounded-sm bg-[#101214] text-left focus-visible:outline-offset-4`}
                >
                  {item.image ? (
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : item.studyMotif ? (
                    <ArchivalStudyPlate motif={item.studyMotif} title={item.title} />
                  ) : null}

                  <span className="sr-only">{dict.gallery.viewFull}</span>
                  <span className="absolute bottom-3 right-3 inline-flex items-center justify-center w-8 h-8 rounded bg-[#101214]/80 text-[#F4EDE1] opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </button>

                <figcaption className="mt-4 flex items-start justify-between gap-4 border-b border-[#F4EDE1]/10 pb-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#A9A194]">
                      <span className="text-[#F2B15B] font-medium">
                        {LANGUAGE_LABELS[item.originalLanguage]}
                      </span>
                      {item.location && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.location}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.date.slice(0, 4)}</span>
                    </div>
                    <h2
                      className={`mt-1.5 text-xl font-medium text-[#F4EDE1] ${
                        isDev ? 'font-devanagari' : 'font-editorial'
                      }`}
                    >
                      {item.title}
                    </h2>
                    <p
                      className={`mt-1 text-sm text-[#C4BCB0] leading-relaxed ${
                        isDev ? 'font-devanagari' : ''
                      }`}
                    >
                      {item.caption}
                    </p>
                  </div>
                  <CreatorSignature tone="light" size="sm" />
                </figcaption>
              </figure>
            );
          })}
        </div>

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
      </div>

      {/* Full-screen lightbox viewer */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#0A0C0E]/96 text-[#F4EDE1] flex flex-col justify-between p-5 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
        >
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs tabular-nums text-[#C8C0B2]">
              {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#F4EDE1]/20 text-xs hover:border-[#F2B15B] hover:text-[#F2B15B] transition-colors"
            >
              <span>{dict.gallery.close}</span>
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="my-auto py-6 flex items-center justify-center gap-4 sm:gap-8 min-h-0">
            <button
              type="button"
              onClick={() => setActiveIndex((activeIndex - 1 + items.length) % items.length)}
              aria-label={dict.gallery.previous}
              className="p-2.5 rounded-full border border-[#F4EDE1]/20 text-[#F4EDE1] hover:border-[#F2B15B] hover:text-[#F2B15B] shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="max-w-4xl max-h-[62vh] w-full flex items-center justify-center overflow-hidden rounded-sm">
              {activeItem.image ? (
                <SafeImage
                  src={activeItem.image}
                  alt={activeItem.title}
                  className="max-h-[62vh] w-auto object-contain rounded-sm"
                />
              ) : activeItem.studyMotif ? (
                <div className="w-full max-w-xl aspect-[4/3]">
                  <ArchivalStudyPlate motif={activeItem.studyMotif} title={activeItem.title} />
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
              aria-label={dict.gallery.next}
              className="p-2.5 rounded-full border border-[#F4EDE1]/20 text-[#F4EDE1] hover:border-[#F2B15B] hover:text-[#F2B15B] shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="max-w-3xl mx-auto w-full text-center">
            <h3
              className={`text-xl sm:text-2xl font-medium text-[#F4EDE1] ${
                activeItem.originalLanguage !== 'en' ? 'font-devanagari' : 'font-editorial'
              }`}
            >
              {activeItem.title}
            </h3>
            <p className="mt-1.5 text-sm text-[#C8C0B2] leading-relaxed">
              {activeItem.description}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#9E9689]">
              <span>{activeItem.mediumOrCamera}</span>
              {activeItem.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{activeItem.location}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="font-devanagari italic text-[#F2B15B]">ऋऋ</span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
