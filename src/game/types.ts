export type CharacterId = 'gregorio' | 'gisselle';

export type GameMode = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

export interface CharacterMeta {
  id: CharacterId;
  name: string;
  portraitUrl: string;
  accentColor: string;
  secondaryColor: string;
}

export const CHARACTERS: Record<CharacterId, CharacterMeta> = {
  gregorio: {
    id: 'gregorio',
    name: 'Gregorio',
    portraitUrl: `${import.meta.env.BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-27_at_11.05.00_AM_d4867399.jpeg`,
    accentColor: '#4f8fcb',
    secondaryColor: '#25272d',
  },
  gisselle: {
    id: 'gisselle',
    name: 'Gisselle',
    portraitUrl: `${import.meta.env.BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-227_at_11.05.00_AM_c9ecd4a6.jpeg`,
    accentColor: '#d94d58',
    secondaryColor: '#262f59',
  },
};

export type PlatformKind = 'grass' | 'stone' | 'wood' | 'cloud' | 'gold' | 'start' | 'goal';

export interface Vec3Def {
  x: number;
  y: number;
  z: number;
}

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  kind: PlatformKind;
  move?: {
    axis: 'x' | 'y' | 'z';
    range: number;
    speed: number;
    phase?: number;
  };
  crumble?: boolean;
  trees?: Array<{ lx: number; lz: number; scale?: number; kind?: 'round' | 'pine' }>;
  flowers?: boolean;
  fences?: Array<'left' | 'right' | 'back' | 'front'>;
  crates?: Array<{ lx: number; lz: number; stack?: number }>;
  ramps?: boolean;
}

export interface CoinDef {
  x: number;
  y: number;
  z: number;
}

export interface HeartDef {
  x: number;
  y: number;
  z: number;
}

export interface CheckpointDef {
  x: number;
  y: number;
  z: number;
}

export interface SpringDef {
  x: number;
  y: number;
  z: number;
  power?: number;
}

export interface BeetleDef {
  x: number;
  y: number;
  z: number;
  patrolAxis: 'x' | 'z';
  range: number;
  speed: number;
  phase?: number;
}

export interface FrogDef {
  x: number;
  y: number;
  z: number;
  patrolAxis: 'x' | 'z';
  range: number;
  hopPeriod: number;
  hopHeight?: number;
  phase?: number;
}

export interface WolfDef {
  x: number;
  y: number;
  z: number;
  patrolAxis: 'x' | 'z';
  range: number;
  speed: number;
  chargeSpeed?: number;
  phase?: number;
}

export interface ChickenDef {
  x: number;
  y: number;
  z: number;
  wanderRadius: number;
  phase?: number;
}

export type BossKind =
  | 'beetle_king'
  | 'frog_king'
  | 'wolf_king'
  | 'golem_king'
  | 'dragon_king';

export interface BeeDef {
  x: number;
  y: number;
  z: number;
  patrolAxis: 'x' | 'z';
  range: number;
  speed: number;
  hoverHeight?: number;
  phase?: number;
}

export interface CrabDef {
  x: number;
  y: number;
  z: number;
  patrolAxis: 'x' | 'z';
  range: number;
  speed: number;
  phase?: number;
}

export interface GolemDef {
  x: number;
  y: number;
  z: number;
  patrolRadius: number;
  slamPeriod: number;
  phase?: number;
}

export interface BossDef {
  name: string;
  kind?: BossKind;
  stronger?: boolean;
  x: number;
  y: number;
  z: number;
  arenaRadius: number;
  maxHp: number;
}

export interface BarrelTrackDef {
  startX: number;
  startY: number;
  startZ: number;
  endX: number;
  endY: number;
  endZ: number;
  speed: number;
  interval: number;
  phase?: number;
}

export interface PendulumDef {
  x: number;
  y: number;
  z: number;
  length: number;
  axis: 'x' | 'z';
  maxAngle: number;
  speed: number;
  phase?: number;
}

export interface SpikeBlockDef {
  x: number;
  y: number;
  z: number;
  period: number;
  phase?: number;
}

export interface WindmillDef {
  x: number;
  y: number;
  z: number;
  radius: number;
  speed: number;
  blades?: number;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fogColor: string;
  fogDensity: number;
  spawn: Vec3Def;
  goal: Vec3Def;
  platforms: PlatformDef[];
  coins: CoinDef[];
  hearts: HeartDef[];
  checkpoints: CheckpointDef[];
  springs: SpringDef[];
  beetles: BeetleDef[];
  frogs: FrogDef[];
  wolves: WolfDef[];
  chickens: ChickenDef[];
  bees?: BeeDef[];
  crabs?: CrabDef[];
  golems?: GolemDef[];
  boss?: BossDef;
  hideGoalUntilBossDefeated?: boolean;
  barrelTracks: BarrelTrackDef[];
  pendulums: PendulumDef[];
  spikeBlocks: SpikeBlockDef[];
  windmills: WindmillDef[];
  fallThreshold: number;
  starTimes: [number, number]; // [3-star seconds, 2-star seconds]
}

export interface BossHudState {
  name: string;
  kind: BossKind;
  hp: number;
  maxHp: number;
  active: boolean;
  defeated: boolean;
}

export interface HudSnapshot {
  mode: GameMode;
  levelIndex: number;
  levelName: string;
  totalLevels: number;
  activeCharacter: CharacterId;
  coins: number;
  totalCoins: number;
  score: number;
  hearts: number;
  maxHearts: number;
  elapsed: number;
  combo: number;
  muted: boolean;
  progress: number; // 0..1 toward goal
  dashReady: boolean;
  starsEarned: number;
  bestScores: number[];
  bestStars: number[];
  unlockedLevels: number;
  lastBonkToast?: string;
  boss?: BossHudState | null;
}

export const STORAGE_KEY = 'gregorio_gisselle_3d_progress_v1';

export interface SavedProgress {
  bestScores: number[];
  bestStars: number[];
  unlockedLevels: number;
  preferredCharacter: CharacterId;
  muted: boolean;
}

export function loadSavedProgress(levelCount: number): SavedProgress {
  const fallback: SavedProgress = {
    bestScores: Array(levelCount).fill(0),
    bestStars: Array(levelCount).fill(0),
    unlockedLevels: levelCount, // Allow selecting any of the 11 scenic levels right away
    preferredCharacter: 'gregorio',
    muted: false,
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      bestScores: Array.from({ length: levelCount }, (_, i) => {
        const val = Array.isArray(parsed.bestScores) ? parsed.bestScores[i] : 0;
        return Number.isFinite(val) ? (val as number) : 0;
      }),
      bestStars: Array.from({ length: levelCount }, (_, i) => {
        const val = Array.isArray(parsed.bestStars) ? parsed.bestStars[i] : 0;
        return Number.isFinite(val) ? Math.min(3, Math.max(0, val as number)) : 0;
      }),
      unlockedLevels: levelCount,
      preferredCharacter:
        parsed.preferredCharacter === 'gisselle' ? 'gisselle' : 'gregorio',
      muted: Boolean(parsed.muted),
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(data: SavedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}
