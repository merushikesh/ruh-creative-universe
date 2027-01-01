import type { DestinationId } from '../types/content';

export type GameMode = 'endless' | 'time-attack' | 'free-ride';

export type GameScreen =
  | 'garage'
  | 'ignition'
  | 'menu'
  | 'instructions'
  | 'playing'
  | 'paused'
  | 'gameover'
  | 'leaderboard';

export type ZoneId = 'pune-city' | 'deccan-highway' | 'western-ghats' | 'ladakh-pass';

export type VehicleKind = 'car' | 'bus' | 'auto' | 'truck';

export interface TrafficVehicle {
  id: number;
  kind: VehicleKind;
  lane: number; // continuous -1..1 (targets: -0.68, -0.22, 0.22, 0.68)
  targetLane: number;
  laneChangeTimer: number;
  z: number; // distance ahead in world meters (0 = player)
  speed: number; // m/s forward
  color: string;
  accent: string;
  widthFrac: number; // fraction of road half-width
  heightPx: number;
  nearMissed: boolean;
  collided: boolean;
}

export interface RoadObstacle {
  id: number;
  kind: 'barrier' | 'cone';
  lane: number;
  z: number;
  collided: boolean;
}

export interface CollectibleToken {
  id: number;
  lane: number;
  z: number;
  collected: boolean;
}

export interface JunctionSign {
  id: number;
  z: number;
  leftZone: ZoneId;
  rightZone: ZoneId;
  leftLabel: string;
  rightLabel: string;
  passed: boolean;
}

export interface LeaderboardEntry {
  id: string;
  nickname: string;
  mode: GameMode;
  score: number;
  distanceMeters: number;
  checkpoints: number;
  challengesCompleted: number;
  dateIso: string;
}

export interface EventFeedItem {
  id: number;
  label: string;
  points?: number;
  tone: 'amber' | 'good' | 'warn';
}

export interface GameSnapshot {
  mode: GameMode;
  zoneId: ZoneId;
  zoneTitle: string;
  zoneSubtitle: string;
  score: number;
  bestScore: number;
  multiplier: number;
  comboCount: number;
  speedKmh: number;
  distanceMeters: number;
  health: number; // 0..100
  timeRemaining: number; // seconds (Time Challenge only)
  checkpointIndex: number;
  totalCheckpoints: number;
  challengesCompleted: number;
  tokensCollected: number;
  nearMisses: number;
  crashes: number;
  routeCompleted: boolean;
  destinationNearby: DestinationId | null;
  upcomingJunction: { leftLabel: string; rightLabel: string; distance: number } | null;
  eventFeed: EventFeedItem | null;
  isGameOver: boolean;
}
