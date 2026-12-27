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

export interface EvilChickenDef {
  x: number;
  y: number;
  z: number;
  patrolAxis: 'x' | 'z';
  range: number;
  speed: number;
  phase?: number;
}

export type BossKind =
  | 'beetle_king'
  | 'frog_king'
  | 'bee_queen'
  | 'crab_king'
  | 'chicken_king'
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

export type PowerUpKind = 'shield' | 'magnet' | 'tripleJump';

export interface PowerUpDef {
  x: number;
  y: number;
  z: number;
  kind: PowerUpKind;
}

export type OutfitId =
  | 'classic'
  | 'sport'
  | 'explorer'
  | 'beach'
  | 'chicken_suit'
  | 'gold_crown'
  | 'sky_hero'
  | 'pirate'
  | 'garden'
  | 'ninja'
  | 'knight'
  | 'wizard'
  | 'royal_crown'
  | 'astronaut'
  | 'supreme_crown';

export type OutfitAccessory =
  | 'none'
  | 'cap'
  | 'explorer_hat'
  | 'sun_hat'
  | 'chicken'
  | 'crown'
  | 'hero_mask'
  | 'pirate_hat'
  | 'forest_hat'
  | 'ninja_band'
  | 'knight_helm'
  | 'wizard_hat'
  | 'astro_helm';

export interface OutfitMeta {
  id: OutfitId;
  theme: string;
  maleName: string;
  femaleName: string;
  maleDesc: string;
  femaleDesc: string;
  starsRequired: number;
  swatch: string;
  accent: string;
  accessory: OutfitAccessory;
  shirtColor?: number;
  pantsColor?: number;
  femaleDressColor?: number;
  shoeColor?: number;
  crownColor?: number;
  crownGemColor?: number;
  hasCape?: boolean;
  capeColor?: number;
  hasHalo?: boolean;
  hasFairyWings?: boolean;
  hasSkirtForFemale?: boolean;
}

export const OUTFITS: OutfitMeta[] = [
  // --- 5 TRAJES POR DEFECTO (0 ★) ---
  {
    id: 'classic',
    theme: 'Clásico',
    maleName: 'Aventurero',
    femaleName: 'Aventurera',
    maleDesc: 'Estilo clásico de Gregorio.',
    femaleDesc: 'Estilo clásico de Gisselle.',
    starsRequired: 0,
    swatch: '#4f8fcb',
    accent: '#25272d',
    accessory: 'none',
  },
  {
    id: 'sport',
    theme: 'Deporte',
    maleName: 'Futbolista',
    femaleName: 'Tenista',
    maleDesc: 'Camiseta azul deportiva y gorra.',
    femaleDesc: 'Conjunto rosa con visera y falda.',
    starsRequired: 0,
    swatch: '#22c55e',
    accent: '#ffffff',
    accessory: 'cap',
    shirtColor: 0x1e8f4e,
    pantsColor: 0xf4f5f7,
    femaleDressColor: 0xec4899,
    hasSkirtForFemale: true,
    shoeColor: 0xf4f5f7,
  },
  {
    id: 'explorer',
    theme: 'Aventura',
    maleName: 'Explorador',
    femaleName: 'Exploradora',
    maleDesc: 'Sombrero safari y chaleco caqui.',
    femaleDesc: 'Sombrero safari con lazo y falda.',
    starsRequired: 0,
    swatch: '#b88b4a',
    accent: '#5c4020',
    accessory: 'explorer_hat',
    shirtColor: 0xa47b43,
    pantsColor: 0x5d4c37,
    femaleDressColor: 0xc2955a,
    hasSkirtForFemale: true,
    shoeColor: 0x4d3420,
  },
  {
    id: 'beach',
    theme: 'Verano',
    maleName: 'Surfista',
    femaleName: 'Veraniega',
    maleDesc: 'Camisa turquesa y banda tropical.',
    femaleDesc: 'Sombrero de sol con flor y vestido.',
    starsRequired: 0,
    swatch: '#06b6d4',
    accent: '#fde047',
    accessory: 'sun_hat',
    shirtColor: 0x14b8a6,
    pantsColor: 0xf59e0b,
    femaleDressColor: 0x38bdf8,
    hasSkirtForFemale: true,
    shoeColor: 0xfcd34d,
  },
  {
    id: 'chicken_suit',
    theme: 'Divertido',
    maleName: 'Gallo Blanco',
    femaleName: 'Gallina Blanca',
    maleDesc: 'Traje completo de gallo blanco con cresta y pico.',
    femaleDesc: 'Traje completo de gallina blanca con moño y cresta.',
    starsRequired: 0,
    swatch: '#ffffff',
    accent: '#ef4444',
    accessory: 'chicken',
    shirtColor: 0xfcfaf4,
    pantsColor: 0xf2ede2,
    femaleDressColor: 0xfcfaf4,
    shoeColor: 0xf59e0b,
  },

  // --- 10 TRAJES DESBLOQUEABLES CON ESTRELLAS ---
  {
    id: 'gold_crown',
    theme: 'Realeza',
    maleName: 'Príncipe Dorado',
    femaleName: 'Princesa Dorada',
    maleDesc: 'Corona dorada y chaqueta azul real.',
    femaleDesc: 'Tiara dorada y vestido de princesa.',
    starsRequired: 3,
    swatch: '#ffd147',
    accent: '#b87e0a',
    accessory: 'crown',
    shirtColor: 0x1e3a8a,
    pantsColor: 0x1e293b,
    femaleDressColor: 0xfbbf24,
    hasSkirtForFemale: true,
    crownColor: 0xffd147,
    crownGemColor: 0x38bdf8,
  },
  {
    id: 'sky_hero',
    theme: 'Héroe',
    maleName: 'Héroe Celeste',
    femaleName: 'Heroína Celeste',
    maleDesc: 'Capa azul heroica y antifaz.',
    femaleDesc: 'Capa celeste, antifaz y falda.',
    starsRequired: 6,
    swatch: '#3b82f6',
    accent: '#fde047',
    accessory: 'hero_mask',
    shirtColor: 0x1d4ed8,
    pantsColor: 0x1e3a5f,
    femaleDressColor: 0x2563eb,
    hasSkirtForFemale: true,
    hasCape: true,
    capeColor: 0xfacc15,
    shoeColor: 0xdc2626,
  },
  {
    id: 'pirate',
    theme: 'Pirata',
    maleName: 'Capitán Pirata',
    femaleName: 'Corsaria',
    maleDesc: 'Sombrero pirata negro y abrigo rojo.',
    femaleDesc: 'Sombrero corsario con lazo y falda.',
    starsRequired: 10,
    swatch: '#1f2937',
    accent: '#dc2626',
    accessory: 'pirate_hat',
    shirtColor: 0x991b1b,
    pantsColor: 0x1f2937,
    femaleDressColor: 0xb91c1c,
    hasSkirtForFemale: true,
    shoeColor: 0x3b2314,
  },
  {
    id: 'garden',
    theme: 'Bosque',
    maleName: 'Guardabosques',
    femaleName: 'Hada del Jardín',
    maleDesc: 'Sombrero verde esmeralda y capa.',
    femaleDesc: 'Corona de flores, alitas y vestido.',
    starsRequired: 15,
    swatch: '#10b981',
    accent: '#f472b6',
    accessory: 'forest_hat',
    shirtColor: 0x166534,
    pantsColor: 0x4b3621,
    femaleDressColor: 0x34d399,
    hasSkirtForFemale: true,
    hasCape: true,
    capeColor: 0x15803d,
    hasFairyWings: true,
  },
  {
    id: 'ninja',
    theme: 'Sigilo',
    maleName: 'Ninja Sombra',
    femaleName: 'Kunoichi',
    maleDesc: 'Cinta carmesí y atuendo oscuro.',
    femaleDesc: 'Lazo ninja carmesí y falda oscura.',
    starsRequired: 20,
    swatch: '#334155',
    accent: '#ef4444',
    accessory: 'ninja_band',
    shirtColor: 0x1e293b,
    pantsColor: 0x0f172a,
    femaleDressColor: 0x334155,
    hasSkirtForFemale: true,
    hasCape: true,
    capeColor: 0xdc2626,
    shoeColor: 0x0f172a,
  },
  {
    id: 'knight',
    theme: 'Medieval',
    maleName: 'Caballero Real',
    femaleName: 'Valquiria',
    maleDesc: 'Yelmo plateado con pluma y capa azul.',
    femaleDesc: 'Tiara plateada alada y armadura.',
    starsRequired: 25,
    swatch: '#94a3b8',
    accent: '#38bdf8',
    accessory: 'knight_helm',
    shirtColor: 0xcbd5e1,
    pantsColor: 0x475569,
    femaleDressColor: 0xe2e8f0,
    hasSkirtForFemale: true,
    hasCape: true,
    capeColor: 0x2563eb,
    shoeColor: 0x64748b,
  },
  {
    id: 'wizard',
    theme: 'Magia',
    maleName: 'Mago Estelar',
    femaleName: 'Hechicera',
    maleDesc: 'Sombrero puntiagudo con estrella.',
    femaleDesc: 'Sombrero mágico y vestido violeta.',
    starsRequired: 30,
    swatch: '#7c3aed',
    accent: '#fde047',
    accessory: 'wizard_hat',
    shirtColor: 0x4c1d95,
    pantsColor: 0x2e1065,
    femaleDressColor: 0x7c3aed,
    hasSkirtForFemale: true,
    hasCape: true,
    capeColor: 0x5b21b6,
  },
  {
    id: 'royal_crown',
    theme: 'Imperial',
    maleName: 'Rey de Rubí',
    femaleName: 'Reina de Rubí',
    maleDesc: 'Corona con rubíes y capa carmesí.',
    femaleDesc: 'Tiara real y vestido de gala rubí.',
    starsRequired: 36,
    swatch: '#e11d48',
    accent: '#ffd147',
    accessory: 'crown',
    shirtColor: 0x881337,
    pantsColor: 0x1e293b,
    femaleDressColor: 0xe11d48,
    hasSkirtForFemale: true,
    hasCape: true,
    capeColor: 0xbe123c,
    crownColor: 0xffc83b,
    crownGemColor: 0xf43f5e,
  },
  {
    id: 'astronaut',
    theme: 'Espacio',
    maleName: 'Astronauta',
    femaleName: 'Cosmonauta',
    maleDesc: 'Casco brillante y traje espacial.',
    femaleDesc: 'Casco espacial rosa y falda galáctica.',
    starsRequired: 42,
    swatch: '#e2e8f0',
    accent: '#38bdf8',
    accessory: 'astro_helm',
    shirtColor: 0xf1f5f9,
    pantsColor: 0xcbd5e1,
    femaleDressColor: 0xf9a8d4,
    hasSkirtForFemale: true,
    shoeColor: 0x475569,
  },
  {
    id: 'supreme_crown',
    theme: 'Celestial',
    maleName: 'Rey Supremo',
    femaleName: 'Reina Suprema',
    maleDesc: 'Corona celestial, halo y capa dorada.',
    femaleDesc: 'Tiara celestial, halo y vestido estelar.',
    starsRequired: 48,
    swatch: '#14b8a6',
    accent: '#fde047',
    accessory: 'crown',
    shirtColor: 0x0f766e,
    pantsColor: 0x134e4a,
    femaleDressColor: 0x2dd4bf,
    hasSkirtForFemale: true,
    hasCape: true,
    capeColor: 0xffb830,
    hasHalo: true,
    crownColor: 0xfff0a8,
    crownGemColor: 0x34f0c5,
  },
];

export const BOSS_LEVEL_INDICES: number[] = [2, 4, 6, 8, 10, 12, 14, 16];

export interface ActivePowerUps {
  shield: boolean;
  magnetTimer: number;
  tripleJumpTimer: number;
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
  powerUps?: PowerUpDef[];
  checkpoints: CheckpointDef[];
  springs: SpringDef[];
  beetles: BeetleDef[];
  frogs: FrogDef[];
  wolves: WolfDef[];
  chickens: ChickenDef[];
  evilChickens?: EvilChickenDef[];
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
  musicMuted: boolean;
  progress: number; // 0..1 toward goal
  dashReady: boolean;
  starsEarned: number;
  bestScores: number[];
  bestStars: number[];
  totalStars: number;
  unlockedLevels: number;
  selectedOutfit: OutfitId;
  selectedOutfitGregorio: OutfitId;
  selectedOutfitGisselle: OutfitId;
  powerUps: ActivePowerUps;
  bossRush: boolean;
  bossRushIndex: number;
  bossRushTotal: number;
  bossRushElapsed: number;
  bossRushNewRecord: boolean;
  bestBossRushTime: number | null;
  bossRushWins: number;
  lastBonkToast?: string;
  boss?: BossHudState | null;
}

export const STORAGE_KEY = 'gregorio_gisselle_3d_progress_v1';

export interface SavedProgress {
  bestScores: number[];
  bestStars: number[];
  unlockedLevels: number;
  preferredCharacter: CharacterId;
  selectedOutfit: OutfitId;
  selectedOutfitGregorio: OutfitId;
  selectedOutfitGisselle: OutfitId;
  bestBossRushTime: number | null;
  bossRushWins: number;
  muted: boolean;
  musicMuted: boolean;
}

export function loadSavedProgress(levelCount: number): SavedProgress {
  const fallback: SavedProgress = {
    bestScores: Array(levelCount).fill(0),
    bestStars: Array(levelCount).fill(0),
    unlockedLevels: levelCount, // Allow selecting any of the 17 scenic levels right away
    preferredCharacter: 'gregorio',
    selectedOutfit: 'classic',
    selectedOutfitGregorio: 'classic',
    selectedOutfitGisselle: 'classic',
    bestBossRushTime: null,
    bossRushWins: 0,
    muted: false,
    musicMuted: false,
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const validOutfits = new Set(OUTFITS.map((o) => o.id));
    const sanitizeOutfit = (val: unknown, dft: OutfitId): OutfitId =>
      typeof val === 'string' && validOutfits.has(val as OutfitId) ? (val as OutfitId) : dft;
    const baseOutfit = sanitizeOutfit(parsed.selectedOutfit, 'classic');
    const selectedOutfitGregorio = sanitizeOutfit(parsed.selectedOutfitGregorio, baseOutfit);
    const selectedOutfitGisselle = sanitizeOutfit(parsed.selectedOutfitGisselle, baseOutfit);
    const bestBossRushTime =
      typeof parsed.bestBossRushTime === 'number' && Number.isFinite(parsed.bestBossRushTime) && parsed.bestBossRushTime > 0
        ? parsed.bestBossRushTime
        : null;
    const bossRushWins =
      typeof parsed.bossRushWins === 'number' && Number.isFinite(parsed.bossRushWins) && parsed.bossRushWins > 0
        ? Math.floor(parsed.bossRushWins)
        : 0;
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
      selectedOutfit: baseOutfit,
      selectedOutfitGregorio,
      selectedOutfitGisselle,
      bestBossRushTime,
      bossRushWins,
      muted: Boolean(parsed.muted),
      musicMuted: Boolean(parsed.musicMuted),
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
