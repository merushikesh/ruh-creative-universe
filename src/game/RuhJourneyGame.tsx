import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { RuhLogo } from '../components/BrandMark';
import type { Dictionary } from '../data/i18n';
import { ASSETS } from '../data/publications';
import type { DestinationId } from '../types/content';
import { RuhRideEngine } from './RuhRideEngine';
import {
  addLeaderboardEntry,
  loadBestScores,
  loadLastNickname,
  loadLeaderboard,
} from './storage';
import type { GameMode, GameScreen, GameSnapshot, LeaderboardEntry } from './types';
import { MODE_CONFIG, SCORING_RULES } from './worldData';

interface RuhJourneyGameProps {
  dict: Dictionary;
  collectedStamps: DestinationId[];
  onCollectStamp: (id: DestinationId) => void;
  onExploreDirectly: () => void;
  onOpenDestination: (id: DestinationId) => void;
  onOpenBasecamp: () => void;
}

const INITIAL_SNAP: GameSnapshot = {
  mode: 'endless',
  zoneId: 'pune-city',
  zoneTitle: 'पुणे · City Avenue',
  zoneSubtitle: 'Urban streets, streetlights & intersections',
  score: 0,
  bestScore: 0,
  multiplier: 1,
  comboCount: 0,
  speedKmh: 0,
  distanceMeters: 0,
  health: 100,
  timeRemaining: 72,
  checkpointIndex: 0,
  totalCheckpoints: 0,
  challengesCompleted: 0,
  tokensCollected: 0,
  nearMisses: 0,
  crashes: 0,
  routeCompleted: false,
  destinationNearby: 'perspective',
  upcomingJunction: null,
  eventFeed: null,
  isGameOver: false,
};

const MODES: GameMode[] = ['endless', 'time-attack', 'free-ride'];

export const RuhJourneyGame: React.FC<RuhJourneyGameProps> = ({
  dict,
  onCollectStamp,
  onExploreDirectly,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<RuhRideEngine | null>(null);

  const [screen, setScreen] = useState<GameScreen>('garage');
  const [selectedMode, setSelectedMode] = useState<GameMode>('endless');
  const [snap, setSnap] = useState<GameSnapshot>(INITIAL_SNAP);
  const [soundOn, setSoundOn] = useState(false);

  // Leaderboard & submission state
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [bestScores, setBestScores] = useState(() => loadBestScores());
  const [lbFilter, setLbFilter] = useState<'all' | GameMode>('all');
  const [lbSort, setLbSort] = useState<'top' | 'recent'>('top');
  const [nickname, setNickname] = useState<string>(() => loadLastNickname());
  const [scoreSaved, setScoreSaved] = useState(false);

  const selectedModeRef = useRef<GameMode>(selectedMode);
  const lastStampRef = useRef<DestinationId | null>(null);
  selectedModeRef.current = selectedMode;

  const showCanvas = screen === 'playing' || screen === 'paused' || screen === 'gameover';

  // Mount & dispose the decoupled canvas game engine
  useEffect(() => {
    if (!showCanvas) {
      engineRef.current?.dispose();
      engineRef.current = null;
      lastStampRef.current = null;
      setSoundOn(false);
      return;
    }
    if (!canvasRef.current || engineRef.current) return;

    const engine = new RuhRideEngine(canvasRef.current, (nextSnap) => {
      setSnap(nextSnap);
      if (nextSnap.destinationNearby && nextSnap.destinationNearby !== lastStampRef.current) {
        lastStampRef.current = nextSnap.destinationNearby;
        onCollectStamp(nextSnap.destinationNearby);
      }
      if (nextSnap.isGameOver) {
        setBestScores(loadBestScores());
        setScreen('gameover');
      }
    });
    engineRef.current = engine;
    engine.start(selectedModeRef.current);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [showCanvas, onCollectStamp]);

  const handleStartIgnition = useCallback(() => {
    setScreen('ignition');
    window.setTimeout(() => {
      setScreen((curr) => (curr === 'ignition' ? 'menu' : curr));
    }, 1850);
  }, []);

  const handleStartMode = useCallback((mode: GameMode) => {
    selectedModeRef.current = mode;
    setSelectedMode(mode);
    setScoreSaved(false);
    lastStampRef.current = null;
    if (engineRef.current) {
      engineRef.current.start(mode);
    }
    setScreen('playing');
  }, []);

  const handleRestart = useCallback(() => {
    setScoreSaved(false);
    setScreen('playing');
    if (engineRef.current) {
      engineRef.current.start(selectedMode);
    }
  }, [selectedMode]);

  const handleTogglePause = useCallback(() => {
    setScreen((curr) => {
      if (curr === 'playing') {
        engineRef.current?.setPaused(true);
        return 'paused';
      }
      if (curr === 'paused') {
        engineRef.current?.setPaused(false);
        return 'playing';
      }
      return curr;
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    const enabled = engineRef.current?.toggleAudio() ?? !soundOn;
    setSoundOn(enabled);
  }, [soundOn]);

  const handleSaveScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (scoreSaved) return;
    const updated = addLeaderboardEntry({
      nickname: nickname.trim() || 'Rider',
      mode: snap.mode,
      score: snap.score,
      distanceMeters: snap.distanceMeters,
      checkpoints: snap.checkpointIndex,
      challengesCompleted: snap.challengesCompleted,
    });
    setLeaderboard(updated);
    setBestScores(loadBestScores());
    setScoreSaved(true);
  };

  // Continuous keyboard controls + prevent accidental scrolling during gameplay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();

      if (k === 'p' || e.key === 'Escape') {
        if (screen === 'playing' || screen === 'paused') {
          e.preventDefault();
          handleTogglePause();
        } else if (screen === 'instructions' || screen === 'leaderboard') {
          setScreen('menu');
        }
        return;
      }

      if (screen !== 'playing' || !engineRef.current) return;

      if (k === 'w' || e.key === 'ArrowUp') {
        e.preventDefault();
        engineRef.current.input.up = true;
      }
      if (k === 's' || e.key === 'ArrowDown') {
        e.preventDefault();
        engineRef.current.input.down = true;
      }
      if (k === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        engineRef.current.input.left = true;
      }
      if (k === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        engineRef.current.input.right = true;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        engineRef.current.input.brake = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (!engineRef.current) return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') engineRef.current.input.up = false;
      if (k === 's' || e.key === 'ArrowDown') engineRef.current.input.down = false;
      if (k === 'a' || e.key === 'ArrowLeft') engineRef.current.input.left = false;
      if (k === 'd' || e.key === 'ArrowRight') engineRef.current.input.right = false;
      if (e.code === 'Space') engineRef.current.input.brake = false;
    };

    const onBlur = () => {
      if (engineRef.current) {
        engineRef.current.clearInput();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [screen, handleTogglePause]);

  const setTouch = (key: 'up' | 'brake' | 'left' | 'right', val: boolean) => {
    if (engineRef.current) {
      engineRef.current.input[key] = val;
    }
  };

  const filteredBoard = useMemo(() => {
    const base = lbFilter === 'all' ? leaderboard : leaderboard.filter((e) => e.mode === lbFilter);
    const sorted = [...base].sort((a, b) =>
      lbSort === 'top'
        ? b.score - a.score
        : new Date(b.dateIso).getTime() - new Date(a.dateIso).getTime(),
    );
    return sorted.slice(0, 12);
  }, [leaderboard, lbFilter, lbSort]);

  const personalBestOverall = Math.max(
    bestScores.endless,
    bestScores['time-attack'],
    bestScores['free-ride'],
  );

  return (
    <section
      className="relative w-full h-[100svh] min-h-[640px] max-h-[1080px] overflow-hidden bg-[#0E1012] select-none"
      aria-label="RUH RIDE — Motorcycle Arcade Game"
    >
      {/* === 1. CINEMATIC GARAGE & IGNITION === */}
      {(screen === 'garage' || screen === 'ignition') && (
        <div className="absolute inset-0 overflow-hidden bg-[#0D0F12]">
          <img
            src={ASSETS.motoGarageHero}
            alt="Custom matte-charcoal and antique bronze cruiser motorcycle inside a rustic dawn Indian courtyard garage"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-[1900ms] ease-out"
            style={{ transform: screen === 'ignition' ? 'scale(1.07)' : 'scale(1.02)' }}
          />
          <img
            src={ASSETS.motoGarageIgnition}
            alt="Custom motorcycle headlamp blazing open through wooden garage doors"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-[1100ms] ease-out"
            style={{
              opacity: screen === 'ignition' ? 1 : 0,
              transform: screen === 'ignition' ? 'scale(1.05)' : 'scale(1.0)',
              transitionProperty: 'opacity, transform',
            }}
          />

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(12,14,16,0.88) 0%, rgba(12,14,16,0.44) 45%, rgba(12,14,16,0.18) 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(12,14,16,0.45) 0%, rgba(12,14,16,0) 24%, rgba(12,14,16,0.72) 100%)',
            }}
          />

          <div className="relative z-10 h-full max-w-7xl mx-auto px-6 sm:px-8 pt-24 pb-12 flex flex-col justify-between">
            <div className="my-auto max-w-xl">
              <RuhLogo size="hero" showLatin tone="light" />
              <h1 className="mt-4 font-editorial text-2xl sm:text-3xl md:text-4xl font-normal text-[#F4EDE1] leading-snug prose-text-balance">
                {dict.tagline}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#DED6C8] leading-relaxed max-w-md">
                {dict.heroIntro}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                {screen === 'garage' ? (
                  <>
                    <button
                      type="button"
                      onClick={handleStartIgnition}
                      className="inline-flex items-center gap-2.5 px-6 py-3 rounded-md bg-[#F2B15B] text-[#14120F] text-sm font-semibold hover:bg-[#f6c077] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{dict.game.startJourney}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={onExploreDirectly}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#F4EDE1]/40 bg-[#101214]/65 text-[#F4EDE1] text-sm font-medium hover:border-[#F2B15B] hover:text-[#F2B15B] transition-colors whitespace-nowrap shrink-0"
                    >
                      {dict.game.exploreDirectly}
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-[#F2B15B]">
                      {dict.game.ignitionStatus}
                    </span>
                    <button
                      type="button"
                      onClick={() => setScreen('menu')}
                      className="px-4 py-2 rounded-md border border-[#F4EDE1]/35 bg-[#101214]/75 text-xs text-[#F4EDE1] hover:border-[#F2B15B]"
                    >
                      {dict.game.skipAnimation}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#CFC7B9]">
              <span>{dict.creatorSignatureLabel}</span>
              <button
                type="button"
                onClick={onExploreDirectly}
                className="inline-flex items-center gap-1.5 hover:text-[#F2B15B] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{dict.game.skipAnimation}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === 2. RUH RIDE START MENU === */}
      {screen === 'menu' && (
        <div className="relative h-full w-full flex items-center justify-center px-5 pt-20 pb-8 bg-[#0E1012]">
          <img
            src={ASSETS.motoSideCinematic}
            alt="RUH custom motorcycle overlooking misty mountain road"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, rgba(14,16,18,0.8) 0%, rgba(14,16,18,0.92) 100%)' }}
          />

          <div className="relative z-10 w-full max-w-3xl">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] text-[#F2B15B]">
                  ऋह · ARCADE RIDE
                </p>
                <h2 className="mt-1 font-editorial text-4xl sm:text-5xl text-[#F4EDE1]">
                  RUH RIDE
                </h2>
                <p className="mt-1.5 text-sm text-[#CFC7B9]">
                  Ride from <span className="font-devanagari text-[#F4EDE1]">पुणे</span> through NH-48 to the Western Ghats & High Pass.
                </p>
              </div>
              <div className="text-left sm:text-right text-xs text-[#C8C0B2]">
                <p className="uppercase tracking-wider text-[#9E9689]">Personal Best</p>
                <p className="text-xl font-semibold text-[#F2B15B] tabular-nums">
                  {personalBestOverall.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Game Mode Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {MODES.map((m) => {
                const cfg = MODE_CONFIG[m];
                const active = selectedMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedMode(m)}
                    className={`p-5 rounded-lg text-left border transition-colors ${
                      active
                        ? 'bg-[#181B20]/95 border-[#F2B15B]'
                        : 'bg-[#13161A]/85 border-[#F4EDE1]/14 hover:border-[#F4EDE1]/35'
                    }`}
                  >
                    <p className="font-editorial text-lg text-[#F4EDE1]">{cfg.title}</p>
                    <p className="mt-1.5 text-xs text-[#B5AD9E] leading-relaxed">
                      {cfg.subtitle}
                    </p>
                    <p className="mt-4 text-[11px] text-[#F2B15B] tabular-nums">
                      Best: {bestScores[m].toLocaleString()}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleStartMode(selectedMode)}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-md bg-[#F2B15B] text-[#14120F] text-sm font-semibold hover:bg-[#f6c077] transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Game</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLeaderboard(loadLeaderboard());
                    setScreen('leaderboard');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-md border border-[#F4EDE1]/25 bg-[#121417]/80 text-sm text-[#F4EDE1] hover:border-[#F2B15B] hover:text-[#F2B15B]"
                >
                  <Trophy className="w-4 h-4" />
                  <span>Leaderboard</span>
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('instructions')}
                  className="px-4 py-3 rounded-md border border-[#F4EDE1]/18 bg-[#121417]/60 text-sm text-[#CFC7B9] hover:text-[#F4EDE1]"
                >
                  Instructions
                </button>
              </div>

              <button
                type="button"
                onClick={onExploreDirectly}
                className="text-xs text-[#B5AD9E] hover:text-[#F2B15B] inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Website</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === 3. INSTRUCTIONS SCREEN === */}
      {screen === 'instructions' && (
        <div className="relative h-full w-full flex items-center justify-center px-5 pt-20 pb-8 bg-[#0E1012]">
          <div className="w-full max-w-2xl rounded-lg bg-[#15181C] border border-[#F4EDE1]/15 p-6 sm:p-8 text-[#F4EDE1]">
            <div className="flex items-center justify-between pb-4 border-b border-[#F4EDE1]/12">
              <h2 className="font-editorial text-2xl">Instructions & Scoring</h2>
              <button
                type="button"
                onClick={() => setScreen('menu')}
                className="p-1.5 text-[#C8C0B2] hover:text-[#F2B15B]"
                aria-label="Close instructions"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="text-xs font-semibold tracking-wider text-[#F2B15B] mb-3">
                  CONTROLS
                </h3>
                <ul className="space-y-2 text-xs text-[#CFC7B9]">
                  <li><strong className="text-[#F4EDE1]">W / ↑</strong> — Accelerate</li>
                  <li><strong className="text-[#F4EDE1]">S / ↓ / Space</strong> — Brake</li>
                  <li><strong className="text-[#F4EDE1]">A / ← and D / →</strong> — Steer & choose junctions</li>
                  <li><strong className="text-[#F4EDE1]">P / Esc</strong> — Pause game</li>
                  <li><strong className="text-[#F4EDE1]">Mobile</strong> — On-screen steering & gas/brake buttons</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-wider text-[#F2B15B] mb-3">
                  SCORING
                </h3>
                <ul className="space-y-2 text-xs text-[#CFC7B9]">
                  {SCORING_RULES.map((r) => (
                    <li key={r.action} className="flex justify-between gap-2">
                      <span>{r.action}</span>
                      <span className="text-[#F2B15B] tabular-nums">{r.points}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-5 text-xs text-[#A9A194]">
              Keep steering clean to stack up to a 5× combo multiplier. Collisions reset your combo and reduce health.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setScreen('menu')}
                className="px-4 py-2 rounded-md border border-[#F4EDE1]/20 text-xs text-[#F4EDE1]"
              >
                Back to Menu
              </button>
              <button
                type="button"
                onClick={() => handleStartMode(selectedMode)}
                className="px-5 py-2 rounded-md bg-[#F2B15B] text-[#14120F] text-xs font-semibold hover:bg-[#f6c077]"
              >
                Start Game
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === 4. LEADERBOARD SCREEN (LOCAL STORAGE, CLEARLY LABELED) === */}
      {screen === 'leaderboard' && (
        <div className="relative h-full w-full flex items-center justify-center px-5 pt-20 pb-8 bg-[#0E1012]">
          <div className="w-full max-w-3xl rounded-lg bg-[#15181C] border border-[#F4EDE1]/15 p-6 sm:p-8 text-[#F4EDE1] max-h-[82vh] flex flex-col">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#F4EDE1]/12">
              <div>
                <h2 className="font-editorial text-2xl">Local Leaderboard</h2>
                <p className="text-xs text-[#A9A194] mt-1">
                  Stored locally in this browser (no global server or account required).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScreen('menu')}
                className="p-1.5 text-[#C8C0B2] hover:text-[#F2B15B]"
                aria-label="Close leaderboard"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filters & sort */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 p-1 rounded bg-[#0E1012] border border-[#F4EDE1]/12 text-xs">
                {(['all', ...MODES] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setLbFilter(m)}
                    className={`px-2.5 py-1 rounded whitespace-nowrap ${
                      lbFilter === m ? 'bg-[#F2B15B] text-[#14120F] font-medium' : 'text-[#CFC7B9]'
                    }`}
                  >
                    {m === 'all' ? 'All Modes' : MODE_CONFIG[m].title}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded bg-[#0E1012] border border-[#F4EDE1]/12 text-xs">
                <button
                  type="button"
                  onClick={() => setLbSort('top')}
                  className={`px-2.5 py-1 rounded ${lbSort === 'top' ? 'bg-[#F4EDE1]/18 text-[#F4EDE1]' : 'text-[#9E9689]'}`}
                >
                  Top Scores
                </button>
                <button
                  type="button"
                  onClick={() => setLbSort('recent')}
                  className={`px-2.5 py-1 rounded ${lbSort === 'recent' ? 'bg-[#F4EDE1]/18 text-[#F4EDE1]' : 'text-[#9E9689]'}`}
                >
                  Recent
                </button>
              </div>
            </div>

            <div className="mt-4 overflow-y-auto flex-1">
              {filteredBoard.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#A9A194]">
                  No local scores recorded yet. Finish a ride to claim Rank 1.
                </p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="text-[#9E9689] border-b border-[#F4EDE1]/12">
                    <tr>
                      <th className="py-2 pr-3">#</th>
                      <th className="py-2 pr-3">Rider</th>
                      <th className="py-2 pr-3">Mode</th>
                      <th className="py-2 pr-3 text-right">Distance</th>
                      <th className="py-2 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4EDE1]/8 tabular-nums">
                    {filteredBoard.map((entry, idx) => (
                      <tr key={entry.id}>
                        <td className="py-2.5 pr-3 text-[#F2B15B] font-medium">{idx + 1}</td>
                        <td className="py-2.5 pr-3 text-[#F4EDE1]">{entry.nickname}</td>
                        <td className="py-2.5 pr-3 text-[#B5AD9E]">{MODE_CONFIG[entry.mode].title}</td>
                        <td className="py-2.5 pr-3 text-right text-[#B5AD9E]">{entry.distanceMeters} m</td>
                        <td className="py-2.5 text-right text-[#F4EDE1] font-semibold">
                          {entry.score.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-[#F4EDE1]/12 flex items-center justify-between text-xs">
              <span className="text-[#B5AD9E] tabular-nums">
                Personal Best: <strong className="text-[#F2B15B]">{personalBestOverall.toLocaleString()}</strong>
              </span>
              <button
                type="button"
                onClick={() => handleStartMode(selectedMode)}
                className="px-4 py-2 rounded-md bg-[#F2B15B] text-[#14120F] font-semibold hover:bg-[#f6c077]"
              >
                Play Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === 5. LIVE GAMEPLAY CANVAS & HUD === */}
      {showCanvas && (
        <div className="relative w-full h-full">
          <canvas
            ref={canvasRef}
            className="block w-full h-full"
            aria-label="RUH RIDE active driving road"
          />

          {/* Top-Left HUD: Zone, Score, Combo, Best */}
          <div className="absolute top-20 left-4 sm:left-6 z-10 pointer-events-none flex flex-col gap-1.5">
            <div className="px-3.5 py-2 rounded-md bg-[#0E1012]/82 border border-[#F4EDE1]/14">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-semibold text-[#F4EDE1] tabular-nums leading-none">
                  {snap.score.toLocaleString()}
                </span>
                {snap.multiplier > 1 && (
                  <span className="text-xs font-semibold text-[#F2B15B] tabular-nums">
                    {snap.multiplier}×
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11px] text-[#B5AD9E] tabular-nums">
                Best {snap.bestScore.toLocaleString()} · {snap.distanceMeters} m · CP {snap.checkpointIndex}
                {snap.totalCheckpoints > 0 ? `/${snap.totalCheckpoints}` : ''}
              </p>
            </div>

            <p className="text-[11px] font-medium text-[#F2B15B] drop-shadow">
              <span className="font-devanagari">{snap.zoneTitle.split('·')[0].trim()}</span>
              {snap.zoneTitle.includes('·') && (
                <span> · {snap.zoneTitle.split('·')[1].trim()}</span>
              )}
            </p>
          </div>

          {/* Top-Right HUD: Speed, Time (if Time Challenge), Health, Utilities */}
          <div className="absolute top-20 right-4 sm:right-6 z-20 flex flex-col items-end gap-2">
            <div className="flex items-center gap-2">
              {snap.mode === 'time-attack' && (
                <div
                  className={`px-3 py-1.5 rounded-md bg-[#0E1012]/84 border text-sm font-semibold tabular-nums ${
                    snap.timeRemaining <= 12
                      ? 'border-[#e84838] text-[#ff877a]'
                      : 'border-[#F2B15B]/45 text-[#F2B15B]'
                  }`}
                >
                  {snap.timeRemaining}s
                </div>
              )}

              <div className="px-3 py-1.5 rounded-md bg-[#0E1012]/84 border border-[#F4EDE1]/14 text-sm font-semibold text-[#F4EDE1] tabular-nums">
                {snap.speedKmh} <span className="text-[10px] font-normal text-[#B5AD9E]">km/h</span>
              </div>

              <button
                type="button"
                onClick={handleToggleSound}
                aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
                className="p-2 rounded-md bg-[#0E1012]/84 border border-[#F4EDE1]/16 text-[#F4EDE1] hover:border-[#F2B15B]"
              >
                {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleTogglePause}
                aria-label={screen === 'paused' ? 'Resume game' : 'Pause game'}
                className="p-2 rounded-md bg-[#0E1012]/84 border border-[#F4EDE1]/16 text-[#F4EDE1] hover:border-[#F2B15B]"
              >
                {screen === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
            </div>

            {/* Clean health bar */}
            <div className="w-36 px-2.5 py-1.5 rounded bg-[#0E1012]/82 border border-[#F4EDE1]/12 flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-[#F4EDE1]/14 overflow-hidden">
                <div
                  className="h-full transition-all duration-150"
                  style={{
                    width: `${snap.health}%`,
                    backgroundColor:
                      snap.health > 50 ? '#F2B15B' : snap.health > 25 ? '#E08B63' : '#e84838',
                  }}
                />
              </div>
              <span className="text-[10px] tabular-nums text-[#E5DDD0]">{snap.health}%</span>
            </div>
          </div>

          {/* Junction directional indicator */}
          {snap.upcomingJunction && screen === 'playing' && (
            <div className="absolute top-36 left-1/2 -translate-x-1/2 z-10 px-4 py-1.5 rounded-md bg-[#0E1012]/88 border border-[#F2B15B]/45 text-xs text-[#F4EDE1] whitespace-nowrap pointer-events-none">
              <span className="font-devanagari">← {snap.upcomingJunction.leftLabel}</span>
              <span className="mx-2 text-[#F2B15B] tabular-nums">({snap.upcomingJunction.distance} m)</span>
              <span className="font-devanagari">{snap.upcomingJunction.rightLabel} →</span>
            </div>
          )}

          {/* Crisp single-line scoring event popup */}
          {snap.eventFeed && screen === 'playing' && (
            <div
              key={snap.eventFeed.id}
              className="absolute bottom-36 sm:bottom-24 left-1/2 -translate-x-1/2 z-10 px-3.5 py-1 rounded bg-[#0E1012]/85 border border-[#F4EDE1]/12 text-xs font-medium pointer-events-none whitespace-nowrap"
            >
              <span
                className={
                  snap.eventFeed.tone === 'warn'
                    ? 'text-[#f28b5b]'
                    : snap.eventFeed.tone === 'good'
                      ? 'text-[#9ee0b8]'
                      : 'text-[#F2B15B]'
                }
              >
                {snap.eventFeed.label}
              </span>
              {typeof snap.eventFeed.points === 'number' && (
                <span className="ml-2 text-[#F4EDE1] tabular-nums">
                  {snap.eventFeed.points > 0 ? `+${snap.eventFeed.points}` : snap.eventFeed.points}
                </span>
              )}
            </div>
          )}

          {/* Mobile touch steering & pedals */}
          {screen === 'playing' && (
            <div className="md:hidden absolute bottom-5 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  onPointerDown={() => setTouch('left', true)}
                  onPointerUp={() => setTouch('left', false)}
                  onPointerLeave={() => setTouch('left', false)}
                  onPointerCancel={() => setTouch('left', false)}
                  aria-label="Steer left"
                  className="w-14 h-14 rounded-full bg-[#0E1012]/82 border border-[#F4EDE1]/25 flex items-center justify-center text-[#F4EDE1] active:border-[#F2B15B]"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onPointerDown={() => setTouch('right', true)}
                  onPointerUp={() => setTouch('right', false)}
                  onPointerLeave={() => setTouch('right', false)}
                  onPointerCancel={() => setTouch('right', false)}
                  aria-label="Steer right"
                  className="w-14 h-14 rounded-full bg-[#0E1012]/82 border border-[#F4EDE1]/25 flex items-center justify-center text-[#F4EDE1] active:border-[#F2B15B]"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  onPointerDown={() => setTouch('brake', true)}
                  onPointerUp={() => setTouch('brake', false)}
                  onPointerLeave={() => setTouch('brake', false)}
                  onPointerCancel={() => setTouch('brake', false)}
                  className="px-4 h-14 rounded-full bg-[#0E1012]/82 border border-[#F4EDE1]/25 text-xs font-medium text-[#F4EDE1] active:border-[#e84838]"
                >
                  Brake
                </button>
                <button
                  type="button"
                  onPointerDown={() => setTouch('up', true)}
                  onPointerUp={() => setTouch('up', false)}
                  onPointerLeave={() => setTouch('up', false)}
                  onPointerCancel={() => setTouch('up', false)}
                  className="px-5 h-14 rounded-full bg-[#F2B15B] text-xs font-semibold text-[#14120F]"
                >
                  Gas
                </button>
              </div>
            </div>
          )}

          {/* Subtle desktop keyboard cue */}
          {screen === 'playing' && (
            <p className="hidden md:block absolute bottom-4 left-1/2 -translate-x-1/2 z-10 text-[11px] text-[#CFC7B9]/80 pointer-events-none">
              W/↑ Accelerate · S/↓/Space Brake · A/D Steer · P/Esc Pause
            </p>
          )}

          {/* === 6. PAUSE OVERLAY === */}
          {screen === 'paused' && (
            <div className="absolute inset-0 z-30 bg-[#0B0D10]/78 flex items-center justify-center p-5">
              <div className="w-full max-w-sm rounded-lg bg-[#15181C] border border-[#F4EDE1]/18 p-7 text-center text-[#F4EDE1]">
                <h2 className="font-editorial text-2xl">Paused</h2>
                <p className="mt-1.5 text-xs text-[#B5AD9E] tabular-nums">
                  {MODE_CONFIG[selectedMode].title} · {snap.score.toLocaleString()} pts
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    className="w-full py-2.5 rounded-md bg-[#F2B15B] text-[#14120F] text-sm font-semibold hover:bg-[#f6c077]"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="w-full py-2.5 rounded-md border border-[#F4EDE1]/20 text-sm text-[#F4EDE1] hover:border-[#F2B15B] inline-flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('menu')}
                    className="w-full py-2.5 rounded-md border border-[#F4EDE1]/12 text-xs text-[#CFC7B9] hover:text-[#F4EDE1]"
                  >
                    Game Menu
                  </button>
                  <button
                    type="button"
                    onClick={onExploreDirectly}
                    className="w-full py-1.5 text-xs text-[#9E9689] hover:text-[#F2B15B]"
                  >
                    Exit to Website
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* === 7. GAME-OVER / ROUTE COMPLETE SCREEN === */}
          {screen === 'gameover' && (
            <div className="absolute inset-0 z-30 bg-[#0B0D10]/85 flex items-center justify-center p-5">
              <div className="w-full max-w-md rounded-lg bg-[#15181C] border border-[#F4EDE1]/18 p-7 text-[#F4EDE1]">
                <p className="text-xs font-medium tracking-wider text-[#F2B15B]">
                  {snap.routeCompleted ? 'ROUTE COMPLETE' : 'RUN ENDED'} · {MODE_CONFIG[snap.mode].title}
                </p>
                <h2 className="mt-1 font-editorial text-3xl">
                  {snap.score.toLocaleString()} <span className="text-sm font-normal text-[#B5AD9E]">pts</span>
                </h2>

                <div className="mt-5 grid grid-cols-2 gap-3 text-xs border-t border-b border-[#F4EDE1]/12 py-4 tabular-nums">
                  <div>
                    <span className="text-[#9E9689]">Distance</span>
                    <p className="text-base font-medium mt-0.5">{snap.distanceMeters} m</p>
                  </div>
                  <div>
                    <span className="text-[#9E9689]">Best ({MODE_CONFIG[snap.mode].title})</span>
                    <p className="text-base font-medium text-[#F2B15B] mt-0.5">
                      {Math.max(bestScores[snap.mode], snap.score).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#9E9689]">Checkpoints</span>
                    <p className="text-base font-medium mt-0.5">{snap.checkpointIndex}</p>
                  </div>
                  <div>
                    <span className="text-[#9E9689]">Challenges</span>
                    <p className="text-base font-medium mt-0.5">{snap.challengesCompleted}</p>
                  </div>
                </div>

                {/* Nickname submission to local leaderboard */}
                {!scoreSaved ? (
                  <form onSubmit={handleSaveScore} className="mt-5 flex gap-2">
                    <input
                      type="text"
                      maxLength={20}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="Nickname for local board"
                      className="flex-1 px-3 py-2 rounded-md bg-[#0E1012] border border-[#F4EDE1]/18 text-xs text-[#F4EDE1] placeholder:text-[#7A7368] focus:border-[#F2B15B] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-md border border-[#F2B15B]/60 text-xs font-medium text-[#F2B15B] hover:bg-[#F2B15B] hover:text-[#14120F]"
                    >
                      Save Score
                    </button>
                  </form>
                ) : (
                  <p className="mt-5 text-xs text-[#9ee0b8]">
                    Score saved to Local Leaderboard (this browser).
                  </p>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="flex-1 py-2.5 rounded-md bg-[#F2B15B] text-[#14120F] text-sm font-semibold hover:bg-[#f6c077]"
                  >
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('menu')}
                    className="flex-1 py-2.5 rounded-md border border-[#F4EDE1]/20 text-sm text-[#F4EDE1] hover:border-[#F2B15B]"
                  >
                    Main Menu
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
