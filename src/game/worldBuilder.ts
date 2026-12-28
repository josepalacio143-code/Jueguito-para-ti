import * as THREE from 'three';
import type {
  BarrelTrackDef,
  BeeDef,
  BeetleDef,
  BossDef,
  BossKind,
  CheckpointDef,
  ChickenDef,
  CoinDef,
  CrabDef,
  EnvironmentThemeId,
  EvilChickenDef,
  FrogDef,
  GolemDef,
  HeartDef,
  LevelDef,
  PendulumDef,
  PlatformDef,
  PowerUpDef,
  SpikeBlockDef,
  SpringDef,
  WindmillDef,
  WolfDef,
} from './types';
import type { ProceduralTextureSet } from './textures';

export interface PlatformRuntime {
  def: PlatformDef;
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  state: 'solid' | 'shaking' | 'fallen';
  stateTimer: number;
  originY: number;
}

export interface CrateBox {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
}

export interface FenceBox {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
}

export interface CoinRuntime {
  def: CoinDef;
  mesh: THREE.Group;
  collected: boolean;
  baseY: number;
  phase: number;
}

export interface HeartRuntime {
  def: HeartDef;
  mesh: THREE.Group;
  collected: boolean;
  baseY: number;
}

export interface PowerUpBoxRuntime {
  def: PowerUpDef;
  mesh: THREE.Group;
  ring: THREE.Mesh;
  opened: boolean;
  baseY: number;
  phase: number;
}

export interface CheckpointRuntime {
  def: CheckpointDef;
  flag: THREE.Mesh;
  flagMat: THREE.MeshStandardMaterial;
  activated: boolean;
}

export interface SpringRuntime {
  def: SpringDef;
  capGroup: THREE.Group;
  squashTimer: number;
}

export interface BeetleRuntime {
  def: BeetleDef;
  group: THREE.Group;
  legs: THREE.Mesh[];
  x: number;
  y: number;
  z: number;
  alive: boolean;
  respawnAnim: number;
  phase: number;
}

export interface FrogRuntime {
  def: FrogDef;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  hindLegs: THREE.Group[];
  x: number;
  y: number;
  z: number;
  alive: boolean;
  phase: number;
}

export interface WolfRuntime {
  def: WolfDef;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  legs: THREE.Group[];
  tailPivot: THREE.Group;
  alertMark: THREE.Mesh;
  eyeMat: THREE.MeshStandardMaterial;
  coatMat: THREE.MeshStandardMaterial;
  x: number;
  y: number;
  z: number;
  dir: 1 | -1;
  hp: number;
  alive: boolean;
  state: 'patrol' | 'alert' | 'charge' | 'cooldown';
  stateTimer: number;
  hurtTimer: number;
  runCycle: number;
}

export interface ChickenRuntime {
  def: ChickenDef;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  x: number;
  y: number;
  z: number;
  hopTimer: number;
  cluckCooldown: number;
  angle: number;
  phase: number;
}

export interface EvilChickenRuntime {
  def: EvilChickenDef;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  eyeMat: THREE.MeshStandardMaterial;
  x: number;
  y: number;
  z: number;
  alive: boolean;
  phase: number;
}

export interface BarrelRuntime {
  track: BarrelTrackDef;
  mesh: THREE.Group;
  progress: number;
  x: number;
  y: number;
  z: number;
}

export interface PendulumRuntime {
  def: PendulumDef;
  pivot: THREE.Group;
  headWorldPos: THREE.Vector3;
  angle: number;
}

export interface SpikeBlockRuntime {
  def: SpikeBlockDef;
  spikeGroup: THREE.Group;
  warningRingMat: THREE.MeshStandardMaterial;
  active: boolean;
  heightOffset: number;
}

export interface WindmillRuntime {
  def: WindmillDef;
  rotor: THREE.Group;
  angle: number;
}

export interface BeeRuntime {
  def: BeeDef;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  x: number;
  y: number;
  z: number;
  alive: boolean;
  phase: number;
}

export interface CrabRuntime {
  def: CrabDef;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftClaw: THREE.Group;
  rightClaw: THREE.Group;
  legs: THREE.Mesh[];
  x: number;
  y: number;
  z: number;
  alive: boolean;
  phase: number;
}

export interface GolemRuntime {
  def: GolemDef;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  crystalCrown: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  stoneMat: THREE.MeshStandardMaterial;
  shockRing: THREE.Mesh;
  shockRingMat: THREE.MeshBasicMaterial;
  x: number;
  y: number;
  z: number;
  hp: number;
  alive: boolean;
  state: 'patrol' | 'windup' | 'slam' | 'dizzy';
  stateTimer: number;
  shockRadius: number;
  shockActive: boolean;
  hurtTimer: number;
  angle: number;
}

export interface BossFireball {
  mesh: THREE.Mesh;
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  life: number;
}

export interface BossRuntime {
  def: BossDef;
  kind: BossKind;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftWing: THREE.Group | null;
  rightWing: THREE.Group | null;
  tailPivot: THREE.Group | null;
  leftArm: THREE.Group | null;
  rightArm: THREE.Group | null;
  legs: THREE.Group[];
  crownMesh: THREE.Mesh;
  bodyMat: THREE.MeshStandardMaterial;
  eyeMat: THREE.MeshStandardMaterial;
  shockRing: THREE.Mesh;
  shockRingMat: THREE.MeshBasicMaterial;
  fireballs: BossFireball[];
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
  active: boolean;
  defeated: boolean;
  state: 'idle' | 'patrol' | 'fire_windup' | 'slam_leap' | 'slam_land' | 'charge_windup' | 'charge_dash' | 'dizzy';
  stateTimer: number;
  nextAttack: 'fire' | 'slam';
  chargeDirX: number;
  chargeDirZ: number;
  hurtTimer: number;
  shockRadius: number;
  shockActive: boolean;
  shockOriginX: number;
  shockOriginZ: number;
  phaseAngle: number;
  wingPhase: number;
  jumpY: number;
  defeatAnim: number;
  hitRadius: number;
  stompHeight: number;
  orbColor: number;
  defeatScore: number;
}

export interface BuiltWorld {
  group: THREE.Group;
  platforms: PlatformRuntime[];
  crates: CrateBox[];
  fences: FenceBox[];
  coins: CoinRuntime[];
  hearts: HeartRuntime[];
  powerUpBoxes: PowerUpBoxRuntime[];
  checkpoints: CheckpointRuntime[];
  springs: SpringRuntime[];
  beetles: BeetleRuntime[];
  frogs: FrogRuntime[];
  wolves: WolfRuntime[];
  chickens: ChickenRuntime[];
  evilChickens: EvilChickenRuntime[];
  bees: BeeRuntime[];
  crabs: CrabRuntime[];
  golems: GolemRuntime[];
  boss: BossRuntime | null;
  barrels: BarrelRuntime[];
  pendulums: PendulumRuntime[];
  spikeBlocks: SpikeBlockRuntime[];
  windmills: WindmillRuntime[];
  goalGroup: THREE.Group;
  goalPennants: THREE.Mesh[];
  goalGlow: THREE.Mesh;
  clouds: THREE.InstancedMesh;
  dispose: () => void;
}

function createHeartGeometry(scale = 0.24): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -scale * 0.9);
  s.bezierCurveTo(scale * 1.15, -scale * 0.1, scale * 1.25, scale * 1.0, 0, scale * 0.45);
  s.bezierCurveTo(-scale * 1.25, scale * 1.0, -scale * 1.15, -scale * 0.1, 0, -scale * 0.9);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: scale * 0.42,
    bevelEnabled: true,
    bevelThickness: scale * 0.14,
    bevelSize: scale * 0.12,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

export function createSkyDome(topHex: string, midHex: string, horizonHex: string): {
  mesh: THREE.Mesh;
  updateColors: (top: string, mid: string, horizon: string) => void;
  dispose: () => void;
} {
  const geo = new THREE.SphereGeometry(260, 28, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(topHex) },
      uMid: { value: new THREE.Color(midHex) },
      uHorizon: { value: new THREE.Color(horizonHex) },
      uSunDir: { value: new THREE.Vector3(0.45, 0.42, -0.78).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, -0.15, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(-0.02, 0.28, h));
        col = mix(col, uTop, smoothstep(0.24, 0.85, h));
        float sunAmt = max(dot(dir, uSunDir), 0.0);
        col += vec3(1.0, 0.94, 0.78) * pow(sunAmt, 36.0) * 0.55;
        col += vec3(1.0, 0.97, 0.88) * smoothstep(0.996, 0.999, sunAmt) * 0.9;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return {
    mesh,
    updateColors: (top: string, mid: string, horizon: string) => {
      mat.uniforms.uTop.value.set(top);
      mat.uniforms.uMid.value.set(mid);
      mat.uniforms.uHorizon.value.set(horizon);
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

export function buildLevelWorld(
  level: LevelDef,
  textures: ProceduralTextureSet,
  theme: EnvironmentThemeId = 'default'
): BuiltWorld {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  // Shared PBR materials (100% untouched original values when theme === 'default')
  const grassMat = trackMat(
    theme === 'lava'
      ? new THREE.MeshStandardMaterial({
          map: textures.lavaTop,
          emissiveMap: textures.lavaEmissive,
          emissive: 0xff5a1f,
          emissiveIntensity: 0.95,
          roughness: 0.82,
          metalness: 0.14,
        })
      : theme === 'christmas'
        ? new THREE.MeshStandardMaterial({
            map: textures.snowTop,
            roughness: 0.62,
            metalness: 0.04,
          })
        : theme === 'halloween'
          ? new THREE.MeshStandardMaterial({
              map: textures.halloweenTop,
              roughness: 0.88,
              metalness: 0.02,
            })
          : theme === 'roman'
            ? new THREE.MeshStandardMaterial({
                map: textures.marbleTop,
                bumpMap: textures.marbleBump,
                bumpScale: 0.045,
                roughness: 0.34,
                metalness: 0.12,
              })
            : theme === 'egypt'
              ? new THREE.MeshStandardMaterial({
                  map: textures.sandTop,
                  bumpMap: textures.sandBump,
                  bumpScale: 0.055,
                  roughness: 0.84,
                  metalness: 0.02,
                })
              : new THREE.MeshStandardMaterial({
                  map: textures.grassTop,
                  bumpMap: textures.grassBump,
                  bumpScale: 0.04,
                  roughness: 0.86,
                  metalness: 0.0,
                })
  );
  const soilMat = trackMat(
    theme === 'lava'
      ? new THREE.MeshStandardMaterial({
          map: textures.lavaSide,
          emissive: 0x3a0f08,
          emissiveIntensity: 0.35,
          roughness: 0.92,
          metalness: 0.1,
        })
      : theme === 'christmas'
        ? new THREE.MeshStandardMaterial({
            map: textures.snowSide,
            roughness: 0.72,
            metalness: 0.06,
          })
        : theme === 'halloween'
          ? new THREE.MeshStandardMaterial({
              map: textures.halloweenSide,
              roughness: 0.92,
              metalness: 0.04,
            })
          : theme === 'roman'
            ? new THREE.MeshStandardMaterial({
                map: textures.marbleSide,
                roughness: 0.42,
                metalness: 0.08,
              })
            : theme === 'egypt'
              ? new THREE.MeshStandardMaterial({
                  map: textures.sandSide,
                  roughness: 0.86,
                  metalness: 0.04,
                })
              : new THREE.MeshStandardMaterial({
                  map: textures.soilSide,
                  roughness: 0.94,
                  metalness: 0.0,
                })
  );
  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map:
        theme === 'roman'
          ? textures.marbleTop
          : theme === 'egypt'
            ? textures.sandTop
            : theme === 'christmas'
              ? textures.snowTop
              : textures.stoneTop,
      bumpMap:
        theme === 'roman'
          ? textures.marbleBump
          : theme === 'egypt'
            ? textures.sandBump
            : textures.stoneBump,
      bumpScale: 0.06,
      color:
        theme === 'lava'
          ? 0x5c3c3c
          : theme === 'halloween'
            ? 0x70568a
            : 0xffffff,
      roughness: theme === 'roman' ? 0.32 : 0.82,
      metalness: theme === 'roman' ? 0.12 : 0.04,
    })
  );
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.woodPlank,
      color:
        theme === 'lava'
          ? 0x6b3528
          : theme === 'christmas'
            ? 0xdcebf7
            : theme === 'halloween'
              ? 0x5b3c6e
              : theme === 'roman'
                ? 0xeadec8
                : theme === 'egypt'
                  ? 0xd4a455
                  : 0xffffff,
      roughness: 0.78,
      metalness: 0.02,
    })
  );
  const cloudTileMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.cloudTile,
      color:
        theme === 'lava'
          ? 0xfca5a5
          : theme === 'christmas'
            ? 0xe0f2fe
            : theme === 'halloween'
              ? 0xd8b4fe
              : theme === 'roman'
                ? 0xfcf8ef
                : theme === 'egypt'
                  ? 0xfef3c7
                  : 0xffffff,
      roughness: 0.42,
      metalness: 0.06,
    })
  );
  const goldTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4c43f,
      roughness: 0.22,
      metalness: 0.9,
    })
  );
  const ironMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b4048,
      roughness: 0.36,
      metalness: 0.82,
    })
  );
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color:
        theme === 'lava'
          ? 0x2c1b18
          : theme === 'halloween'
            ? 0x261830
            : theme === 'roman'
              ? 0x8d6e53
              : theme === 'egypt'
                ? 0xb58344
                : 0x7b5233,
      roughness: 0.95,
      metalness: 0.0,
    })
  );
  const fenceMat = trackMat(
    new THREE.MeshStandardMaterial({
      color:
        theme === 'lava'
          ? 0x4b2a26
          : theme === 'christmas'
            ? 0xe2eef8
            : theme === 'halloween'
              ? 0x4a2c5f
              : theme === 'roman'
                ? 0xf3ece0
                : theme === 'egypt'
                  ? 0xd6a64c
                  : 0xb98249,
      roughness: theme === 'roman' ? 0.38 : 0.84,
      metalness: theme === 'roman' ? 0.08 : 0.0,
    })
  );
  const crateMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.crateWood,
      roughness: 0.82,
      metalness: 0.0,
    })
  );
  const warnMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.warningStripe,
      roughness: 0.55,
      metalness: 0.08,
    })
  );
  const coinFaceMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.coinFace,
      roughness: 0.16,
      metalness: 0.88,
      emissive: 0x6b4504,
      emissiveIntensity: 0.22,
    })
  );
  const coinRimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd24a,
      roughness: 0.14,
      metalness: 0.95,
      emissive: 0x5c3c00,
      emissiveIntensity: 0.18,
    })
  );
  const heartMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xeb4045,
      roughness: 0.2,
      metalness: 0.16,
      emissive: 0x5e0b10,
      emissiveIntensity: 0.26,
    })
  );

  // --- Shared Prop Geometries ---
  const coinDiscGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 20));
  coinDiscGeo.rotateX(Math.PI / 2);
  const coinRimGeo = trackGeo(new THREE.TorusGeometry(0.41, 0.052, 8, 22));
  const heartGeo = trackGeo(createHeartGeometry(0.28));
  const flowerColors = [0xffde59, 0xff7b89, 0xffffff, 0x9bd2ff];
  const flowerGeo = trackGeo(new THREE.DodecahedronGeometry(0.11, 0));
  const stemGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.025, 0.2, 6));
  const stemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b8e3e, roughness: 0.9 }));

  const treeTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 1.3, 10));
  const pineConeGeo = trackGeo(new THREE.ConeGeometry(0.95, 1.6, 10));
  const leafPuffGeo = trackGeo(new THREE.DodecahedronGeometry(0.75, 1));
  const leafMat1 = trackMat(
    new THREE.MeshStandardMaterial({
      color:
        theme === 'lava'
          ? 0x5c2219
          : theme === 'christmas'
            ? 0x1e6b45
            : theme === 'halloween'
              ? 0xea580c
              : theme === 'roman'
                ? 0x62804d
                : theme === 'egypt'
                  ? 0x2e8b57
                  : 0x4ca64e,
      roughness: 0.85,
    })
  );
  const leafMat2 = trackMat(
    new THREE.MeshStandardMaterial({
      color:
        theme === 'lava'
          ? 0xd9480f
          : theme === 'christmas'
            ? 0xf1f7fd
            : theme === 'halloween'
              ? 0x7e22ce
              : theme === 'roman'
                ? 0x7da15b
                : theme === 'egypt'
                  ? 0x4caf50
                  : 0x62bb53,
      roughness: theme === 'christmas' ? 0.65 : 0.82,
    })
  );
  const pineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color:
        theme === 'lava'
          ? 0x3a1c1a
          : theme === 'christmas'
            ? 0x14532d
            : theme === 'halloween'
              ? 0x3b1d5e
              : theme === 'roman'
                ? 0x4a6b3d
                : theme === 'egypt'
                  ? 0x2e7d32
                  : 0x2f7d4b,
      roughness: 0.88,
    })
  );

  const addTree = (parent: THREE.Group, lx: number, lz: number, scale: number, kind: 'round' | 'pine') => {
    const t = new THREE.Group();
    t.position.set(lx, 0, lz);
    t.scale.setScalar(scale);

    const trunk = new THREE.Mesh(treeTrunkGeo, barkMat);
    trunk.position.y = 0.65;
    trunk.castShadow = true;
    t.add(trunk);

    if (kind === 'pine') {
      const c1 = new THREE.Mesh(pineConeGeo, pineMat);
      c1.position.y = 1.65;
      c1.scale.set(1.08, 1.0, 1.08);
      c1.castShadow = true;
      const c2 = new THREE.Mesh(pineConeGeo, leafMat1);
      c2.position.y = 2.55;
      c2.scale.set(0.84, 0.88, 0.84);
      c2.castShadow = true;
      const c3 = new THREE.Mesh(pineConeGeo, leafMat2);
      c3.position.y = 3.3;
      c3.scale.set(0.56, 0.72, 0.56);
      c3.castShadow = true;
      t.add(c1, c2, c3);
    } else {
      const p1 = new THREE.Mesh(leafPuffGeo, leafMat1);
      p1.position.set(0, 1.78, 0);
      p1.scale.set(1.15, 0.92, 1.1);
      p1.castShadow = true;
      const p2 = new THREE.Mesh(leafPuffGeo, leafMat2);
      p2.position.set(0.45, 2.05, 0.25);
      p2.scale.set(0.75, 0.68, 0.72);
      p2.castShadow = true;
      const p3 = new THREE.Mesh(leafPuffGeo, leafMat2);
      p3.position.set(-0.42, 1.98, -0.2);
      p3.scale.set(0.72, 0.64, 0.68);
      p3.castShadow = true;
      const p4 = new THREE.Mesh(leafPuffGeo, leafMat1);
      p4.position.set(0.05, 2.45, -0.1);
      p4.scale.set(0.68, 0.58, 0.66);
      p4.castShadow = true;
      t.add(p1, p2, p3, p4);
    }
    parent.add(t);
  };

  const addFenceSegment = (parent: THREE.Group, x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const posts = Math.max(2, Math.round(len / 2.2) + 1);
    const postGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.94, 0.16));
    for (let i = 0; i < posts; i++) {
      const u = i / (posts - 1);
      const p = new THREE.Mesh(postGeo, fenceMat);
      p.position.set(x1 + dx * u, 0.47, z1 + dz * u);
      p.castShadow = true;
      parent.add(p);
    }
    const angle = Math.atan2(dx, dz);
    const railGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.1, len));
    for (const ry of [0.34, 0.72]) {
      const rail = new THREE.Mesh(railGeo, fenceMat);
      rail.position.set((x1 + x2) / 2, ry, (z1 + z2) / 2);
      rail.rotation.y = angle;
      parent.add(rail);
    }
  };

  // --- PLATFORMS ---
  const platforms: PlatformRuntime[] = [];
  const crates: CrateBox[] = [];
  const fences: FenceBox[] = [];
  const crateGeo = trackGeo(new THREE.BoxGeometry(1.1, 1.1, 1.1));

  for (const def of level.platforms) {
    const pg = new THREE.Group();
    pg.position.set(def.x, def.y, def.z);

    if (def.kind === 'grass' || def.kind === 'start' || def.kind === 'goal') {
      // Sculpted overhanging grass cap + tapered earthy floating-island cliff belly!
      const capH = 0.42;
      const cap = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(def.w + 0.18, capH, def.d + 0.18)),
        grassMat
      );
      cap.position.y = -capH / 2;
      cap.receiveShadow = true;
      pg.add(cap);

      const bodyH = Math.max(0.9, def.h - capH);
      const body = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(def.w - 0.15, bodyH, def.d - 0.15)),
        soilMat
      );
      body.position.y = -capH - bodyH / 2;
      body.receiveShadow = true;
      pg.add(body);

      // Tapered rocky floating island underside!
      const bellyH = Math.min(3.4, Math.min(def.w, def.d) * 0.38);
      const belly = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(Math.min(def.w, def.d) * 0.54, bellyH, 6)),
        soilMat
      );
      belly.rotation.x = Math.PI;
      belly.rotation.y = Math.PI / 6;
      belly.scale.set(
        def.w / Math.min(def.w, def.d),
        1,
        def.d / Math.min(def.w, def.d)
      );
      belly.position.y = -def.h - bellyH / 2 + 0.1;
      pg.add(belly);

      if (def.kind === 'goal') {
        const inlay = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(3.4, 3.6, 0.08, 28)),
          stoneMat
        );
        inlay.position.y = 0.04;
        inlay.receiveShadow = true;
        pg.add(inlay);
        const rim = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(3.45, 0.09, 8, 32)),
          goldTrimMat
        );
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.06;
        pg.add(rim);
      }
      if (def.kind === 'start') {
        const pad = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(2.5, 2.7, 0.06, 24)),
          stoneMat
        );
        pad.position.set(0, 0.03, 2.0);
        pad.receiveShadow = true;
        pg.add(pad);
      }
    } else if (def.kind === 'stone') {
      const slab = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(def.w, def.h, def.d)),
        stoneMat
      );
      slab.position.y = -def.h / 2;
      slab.receiveShadow = true;
      slab.castShadow = true;
      pg.add(slab);
      // Warm brass corner trim frame
      const trim = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(def.w + 0.16, 0.16, def.d + 0.16)),
        goldTrimMat
      );
      trim.position.y = -0.1;
      pg.add(trim);
    } else if (def.kind === 'gold') {
      const slab = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(def.w, def.h, def.d)),
        goldTrimMat
      );
      slab.position.y = -def.h / 2;
      slab.receiveShadow = true;
      pg.add(slab);
      const top = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(def.w - 0.5, 0.08, def.d - 0.5)),
        stoneMat
      );
      top.position.y = 0.02;
      top.receiveShadow = true;
      pg.add(top);
    } else if (def.kind === 'wood') {
      const deck = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(def.w, def.h, def.d)),
        woodMat
      );
      deck.position.y = -def.h / 2;
      deck.receiveShadow = true;
      deck.castShadow = true;
      pg.add(deck);
      // Low side bumper rails for charming bridge look
      const railG = trackGeo(new THREE.BoxGeometry(0.28, 0.34, def.d));
      const rl = new THREE.Mesh(railG, fenceMat);
      rl.position.set(-def.w / 2 + 0.14, 0.17, 0);
      const rr = new THREE.Mesh(railG, fenceMat);
      rr.position.set(def.w / 2 - 0.14, 0.17, 0);
      pg.add(rl, rr);
    } else if (def.kind === 'cloud') {
      const slab = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(def.w, def.h, def.d)),
        cloudTileMat
      );
      slab.position.y = -def.h / 2;
      slab.receiveShadow = true;
      pg.add(slab);
      // Fluffy cloud puffs tucked underneath
      const puffMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xfbfdff, roughness: 0.96, metalness: 0 })
      );
      const puffGeo = trackGeo(new THREE.SphereGeometry(0.7, 10, 8));
      for (const [px, pz] of [
        [-def.w * 0.32, -def.d * 0.32],
        [def.w * 0.32, -def.d * 0.32],
        [-def.w * 0.32, def.d * 0.32],
        [def.w * 0.32, def.d * 0.32],
        [0, 0],
      ]) {
        const pf = new THREE.Mesh(puffGeo, puffMat);
        pf.position.set(px, -def.h - 0.15, pz);
        pf.scale.set(1.3, 0.72, 1.3);
        pg.add(pf);
      }
    }

    // --- NON-COLLIDING SIGNATURE 3D ENVIRONMENT ACCENTS (only for custom themes; default untouched!) ---
    if (theme !== 'default' && (def.kind === 'grass' || def.kind === 'start' || def.kind === 'goal') && def.w >= 7 && def.d >= 6) {
      const cx = def.w / 2 - 0.85;
      const cz = def.d / 2 - 0.85;
      const corners: Array<[number, number]> = [
        [-cx, -cz],
        [cx, -cz],
      ];
      if (theme === 'lava') {
        const crystMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xff5a1f, emissive: 0xea580c, emissiveIntensity: 0.85, roughness: 0.25, metalness: 0.2 }));
        const crystGeo = trackGeo(new THREE.OctahedronGeometry(0.45, 0));
        for (const [px, pz] of corners) {
          const c = new THREE.Mesh(crystGeo, crystMat);
          c.scale.set(0.7, 1.8, 0.7);
          c.position.set(px, 0.65, pz);
          pg.add(c);
        }
      } else if (theme === 'christmas') {
        const giftColors = [0xdc2626, 0x16a34a];
        const boxGeo = trackGeo(new THREE.BoxGeometry(0.65, 0.58, 0.65));
        const ribGeo = trackGeo(new THREE.BoxGeometry(0.69, 0.6, 0.14));
        const ribMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.7 }));
        corners.forEach(([px, pz], ci) => {
          const gm = trackMat(new THREE.MeshStandardMaterial({ color: giftColors[ci % 2], roughness: 0.45 }));
          const box = new THREE.Mesh(boxGeo, gm);
          box.position.set(px, 0.29, pz);
          const rb1 = new THREE.Mesh(ribGeo, ribMat);
          rb1.position.set(px, 0.29, pz);
          const rb2 = new THREE.Mesh(ribGeo, ribMat);
          rb2.rotation.y = Math.PI / 2;
          rb2.position.set(px, 0.29, pz);
          pg.add(box, rb1, rb2);
        });
      } else if (theme === 'halloween') {
        const pMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.52 }));
        const gMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        const sMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 }));
        const pGeo = trackGeo(new THREE.SphereGeometry(0.42, 12, 10));
        const eGeo = trackGeo(new THREE.ConeGeometry(0.08, 0.14, 3));
        const stGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.08, 0.22, 6));
        for (const [px, pz] of corners) {
          const pk = new THREE.Mesh(pGeo, pMat);
          pk.scale.set(1.15, 0.85, 1.15);
          pk.position.set(px, 0.34, pz);
          const st = new THREE.Mesh(stGeo, sMat);
          st.position.set(px, 0.74, pz);
          for (const ex of [-0.14, 0.14]) {
            const eye = new THREE.Mesh(eGeo, gMat);
            eye.position.set(px + ex, 0.4, pz + 0.42);
            pg.add(eye);
          }
          pg.add(pk, st);
        }
      } else if (theme === 'roman') {
        const colMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.marbleTop, roughness: 0.32, metalness: 0.1 }));
        const shaftGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.32, 2.2, 12));
        const capGeo = trackGeo(new THREE.BoxGeometry(0.84, 0.2, 0.84));
        for (const [px, pz] of corners) {
          const base = new THREE.Mesh(capGeo, goldTrimMat);
          base.position.set(px, 0.1, pz);
          const shaft = new THREE.Mesh(shaftGeo, colMat);
          shaft.position.set(px, 1.25, pz);
          shaft.castShadow = true;
          const cap = new THREE.Mesh(capGeo, goldTrimMat);
          cap.position.set(px, 2.4, pz);
          pg.add(base, shaft, cap);
        }
      } else if (theme === 'egypt') {
        const obMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.sandSide, roughness: 0.78 }));
        const obShaftGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.32, 2.0, 4));
        const obTipGeo = trackGeo(new THREE.ConeGeometry(0.2, 0.44, 4));
        for (const [px, pz] of corners) {
          const shaft = new THREE.Mesh(obShaftGeo, obMat);
          shaft.rotation.y = Math.PI / 4;
          shaft.position.set(px, 1.0, pz);
          shaft.castShadow = true;
          const tip = new THREE.Mesh(obTipGeo, goldTrimMat);
          tip.rotation.y = Math.PI / 4;
          tip.position.set(px, 2.22, pz);
          pg.add(shaft, tip);
        }
      }
    }

    // Add trees
    if (def.trees) {
      for (const tr of def.trees) {
        addTree(pg, tr.lx, tr.lz, tr.scale ?? 1, tr.kind ?? 'round');
      }
    }

    // Add wildflowers
    if (def.flowers) {
      const count = 9;
      for (let i = 0; i < count; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const fx = side * (def.w * 0.3 + ((i * 1.13) % 1.4));
        const fz = -def.d * 0.38 + ((i * 2.17) % (def.d * 0.76));
        const stem = new THREE.Mesh(stemGeo, stemMat);
        stem.position.set(fx, 0.1, fz);
        const fMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: flowerColors[i % flowerColors.length],
            roughness: 0.65,
          })
        );
        const head = new THREE.Mesh(flowerGeo, fMat);
        head.position.set(fx, 0.24, fz);
        pg.add(stem, head);
      }
    }

    // Add solid jumpable fences along perimeter edges
    if (def.fences) {
      const hw = def.w / 2 - 0.3;
      const hd = def.d / 2 - 0.3;
      const registerFence = (x1: number, z1: number, x2: number, z2: number) => {
        addFenceSegment(pg, x1, z1, x2, z2);
        const dx = x2 - x1;
        const dz = z2 - z1;
        const isAlongX = Math.abs(dx) >= Math.abs(dz);
        fences.push({
          x: def.x + (x1 + x2) / 2,
          y: def.y,
          z: def.z + (z1 + z2) / 2,
          w: isAlongX ? Math.abs(dx) + 0.24 : 0.26,
          h: 0.96,
          d: isAlongX ? 0.26 : Math.abs(dz) + 0.24,
        });
      };
      if (def.fences.includes('left')) {
        registerFence(-hw, -hd, -hw, hd);
      }
      if (def.fences.includes('right')) {
        registerFence(hw, -hd, hw, hd);
      }
      if (def.fences.includes('back')) {
        const zEdge = def.kind === 'goal' ? -hd : hd;
        registerFence(-hw, zEdge, hw, zEdge);
      }
      if (def.fences.includes('front')) {
        const zEdge = def.kind === 'goal' ? hd : -hd;
        registerFence(-hw, zEdge, hw, zEdge);
      }
    }

    // Add jumpable wooden crates
    if (def.crates) {
      for (const c of def.crates) {
        const stack = c.stack ?? 1;
        for (let s = 0; s < stack; s++) {
          const box = new THREE.Mesh(crateGeo, crateMat);
          box.position.set(c.lx, 0.55 + s * 1.1, c.lz);
          box.castShadow = true;
          box.receiveShadow = true;
          pg.add(box);
          crates.push({
            x: def.x + c.lx,
            y: def.y + s * 1.1,
            z: def.z + c.lz,
            w: 1.1,
            h: 1.1,
            d: 1.1,
          });
        }
      }
    }

    group.add(pg);
    platforms.push({
      def,
      mesh: pg,
      x: def.x,
      y: def.y,
      z: def.z,
      vx: 0,
      vy: 0,
      vz: 0,
      state: 'solid',
      stateTimer: 0,
      originY: def.y,
    });
  }

  // --- COINS ---
  const coins: CoinRuntime[] = level.coins.map((def, idx) => {
    const cg = new THREE.Group();
    cg.position.set(def.x, def.y, def.z);
    const disc = new THREE.Mesh(coinDiscGeo, coinFaceMat);
    const rim = new THREE.Mesh(coinRimGeo, coinRimMat);
    disc.castShadow = true;
    cg.add(disc, rim);
    group.add(cg);
    return {
      def,
      mesh: cg,
      collected: false,
      baseY: def.y,
      phase: idx * 0.45,
    };
  });

  // --- DUO HEARTS ---
  const hearts: HeartRuntime[] = level.hearts.map((def) => {
    const hg = new THREE.Group();
    hg.position.set(def.x, def.y, def.z);
    const mesh = new THREE.Mesh(heartGeo, heartMat);
    mesh.castShadow = true;
    const halo = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.46, 0.032, 8, 22)),
      goldTrimMat
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.32;
    hg.add(mesh, halo);
    group.add(hg);
    return { def, mesh: hg, collected: false, baseY: def.y };
  });

  // --- MYSTERY POWER-UP BOXES (shield / magnet / tripleJump) ---
  const createQuestionTexture = (bgHex: string, borderHex: string): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 114, 114);
    // Corner rivets
    ctx.fillStyle = '#fff5cc';
    for (const [rx, ry] of [
      [22, 22],
      [106, 22],
      [22, 106],
      [106, 106],
    ]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fffdf2';
    ctx.strokeStyle = '#1f3557';
    ctx.lineWidth = 8;
    ctx.font = 'bold 78px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText('?', 64, 68);
    ctx.fillText('?', 64, 68);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const qTextures: THREE.CanvasTexture[] = [];
  const boxGeoPU = trackGeo(new THREE.BoxGeometry(0.92, 0.92, 0.92));
  const powerUpTexCache = new Map<string, THREE.MeshStandardMaterial>();
  const getBoxMat = (kind: PowerUpDef['kind']): THREE.MeshStandardMaterial => {
    const existing = powerUpTexCache.get(kind);
    if (existing) return existing;
    const [bg, border, emissive] =
      kind === 'shield'
        ? ['#2db6e8', '#155e7a', 0x0e6e94]
        : kind === 'magnet'
          ? ['#f5b42a', '#9c6209', 0x805100]
          : ['#9d5cf6', '#4c1d95', 0x54229e];
    const tex = createQuestionTexture(bg, border);
    qTextures.push(tex);
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.34,
        metalness: 0.16,
        emissive,
        emissiveIntensity: 0.25,
      })
    );
    powerUpTexCache.set(kind, mat);
    return mat;
  };
  const powerUpBoxes: PowerUpBoxRuntime[] = (level.powerUps ?? []).map((def, idx) => {
    const pg = new THREE.Group();
    const baseY = def.y + 0.85;
    pg.position.set(def.x, baseY, def.z);
    const cube = new THREE.Mesh(boxGeoPU, getBoxMat(def.kind));
    cube.castShadow = true;
    pg.add(cube);
    const ringColor =
      def.kind === 'shield' ? 0x38d9ff : def.kind === 'magnet' ? 0xffd147 : 0xd966ff;
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.66, 0.045, 8, 24)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: ringColor,
          emissive: ringColor,
          emissiveIntensity: 0.75,
          roughness: 0.2,
          metalness: 0.5,
        })
      )
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.52;
    pg.add(ring);
    group.add(pg);
    return { def, mesh: pg, ring, opened: false, baseY, phase: idx * 1.1 };
  });

  // --- CHECKPOINTS ---
  const checkpoints: CheckpointRuntime[] = level.checkpoints.map((def) => {
    const cpG = new THREE.Group();
    cpG.position.set(def.x, def.y, def.z);
    const base = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.38, 0.48, 0.24, 14)),
      stoneMat
    );
    base.position.y = 0.12;
    const pole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.06, 0.075, 2.7, 10)),
      goldTrimMat
    );
    pole.position.y = 1.4;
    pole.castShadow = true;
    const finial = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.14, 12, 10)),
      goldTrimMat
    );
    finial.position.y = 2.8;
    const flagMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        roughness: 0.6,
        side: THREE.DoubleSide,
      })
    );
    const flagGeo = trackGeo(new THREE.ConeGeometry(0.42, 1.05, 3));
    flagGeo.rotateZ(-Math.PI / 2);
    const flag = new THREE.Mesh(flagGeo, flagMat);
    flag.position.set(0.55, 1.35, 0);
    flag.castShadow = true;
    cpG.add(base, pole, finial, flag);
    group.add(cpG);
    return { def, flag, flagMat, activated: false };
  });

  // --- SPRING MUSHROOMS ---
  const mushCapMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.mushroomCap,
      roughness: 0.42,
      metalness: 0.04,
    })
  );
  const mushStemMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf6eedf, roughness: 0.85 })
  );
  const springs: SpringRuntime[] = level.springs.map((def) => {
    const sg = new THREE.Group();
    sg.position.set(def.x, def.y, def.z);
    const stem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.44, 0.56, 14)),
      mushStemMat
    );
    stem.position.y = 0.28;
    stem.castShadow = true;
    const capGroup = new THREE.Group();
    capGroup.position.y = 0.56;
    const cap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.88, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      mushCapMat
    );
    cap.scale.set(1.0, 0.66, 1.0);
    cap.position.y = -0.14;
    cap.castShadow = true;
    capGroup.add(cap);
    sg.add(stem, capGroup);
    group.add(sg);
    return { def, capGroup, squashTimer: 0 };
  });

  // --- PATROL BEETLES (stompable cute hazards!) ---
  const shellMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b2f63, roughness: 0.26, metalness: 0.22 })
  );
  const spikeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffa732, roughness: 0.34, metalness: 0.3 })
  );
  const beetleEyeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
  );
  const pupilMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e1624, roughness: 0.2 })
  );

  const beetles: BeetleRuntime[] = level.beetles.map((def) => {
    const bg = new THREE.Group();
    bg.position.set(def.x, def.y, def.z);
    const shell = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.56, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.68)),
      shellMat
    );
    shell.scale.set(1.05, 0.9, 1.15);
    shell.position.y = 0.26;
    shell.castShadow = true;
    bg.add(shell);

    // Amber warning crest spike on back (clear jump-or-dodge telegraph!)
    const horn = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.36, 8)), spikeMat);
    horn.position.set(0, 0.8, 0.05);
    bg.add(horn);

    // Cute cheeky eyes
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.12, 10, 8)), beetleEyeMat);
      eye.position.set(side * 0.21, 0.44, 0.54);
      const pupil = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.06, 8, 8)), pupilMat);
      pupil.position.set(side * 0.21, 0.44, 0.63);
      bg.add(eye, pupil);
    }

    const legs: THREE.Mesh[] = [];
    const legGeo = trackGeo(new THREE.SphereGeometry(0.14, 10, 8));
    for (const [lx, lz] of [
      [-0.38, 0.26],
      [0.38, 0.26],
      [-0.38, -0.26],
      [0.38, -0.26],
    ]) {
      const leg = new THREE.Mesh(legGeo, spikeMat);
      leg.position.set(lx, 0.14, lz);
      legs.push(leg);
      bg.add(leg);
    }
    group.add(bg);
    return {
      def,
      group: bg,
      legs,
      x: def.x,
      y: def.y,
      z: def.z,
      alive: true,
      respawnAnim: 0,
      phase: def.phase ?? 0,
    };
  });

  // --- HOPPING GRUMPY FROGS (stompable bouncy enemies!) ---
  const frogGreenMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3eb049, roughness: 0.42, metalness: 0.04 })
  );
  const frogDarkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x267432, roughness: 0.5 })
  );
  const frogBellyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf4e8b8, roughness: 0.62 })
  );
  const frogEyeGoldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffc83b, roughness: 0.24, metalness: 0.08 })
  );
  const frogMouthMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2f1b1d, roughness: 0.5 })
  );

  const frogs: FrogRuntime[] = level.frogs.map((def) => {
    const fg = new THREE.Group();
    fg.position.set(def.x, def.y, def.z);
    const bodyGroup = new THREE.Group();
    fg.add(bodyGroup);

    // Plump rounded emerald body
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.46, 18, 14)), frogGreenMat);
    body.scale.set(1.12, 0.78, 1.05);
    body.position.set(0, 0.36, 0);
    body.castShadow = true;
    bodyGroup.add(body);

    // Cream belly patch
    const belly = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 14, 10)), frogBellyMat);
    belly.scale.set(1.0, 0.62, 0.85);
    belly.position.set(0, 0.25, 0.14);
    bodyGroup.add(belly);

    // Subtle dark back spots
    for (const [sx, sy, sz, sr] of [
      [-0.22, 0.64, -0.14, 0.09],
      [0.18, 0.62, -0.22, 0.08],
      [0.02, 0.69, -0.02, 0.075],
    ]) {
      const spot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(sr, 10, 8)), frogDarkMat);
      spot.scale.set(1.1, 0.45, 1.0);
      spot.position.set(sx, sy, sz);
      bodyGroup.add(spot);
    }

    // Cheeky protruding golden eyes + grumpy angled brows
    for (const side of [-1, 1] as const) {
      const bump = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.19, 14, 12)), frogGreenMat);
      bump.position.set(side * 0.25, 0.69, 0.24);
      bodyGroup.add(bump);

      const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.135, 12, 10)), frogEyeGoldMat);
      eye.position.set(side * 0.25, 0.7, 0.36);
      bodyGroup.add(eye);

      const pupil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.045, 0.06)), pupilMat);
      pupil.position.set(side * 0.25, 0.7, 0.475);
      bodyGroup.add(pupil);

      const brow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.045, 0.08)), frogDarkMat);
      brow.position.set(side * 0.23, 0.81, 0.4);
      brow.rotation.z = side * -0.26;
      bodyGroup.add(brow);
    }

    // Wide grumpy grin line
    const mouth = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.24, 0.024, 6, 14, Math.PI * 0.8)), frogMouthMat);
    mouth.position.set(0, 0.41, 0.44);
    mouth.rotation.z = Math.PI * 1.1;
    bodyGroup.add(mouth);

    // Cute front webbed feet
    for (const side of [-1, 1] as const) {
      const arm = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8)), frogGreenMat);
      arm.scale.set(0.9, 0.6, 1.35);
      arm.position.set(side * 0.34, 0.08, 0.32);
      bodyGroup.add(arm);
    }

    // Articulated chunky hind legs that stretch while hopping!
    const hindLegs: THREE.Group[] = [];
    for (const side of [-1, 1] as const) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.42, 0.26, -0.14);
      const thigh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.19, 12, 10)), frogGreenMat);
      thigh.scale.set(0.85, 0.85, 1.25);
      thigh.position.set(side * 0.04, -0.04, 0.04);
      thigh.castShadow = true;
      leg.add(thigh);
      const foot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 10, 8)), frogDarkMat);
      foot.scale.set(1.05, 0.42, 1.5);
      foot.position.set(side * 0.06, -0.2, 0.14);
      leg.add(foot);
      hindLegs.push(leg);
      bodyGroup.add(leg);
    }

    group.add(fg);
    return {
      def,
      group: fg,
      bodyGroup,
      hindLegs,
      x: def.x,
      y: def.y,
      z: def.z,
      alive: true,
      phase: def.phase ?? 0,
    };
  });

  // --- STYLIZED BIG BAD WOLVES (tougher 2-stomp enemy with alert telegraph & charge!) ---
  const wolfDarkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x262c38, roughness: 0.72, metalness: 0.06 })
  );
  const wolfChestMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8d97aa, roughness: 0.82 })
  );
  const wolfEarInnerMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc2777a, roughness: 0.78 })
  );
  const wolfFangMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7f5ef, roughness: 0.26 })
  );
  const wolfNoseMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16171d, roughness: 0.2, metalness: 0.18 })
  );

  const wolves: WolfRuntime[] = level.wolves.map((def) => {
    const wg = new THREE.Group();
    wg.position.set(def.x, def.y, def.z);
    const bodyGroup = new THREE.Group();
    wg.add(bodyGroup);

    // Per-wolf materials so anger eyes & hurt flashes animate independently
    const coatMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x3b4354, roughness: 0.68, metalness: 0.05 })
    );
    const eyeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffb830,
        emissive: 0xff6b14,
        emissiveIntensity: 0.45,
        roughness: 0.18,
      })
    );
    const alertMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xff4c4c,
        emissive: 0xff2a2a,
        emissiveIntensity: 0.85,
        roughness: 0.25,
      })
    );

    // Sleek athletic torso
    const torso = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.36, 0.72, 10, 14)), coatMat);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.74, -0.05);
    torso.scale.set(0.95, 1.0, 1.05);
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Fluffy silver-grey chest ruff mane (stylized storybook silhouette!)
    const ruff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.41, 16, 12)), wolfChestMat);
    ruff.scale.set(0.98, 1.06, 0.9);
    ruff.position.set(0, 0.76, 0.34);
    ruff.castShadow = true;
    bodyGroup.add(ruff);

    // Dark spiky dorsal crest along spine
    for (const [sz, sy, sr] of [
      [0.24, 1.12, 0.16],
      [-0.02, 1.08, 0.15],
      [-0.28, 1.03, 0.13],
    ]) {
      const tuft = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(sr, 0.34, 7)), wolfDarkMat);
      tuft.position.set(0, sy, sz);
      tuft.rotation.x = -0.35;
      bodyGroup.add(tuft);
    }

    // Sculpted fierce head group
    const head = new THREE.Group();
    head.position.set(0, 1.0, 0.56);
    bodyGroup.add(head);

    const cranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.33, 18, 14)), coatMat);
    cranium.scale.set(1.06, 0.96, 1.08);
    cranium.castShadow = true;
    head.add(cranium);

    // Flared cheek fur tufts
    for (const side of [-1, 1] as const) {
      const cheek = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.32, 6)), wolfChestMat);
      cheek.position.set(side * 0.31, -0.06, -0.04);
      cheek.rotation.z = side * -1.18;
      cheek.rotation.y = side * -0.25;
      head.add(cheek);
    }

    // Long stylized wedge snout + glossy nose + snarling fangs!
    const snout = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.2, 0.44)), wolfChestMat);
    snout.position.set(0, -0.07, 0.34);
    snout.rotation.x = 0.06;
    snout.castShadow = true;
    head.add(snout);

    const upperSnout = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.25, 0.12, 0.42)), coatMat);
    upperSnout.position.set(0, 0.02, 0.33);
    upperSnout.rotation.x = 0.09;
    head.add(upperSnout);

    const nose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 12, 10)), wolfNoseMat);
    nose.scale.set(1.25, 0.85, 0.9);
    nose.position.set(0, -0.01, 0.55);
    head.add(nose);

    for (const side of [-1, 1] as const) {
      const fang = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.036, 0.11, 6)), wolfFangMat);
      fang.position.set(side * 0.085, -0.17, 0.44);
      fang.rotation.x = Math.PI;
      head.add(fang);
    }

    // Sharp pointed ears
    for (const side of [-1, 1] as const) {
      const ear = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.36, 7)), wolfDarkMat);
      ear.position.set(side * 0.2, 0.36, -0.04);
      ear.rotation.z = side * -0.22;
      ear.rotation.x = -0.12;
      ear.castShadow = true;
      head.add(ear);

      const inner = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.22, 6)), wolfEarInnerMat);
      inner.position.set(side * 0.2, 0.33, 0.015);
      inner.rotation.z = side * -0.22;
      inner.rotation.x = -0.12;
      head.add(inner);
    }

    // Glowing fierce amber eyes + thick angry angled brows
    for (const side of [-1, 1] as const) {
      const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 12, 10)), eyeMat);
      eye.scale.set(1.15, 0.85, 0.7);
      eye.position.set(side * 0.145, 0.08, 0.27);
      head.add(eye);

      const slit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.026, 0.08, 0.03)), pupilMat);
      slit.position.set(side * 0.145, 0.08, 0.322);
      head.add(slit);

      const brow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.19, 0.052, 0.08)), wolfDarkMat);
      brow.position.set(side * 0.145, 0.165, 0.29);
      brow.rotation.z = side * 0.34; // Fierce downward-inward V angle!
      head.add(brow);
    }

    // Articulated 4 legs with dark paws
    const legs: THREE.Group[] = [];
    for (const [lx, lz] of [
      [-0.22, 0.32],
      [0.22, 0.32],
      [-0.22, -0.34],
      [0.22, -0.34],
    ]) {
      const leg = new THREE.Group();
      leg.position.set(lx, 0.56, lz);
      const limb = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.1, 0.32, 6, 10)), coatMat);
      limb.position.y = -0.24;
      limb.castShadow = true;
      leg.add(limb);
      const paw = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.115, 10, 8)), wolfDarkMat);
      paw.scale.set(0.95, 0.65, 1.32);
      paw.position.set(0, -0.46, 0.04);
      leg.add(paw);
      legs.push(leg);
      bodyGroup.add(leg);
    }

    // Articulated bushy tail with silver tip!
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.86, -0.52);
    const tailCore = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.15, 0.42, 8, 12)), wolfDarkMat);
    tailCore.position.set(0, 0.08, -0.26);
    tailCore.rotation.x = 1.05;
    tailCore.castShadow = true;
    tailPivot.add(tailCore);
    const tailTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 10, 8)), wolfChestMat);
    tailTip.scale.set(0.95, 0.95, 1.35);
    tailTip.position.set(0, 0.2, -0.48);
    tailPivot.add(tailTip);
    bodyGroup.add(tailPivot);

    // Clear floating alert diamond visible during telegraph/charge!
    const alertMark = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.18, 0)), alertMat);
    alertMark.position.set(0, 1.82, 0.32);
    alertMark.visible = false;
    wg.add(alertMark);

    group.add(wg);
    return {
      def,
      group: wg,
      bodyGroup,
      legs,
      tailPivot,
      alertMark,
      eyeMat,
      coatMat,
      x: def.x,
      y: def.y,
      z: def.z,
      dir: 1,
      hp: 2,
      alive: true,
      state: 'patrol',
      stateTimer: 0,
      hurtTimer: 0,
      runCycle: def.phase ?? 0,
    };
  });

  // --- FRIENDLY INVINCIBLE CHICKENS (cute harmless critters!) ---
  const featherWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff8e8, roughness: 0.72 })
  );
  const featherCreamMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf4e3c1, roughness: 0.76 })
  );
  const combRedMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe64545, roughness: 0.45 })
  );
  const beakOrangeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffa326, roughness: 0.38 })
  );

  const chickens: ChickenRuntime[] = level.chickens.map((def) => {
    const cg = new THREE.Group();
    cg.position.set(def.x, def.y, def.z);
    const bodyGroup = new THREE.Group();
    cg.add(bodyGroup);

    // Plump cute body
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 16, 12)), featherWhiteMat);
    body.scale.set(0.95, 0.92, 1.16);
    body.position.set(0, 0.34, 0);
    body.castShadow = true;
    bodyGroup.add(body);

    // Cute round head
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 14, 12)), featherWhiteMat);
    head.position.set(0, 0.62, 0.16);
    head.castShadow = true;
    bodyGroup.add(head);

    // Bright red scalloped comb on crown
    for (const [cz, cy, cr] of [
      [0.24, 0.84, 0.06],
      [0.16, 0.87, 0.07],
      [0.08, 0.83, 0.055],
    ]) {
      const comb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(cr, 8, 8)), combRedMat);
      comb.scale.set(0.65, 1.15, 0.95);
      comb.position.set(0, cy, cz);
      bodyGroup.add(comb);
    }

    // Golden-orange beak + tiny red wattle
    const beak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.075, 0.18, 6)), beakOrangeMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.6, 0.42);
    bodyGroup.add(beak);

    const wattle = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 8, 8)), combRedMat);
    wattle.scale.set(0.75, 1.25, 0.8);
    wattle.position.set(0, 0.52, 0.35);
    bodyGroup.add(wattle);

    // Cute dark sparkling eyes
    for (const side of [-1, 1] as const) {
      const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 8, 8)), pupilMat);
      eye.position.set(side * 0.115, 0.65, 0.325);
      bodyGroup.add(eye);
      const glint = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.016, 6, 6)), beetleEyeMat);
      glint.position.set(side * 0.115 - 0.012, 0.665, 0.36);
      bodyGroup.add(glint);
    }

    // Cute flapping side wings
    const leftWing = new THREE.Group();
    leftWing.position.set(-0.27, 0.39, 0.0);
    const lWingMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 10, 8)), featherCreamMat);
    lWingMesh.scale.set(0.38, 0.72, 1.15);
    lWingMesh.position.set(-0.04, -0.05, -0.02);
    leftWing.add(lWingMesh);
    bodyGroup.add(leftWing);

    const rightWing = new THREE.Group();
    rightWing.position.set(0.27, 0.39, 0.0);
    const rWingMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 10, 8)), featherCreamMat);
    rWingMesh.scale.set(0.38, 0.72, 1.15);
    rWingMesh.position.set(0.04, -0.05, -0.02);
    rightWing.add(rWingMesh);
    bodyGroup.add(rightWing);

    // Fan tail feathers
    for (const [rx, ry, ang] of [
      [-0.08, 0.48, 0.35],
      [0, 0.52, 0],
      [0.08, 0.48, -0.35],
    ]) {
      const feather = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 8, 8)), featherCreamMat);
      feather.scale.set(0.45, 1.25, 0.85);
      feather.position.set(rx, ry, -0.34);
      feather.rotation.x = -0.55;
      feather.rotation.z = ang;
      bodyGroup.add(feather);
    }

    // Slender orange legs & feet
    for (const side of [-1, 1] as const) {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.022, 0.16, 6)), beakOrangeMat);
      leg.position.set(side * 0.1, 0.08, 0.01);
      cg.add(leg);
      const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.026, 0.14)), beakOrangeMat);
      foot.position.set(side * 0.1, 0.013, 0.05);
      cg.add(foot);
    }

    group.add(cg);
    return {
      def,
      group: cg,
      bodyGroup,
      leftWing,
      rightWing,
      x: def.x,
      y: def.y,
      z: def.z,
      hopTimer: 0,
      cluckCooldown: 0,
      angle: def.phase ?? 0,
      phase: def.phase ?? 0,
    };
  });

  // --- EVIL CHICKENS (Gallinas Malvadas: jet-black feathers + glowing yellow eyes, 1 stomp!) ---
  const evilFeatherMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1b1c22, roughness: 0.56, metalness: 0.14 })
  );
  const evilWingMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2a2b34, roughness: 0.62, metalness: 0.12 })
  );
  const evilBeakMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xff6b24, roughness: 0.36 })
  );
  const evilCombMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.42 })
  );

  const evilChickens: EvilChickenRuntime[] = (level.evilChickens ?? []).map((def) => {
    const cg = new THREE.Group();
    cg.position.set(def.x, def.y, def.z);
    const bodyGroup = new THREE.Group();
    cg.add(bodyGroup);

    const eyeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffe433,
        emissive: 0xffc800,
        emissiveIntensity: 1.05,
        roughness: 0.16,
      })
    );

    // Slightly larger, puffed-up grumpy black body
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.38, 16, 12)), evilFeatherMat);
    body.scale.set(0.98, 0.94, 1.2);
    body.position.set(0, 0.38, 0);
    body.castShadow = true;
    bodyGroup.add(body);

    // Sleek dark head
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.25, 14, 12)), evilFeatherMat);
    head.position.set(0, 0.7, 0.18);
    head.castShadow = true;
    bodyGroup.add(head);

    // Jagged crimson angry comb
    for (const [cz, cy, cr] of [
      [0.27, 0.95, 0.068],
      [0.18, 0.99, 0.08],
      [0.08, 0.94, 0.065],
    ]) {
      const comb = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(cr, cr * 2.4, 6)), evilCombMat);
      comb.position.set(0, cy, cz);
      bodyGroup.add(comb);
    }

    // Sharp glowing yellow eyes + angled furious brows
    for (const side of [-1, 1] as const) {
      const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.062, 10, 8)), eyeMat);
      eye.scale.set(1.15, 0.92, 0.78);
      eye.position.set(side * 0.125, 0.72, 0.375);
      bodyGroup.add(eye);
      const slit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.018, 0.065, 0.025)), pupilMat);
      slit.position.set(side * 0.125, 0.72, 0.422);
      bodyGroup.add(slit);
      const brow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.038, 0.055)), evilCombMat);
      brow.position.set(side * 0.125, 0.8, 0.39);
      brow.rotation.z = side * 0.38;
      bodyGroup.add(brow);
    }

    // Sharp fiery orange beak & crimson wattle
    const beak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.085, 0.23, 6)), evilBeakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.67, 0.47);
    bodyGroup.add(beak);

    const wattle = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.05, 8, 8)), evilCombMat);
    wattle.scale.set(0.75, 1.3, 0.8);
    wattle.position.set(0, 0.57, 0.39);
    bodyGroup.add(wattle);

    // Flapping dark wings
    const leftWing = new THREE.Group();
    leftWing.position.set(-0.32, 0.43, 0);
    const lWingMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 10, 8)), evilWingMat);
    lWingMesh.scale.set(0.38, 0.78, 1.2);
    lWingMesh.position.set(-0.05, -0.05, -0.02);
    leftWing.add(lWingMesh);
    bodyGroup.add(leftWing);

    const rightWing = new THREE.Group();
    rightWing.position.set(0.32, 0.43, 0);
    const rWingMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 10, 8)), evilWingMat);
    rWingMesh.scale.set(0.38, 0.78, 1.2);
    rWingMesh.position.set(0.05, -0.05, -0.02);
    rightWing.add(rWingMesh);
    bodyGroup.add(rightWing);

    // Spiky dark tail feathers
    for (const [rx, ry, ang] of [
      [-0.1, 0.56, 0.38],
      [0, 0.6, 0],
      [0.1, 0.56, -0.38],
    ]) {
      const feather = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.095, 0.32, 6)), evilWingMat);
      feather.position.set(rx, ry, -0.4);
      feather.rotation.x = -0.68;
      feather.rotation.z = ang;
      bodyGroup.add(feather);
    }

    // Dark orange claws & legs
    for (const side of [-1, 1] as const) {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.024, 0.19, 6)), evilBeakMat);
      leg.position.set(side * 0.12, 0.095, 0.01);
      cg.add(leg);
      const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.028, 0.16)), evilBeakMat);
      foot.position.set(side * 0.12, 0.014, 0.06);
      cg.add(foot);
    }

    group.add(cg);
    return {
      def,
      group: cg,
      bodyGroup,
      leftWing,
      rightWing,
      eyeMat,
      x: def.x,
      y: def.y,
      z: def.z,
      alive: true,
      phase: def.phase ?? 0,
    };
  });

  // --- CRYSTAL GOLEMS (Level 4 new villain: fist-slam shockwave + 2-stomp crystal crown!) ---
  const mossMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b9459, roughness: 0.85 })
  );
  const golems: GolemRuntime[] = (level.golems ?? []).map((def) => {
    const gg = new THREE.Group();
    gg.position.set(def.x, def.y, def.z);
    const bodyGroup = new THREE.Group();
    gg.add(bodyGroup);

    const stoneMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x5c6678, roughness: 0.78, metalness: 0.12 })
    );
    const coreMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3ef0e4,
        emissive: 0x24d1d8,
        emissiveIntensity: 0.75,
        roughness: 0.15,
        metalness: 0.25,
      })
    );

    // Sturdy boulder legs
    for (const side of [-1, 1] as const) {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.56, 0.44)), stoneMat);
      leg.position.set(side * 0.34, 0.28, 0);
      leg.castShadow = true;
      bodyGroup.add(leg);
    }

    // Broad carved stone torso + mossy shoulder pads
    const torso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.96, 0.76)), stoneMat);
    torso.position.set(0, 0.94, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    const chestCrystal = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.28, 0)), coreMat);
    chestCrystal.scale.set(0.9, 1.25, 0.55);
    chestCrystal.position.set(0, 0.96, 0.38);
    bodyGroup.add(chestCrystal);

    // Mossy stone brow / head
    const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.52, 0.62)), stoneMat);
    head.position.set(0, 1.56, 0.04);
    head.castShadow = true;
    bodyGroup.add(head);

    const mossCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.8, 0.14, 0.66)), mossMat);
    mossCap.position.set(0, 1.82, 0.04);
    bodyGroup.add(mossCap);

    // Glowing fierce crystal eyes
    for (const side of [-1, 1] as const) {
      const eye = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.09, 0.08)), coreMat);
      eye.position.set(side * 0.18, 1.57, 0.36);
      bodyGroup.add(eye);
    }

    // Floating target crown crystal above head (invites player stomps!)
    const crystalCrown = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.24, 0)), coreMat);
    crystalCrown.scale.set(0.85, 1.35, 0.85);
    crystalCrown.position.set(0, 2.22, 0.04);
    gg.add(crystalCrown);

    // Chunky articulated stone slam arms
    const buildGolemArm = (side: -1 | 1): THREE.Group => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.78, 1.28, 0);
      const shoulder = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.3, 12, 10)), stoneMat);
      shoulder.castShadow = true;
      arm.add(shoulder);
      const shoulderMoss = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.26, 10, 8)), mossMat);
      shoulderMoss.scale.set(1.05, 0.5, 1.0);
      shoulderMoss.position.y = 0.2;
      arm.add(shoulderMoss);
      const forearm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.72, 0.42)), stoneMat);
      forearm.position.set(side * 0.06, -0.5, 0.1);
      forearm.castShadow = true;
      arm.add(forearm);
      const fist = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.44, 0.5)), stoneMat);
      fist.position.set(side * 0.08, -0.88, 0.14);
      fist.castShadow = true;
      arm.add(fist);
      const knuckleGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.11, 0)), coreMat);
      knuckleGem.position.set(side * 0.08, -0.88, 0.4);
      arm.add(knuckleGem);
      return arm;
    };

    const leftArm = buildGolemArm(-1);
    const rightArm = buildGolemArm(1);
    bodyGroup.add(leftArm, rightArm);

    // Ground shockwave ring (telegraphs slam & expands outward to jump over!)
    const shockRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x3ef0e4,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const shockRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.75, 1.0, 32)), shockRingMat);
    shockRing.rotation.x = -Math.PI / 2;
    shockRing.position.y = 0.12;
    shockRing.visible = false;
    gg.add(shockRing);

    group.add(gg);
    return {
      def,
      group: gg,
      bodyGroup,
      leftArm,
      rightArm,
      crystalCrown,
      coreMat,
      stoneMat,
      shockRing,
      shockRingMat,
      x: def.x,
      y: def.y,
      z: def.z,
      hp: 2,
      alive: true,
      state: 'patrol',
      stateTimer: def.slamPeriod * 0.5,
      shockRadius: 0.8,
      shockActive: false,
      hurtTimer: 0,
      angle: def.phase ?? 0,
    };
  });

  // --- NEW REGULAR ENEMY #1: ABEJA GUARDIANA (hovering buzzing bee, 1 stomp, no boss!) ---
  const beeYellowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffc82b, roughness: 0.38, metalness: 0.08 })
  );
  const beeStripeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x242029, roughness: 0.48 })
  );
  const beeWingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6f8ff,
      roughness: 0.15,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    })
  );
  const bees: BeeRuntime[] = (level.bees ?? []).map((def) => {
    const bg = new THREE.Group();
    const bodyGroup = new THREE.Group();
    bg.add(bodyGroup);
    bg.position.set(def.x, def.y + (def.hoverHeight ?? 1.45), def.z);

    // Plump striped capsule body
    const thorax = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.42, 16, 12)), beeYellowMat);
    thorax.scale.set(0.95, 0.88, 1.25);
    thorax.castShadow = true;
    bodyGroup.add(thorax);

    // Two dark bumblebee stripes
    for (const sz of [-0.1, -0.34]) {
      const band = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.36, 0.085, 8, 18)), beeStripeMat);
      band.position.set(0, 0, sz);
      band.scale.set(1.02, 0.92, 0.85);
      bodyGroup.add(band);
    }

    // Stinger at rear
    const stinger = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.09, 0.28, 7)), beeStripeMat);
    stinger.rotation.x = -Math.PI / 2;
    stinger.position.set(0, -0.02, -0.62);
    bodyGroup.add(stinger);

    // Cute grumpy eyes & furrowed brows + little antennae
    for (const side of [-1, 1] as const) {
      const eyeW = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8)), wolfFangMat);
      eyeW.position.set(side * 0.18, 0.08, 0.42);
      bodyGroup.add(eyeW);
      const pupil = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 8, 8)), pupilMat);
      pupil.position.set(side * 0.18, 0.07, 0.51);
      bodyGroup.add(pupil);
      const brow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.045, 0.06)), beeStripeMat);
      brow.position.set(side * 0.18, 0.19, 0.46);
      brow.rotation.z = side * 0.32;
      bodyGroup.add(brow);
      const ant = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 6)), beeStripeMat);
      ant.position.set(side * 0.14, 0.36, 0.36);
      ant.rotation.x = 0.42;
      ant.rotation.z = side * -0.22;
      bodyGroup.add(ant);
    }

    // Fluttering translucent wings
    const buildBeeWing = (side: -1 | 1): THREE.Group => {
      const wg = new THREE.Group();
      wg.position.set(side * 0.26, 0.32, 0.04);
      const blade = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 10, 8)), beeWingMat);
      blade.scale.set(1.25, 0.12, 0.72);
      blade.position.set(side * 0.26, 0.04, -0.05);
      wg.add(blade);
      return wg;
    };
    const leftWing = buildBeeWing(-1);
    const rightWing = buildBeeWing(1);
    bodyGroup.add(leftWing, rightWing);

    group.add(bg);
    return {
      def,
      group: bg,
      bodyGroup,
      leftWing,
      rightWing,
      x: def.x,
      y: def.y + (def.hoverHeight ?? 1.45),
      z: def.z,
      alive: true,
      phase: def.phase ?? 0,
    };
  });

  // --- NEW REGULAR ENEMY #2: CANGREJO DE NUBE (sideways snapping crab, 1 stomp, no boss!) ---
  const crabRedMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xec5b42, roughness: 0.36, metalness: 0.06 })
  );
  const crabBellyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffd7b0, roughness: 0.62 })
  );
  const crabs: CrabRuntime[] = (level.crabs ?? []).map((def) => {
    const cg = new THREE.Group();
    const bodyGroup = new THREE.Group();
    cg.add(bodyGroup);
    cg.position.set(def.x, def.y, def.z);

    // Wide rounded coral shell
    const shell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.54, 18, 14)), crabRedMat);
    shell.scale.set(1.25, 0.68, 0.92);
    shell.position.set(0, 0.4, 0);
    shell.castShadow = true;
    bodyGroup.add(shell);

    const belly = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.46, 14, 10)), crabBellyMat);
    belly.scale.set(1.18, 0.42, 0.85);
    belly.position.set(0, 0.25, 0.04);
    bodyGroup.add(belly);

    // Bobbing eyestalks & angry brow ridge
    for (const side of [-1, 1] as const) {
      const stalk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.045, 0.28, 7)), crabRedMat);
      stalk.position.set(side * 0.22, 0.72, 0.26);
      bodyGroup.add(stalk);
      const eyeW = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8)), wolfFangMat);
      eyeW.position.set(side * 0.22, 0.86, 0.28);
      bodyGroup.add(eyeW);
      const pupil = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 8, 8)), pupilMat);
      pupil.position.set(side * 0.22, 0.86, 0.37);
      bodyGroup.add(pupil);
    }

    // Raised snapping oversized claws
    const buildClaw = (side: -1 | 1): THREE.Group => {
      const cl = new THREE.Group();
      cl.position.set(side * 0.68, 0.46, 0.28);
      const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.16, 0.38)), crabRedMat);
      arm.position.set(0, 0, 0.12);
      cl.add(arm);
      const upper = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 12, 10)), crabRedMat);
      upper.scale.set(0.85, 0.62, 1.3);
      upper.position.set(side * 0.04, 0.1, 0.36);
      upper.castShadow = true;
      cl.add(upper);
      const lower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.11, 0.3)), crabBellyMat);
      lower.position.set(side * 0.04, -0.06, 0.36);
      cl.add(lower);
      return cl;
    };
    const leftClaw = buildClaw(-1);
    const rightClaw = buildClaw(1);
    bodyGroup.add(leftClaw, rightClaw);

    // 6 scuttling side legs
    const legs: THREE.Mesh[] = [];
    for (const side of [-1, 1] as const) {
      for (const lz of [-0.24, 0, 0.22]) {
        const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.08, 0.09)), crabRedMat);
        leg.position.set(side * 0.68, 0.14, lz);
        leg.rotation.z = side * -0.45;
        cg.add(leg);
        legs.push(leg);
      }
    }

    group.add(cg);
    return {
      def,
      group: cg,
      bodyGroup,
      leftClaw,
      rightClaw,
      legs,
      x: def.x,
      y: def.y,
      z: def.z,
      alive: true,
      phase: def.phase ?? 0,
    };
  });

  // --- BOSSES: 8 UNIQUE ROYAL KINGS (Levels 3, 5, 7, 9, 11, 13, 15, and Final Dragon on Level 17!) ---
  let boss: BossRuntime | null = null;
  if (level.boss) {
    const bd = level.boss;
    const kind: BossKind = bd.kind ?? 'dragon_king';
    const bg = new THREE.Group();
    bg.position.set(bd.x, bd.y, bd.z);
    const bodyGroup = new THREE.Group();
    bg.add(bodyGroup);

    const bossGoldMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xffd042, roughness: 0.2, metalness: 0.88 })
    );
    const royalCapeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xc92a3f, roughness: 0.72, side: THREE.DoubleSide })
    );

    const addRoyalCrown = (parent: THREE.Object3D, y: number, z: number, scale = 1.0): THREE.Mesh => {
      const crown = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.46 * scale, 0.4 * scale, 0.42 * scale, 8)),
        bossGoldMat
      );
      crown.position.set(0, y, z);
      parent.add(crown);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const point = new THREE.Mesh(
          trackGeo(new THREE.ConeGeometry(0.11 * scale, 0.32 * scale, 6)),
          bossGoldMat
        );
        point.position.set(Math.cos(a) * 0.38 * scale, 0.28 * scale, Math.sin(a) * 0.38 * scale);
        crown.add(point);
      }
      return crown;
    };

    let bodyMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x4b2b7a, roughness: 0.42, metalness: 0.14 })
    );
    let eyeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffc83b,
        emissive: 0xff6e14,
        emissiveIntensity: 0.75,
        roughness: 0.15,
      })
    );
    let leftWing: THREE.Group | null = null;
    let rightWing: THREE.Group | null = null;
    let tailPivot: THREE.Group | null = null;
    let leftArm: THREE.Group | null = null;
    let rightArm: THREE.Group | null = null;
    const legs: THREE.Group[] = [];
    let crownMesh!: THREE.Mesh;
    let shockColor = 0xff8a24;
    let orbColor = 0xff6e14;
    let hitRadius = 1.95;
    let stompHeight = 1.55;
    let defeatScore = 1500;

    if (kind === 'beetle_king') {
      // LEVEL 3: REY ESCARABAJO (Giant emerald-gold armored beetle with golden horn & crown)
      bodyMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x1e8f65, roughness: 0.22, metalness: 0.45 })
      );
      const bellyMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x2c3442, roughness: 0.6 })
      );
      eyeMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xff5a5f, emissive: 0xd92638, emissiveIntensity: 0.8 })
      );
      shockColor = 0x3ef09a;
      orbColor = 0x42e88b;
      hitRadius = 1.85;
      stompHeight = 1.25;
      defeatScore = 1000;

      const shell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.18, 22, 16)), bodyMat);
      shell.scale.set(1.12, 0.82, 1.32);
      shell.position.set(0, 1.05, 0);
      shell.castShadow = true;
      bodyGroup.add(shell);

      const under = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.95, 1.05, 0.46, 16)), bellyMat);
      under.position.set(0, 0.52, 0);
      bodyGroup.add(under);

      const goldTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.1, 0.09, 10, 24)), bossGoldMat);
      goldTrim.rotation.x = Math.PI / 2;
      goldTrim.position.set(0, 0.9, 0);
      goldTrim.scale.set(1.12, 1.3, 1);
      bodyGroup.add(goldTrim);

      // Curved golden rhinoceros horn
      const horn = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 1.15, 8)), bossGoldMat);
      horn.rotation.x = Math.PI * 0.34;
      horn.position.set(0, 1.35, 1.48);
      horn.castShadow = true;
      bodyGroup.add(horn);

      for (const side of [-1, 1] as const) {
        const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.2, 12, 10)), eyeMat);
        eye.position.set(side * 0.48, 0.96, 1.22);
        bodyGroup.add(eye);
      }

      // 6 heavy armored legs
      for (const side of [-1, 1] as const) {
        for (const lz of [-0.65, 0, 0.65]) {
          const lp = new THREE.Group();
          lp.position.set(side * 1.12, 0.52, lz);
          const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.24, 0.24)), bellyMat);
          leg.position.set(side * 0.16, -0.18, 0);
          leg.rotation.z = side * -0.58;
          leg.castShadow = true;
          lp.add(leg);
          bodyGroup.add(lp);
          legs.push(lp);
        }
      }

      crownMesh = addRoyalCrown(bodyGroup, 2.08, 0.12, 1.1);
    } else if (kind === 'frog_king') {
      // LEVEL 5: REY SAPO (Giant royal jade-gold toad with puffed golden throat sac!)
      bodyMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x3eb349, roughness: 0.35, metalness: 0.08 })
      );
      const throatMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xffe07a, roughness: 0.52 })
      );
      const wartMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x2a7a34, roughness: 0.65 })
      );
      eyeMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xffd147, emissive: 0xff9f1a, emissiveIntensity: 0.65 })
      );
      shockColor = 0x73f059;
      orbColor = 0x8eff5a;
      hitRadius = 1.9;
      stompHeight = 1.38;
      defeatScore = 1100;

      const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.22, 22, 18)), bodyMat);
      body.scale.set(1.18, 0.92, 1.08);
      body.position.set(0, 1.08, 0);
      body.castShadow = true;
      bodyGroup.add(body);

      const sac = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.82, 18, 14)), throatMat);
      sac.scale.set(1.06, 0.72, 0.9);
      sac.position.set(0, 0.76, 0.72);
      bodyGroup.add(sac);

      for (const [wx, wy, wz] of [
        [-0.78, 1.48, -0.35],
        [0.82, 1.42, -0.25],
        [0.12, 1.66, -0.68],
      ]) {
        const wart = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.2, 10, 8)), wartMat);
        wart.position.set(wx, wy, wz);
        bodyGroup.add(wart);
      }

      // Bulbous royal eyes + angry brows
      for (const side of [-1, 1] as const) {
        const bump = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.42, 14, 12)), bodyMat);
        bump.position.set(side * 0.66, 1.88, 0.44);
        bodyGroup.add(bump);
        const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.26, 12, 10)), eyeMat);
        eye.position.set(side * 0.66, 1.92, 0.72);
        bodyGroup.add(eye);
        const pupil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.09, 0.08)), pupilMat);
        pupil.position.set(side * 0.66, 1.92, 0.95);
        bodyGroup.add(pupil);
      }

      // Muscular hind legs
      for (const side of [-1, 1] as const) {
        const lp = new THREE.Group();
        lp.position.set(side * 1.18, 0.6, -0.2);
        const thigh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.56, 14, 10)), bodyMat);
        thigh.scale.set(0.85, 0.95, 1.3);
        thigh.castShadow = true;
        lp.add(thigh);
        const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.16, 0.88)), throatMat);
        foot.position.set(side * 0.12, -0.45, 0.35);
        lp.add(foot);
        bodyGroup.add(lp);
        legs.push(lp);
      }

      crownMesh = addRoyalCrown(bodyGroup, 2.26, 0.16, 1.12);
    } else if (kind === 'bee_queen') {
      // LEVEL 7: REINA ABEJA (Majestic hovering royal queen bee with honey orbs & golden wings!)
      bodyMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xffc824, roughness: 0.28, metalness: 0.18 })
      );
      const stripeMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x241c24, roughness: 0.48, metalness: 0.15 })
      );
      const wingMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfff5c2,
          emissive: 0xffc842,
          emissiveIntensity: 0.22,
          roughness: 0.12,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
        })
      );
      eyeMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xff6b24, emissive: 0xff4500, emissiveIntensity: 0.95 })
      );
      shockColor = 0xffcf33;
      orbColor = 0xffb319;
      hitRadius = 1.9;
      stompHeight = 1.65;
      defeatScore = 1200;

      // Striped royal abdomen + thorax
      const thorax = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.95, 22, 16)), bodyMat);
      thorax.scale.set(1.02, 0.95, 1.25);
      thorax.position.set(0, 1.55, 0.18);
      thorax.castShadow = true;
      bodyGroup.add(thorax);

      const abdomen = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.88, 20, 14)), bodyMat);
      abdomen.scale.set(0.94, 0.88, 1.38);
      abdomen.position.set(0, 1.4, -0.92);
      abdomen.castShadow = true;
      bodyGroup.add(abdomen);

      for (const sz of [-0.45, -0.92, -1.35]) {
        const band = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.76, 0.14, 8, 22)), stripeMat);
        band.position.set(0, 1.42, sz);
        band.scale.set(1.0, 0.92, 0.8);
        bodyGroup.add(band);
      }

      // Royal velvet collar + sharp golden stinger
      const collar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.72, 0.15, 10, 20)), royalCapeMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 1.88, 0.52);
      bodyGroup.add(collar);

      const stinger = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.95, 8)), stripeMat);
      stinger.rotation.x = -Math.PI * 0.52;
      stinger.position.set(0, 1.26, -2.02);
      bodyGroup.add(stinger);

      // Regal head + antennae + blazing amber eyes
      const head = new THREE.Group();
      head.position.set(0, 2.02, 1.05);
      bodyGroup.add(head);
      const cranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.58, 18, 14)), stripeMat);
      cranium.scale.set(1.06, 0.95, 1.0);
      cranium.castShadow = true;
      head.add(cranium);

      for (const side of [-1, 1] as const) {
        const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.2, 12, 10)), eyeMat);
        eye.position.set(side * 0.28, 0.08, 0.44);
        head.add(eye);
        const brow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.08, 0.1)), bodyMat);
        brow.position.set(side * 0.28, 0.26, 0.48);
        brow.rotation.z = side * 0.34;
        head.add(brow);
        const ant = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.04, 0.55, 6)), stripeMat);
        ant.position.set(side * 0.24, 0.62, 0.24);
        ant.rotation.x = 0.45;
        ant.rotation.z = side * -0.26;
        head.add(ant);
        const antTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 8)), bossGoldMat);
        antTip.position.set(side * 0.32, 0.85, 0.36);
        head.add(antTip);
      }

      const buildQueenWing = (side: -1 | 1): THREE.Group => {
        const wg = new THREE.Group();
        wg.position.set(side * 0.62, 2.25, -0.1);
        const main = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.86, 14, 10)), wingMat);
        main.scale.set(1.38, 0.08, 0.72);
        main.position.set(side * 0.92, 0.12, -0.1);
        wg.add(main);
        const sub = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.55, 12, 8)), wingMat);
        sub.scale.set(1.15, 0.08, 0.58);
        sub.position.set(side * 0.68, -0.05, -0.62);
        wg.add(sub);
        return wg;
      };
      leftWing = buildQueenWing(-1);
      rightWing = buildQueenWing(1);
      bodyGroup.add(leftWing, rightWing);

      crownMesh = addRoyalCrown(head, 0.72, 0.02, 1.05);
    } else if (kind === 'crab_king') {
      // LEVEL 9: REY CANGREJO (Giant armored coral-crimson king crab with massive snapping claws!)
      bodyMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xe64535, roughness: 0.28, metalness: 0.22 })
      );
      const bellyMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xffd7b0, roughness: 0.58 })
      );
      eyeMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xffe44d, emissive: 0xff9f1a, emissiveIntensity: 0.85 })
      );
      shockColor = 0xff6b4a;
      orbColor = 0xff5a3d;
      hitRadius = 2.02;
      stompHeight = 1.42;
      defeatScore = 1300;

      const shell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.28, 22, 16)), bodyMat);
      shell.scale.set(1.3, 0.78, 0.98);
      shell.position.set(0, 1.02, 0);
      shell.castShadow = true;
      bodyGroup.add(shell);

      const under = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.1, 18, 12)), bellyMat);
      under.scale.set(1.2, 0.48, 0.9);
      under.position.set(0, 0.62, 0.12);
      bodyGroup.add(under);

      const goldRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.25, 0.1, 10, 26)), bossGoldMat);
      goldRim.rotation.x = Math.PI / 2;
      goldRim.scale.set(1.22, 0.95, 1);
      goldRim.position.set(0, 0.92, 0);
      bodyGroup.add(goldRim);

      // Tall angry eyestalks
      for (const side of [-1, 1] as const) {
        const stalk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 0.66, 8)), bodyMat);
        stalk.position.set(side * 0.56, 1.72, 0.58);
        bodyGroup.add(stalk);
        const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 12, 10)), eyeMat);
        eye.position.set(side * 0.56, 2.08, 0.62);
        bodyGroup.add(eye);
        const pupil = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 8, 8)), pupilMat);
        pupil.position.set(side * 0.56, 2.08, 0.82);
        bodyGroup.add(pupil);
      }

      // Massive articulated snapping claws (controlled via leftArm/rightArm!)
      const buildKingClaw = (side: -1 | 1): THREE.Group => {
        const arm = new THREE.Group();
        arm.position.set(side * 1.56, 1.02, 0.48);
        const joint = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 12, 10)), bodyMat);
        arm.add(joint);
        const bridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.36, 0.85)), bodyMat);
        bridge.position.set(side * 0.12, 0.08, 0.42);
        bridge.castShadow = true;
        arm.add(bridge);
        const upper = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.56, 14, 12)), bodyMat);
        upper.scale.set(0.88, 0.65, 1.28);
        upper.position.set(side * 0.16, 0.24, 0.98);
        upper.castShadow = true;
        arm.add(upper);
        const lower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.24, 0.72)), bellyMat);
        lower.position.set(side * 0.16, -0.14, 0.96);
        arm.add(lower);
        const goldBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.32, 0.055, 8, 16)), bossGoldMat);
        goldBand.position.set(side * 0.12, 0.08, 0.56);
        arm.add(goldBand);
        return arm;
      };
      leftArm = buildKingClaw(-1);
      rightArm = buildKingClaw(1);
      bodyGroup.add(leftArm, rightArm);

      // 6 heavy armored side legs
      for (const side of [-1, 1] as const) {
        for (const lz of [-0.55, 0, 0.55]) {
          const lp = new THREE.Group();
          lp.position.set(side * 1.48, 0.62, lz);
          const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.22, 0.22)), bodyMat);
          leg.position.set(side * 0.24, -0.22, 0);
          leg.rotation.z = side * -0.58;
          leg.castShadow = true;
          lp.add(leg);
          bodyGroup.add(lp);
          legs.push(lp);
        }
      }

      crownMesh = addRoyalCrown(bodyGroup, 2.08, 0.1, 1.22);
    } else if (kind === 'chicken_king') {
      // LEVEL 11: REY GALLINA (Giant jet-black evil rooster king with blazing yellow eyes & crimson crown-comb!)
      bodyMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x1b1c24, roughness: 0.52, metalness: 0.16 })
      );
      const wingMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x2f313f, roughness: 0.58, metalness: 0.12 })
      );
      const beakMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xff9b21, roughness: 0.34 })
      );
      const combMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xe62b3b, roughness: 0.38 })
      );
      eyeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffe433,
          emissive: 0xffc800,
          emissiveIntensity: 1.2,
          roughness: 0.14,
        })
      );
      shockColor = 0xffd02b;
      orbColor = 0xffc419;
      hitRadius = 1.98;
      stompHeight = 1.62;
      defeatScore = 1400;

      // Plump imposing black rooster body
      const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.16, 22, 18)), bodyMat);
      body.scale.set(1.02, 1.0, 1.18);
      body.position.set(0, 1.38, 0);
      body.castShadow = true;
      bodyGroup.add(body);

      // Regal crimson cape draped behind
      const cape = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.7, 1.3, 1.48, 14, 1, true, Math.PI * 0.65, Math.PI * 0.7)),
        royalCapeMat
      );
      cape.position.set(0, 1.46, -0.35);
      cape.rotation.x = 0.42;
      bodyGroup.add(cape);

      // Fierce head group
      const head = new THREE.Group();
      head.position.set(0, 2.38, 0.52);
      bodyGroup.add(head);

      const cranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.7, 18, 14)), bodyMat);
      cranium.castShadow = true;
      head.add(cranium);

      // Tall jagged crimson comb fanning cleanly behind the golden crown (zero clipping)
      for (const [cz, cy, cr, rotX] of [
        [-0.36, 0.62, 0.15, -0.22],
        [-0.54, 0.45, 0.14, -0.52],
        [-0.64, 0.24, 0.12, -0.82],
      ]) {
        const comb = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(cr, cr * 2.4, 6)), combMat);
        comb.position.set(0, cy, cz);
        comb.rotation.x = rotX;
        head.add(comb);
      }

      // Glowing furious yellow eyes + crimson brows
      for (const side of [-1, 1] as const) {
        const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 12, 10)), eyeMat);
        eye.scale.set(1.15, 0.9, 0.75);
        eye.position.set(side * 0.34, 0.08, 0.56);
        head.add(eye);
        const slit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.18, 0.06)), pupilMat);
        slit.position.set(side * 0.34, 0.08, 0.68);
        head.add(slit);
        const brow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.09, 0.12)), combMat);
        brow.position.set(side * 0.34, 0.28, 0.58);
        brow.rotation.z = side * 0.38;
        head.add(brow);
      }

      // Giant sharp beak & crimson wattle
      const beak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.66, 6)), beakMat);
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, -0.06, 0.86);
      head.add(beak);
      const wattle = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 10, 8)), combMat);
      wattle.scale.set(0.75, 1.35, 0.82);
      wattle.position.set(0, -0.34, 0.66);
      head.add(wattle);

      // Giant flapping black wings
      const buildRoosterWing = (side: -1 | 1): THREE.Group => {
        const wg = new THREE.Group();
        wg.position.set(side * 1.0, 1.56, -0.05);
        const wm = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.72, 14, 10)), wingMat);
        wm.scale.set(0.45, 0.85, 1.3);
        wm.position.set(side * 0.22, -0.18, -0.08);
        wm.castShadow = true;
        wg.add(wm);
        return wg;
      };
      leftWing = buildRoosterWing(-1);
      rightWing = buildRoosterWing(1);
      bodyGroup.add(leftWing, rightWing);

      // Spiky giant tail fan
      tailPivot = new THREE.Group();
      tailPivot.position.set(0, 1.62, -1.12);
      for (const [rx, ry, ang] of [
        [-0.36, 0.42, 0.42],
        [0, 0.62, 0],
        [0.36, 0.42, -0.42],
      ]) {
        const f = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 1.15, 7)), wingMat);
        f.position.set(rx, ry, -0.25);
        f.rotation.x = -0.62;
        f.rotation.z = ang;
        tailPivot.add(f);
      }
      bodyGroup.add(tailPivot);

      // Sturdy clawed orange legs
      for (const side of [-1, 1] as const) {
        const lp = new THREE.Group();
        lp.position.set(side * 0.42, 0.62, 0.08);
        const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.1, 0.56, 8)), beakMat);
        leg.position.y = -0.24;
        lp.add(leg);
        const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.12, 0.58)), beakMat);
        foot.position.set(0, -0.54, 0.16);
        lp.add(foot);
        bodyGroup.add(lp);
        legs.push(lp);
      }

      crownMesh = addRoyalCrown(head, 0.74, 0.14, 0.88);
    } else if (kind === 'wolf_king') {
      // LEVEL 15: REY LOBO / REY LOBO SUPREMO (stronger: true -> larger obsidian-crimson alpha!)
      const isSupreme = Boolean(bd.stronger);
      bodyMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: isSupreme ? 0x261d2e : 0x4b556b,
          roughness: isSupreme ? 0.5 : 0.62,
          metalness: isSupreme ? 0.22 : 0.1,
        })
      );
      const ruffMat = trackMat(
        new THREE.MeshStandardMaterial({ color: isSupreme ? 0xdfd3d9 : 0xcbd4e0, roughness: 0.75 })
      );
      eyeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: isSupreme ? 0xff4252 : 0xffb830,
          emissive: isSupreme ? 0xff1e38 : 0xff4518,
          emissiveIntensity: isSupreme ? 1.25 : 0.95,
        })
      );
      shockColor = isSupreme ? 0xff2b45 : 0xff5a52;
      orbColor = isSupreme ? 0xff3b2f : 0xff6e2b;
      hitRadius = isSupreme ? 2.08 : 1.92;
      stompHeight = isSupreme ? 1.62 : 1.5;
      defeatScore = isSupreme ? 1400 : 1200;

      const torso = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.68, 1.25, 12, 16)), bodyMat);
      torso.rotation.x = Math.PI / 2;
      torso.position.set(0, 1.3, -0.05);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const ruff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.76, 18, 14)), ruffMat);
      ruff.scale.set(1.06, 1.1, 0.92);
      ruff.position.set(0, 1.36, 0.64);
      bodyGroup.add(ruff);

      const cape = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.65, 1.25, 1.45, 14, 1, true, Math.PI * 0.65, Math.PI * 0.7)),
        royalCapeMat
      );
      cape.position.set(0, 1.45, -0.35);
      cape.rotation.x = 0.68;
      bodyGroup.add(cape);

      const head = new THREE.Group();
      head.position.set(0, 1.9, 1.05);
      bodyGroup.add(head);
      const skull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.62, 18, 14)), bodyMat);
      skull.scale.set(1.06, 0.95, 1.1);
      skull.castShadow = true;
      head.add(skull);
      const snout = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.36, 0.76)), ruffMat);
      snout.position.set(0, -0.14, 0.62);
      head.add(snout);
      const nose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 12, 10)), wolfNoseMat);
      nose.position.set(0, -0.02, 0.98);
      head.add(nose);

      for (const side of [-1, 1] as const) {
        const ear = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.64, 7)), wolfDarkMat);
        ear.position.set(side * 0.36, 0.68, -0.08);
        ear.rotation.z = side * -0.22;
        head.add(ear);
        const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 12, 10)), eyeMat);
        eye.position.set(side * 0.28, 0.16, 0.5);
        head.add(eye);
        const fang = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.065, 0.22, 6)), wolfFangMat);
        fang.rotation.x = Math.PI;
        fang.position.set(side * 0.17, -0.34, 0.82);
        head.add(fang);
      }

      for (const [lx, lz] of [
        [-0.44, 0.58],
        [0.44, 0.58],
        [-0.44, -0.58],
        [0.44, -0.58],
      ]) {
        const lp = new THREE.Group();
        lp.position.set(lx, 0.76, lz);
        const limb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.76, 0.34)), bodyMat);
        limb.position.y = -0.36;
        limb.castShadow = true;
        lp.add(limb);
        bodyGroup.add(lp);
        legs.push(lp);
      }

      tailPivot = new THREE.Group();
      tailPivot.position.set(0, 1.28, -0.95);
      const tailMesh = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.26, 1.15, 8)), ruffMat);
      tailMesh.rotation.x = -Math.PI * 0.38;
      tailMesh.position.set(0, 0.2, -0.5);
      tailPivot.add(tailMesh);
      bodyGroup.add(tailPivot);

      crownMesh = addRoyalCrown(head, 0.74, -0.02, isSupreme ? 1.08 : 0.96);
      if (isSupreme) {
        bodyGroup.scale.setScalar(1.12);
      }
    } else if (kind === 'golem_king') {
      // LEVEL 13: REY GÓLEM (Colossal amethyst-cyan crystal titan with giant slam fists!)
      bodyMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x4b426b, roughness: 0.7, metalness: 0.2 })
      );
      eyeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x3ef0e4,
          emissive: 0x20d6ff,
          emissiveIntensity: 0.95,
          roughness: 0.15,
        })
      );
      shockColor = 0x52f2ff;
      orbColor = 0x9b59ff;
      hitRadius = 2.0;
      stompHeight = 1.65;
      defeatScore = 1350;

      for (const side of [-1, 1] as const) {
        const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.82, 0.64)), bodyMat);
        leg.position.set(side * 0.52, 0.41, 0);
        leg.castShadow = true;
        bodyGroup.add(leg);
      }

      const torso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.78, 1.48, 1.12)), bodyMat);
      torso.position.set(0, 1.46, 0);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const core = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.45, 0)), eyeMat);
      core.scale.set(0.95, 1.3, 0.6);
      core.position.set(0, 1.5, 0.56);
      bodyGroup.add(core);

      const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.12, 0.78, 0.92)), bodyMat);
      head.position.set(0, 2.48, 0.08);
      head.castShadow = true;
      bodyGroup.add(head);

      const mossTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.18, 0.96)), mossMat);
      mossTop.position.set(0, 2.86, 0.08);
      bodyGroup.add(mossTop);

      for (const side of [-1, 1] as const) {
        const eye = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.12, 0.1)), eyeMat);
        eye.position.set(side * 0.28, 2.48, 0.54);
        bodyGroup.add(eye);
      }

      const buildKingArm = (side: -1 | 1): THREE.Group => {
        const arm = new THREE.Group();
        arm.position.set(side * 1.18, 2.02, 0);
        const shoulder = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.46, 12, 10)), bodyMat);
        arm.add(shoulder);
        const forearm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 1.05, 0.62)), bodyMat);
        forearm.position.set(side * 0.08, -0.74, 0.12);
        forearm.castShadow = true;
        arm.add(forearm);
        const fist = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.68, 0.76)), bodyMat);
        fist.position.set(side * 0.12, -1.32, 0.16);
        fist.castShadow = true;
        arm.add(fist);
        const gem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.2, 0)), eyeMat);
        gem.position.set(side * 0.12, -1.32, 0.56);
        arm.add(gem);
        return arm;
      };
      leftArm = buildKingArm(-1);
      rightArm = buildKingArm(1);
      bodyGroup.add(leftArm, rightArm);

      crownMesh = addRoyalCrown(bodyGroup, 3.22, 0.08, 1.2);
    } else {
      // LEVEL 17 FINAL BOSS: REY DRAGÓN DE LAS NUBES
      const bellyMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf7cf6c, roughness: 0.48, metalness: 0.08 })
      );
      const wingMembraneMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe64a5b,
          emissive: 0x801a28,
          emissiveIntensity: 0.2,
          roughness: 0.55,
          side: THREE.DoubleSide,
        })
      );
      const flameMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xff8a24,
          emissive: 0xff4500,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );

      const torso = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.12, 22, 18)), bodyMat);
      torso.scale.set(1.02, 1.15, 0.95);
      torso.position.set(0, 1.45, 0);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const belly = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.88, 18, 14)), bellyMat);
      belly.scale.set(0.92, 1.12, 0.72);
      belly.position.set(0, 1.38, 0.48);
      bodyGroup.add(belly);

      const cape = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.75, 1.25, 1.7, 14, 1, true, Math.PI * 0.65, Math.PI * 0.7)),
        royalCapeMat
      );
      cape.position.set(0, 1.48, -0.2);
      cape.rotation.x = 0.24;
      cape.castShadow = true;
      bodyGroup.add(cape);

      for (const side of [-1, 1] as const) {
        const foot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.42, 14, 12)), bodyMat);
        foot.scale.set(0.95, 0.7, 1.35);
        foot.position.set(side * 0.66, 0.28, 0.16);
        foot.castShadow = true;
        bodyGroup.add(foot);
        for (const cx of [-0.16, 0, 0.16]) {
          const claw = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.085, 0.28, 6)), bossGoldMat);
          claw.rotation.x = Math.PI * 0.48;
          claw.position.set(side * 0.66 + cx, 0.14, 0.68);
          bodyGroup.add(claw);
        }
      }

      const head = new THREE.Group();
      head.position.set(0, 2.7, 0.48);
      bodyGroup.add(head);

      const skull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.78, 20, 16)), bodyMat);
      skull.scale.set(1.06, 0.94, 1.12);
      skull.castShadow = true;
      head.add(skull);

      const snout = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.5, 0.88)), bodyMat);
      snout.position.set(0, -0.14, 0.68);
      snout.castShadow = true;
      head.add(snout);

      const jaw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 0.22, 0.76)), bellyMat);
      jaw.position.set(0, -0.4, 0.64);
      head.add(jaw);

      for (const side of [-1, 1] as const) {
        const nostril = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 8, 8)), flameMat);
        nostril.position.set(side * 0.22, 0.08, 1.04);
        head.add(nostril);
        const fang = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.26, 6)), wolfFangMat);
        fang.rotation.x = Math.PI;
        fang.position.set(side * 0.28, -0.34, 0.92);
        head.add(fang);
        const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 12, 10)), eyeMat);
        eye.position.set(side * 0.36, 0.22, 0.62);
        head.add(eye);
        const slit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.18, 0.05)), pupilMat);
        slit.position.set(side * 0.36, 0.22, 0.79);
        head.add(slit);
        const brow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.1, 0.14)), wolfDarkMat);
        brow.position.set(side * 0.36, 0.39, 0.66);
        brow.rotation.z = side * 0.36;
        head.add(brow);
        const horn = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.78, 8)), bossGoldMat);
        horn.position.set(side * 0.52, 0.68, -0.22);
        horn.rotation.z = side * -0.42;
        horn.rotation.x = -0.45;
        horn.castShadow = true;
        head.add(horn);
      }

      crownMesh = addRoyalCrown(head, 0.78, 0.05, 1.0);

      const buildDragonWing = (side: -1 | 1): THREE.Group => {
        const wing = new THREE.Group();
        wing.position.set(side * 0.92, 1.9, -0.25);
        const spar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 0.18, 0.18)), bodyMat);
        spar.position.set(side * 0.72, 0.25, 0);
        spar.rotation.z = side * 0.34;
        wing.add(spar);
        const mem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.95, 0.08)), wingMembraneMat);
        mem.position.set(side * 0.78, -0.1, -0.05);
        mem.rotation.z = side * 0.18;
        wing.add(mem);
        return wing;
      };
      leftWing = buildDragonWing(-1);
      rightWing = buildDragonWing(1);
      bodyGroup.add(leftWing, rightWing);

      tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.92, -0.82);
      const tailBody = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.36, 1.65, 10)), bodyMat);
      tailBody.rotation.x = -Math.PI * 0.42;
      tailBody.position.set(0, 0.12, -0.78);
      tailPivot.add(tailBody);
      const tailFlame = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.32, 0)), flameMat);
      tailFlame.position.set(0, 0.38, -1.6);
      tailPivot.add(tailFlame);
      bodyGroup.add(tailPivot);
    }

    // Shared expanding shockwave ring in world space on the boss arena floor
    const bShockMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: shockColor,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const shockRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.75, 1.0, 40)), bShockMat);
    shockRing.rotation.x = -Math.PI / 2;
    shockRing.position.set(bd.x, bd.y + 0.14, bd.z);
    shockRing.visible = false;
    group.add(shockRing);

    // Pool of 3 glowing boss projectile orbs tinted per king!
    const orbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: orbColor,
        emissive: orbColor,
        emissiveIntensity: 0.85,
        roughness: 0.2,
      })
    );
    const fireballGeo = trackGeo(new THREE.SphereGeometry(0.44, 14, 12));
    const fireballs: BossFireball[] = Array.from({ length: 3 }, () => {
      const mesh = new THREE.Mesh(fireballGeo, orbMat);
      mesh.visible = false;
      group.add(mesh);
      return { mesh, active: false, x: 0, y: 0, z: 0, vx: 0, vz: 0, life: 0 };
    });

    group.add(bg);
    boss = {
      def: bd,
      kind,
      group: bg,
      bodyGroup,
      leftWing,
      rightWing,
      tailPivot,
      leftArm,
      rightArm,
      legs,
      crownMesh,
      bodyMat,
      eyeMat,
      shockRing,
      shockRingMat: bShockMat,
      fireballs,
      x: bd.x,
      y: bd.y,
      z: bd.z,
      hp: bd.maxHp,
      maxHp: bd.maxHp,
      active: false,
      defeated: false,
      state: 'idle',
      stateTimer: 0.9,
      nextAttack:
        kind === 'beetle_king' || kind === 'wolf_king' || kind === 'chicken_king' || kind === 'crab_king'
          ? 'slam'
          : 'fire',
      chargeDirX: 0,
      chargeDirZ: 1,
      hurtTimer: 0,
      shockRadius: 1.0,
      shockActive: false,
      shockOriginX: bd.x,
      shockOriginZ: bd.z,
      phaseAngle: 0,
      wingPhase: 0,
      jumpY: 0,
      defeatAnim: 0,
      hitRadius,
      stompHeight,
      orbColor,
      defeatScore,
    };
  }

  // --- ROLLING BARREL TRACKS ---
  const barrelWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa4622d, roughness: 0.78 })
  );
  const barrels: BarrelRuntime[] = [];
  const laneGeo = trackGeo(new THREE.BoxGeometry(1.15, 0.04, 1));
  const laneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe25747,
      roughness: 0.8,
      transparent: true,
      opacity: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );

  for (const track of level.barrelTracks) {
    // Painted subtle warning lane along track
    const dx = track.endX - track.startX;
    const dz = track.endZ - track.startZ;
    const dist = Math.hypot(dx, dz);
    const lane = new THREE.Mesh(laneGeo, laneMat);
    lane.scale.set(1, 1, dist);
    lane.position.set(
      (track.startX + track.endX) / 2,
      track.startY + 0.025,
      (track.startZ + track.endZ) / 2
    );
    lane.rotation.y = Math.atan2(dx, dz);
    group.add(lane);

    // Barrel mesh
    const br = new THREE.Group();
    const cyl = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.56, 0.56, 1.05, 16)),
      barrelWoodMat
    );
    cyl.rotation.z = Math.PI / 2;
    cyl.castShadow = true;
    br.add(cyl);
    for (const bx of [-0.36, 0.36]) {
      const hoop = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.565, 0.055, 8, 18)),
        ironMat
      );
      hoop.rotation.y = Math.PI / 2;
      hoop.position.x = bx;
      br.add(hoop);
    }
    group.add(br);
    const initProgress = ((track.phase ?? 0) / track.interval) % 1;
    barrels.push({
      track,
      mesh: br,
      progress: initProgress,
      x: track.startX,
      y: track.startY + 0.56,
      z: track.startZ,
    });
  }

  // --- SWINGING PENDULUMS ---
  const pendulums: PendulumRuntime[] = level.pendulums.map((def) => {
    const gantry = new THREE.Group();
    gantry.position.set(def.x, def.y, def.z);
    // Support beam above bridge
    const beam = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.8, 0.42, 0.48)),
      woodMat
    );
    gantry.add(beam);
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.42, def.length + 0.9, 0.42)),
        woodMat
      );
      pillar.position.set(side * 3.3, -(def.length + 0.9) / 2, 0);
      pillar.castShadow = true;
      gantry.add(pillar);
    }

    const pivot = new THREE.Group();
    const rod = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08, 0.08, def.length, 10)),
      ironMat
    );
    rod.position.y = -def.length / 2;
    pivot.add(rod);

    const head = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.68, 0.68, 0.72, 16)),
      warnMat
    );
    head.rotation.x = Math.PI / 2;
    head.position.y = -def.length;
    head.castShadow = true;
    pivot.add(head);

    const capRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.69, 0.06, 8, 18)),
      goldTrimMat
    );
    capRim.position.y = -def.length;
    pivot.add(capRim);

    gantry.add(pivot);
    group.add(gantry);
    return {
      def,
      pivot,
      headWorldPos: new THREE.Vector3(def.x, def.y - def.length, def.z),
      angle: 0,
    };
  });

  // --- POP-UP SPIKE BLOCKS (clear amber windup telegraph!) ---
  const spikeBlocks: SpikeBlockRuntime[] = level.spikeBlocks.map((def) => {
    const baseG = new THREE.Group();
    baseG.position.set(def.x, def.y, def.z);
    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.9, 0.24, 1.9)),
      ironMat
    );
    plinth.position.y = 0.12;
    baseG.add(plinth);

    const warningRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffa726,
        emissive: 0xff8000,
        emissiveIntensity: 0.2,
        roughness: 0.4,
      })
    );
    const frame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.02, 0.08, 2.02)),
      warningRingMat
    );
    frame.position.y = 0.22;
    baseG.add(frame);

    const spikeGroup = new THREE.Group();
    const coneGeo = trackGeo(new THREE.ConeGeometry(0.28, 1.0, 6));
    const steelMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe6eaf0, roughness: 0.22, metalness: 0.88 })
    );
    for (const [sx, sz] of [
      [-0.45, -0.45],
      [0.45, -0.45],
      [-0.45, 0.45],
      [0.45, 0.45],
    ]) {
      const sp = new THREE.Mesh(coneGeo, steelMat);
      sp.position.set(sx, 0.5, sz);
      sp.castShadow = true;
      spikeGroup.add(sp);
    }
    baseG.add(spikeGroup);
    group.add(baseG);
    return { def, spikeGroup, warningRingMat, active: false, heightOffset: 0 };
  });

  // --- SWEEPING WINDMILLS ---
  const windmills: WindmillRuntime[] = level.windmills.map((def) => {
    const wg = new THREE.Group();
    wg.position.set(def.x, def.y, def.z);
    const hub = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.75, 0.9, 1.4, 16)),
      goldTrimMat
    );
    hub.position.y = 0.7;
    hub.castShadow = true;
    wg.add(hub);

    const rotor = new THREE.Group();
    rotor.position.y = 0.62;
    const count = def.blades ?? 4;
    for (let i = 0; i < count; i++) {
      const arm = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.42, 0.42, def.radius)),
        warnMat
      );
      const a = (i / count) * Math.PI * 2;
      arm.position.set(Math.sin(a) * (def.radius * 0.5), 0, Math.cos(a) * (def.radius * 0.5));
      arm.rotation.y = a;
      arm.castShadow = true;
      rotor.add(arm);
    }
    wg.add(rotor);
    group.add(wg);
    return { def, rotor, angle: 0 };
  });

  // --- GRAND GOLDEN GOAL ARCH ---
  const goalG = new THREE.Group();
  goalG.position.set(level.goal.x, level.goal.y, level.goal.z);
  const archSpan = 5.4;
  for (const side of [-1, 1]) {
    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.1, 0.8, 1.1)),
      stoneMat
    );
    plinth.position.set(side * (archSpan / 2), 0.4, 0);
    const col = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.4, 4.4, 14)),
      goldTrimMat
    );
    col.position.set(side * (archSpan / 2), 2.8, 0);
    col.castShadow = true;
    const cap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.44, 14, 10)),
      goldTrimMat
    );
    cap.position.set(side * (archSpan / 2), 5.05, 0);
    goalG.add(plinth, col, cap);
  }
  const archTube = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(archSpan / 2, 0.28, 12, 32, Math.PI)),
    goldTrimMat
  );
  archTube.position.y = 4.6;
  archTube.castShadow = true;
  goalG.add(archTube);

  const bannerMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.goalChecker,
      roughness: 0.55,
      side: THREE.DoubleSide,
    })
  );
  const banner = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(archSpan - 0.6, 0.95)), bannerMat);
  banner.position.set(0, 4.15, 0.05);
  goalG.add(banner);

  // Sparkling star emblem atop the goal arch
  const crownHeart = new THREE.Mesh(
    trackGeo(createHeartGeometry(0.55)),
    heartMat
  );
  crownHeart.position.set(0, 7.65, 0);
  goalG.add(crownHeart);

  // Fluttering goal pennants
  const goalPennants: THREE.Mesh[] = [];
  const penMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe64848, roughness: 0.5, side: THREE.DoubleSide })
  );
  const penGeo = trackGeo(new THREE.ConeGeometry(0.35, 1.1, 3));
  penGeo.rotateZ(-Math.PI / 2);
  for (const side of [-1, 1]) {
    const pole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 1.6, 8)),
      goldTrimMat
    );
    pole.position.set(side * (archSpan / 2), 5.8, 0);
    const pen = new THREE.Mesh(penGeo, penMat);
    pen.position.set(side * (archSpan / 2) + side * 0.55, 6.2, 0);
    if (side === -1) pen.rotation.y = Math.PI;
    goalPennants.push(pen);
    goalG.add(pole, pen);
  }

  // Soft glowing victory zone circle on the ground
  const goalGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffd54f,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const goalGlow = new THREE.Mesh(trackGeo(new THREE.RingGeometry(1.75, 2.35, 32)), goalGlowMat);
  goalGlow.rotation.x = -Math.PI / 2;
  goalGlow.position.y = 0.09;
  goalG.add(goalGlow);

  if (level.hideGoalUntilBossDefeated) {
    goalG.visible = false;
    goalG.position.y = level.goal.y - 6.5;
  }
  group.add(goalG);

  // --- INSTANCED FLUFFY SKY CLOUDS (distant backdrop atmosphere!) ---
  const cloudPuffGeo = trackGeo(new THREE.SphereGeometry(1.0, 10, 8));
  const cloudMat = trackMat(
    new THREE.MeshStandardMaterial({
      color:
        theme === 'lava'
          ? 0x452222
          : theme === 'christmas'
            ? 0xf4f9ff
            : theme === 'halloween'
              ? 0x3b2259
              : theme === 'roman'
                ? 0xfffaf0
                : theme === 'egypt'
                  ? 0xfde6b0
                  : 0xffffff,
      roughness: 0.98,
      metalness: 0.0,
    })
  );
  const cloudCount = 102;
  const clouds = new THREE.InstancedMesh(cloudPuffGeo, cloudMat, cloudCount);
  clouds.frustumCulled = false;
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < 34; i++) {
    // Scatter 34 clusters of 3 puffs each flanking the sky path
    const side = i % 2 === 0 ? -1 : 1;
    const cx = side * (16 + ((i * 9.7) % 44));
    const cy = -8 + ((i * 6.3) % 24);
    const cz = 18 - i * 7.2;
    for (let p = 0; p < 3; p++) {
      const idx = i * 3 + p;
      const sc = 2.6 + ((idx * 1.1) % 2.4);
      dummy.position.set(cx + (p - 1) * 2.8, cy + (p === 1 ? 0.9 : 0), cz + (p - 1) * 0.8);
      dummy.scale.set(sc * 1.35, sc * 0.68, sc * 0.95);
      dummy.updateMatrix();
      clouds.setMatrixAt(idx, dummy.matrix);
      const bright = 0.93 + ((idx * 0.03) % 0.07);
      tint.setRGB(bright, bright, Math.min(1, bright + 0.02));
      clouds.setColorAt(idx, tint);
    }
  }
  clouds.instanceMatrix.needsUpdate = true;
  if (clouds.instanceColor) clouds.instanceColor.needsUpdate = true;
  clouds.computeBoundingSphere();
  group.add(clouds);

  // --- DISTANT SIGNATURE BACKDROPS FOR SPECIAL THEMES ---
  if (theme === 'lava') {
    const magmaMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xea580c,
      })
    );
    const magmaPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(520, 620)), magmaMat);
    magmaPlane.rotation.x = -Math.PI / 2;
    magmaPlane.position.set(0, level.fallThreshold - 1.5, -110);
    group.add(magmaPlane);
  } else if (theme === 'egypt') {
    const pyrMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.82 }));
    const pyrSpots: Array<[number, number, number, number]> = [
      [-68, -28, -90, 34],
      [74, -26, -110, 42],
      [-54, -24, -175, 28],
      [62, -26, -210, 36],
    ];
    for (const [px, py, pz, r] of pyrSpots) {
      const pyr = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(r, r * 1.2, 4)), pyrMat);
      pyr.rotation.y = Math.PI / 4;
      pyr.position.set(px, py + r * 0.6, pz);
      const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(r * 0.22, r * 0.26, 4)), goldTrimMat);
      cap.rotation.y = Math.PI / 4;
      cap.position.set(px, py + r * 1.07, pz);
      group.add(pyr, cap);
    }
  } else if (theme === 'roman') {
    // Distant sun-warmed marble viaduct arches silhouette
    const colMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xeee5d5, roughness: 0.45 }));
    for (const side of [-1, 1] as const) {
      for (let i = 0; i < 4; i++) {
        const px = side * (46 + (i % 2) * 8);
        const pz = -35 - i * 48;
        const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5, 36, 5)), colMat);
        pillar.position.set(px, -4, pz);
        const topBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8, 3, 28)), goldTrimMat);
        topBeam.position.set(px, 14, pz);
        group.add(pillar, topBeam);
      }
    }
  }

  return {
    group,
    platforms,
    crates,
    fences,
    coins,
    hearts,
    powerUpBoxes,
    checkpoints,
    springs,
    beetles,
    frogs,
    wolves,
    chickens,
    evilChickens,
    bees,
    crabs,
    golems,
    boss,
    barrels,
    pendulums,
    spikeBlocks,
    windmills,
    goalGroup: goalG,
    goalPennants,
    goalGlow,
    clouds,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      qTextures.forEach((t) => t.dispose());
    },
  };
}
