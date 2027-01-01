import { ASSETS } from '../data/publications';
import type { DestinationId } from '../types/content';
import type { ZoneId } from './types';

export interface ZoneConfig {
  id: ZoneId;
  title: string;
  subtitle: string;
  signText: string;
  signSubtext: string;
  backdrop: string;
  linkedDestination: DestinationId;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  shoulderColor: string;
  shoulderAlt: string;
  roadMain: string;
  roadAlt: string;
  curbAccent: string;
  weather: 'urban' | 'golden' | 'rain' | 'stars';
  curveAmp: number;
  curveFreq: number;
  scenery: 'city' | 'highway' | 'ghat' | 'mountain';
}

export const WORLD_ZONES: Record<ZoneId, ZoneConfig> = {
  'pune-city': {
    id: 'pune-city',
    title: 'पुणे · City Avenue',
    subtitle: 'Urban streets, streetlights & intersections',
    signText: 'पुणे · 0 km',
    signSubtext: 'Deccan · Western Ghats',
    backdrop: ASSETS.envArtStudio,
    linkedDestination: 'perspective',
    skyTop: '#0e1420',
    skyBottom: '#2d2934',
    fogColor: '#1d1c26',
    shoulderColor: '#1b1d21',
    shoulderAlt: '#21242a',
    roadMain: '#1c1f24',
    roadAlt: '#23272d',
    curbAccent: '#d9a452',
    weather: 'urban',
    curveAmp: 0.32,
    curveFreq: 0.0085,
    scenery: 'city',
  },
  'deccan-highway': {
    id: 'deccan-highway',
    title: 'NH-48 · Deccan Expressway',
    subtitle: 'Wide sunset tarmac & milestones',
    signText: 'पुणे — NH-48',
    signSubtext: 'THE PERSPECTIVE',
    backdrop: ASSETS.deccan,
    linkedDestination: 'perspective',
    skyTop: '#241512',
    skyBottom: '#8f4a28',
    fogColor: '#4c2b1d',
    shoulderColor: '#362118',
    shoulderAlt: '#2c1b14',
    roadMain: '#221f1d',
    roadAlt: '#292522',
    curbAccent: '#f2b15b',
    weather: 'golden',
    curveAmp: 0.52,
    curveFreq: 0.0095,
    scenery: 'highway',
  },
  'western-ghats': {
    id: 'western-ghats',
    title: 'Western Ghats · Sahyadri',
    subtitle: 'Winding monsoon hairpins & mist',
    signText: 'Sahyadri Ghat',
    signSubtext: 'STORYLAND · THE JOURNEY',
    backdrop: ASSETS.sahyadri,
    linkedDestination: 'storyland',
    skyTop: '#0d1917',
    skyBottom: '#213a33',
    fogColor: '#192a25',
    shoulderColor: '#14231d',
    shoulderAlt: '#192c25',
    roadMain: '#181e1d',
    roadAlt: '#1f2625',
    curbAccent: '#c9a66b',
    weather: 'rain',
    curveAmp: 0.88,
    curveFreq: 0.013,
    scenery: 'ghat',
  },
  'ladakh-pass': {
    id: 'ladakh-pass',
    title: 'High Pass · Twilight Ridge',
    subtitle: 'Snow-dusted peaks & open sky',
    signText: 'THE FRAME',
    signSubtext: 'Basecamp Horizon',
    backdrop: ASSETS.ladakh,
    linkedDestination: 'frame',
    skyTop: '#0a0f1c',
    skyBottom: '#253961',
    fogColor: '#17223a',
    shoulderColor: '#181f2e',
    shoulderAlt: '#20293d',
    roadMain: '#191e27',
    roadAlt: '#202631',
    curbAccent: '#8fb2e6',
    weather: 'stars',
    curveAmp: 0.72,
    curveFreq: 0.0115,
    scenery: 'mountain',
  },
};

export const ZONE_ORDER: ZoneId[] = [
  'pune-city',
  'deccan-highway',
  'western-ghats',
  'ladakh-pass',
];

export const LANE_CENTERS = [-0.66, -0.22, 0.22, 0.66] as const;

export const MODE_CONFIG = {
  endless: {
    id: 'endless' as const,
    title: 'Endless Ride',
    subtitle: 'Ride through Pune, NH-48 & Western Ghats. Difficulty rises as you go.',
    accent: '#F2B15B',
    startHealth: 100,
    timeLimit: 0,
    checkpointInterval: 300,
    routeGoal: 0,
  },
  'time-attack': {
    id: 'time-attack' as const,
    title: 'Time Challenge',
    subtitle: 'Beat the clock across 6 checkpoints and complete the 1,800m route.',
    accent: '#E59660',
    startHealth: 100,
    timeLimit: 72,
    checkpointInterval: 300,
    routeGoal: 1800,
  },
  'free-ride': {
    id: 'free-ride' as const,
    title: 'Free Ride',
    subtitle: 'Explore junctions and scenery freely with no timer or crash game-over.',
    accent: '#93B5A6',
    startHealth: 100,
    timeLimit: 0,
    checkpointInterval: 350,
    routeGoal: 0,
  },
} as const;

export const SCORING_RULES = [
  { action: 'Travel 100 metres', points: '+100' },
  { action: 'Collect a bronze token', points: '+50 × combo' },
  { action: 'Pass a checkpoint', points: '+200 × combo' },
  { action: 'Near miss with traffic', points: '+100 × combo' },
  { action: 'Clean sector challenge', points: '+500' },
  { action: 'Complete Time Challenge route', points: '+1,000' },
] as const;
