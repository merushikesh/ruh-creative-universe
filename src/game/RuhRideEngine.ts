import { ASSETS } from '../data/publications';
import { loadMotorcycleCutout } from './bikeSprite';
import { RuhRideAudio } from './soundEffects';
import { loadBestScores, saveBestScore } from './storage';
import type {
  CollectibleToken,
  EventFeedItem,
  GameMode,
  GameSnapshot,
  JunctionSign,
  RoadObstacle,
  TrafficVehicle,
  VehicleKind,
  ZoneId,
} from './types';
import { LANE_CENTERS, MODE_CONFIG, WORLD_ZONES, ZONE_ORDER } from './worldData';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  brake: boolean;
}

const MAX_Z = 240; // draw distance ahead (meters)
const PLAYER_Z = 6; // player anchor depth ahead of camera

export class RuhRideEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onSnapshot: (snap: GameSnapshot) => void;
  private audio = new RuhRideAudio();
  private bikeSprite: HTMLCanvasElement | null = null;
  private backdrops: Partial<Record<ZoneId, HTMLImageElement>> = {};

  private rafId = 0;
  private lastTime = 0;
  private disposed = false;
  private running = false;
  private paused = false;

  // Game state
  private mode: GameMode = 'endless';
  private zoneId: ZoneId = 'pune-city';
  private nextZoneId: ZoneId = 'deccan-highway';
  private zoneBlend = 0;
  private bestScores = loadBestScores();

  private distance = 0;
  private speed = 0; // m/s (0..54 -> ~0..140 km/h display)
  private playerLane = 0.22; // -0.92 .. +0.92
  private leanAngle = 0;
  private braking = false;
  private health = 100;
  private timeRemaining = 0;
  private score = 0;
  private multiplier = 1;
  private comboCount = 0;
  private checkpointIndex = 0;
  private nextCheckpointZ = 300;
  private sectorCrashes = 0;
  private challengesCompleted = 0;
  private tokensCollected = 0;
  private nearMisses = 0;
  private crashes = 0;
  private lastDistanceBucket = 0;
  private isGameOver = false;
  private routeCompleted = false;
  private invulnTimer = 0;
  private hitShake = 0;
  private hitFlash = 0;
  private simTime = 0;
  private lastSnapTime = 0;
  private nextEntityId = 1;
  private spawnTimer = 0;
  private tokenTimer = 0;
  private obstacleTimer = 0;
  private nextJunctionDist = 420;
  private curvePhase = 0;

  private vehicles: TrafficVehicle[] = [];
  private obstacles: RoadObstacle[] = [];
  private tokens: CollectibleToken[] = [];
  private junctions: JunctionSign[] = [];
  private sparks: Spark[] = [];
  private weatherPts: { x: number; y: number; s: number; sp: number; o: number }[] = [];

  private eventFeed: EventFeedItem | null = null;
  private eventTimer = 0;
  private eventSeq = 1;

  public input: InputState = { up: false, down: false, left: false, right: false, brake: false };

  constructor(canvas: HTMLCanvasElement, onSnapshot: (snap: GameSnapshot) => void) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.onSnapshot = onSnapshot;

    // Seed weather particles
    for (let i = 0; i < 120; i += 1) {
      this.weatherPts.push({
        x: Math.random(),
        y: Math.random(),
        s: 0.7 + Math.random() * 1.9,
        sp: 0.2 + Math.random() * 0.7,
        o: 0.25 + Math.random() * 0.55,
      });
    }

    // Load real photorealistic motorcycle sprite cutout & backdrops
    loadMotorcycleCutout(ASSETS.motoRearChase)
      .then((c) => {
        if (!this.disposed) this.bikeSprite = c;
      })
      .catch(() => {
        // Fallback silhouette rendered if sprite fails
      });

    ZONE_ORDER.forEach((zId) => {
      const img = new Image();
      img.src = WORLD_ZONES[zId].backdrop;
      img.onload = () => {
        if (!this.disposed) this.backdrops[zId] = img;
      };
    });

    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    this.rafId = requestAnimationFrame(this.loop);
  }

  private handleResize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  public start(mode: GameMode): void {
    this.mode = mode;
    this.clearInput();
    const cfg = MODE_CONFIG[mode];
    this.bestScores = loadBestScores();
    this.zoneId = 'pune-city';
    this.nextZoneId = 'deccan-highway';
    this.zoneBlend = 0;

    this.distance = 0;
    this.speed = 18; // satisfying rolling launch out of Pune
    this.playerLane = 0.22;
    this.leanAngle = 0;
    this.braking = false;
    this.health = cfg.startHealth;
    this.timeRemaining = cfg.timeLimit;
    this.score = 0;
    this.multiplier = 1;
    this.comboCount = 0;
    this.checkpointIndex = 0;
    this.nextCheckpointZ = cfg.checkpointInterval;
    this.sectorCrashes = 0;
    this.challengesCompleted = 0;
    this.tokensCollected = 0;
    this.nearMisses = 0;
    this.crashes = 0;
    this.lastDistanceBucket = 0;
    this.isGameOver = false;
    this.routeCompleted = false;
    this.invulnTimer = 0;
    this.hitShake = 0;
    this.hitFlash = 0;
    this.spawnTimer = 0.4;
    this.tokenTimer = 0.8;
    this.obstacleTimer = 1.9;
    this.nextJunctionDist = 420;
    this.vehicles = [];
    this.obstacles = [];
    this.tokens = [];
    this.junctions = [];
    this.sparks = [];
    this.eventFeed = null;
    this.eventTimer = 0;

    // Seed initial fair traffic & welcoming token arc right ahead
    this.spawnTokenArc(45, 0.22);
    this.spawnVehicle(105, -0.22);
    this.spawnVehicle(160, 0.66);
    this.spawnObstacle(195, -0.66, 'cone');

    this.running = true;
    this.paused = false;
    this.audio.setPlaying(true);
    this.pushEvent(`${WORLD_ZONES[this.zoneId].title}`, undefined, 'amber');
    this.emitSnapshot();
  }

  public clearInput(): void {
    this.input.up = false;
    this.input.down = false;
    this.input.left = false;
    this.input.right = false;
    this.input.brake = false;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) this.clearInput();
    this.audio.setPlaying(this.running && !this.paused && !this.isGameOver);
  }

  public stop(): void {
    this.running = false;
    this.paused = false;
    this.clearInput();
    this.audio.setPlaying(false);
  }

  public toggleAudio(): boolean {
    const enabled = this.audio.toggle();
    this.audio.setPlaying(this.running && !this.paused && !this.isGameOver);
    return enabled;
  }

  public isAudioEnabled(): boolean {
    return this.audio.isEnabled();
  }

  private pushEvent(label: string, points?: number, tone: 'amber' | 'good' | 'warn' = 'amber'): void {
    this.eventFeed = { id: this.eventSeq++, label, points, tone };
    this.eventTimer = 2.0;
  }

  private addComboAction(basePoints: number, label: string, tone: 'amber' | 'good' = 'good'): void {
    this.comboCount += 1;
    this.multiplier = Math.min(5, 1 + Math.floor(this.comboCount / 3));
    const earned = basePoints * this.multiplier;
    this.score += earned;
    this.pushEvent(label, earned, tone);
  }

  private isLaneSafe(lane: number, zTarget: number, minGap = 42): boolean {
    for (const v of this.vehicles) {
      if (Math.abs(v.z - zTarget) < minGap && Math.abs(v.targetLane - lane) < 0.34) return false;
    }
    for (const o of this.obstacles) {
      if (Math.abs(o.z - zTarget) < minGap * 0.85 && Math.abs(o.lane - lane) < 0.34) return false;
    }
    return true;
  }

  private countBlockedLanesNear(zTarget: number, windowZ = 34): number {
    const blocked = new Set<number>();
    for (const v of this.vehicles) {
      if (Math.abs(v.z - zTarget) < windowZ) {
        blocked.add(Math.round((v.lane + 1) * 1.5));
      }
    }
    for (const o of this.obstacles) {
      if (Math.abs(o.z - zTarget) < windowZ) {
        blocked.add(Math.round((o.lane + 1) * 1.5));
      }
    }
    return blocked.size;
  }

  private spawnVehicle(zOverride?: number, laneOverride?: number): void {
    const z = zOverride ?? MAX_Z - 5;
    if (this.countBlockedLanesNear(z, 40) >= 2) return; // ALWAYS keep >=2 open lanes

    const lane =
      laneOverride ?? LANE_CENTERS[Math.floor(Math.random() * LANE_CENTERS.length)];
    if (!this.isLaneSafe(lane, z, 46)) return;

    const kinds: VehicleKind[] =
      this.zoneId === 'pune-city'
        ? ['auto', 'car', 'car', 'bus']
        : this.zoneId === 'deccan-highway'
          ? ['car', 'car', 'truck', 'bus']
          : ['car', 'auto', 'truck'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];

    const presets: Record<
      VehicleKind,
      { color: string; accent: string; w: number; h: number; sp: number }
    > = {
      car: {
        color: ['#b7bcc4', '#7e3b30', '#2f4558', '#d2c8b6'][Math.floor(Math.random() * 4)],
        accent: '#f2b15b',
        w: 0.19,
        h: 64,
        sp: 14 + Math.random() * 10,
      },
      auto: {
        color: '#1e2220',
        accent: '#e3b23c',
        w: 0.15,
        h: 58,
        sp: 9 + Math.random() * 5,
      },
      bus: {
        color: '#8f3128',
        accent: '#ede4d5',
        w: 0.25,
        h: 112,
        sp: 11 + Math.random() * 6,
      },
      truck: {
        color: '#3c4c47',
        accent: '#d99342',
        w: 0.24,
        h: 102,
        sp: 10 + Math.random() * 5,
      },
    };
    const pr = presets[kind];

    this.vehicles.push({
      id: this.nextEntityId++,
      kind,
      lane,
      targetLane: lane,
      laneChangeTimer: 2.5 + Math.random() * 4.5,
      z,
      speed: pr.sp,
      color: pr.color,
      accent: pr.accent,
      widthFrac: pr.w,
      heightPx: pr.h,
      nearMissed: false,
      collided: false,
    });
  }

  private spawnObstacle(zOverride?: number, laneOverride?: number, kindOverride?: 'barrier' | 'cone'): void {
    const z = zOverride ?? MAX_Z - 12;
    if (this.countBlockedLanesNear(z, 36) >= 2) return;
    const lane = laneOverride ?? LANE_CENTERS[Math.floor(Math.random() * LANE_CENTERS.length)];
    if (!this.isLaneSafe(lane, z, 38)) return;

    const kind = kindOverride ?? (Math.random() < 0.48 ? 'barrier' : 'cone');
    this.obstacles.push({
      id: this.nextEntityId++,
      kind,
      lane,
      z,
      collided: false,
    });
  }

  private spawnTokenArc(startZ = MAX_Z - 15, laneOverride?: number): void {
    const lane = laneOverride ?? LANE_CENTERS[Math.floor(Math.random() * LANE_CENTERS.length)];
    for (let i = 0; i < 3; i += 1) {
      this.tokens.push({
        id: this.nextEntityId++,
        lane,
        z: startZ + i * 16,
        collected: false,
      });
    }
  }

  private spawnJunction(): void {
    const pool = ZONE_ORDER.filter((id) => id !== this.zoneId);
    const leftZone = pool[Math.floor(Math.random() * pool.length)];
    const remaining = pool.filter((id) => id !== leftZone);
    const rightZone = remaining[Math.floor(Math.random() * remaining.length)] ?? this.zoneId;

    this.junctions.push({
      id: this.nextEntityId++,
      z: MAX_Z - 4,
      leftZone,
      rightZone,
      leftLabel: WORLD_ZONES[leftZone].title.split('·')[0].trim(),
      rightLabel: WORLD_ZONES[rightZone].title.split('·')[0].trim(),
      passed: false,
    });
  }

  private emitSparks(x: number, y: number, color = '#f2b15b'): void {
    for (let i = 0; i < 18; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const sp = 80 + Math.random() * 220;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 90,
        life: 0.4 + Math.random() * 0.35,
        color,
      });
    }
  }

  private handleCollision(damage: number, label: string, hitXFrac: number): void {
    if (this.invulnTimer > 0) return;

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.emitSparks(w * 0.5 + hitXFrac * 90, h - Math.max(120, h * 0.2), '#f28b5b');

    this.crashes += 1;
    this.sectorCrashes += 1;
    this.comboCount = 0;
    this.multiplier = 1;
    this.hitShake = 14;
    this.hitFlash = 0.65;
    this.invulnTimer = 1.25;
    this.speed = Math.max(8, this.speed * 0.48);
    this.audio.playCollision();

    if (this.mode === 'free-ride') {
      this.health = Math.max(20, this.health - Math.round(damage * 0.4));
      this.pushEvent('Bump — keep riding', undefined, 'warn');
      return;
    }

    this.health = Math.max(0, this.health - damage);
    this.score = Math.max(0, this.score - 50);
    this.pushEvent(`${label} (-${damage}% HP)`, -50, 'warn');

    if (this.health <= 0) {
      this.triggerGameOver(false);
    }
  }

  private triggerGameOver(routeComplete: boolean): void {
    this.isGameOver = true;
    this.routeCompleted = routeComplete;
    this.running = false;
    this.speed = 0;
    this.audio.setPlaying(false);
    if (routeComplete) {
      this.audio.playCheckpoint();
    } else {
      this.audio.playGameOver();
    }
    this.bestScores = saveBestScore(this.mode, this.score);
    this.emitSnapshot();
  }

  private update(dt: number): void {
    this.simTime += dt;
    if (this.eventTimer > 0) {
      this.eventTimer -= dt;
      if (this.eventTimer <= 0) this.eventFeed = null;
    }
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.hitShake > 0) this.hitShake = Math.max(0, this.hitShake - dt * 32);
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 2.1);

    // Update sparks even briefly after collision
    for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 380 * dt;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    if (!this.running || this.paused || this.isGameOver) return;

    const cfg = MODE_CONFIG[this.mode];
    const difficulty = Math.min(1, this.distance / 2200);

    // Time Challenge clock
    if (this.mode === 'time-attack') {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.pushEvent('Time expired', undefined, 'warn');
        this.triggerGameOver(false);
        return;
      }
    } else if (this.mode === 'free-ride' && this.health < 100) {
      this.health = Math.min(100, this.health + dt * 4);
    }

    // Physics: acceleration, braking, steering
    const maxSpeed = 42 + difficulty * 12;
    const isBraking = this.input.down || this.input.brake;
    this.braking = isBraking;

    if (this.input.up) {
      this.speed = Math.min(maxSpeed, this.speed + 28 * dt);
    } else if (isBraking) {
      this.speed = Math.max(4, this.speed - 44 * dt);
    } else {
      // Gentle arcade cruise floor so forward flow stays engaging
      const targetCruise = this.mode === 'free-ride' ? 14 : 21 + difficulty * 5;
      this.speed += (targetCruise - this.speed) * Math.min(1, dt * 1.15);
    }

    const steerDir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    const steerSpeed = 1.65 + (this.speed / 50) * 0.45;
    this.playerLane = Math.max(-0.98, Math.min(0.98, this.playerLane + steerDir * steerSpeed * dt));

    // Gentle shoulder drag when brushing outer road edge
    if (Math.abs(this.playerLane) > 0.88) {
      this.speed = Math.max(8, this.speed - 14 * dt);
    }

    const targetLean = steerDir * 0.16 * Math.min(1, this.speed / 16 + 0.25);
    this.leanAngle += (targetLean - this.leanAngle) * Math.min(1, dt * 8.5);

    const ds = this.speed * dt;
    this.distance += ds;
    this.audio.setSpeed(this.speed / 50);

    // Zone curve calculation
    const zone = WORLD_ZONES[this.zoneId];
    this.curvePhase =
      Math.sin(this.distance * zone.curveFreq) * zone.curveAmp +
      Math.cos(this.distance * zone.curveFreq * 0.47) * zone.curveAmp * 0.35;

    // Crossfade transition smoothness
    if (this.zoneBlend > 0) {
      this.zoneBlend = Math.max(0, this.zoneBlend - dt * 0.9);
    }

    // Distance points (+100 per 100 metres actually travelled)
    const bucket = Math.floor(this.distance / 100);
    if (bucket > this.lastDistanceBucket) {
      const gained = (bucket - this.lastDistanceBucket) * 100;
      this.lastDistanceBucket = bucket;
      this.score += gained;
    }

    // Checkpoints & Challenges
    if (this.distance >= this.nextCheckpointZ) {
      this.checkpointIndex += 1;
      this.nextCheckpointZ += cfg.checkpointInterval;
      this.audio.playCheckpoint();
      this.addComboAction(200, `Checkpoint ${this.checkpointIndex}`, 'good');

      if (this.sectorCrashes === 0) {
        this.challengesCompleted += 1;
        this.score += 500;
        this.pushEvent('Clean sector challenge!', 500, 'amber');
      }
      this.sectorCrashes = 0;

      if (this.mode === 'time-attack') {
        this.timeRemaining += 16;
        if (this.distance >= cfg.routeGoal) {
          this.score += 1000;
          this.challengesCompleted += 1;
          this.pushEvent('Route complete!', 1000, 'amber');
          this.triggerGameOver(true);
          return;
        }
      }
    }

    // Spawn upcoming junction fork so road feels connected & explorable
    if (this.distance >= this.nextJunctionDist) {
      this.nextJunctionDist += 420;
      this.spawnJunction();
    }

    // Traffic spawning
    this.spawnTimer -= dt;
    const minSpawnGap = this.mode === 'free-ride' ? 2.1 : Math.max(0.75, 1.48 - difficulty * 0.58);
    if (this.spawnTimer <= 0) {
      this.spawnTimer = minSpawnGap + Math.random() * 0.55;
      this.spawnVehicle();
    }

    // Obstacles spawning (fair, never overwhelming in Free Ride)
    this.obstacleTimer -= dt;
    if (this.obstacleTimer <= 0) {
      this.obstacleTimer = (this.mode === 'free-ride' ? 4.2 : 2.9 - difficulty * 0.9) + Math.random() * 1.4;
      this.spawnObstacle();
    }

    // Collectible bronze tokens
    this.tokenTimer -= dt;
    if (this.tokenTimer <= 0) {
      this.tokenTimer = 2.8 + Math.random() * 1.4;
      this.spawnTokenArc();
    }

    // Update Traffic Vehicles & collisions / near misses
    for (let i = this.vehicles.length - 1; i >= 0; i -= 1) {
      const v = this.vehicles[i];
      v.z -= (this.speed - v.speed) * dt;

      // Smart lane-change behavior (with turn indicator ahead of time)
      v.laneChangeTimer -= dt;
      if (v.laneChangeTimer <= 0 && v.z > 48 && v.z < 170) {
        v.laneChangeTimer = 3.5 + Math.random() * 4;
        const currIdx = LANE_CENTERS.reduce(
          (best, c, idx) =>
            Math.abs(c - v.targetLane) < Math.abs(LANE_CENTERS[best] - v.targetLane) ? idx : best,
          0,
        );
        const dir = Math.random() < 0.5 ? -1 : 1;
        const nextIdx = Math.max(0, Math.min(LANE_CENTERS.length - 1, currIdx + dir));
        const candidate = LANE_CENTERS[nextIdx];
        if (this.isLaneSafe(candidate, v.z, 34)) {
          v.targetLane = candidate;
        }
      }
      v.lane += (v.targetLane - v.lane) * Math.min(1, dt * 1.8);

      // Collision check
      const dz = Math.abs(v.z - PLAYER_Z);
      const dx = Math.abs(v.lane - this.playerLane);
      const hitHalfW = v.widthFrac * 0.72 + 0.08;
      if (!v.collided && dz < 4.4 && dx < hitHalfW) {
        v.collided = true;
        const dmg = v.kind === 'bus' || v.kind === 'truck' ? 28 : v.kind === 'car' ? 22 : 16;
        const vehicleLabel = v.kind.charAt(0).toUpperCase() + v.kind.slice(1);
        this.handleCollision(dmg, `${vehicleLabel} collision`, this.playerLane);
      } else if (!v.nearMissed && !v.collided && v.z < PLAYER_Z - 1 && v.z > PLAYER_Z - 9) {
        // Near miss reward! (once per vehicle, prevents farming)
        if (dx >= hitHalfW && dx < hitHalfW + 0.24 && this.speed > 18) {
          v.nearMissed = true;
          this.nearMisses += 1;
          this.audio.playNearMiss();
          this.addComboAction(100, 'Near Miss!', 'good');
        }
      }

      if (v.z < -12 || v.z > MAX_Z + 40) {
        this.vehicles.splice(i, 1);
      }
    }

    // Update Road Obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i -= 1) {
      const o = this.obstacles[i];
      o.z -= ds;
      const dz = Math.abs(o.z - PLAYER_Z);
      const dx = Math.abs(o.lane - this.playerLane);
      const hitW = o.kind === 'barrier' ? 0.19 : 0.12;
      if (!o.collided && dz < 3.6 && dx < hitW) {
        o.collided = true;
        this.handleCollision(o.kind === 'barrier' ? 18 : 10, o.kind === 'barrier' ? 'Barrier hit' : 'Cone clipped', this.playerLane);
      }
      if (o.z < -10) this.obstacles.splice(i, 1);
    }

    // Update Collectible Bronze Tokens
    for (let i = this.tokens.length - 1; i >= 0; i -= 1) {
      const t = this.tokens[i];
      t.z -= ds;
      if (!t.collected && Math.abs(t.z - PLAYER_Z) < 4.8 && Math.abs(t.lane - this.playerLane) < 0.24) {
        t.collected = true;
        this.tokensCollected += 1;
        this.audio.playToken();
        this.addComboAction(50, 'Token', 'amber');
      }
      if (t.z < -8 || t.collected) this.tokens.splice(i, 1);
    }

    // Update Interactive Route Junctions
    for (let i = this.junctions.length - 1; i >= 0; i -= 1) {
      const j = this.junctions[i];
      j.z -= ds;
      if (!j.passed && j.z <= PLAYER_Z) {
        j.passed = true;
        const chosen = this.playerLane < 0 ? j.leftZone : j.rightZone;
        if (chosen !== this.zoneId) {
          this.nextZoneId = this.zoneId;
          this.zoneId = chosen;
          this.zoneBlend = 1.0;
          this.score += 150;
          this.pushEvent(`Entered ${WORLD_ZONES[chosen].title}`, 150, 'amber');
        }
      }
      if (j.z < -12) this.junctions.splice(i, 1);
    }

    // Keep best score updated live
    if (this.score > this.bestScores[this.mode]) {
      this.bestScores[this.mode] = Math.floor(this.score);
    }
  }

  private project(z: number, lane: number, w: number, h: number): { x: number; y: number; scale: number; hw: number } {
    const horizonY = h * 0.46;
    const roadH = h - horizonY;
    const norm = Math.max(0.015, Math.min(1, z / MAX_Z));
    const persp = 1 - norm; // 0 = horizon, 1 = camera
    const p2 = persp * persp;
    const y = horizonY + p2 * roadH;
    const baseHalfW = Math.max(w * 0.48, 360);
    const topHalfW = Math.max(20, w * 0.018);
    const hw = topHalfW + (baseHalfW - topHalfW) * p2;
    const curveShift = this.curvePhase * norm * norm * w * 0.19;
    const steerShift = -this.playerLane * p2 * w * 0.34;
    const cx = w * 0.5 + curveShift + steerShift;
    return { x: cx + lane * hw, y, scale: p2, hw };
  }

  private render(): void {
    const ctx = this.ctx;
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;

    const zone = WORLD_ZONES[this.zoneId];
    const horizonY = h * 0.46;
    const roadH = h - horizonY;

    ctx.save();
    if (this.hitShake > 0.2) {
      ctx.translate(
        (Math.random() - 0.5) * this.hitShake,
        (Math.random() - 0.5) * this.hitShake * 0.65,
      );
    }

    // 1. Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 30);
    sky.addColorStop(0, zone.skyTop);
    sky.addColorStop(1, zone.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 30);

    // 2. Photorealistic horizon backdrop with smooth steering parallax
    const drawBg = (zId: ZoneId, alpha: number) => {
      const img = this.backdrops[zId];
      if (!img) return;
      const asp = img.naturalWidth / Math.max(1, img.naturalHeight);
      const dw = Math.max(w * 1.24, (horizonY + 90) * asp);
      const dh = dw / asp;
      const ox = (w - dw) / 2 - this.playerLane * 55 - this.curvePhase * 42;
      const oy = Math.min(0, horizonY - dh * 0.68);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, ox, oy, dw, dh);
      ctx.restore();
    };
    drawBg(this.zoneId, 0.72);
    if (this.zoneBlend > 0.02) {
      drawBg(this.nextZoneId, this.zoneBlend * 0.65);
    }

    // Horizon mist seam blend
    const mist = ctx.createLinearGradient(0, horizonY - 88, 0, horizonY + 24);
    mist.addColorStop(0, 'rgba(12,14,18,0)');
    mist.addColorStop(1, zone.fogColor);
    ctx.fillStyle = mist;
    ctx.fillRect(0, horizonY - 88, w, 114);

    // 3. Perspective-correct multi-lane asphalt highway
    const segs = 64;
    for (let i = 0; i < segs; i += 1) {
      const z0 = (1 - i / segs) * MAX_Z;
      const z1 = (1 - (i + 1) / segs) * MAX_Z;
      const p0 = this.project(z0, 0, w, h);
      const p1 = this.project(z1, 0, w, h);
      const worldStrip = Math.floor((this.distance + z0) * 0.14) % 2 === 0;

      // Ground shoulders
      ctx.fillStyle = worldStrip ? zone.shoulderColor : zone.shoulderAlt;
      ctx.fillRect(0, p0.y, w, p1.y - p0.y + 1.5);

      // Asphalt surface
      ctx.fillStyle = worldStrip ? zone.roadMain : zone.roadAlt;
      ctx.beginPath();
      ctx.moveTo(p0.x - p0.hw, p0.y);
      ctx.lineTo(p0.x + p0.hw, p0.y);
      ctx.lineTo(p1.x + p1.hw, p1.y + 1.5);
      ctx.lineTo(p1.x - p1.hw, p1.y + 1.5);
      ctx.closePath();
      ctx.fill();

      // Side curbs / guard edges
      const cw0 = Math.max(2, p0.hw * 0.03);
      const cw1 = Math.max(2, p1.hw * 0.03);
      ctx.fillStyle = worldStrip ? zone.curbAccent : 'rgba(244, 237, 225, 0.25)';
      ctx.beginPath();
      ctx.moveTo(p0.x - p0.hw, p0.y);
      ctx.lineTo(p0.x - p0.hw + cw0, p0.y);
      ctx.lineTo(p1.x - p1.hw + cw1, p1.y + 1.5);
      ctx.lineTo(p1.x - p1.hw, p1.y + 1.5);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(p0.x + p0.hw - cw0, p0.y);
      ctx.lineTo(p0.x + p0.hw, p0.y);
      ctx.lineTo(p1.x + p1.hw, p1.y + 1.5);
      ctx.lineTo(p1.x + p1.hw - cw1, p1.y + 1.5);
      ctx.closePath();
      ctx.fill();

      // 4-lane dividers
      if (Math.floor((this.distance + z0) * 0.22) % 2 === 0) {
        [-0.44, 0, 0.44].forEach((div) => {
          const isCenter = div === 0;
          const dw0 = Math.max(1, p0.hw * (isCenter ? 0.016 : 0.01));
          const dw1 = Math.max(1.2, p1.hw * (isCenter ? 0.016 : 0.01));
          ctx.fillStyle = isCenter ? 'rgba(242, 177, 91, 0.68)' : 'rgba(244, 237, 225, 0.26)';
          const d0x = p0.x + div * p0.hw;
          const d1x = p1.x + div * p1.hw;
          ctx.beginPath();
          ctx.moveTo(d0x - dw0, p0.y);
          ctx.lineTo(d0x + dw0, p0.y);
          ctx.lineTo(d1x + dw1, p1.y + 1.5);
          ctx.lineTo(d1x - dw1, p1.y + 1.5);
          ctx.closePath();
          ctx.fill();
        });
      }
    }

    // 4. Roadside Environment Scenery (Pune buildings/streetlights, trees, milestones)
    const spacing = 22;
    const offset = this.distance % spacing;
    for (let k = Math.floor(MAX_Z / spacing); k >= 0; k -= 1) {
      const z = k * spacing - offset;
      if (z < 6 || z > MAX_Z) continue;
      const sc = this.project(z, 0, w, h);
      const s = sc.scale;

      [-1, 1].forEach((side) => {
        const px = sc.x + side * (sc.hw + 20 + s * 86);
        if (zone.scenery === 'city') {
          // Pune urban buildings & warm streetlights
          const bh = 38 + s * 165;
          const bw = 20 + s * 84;
          ctx.fillStyle = '#15171d';
          ctx.fillRect(side < 0 ? px - bw : px, sc.y - bh, bw, bh);
          // Warm lit apartment/cafe windows
          ctx.fillStyle = `rgba(242, 177, 91, ${0.22 + s * 0.28})`;
          if (s > 0.08) {
            ctx.fillRect((side < 0 ? px - bw : px) + bw * 0.2, sc.y - bh * 0.72, bw * 0.22, bh * 0.14);
            ctx.fillRect((side < 0 ? px - bw : px) + bw * 0.56, sc.y - bh * 0.48, bw * 0.22, bh * 0.14);
          }
          // Streetlight pole
          const poleX = sc.x + side * (sc.hw + 8 + s * 28);
          ctx.fillStyle = '#2c2f36';
          ctx.fillRect(poleX - 2, sc.y - (32 + s * 125), 3 + s * 3, 32 + s * 125);
          ctx.fillStyle = `rgba(242, 177, 91, ${0.45 + s * 0.45})`;
          ctx.beginPath();
          ctx.arc(poleX - side * (4 + s * 12), sc.y - (32 + s * 125), 3 + s * 6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Trees / mountain boulders & warm roadside reflectors
          const th = 22 + s * 98;
          const tw = 8 + s * 32;
          ctx.fillStyle = zone.scenery === 'ghat' ? '#13261f' : zone.scenery === 'highway' ? '#2c1e16' : '#182235';
          ctx.beginPath();
          ctx.moveTo(px, sc.y - th);
          ctx.lineTo(px - tw, sc.y);
          ctx.lineTo(px + tw, sc.y);
          ctx.closePath();
          ctx.fill();

          const postX = sc.x + side * (sc.hw + 10 + s * 24);
          ctx.fillStyle = '#2b2824';
          ctx.fillRect(postX - 2, sc.y - (10 + s * 38), 2 + s * 5, 10 + s * 38);
          ctx.fillStyle = `rgba(242, 177, 91, ${0.4 + s * 0.45})`;
          ctx.fillRect(postX - 2, sc.y - (10 + s * 38), 2 + s * 5, 2 + s * 6);
        }
      });
    }

    // 5. Render Upcoming Checkpoint Gantry
    const cpZ = this.nextCheckpointZ - this.distance;
    if (cpZ > 4 && cpZ < MAX_Z - 4) {
      this.drawGantry(cpZ, w, h, `CHECKPOINT ${this.checkpointIndex + 1}`, zone.signText, '#F2B15B');
    }

    // 6. Render Interactive Route Junction Fork Signboards
    for (const j of this.junctions) {
      if (j.z > 4 && j.z < MAX_Z - 4) {
        this.drawJunctionGantry(j, w, h);
      }
    }

    // 7. Sort & draw Tokens, Obstacles, and Traffic back-to-front by Z
    type DrawItem =
      | { type: 'vehicle'; z: number; data: TrafficVehicle }
      | { type: 'obstacle'; z: number; data: RoadObstacle }
      | { type: 'token'; z: number; data: CollectibleToken };

    const drawList: DrawItem[] = [];
    for (const v of this.vehicles) {
      if (v.z > 2 && v.z < MAX_Z) drawList.push({ type: 'vehicle', z: v.z, data: v });
    }
    for (const o of this.obstacles) {
      if (o.z > 2 && o.z < MAX_Z) drawList.push({ type: 'obstacle', z: o.z, data: o });
    }
    for (const t of this.tokens) {
      if (!t.collected && t.z > 2 && t.z < MAX_Z) drawList.push({ type: 'token', z: t.z, data: t });
    }
    drawList.sort((a, b) => b.z - a.z);

    for (const item of drawList) {
      if (item.type === 'token') this.drawToken(item.data, w, h);
      else if (item.type === 'obstacle') this.drawObstacle(item.data, w, h);
      else this.drawVehicle(item.data, w, h);
    }

    // 8. Volumetric headlamp cone illuminating road ahead
    const bikeBottomY = h - Math.max(58, h * 0.095);
    const bikeCenterX = w * 0.5 + this.leanAngle * 48;
    const beamGrad = ctx.createLinearGradient(bikeCenterX, bikeBottomY - 50, bikeCenterX, horizonY + 14);
    beamGrad.addColorStop(0, 'rgba(242, 177, 91, 0.24)');
    beamGrad.addColorStop(0.6, 'rgba(242, 177, 91, 0.07)');
    beamGrad.addColorStop(1, 'rgba(242, 177, 91, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(bikeCenterX - 34, bikeBottomY - 38);
    ctx.lineTo(bikeCenterX - 150 - this.leanAngle * 220, horizonY + 14);
    ctx.lineTo(bikeCenterX + 150 - this.leanAngle * 220, horizonY + 14);
    ctx.lineTo(bikeCenterX + 34, bikeBottomY - 38);
    ctx.closePath();
    ctx.fill();

    // 9. Ground shadow + Photorealistic Custom RUH Motorcycle Sprite
    const shadowW = Math.min(250, w * 0.22);
    const sg = ctx.createRadialGradient(bikeCenterX, bikeBottomY - 4, 8, bikeCenterX, bikeBottomY - 4, shadowW * 0.55);
    sg.addColorStop(0, 'rgba(0,0,0,0.8)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(bikeCenterX, bikeBottomY - 2, shadowW * 0.55, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    const vibY = this.running && !this.paused ? Math.sin(this.simTime * 40) * (this.speed > 6 ? 1.5 : 0.6) : 0;
    const blinkHide = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0;
    if (this.bikeSprite && !blinkHide) {
      const targetH = Math.min(h * 0.36, Math.max(180, w * 0.195));
      const drawW = targetH * (this.bikeSprite.width / Math.max(1, this.bikeSprite.height));
      ctx.save();
      ctx.translate(bikeCenterX, bikeBottomY + vibY);
      ctx.rotate(this.leanAngle);
      ctx.drawImage(this.bikeSprite, -drawW / 2, -targetH, drawW, targetH);

      // Tail lamp / brake glow
      const tailAlpha = this.braking ? 0.85 : 0.28;
      const tailY = -targetH * 0.455;
      const r = this.braking ? 48 : 24;
      const tg = ctx.createRadialGradient(0, tailY, 2, 0, tailY, r);
      tg.addColorStop(0, `rgba(255, 86, 52, ${tailAlpha})`);
      tg.addColorStop(1, 'rgba(255, 86, 52, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(0, tailY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 10. Sparks on collision
    for (const s of this.sparks) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.life * 1.4);
      ctx.fillRect(s.x, s.y, 4, 4);
    }
    ctx.globalAlpha = 1;

    // 11. Weather & Atmosphere Particles
    const weather = zone.weather;
    for (const p of this.weatherPts) {
      if (weather === 'rain') {
        p.y = (p.y + (this.running && !this.paused ? 0.025 + p.sp * 0.02 : 0.008)) % 1;
        p.x = (p.x - 0.003 + 1) % 1;
        ctx.strokeStyle = `rgba(210, 224, 232, ${p.o * 0.34})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x * w, p.y * h);
        ctx.lineTo(p.x * w - 4, p.y * h + 18);
        ctx.stroke();
      } else if (weather === 'stars' && p.y < 0.44) {
        const tw = 0.5 + 0.5 * Math.sin(this.simTime * 2.5 + p.x * 16);
        ctx.fillStyle = `rgba(235, 242, 255, ${p.o * tw})`;
        ctx.fillRect(p.x * w, p.y * h, p.s * 1.2, p.s * 1.2);
      } else {
        p.x = (p.x + 0.0007 * p.sp) % 1;
        ctx.fillStyle =
          weather === 'golden' || weather === 'urban'
            ? `rgba(242, 177, 91, ${p.o * 0.32})`
            : `rgba(220, 232, 230, ${p.o * 0.2})`;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h * 0.65, p.s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 12. Collision flash vignette
    if (this.hitFlash > 0.02) {
      ctx.fillStyle = `rgba(180, 52, 34, ${this.hitFlash * 0.38})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Gentle cinematic vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.36, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(8,10,12,0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Unused var guard
    void roadH;
    ctx.restore();
  }

  private drawGantry(z: number, w: number, h: number, mainText: string, subText: string, accent: string): void {
    const p = this.project(z, 0, w, h);
    const s = p.scale;
    const span = p.hw * 1.1;
    const pillarH = 38 + s * 185;
    const boardH = 16 + s * 44;

    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = Math.min(1, s * 3.5);
    ctx.fillStyle = '#141518';
    ctx.fillRect(p.x - span - 5, p.y - pillarH, 4 + s * 8, pillarH);
    ctx.fillRect(p.x + span - 5, p.y - pillarH, 4 + s * 8, pillarH);

    ctx.fillStyle = 'rgba(18, 20, 24, 0.94)';
    ctx.fillRect(p.x - span - 8, p.y - pillarH - boardH * 0.4, (span + 8) * 2, boardH);
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1, s * 2.5);
    ctx.strokeRect(p.x - span - 8, p.y - pillarH - boardH * 0.4, (span + 8) * 2, boardH);

    if (s > 0.08) {
      ctx.fillStyle = '#F4EDE1';
      ctx.font = `600 ${Math.round(8 + s * 18)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(mainText, p.x, p.y - pillarH);
      ctx.fillStyle = accent;
      ctx.font = `500 ${Math.round(7 + s * 11)}px "Noto Serif Devanagari", "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(subText, p.x, p.y - pillarH + boardH * 0.34);
    }
    ctx.restore();
  }

  private drawJunctionGantry(j: JunctionSign, w: number, h: number): void {
    const p = this.project(j.z, 0, w, h);
    const s = p.scale;
    const span = p.hw * 1.12;
    const pillarH = 38 + s * 195;
    const boardH = 18 + s * 46;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = Math.min(1, s * 3.5);

    ctx.fillStyle = '#141518';
    ctx.fillRect(p.x - span - 5, p.y - pillarH, 4 + s * 8, pillarH);
    ctx.fillRect(p.x + span - 5, p.y - pillarH, 4 + s * 8, pillarH);

    // Split green/indigo junction highway gantry
    ctx.fillStyle = '#17382e';
    ctx.fillRect(p.x - span - 8, p.y - pillarH - boardH * 0.4, span + 8, boardH);
    ctx.fillStyle = '#1c2b45';
    ctx.fillRect(p.x, p.y - pillarH - boardH * 0.4, span + 8, boardH);
    ctx.strokeStyle = '#F2B15B';
    ctx.lineWidth = Math.max(1, s * 2);
    ctx.strokeRect(p.x - span - 8, p.y - pillarH - boardH * 0.4, (span + 8) * 2, boardH);

    if (s > 0.09) {
      ctx.fillStyle = '#F4EDE1';
      ctx.font = `600 ${Math.round(8 + s * 14)}px "Noto Serif Devanagari", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`← ${j.leftLabel}`, p.x - span * 0.5, p.y - pillarH + boardH * 0.1);
      ctx.fillText(`${j.rightLabel} →`, p.x + span * 0.5, p.y - pillarH + boardH * 0.1);
    }
    ctx.restore();
  }

  private drawVehicle(v: TrafficVehicle, w: number, h: number): void {
    const p = this.project(v.z, v.lane, w, h);
    const s = p.scale;
    const vw = v.widthFrac * p.hw * 1.15;
    const vh = Math.max(10, v.heightPx * (0.2 + s * 1.45));
    const ctx = this.ctx;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(p.x - vw * 0.54, p.y - 3, vw * 1.08, 6 + s * 8);

    // Tires
    ctx.fillStyle = '#0e0f11';
    ctx.fillRect(p.x - vw * 0.46, p.y - vh * 0.16, vw * 0.2, vh * 0.18);
    ctx.fillRect(p.x + vw * 0.26, p.y - vh * 0.16, vw * 0.2, vh * 0.18);

    // Chassis body
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.roundRect(p.x - vw / 2, p.y - vh, vw, vh * 0.9, Math.max(2, s * 8));
    ctx.fill();

    // Accent / auto canopy
    if (v.kind === 'auto') {
      ctx.fillStyle = v.accent;
      ctx.fillRect(p.x - vw * 0.42, p.y - vh * 0.96, vw * 0.84, vh * 0.42);
    } else if (v.kind === 'bus' || v.kind === 'truck') {
      ctx.fillStyle = v.accent;
      ctx.fillRect(p.x - vw * 0.46, p.y - vh * 0.62, vw * 0.92, vh * 0.14);
    }

    // Rear glass window
    ctx.fillStyle = 'rgba(18, 24, 34, 0.82)';
    ctx.fillRect(p.x - vw * 0.36, p.y - vh * 0.86, vw * 0.72, vh * 0.26);

    // Glowing red taillights
    const tlW = Math.max(3, vw * 0.2);
    const tlH = Math.max(2, vh * 0.09);
    ctx.fillStyle = '#e84838';
    ctx.fillRect(p.x - vw * 0.42, p.y - vh * 0.32, tlW, tlH);
    ctx.fillRect(p.x + vw * 0.22, p.y - vh * 0.32, tlW, tlH);

    // Blinking amber turn signal when changing lanes
    if (Math.abs(v.targetLane - v.lane) > 0.04 && Math.floor(this.simTime * 7) % 2 === 0) {
      const sigSide = v.targetLane > v.lane ? 1 : -1;
      ctx.fillStyle = '#f2b15b';
      ctx.beginPath();
      ctx.arc(p.x + sigSide * vw * 0.42, p.y - vh * 0.22, Math.max(2.5, s * 6), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawObstacle(o: RoadObstacle, w: number, h: number): void {
    const p = this.project(o.z, o.lane, w, h);
    const s = p.scale;
    const ctx = this.ctx;

    if (o.kind === 'barrier') {
      const bw = Math.max(12, p.hw * 0.26);
      const bh = Math.max(8, 12 + s * 40);
      ctx.fillStyle = '#d9692d';
      ctx.fillRect(p.x - bw / 2, p.y - bh, bw, bh * 0.55);
      ctx.fillStyle = '#f4ede1';
      ctx.fillRect(p.x - bw * 0.32, p.y - bh, bw * 0.18, bh * 0.55);
      ctx.fillRect(p.x + bw * 0.14, p.y - bh, bw * 0.18, bh * 0.55);
      // Legs
      ctx.fillStyle = '#242424';
      ctx.fillRect(p.x - bw * 0.42, p.y - bh * 0.45, Math.max(2, s * 6), bh * 0.45);
      ctx.fillRect(p.x + bw * 0.32, p.y - bh * 0.45, Math.max(2, s * 6), bh * 0.45);
    } else {
      const cw = Math.max(6, 10 + s * 28);
      const ch = Math.max(10, 14 + s * 36);
      ctx.fillStyle = '#e0672b';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - ch);
      ctx.lineTo(p.x - cw / 2, p.y);
      ctx.lineTo(p.x + cw / 2, p.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f4ede1';
      ctx.fillRect(p.x - cw * 0.22, p.y - ch * 0.48, cw * 0.44, Math.max(2, ch * 0.14));
    }
  }

  private drawToken(t: CollectibleToken, w: number, h: number): void {
    const p = this.project(t.z, t.lane, w, h);
    const s = p.scale;
    const bob = Math.sin(this.simTime * 5 + t.id) * (2 + s * 8);
    const r = Math.max(5, 8 + s * 22);
    const cy = p.y - (12 + s * 34) + bob;
    const ctx = this.ctx;

    ctx.save();
    ctx.fillStyle = 'rgba(242, 177, 91, 0.28)';
    ctx.beginPath();
    ctx.arc(p.x, cy, r * 1.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f2b15b';
    ctx.beginPath();
    ctx.arc(p.x, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6e4314';
    ctx.lineWidth = Math.max(1, s * 2);
    ctx.stroke();

    if (s > 0.14) {
      ctx.fillStyle = '#1c140a';
      ctx.font = `700 ${Math.round(r * 0.9)}px "Noto Serif Devanagari", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ऋ', p.x, cy + 1);
    }
    ctx.restore();
  }

  private emitSnapshot(): void {
    const zone = WORLD_ZONES[this.zoneId];
    const nextJunction = this.junctions.find((j) => !j.passed && j.z > 0);
    this.onSnapshot({
      mode: this.mode,
      zoneId: this.zoneId,
      zoneTitle: zone.title,
      zoneSubtitle: zone.subtitle,
      score: Math.floor(this.score),
      bestScore: Math.max(this.bestScores[this.mode], Math.floor(this.score)),
      multiplier: this.multiplier,
      comboCount: this.comboCount,
      speedKmh: Math.round(this.speed * 2.45),
      distanceMeters: Math.floor(this.distance),
      health: Math.round(this.health),
      timeRemaining: Math.ceil(this.timeRemaining),
      checkpointIndex: this.checkpointIndex,
      totalCheckpoints: this.mode === 'time-attack' ? 6 : 0,
      challengesCompleted: this.challengesCompleted,
      tokensCollected: this.tokensCollected,
      nearMisses: this.nearMisses,
      crashes: this.crashes,
      routeCompleted: this.routeCompleted,
      destinationNearby: zone.linkedDestination,
      upcomingJunction:
        nextJunction && nextJunction.z < 180
          ? {
              leftLabel: nextJunction.leftLabel,
              rightLabel: nextJunction.rightLabel,
              distance: Math.max(0, Math.round(nextJunction.z)),
            }
          : null,
      eventFeed: this.eventFeed,
      isGameOver: this.isGameOver,
    });
  }

  private loop = (now: number): void => {
    if (this.disposed) return;
    if (this.lastTime === 0) this.lastTime = now;
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.update(dt);
    this.render();

    if (now - this.lastSnapTime > 100) {
      this.lastSnapTime = now;
      this.emitSnapshot();
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.audio.dispose();
  }
}
