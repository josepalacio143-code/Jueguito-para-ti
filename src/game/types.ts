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
  | 'christmas'
  | 'gold_crown'
  | 'sky_hero'
  | 'western'
  | 'pirate'
  | 'garden'
  | 'egyptian'
  | 'ninja'
  | 'knight'
  | 'roman'
  | 'wizard'
  | 'chef'
  | 'royal_crown'
  | 'astronaut'
  | 'steampunk'
  | 'supreme_crown';

export type OutfitAccessory =
  | 'none'
  | 'cap'
  | 'explorer_hat'
  | 'sun_hat'
  | 'chicken'
  | 'christmas'
  | 'crown'
  | 'hero_mask'
  | 'western'
  | 'pirate_hat'
  | 'forest_hat'
  | 'egyptian'
  | 'ninja_band'
  | 'knight_helm'
  | 'roman'
  | 'wizard_hat'
  | 'chef'
  | 'astro_helm'
  | 'steampunk';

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
    maleDesc: 'Traje negro con cintas rojo escarlata.',
    femaleDesc: 'Traje negro con cintas moradas y lazo.',
    starsRequired: 20,
    swatch: '#0e1014',
    accent: '#e11d2f',
    accessory: 'ninja_band',
    shirtColor: 0x0e1014,
    pantsColor: 0x0b0c10,
    femaleDressColor: 0x0e1014,
    hasSkirtForFemale: false,
    hasCape: false,
    shoeColor: 0x0b0c10,
  },
  {
    id: 'knight',
    theme: 'Medieval',
    maleName: 'Caballero Real',
    femaleName: 'Valquiria',
    maleDesc: 'Armadura completa, yelmo, escudo y espada.',
    femaleDesc: 'Armadura valquiria alada, escudo y lanza.',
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

  // --- 6 NUEVOS TRAJES TEMÁTICOS ---
  {
    id: 'christmas',
    theme: 'Navidad',
    maleName: 'Papá Noel Real',
    femaleName: 'Princesa Invernal',
    maleDesc: 'Abrigo de terciopelo, gorro con acebo, botas con piel y saco de regalos.',
    femaleDesc: 'Vestido festivo, capa de piel, cuernitos dorados, bufanda y bastón dulce.',
    starsRequired: 0,
    swatch: '#b91c1c',
    accent: '#f8fafc',
    accessory: 'christmas',
    shirtColor: 0x991b1b,
    pantsColor: 0x7f1d1d,
    femaleDressColor: 0xbe123c,
    hasSkirtForFemale: true,
    shoeColor: 0x1c1917,
  },
  {
    id: 'western',
    theme: 'Viejo Oeste',
    maleName: 'Sheriff Dorado',
    femaleName: 'Vaquera Estelar',
    maleDesc: 'Sombrero Stetson, placa de sheriff, paliacate, lazo y espuelas.',
    femaleDesc: 'Sombrero blanco, pañuelo coral, falda bordada, lazo y espuelas.',
    starsRequired: 8,
    swatch: '#a16207',
    accent: '#fde047',
    accessory: 'western',
    shirtColor: 0x92400e,
    pantsColor: 0x334155,
    femaleDressColor: 0xb45309,
    hasSkirtForFemale: true,
    shoeColor: 0x451a03,
  },
  {
    id: 'egyptian',
    theme: 'Egipto',
    maleName: 'Faraón Dorado',
    femaleName: 'Reina del Nilo',
    maleDesc: 'Nemes real con cobra, collar Usekh, faldellín y báculo Ankh.',
    femaleDesc: 'Diadema alada de Isis, collar turquesa, vestido real y cetro de loto.',
    starsRequired: 18,
    swatch: '#eab308',
    accent: '#1d4ed8',
    accessory: 'egyptian',
    shirtColor: 0xfaf6ee,
    pantsColor: 0xf3ead8,
    femaleDressColor: 0xfdfaf3,
    hasSkirtForFemale: true,
    shoeColor: 0xd97706,
  },
  {
    id: 'roman',
    theme: 'Imperio Romano',
    maleName: 'Centurión',
    femaleName: 'Emperatriz',
    maleDesc: 'Yelmo con cresta roja, coraza de bronce, escudo Scutum y espada Gladius.',
    femaleDesc: 'Corona de laurel dorada, toga púrpura, escudo imperial y águila Aquila.',
    starsRequired: 27,
    swatch: '#b91c1c',
    accent: '#eab308',
    accessory: 'roman',
    shirtColor: 0xd99b2e,
    pantsColor: 0x991b1b,
    femaleDressColor: 0xfaf6ef,
    hasSkirtForFemale: true,
    hasCape: true,
    capeColor: 0xb91c1c,
    shoeColor: 0x6b3f1e,
  },
  {
    id: 'chef',
    theme: 'Pastelería',
    maleName: 'Chef Gourmet',
    femaleName: 'Maestra Pastelera',
    maleDesc: 'Gorro toque alto, chaqueta cruzada, delantal, baguette y batidor.',
    femaleDesc: 'Boina pastelera con cereza, lazo rosa, delantal con olanes y batidor.',
    starsRequired: 33,
    swatch: '#f8fafc',
    accent: '#e11d48',
    accessory: 'chef',
    shirtColor: 0xffffff,
    pantsColor: 0x1f2937,
    femaleDressColor: 0xfce7f3,
    hasSkirtForFemale: true,
    shoeColor: 0x1f2937,
  },
  {
    id: 'steampunk',
    theme: 'Steampunk',
    maleName: 'Inventor de Vapor',
    femaleName: 'Mecánica de Vapor',
    maleDesc: 'Chistera con gafas de cobre, chaleco, manómetro y mochila de chimeneas.',
    femaleDesc: 'Bombín victoriano con pluma, gafas, reloj de bolsillo y alas de engranes.',
    starsRequired: 45,
    swatch: '#7c2d12',
    accent: '#f59e0b',
    accessory: 'steampunk',
    shirtColor: 0x6d2822,
    pantsColor: 0x3b2618,
    femaleDressColor: 0x831843,
    hasSkirtForFemale: true,
    shoeColor: 0x3b2314,
  },
];

export const BOSS_LEVEL_INDICES: number[] = [2, 4, 6, 8, 10, 12, 14, 16];

export type EnvironmentThemeId =
  | 'default'
  | 'lava'
  | 'christmas'
  | 'halloween'
  | 'roman'
  | 'egypt';

export interface EnvironmentThemeMeta {
  id: EnvironmentThemeId;
  name: string;
  desc: string;
  swatch: string;
  accent: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fogColor: string;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  sunColor: number;
  sunIntensity: number;
  particleKind: 'none' | 'embers' | 'snow' | 'spooky' | 'sparkles' | 'sand';
}

export const ENVIRONMENT_THEMES: EnvironmentThemeMeta[] = [
  {
    id: 'default',
    name: 'Por defecto',
    desc: 'Cada mundo conserva su estilo original de siempre.',
    swatch: '#5eb84f',
    accent: '#4f8fcb',
    skyTop: '',
    skyMid: '',
    skyHorizon: '',
    fogColor: '',
    fogDensity: 0,
    hemiSky: 0xa3d8ff,
    hemiGround: 0x5c8b54,
    hemiIntensity: 1.0,
    sunColor: 0xfff4da,
    sunIntensity: 2.05,
    particleKind: 'none',
  },
  {
    id: 'lava',
    name: 'Volcán de Lava',
    desc: 'Roca volcánica oscura, grietas de magma y brasas brillantes.',
    swatch: '#dc2626',
    accent: '#fbbf24',
    skyTop: '#240b0e',
    skyMid: '#7c1d12',
    skyHorizon: '#ea580c',
    fogColor: '#5c180f',
    fogDensity: 0.0085,
    hemiSky: 0xff8a5b,
    hemiGround: 0x3b120e,
    hemiIntensity: 0.92,
    sunColor: 0xffb36b,
    sunIntensity: 1.9,
    particleKind: 'embers',
  },
  {
    id: 'christmas',
    name: 'Navidad',
    desc: 'Paisaje nevado, nieve cayendo, pinos escarchados y luces festivas.',
    swatch: '#e0f2fe',
    accent: '#dc2626',
    skyTop: '#163561',
    skyMid: '#3b6ea5',
    skyHorizon: '#dbeafe',
    fogColor: '#cfe3f8',
    fogDensity: 0.007,
    hemiSky: 0xe6f2ff,
    hemiGround: 0x8eaac4,
    hemiIntensity: 1.12,
    sunColor: 0xfff6e5,
    sunIntensity: 1.72,
    particleKind: 'snow',
  },
  {
    id: 'halloween',
    name: 'Halloween',
    desc: 'Cielo morado místico, niebla otoñal y calabazas luminosas.',
    swatch: '#6b21a8',
    accent: '#f97316',
    skyTop: '#180c2e',
    skyMid: '#3b1d5e',
    skyHorizon: '#9a3412',
    fogColor: '#2d1845',
    fogDensity: 0.0095,
    hemiSky: 0xc084fc,
    hemiGround: 0x451a03,
    hemiIntensity: 0.95,
    sunColor: 0xfdba74,
    sunIntensity: 1.55,
    particleKind: 'spooky',
  },
  {
    id: 'roman',
    name: 'Mármol Romano',
    desc: 'Plataformas de mármol blanco veteado, oro y columnas clásicas.',
    swatch: '#f5f0e6',
    accent: '#d99b2e',
    skyTop: '#2b6cb0',
    skyMid: '#63b3ed',
    skyHorizon: '#fff1d6',
    fogColor: '#efe7d8',
    fogDensity: 0.0052,
    hemiSky: 0xcbe8ff,
    hemiGround: 0xc9b491,
    hemiIntensity: 1.08,
    sunColor: 0xfff0cc,
    sunIntensity: 1.95,
    particleKind: 'sparkles',
  },
  {
    id: 'egypt',
    name: 'Pirámide Egipto',
    desc: 'Arena dorada, bloques de arenisca, lapislázuli y pirámides al fondo.',
    swatch: '#eab308',
    accent: '#1d4ed8',
    skyTop: '#b45309',
    skyMid: '#f59e0b',
    skyHorizon: '#fef3c7',
    fogColor: '#f2d399',
    fogDensity: 0.0068,
    hemiSky: 0xffe8a3,
    hemiGround: 0xb78439,
    hemiIntensity: 1.08,
    sunColor: 0xffe2a0,
    sunIntensity: 2.05,
    particleKind: 'sand',
  },
];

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
  environmentTheme: EnvironmentThemeId;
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
  environmentTheme: EnvironmentThemeId;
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
    environmentTheme: 'default',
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
    const validThemes = new Set(ENVIRONMENT_THEMES.map((t) => t.id));
    const environmentTheme: EnvironmentThemeId =
      typeof parsed.environmentTheme === 'string' && validThemes.has(parsed.environmentTheme as EnvironmentThemeId)
        ? (parsed.environmentTheme as EnvironmentThemeId)
        : 'default';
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
      environmentTheme,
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
