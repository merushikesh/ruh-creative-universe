/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { AboutView, BasecampView } from './components/AboutBasecamp';
import { DestinationView } from './components/DestinationView';
import { Footer } from './components/Footer';
import { GalleryView } from './components/GalleryView';
import { LatestEntries } from './components/LatestEntries';
import { ReaderView } from './components/ReaderView';
import { TopNav } from './components/TopNav';
import { I18N } from './data/i18n';
import { getPublicationBySlug } from './data/publications';
import { RuhJourneyGame } from './game/RuhJourneyGame';
import type { AppView, DestinationId, InterfaceLang } from './types/content';

const STORAGE_LANG_KEY = 'ruh_interface_lang';
const STORAGE_STAMPS_KEY = 'ruh_journey_stamps';

function readInitialLang(): InterfaceLang {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'mr' || saved === 'hi' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

function readInitialStamps(): DestinationId[] {
  try {
    const raw = localStorage.getItem(STORAGE_STAMPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const valid: DestinationId[] = ['storyland', 'perspective', 'journey', 'art-studio', 'frame'];
      return parsed.filter((id): id is DestinationId => valid.includes(id));
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

function parseRoute(pathname: string): AppView {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { kind: 'home' };
  if (clean === '/storyland' || clean === '/stories') return { kind: 'destination', destination: 'storyland' };
  if (clean === '/perspective' || clean === '/articles') return { kind: 'destination', destination: 'perspective' };
  if (clean === '/journey' || clean === '/experiences') return { kind: 'destination', destination: 'journey' };
  if (clean === '/art-studio' || clean === '/sketches') return { kind: 'destination', destination: 'art-studio' };
  if (clean === '/frame' || clean === '/photography') return { kind: 'destination', destination: 'frame' };
  if (clean === '/about') return { kind: 'about' };
  if (clean === '/basecamp') return { kind: 'basecamp' };

  const match = clean.match(/^\/(storyland|perspective|journey|stories|articles|experiences)\/([^/]+)$/);
  if (match) {
    const slug = decodeURIComponent(match[2]);
    if (getPublicationBySlug(slug)) {
      return { kind: 'reader', slug };
    }
  }
  return { kind: 'home' };
}

function pathForView(view: AppView): string {
  switch (view.kind) {
    case 'home':
      return '/';
    case 'about':
      return '/about/';
    case 'basecamp':
      return '/basecamp/';
    case 'destination': {
      const map: Record<DestinationId, string> = {
        storyland: '/storyland/',
        perspective: '/perspective/',
        journey: '/journey/',
        'art-studio': '/art-studio/',
        frame: '/frame/',
      };
      return map[view.destination];
    }
    case 'reader': {
      const pub = getPublicationBySlug(view.slug);
      const section = pub?.category ?? 'storyland';
      return `/${section}/${encodeURIComponent(view.slug)}/`;
    }
  }
}

export default function App() {
  const [lang, setLang] = useState<InterfaceLang>(() => readInitialLang());
  const [view, setView] = useState<AppView>(() => parseRoute(window.location.pathname));
  const [collectedStamps, setCollectedStamps] = useState<DestinationId[]>(() => readInitialStamps());

  const dict = I18N[lang];

  const handleChangeLang = useCallback((nextLang: InterfaceLang) => {
    setLang(nextLang);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleCollectStamp = useCallback((id: DestinationId) => {
    setCollectedStamps((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(STORAGE_STAMPS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const navigate = useCallback((nextView: AppView, scrollToTop = true) => {
    setView(nextView);
    const nextPath = pathForView(nextView);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setView(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync HTML lang attribute and document title for SEO & accessibility
  useEffect(() => {
    document.documentElement.lang = lang;
    if (view.kind === 'home') {
      document.title = `ऋह (RUH) — ${dict.tagline}`;
    } else if (view.kind === 'about') {
      document.title = `${dict.about.heading} — ऋह (RUH)`;
    } else if (view.kind === 'basecamp') {
      document.title = `${dict.nav.basecamp} — ऋह (RUH)`;
    } else if (view.kind === 'destination') {
      document.title = `${dict.destinations[view.destination].title} — ऋह (RUH)`;
    } else if (view.kind === 'reader') {
      const pub = getPublicationBySlug(view.slug);
      document.title = pub ? `${pub.title} — ऋह (RUH)` : 'ऋह (RUH)';
    }
  }, [lang, view, dict]);

  const handleExploreDirectly = () => {
    if (view.kind !== 'home') {
      navigate({ kind: 'home' }, false);
      window.setTimeout(() => {
        document.getElementById('latest-entries')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById('latest-entries')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenDestination = (id: DestinationId) => {
    handleCollectStamp(id);
    navigate({ kind: 'destination', destination: id });
  };

  const handleOpenPublication = (slug: string) => {
    navigate({ kind: 'reader', slug });
  };

  const activePub = view.kind === 'reader' ? getPublicationBySlug(view.slug) : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#0E1012] text-[#F4EDE1]">
      <TopNav
        lang={lang}
        dict={dict}
        view={view}
        onChangeLang={handleChangeLang}
        onNavigateHome={() => navigate({ kind: 'home' })}
        onNavigateDestination={handleOpenDestination}
        onNavigateAbout={() => navigate({ kind: 'about' })}
      />

      <div className="flex-1">
        {view.kind === 'home' && (
          <>
            <RuhJourneyGame
              dict={dict}
              collectedStamps={collectedStamps}
              onCollectStamp={handleCollectStamp}
              onExploreDirectly={handleExploreDirectly}
              onOpenDestination={handleOpenDestination}
              onOpenBasecamp={() => navigate({ kind: 'basecamp' })}
            />
            <LatestEntries
              lang={lang}
              dict={dict}
              collectedStamps={collectedStamps}
              onOpenPublication={handleOpenPublication}
              onOpenDestination={handleOpenDestination}
              onOpenAbout={() => navigate({ kind: 'about' })}
              onOpenBasecamp={() => navigate({ kind: 'basecamp' })}
            />
          </>
        )}

        {view.kind === 'destination' &&
          (view.destination === 'art-studio' || view.destination === 'frame' ? (
            <GalleryView
              destination={view.destination}
              lang={lang}
              dict={dict}
              onReturnJourney={() => navigate({ kind: 'home' })}
              onSwitchDestination={handleOpenDestination}
            />
          ) : (
            <DestinationView
              destination={view.destination}
              lang={lang}
              dict={dict}
              onOpenPublication={handleOpenPublication}
              onReturnJourney={() => navigate({ kind: 'home' })}
              onSwitchDestination={handleOpenDestination}
            />
          ))}

        {view.kind === 'reader' && activePub && (
          <ReaderView
            publication={activePub}
            lang={lang}
            dict={dict}
            onOpenDestination={handleOpenDestination}
            onOpenPublication={handleOpenPublication}
            onReturnJourney={() => navigate({ kind: 'home' })}
          />
        )}

        {view.kind === 'about' && (
          <AboutView
            dict={dict}
            onOpenBasecamp={() => navigate({ kind: 'basecamp' })}
            onReturnJourney={() => navigate({ kind: 'home' })}
          />
        )}

        {view.kind === 'basecamp' && (
          <BasecampView
            dict={dict}
            onReturnJourney={() => navigate({ kind: 'home' })}
          />
        )}
      </div>

      <Footer
        lang={lang}
        dict={dict}
        onChangeLang={handleChangeLang}
        onNavigateDestination={handleOpenDestination}
        onNavigateAbout={() => navigate({ kind: 'about' })}
        onNavigateBasecamp={() => navigate({ kind: 'basecamp' })}
      />
    </div>
  );
}
