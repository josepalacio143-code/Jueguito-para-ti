import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SoundEffects } from './audio';
import {
  applyCharacterOutfit,
  buildCharacterRig,
  updateCharacterAnimation,
  updateCharacterAuras,
  type CharacterRig,
} from './characters';
import { LEVELS } from './levels';
import {
  createProceduralTextures,
  type ProceduralTextureSet,
} from './textures';
import {
  BOSS_LEVEL_INDICES,
  ENVIRONMENT_THEMES,
  OUTFITS,
  loadSavedProgress,
  saveProgress,
  type CharacterId,
  type EnvironmentThemeId,
  type GameMode,
  type HudSnapshot,
  type OutfitId,
  type SavedProgress,
} from './types';
import {
  buildLevelWorld,
  createSkyDome,
  type BuiltWorld,
  type PlatformRuntime,
} from './worldBuilder';

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
  rotSpeed: number;
  startScale: number;
}

interface TrailSample {
  x: number;
  y: number;
  z: number;
  yaw: number;
  grounded: boolean;
  vy: number;
  dist: number;
  platform: PlatformRuntime | null;
  localX: number;
  localY: number;
  localZ: number;
}

interface ActorState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  grounded: boolean;
  squashX: number;
  squashY: number;
  standingPlatform: PlatformRuntime | null;
}

const GRAVITY = 28;
const RUN_SPEED = 7.6;
const JUMP_VEL = 11.4;
const DOUBLE_JUMP_VEL = 10.6;
const DASH_SPEED = 14.5;
const DASH_DURATION = 0.18;
const DASH_COOLDOWN = 0.85;
const COYOTE_TIME = 0.13;
const JUMP_BUFFER_TIME = 0.14;
const PLAYER_RADIUS = 0.42;
const PLAYER_HEIGHT = 1.55;
const MAX_HEARTS = 3;
const FOLLOW_DISTANCE = 1.35;

// Reusable scratch objects (zero GC in render loop)
const _camGoalPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _tmpVec = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class GameEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private skyDome: ReturnType<typeof createSkyDome>;
  private textures: ProceduralTextureSet;
  private audio: SoundEffects;

  private gregorioRig: CharacterRig;
  private gisselleRig: CharacterRig;
  private world: BuiltWorld | null = null;
  private particles: Particle[] = [];
  private particleGroup: THREE.Group;
  private particleGeo: THREE.BufferGeometry;
  private particleMats: THREE.MeshBasicMaterial[] = [];
  private weatherPoints: THREE.Points | null = null;
  private weatherGeo: THREE.BufferGeometry | null = null;
  private weatherMat: THREE.PointsMaterial | null = null;
  private weatherKind: 'none' | 'embers' | 'snow' | 'spooky' | 'sparkles' | 'sand' = 'none';

  private saved: SavedProgress;
  // In-memory 3-star preview unlock only on dev preview hostnames (never written to localStorage)
  private readonly testPreviewAllStars =
    typeof window !== 'undefined' &&
    (window.location.hostname.startsWith('ais-dev-') ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1');
  private mode: GameMode = 'title';
  private levelIndex = 0;
  private activeChar: CharacterId = 'gregorio';

  private leader: ActorState;
  private companion: ActorState;
  private leaderTrail: TrailSample[] = [];
  private leaderTotalDist = 0;

  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private jumpsUsed = 0;
  private dashTimer = 0;
  private dashCooldownTimer = 0;
  private dashDirX = 0;
  private dashDirZ = -1;
  private invulnTimer = 0;
  private goalRevealActive = false;
  private goalRevealProgress = 1;
  private hitstopTimer = 0;
  private shakeIntensity = 0;

  private camYaw = 0; // Gentle user orbit nudge via Q / E
  private titleOrbit = 0;
  private worldTime = 0;
  private elapsed = 0;
  private coinsCollected = 0;
  private score = 0;
  private hearts = MAX_HEARTS;
  private combo = 0;
  private comboTimer = 0;
  private starsEarned = 0;
  private checkpointPos = { x: 0, y: 0, z: 2.0 };
  private lastBonkToast = '';
  private toastTimer = 0;

  // Power-ups & Boss Rush state
  private shieldActive = false;
  private magnetTimer = 0;
  private tripleJumpTimer = 0;
  private bossRushActive = false;
  private bossRushIndex = 0;
  private bossRushElapsed = 0;
  private bossRushTotalScore = 0;
  private bossRushNewRecord = false;
  private bossRushAdvanceTimer = 0;

  // Input state
  private keys = new Set<string>();
  private touchMove = { x: 0, z: 0 };
  private lastHudPush = 0;
  private frameId = 0;
  private lastTime = 0;
  private disposed = false;

  private envTex: THREE.Texture | null = null;

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.isSoftwareGl = detectSoftwareGl();

    this.saved = loadSavedProgress(LEVELS.length);
    this.activeChar = this.saved.preferredCharacter;
    this.audio = new SoundEffects(this.saved.muted, this.saved.musicMuted);

    // 1. Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    // 2. Scene, Environment, Lighting & Sky
    this.scene = new THREE.Scene();
    const initLvl = LEVELS[0];
    this.scene.background = new THREE.Color(initLvl.fogColor);
    this.scene.fog = new THREE.FogExp2(initLvl.fogColor, initLvl.fogDensity);

    // Mandatory studio PBR environment map (works identically on software GL & GPU)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    this.scene.environment = this.envTex;
    roomEnv.dispose();
    pmrem.dispose();

    // Sky dome
    this.skyDome = createSkyDome(initLvl.skyTop, initLvl.skyMid, initLvl.skyHorizon);
    this.scene.add(this.skyDome.mesh);

    // Warm sunlit key light + cool sky/ground hemisphere fill + subtle rim
    this.hemiLight = new THREE.HemisphereLight(0xa3d8ff, 0x5c8b54, 1.0);
    this.hemiLight.position.set(0, 40, 0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff4da, 2.05);
    this.keyLight.position.set(16, 28, 14);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 90;
    const d = 22;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0xffd7ab, 0.55);
    this.rimLight.position.set(-14, 12, -22);
    this.scene.add(this.rimLight);

    // 3. Camera
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(48, w / Math.max(1, h), 0.2, 420);
    this.camera.position.set(0, 4.5, 11);
    this.camera.lookAt(0, 1.2, 2);

    // 4. Procedural textures & protagonist rigs
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);

    this.gregorioRig = buildCharacterRig('gregorio', this.textures);
    this.gisselleRig = buildCharacterRig('gisselle', this.textures);
    applyCharacterOutfit(this.gregorioRig, this.saved.selectedOutfitGregorio);
    applyCharacterOutfit(this.gisselleRig, this.saved.selectedOutfitGisselle);
    this.scene.add(this.gregorioRig.root, this.gregorioRig.shadowMesh);
    this.scene.add(this.gisselleRig.root, this.gisselleRig.shadowMesh);

    // 5. Pooled particle burst container
    this.particleGroup = new THREE.Group();
    this.particleGeo = new THREE.SphereGeometry(0.14, 6, 5);
    this.scene.add(this.particleGroup);

    // 6. Actors init
    this.leader = this.createActor(0, 0, 2.0);
    this.companion = this.createActor(1.5, 0, 2.2);

    // 7. Build initial level
    this.loadLevel(0, 'title');

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // 8. Listeners
    this.bindEvents();

    // 9. Start loop
    this.lastTime = performance.now();
    this.tick();
  }

  private createActor(x: number, y: number, z: number): ActorState {
    return {
      x,
      y,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: 0,
      grounded: true,
      squashX: 1,
      squashY: 1,
      standingPlatform: null,
    };
  }

  private getLeaderRig(): CharacterRig {
    return this.activeChar === 'gregorio' ? this.gregorioRig : this.gisselleRig;
  }

  private getCompanionRig(): CharacterRig {
    return this.activeChar === 'gregorio' ? this.gisselleRig : this.gregorioRig;
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private unbindEvents(): void {
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.keys.clear();
    this.touchMove.x = 0;
    this.touchMove.z = 0;
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.lastBonkToast = 'Gráficos pausados temporalmente';
      this.toastTimer = 3.0;
      this.pushHud(true);
    }
  };

  private handleContextRestored = (): void => {
    if (this.disposed) return;
    this.lastTime = performance.now();
    this.lastBonkToast = 'Gráficos restaurados';
    this.toastTimer = 2.0;
    this.pushHud(true);
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleBlur = (): void => {
    this.keys.clear();
    this.touchMove.x = 0;
    this.touchMove.z = 0;
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.audio.unlock();
    const code = e.code;

    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Tab'
    ) {
      e.preventDefault();
    }

    if (e.repeat) {
      this.keys.add(code);
      return;
    }

    if (this.mode === 'title' && (code === 'Enter' || code === 'Space')) {
      this.startGame();
      return;
    }

    if ((code === 'Escape' || code === 'KeyP') && (this.mode === 'playing' || this.mode === 'paused')) {
      this.togglePause();
      return;
    }

    if (this.mode === 'playing') {
      if (code === 'Space') {
        this.jumpBufferTimer = JUMP_BUFFER_TIME;
      } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyK') {
        this.triggerDash();
      } else if (code === 'KeyC' || code === 'Tab') {
        this.switchCharacter();
      } else if (code === 'KeyR') {
        this.restartLevel();
      }
    } else if (this.mode === 'gameover' && (code === 'Enter' || code === 'Space')) {
      this.restartLevel();
    } else if (this.mode === 'victory' && (code === 'Enter' || code === 'Space')) {
      this.nextLevel();
    }

    this.keys.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    // Variable jump height cut when releasing Space early
    if (e.code === 'Space' && this.mode === 'playing' && this.leader.vy > 4.5) {
      this.leader.vy *= 0.62;
    }
  };

  // --- Public UI Controls ---

  public selectCharacter(id: CharacterId): void {
    this.audio.unlock();
    if (this.activeChar !== id) {
      this.activeChar = id;
      this.saved.preferredCharacter = id;
      saveProgress(this.saved);
      this.audio.playSwap();
      if (this.mode === 'playing') {
        this.swapActorPositions();
      } else {
        this.spawnBurst(this.leader.x, this.leader.y + 1.0, this.leader.z, 0xff6f81, 10, 4.2);
      }
      this.pushHud(true);
    }
  }

  public switchCharacter(): void {
    this.audio.unlock();
    const next: CharacterId = this.activeChar === 'gregorio' ? 'gisselle' : 'gregorio';
    this.activeChar = next;
    this.saved.preferredCharacter = next;
    saveProgress(this.saved);
    this.audio.playSwap();
    this.swapActorPositions();
    this.pushHud(true);
  }

  private swapActorPositions(): void {
    const lx = this.leader.x;
    const ly = this.leader.y;
    const lz = this.leader.z;
    const lvy = this.leader.vy;
    const lGrounded = this.leader.grounded;

    // Gentle sparkle swap!
    this.spawnBurst(lx, ly + 0.9, lz, 0xffd54f, 8, 4.0);
    this.spawnBurst(this.companion.x, this.companion.y + 0.9, this.companion.z, 0xff6b81, 8, 4.0);

    // Keep leader right where player is looking so switching never drops them off a ledge
    this.leader.x = lx;
    this.leader.y = ly;
    this.leader.z = lz;
    this.leader.vy = lvy;
    this.leader.grounded = lGrounded;
    this.leader.squashX = 1.24;
    this.leader.squashY = 0.78;
    this.getLeaderRig().spinAngle = Math.PI * 1.4;

    // Place companion cleanly behind leader on safe ground without teleporting sideways off edges
    this.resetLeaderTrailBehind(lx, ly, lz, this.leader.yaw, this.leader.standingPlatform);
    const backX = -Math.sin(this.leader.yaw);
    const backZ = -Math.cos(this.leader.yaw);
    const safeBackX = lx + backX * FOLLOW_DISTANCE;
    const safeBackZ = lz + backZ * FOLLOW_DISTANCE;
    const gBack = this.findGroundBelow(safeBackX, ly + 0.5, safeBackZ);
    if (gBack.groundY !== null && Math.abs(gBack.groundY - ly) < 1.2) {
      this.companion.x = safeBackX;
      this.companion.y = gBack.groundY;
      this.companion.z = safeBackZ;
      this.companion.grounded = true;
    } else {
      this.companion.x = lx;
      this.companion.y = ly;
      this.companion.z = lz;
      this.companion.grounded = lGrounded;
    }
    this.companion.vx = 0;
    this.companion.vy = 0;
    this.companion.vz = 0;
    this.companion.yaw = this.leader.yaw;
  }

  private resetLeaderTrailBehind(
    x: number,
    y: number,
    z: number,
    yaw: number,
    platform: PlatformRuntime | null
  ): void {
    this.leaderTrail = [];
    this.leaderTotalDist = FOLLOW_DISTANCE;
    const backX = -Math.sin(yaw);
    const backZ = -Math.cos(yaw);
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const sx = x + backX * (1 - frac) * FOLLOW_DISTANCE;
      const sz = z + backZ * (1 - frac) * FOLLOW_DISTANCE;
      const g = this.findGroundBelow(sx, y + 0.45, sz);
      const safeX = g.groundY !== null && Math.abs(g.groundY - y) < 1.0 ? sx : x;
      const safeZ = g.groundY !== null && Math.abs(g.groundY - y) < 1.0 ? sz : z;
      const safeY = g.groundY !== null && Math.abs(g.groundY - y) < 1.0 ? g.groundY : y;
      const p = platform ?? g.platform;
      this.leaderTrail.push({
        x: safeX,
        y: safeY,
        z: safeZ,
        yaw,
        grounded: true,
        vy: 0,
        dist: frac * FOLLOW_DISTANCE,
        platform: p,
        localX: p ? safeX - p.x : 0,
        localY: p ? safeY - p.y : 0,
        localZ: p ? safeZ - p.z : 0,
      });
    }
  }

  private getTotalStars(): number {
    if (this.testPreviewAllStars) return LEVELS.length * 3;
    return this.saved.bestStars.reduce((sum, s) => sum + s, 0);
  }

  private getMaxHearts(): number {
    return this.bossRushActive ? 5 : MAX_HEARTS;
  }

  public selectOutfit(outfitId: OutfitId, targetChar: CharacterId = this.activeChar): void {
    const meta = OUTFITS.find((o) => o.id === outfitId);
    if (!meta) return;
    if (this.getTotalStars() < meta.starsRequired) return;
    this.audio.unlock();
    this.saved.selectedOutfit = outfitId;
    if (targetChar === 'gregorio') {
      this.saved.selectedOutfitGregorio = outfitId;
    } else {
      this.saved.selectedOutfitGisselle = outfitId;
    }
    saveProgress(this.saved);
    const targetRig = targetChar === 'gregorio' ? this.gregorioRig : this.gisselleRig;
    applyCharacterOutfit(targetRig, outfitId);
    this.audio.playPowerUp();
    const pos = targetRig.root.position;
    this.spawnBurst(pos.x, pos.y + 1.1, pos.z, 0xffd54f, 14, 4.4, 0.78, 5);
    this.pushHud(true);
  }

  public selectEnvironmentTheme(theme: EnvironmentThemeId): void {
    const meta = ENVIRONMENT_THEMES.find((t) => t.id === theme);
    if (!meta) return;
    this.audio.unlock();
    if (this.saved.environmentTheme === theme) return;
    this.saved.environmentTheme = theme;
    saveProgress(this.saved);
    this.applyAtmosphereAndWeather(this.levelIndex);
    if (this.mode === 'title') {
      this.loadLevel(this.levelIndex, 'title');
    } else if (this.world) {
      // Rebuild live world meshes without losing player progress, coins, hearts, enemies, or boss state!
      const collectedFlags = this.world.coins.map((c) => c.collected);
      const heartFlags = this.world.hearts.map((h) => h.collected);
      const cpFlags = this.world.checkpoints.map((cp) => cp.activated);
      const boxFlags = this.world.powerUpBoxes.map((b) => b.opened);
      const beetleState = this.world.beetles.map((e) => ({ alive: e.alive, x: e.x, y: e.y, z: e.z, respawnAnim: e.respawnAnim }));
      const frogState = this.world.frogs.map((e) => ({ alive: e.alive, x: e.x, y: e.y, z: e.z }));
      const wolfState = this.world.wolves.map((e) => ({ alive: e.alive, hp: e.hp, x: e.x, y: e.y, z: e.z, hurtTimer: e.hurtTimer }));
      const evilChickenState = this.world.evilChickens.map((e) => ({ alive: e.alive, x: e.x, y: e.y, z: e.z }));
      const beeState = this.world.bees.map((e) => ({ alive: e.alive, x: e.x, y: e.y, z: e.z }));
      const crabState = this.world.crabs.map((e) => ({ alive: e.alive, x: e.x, y: e.y, z: e.z }));
      const golemState = this.world.golems.map((e) => ({ alive: e.alive, hp: e.hp, x: e.x, y: e.y, z: e.z, hurtTimer: e.hurtTimer }));
      const bossState = this.world.boss
        ? {
            hp: this.world.boss.hp,
            active: this.world.boss.active,
            defeated: this.world.boss.defeated,
            x: this.world.boss.x,
            y: this.world.boss.y,
            z: this.world.boss.z,
            jumpY: this.world.boss.jumpY,
            defeatAnim: this.world.boss.defeatAnim,
            hurtTimer: this.world.boss.hurtTimer,
            goalVisible: this.world.goalGroup.visible,
          }
        : null;
      const lvl = LEVELS[this.levelIndex];
      this.scene.remove(this.world.group);
      this.world.dispose();
      this.world = buildLevelWorld(lvl, this.textures, this.saved.environmentTheme);
      this.scene.add(this.world.group);
      this.world.coins.forEach((c, i) => {
        if (collectedFlags[i]) {
          c.collected = true;
          c.mesh.visible = false;
        }
      });
      this.world.hearts.forEach((h, i) => {
        if (heartFlags[i]) {
          h.collected = true;
          h.mesh.visible = false;
        }
      });
      this.world.checkpoints.forEach((cp, i) => {
        if (cpFlags[i]) {
          cp.activated = true;
          cp.flagMat.color.setHex(0x43d485);
        }
      });
      this.world.powerUpBoxes.forEach((b, i) => {
        if (boxFlags[i]) {
          b.opened = true;
          b.mesh.visible = false;
        }
      });
      this.world.beetles.forEach((e, i) => {
        const s = beetleState[i];
        if (!s) return;
        e.alive = s.alive;
        e.x = s.x;
        e.y = s.y;
        e.z = s.z;
        e.respawnAnim = s.respawnAnim;
        e.group.visible = s.alive;
        e.group.position.set(s.x, s.y, s.z);
      });
      this.world.frogs.forEach((e, i) => {
        const s = frogState[i];
        if (!s) return;
        e.alive = s.alive;
        e.x = s.x;
        e.y = s.y;
        e.z = s.z;
        e.group.visible = s.alive;
        e.group.position.set(s.x, s.y, s.z);
      });
      this.world.wolves.forEach((e, i) => {
        const s = wolfState[i];
        if (!s) return;
        e.alive = s.alive;
        e.hp = s.hp;
        e.x = s.x;
        e.y = s.y;
        e.z = s.z;
        e.hurtTimer = s.hurtTimer;
        e.group.visible = s.alive;
        e.group.position.set(s.x, s.y, s.z);
      });
      this.world.evilChickens.forEach((e, i) => {
        const s = evilChickenState[i];
        if (!s) return;
        e.alive = s.alive;
        e.x = s.x;
        e.y = s.y;
        e.z = s.z;
        e.group.visible = s.alive;
        e.group.position.set(s.x, s.y, s.z);
      });
      this.world.bees.forEach((e, i) => {
        const s = beeState[i];
        if (!s) return;
        e.alive = s.alive;
        e.x = s.x;
        e.y = s.y;
        e.z = s.z;
        e.group.visible = s.alive;
        e.group.position.set(s.x, s.y, s.z);
      });
      this.world.crabs.forEach((e, i) => {
        const s = crabState[i];
        if (!s) return;
        e.alive = s.alive;
        e.x = s.x;
        e.y = s.y;
        e.z = s.z;
        e.group.visible = s.alive;
        e.group.position.set(s.x, s.y, s.z);
      });
      this.world.golems.forEach((e, i) => {
        const s = golemState[i];
        if (!s) return;
        e.alive = s.alive;
        e.hp = s.hp;
        e.x = s.x;
        e.y = s.y;
        e.z = s.z;
        e.hurtTimer = s.hurtTimer;
        e.group.visible = s.alive;
        e.group.position.set(s.x, s.y, s.z);
      });
      if (this.world.boss && bossState) {
        this.world.boss.hp = bossState.hp;
        this.world.boss.active = bossState.active;
        this.world.boss.defeated = bossState.defeated;
        this.world.boss.x = bossState.x;
        this.world.boss.y = bossState.y;
        this.world.boss.z = bossState.z;
        this.world.boss.jumpY = bossState.jumpY;
        this.world.boss.defeatAnim = bossState.defeatAnim;
        this.world.boss.hurtTimer = bossState.hurtTimer;
        this.world.boss.group.visible = !bossState.defeated;
        this.world.boss.group.position.set(bossState.x, bossState.y + bossState.jumpY, bossState.z);
        this.world.goalGroup.visible = bossState.goalVisible;
      }
      this.audio.playPowerUp();
      this.pushHud(true);
    } else {
      this.pushHud(true);
    }
  }

  private disposeWeather(): void {
    if (this.weatherPoints) {
      this.scene.remove(this.weatherPoints);
      this.weatherPoints = null;
    }
    if (this.weatherGeo) {
      this.weatherGeo.dispose();
      this.weatherGeo = null;
    }
    if (this.weatherMat) {
      this.weatherMat.dispose();
      this.weatherMat = null;
    }
    this.weatherKind = 'none';
  }

  private applyAtmosphereAndWeather(levelIdx: number): void {
    const lvl = LEVELS[levelIdx];
    const themeMeta =
      ENVIRONMENT_THEMES.find((t) => t.id === this.saved.environmentTheme) ?? ENVIRONMENT_THEMES[0];
    const isDefault = themeMeta.id === 'default';

    const skyTop = isDefault ? lvl.skyTop : themeMeta.skyTop;
    const skyMid = isDefault ? lvl.skyMid : themeMeta.skyMid;
    const skyHorizon = isDefault ? lvl.skyHorizon : themeMeta.skyHorizon;
    const fogColor = isDefault ? lvl.fogColor : themeMeta.fogColor;
    const fogDensity = isDefault ? lvl.fogDensity : themeMeta.fogDensity;

    this.skyDome.updateColors(skyTop, skyMid, skyHorizon);
    this.scene.fog = new THREE.FogExp2(fogColor, fogDensity);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.set(fogColor);
    } else {
      this.scene.background = new THREE.Color(fogColor);
    }
    this.hemiLight.color.setHex(themeMeta.hemiSky);
    this.hemiLight.groundColor.setHex(themeMeta.hemiGround);
    this.hemiLight.intensity = themeMeta.hemiIntensity;
    this.keyLight.color.setHex(themeMeta.sunColor);
    this.keyLight.intensity = themeMeta.sunIntensity;

    if (this.weatherKind !== themeMeta.particleKind) {
      this.disposeWeather();
      this.weatherKind = themeMeta.particleKind;
      if (this.weatherKind !== 'none') {
        const count = this.weatherKind === 'snow' ? 220 : 140;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 46;
          positions[i * 3 + 1] = Math.random() * 24 - 2;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 46;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const colorHex =
          this.weatherKind === 'snow'
            ? 0xffffff
            : this.weatherKind === 'embers'
              ? 0xff7824
              : this.weatherKind === 'spooky'
                ? 0xf59e0b
                : this.weatherKind === 'sparkles'
                  ? 0xfff3b0
                  : 0xf6d186;
        const mat = new THREE.PointsMaterial({
          color: colorHex,
          size: this.weatherKind === 'snow' ? 0.34 : 0.28,
          transparent: true,
          opacity: this.weatherKind === 'snow' ? 0.88 : 0.78,
          depthWrite: false,
        });
        this.weatherGeo = geo;
        this.weatherMat = mat;
        this.weatherPoints = new THREE.Points(geo, mat);
        this.weatherPoints.frustumCulled = false;
        this.scene.add(this.weatherPoints);
      }
    }
  }

  private updateWeather(dt: number): void {
    if (!this.weatherPoints || !this.weatherGeo || this.weatherKind === 'none') return;
    const pos = this.weatherGeo.attributes.position as THREE.BufferAttribute;
    const cx = this.leader.x;
    const cy = this.leader.y;
    const cz = this.leader.z;
    this.weatherPoints.position.set(cx, cy, cz);
    const kind = this.weatherKind;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      if (kind === 'snow') {
        y -= (2.8 + (i % 5) * 0.35) * dt;
        x += Math.sin(this.worldTime * 1.4 + i) * 0.8 * dt;
        if (y < -4) y = 20;
      } else if (kind === 'embers') {
        y += (2.4 + (i % 4) * 0.65) * dt;
        x += Math.cos(this.worldTime * 2.2 + i) * 0.9 * dt;
        if (y > 18) y = -4;
      } else if (kind === 'spooky') {
        y += Math.sin(this.worldTime * 1.2 + i) * 1.1 * dt;
        x += Math.cos(this.worldTime * 0.9 + i * 0.7) * 1.2 * dt;
      } else if (kind === 'sand') {
        x += (4.8 + (i % 4) * 0.7) * dt;
        y -= 0.45 * dt;
        if (x > 23) x = -23;
        if (y < -4) y = 18;
      } else {
        // sparkles for Roman marble
        y += Math.sin(this.worldTime * 1.6 + i) * 0.6 * dt;
        z += Math.cos(this.worldTime * 0.8 + i) * 0.4 * dt;
      }
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
  }

  public selectLevel(index: number): void {
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.audio.unlock();
    this.bossRushActive = false;
    this.loadLevel(clamped, this.mode === 'title' ? 'title' : 'playing');
  }

  public startGame(): void {
    this.audio.unlock();
    this.bossRushActive = false;
    this.loadLevel(this.levelIndex, 'playing');
  }

  public startBossRush(): void {
    this.audio.unlock();
    this.bossRushActive = true;
    this.bossRushIndex = 0;
    this.bossRushElapsed = 0;
    this.bossRushTotalScore = 0;
    this.bossRushNewRecord = false;
    this.bossRushAdvanceTimer = 0;
    this.hearts = 5;
    this.loadLevel(BOSS_LEVEL_INDICES[0], 'playing', true);
  }

  public restartLevel(): void {
    this.audio.unlock();
    if (this.bossRushActive) {
      this.startBossRush();
      return;
    }
    this.loadLevel(this.levelIndex, 'playing');
  }

  public nextLevel(): void {
    this.audio.unlock();
    if (this.bossRushActive) {
      this.startBossRush();
      return;
    }
    const nextIdx = (this.levelIndex + 1) % LEVELS.length;
    this.loadLevel(nextIdx, 'playing');
  }

  public returnToTitle(): void {
    this.bossRushActive = false;
    this.bossRushAdvanceTimer = 0;
    this.loadLevel(this.levelIndex, 'title');
  }

  public togglePause(): void {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.keys.clear();
      this.pushHud(true);
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
      this.lastTime = performance.now();
      this.pushHud(true);
    }
  }

  public toggleMute(): void {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    this.saved.muted = next;
    saveProgress(this.saved);
    if (!next) {
      this.audio.unlock();
      this.audio.playCoin(1);
    }
    this.pushHud(true);
  }

  public toggleMusicMute(): void {
    const next = !this.audio.isMusicMuted();
    this.audio.setMusicMuted(next);
    this.saved.musicMuted = next;
    saveProgress(this.saved);
    if (!next) {
      this.audio.unlock();
      this.syncMusicState();
    }
    this.pushHud(true);
  }

  private syncMusicState(): void {
    if (this.mode === 'paused') {
      this.audio.setMusicPaused(true);
      return;
    }
    this.audio.setMusicPaused(false);
    if (this.mode === 'title') {
      this.audio.setMusicTrack('title');
    } else if (this.mode === 'victory' || this.mode === 'gameover') {
      this.audio.setMusicTrack('none');
    } else if (this.bossRushActive || (this.world?.boss && this.world.boss.active && !this.world.boss.defeated)) {
      this.audio.setMusicTrack('boss');
    } else {
      this.audio.setMusicTrack('normal');
    }
  }

  // Touch inputs
  public setTouchMove(x: number, z: number): void {
    this.touchMove.x = THREE.MathUtils.clamp(x, -1, 1);
    this.touchMove.z = THREE.MathUtils.clamp(z, -1, 1);
  }

  public triggerTouchJump(): void {
    this.audio.unlock();
    if (this.mode === 'playing') {
      this.jumpBufferTimer = JUMP_BUFFER_TIME;
    }
  }

  public triggerDash(): void {
    this.audio.unlock();
    if (this.mode !== 'playing' || this.dashCooldownTimer > 0 || this.dashTimer > 0) return;
    const input = this.getMoveInput();
    if (input.len > 0.1) {
      this.dashDirX = input.x / input.len;
      this.dashDirZ = input.z / input.len;
    } else {
      this.dashDirX = Math.sin(this.leader.yaw);
      this.dashDirZ = Math.cos(this.leader.yaw);
    }
    this.leader.yaw = Math.atan2(this.dashDirX, this.dashDirZ);
    this.dashTimer = DASH_DURATION;
    this.dashCooldownTimer = DASH_COOLDOWN;
    this.invulnTimer = Math.max(this.invulnTimer, DASH_DURATION + 0.08);
    this.leader.vy = Math.max(this.leader.vy, 1.8);
    this.leader.squashX = 0.78;
    this.leader.squashY = 1.24;
    this.audio.playDash();
    this.spawnBurst(this.leader.x, this.leader.y + 0.65, this.leader.z, 0xffffff, 7, 3.8);
  }

  private loadLevel(index: number, nextMode: GameMode, preserveBossRushStats = false): void {
    if (this.world) {
      this.scene.remove(this.world.group);
      this.world.dispose();
      this.world = null;
    }

    this.levelIndex = index;
    const lvl = LEVELS[index];

    this.applyAtmosphereAndWeather(index);

    this.world = buildLevelWorld(lvl, this.textures, this.saved.environmentTheme);
    this.scene.add(this.world.group);

    this.clearParticles();

    this.mode = nextMode;
    this.elapsed = 0;
    this.coinsCollected = 0;
    if (!preserveBossRushStats) {
      this.score = 0;
      this.hearts = this.getMaxHearts();
    } else {
      this.score = this.bossRushTotalScore;
      this.hearts = Math.min(5, Math.max(1, this.hearts));
    }
    this.combo = 0;
    this.comboTimer = 0;
    this.starsEarned = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.jumpsUsed = 0;
    this.dashTimer = 0;
    this.dashCooldownTimer = 0;
    this.invulnTimer = 0;
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;
    this.camYaw = 0;
    this.shieldActive = false;
    this.magnetTimer = 0;
    this.tripleJumpTimer = 0;
    this.bossRushAdvanceTimer = 0;
    this.lastBonkToast = '';
    this.toastTimer = 0;
    this.goalRevealActive = false;
    this.goalRevealProgress = lvl.hideGoalUntilBossDefeated ? 0 : 1;

    // In Boss Rush, spawn directly inside the royal boss arena facing the boss!
    const arenaPlat = this.bossRushActive && lvl.boss ? lvl.platforms[lvl.platforms.length - 1] : null;
    const spawnPos = arenaPlat
      ? { x: arenaPlat.x, y: arenaPlat.y, z: arenaPlat.z + 6.8 }
      : { ...lvl.spawn };

    this.checkpointPos = { ...spawnPos };

    if (nextMode === 'title') {
      // Showcase both Gregorio & Gisselle standing side-by-side facing camera!
      this.leader = this.createActor(-0.95, lvl.spawn.y, lvl.spawn.z);
      this.leader.yaw = 0;
      this.companion = this.createActor(0.95, lvl.spawn.y, lvl.spawn.z);
      this.companion.yaw = 0;
      this.gregorioRig.root.position.set(-0.95, lvl.spawn.y, lvl.spawn.z);
      this.gregorioRig.root.rotation.y = 0.14;
      this.gisselleRig.root.position.set(0.95, lvl.spawn.y, lvl.spawn.z);
      this.gisselleRig.root.rotation.y = -0.14;
    } else {
      this.leader = this.createActor(spawnPos.x, spawnPos.y, spawnPos.z);
      this.leader.yaw = Math.PI; // Facing -Z into the course / boss!
      this.companion = this.createActor(spawnPos.x, spawnPos.y, spawnPos.z + FOLLOW_DISTANCE);
      this.companion.yaw = Math.PI;
      this.resetLeaderTrailBehind(spawnPos.x, spawnPos.y, spawnPos.z, Math.PI, null);
      // Snap camera behind player smoothly at level start
      this.camera.position.set(spawnPos.x, spawnPos.y + 5.6, spawnPos.z + 9.6);
      this.camera.lookAt(spawnPos.x, spawnPos.y + 1.6, spawnPos.z - 2.0);
      if (this.bossRushActive && lvl.boss) {
        this.lastBonkToast = `Jefe ${this.bossRushIndex + 1}/${BOSS_LEVEL_INDICES.length}: ${lvl.boss.name}`;
        this.toastTimer = 2.2;
      }
    }

    this.gregorioRig.flashTimer = 0;
    this.gisselleRig.flashTimer = 0;
    this.pushHud(true);
  }

  private getMoveInput(): { x: number; z: number; len: number } {
    let rawX = this.touchMove.x;
    let rawZ = this.touchMove.z;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) rawX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) rawX += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) rawZ -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) rawZ += 1;

    const len = Math.hypot(rawX, rawZ);
    if (len < 0.01) return { x: 0, z: 0, len: 0 };
    const nx = rawX / Math.max(1, len);
    const nz = rawZ / Math.max(1, len);

    // Camera-yaw relative rotation
    const sinY = Math.sin(this.camYaw);
    const cosY = Math.cos(this.camYaw);
    const worldX = nx * cosY + nz * sinY;
    const worldZ = -nx * sinY + nz * cosY;
    return { x: worldX, z: worldZ, len: Math.min(1, len) };
  }

  // --- Particle System ---

  private spawnBurst(
    x: number,
    y: number,
    z: number,
    colorHex: number,
    count: number,
    speed = 4.6,
    scale = 1.0,
    gravity = 12
  ): void {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    this.particleMats.push(mat);
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.set(x, y, z);
      const a = Math.random() * Math.PI * 2;
      const elev = 0.2 + Math.random() * 0.9;
      const spd = speed * (0.45 + Math.random() * 0.75);
      const meshScale = scale * (0.6 + Math.random() * 0.7);
      mesh.scale.setScalar(meshScale);
      this.particleGroup.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(
          Math.cos(a) * spd,
          elev * spd + 1.8,
          Math.sin(a) * spd
        ),
        life: 0,
        maxLife: 0.36 + Math.random() * 0.34,
        gravity,
        rotSpeed: (Math.random() - 0.5) * 10,
        startScale: meshScale,
      });
    }
  }

  private clearParticles(): void {
    for (const p of this.particles) {
      this.particleGroup.remove(p.mesh);
    }
    this.particles = [];
    for (const m of this.particleMats) {
      m.dispose();
    }
    this.particleMats = [];
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particleGroup.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.rotSpeed * dt;
      p.mesh.rotation.z += p.rotSpeed * dt;
      const ratio = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.01, p.startScale * ratio));
    }
  }

  // --- Simulation Step ---

  private updateWorldProps(dt: number): void {
    if (!this.world) return;
    const t = this.worldTime;

    // Moving & crumbling platforms
    for (const plat of this.world.platforms) {
      const prevX = plat.x;
      const prevY = plat.y;
      const prevZ = plat.z;

      if (plat.def.move) {
        const m = plat.def.move;
        const offset = Math.sin(t * m.speed + (m.phase ?? 0)) * m.range;
        if (m.axis === 'x') plat.x = plat.def.x + offset;
        if (m.axis === 'y') plat.y = plat.def.y + offset;
        if (m.axis === 'z') plat.z = plat.def.z + offset;
        plat.mesh.position.set(plat.x, plat.y, plat.z);
      }

      if (plat.def.crumble) {
        if (plat.state === 'shaking') {
          plat.stateTimer += dt;
          plat.mesh.position.x = plat.x + Math.sin(plat.stateTimer * 52) * 0.08;
          plat.mesh.position.z = plat.z + Math.cos(plat.stateTimer * 44) * 0.06;
          if (plat.stateTimer >= 0.72) {
            plat.state = 'fallen';
            plat.stateTimer = 0;
            this.spawnBurst(plat.x, plat.y - 0.2, plat.z, 0xe8f3ff, 10, 3.8);
          }
        } else if (plat.state === 'fallen') {
          plat.stateTimer += dt;
          plat.y -= 14 * dt;
          plat.mesh.position.set(plat.x, plat.y, plat.z);
          if (plat.stateTimer >= 2.6) {
            plat.state = 'solid';
            plat.stateTimer = 0;
            plat.y = plat.originY;
            plat.mesh.position.set(plat.x, plat.y, plat.z);
            this.spawnBurst(plat.x, plat.y, plat.z, 0xd8ecff, 6, 2.2);
          }
        }
      }

      plat.vx = dt > 0 ? (plat.x - prevX) / dt : 0;
      plat.vy = dt > 0 ? (plat.y - prevY) / dt : 0;
      plat.vz = dt > 0 ? (plat.z - prevZ) / dt : 0;
    }

    // Spinning coins
    for (const coin of this.world.coins) {
      if (coin.collected) continue;
      coin.mesh.rotation.y += dt * 2.9;
      coin.mesh.position.y = coin.baseY + Math.sin(t * 3.1 + coin.phase) * 0.14;
    }

    // Hovering mystery power-up boxes
    for (const box of this.world.powerUpBoxes) {
      if (box.opened) continue;
      box.mesh.rotation.y += dt * 1.45;
      box.mesh.position.y = box.baseY + Math.sin(t * 2.8 + box.phase) * 0.14;
      box.ring.rotation.z += dt * 2.4;
    }

    // Floating hearts
    for (const h of this.world.hearts) {
      if (h.collected) continue;
      h.mesh.rotation.y += dt * 2.1;
      h.mesh.position.y = h.baseY + Math.sin(t * 2.6) * 0.16;
    }

    // Spring mushroom squash rebound
    for (const s of this.world.springs) {
      if (s.squashTimer > 0) {
        s.squashTimer = Math.max(0, s.squashTimer - dt);
        const bounce = Math.sin(s.squashTimer * 28) * s.squashTimer * 1.4;
        s.capGroup.scale.set(1 + bounce * 0.25, 1 - bounce * 0.45, 1 + bounce * 0.25);
      } else {
        s.capGroup.scale.set(1, 1, 1);
      }
    }

    // Patrol beetles
    for (const b of this.world.beetles) {
      if (!b.alive) continue;
      const offset = Math.sin(t * b.def.speed + b.phase) * b.def.range;
      const dir = Math.cos(t * b.def.speed + b.phase) >= 0 ? 1 : -1;
      if (b.def.patrolAxis === 'x') {
        b.x = b.def.x + offset;
        b.z = b.def.z;
        b.group.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        b.z = b.def.z + offset;
        b.x = b.def.x;
        b.group.rotation.y = dir > 0 ? 0 : Math.PI;
      }
      b.group.position.set(b.x, b.y, b.z);
      b.legs.forEach((leg, idx) => {
        leg.position.y = 0.14 + Math.max(0, Math.sin(t * 14 + idx * 1.5)) * 0.06;
      });
    }

    // Hopping grumpy frogs
    for (const f of this.world.frogs) {
      if (!f.alive) continue;
      const period = Math.max(0.7, f.def.hopPeriod);
      const u = ((t + f.phase) % (period * 2)) / (period * 2); // Full back-and-forth cycle
      // 0..0.5 goes -range -> +range, 0.5..1 goes +range -> -range
      const goingPos = u < 0.5;
      const halfU = goingPos ? u * 2 : (u - 0.5) * 2;
      // Pause & crouch briefly (0..0.28), then jump arc (0.28..1.0)
      let posT = 0;
      let hopY = 0;
      if (halfU < 0.28) {
        const crouch = Math.sin((halfU / 0.28) * Math.PI);
        f.bodyGroup.scale.set(1 + crouch * 0.14, 1 - crouch * 0.24, 1 + crouch * 0.1);
        f.hindLegs.forEach((leg) => (leg.rotation.x = crouch * 0.45));
      } else {
        const airU = (halfU - 0.28) / 0.72;
        posT = airU;
        hopY = Math.sin(airU * Math.PI) * (f.def.hopHeight ?? 1.45);
        const stretch = Math.sin(airU * Math.PI);
        f.bodyGroup.scale.set(1 - stretch * 0.08, 1 + stretch * 0.14, 1 + stretch * 0.06);
        f.hindLegs.forEach((leg) => (leg.rotation.x = -0.75 * stretch));
      }
      const offset = goingPos
        ? THREE.MathUtils.lerp(-f.def.range, f.def.range, posT)
        : THREE.MathUtils.lerp(f.def.range, -f.def.range, posT);
      if (f.def.patrolAxis === 'x') {
        f.x = f.def.x + offset;
        f.z = f.def.z;
        f.group.rotation.y = goingPos ? Math.PI / 2 : -Math.PI / 2;
      } else {
        f.z = f.def.z + offset;
        f.x = f.def.x;
        f.group.rotation.y = goingPos ? 0 : Math.PI;
      }
      f.y = f.def.y + hopY;
      f.group.position.set(f.x, f.y, f.z);
    }

    // New enemy #1: Hovering Bees (Abeja Guardiana)
    for (const bee of this.world.bees) {
      if (!bee.alive) continue;
      const offset = Math.sin(t * bee.def.speed + bee.phase) * bee.def.range;
      const dir = Math.cos(t * bee.def.speed + bee.phase) >= 0 ? 1 : -1;
      const hoverY = bee.def.y + (bee.def.hoverHeight ?? 1.45) + Math.sin(t * 4.2 + bee.phase) * 0.28;
      if (bee.def.patrolAxis === 'x') {
        bee.x = bee.def.x + offset;
        bee.z = bee.def.z;
        bee.group.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        bee.z = bee.def.z + offset;
        bee.x = bee.def.x;
        bee.group.rotation.y = dir > 0 ? 0 : Math.PI;
      }
      bee.y = hoverY;
      bee.group.position.set(bee.x, bee.y, bee.z);
      const wingBuzz = Math.sin(t * 36 + bee.phase) * 0.58;
      bee.leftWing.rotation.z = 0.12 + wingBuzz;
      bee.rightWing.rotation.z = -0.12 - wingBuzz;
      bee.bodyGroup.rotation.x = 0.1 + Math.sin(t * 5 + bee.phase) * 0.08;
    }

    // New enemy #2: Scuttling Snapping Crabs (Cangrejo de Nube)
    for (const crab of this.world.crabs) {
      if (!crab.alive) continue;
      const offset = Math.sin(t * crab.def.speed + crab.phase) * crab.def.range;
      if (crab.def.patrolAxis === 'x') {
        crab.x = crab.def.x + offset;
        crab.z = crab.def.z;
        crab.group.rotation.y = 0;
      } else {
        crab.z = crab.def.z + offset;
        crab.x = crab.def.x;
        crab.group.rotation.y = Math.PI / 2;
      }
      crab.y = crab.def.y;
      crab.group.position.set(crab.x, crab.y, crab.z);
      const snap = Math.sin(t * 7.5 + crab.phase);
      crab.leftClaw.rotation.x = -0.18 + snap * 0.28;
      crab.rightClaw.rotation.x = -0.18 - snap * 0.28;
      crab.bodyGroup.position.y = Math.abs(Math.sin(t * 8.5 + crab.phase)) * 0.07;
      crab.legs.forEach((leg, idx) => {
        leg.position.y = 0.14 + Math.max(0, Math.sin(t * 16 + idx * 1.4)) * 0.06;
      });
    }

    // Stylized big bad wolves (patrol -> alert telegraph -> fast charge within island bounds!)
    const player = this.leader;
    for (const w of this.world.wolves) {
      if (!w.alive) continue;
      if (w.hurtTimer > 0) {
        w.hurtTimer = Math.max(0, w.hurtTimer - dt);
        const pulse = Math.sin(w.hurtTimer * 44) > 0;
        w.coatMat.emissive.setHex(pulse ? 0xff705c : 0x000000);
        w.coatMat.emissiveIntensity = pulse ? 0.6 : 0;
      } else if (w.coatMat.emissiveIntensity !== 0) {
        w.coatMat.emissiveIntensity = 0;
      }

      const axisPos = w.def.patrolAxis === 'x' ? w.x : w.z;
      const axisOrigin = w.def.patrolAxis === 'x' ? w.def.x : w.def.z;
      const playerAxis = w.def.patrolAxis === 'x' ? player.x : player.z;
      const playerCross = w.def.patrolAxis === 'x' ? Math.abs(player.z - w.z) : Math.abs(player.x - w.x);
      const playerYDiff = Math.abs(player.y - w.y);
      const seesPlayer =
        this.mode === 'playing' &&
        playerCross < 3.4 &&
        playerYDiff < 2.4 &&
        Math.abs(playerAxis - axisPos) < 6.4;

      const enragedMult = w.hp === 1 ? 1.24 : 1.0;

      if (w.state === 'patrol') {
        w.alertMark.visible = false;
        w.eyeMat.emissiveIntensity = 0.45;
        w.bodyGroup.position.y = Math.abs(Math.sin(w.runCycle * 1.4)) * 0.06;
        w.bodyGroup.rotation.x = 0;
        const stepSpeed = w.def.speed * enragedMult;
        const nextAxis = axisPos + w.dir * stepSpeed * dt;
        if (nextAxis >= axisOrigin + w.def.range) w.dir = -1;
        else if (nextAxis <= axisOrigin - w.def.range) w.dir = 1;
        if (w.def.patrolAxis === 'x') w.x = THREE.MathUtils.clamp(nextAxis, axisOrigin - w.def.range, axisOrigin + w.def.range);
        else w.z = THREE.MathUtils.clamp(nextAxis, axisOrigin - w.def.range, axisOrigin + w.def.range);
        w.runCycle += dt * 7.2 * enragedMult;

        if (seesPlayer && w.hurtTimer <= 0) {
          w.dir = playerAxis >= axisPos ? 1 : -1;
          w.state = 'alert';
          w.stateTimer = 0.42;
          this.audio.playWolfAlert();
        }
      } else if (w.state === 'alert') {
        w.stateTimer -= dt;
        w.alertMark.visible = true;
        w.alertMark.rotation.y += dt * 7;
        w.alertMark.position.y = 1.82 + Math.sin(t * 24) * 0.08;
        w.eyeMat.emissiveIntensity = 1.15;
        // Menacing low crouch telegraph!
        w.bodyGroup.position.y = -0.14;
        w.bodyGroup.rotation.x = 0.14;
        w.runCycle += dt * 4;
        if (w.stateTimer <= 0) {
          w.state = 'charge';
          w.stateTimer = 0.95;
        }
      } else if (w.state === 'charge') {
        w.stateTimer -= dt;
        w.alertMark.visible = true;
        w.alertMark.rotation.y += dt * 11;
        w.eyeMat.emissiveIntensity = 1.35;
        w.bodyGroup.position.y = Math.abs(Math.sin(w.runCycle * 1.8)) * 0.14;
        w.bodyGroup.rotation.x = 0.12;
        const chargeSpeed = (w.def.chargeSpeed ?? 5.8) * enragedMult;
        const nextAxis = axisPos + w.dir * chargeSpeed * dt;
        const hitEdge = nextAxis >= axisOrigin + w.def.range || nextAxis <= axisOrigin - w.def.range;
        if (w.def.patrolAxis === 'x') w.x = THREE.MathUtils.clamp(nextAxis, axisOrigin - w.def.range, axisOrigin + w.def.range);
        else w.z = THREE.MathUtils.clamp(nextAxis, axisOrigin - w.def.range, axisOrigin + w.def.range);
        w.runCycle += dt * 14.5 * enragedMult;
        if (w.stateTimer <= 0 || hitEdge) {
          w.state = 'cooldown';
          w.stateTimer = 0.85;
          if (hitEdge) w.dir = w.dir === 1 ? -1 : 1;
        }
      } else {
        w.stateTimer -= dt;
        w.alertMark.visible = false;
        w.eyeMat.emissiveIntensity = 0.65;
        w.bodyGroup.position.y = 0;
        w.bodyGroup.rotation.x = -0.05;
        w.runCycle += dt * 2.5;
        if (w.stateTimer <= 0) {
          w.state = 'patrol';
        }
      }

      if (w.def.patrolAxis === 'x') {
        w.group.rotation.y = w.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        w.group.rotation.y = w.dir > 0 ? 0 : Math.PI;
      }
      w.group.position.set(w.x, w.y, w.z);
      // Articulated stride & wagging tail
      const strideAmp = w.state === 'charge' ? 0.85 : w.state === 'alert' ? 0.18 : 0.52;
      w.legs[0].rotation.x = Math.sin(w.runCycle) * strideAmp;
      w.legs[1].rotation.x = -Math.sin(w.runCycle) * strideAmp;
      w.legs[2].rotation.x = -Math.sin(w.runCycle) * strideAmp;
      w.legs[3].rotation.x = Math.sin(w.runCycle) * strideAmp;
      w.tailPivot.rotation.y = Math.sin(w.runCycle * 1.6) * (w.state === 'charge' ? 0.55 : 0.28);
      w.tailPivot.rotation.x = w.state === 'charge' ? -0.32 : 0.08;
    }

    // Friendly invincible wandering chickens!
    for (const c of this.world.chickens) {
      if (c.cluckCooldown > 0) c.cluckCooldown = Math.max(0, c.cluckCooldown - dt);
      c.angle += dt * 0.65;
      const targetX = c.def.x + Math.cos(c.angle) * c.def.wanderRadius;
      const targetZ = c.def.z + Math.sin(c.angle * 0.85 + c.phase) * c.def.wanderRadius * 0.82;
      const dx = targetX - c.x;
      const dz = targetZ - c.z;
      c.x = targetX;
      c.z = targetZ;
      if (Math.hypot(dx, dz) > 0.001) {
        c.group.rotation.y = Math.atan2(dx, dz);
      }

      let hopOffset = 0;
      let wingFlap = Math.sin(t * 4.5 + c.phase) * 0.08;
      if (c.hopTimer > 0) {
        c.hopTimer = Math.max(0, c.hopTimer - dt);
        const hp = 1 - c.hopTimer / 0.42;
        hopOffset = Math.sin(hp * Math.PI) * 0.55;
        wingFlap = Math.sin(hp * Math.PI * 5) * 0.95;
        c.bodyGroup.rotation.x = -0.14 * Math.sin(hp * Math.PI);
      } else {
        // Gentle cute pecking dip every few seconds
        const peckWave = Math.sin(t * 2.1 + c.phase * 2);
        c.bodyGroup.rotation.x = peckWave > 0.82 ? (peckWave - 0.82) * 2.4 : 0;
        hopOffset = Math.abs(Math.sin(t * 5.2 + c.phase)) * 0.04;
      }
      c.y = c.def.y + hopOffset;
      c.group.position.set(c.x, c.y, c.z);
      c.leftWing.rotation.z = -0.12 - Math.abs(wingFlap);
      c.rightWing.rotation.z = 0.12 + Math.abs(wingFlap);
    }

    // Evil black chickens (Gallinas Malvadas: glowing yellow eyes, angry hop patrol!)
    for (const ec of this.world.evilChickens) {
      if (!ec.alive) continue;
      const offset = Math.sin(t * ec.def.speed + ec.phase) * ec.def.range;
      const dir = Math.cos(t * ec.def.speed + ec.phase) >= 0 ? 1 : -1;
      const hopWave = Math.abs(Math.sin(t * 7.8 + ec.phase));
      const playerNear = Math.hypot(player.x - ec.x, player.z - ec.z) < 6.2 && Math.abs(player.y - ec.y) < 2.2;
      if (ec.def.patrolAxis === 'x') {
        ec.x = ec.def.x + offset;
        ec.z = ec.def.z;
        ec.group.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        ec.z = ec.def.z + offset;
        ec.x = ec.def.x;
        ec.group.rotation.y = dir > 0 ? 0 : Math.PI;
      }
      ec.y = ec.def.y + hopWave * (playerNear ? 0.36 : 0.18);
      ec.group.position.set(ec.x, ec.y, ec.z);
      const wingFlap = Math.sin(t * (playerNear ? 24 : 15) + ec.phase) * 0.55;
      ec.leftWing.rotation.z = -0.16 - Math.abs(wingFlap);
      ec.rightWing.rotation.z = 0.16 + Math.abs(wingFlap);
      ec.bodyGroup.rotation.x = playerNear ? 0.18 : 0.06;
      ec.eyeMat.emissiveIntensity = playerNear ? 1.65 : 1.05;
    }

    // Crystal Golems (Level 4 new villain: fist-slam shockwave ring + dizzy crown opening!)
    for (const g of this.world.golems) {
      if (!g.alive) continue;
      if (g.hurtTimer > 0) {
        g.hurtTimer = Math.max(0, g.hurtTimer - dt);
        const pulse = Math.sin(g.hurtTimer * 44) > 0;
        g.stoneMat.emissive.setHex(pulse ? 0x62f5ef : 0x000000);
        g.stoneMat.emissiveIntensity = pulse ? 0.55 : 0;
      } else if (g.stoneMat.emissiveIntensity !== 0) {
        g.stoneMat.emissiveIntensity = 0;
      }

      // Spin floating crystal crown above golem
      g.crystalCrown.rotation.y += dt * (g.state === 'dizzy' ? 6.5 : 2.2);
      g.crystalCrown.position.y = (g.state === 'dizzy' ? 1.85 : 2.22) + Math.sin(t * 4 + g.angle) * 0.1;

      const dxP = player.x - g.x;
      const dzP = player.z - g.z;
      const distToP = Math.hypot(dxP, dzP);
      if (g.state === 'patrol') {
        g.angle += dt * 0.85;
        g.x = g.def.x + Math.cos(g.angle) * g.def.patrolRadius;
        g.z = g.def.z + Math.sin(g.angle) * g.def.patrolRadius * 0.7;
        g.group.rotation.y = Math.atan2(dxP, dzP);
        g.bodyGroup.position.y = Math.abs(Math.sin(t * 4.5)) * 0.08;
        g.leftArm.rotation.x = Math.sin(t * 4.5) * 0.25;
        g.rightArm.rotation.x = -Math.sin(t * 4.5) * 0.25;
        g.coreMat.color.setHex(0x3ef0e4);
        g.coreMat.emissive.setHex(0x24d1d8);
        g.stateTimer -= dt;
        if (this.mode === 'playing' && distToP < 8.5 && g.stateTimer <= 0) {
          g.state = 'windup';
          g.stateTimer = 0.72;
          g.shockRing.visible = true;
          g.shockRing.scale.setScalar(1.3);
          g.shockRingMat.color.setHex(0x3ef0e4);
          g.shockRingMat.opacity = 0.65;
        }
      } else if (g.state === 'windup') {
        g.stateTimer -= dt;
        // Raise both heavy fists high overhead with pulsing ground telegraph!
        g.leftArm.rotation.x = THREE.MathUtils.damp(g.leftArm.rotation.x, -2.55, 10, dt);
        g.rightArm.rotation.x = THREE.MathUtils.damp(g.rightArm.rotation.x, -2.55, 10, dt);
        g.bodyGroup.position.y = 0.14;
        g.shockRing.scale.setScalar(1.15 + Math.sin(t * 28) * 0.22);
        if (g.stateTimer <= 0) {
          g.state = 'slam';
          g.stateTimer = 0.95;
          g.shockActive = true;
          g.shockRadius = 0.95;
          g.leftArm.rotation.x = 0.45;
          g.rightArm.rotation.x = 0.45;
          g.bodyGroup.position.y = -0.14;
          this.shakeIntensity = Math.max(this.shakeIntensity, 0.26);
          this.audio.playBossSlam();
          this.spawnBurst(g.x, g.y + 0.3, g.z, 0x3ef0e4, 14, 5.2, 0.85, 8);
        }
      } else if (g.state === 'slam') {
        g.stateTimer -= dt;
        g.shockRadius += dt * 5.6;
        g.shockRing.scale.setScalar(g.shockRadius);
        g.shockRingMat.opacity = Math.max(0, 0.88 - g.shockRadius / 6.2);
        if (g.shockRadius > 5.4) {
          g.shockActive = false;
          g.shockRing.visible = false;
        }
        if (g.stateTimer <= 0) {
          g.shockActive = false;
          g.shockRing.visible = false;
          g.state = 'dizzy';
          g.stateTimer = 1.45;
          g.coreMat.color.setHex(0xffd042);
          g.coreMat.emissive.setHex(0xffae19);
        }
      } else {
        // Vulnerable dizzy opening! Crown glows bright gold inviting player stomp
        g.stateTimer -= dt;
        g.bodyGroup.position.y = -0.22;
        g.leftArm.rotation.x = 0.15;
        g.rightArm.rotation.x = 0.15;
        g.bodyGroup.rotation.z = Math.sin(t * 14) * 0.08;
        if (g.stateTimer <= 0) {
          g.bodyGroup.rotation.z = 0;
          g.state = 'patrol';
          g.stateTimer = g.def.slamPeriod * 0.55;
        }
      }
      g.group.position.set(g.x, g.y, g.z);
    }

    // Royal Bosses (Levels 3, 5, 7, 9, 11, 13, 15, and Final Dragon on Level 17!)
    const boss = this.world.boss;
    if (boss) {
      if (boss.defeated) {
        if (boss.defeatAnim < 1) {
          boss.defeatAnim = Math.min(1, boss.defeatAnim + dt * 1.4);
          boss.group.scale.setScalar(Math.max(0.01, 1 - boss.defeatAnim));
          boss.group.rotation.y += dt * 8;
          boss.bodyGroup.position.y = boss.defeatAnim * 2.5;
          if (boss.defeatAnim >= 1) boss.group.visible = false;
        }
        boss.shockRing.visible = false;
        for (const fb of boss.fireballs) {
          fb.active = false;
          fb.mesh.visible = false;
        }
      } else {
        if (boss.hurtTimer > 0) {
          boss.hurtTimer = Math.max(0, boss.hurtTimer - dt);
          const flash = Math.sin(boss.hurtTimer * 44) > 0;
          boss.bodyMat.emissive.setHex(flash ? 0xff705c : 0x000000);
          boss.bodyMat.emissiveIntensity = flash ? 0.65 : 0;
        } else if (boss.bodyMat.emissiveIntensity !== 0) {
          boss.bodyMat.emissiveIntensity = 0;
        }

        const dxB = player.x - boss.x;
        const dzB = player.z - boss.z;
        const distPlayerToArena = Math.hypot(player.x - boss.def.x, player.z - boss.def.z);

        // Activate boss fight when player steps onto the royal arena!
        if (!boss.active && this.mode === 'playing' && distPlayerToArena < 12.2 && Math.abs(player.y - boss.def.y) < 4.5) {
          boss.active = true;
          boss.state = 'patrol';
          boss.stateTimer = 1.25;
          this.audio.playBossRoar();
          this.shakeIntensity = 0.34;
          this.lastBonkToast = `¡${boss.def.name} despierta!`;
          this.toastTimer = 2.0;
          this.pushHud(true);
        }

        const fury = boss.hp === 1 ? 1.32 : boss.hp <= 2 ? 1.16 : 1.0;
        boss.wingPhase += dt * (boss.state === 'slam_leap' ? 14 : 6.2 * fury);
        if (boss.leftWing && boss.rightWing) {
          const flap = Math.sin(boss.wingPhase) * 0.42;
          boss.leftWing.rotation.z = -0.15 + flap;
          boss.rightWing.rotation.z = 0.15 - flap;
        }
        if (boss.tailPivot) {
          boss.tailPivot.rotation.y = Math.sin(t * 3.8 * fury) * 0.35;
        }
        boss.crownMesh.rotation.y += dt * (boss.state === 'dizzy' ? 5.2 : 1.6);

        // Animate legs gently during patrol/charge
        if (boss.legs.length > 0) {
          const legAmp = boss.state === 'charge_dash' ? 0.72 : boss.state === 'patrol' ? 0.36 : 0.1;
          boss.legs.forEach((lp, idx) => {
            lp.rotation.x = Math.sin(t * 10 * fury + idx * 1.4) * legAmp;
          });
        }

        const clampArena = (x: number, z: number) => {
          const ox = x - boss.def.x;
          const oz = z - boss.def.z;
          const d = Math.hypot(ox, oz);
          const maxR = Math.max(2.5, boss.def.arenaRadius - 1.2);
          if (d > maxR) {
            return { x: boss.def.x + (ox / d) * maxR, z: boss.def.z + (oz / d) * maxR, clamped: true };
          }
          return { x, z, clamped: false };
        };

        const fireBossOrbs = (spreads: number[], spd: number) => {
          const baseAng = Math.atan2(dxB, dzB);
          for (const offsetAng of spreads) {
            const slot = boss.fireballs.find((f) => !f.active);
            if (slot) {
              const ang = baseAng + offsetAng;
              slot.active = true;
              slot.x = boss.x + Math.sin(ang) * 1.4;
              slot.y = boss.def.y + 0.75;
              slot.z = boss.z + Math.cos(ang) * 1.4;
              slot.vx = Math.sin(ang) * spd;
              slot.vz = Math.cos(ang) * spd;
              slot.life = 3.2;
              slot.mesh.visible = true;
            }
          }
          this.audio.playBossSlam();
          this.spawnBurst(boss.x, boss.def.y + 2.0, boss.z, boss.orbColor, 12, 5.0, 0.85, 8);
        };

        if (boss.active && this.mode === 'playing') {
          if (boss.state !== 'charge_dash') {
            boss.group.rotation.y = Math.atan2(dxB, dzB);
          }

          if (boss.state === 'patrol') {
            boss.phaseAngle += dt * 0.9 * fury;
            const patrolTarget = clampArena(
              boss.def.x + Math.cos(boss.phaseAngle) * 3.1,
              boss.def.z + Math.sin(boss.phaseAngle * 1.1) * 2.4
            );
            boss.x = patrolTarget.x;
            boss.z = patrolTarget.z;
            boss.jumpY = Math.abs(Math.sin(t * 4.5)) * (boss.kind === 'frog_king' ? 0.3 : 0.16);
            boss.bodyGroup.rotation.x = 0;
            boss.bodyGroup.rotation.z = 0;
            boss.eyeMat.emissiveIntensity = 0.75;
            if (boss.leftArm && boss.rightArm) {
              boss.leftArm.rotation.x = Math.sin(t * 4.2) * 0.25;
              boss.rightArm.rotation.x = -Math.sin(t * 4.2) * 0.25;
            }
            boss.stateTimer -= dt;
            if (boss.stateTimer <= 0 && boss.hurtTimer <= 0) {
              if (boss.nextAttack === 'fire') {
                // Beetle, Wolf, Bee Queen & Chicken King alternate between fast lunge charge and shockwave/orbs!
                if (
                  (boss.kind === 'beetle_king' ||
                    boss.kind === 'wolf_king' ||
                    boss.kind === 'chicken_king' ||
                    boss.kind === 'bee_queen') &&
                  boss.hp > 1
                ) {
                  boss.state = 'charge_windup';
                  boss.stateTimer = 0.56;
                } else {
                  boss.state = 'fire_windup';
                  boss.stateTimer = 0.6;
                }
                boss.nextAttack = 'slam';
                this.audio.playBossRoar();
              } else {
                boss.state = 'slam_leap';
                boss.stateTimer = boss.kind === 'golem_king' || boss.kind === 'crab_king' ? 0.85 : 0.92;
                boss.nextAttack = 'fire';
              }
            }
          } else if (boss.state === 'charge_windup') {
            boss.stateTimer -= dt;
            const len = Math.hypot(dxB, dzB) || 1;
            boss.chargeDirX = dxB / len;
            boss.chargeDirZ = dzB / len;
            boss.group.rotation.y = Math.atan2(boss.chargeDirX, boss.chargeDirZ);
            boss.bodyGroup.rotation.x = 0.24;
            boss.jumpY = Math.sin(t * 32) * 0.06;
            boss.eyeMat.emissiveIntensity = 1.45;
            if (boss.stateTimer <= 0) {
              boss.state = 'charge_dash';
              boss.stateTimer = 0.95;
              this.audio.playBossSlam();
            }
          } else if (boss.state === 'charge_dash') {
            boss.stateTimer -= dt;
            const spd =
              (boss.kind === 'wolf_king'
                ? boss.def.stronger
                  ? 11.8
                  : 10.6
                : boss.kind === 'chicken_king'
                  ? 10.8
                  : boss.kind === 'bee_queen'
                    ? 10.4
                    : 9.0) * fury;
            const next = clampArena(
              boss.x + boss.chargeDirX * spd * dt,
              boss.z + boss.chargeDirZ * spd * dt
            );
            boss.x = next.x;
            boss.z = next.z;
            boss.jumpY =
              boss.kind === 'bee_queen'
                ? 0.45 + Math.sin(t * 14) * 0.16
                : Math.abs(Math.sin(t * 16)) * 0.22;
            if (boss.stateTimer <= 0 || next.clamped) {
              this.shakeIntensity = Math.max(this.shakeIntensity, 0.28);
              boss.state = 'dizzy';
              boss.stateTimer = boss.hp === 1 ? 1.55 : boss.def.stronger ? 1.95 : 2.1;
              if (boss.kind === 'wolf_king' && (boss.def.stronger || boss.hp <= 2)) {
                fireBossOrbs(boss.def.stronger && boss.hp <= 2 ? [-0.3, 0, 0.3] : [-0.24, 0.24], boss.def.stronger ? 8.2 : 7.4);
              } else if (boss.kind === 'bee_queen') {
                fireBossOrbs(boss.hp <= 2 ? [-0.26, 0, 0.26] : [-0.2, 0.2], 7.4);
              } else if (boss.kind === 'chicken_king') {
                fireBossOrbs(boss.hp <= 2 ? [-0.28, 0, 0.28] : [-0.22, 0.22], 7.8);
              }
            }
          } else if (boss.state === 'fire_windup') {
            boss.stateTimer -= dt;
            boss.bodyGroup.rotation.x = -0.22;
            boss.eyeMat.emissiveIntensity = 1.4;
            if (boss.leftArm && boss.rightArm) {
              boss.leftArm.rotation.x = THREE.MathUtils.damp(boss.leftArm.rotation.x, -2.0, 10, dt);
              boss.rightArm.rotation.x = THREE.MathUtils.damp(boss.rightArm.rotation.x, -2.0, 10, dt);
            }
            if (boss.stateTimer <= 0) {
              const spreads =
                boss.kind === 'golem_king' || boss.kind === 'crab_king'
                  ? [-0.34, 0, 0.34]
                  : (boss.kind === 'dragon_king' || boss.kind === 'bee_queen' || boss.kind === 'chicken_king') &&
                      boss.hp <= 2
                    ? [-0.28, 0, 0.28]
                    : boss.kind === 'frog_king' || boss.kind === 'bee_queen'
                      ? [-0.22, 0.22]
                      : [0];
              const spd = boss.hp <= 1 ? 8.6 : boss.kind === 'frog_king' ? 6.4 : 7.5;
              fireBossOrbs(spreads, spd);
              boss.state = 'dizzy';
              boss.stateTimer = boss.hp === 1 ? 1.55 : 2.1;
            }
          } else if (boss.state === 'slam_leap') {
            boss.stateTimer -= dt;
            const total = boss.kind === 'golem_king' || boss.kind === 'crab_king' ? 0.85 : 0.92;
            const u = 1 - Math.max(0, boss.stateTimer / total);
            const jumpAmp =
              boss.kind === 'frog_king'
                ? 5.2
                : boss.kind === 'bee_queen'
                  ? 4.6
                  : boss.kind === 'chicken_king'
                    ? 4.4
                    : boss.kind === 'golem_king' || boss.kind === 'crab_king'
                      ? 1.5
                      : 4.2;
            boss.jumpY = Math.sin(u * Math.PI) * jumpAmp;
            if (boss.leftArm && boss.rightArm) {
              boss.leftArm.rotation.x = THREE.MathUtils.damp(boss.leftArm.rotation.x, -2.6, 12, dt);
              boss.rightArm.rotation.x = THREE.MathUtils.damp(boss.rightArm.rotation.x, -2.6, 12, dt);
            }
            boss.shockRing.visible = true;
            boss.shockOriginX = boss.x;
            boss.shockOriginZ = boss.z;
            boss.shockRing.position.set(boss.x, boss.def.y + 0.14, boss.z);
            boss.shockRing.scale.setScalar(1.4 + Math.sin(t * 28) * 0.25);
            boss.shockRingMat.opacity = 0.65;
            if (boss.stateTimer <= 0) {
              boss.jumpY = 0;
              if (boss.leftArm && boss.rightArm) {
                boss.leftArm.rotation.x = 0.48;
                boss.rightArm.rotation.x = 0.48;
              }
              boss.state = 'slam_land';
              boss.stateTimer = 1.25;
              boss.shockActive = true;
              boss.shockRadius = 1.1;
              this.shakeIntensity = 0.42;
              this.audio.playBossSlam();
              this.spawnBurst(boss.x, boss.def.y + 0.35, boss.z, boss.orbColor, 18, 6.2, 0.95, 10);
            }
          } else if (boss.state === 'slam_land') {
            boss.stateTimer -= dt;
            const ringSpeed = boss.kind === 'golem_king' ? 7.6 : boss.hp <= 1 ? 7.6 : 6.4;
            boss.shockRadius += dt * ringSpeed;
            boss.shockRing.scale.setScalar(boss.shockRadius);
            boss.shockRingMat.opacity = Math.max(0, 0.9 - boss.shockRadius / 8.8);
            if (boss.shockRadius > 8.4) {
              boss.shockActive = false;
              boss.shockRing.visible = false;
            }
            if (boss.stateTimer <= 0) {
              boss.shockActive = false;
              boss.shockRing.visible = false;
              boss.state = 'dizzy';
              boss.stateTimer = boss.hp === 1 ? 1.65 : 2.25;
            }
          } else if (boss.state === 'dizzy') {
            boss.stateTimer -= dt;
            boss.jumpY = 0;
            boss.bodyGroup.rotation.x = 0.2;
            boss.bodyGroup.rotation.z = Math.sin(t * 14) * 0.08;
            boss.eyeMat.emissiveIntensity = 0.35;
            if (boss.leftArm && boss.rightArm) {
              boss.leftArm.rotation.x = 0.12;
              boss.rightArm.rotation.x = 0.12;
            }
            if (boss.stateTimer <= 0) {
              boss.bodyGroup.rotation.z = 0;
              boss.bodyGroup.rotation.x = 0;
              boss.state = 'patrol';
              boss.stateTimer = boss.hp === 1 ? 1.15 : 1.7;
            }
          }
        } else {
          boss.jumpY = Math.sin(t * 2.2) * 0.14;
        }
        boss.group.position.set(boss.x, boss.y + boss.jumpY, boss.z);

        // Update active boss projectile orbs
        for (const fb of boss.fireballs) {
          if (!fb.active) continue;
          fb.life -= dt;
          fb.x += fb.vx * dt;
          fb.z += fb.vz * dt;
          fb.mesh.position.set(fb.x, fb.y + Math.sin(t * 14) * 0.08, fb.z);
          fb.mesh.rotation.y += dt * 7;
          if (fb.life <= 0) {
            fb.active = false;
            fb.mesh.visible = false;
          }
        }
      }
    }

    // Smooth rising Victory Flag animation after defeating a royal boss!
    if (this.goalRevealActive && this.goalRevealProgress < 1) {
      this.goalRevealProgress = Math.min(1, this.goalRevealProgress + dt * 0.85);
      const easeOutBack = 1 + 2.1 * Math.pow(this.goalRevealProgress - 1, 3) + 1.1 * Math.pow(this.goalRevealProgress - 1, 2);
      const lvl = LEVELS[this.levelIndex];
      this.world.goalGroup.visible = true;
      this.world.goalGroup.position.y = lvl.goal.y - 6.5 * (1 - easeOutBack);
    }

    // Rolling barrels
    for (const br of this.world.barrels) {
      const len = Math.hypot(
        br.track.endX - br.track.startX,
        br.track.endZ - br.track.startZ
      );
      const speedNorm = br.track.speed / Math.max(1, len);
      br.progress = (br.progress + speedNorm * dt) % 1;
      br.x = THREE.MathUtils.lerp(br.track.startX, br.track.endX, br.progress);
      br.y = THREE.MathUtils.lerp(br.track.startY, br.track.endY, br.progress) + 0.56;
      br.z = THREE.MathUtils.lerp(br.track.startZ, br.track.endZ, br.progress);
      br.mesh.position.set(br.x, br.y, br.z);
      br.mesh.rotation.x += dt * br.track.speed * 1.8;
    }

    // Swinging pendulums
    for (const p of this.world.pendulums) {
      p.angle = Math.sin(t * p.def.speed + (p.def.phase ?? 0)) * p.def.maxAngle;
      if (p.def.axis === 'x') {
        p.pivot.rotation.z = p.angle;
        p.headWorldPos.set(
          p.def.x + Math.sin(p.angle) * p.def.length,
          p.def.y - Math.cos(p.angle) * p.def.length,
          p.def.z
        );
      } else {
        p.pivot.rotation.x = p.angle;
        p.headWorldPos.set(
          p.def.x,
          p.def.y - Math.cos(p.angle) * p.def.length,
          p.def.z + Math.sin(p.angle) * p.def.length
        );
      }
    }

    // Pop-up spike blocks with clear amber telegraph windup!
    for (const sb of this.world.spikeBlocks) {
      const cycle = ((t + (sb.def.phase ?? 0)) % sb.def.period) / sb.def.period;
      if (cycle < 0.45) {
        // Safe lowered phase
        sb.active = false;
        sb.heightOffset = THREE.MathUtils.damp(sb.heightOffset, -0.78, 12, dt);
        sb.warningRingMat.emissiveIntensity = 0.08;
      } else if (cycle < 0.65) {
        // Telegraph windup! Flashes warm amber & peeks up gently
        sb.active = false;
        sb.heightOffset = THREE.MathUtils.damp(sb.heightOffset, -0.44, 14, dt);
        sb.warningRingMat.emissiveIntensity = 0.7 + Math.sin(t * 28) * 0.45;
      } else {
        // Extended hazard phase
        sb.active = true;
        sb.heightOffset = THREE.MathUtils.damp(sb.heightOffset, 0.14, 24, dt);
        sb.warningRingMat.emissiveIntensity = 1.1;
      }
      sb.spikeGroup.position.y = sb.heightOffset;
    }

    // Sweeping windmills
    for (const wm of this.world.windmills) {
      wm.angle += wm.def.speed * dt;
      wm.rotor.rotation.y = wm.angle;
    }

    // Fluttering goal pennants & glowing ring
    this.world.goalPennants.forEach((pen, i) => {
      pen.rotation.y = (i === 0 ? Math.PI : 0) + Math.sin(t * 6.5 + i) * 0.16;
    });
    const glowScale = 1 + Math.sin(t * 3.8) * 0.06;
    this.world.goalGlow.scale.set(glowScale, glowScale, 1);

    // Subtle checkpoint flag wave & rise
    for (const cp of this.world.checkpoints) {
      if (cp.activated) {
        cp.flag.position.y = THREE.MathUtils.damp(cp.flag.position.y, 2.38, 6, dt);
        cp.flag.rotation.y = Math.sin(t * 7.2) * 0.15;
      }
    }
  }

  private findGroundBelow(x: number, y: number, z: number): {
    groundY: number | null;
    platform: PlatformRuntime | null;
  } {
    if (!this.world) return { groundY: null, platform: null };
    let bestY: number | null = null;
    let bestPlat: PlatformRuntime | null = null;

    for (const plat of this.world.platforms) {
      if (plat.state === 'fallen') continue;
      const hw = plat.def.w / 2 + PLAYER_RADIUS * 0.55;
      const hd = plat.def.d / 2 + PLAYER_RADIUS * 0.55;
      if (Math.abs(x - plat.x) <= hw && Math.abs(z - plat.z) <= hd) {
        if (plat.y <= y + 0.45 && (bestY === null || plat.y > bestY)) {
          bestY = plat.y;
          bestPlat = plat;
        }
      }
    }

    for (const crate of this.world.crates) {
      const topY = crate.y + crate.h;
      const hw = crate.w / 2 + PLAYER_RADIUS * 0.48;
      const hd = crate.d / 2 + PLAYER_RADIUS * 0.48;
      if (Math.abs(x - crate.x) <= hw && Math.abs(z - crate.z) <= hd) {
        if (topY <= y + 0.42 && (bestY === null || topY > bestY)) {
          bestY = topY;
          bestPlat = null;
        }
      }
    }

    for (const fence of this.world.fences) {
      const topY = fence.y + fence.h;
      const hw = fence.w / 2 + PLAYER_RADIUS * 0.35;
      const hd = fence.d / 2 + PLAYER_RADIUS * 0.35;
      if (Math.abs(x - fence.x) <= hw && Math.abs(z - fence.z) <= hd) {
        if (topY <= y + 0.36 && (bestY === null || topY > bestY)) {
          bestY = topY;
          bestPlat = null;
        }
      }
    }

    // Solid standable top surface on sweeping windmill center hubs
    for (const wm of this.world.windmills) {
      const topY = wm.def.y + 1.4;
      const hubRadius = 0.78 + PLAYER_RADIUS * 0.45;
      if (Math.hypot(x - wm.def.x, z - wm.def.z) <= hubRadius) {
        if (topY <= y + 0.45 && (bestY === null || topY > bestY)) {
          bestY = topY;
          bestPlat = null;
        }
      }
    }

    return { groundY: bestY, platform: bestPlat };
  }

  private updatePlayerPhysics(dt: number): void {
    const p = this.leader;
    const prevY = p.y;

    // Gentle camera yaw nudge with Q / E
    if (this.keys.has('KeyQ')) this.camYaw += dt * 1.45;
    if (this.keys.has('KeyE')) this.camYaw -= dt * 1.45;

    // Carry player with moving platform they stand on
    if (p.grounded && p.standingPlatform && p.standingPlatform.state !== 'fallen') {
      p.x += p.standingPlatform.vx * dt;
      p.z += p.standingPlatform.vz * dt;
      p.y += p.standingPlatform.vy * dt;
    }

    // Timers
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.dashCooldownTimer > 0) this.dashCooldownTimer = Math.max(0, this.dashCooldownTimer - dt);
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.lastBonkToast = '';
    }

    if (p.grounded) {
      this.coyoteTimer = COYOTE_TIME;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    // Horizontal motion
    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      p.vx = this.dashDirX * DASH_SPEED;
      p.vz = this.dashDirZ * DASH_SPEED;
    } else {
      const inp = this.getMoveInput();
      const targetVx = inp.x * RUN_SPEED;
      const targetVz = inp.z * RUN_SPEED;
      const accel = p.grounded ? 15 : 9.5;
      p.vx = THREE.MathUtils.damp(p.vx, targetVx, accel, dt);
      p.vz = THREE.MathUtils.damp(p.vz, targetVz, accel, dt);
      if (inp.len > 0.08) {
        const targetYaw = Math.atan2(inp.x, inp.z);
        let diff = targetYaw - p.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        p.yaw += diff * (1 - Math.exp(-14 * dt));
      }
    }

    // Jump + Double Jump (+ Triple Jump when power-up is active!)
    const maxJumps = this.tripleJumpTimer > 0 ? 3 : 2;
    if (this.jumpBufferTimer > 0) {
      if (this.coyoteTimer > 0) {
        p.vy = JUMP_VEL;
        p.grounded = false;
        p.standingPlatform = null;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.jumpsUsed = 1;
        p.squashX = 0.78;
        p.squashY = 1.28;
        this.audio.playJump(false);
        this.spawnBurst(p.x, p.y + 0.1, p.z, 0xf2eee4, 6, 2.5, 0.75, 6);
      } else if (this.jumpsUsed < maxJumps) {
        const isTriple = this.jumpsUsed === 2;
        p.vy = isTriple ? DOUBLE_JUMP_VEL + 1.4 : DOUBLE_JUMP_VEL;
        this.jumpBufferTimer = 0;
        this.jumpsUsed += 1;
        p.squashX = isTriple ? 0.74 : 0.8;
        p.squashY = isTriple ? 1.32 : 1.24;
        this.getLeaderRig().spinAngle = Math.PI * 2;
        if (isTriple) {
          this.audio.playTripleJump();
          this.spawnBurst(p.x, p.y + 0.2, p.z, 0xd966ff, 14, 4.6, 0.78, 3);
        } else {
          this.audio.playJump(true);
          this.spawnBurst(p.x, p.y + 0.2, p.z, 0xfff5b0, 9, 3.6, 0.7, 3);
        }
      }
    }

    // Gravity
    p.vy -= GRAVITY * dt;
    p.vy = Math.max(p.vy, -28);

    // Integrate
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;

    // Gentle crate side push-out (if bumping horizontally below crate top)
    if (this.world) {
      for (const crate of this.world.crates) {
        if (p.y < crate.y + crate.h - 0.35 && p.y + PLAYER_HEIGHT > crate.y + 0.1) {
          const hw = crate.w / 2 + PLAYER_RADIUS;
          const hd = crate.d / 2 + PLAYER_RADIUS;
          const dx = p.x - crate.x;
          const dz = p.z - crate.z;
          if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
            if (hw - Math.abs(dx) < hd - Math.abs(dz)) {
              p.x += dx >= 0 ? hw - Math.abs(dx) : -(hw - Math.abs(dx));
              p.vx = 0;
            } else {
              p.z += dz >= 0 ? hd - Math.abs(dz) : -(hd - Math.abs(dz));
              p.vz = 0;
            }
          }
        }
      }

      // Solid fence barriers: players cannot run or dash through fences and must jump over them
      for (const fence of this.world.fences) {
        if (p.y < fence.y + fence.h - 0.1 && p.y + PLAYER_HEIGHT > fence.y + 0.05) {
          const hw = fence.w / 2 + PLAYER_RADIUS;
          const hd = fence.d / 2 + PLAYER_RADIUS;
          const dx = p.x - fence.x;
          const dz = p.z - fence.z;
          if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
            const overlapX = hw - Math.abs(dx);
            const overlapZ = hd - Math.abs(dz);
            if (overlapX < overlapZ) {
              p.x += dx >= 0 ? overlapX : -overlapX;
              if ((dx >= 0 && p.vx < 0) || (dx < 0 && p.vx > 0)) p.vx = 0;
              if (this.dashTimer > 0 && Math.sign(this.dashDirX) === (dx >= 0 ? -1 : 1)) {
                this.dashTimer = 0;
              }
            } else {
              p.z += dz >= 0 ? overlapZ : -overlapZ;
              if ((dz >= 0 && p.vz < 0) || (dz < 0 && p.vz > 0)) p.vz = 0;
              if (this.dashTimer > 0 && Math.sign(this.dashDirZ) === (dz >= 0 ? -1 : 1)) {
                this.dashTimer = 0;
              }
            }
          }
        }
      }

      // Solid windmill center hub cylinder: cannot walk or dash through the middle; jump on top instead!
      for (const wm of this.world.windmills) {
        const hubTop = wm.def.y + 1.4;
        if (p.y < hubTop - 0.18 && p.y + PLAYER_HEIGHT > wm.def.y + 0.05) {
          const dx = p.x - wm.def.x;
          const dz = p.z - wm.def.z;
          const dist = Math.hypot(dx, dz);
          const minDist = 0.86 + PLAYER_RADIUS;
          if (dist < minDist) {
            const nx = dist > 0.0001 ? dx / dist : 0;
            const nz = dist > 0.0001 ? dz / dist : 1;
            p.x = wm.def.x + nx * minDist;
            p.z = wm.def.z + nz * minDist;
            const vn = p.vx * nx + p.vz * nz;
            if (vn < 0) {
              p.vx -= vn * nx;
              p.vz -= vn * nz;
            }
            if (this.dashTimer > 0 && this.dashDirX * nx + this.dashDirZ * nz < -0.2) {
              this.dashTimer = 0;
            }
          }
        }
      }
    }

    // Ground landing check
    const wasGrounded = p.grounded;
    const groundInfo = this.findGroundBelow(p.x, prevY, p.z);
    if (groundInfo.groundY !== null && p.vy <= 0 && p.y <= groundInfo.groundY) {
      if (!wasGrounded && p.vy < -5.5) {
        p.squashX = 1.24;
        p.squashY = 0.76;
        this.spawnBurst(p.x, groundInfo.groundY + 0.08, p.z, 0xe8e2d5, 5, 2.2, 0.7, 5);
      }
      p.y = groundInfo.groundY;
      p.vy = 0;
      p.grounded = true;
      p.standingPlatform = groundInfo.platform;
      this.jumpsUsed = 0;

      // Trigger crumble tile shake
      if (groundInfo.platform?.def.crumble && groundInfo.platform.state === 'solid') {
        groundInfo.platform.state = 'shaking';
        groundInfo.platform.stateTimer = 0;
      }
    } else if (groundInfo.groundY === null || p.y > groundInfo.groundY + 0.14) {
      p.grounded = false;
      p.standingPlatform = null;
    }

    // Relax squash & stretch smoothly
    p.squashX = THREE.MathUtils.damp(p.squashX, 1, 12, dt);
    p.squashY = THREE.MathUtils.damp(p.squashY, 1, 12, dt);

    // Record exact continuous trail sample (captures XZ steps AND vertical jumps!)
    const head = this.leaderTrail[this.leaderTrail.length - 1];
    const plat = p.grounded ? p.standingPlatform : null;
    const relX = head
      ? p.x - head.x - (head.platform && head.platform === plat ? plat.x - (head.x - head.localX) : 0)
      : 1;
    const relZ = head
      ? p.z - head.z - (head.platform && head.platform === plat ? plat.z - (head.z - head.localZ) : 0)
      : 1;
    const stepXZ = Math.hypot(relX, relZ);
    const stepY = head ? Math.abs(p.y - head.y - (head.platform && head.platform === plat ? plat.y - (head.y - head.localY) : 0)) : 1;
    if (!head || stepXZ >= 0.08 || stepY >= 0.12) {
      // Add tiny vertical arc weight when moving purely up/down so jumps replay crisply
      const advance = Math.max(stepXZ, stepY * 0.35);
      this.leaderTotalDist += advance;
      this.leaderTrail.push({
        x: p.x,
        y: p.y,
        z: p.z,
        yaw: p.yaw,
        grounded: p.grounded,
        vy: p.vy,
        dist: this.leaderTotalDist,
        platform: plat,
        localX: plat ? p.x - plat.x : 0,
        localY: plat ? p.y - plat.y : 0,
        localZ: plat ? p.z - plat.z : 0,
      });
      if (this.leaderTrail.length > 160) {
        this.leaderTrail.shift();
      }
    }

    // Fall into sky check
    if (p.y < LEVELS[this.levelIndex].fallThreshold) {
      this.handleFallOff();
    }
  }

  private sampleTrailPoint(targetDist: number): TrailSample | null {
    const trail = this.leaderTrail;
    if (trail.length === 0) return null;
    if (targetDist <= trail[0].dist) return trail[0];
    const last = trail[trail.length - 1];
    if (targetDist >= last.dist) return last;

    for (let i = trail.length - 1; i > 0; i--) {
      const a = trail[i - 1];
      const b = trail[i];
      if (targetDist >= a.dist && targetDist <= b.dist) {
        const span = Math.max(0.0001, b.dist - a.dist);
        const u = (targetDist - a.dist) / span;

        // If standing on a live moving platform, follow its LIVE position so the companion never floats off!
        let ax = a.x;
        let ay = a.y;
        let az = a.z;
        if (a.platform && a.platform.state !== 'fallen' && a.platform.def.move) {
          ax = a.platform.x + a.localX;
          ay = a.platform.y + a.localY;
          az = a.platform.z + a.localZ;
        }
        let bx = b.x;
        let by = b.y;
        let bz = b.z;
        if (b.platform && b.platform.state !== 'fallen' && b.platform.def.move) {
          bx = b.platform.x + b.localX;
          by = b.platform.y + b.localY;
          bz = b.platform.z + b.localZ;
        }

        // Handle crumbling platform that already dropped -> keep companion safely near leader height
        const fellCloud =
          (a.platform && a.platform.state === 'fallen') ||
          (b.platform && b.platform.state === 'fallen');
        if (fellCloud) {
          return {
            ...last,
            x: THREE.MathUtils.lerp(this.companion.x, this.leader.x, 0.2),
            y: Math.max(ay, this.leader.y),
            z: THREE.MathUtils.lerp(this.companion.z, this.leader.z, 0.2),
            grounded: false,
            vy: 3.5,
          };
        }

        let dyaw = b.yaw - a.yaw;
        while (dyaw > Math.PI) dyaw -= Math.PI * 2;
        while (dyaw < -Math.PI) dyaw += Math.PI * 2;

        return {
          x: ax + (bx - ax) * u,
          y: ay + (by - ay) * u,
          z: az + (bz - az) * u,
          yaw: a.yaw + dyaw * u,
          grounded: a.grounded && b.grounded,
          vy: a.vy + (b.vy - a.vy) * u,
          dist: targetDist,
          platform: u < 0.5 ? a.platform : b.platform,
          localX: 0,
          localY: 0,
          localZ: 0,
        };
      }
    }
    return trail[0];
  }

  private updateCompanionAI(dt: number): void {
    const c = this.companion;
    const l = this.leader;
    const prevX = c.x;
    const prevZ = c.z;
    const wasGrounded = c.grounded;

    // Follow EXACTLY behind the leader along the recorded footsteps & jump arc (zero sideways push!)
    const targetDist = Math.max(0, this.leaderTotalDist - FOLLOW_DISTANCE);
    const sample = this.sampleTrailPoint(targetDist);

    if (sample) {
      const k = 1 - Math.exp(-22 * dt);
      c.x += (sample.x - c.x) * k;
      c.y += (sample.y - c.y) * k;
      c.z += (sample.z - c.z) * k;

      // Facing follows exact trail direction smoothly
      let diff = sample.yaw - c.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      c.yaw += diff * (1 - Math.exp(-14 * dt));

      c.grounded = sample.grounded;
      c.vy = sample.vy;

      // Subtle landing squash when mirroring leader's landing!
      if (!wasGrounded && c.grounded) {
        c.squashX = 1.18;
        c.squashY = 0.82;
      } else if (wasGrounded && !c.grounded && c.vy > 3.5) {
        c.squashX = 0.84;
        c.squashY = 1.2;
      }
    }

    // Drive velocity strictly from real visual displacement so run cycle matches footsteps 1:1
    if (dt > 0.0001) {
      c.vx = (c.x - prevX) / dt;
      c.vz = (c.z - prevZ) / dt;
    } else {
      c.vx = 0;
      c.vz = 0;
    }

    // Safety net: if leader ever leaps far ahead (e.g. giant spring launch), glide gently onto trail
    if (Math.hypot(l.x - c.x, l.z - c.z) > 10 || c.y < LEVELS[this.levelIndex].fallThreshold + 1) {
      const resetBack = this.sampleTrailPoint(Math.max(0, this.leaderTotalDist - FOLLOW_DISTANCE));
      if (resetBack) {
        c.x = resetBack.x;
        c.y = resetBack.y;
        c.z = resetBack.z;
        c.grounded = resetBack.grounded;
      }
    }

    c.squashX = THREE.MathUtils.damp(c.squashX, 1, 12, dt);
    c.squashY = THREE.MathUtils.damp(c.squashY, 1, 12, dt);
  }

  private checkInteractions(): void {
    if (!this.world) return;
    const p = this.leader;
    const c = this.companion;
    const lvl = LEVELS[this.levelIndex];

    // 1. Coins (both Gregorio & Gisselle collect cooperatively + magnet pull!)
    for (const coin of this.world.coins) {
      if (coin.collected) continue;
      if (this.magnetTimer > 0) {
        const mx = p.x - coin.mesh.position.x;
        const mz = p.z - coin.mesh.position.z;
        const my = p.y + 0.8 - coin.mesh.position.y;
        const md = Math.hypot(mx, my, mz);
        if (md > 0.2 && md < 10.5) {
          const pull = Math.min(md, 0.28 + (10.5 - md) * 0.035);
          coin.mesh.position.x += (mx / md) * pull;
          coin.mesh.position.z += (mz / md) * pull;
          coin.baseY += (my / md) * pull * 0.85;
        }
      }
      const dLead = Math.hypot(p.x - coin.mesh.position.x, p.y + 0.8 - coin.mesh.position.y, p.z - coin.mesh.position.z);
      const dComp = Math.hypot(c.x - coin.mesh.position.x, c.y + 0.8 - coin.mesh.position.y, c.z - coin.mesh.position.z);
      if (dLead < 1.45 || dComp < 1.25) {
        coin.collected = true;
        coin.mesh.visible = false;
        this.coinsCollected += 1;
        this.combo += 1;
        this.comboTimer = 2.6;
        const pts = 100 + Math.min(this.combo - 1, 5) * 20;
        this.score += pts;
        this.audio.playCoin(this.combo);
        this.spawnBurst(coin.mesh.position.x, coin.mesh.position.y, coin.mesh.position.z, 0xffd740, 8, 4.4, 0.72, 6);
        this.pushHud(true);
      }
    }

    // 2. Duo Hearts
    const maxHearts = this.getMaxHearts();
    for (const h of this.world.hearts) {
      if (h.collected) continue;
      const dLead = Math.hypot(p.x - h.def.x, p.y + 0.85 - h.mesh.position.y, p.z - h.def.z);
      if (dLead < 1.25) {
        h.collected = true;
        h.mesh.visible = false;
        if (this.hearts < maxHearts) this.hearts += 1;
        this.score += 250;
        this.audio.playHeart();
        this.spawnBurst(h.def.x, h.mesh.position.y, h.def.z, 0xff5a6b, 14, 5.2, 0.85, 5);
        this.lastBonkToast = '+1 Corazón';
        this.toastTimer = 1.6;
        this.pushHud(true);
      }
    }

    // 2b. Mystery Power-Up Boxes (shield / magnet / tripleJump)
    for (const box of this.world.powerUpBoxes) {
      if (box.opened) continue;
      const dXZ = Math.hypot(p.x - box.def.x, p.z - box.def.z);
      if (dXZ < 1.25 && Math.abs(p.y + 0.75 - box.mesh.position.y) < 1.5) {
        box.opened = true;
        box.mesh.visible = false;
        this.score += 200;
        this.audio.playPowerUp();
        if (box.def.kind === 'shield') {
          this.shieldActive = true;
          this.lastBonkToast = '¡Escudo Mágico!';
          this.spawnBurst(box.def.x, box.mesh.position.y, box.def.z, 0x38d9ff, 18, 5.8, 0.9, 6);
        } else if (box.def.kind === 'magnet') {
          this.magnetTimer = 12.0;
          this.lastBonkToast = '¡Imán de Monedas! (12s)';
          this.spawnBurst(box.def.x, box.mesh.position.y, box.def.z, 0xffd147, 18, 5.8, 0.9, 6);
        } else {
          this.tripleJumpTimer = 14.0;
          this.lastBonkToast = '¡Salto Triple! (14s)';
          this.spawnBurst(box.def.x, box.mesh.position.y, box.def.z, 0xd966ff, 18, 5.8, 0.9, 6);
        }
        this.toastTimer = 2.0;
        this.pushHud(true);
      }
    }

    // 3. Checkpoints
    for (const cp of this.world.checkpoints) {
      if (cp.activated) continue;
      const d = Math.hypot(p.x - cp.def.x, p.z - cp.def.z);
      if (d < 2.2 && Math.abs(p.y - cp.def.y) < 2.5) {
        cp.activated = true;
        cp.flagMat.color.setHex(0xffc933);
        this.checkpointPos = { x: cp.def.x, y: cp.def.y, z: cp.def.z };
        this.audio.playCheckpoint();
        this.spawnBurst(cp.def.x, cp.def.y + 2.4, cp.def.z, 0xffd54f, 16, 5.5, 0.85, 6);
        this.lastBonkToast = 'Punto de control';
        this.toastTimer = 1.8;
        this.pushHud(true);
      }
    }

    // 4. Spring Mushrooms
    for (const s of this.world.springs) {
      const d = Math.hypot(p.x - s.def.x, p.z - s.def.z);
      if (d < 1.15 && p.y >= s.def.y - 0.1 && p.y <= s.def.y + 1.0 && p.vy <= 2.5) {
        p.vy = s.def.power ?? 16.5;
        p.grounded = false;
        p.standingPlatform = null;
        this.jumpsUsed = 1;
        p.squashX = 0.72;
        p.squashY = 1.38;
        s.squashTimer = 0.45;
        this.audio.playSpring();
        this.spawnBurst(s.def.x, s.def.y + 0.75, s.def.z, 0xfff0c2, 10, 4.8, 0.8, 6);
      }
    }

    // 5. Patrol Beetles (Stompable!)
    for (const b of this.world.beetles) {
      if (!b.alive) continue;
      const distXZ = Math.hypot(p.x - b.x, p.z - b.z);
      if (distXZ < 0.92 && Math.abs(p.y - b.y) < 0.95) {
        // Falling from above -> STOMP!
        if (p.vy < -1.0 && p.y > b.y + 0.34) {
          b.alive = false;
          b.group.visible = false;
          p.vy = 11.2;
          this.jumpsUsed = 1;
          p.squashX = 1.3;
          p.squashY = 0.72;
          this.hitstopTimer = 0.055;
          this.shakeIntensity = 0.24;
          this.score += 300;
          this.audio.playStomp();
          this.spawnBurst(b.x, b.y + 0.5, b.z, 0xffc13b, 14, 5.4, 0.9, 10);
          this.lastBonkToast = '+300';
          this.toastTimer = 1.1;
          this.pushHud(true);
        } else {
          this.takeDamage(p.x - b.x, p.z - b.z);
        }
      }
    }

    // 5b. Hopping Frogs (Stompable in 1 hit!)
    for (const f of this.world.frogs) {
      if (!f.alive) continue;
      const distXZ = Math.hypot(p.x - f.x, p.z - f.z);
      if (distXZ < 0.9 && Math.abs(p.y - f.y) < 0.95) {
        if (p.vy < -0.9 && p.y > f.y + 0.3) {
          f.alive = false;
          f.group.visible = false;
          p.vy = 11.8;
          this.jumpsUsed = 1;
          p.squashX = 1.28;
          p.squashY = 0.74;
          this.hitstopTimer = 0.05;
          this.shakeIntensity = 0.22;
          this.score += 300;
          this.audio.playStomp();
          this.spawnBurst(f.x, f.y + 0.5, f.z, 0x62d96a, 14, 5.2, 0.9, 10);
          this.lastBonkToast = '+300';
          this.toastTimer = 1.1;
          this.pushHud(true);
        } else {
          this.takeDamage(p.x - f.x, p.z - f.z);
        }
      }
    }

    // 5c. Stylized Big Bad Wolves (Tougher: takes 2 stomps!)
    for (const w of this.world.wolves) {
      if (!w.alive) continue;
      const distXZ = Math.hypot(p.x - w.x, p.z - w.z);
      if (distXZ < 1.05 && Math.abs(p.y - w.y) < 1.25) {
        if (p.vy < -0.9 && p.y > w.y + 0.58) {
          if (w.hurtTimer <= 0) {
            w.hp -= 1;
            p.vy = 12.6;
            this.jumpsUsed = 1;
            p.squashX = 1.32;
            p.squashY = 0.7;
            this.hitstopTimer = 0.065;
            this.shakeIntensity = 0.32;
            this.audio.playStomp();
            if (w.hp <= 0) {
              w.alive = false;
              w.group.visible = false;
              this.score += 500;
              this.spawnBurst(w.x, w.y + 0.9, w.z, 0xff9b42, 18, 6.0, 1.0, 12);
              this.lastBonkToast = '+500';
            } else {
              w.hurtTimer = 0.75;
              w.state = 'cooldown';
              w.stateTimer = 0.65;
              this.score += 250;
              this.audio.playWolfAlert();
              this.spawnBurst(w.x, w.y + 0.95, w.z, 0xffd166, 12, 4.8, 0.9, 8);
              this.lastBonkToast = '+250';
            }
            this.toastTimer = 1.1;
            this.pushHud(true);
          }
        } else if (w.hurtTimer <= 0) {
          this.takeDamage(p.x - w.x, p.z - w.z);
        }
      }
    }

    // 5d. Friendly Invincible Chickens (never take or deal damage!)
    for (const c of this.world.chickens) {
      const distXZ = Math.hypot(p.x - c.x, p.z - c.z);
      if (distXZ < 0.95 && Math.abs(p.y - c.y) < 1.05 && c.cluckCooldown <= 0) {
        c.hopTimer = 0.42;
        c.cluckCooldown = 1.15;
        this.audio.playCluck();
        this.spawnBurst(c.x, c.y + 0.7, c.z, 0xfff8e8, 7, 3.6, 0.75, 4);
      }
    }

    // 5d1. Evil Black Chickens (Gallinas Malvadas — 1 stomp, black & yellow feather burst!)
    for (const ec of this.world.evilChickens) {
      if (!ec.alive) continue;
      const distXZ = Math.hypot(p.x - ec.x, p.z - ec.z);
      if (distXZ < 0.95 && Math.abs(p.y - ec.y) < 1.05) {
        if (p.vy < -0.7 && p.y > ec.y + 0.34) {
          ec.alive = false;
          ec.group.visible = false;
          p.vy = 12.2;
          this.jumpsUsed = 1;
          p.squashX = 1.3;
          p.squashY = 0.72;
          this.hitstopTimer = 0.055;
          this.shakeIntensity = 0.24;
          this.score += 350;
          this.audio.playStomp();
          this.spawnBurst(ec.x, ec.y + 0.55, ec.z, 0x24262e, 10, 5.2, 0.9, 10);
          this.spawnBurst(ec.x, ec.y + 0.7, ec.z, 0xffe433, 6, 4.6, 0.75, 6);
          this.lastBonkToast = '+350';
          this.toastTimer = 1.1;
          this.pushHud(true);
        } else {
          this.takeDamage(p.x - ec.x, p.z - ec.z);
        }
      }
    }

    // 5d2. Hovering Bees (Abeja Guardiana — 1 stomp, no boss!)
    for (const bee of this.world.bees) {
      if (!bee.alive) continue;
      const distXZ = Math.hypot(p.x - bee.x, p.z - bee.z);
      if (distXZ < 0.95 && Math.abs(p.y + 0.55 - bee.y) < 1.0) {
        if (p.vy < -0.6 && p.y > bee.y - 0.15) {
          bee.alive = false;
          bee.group.visible = false;
          p.vy = 12.2;
          this.jumpsUsed = 1;
          p.squashX = 1.28;
          p.squashY = 0.74;
          this.hitstopTimer = 0.05;
          this.shakeIntensity = 0.22;
          this.score += 300;
          this.audio.playStomp();
          this.spawnBurst(bee.x, bee.y, bee.z, 0xffd042, 14, 5.2, 0.9, 10);
          this.lastBonkToast = '+300';
          this.toastTimer = 1.1;
          this.pushHud(true);
        } else {
          this.takeDamage(p.x - bee.x, p.z - bee.z);
        }
      }
    }

    // 5d3. Scuttling Crabs (Cangrejo de Nube — 1 stomp, no boss!)
    for (const crab of this.world.crabs) {
      if (!crab.alive) continue;
      const distXZ = Math.hypot(p.x - crab.x, p.z - crab.z);
      if (distXZ < 1.05 && Math.abs(p.y - crab.y) < 1.0) {
        if (p.vy < -0.8 && p.y > crab.y + 0.34) {
          crab.alive = false;
          crab.group.visible = false;
          p.vy = 11.8;
          this.jumpsUsed = 1;
          p.squashX = 1.3;
          p.squashY = 0.72;
          this.hitstopTimer = 0.055;
          this.shakeIntensity = 0.24;
          this.score += 300;
          this.audio.playStomp();
          this.spawnBurst(crab.x, crab.y + 0.55, crab.z, 0xec5b42, 14, 5.4, 0.9, 10);
          this.lastBonkToast = '+300';
          this.toastTimer = 1.1;
          this.pushHud(true);
        } else {
          this.takeDamage(p.x - crab.x, p.z - crab.z);
        }
      }
    }

    // 5e. Crystal Golems (Level 8 tough enemies: jump shockwave ring, stomp crown twice!)
    for (const g of this.world.golems) {
      if (!g.alive) continue;
      if (g.shockActive) {
        const distRing = Math.hypot(p.x - g.x, p.z - g.z);
        if (Math.abs(distRing - g.shockRadius) < 0.72 && p.y < g.y + 0.85) {
          this.takeDamage(p.x - g.x, p.z - g.z);
        }
      }
      const distXZ = Math.hypot(p.x - g.x, p.z - g.z);
      if (distXZ < 1.38 && Math.abs(p.y - g.y) < 2.55) {
        if (p.vy < -0.6 && p.y > g.y + 1.15) {
          if (g.hurtTimer <= 0) {
            g.hp -= 1;
            p.vy = 13.4;
            this.jumpsUsed = 1;
            p.squashX = 1.34;
            p.squashY = 0.68;
            this.hitstopTimer = 0.07;
            this.shakeIntensity = 0.34;
            this.audio.playStomp();
            if (g.hp <= 0) {
              g.alive = false;
              g.group.visible = false;
              g.shockActive = false;
              g.shockRing.visible = false;
              this.score += 600;
              this.spawnBurst(g.x, g.y + 1.3, g.z, 0x3ef0e4, 22, 6.5, 1.0, 14);
              this.lastBonkToast = '+600';
            } else {
              g.hurtTimer = 0.85;
              g.shockActive = false;
              g.shockRing.visible = false;
              g.state = 'dizzy';
              g.stateTimer = 1.15;
              this.score += 350;
              this.spawnBurst(g.x, g.y + 1.85, g.z, 0xffd042, 14, 5.2, 0.9, 10);
              this.lastBonkToast = '+350';
            }
            this.toastTimer = 1.2;
            this.pushHud(true);
          }
        } else if (g.hurtTimer <= 0) {
          this.takeDamage(p.x - g.x, p.z - g.z);
        }
      }
    }

    // 5f. Royal Bosses (Levels 3, 5, 7, 9, 11, 13, 15, and Final Dragon on Level 17!)
    const boss = this.world.boss;
    if (boss && !boss.defeated && boss.active) {
      if (boss.shockActive) {
        const distRing = Math.hypot(p.x - boss.shockOriginX, p.z - boss.shockOriginZ);
        if (Math.abs(distRing - boss.shockRadius) < 0.78 && p.y < boss.def.y + 0.9) {
          this.takeDamage(p.x - boss.shockOriginX, p.z - boss.shockOriginZ);
        }
      }
      for (const fb of boss.fireballs) {
        if (!fb.active) continue;
        const distFb = Math.hypot(p.x - fb.x, p.y + 0.7 - fb.y, p.z - fb.z);
        if (distFb < 0.98) {
          fb.active = false;
          fb.mesh.visible = false;
          this.takeDamage(fb.vx, fb.vz);
        }
      }
      const bossTopY = boss.y + boss.jumpY;
      const distXZ = Math.hypot(p.x - boss.x, p.z - boss.z);
      if (distXZ < boss.hitRadius && p.y < bossTopY + boss.stompHeight + 1.65 && p.y + 1.0 > bossTopY) {
        if (p.vy < -0.5 && p.y > bossTopY + boss.stompHeight) {
          if (boss.hurtTimer <= 0) {
            boss.hp -= 1;
            p.vy = 14.5;
            this.jumpsUsed = 1;
            p.squashX = 1.38;
            p.squashY = 0.64;
            this.hitstopTimer = 0.09;
            this.shakeIntensity = 0.45;
            this.audio.playStomp();
            if (boss.hp <= 0) {
              boss.defeated = true;
              boss.active = false;
              boss.shockActive = false;
              boss.shockRing.visible = false;
              for (const fb of boss.fireballs) {
                fb.active = false;
                fb.mesh.visible = false;
              }
              this.score += boss.defeatScore;
              this.goalRevealActive = true;
              this.goalRevealProgress = 0;
              this.world.goalGroup.visible = true;
              this.audio.playFlagAppear();
              this.spawnBurst(boss.x, bossTopY + 1.8, boss.z, boss.orbColor, 30, 8.2, 1.25, 18);
              this.spawnBurst(lvl.goal.x, lvl.goal.y + 2.5, lvl.goal.z, 0xfff3a1, 24, 7.0, 1.15, 14);
              if (this.bossRushActive) {
                this.bossRushTotalScore = this.score;
                const isLast = this.bossRushIndex >= BOSS_LEVEL_INDICES.length - 1;
                this.bossRushAdvanceTimer = 1.5;
                this.lastBonkToast = isLast
                  ? `¡${boss.def.name} derrotado! ¡VICTORIA!`
                  : `¡${boss.def.name} derrotado! Siguiente jefe...`;
              } else {
                this.lastBonkToast = `¡${boss.def.name} derrotado! ¡Corre a la bandera!`;
              }
              this.toastTimer = 3.2;
            } else {
              boss.hurtTimer = 1.15;
              boss.shockActive = false;
              boss.shockRing.visible = false;
              boss.state = 'patrol';
              boss.stateTimer = boss.hp === 1 ? 0.95 : 1.3;
              boss.bodyGroup.rotation.x = 0;
              boss.bodyGroup.rotation.z = 0;
              this.score += 450;
              this.audio.playBossRoar();
              this.spawnBurst(boss.x, bossTopY + 2.2, boss.z, 0xffd042, 18, 6.2, 1.0, 12);
              this.lastBonkToast = `¡Golpe! (${boss.hp} restante${boss.hp === 1 ? '' : 's'})`;
              this.toastTimer = 1.7;
            }
            this.pushHud(true);
          }
        } else if (boss.hurtTimer <= 0) {
          this.takeDamage(p.x - boss.x, p.z - boss.z);
        }
      }
    }

    // 6. Rolling Barrels
    for (const br of this.world.barrels) {
      const distXZ = Math.hypot(p.x - br.x, p.z - br.z);
      if (distXZ < 0.86 && p.y < br.y + 0.52 && p.y + 1.0 > br.y - 0.55) {
        this.takeDamage(p.x - br.x, p.z - br.z);
      }
    }

    // 7. Swinging Pendulums
    for (const pend of this.world.pendulums) {
      const d = Math.hypot(
        p.x - pend.headWorldPos.x,
        p.y + 0.75 - pend.headWorldPos.y,
        p.z - pend.headWorldPos.z
      );
      if (d < 0.95) {
        this.takeDamage(p.x - pend.headWorldPos.x, p.z - pend.headWorldPos.z);
      }
    }

    // 8. Pop-up Spike Blocks
    for (const sb of this.world.spikeBlocks) {
      if (!sb.active) continue;
      if (
        Math.abs(p.x - sb.def.x) < 0.98 &&
        Math.abs(p.z - sb.def.z) < 0.98 &&
        p.y < sb.def.y + 1.05 &&
        p.y + 0.8 > sb.def.y
      ) {
        this.takeDamage(p.x - sb.def.x, p.z - sb.def.z);
      }
    }

    // 9. Sweeping Windmills
    for (const wm of this.world.windmills) {
      const dx = p.x - wm.def.x;
      const dz = p.z - wm.def.z;
      const r = Math.hypot(dx, dz);
      if (r < wm.def.radius && r > 0.65 && Math.abs(p.y - wm.def.y) < 1.1) {
        const count = wm.def.blades ?? 4;
        for (let i = 0; i < count; i++) {
          const ba = wm.angle + (i / count) * Math.PI * 2;
          const bx = Math.sin(ba);
          const bz = Math.cos(ba);
          const dot = dx * bx + dz * bz;
          if (dot > 0 && dot < wm.def.radius) {
            const perp = Math.abs(dx * -bz + dz * bx);
            if (perp < 0.56) {
              this.takeDamage(bx, bz);
              break;
            }
          }
        }
      }
    }

    // 10. Victory Goal Arch! (Hidden/locked on boss levels until the boss is defeated)
    const goalUnlocked =
      !lvl.hideGoalUntilBossDefeated ||
      (Boolean(this.world.boss?.defeated) && this.goalRevealProgress >= 0.65);
    if (goalUnlocked) {
      const distGoal = Math.hypot(p.x - lvl.goal.x, p.z - lvl.goal.z);
      if (distGoal < 2.9 && Math.abs(p.y - lvl.goal.y) < 2.6) {
        this.handleVictory();
      }
    }
  }

  private takeDamage(dirX: number, dirZ: number): void {
    if (this.invulnTimer > 0 || this.mode !== 'playing') return;

    // Magic shield absorbs 1 hit cleanly!
    if (this.shieldActive) {
      this.shieldActive = false;
      this.invulnTimer = 1.4;
      this.hitstopTimer = 0.05;
      this.shakeIntensity = 0.25;
      this.audio.playShieldBreak();
      const len = Math.hypot(dirX, dirZ) || 1;
      this.leader.vx = (dirX / len) * 5.2;
      this.leader.vz = (dirZ / len) * 5.2;
      this.leader.vy = 5.4;
      this.leader.grounded = false;
      this.spawnBurst(this.leader.x, this.leader.y + 0.9, this.leader.z, 0x38d9ff, 18, 6.2, 0.9, 6);
      this.lastBonkToast = '¡Escudo absorbió el golpe!';
      this.toastTimer = 1.6;
      this.pushHud(true);
      return;
    }

    this.hearts -= 1;
    this.combo = 0;
    this.invulnTimer = 1.65;
    this.hitstopTimer = 0.06;
    this.shakeIntensity = 0.42;
    this.audio.playHurt();

    const rig = this.getLeaderRig();
    rig.flashTimer = 1.4;

    const len = Math.hypot(dirX, dirZ) || 1;
    this.leader.vx = (dirX / len) * 6.5;
    this.leader.vz = (dirZ / len) * 6.5;
    this.leader.vy = 6.8;
    this.leader.grounded = false;
    this.leader.squashX = 1.28;
    this.leader.squashY = 0.74;

    this.spawnBurst(this.leader.x, this.leader.y + 0.9, this.leader.z, 0xff6b6b, 12, 5.2, 0.85, 8);

    if (this.hearts <= 0) {
      this.mode = 'gameover';
      this.keys.clear();
    }
    this.pushHud(true);
  }

  private handleFallOff(): void {
    this.hearts -= 1;
    this.combo = 0;
    this.audio.playHurt();
    this.shakeIntensity = 0.35;

    if (this.hearts <= 0) {
      this.mode = 'gameover';
      this.keys.clear();
      this.pushHud(true);
      return;
    }

    // Respawn safely at checkpoint with brief invulnerability!
    this.leader.x = this.checkpointPos.x;
    this.leader.y = this.checkpointPos.y + 1.2;
    this.leader.z = this.checkpointPos.z;
    this.leader.vx = 0;
    this.leader.vy = 0;
    this.leader.vz = 0;
    this.leader.grounded = false;
    this.leader.yaw = Math.PI;
    this.resetLeaderTrailBehind(
      this.checkpointPos.x,
      this.checkpointPos.y,
      this.checkpointPos.z,
      Math.PI,
      null
    );
    this.companion.x = this.checkpointPos.x;
    this.companion.y = this.checkpointPos.y + 0.2;
    this.companion.z = this.checkpointPos.z + FOLLOW_DISTANCE;
    this.companion.vx = 0;
    this.companion.vy = 0;
    this.companion.vz = 0;
    this.companion.yaw = Math.PI;
    this.companion.grounded = true;
    this.invulnTimer = 1.8;
    this.getLeaderRig().flashTimer = 1.2;
    this.spawnBurst(this.leader.x, this.leader.y + 0.5, this.leader.z, 0xffffff, 10, 4.0);
    this.pushHud(true);
  }

  private handleBossRushVictory(): void {
    if (this.mode === 'victory') return;
    this.mode = 'victory';
    this.keys.clear();
    this.bossRushAdvanceTimer = 0;

    const totalTime = this.bossRushElapsed;
    const prevBest = this.saved.bestBossRushTime;
    const isRecord = prevBest === null || totalTime < prevBest;
    this.bossRushNewRecord = isRecord;
    if (isRecord) {
      this.saved.bestBossRushTime = totalTime;
    }
    this.saved.bossRushWins += 1;
    this.score = this.bossRushTotalScore + this.hearts * 400;
    saveProgress(this.saved);

    this.audio.playVictory();
    const lvl = LEVELS[this.levelIndex];
    this.leader.x = lvl.goal.x - 0.95;
    this.leader.y = lvl.goal.y;
    this.leader.z = lvl.goal.z + 1.2;
    this.leader.yaw = 0;
    this.companion.x = lvl.goal.x + 0.95;
    this.companion.y = lvl.goal.y;
    this.companion.z = lvl.goal.z + 1.2;
    this.companion.yaw = 0;
    const confetti = [0xffd54f, 0xff6b81, 0x38d9ff, 0xd966ff, 0x81c784, 0xffffff];
    for (const c of confetti) {
      this.spawnBurst(lvl.goal.x, lvl.goal.y + 2.8, lvl.goal.z + 0.8, c, 14, 7.6, 1.0, 7);
    }
    this.pushHud(true);
  }

  private advanceBossRush(): void {
    if (!this.bossRushActive) return;
    if (this.bossRushIndex >= BOSS_LEVEL_INDICES.length - 1) {
      this.handleBossRushVictory();
      return;
    }
    this.bossRushIndex += 1;
    this.hearts = Math.min(5, this.hearts + 1); // Heal +1 heart between bosses
    this.loadLevel(BOSS_LEVEL_INDICES[this.bossRushIndex], 'playing', true);
  }

  private handleVictory(): void {
    if (this.bossRushActive) {
      this.advanceBossRush();
      return;
    }
    if (this.mode === 'victory') return;
    this.mode = 'victory';
    this.keys.clear();

    const lvl = LEVELS[this.levelIndex];
    const coinRatio = this.coinsCollected / Math.max(1, lvl.coins.length);
    const timeBonus = Math.max(0, Math.round((90 - this.elapsed) * 15));
    this.score += timeBonus + this.hearts * 250;

    let stars = 1;
    if (coinRatio >= 0.45 || this.elapsed <= lvl.starTimes[1]) stars = 2;
    if (coinRatio >= 0.75 && this.elapsed <= lvl.starTimes[0]) stars = 3;
    else if (coinRatio >= 0.9) stars = 3;
    this.starsEarned = stars;

    if (this.score > this.saved.bestScores[this.levelIndex]) {
      this.saved.bestScores[this.levelIndex] = this.score;
    }
    if (stars > this.saved.bestStars[this.levelIndex]) {
      this.saved.bestStars[this.levelIndex] = stars;
    }
    saveProgress(this.saved);

    this.audio.playVictory();

    // Place duo joyfully side-by-side in the golden goal plaza facing the celebratory camera!
    this.leader.x = lvl.goal.x - 0.95;
    this.leader.y = lvl.goal.y;
    this.leader.z = lvl.goal.z + 1.2;
    this.leader.yaw = 0;
    this.companion.x = lvl.goal.x + 0.95;
    this.companion.y = lvl.goal.y;
    this.companion.z = lvl.goal.z + 1.2;
    this.companion.yaw = 0;

    // Festive confetti burst!
    const confetti = [0xffd54f, 0xff6b81, 0x4fc3f7, 0x81c784, 0xffffff];
    for (const c of confetti) {
      this.spawnBurst(lvl.goal.x, lvl.goal.y + 2.8, lvl.goal.z + 0.8, c, 12, 7.2, 0.95, 7);
    }

    this.pushHud(true);
  }

  private syncCharacterMeshesAndShadows(dt: number): void {
    const lRig = this.getLeaderRig();
    const cRig = this.getCompanionRig();
    const isTitle = this.mode === 'title';
    const isVictory = this.mode === 'victory';

    // Leader
    lRig.root.position.set(this.leader.x, this.leader.y, this.leader.z);
    lRig.root.rotation.y = isTitle ? (this.activeChar === 'gregorio' ? 0.14 : -0.14) : this.leader.yaw;
    lRig.bodyPivot.scale.set(this.leader.squashX, this.leader.squashY, this.leader.squashX);
    const lSpeedRatio = Math.min(1, Math.hypot(this.leader.vx, this.leader.vz) / RUN_SPEED);
    updateCharacterAnimation(
      lRig,
      dt,
      isTitle || isVictory ? 0 : lSpeedRatio,
      isTitle || isVictory ? true : this.leader.grounded,
      this.leader.vy,
      isVictory,
      isTitle,
      this.dashTimer > 0
    );

    updateCharacterAuras(
      lRig,
      this.worldTime,
      isTitle || isVictory ? 0 : lSpeedRatio,
      this.shieldActive,
      this.magnetTimer > 0,
      this.tripleJumpTimer > 0
    );

    // Companion
    cRig.root.position.set(this.companion.x, this.companion.y, this.companion.z);
    cRig.root.rotation.y = isTitle ? (this.activeChar === 'gregorio' ? -0.14 : 0.14) : this.companion.yaw;
    cRig.bodyPivot.scale.set(this.companion.squashX, this.companion.squashY, this.companion.squashX);
    const cSpeedRatio = Math.min(1, Math.hypot(this.companion.vx, this.companion.vz) / RUN_SPEED);
    updateCharacterAnimation(
      cRig,
      dt,
      isTitle || isVictory ? 0 : cSpeedRatio,
      isTitle || isVictory ? true : this.companion.grounded,
      this.companion.vy,
      isVictory,
      isTitle,
      false
    );
    updateCharacterAuras(cRig, this.worldTime, isTitle || isVictory ? 0 : cSpeedRatio, false, false, false);

    // Dynamic ground-projected contact shadows!
    const updateShadow = (rig: CharacterRig, actor: ActorState) => {
      const g = this.findGroundBelow(actor.x, actor.y + 0.15, actor.z);
      if (g.groundY !== null) {
        const h = Math.max(0, actor.y - g.groundY);
        rig.shadowMesh.visible = true;
        rig.shadowMesh.position.set(actor.x, g.groundY + 0.035, actor.z);
        const s = THREE.MathUtils.clamp(1.0 - h * 0.09, 0.35, 1.05);
        rig.shadowMesh.scale.setScalar(s);
        (rig.shadowMesh.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.clamp(
          0.54 - h * 0.065,
          0.12,
          0.54
        );
      } else {
        rig.shadowMesh.visible = false;
      }
    };
    updateShadow(lRig, this.leader);
    updateShadow(cRig, this.companion);
  }

  private updateCamera(dt: number): void {
    const lvl = LEVELS[this.levelIndex];

    if (this.mode === 'title') {
      // Gentle scenic arc framing Gregorio & Gisselle on the sunlit start island with sky world behind
      this.titleOrbit += dt * 0.24;
      const sway = Math.sin(this.titleOrbit) * 2.1;
      _camGoalPos.set(sway, 3.0, 9.6);
      _camLookAt.set(0, 1.25, 1.4);
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camGoalPos.x, 3.5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camGoalPos.y, 3.5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camGoalPos.z, 3.5, dt);
      this.camera.lookAt(_camLookAt);
      this.keyLight.target.position.set(0, 0, 0);
      this.keyLight.position.set(14, 24, 16);
      return;
    }

    if (this.mode === 'victory') {
      const orbit = Math.sin(this.worldTime * 0.55) * 2.6;
      _camGoalPos.set(lvl.goal.x + orbit, lvl.goal.y + 3.1, lvl.goal.z + 8.6);
      _camLookAt.set(lvl.goal.x, lvl.goal.y + 1.5, lvl.goal.z + 0.8);
    } else {
      const dist = 10.6;
      const height = 5.4;
      const ox = Math.sin(this.camYaw) * dist;
      const oz = Math.cos(this.camYaw) * dist;
      _camGoalPos.set(this.leader.x + ox, this.leader.y + height, this.leader.z + oz);
      _camLookAt.set(this.leader.x, this.leader.y + 1.35, this.leader.z - 2.2);
    }

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camGoalPos.x, 7.2, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camGoalPos.y, 6.2, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camGoalPos.z, 7.2, dt);

    // Subtle decaying camera shake on impacts
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeIntensity > 0.005) {
      shakeX = (Math.random() - 0.5) * this.shakeIntensity;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.4);
    }

    _tmpVec.set(_camLookAt.x + shakeX, _camLookAt.y + shakeY, _camLookAt.z);
    this.camera.lookAt(_tmpVec);

    // Keep tight directional shadow frustum tracking the player
    this.keyLight.target.position.set(this.leader.x, this.leader.y, this.leader.z - 4);
    this.keyLight.position.set(this.leader.x + 16, this.leader.y + 28, this.leader.z + 12);
    this.skyDome.mesh.position.set(this.leader.x, 0, this.leader.z);
  }

  private pushHud(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastHudPush < 90) return;
    this.lastHudPush = now;
    this.syncMusicState();
    const lvl = LEVELS[this.levelIndex];
    const totalDist = Math.max(1, Math.abs(lvl.goal.z - lvl.spawn.z));
    const currentDist = Math.max(0, lvl.spawn.z - this.leader.z);
    const progress = THREE.MathUtils.clamp(currentDist / totalDist, 0, 1);

    this.onHudUpdate({
      mode: this.mode,
      levelIndex: this.levelIndex,
      levelName: lvl.name,
      totalLevels: LEVELS.length,
      activeCharacter: this.activeChar,
      coins: this.coinsCollected,
      totalCoins: lvl.coins.length,
      score: this.score,
      hearts: this.hearts,
      maxHearts: this.getMaxHearts(),
      elapsed: this.elapsed,
      combo: this.combo,
      muted: this.audio.isMuted(),
      musicMuted: this.audio.isMusicMuted(),
      progress,
      dashReady: this.dashCooldownTimer <= 0,
      starsEarned: this.starsEarned,
      bestScores: [...this.saved.bestScores],
      bestStars: this.testPreviewAllStars
        ? Array(LEVELS.length).fill(3)
        : [...this.saved.bestStars],
      totalStars: this.getTotalStars(),
      unlockedLevels: this.testPreviewAllStars
        ? LEVELS.length
        : this.saved.unlockedLevels,
      selectedOutfit: this.saved.selectedOutfit,
      selectedOutfitGregorio: this.saved.selectedOutfitGregorio,
      selectedOutfitGisselle: this.saved.selectedOutfitGisselle,
      environmentTheme: this.saved.environmentTheme,
      powerUps: {
        shield: this.shieldActive,
        magnetTimer: this.magnetTimer,
        tripleJumpTimer: this.tripleJumpTimer,
      },
      bossRush: this.bossRushActive,
      bossRushIndex: this.bossRushIndex,
      bossRushTotal: BOSS_LEVEL_INDICES.length,
      bossRushElapsed: this.bossRushElapsed,
      bossRushNewRecord: this.bossRushNewRecord,
      bestBossRushTime: this.saved.bestBossRushTime,
      bossRushWins: this.saved.bossRushWins,
      lastBonkToast: this.toastTimer > 0 ? this.lastBonkToast : '',
      boss: this.world?.boss
        ? {
            name: this.world.boss.def.name,
            kind: this.world.boss.kind,
            hp: Math.max(0, this.world.boss.hp),
            maxHp: this.world.boss.maxHp,
            active: this.world.boss.active,
            defeated: this.world.boss.defeated,
          }
        : null,
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    if (this.mode !== 'paused') {
      if (this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      } else {
        this.worldTime += dt;
        this.updateWorldProps(dt);
        if (this.mode === 'playing') {
          this.elapsed += dt;
          if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
          if (this.tripleJumpTimer > 0) this.tripleJumpTimer = Math.max(0, this.tripleJumpTimer - dt);
          let advancedBoss = false;
          if (this.bossRushActive) {
            this.bossRushElapsed += dt;
            if (this.bossRushAdvanceTimer > 0) {
              this.bossRushAdvanceTimer -= dt;
              if (this.bossRushAdvanceTimer <= 0) {
                this.advanceBossRush();
                advancedBoss = true;
              }
            }
          }
          if (!advancedBoss) {
            this.updatePlayerPhysics(dt);
            this.updateCompanionAI(dt);
            this.checkInteractions();
            this.pushHud(false);
          }
        }
        this.updateParticles(dt);
        this.updateWeather(dt);
      }
      this.syncCharacterMeshesAndShadows(dt);
      this.updateCamera(dt);
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.unbindEvents();
    this.audio.dispose();
    this.clearParticles();
    this.disposeWeather();
    if (this.world) {
      this.world.dispose();
      this.world = null;
    }
    this.skyDome.dispose();
    this.gregorioRig.dispose();
    this.gisselleRig.dispose();
    this.textures.dispose();
    this.particleGeo.dispose();
    if (this.envTex) {
      this.envTex.dispose();
      this.envTex = null;
    }
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
