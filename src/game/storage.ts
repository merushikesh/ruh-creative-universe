import type { GameMode, LeaderboardEntry } from './types';

const LEADERBOARD_KEY = 'ruh_ride_local_leaderboard_v1';
const BEST_SCORES_KEY = 'ruh_ride_best_scores_v1';
const NICKNAME_KEY = 'ruh_ride_last_nickname_v1';

export type BestScoresMap = Record<GameMode, number>;

const DEFAULT_BEST: BestScoresMap = {
  endless: 0,
  'time-attack': 0,
  'free-ride': 0,
};

export function loadBestScores(): BestScoresMap {
  try {
    const raw = localStorage.getItem(BEST_SCORES_KEY);
    if (!raw) return { ...DEFAULT_BEST };
    const parsed = JSON.parse(raw) as Partial<BestScoresMap>;
    return {
      endless: Number.isFinite(parsed.endless) ? Math.max(0, Math.floor(parsed.endless!)) : 0,
      'time-attack': Number.isFinite(parsed['time-attack'])
        ? Math.max(0, Math.floor(parsed['time-attack']!))
        : 0,
      'free-ride': Number.isFinite(parsed['free-ride'])
        ? Math.max(0, Math.floor(parsed['free-ride']!))
        : 0,
    };
  } catch {
    return { ...DEFAULT_BEST };
  }
}

export function saveBestScore(mode: GameMode, score: number): BestScoresMap {
  const current = loadBestScores();
  const safe = Math.max(0, Math.floor(score));
  if (safe > current[mode]) {
    current[mode] = safe;
    try {
      localStorage.setItem(BEST_SCORES_KEY, JSON.stringify(current));
    } catch {
      // Ignore storage unavailability
    }
  }
  return current;
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is LeaderboardEntry =>
          item &&
          typeof item.id === 'string' &&
          typeof item.nickname === 'string' &&
          typeof item.score === 'number' &&
          (item.mode === 'endless' || item.mode === 'time-attack' || item.mode === 'free-ride'),
      )
      .slice(0, 50);
  } catch {
    return [];
  }
}

export function addLeaderboardEntry(
  input: Omit<LeaderboardEntry, 'id' | 'dateIso'>,
): LeaderboardEntry[] {
  const sanitizedNick = input.nickname.trim().slice(0, 20) || 'Rider';
  const entry: LeaderboardEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nickname: sanitizedNick,
    mode: input.mode,
    score: Math.max(0, Math.floor(input.score)),
    distanceMeters: Math.max(0, Math.floor(input.distanceMeters)),
    checkpoints: Math.max(0, Math.floor(input.checkpoints)),
    challengesCompleted: Math.max(0, Math.floor(input.challengesCompleted)),
    dateIso: new Date().toISOString(),
  };

  saveBestScore(entry.mode, entry.score);
  saveLastNickname(sanitizedNick);

  const list = [entry, ...loadLeaderboard()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 50);

  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage unavailability
  }
  return list;
}

export function loadLastNickname(): string {
  try {
    return localStorage.getItem(NICKNAME_KEY) || '';
  } catch {
    return '';
  }
}

export function saveLastNickname(nick: string): void {
  try {
    localStorage.setItem(NICKNAME_KEY, nick.trim().slice(0, 20));
  } catch {
    // Ignore storage unavailability
  }
}
