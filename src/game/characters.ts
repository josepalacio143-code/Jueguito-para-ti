import * as THREE from 'three';
import type { CharacterId } from './types';
import type { ProceduralTextureSet } from './textures';

export interface CharacterRig {
  id: CharacterId;
  root: THREE.Group;
  bodyPivot: THREE.Group; // For squash-and-stretch and spin
  headPivot: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  hairBack?: THREE.Group;
  eyeGroups: THREE.Group[];
  shadowMesh: THREE.Mesh;
  materials: THREE.MeshStandardMaterial[];
  skinMaterial: THREE.MeshStandardMaterial;
  flashTimer: number;
  animTime: number;
  spinAngle: number;
  blinkTimer: number;
  blinkProgress: number; // 0 = open, >0 = active blink timer
  dispose: () => void;
}

const HEAD_RADIUS = 0.42;
const HEAD_CENTER_Y = 0.38;

/**
 * Evaluates the sculpted chibi head deformation so both the mesh vertices
 * and every placed 3D facial feature share the exact same surface contour.
 */
function deformChibiHeadPoint(x: number, y: number, z: number): [number, number, number] {
  const len = Math.sqrt(x * x + y * y + z * z) || 1;
  const nx = x / len;
  const ny = y / len;
  const nz = z / len;

  // Adorable wide rounded chibi proportions
  let px = nx * HEAD_RADIUS * 1.09;
  let py = ny * HEAD_RADIUS * 0.94;
  let pz = nz * HEAD_RADIUS * 0.95;

  // Plump lower baby cheeks for a warm, expressive silhouette
  const cheekBand = Math.exp(-Math.pow((ny + 0.22) / 0.34, 2));
  const frontBias = 0.45 + 0.55 * Math.max(0, nz);
  px *= 1 + 0.085 * cheekBand * frontBias;

  // Gently flattened cozy front face plane so eyes, blush & glasses harmonize
  if (nz > 0) {
    const facePlane = nz * nz * Math.max(0, 1 - Math.abs(ny) * 0.65);
    pz -= 0.032 * facePlane;
  }

  // Softly rounded chin curve (never pointy)
  if (ny < -0.5) {
    const t = Math.min(1, (-0.5 - ny) / 0.5);
    py += 0.012 * t * t;
    pz += 0.018 * t * t * Math.max(0, nz);
  }

  return [px, py, pz];
}

function createSculptedChibiHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(HEAD_RADIUS, 48, 36);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const [px, py, pz] = deformChibiHeadPoint(pos.getX(i), pos.getY(i), pos.getZ(i));
    pos.setXYZ(i, px, py, pz);
  }
  geo.computeVertexNormals();
  return geo;
}

interface HeadSurfaceSample {
  point: THREE.Vector3;
  yaw: number;
  pitch: number;
}

/**
 * Projects (targetX, targetY) onto the front +Z surface of the sculpted chibi head
 * and returns the local position (relative to head center) plus outward Euler angles.
 */
function sampleHeadSurface(targetX: number, targetY: number, zOffset = 0): HeadSurfaceSample {
  let nx = targetX / (HEAD_RADIUS * 1.09);
  let ny = targetY / (HEAD_RADIUS * 0.94);

  for (let i = 0; i < 14; i++) {
    const nz2 = Math.max(0.01, 1 - nx * nx - ny * ny);
    const nz = Math.sqrt(nz2);
    const [px, py] = deformChibiHeadPoint(nx, ny, nz);
    nx += (targetX - px) / (HEAD_RADIUS * 1.15);
    ny += (targetY - py) / (HEAD_RADIUS * 0.98);
    const mag = Math.sqrt(nx * nx + ny * ny);
    if (mag > 0.96) {
      nx *= 0.96 / mag;
      ny *= 0.96 / mag;
    }
  }

  const nz = Math.sqrt(Math.max(0.01, 1 - nx * nx - ny * ny));
  const [px, py, pz] = deformChibiHeadPoint(nx, ny, nz);

  const eps = 0.01;
  const [pxR, , pzR] = deformChibiHeadPoint(
    nx + eps,
    ny,
    Math.sqrt(Math.max(0.001, 1 - (nx + eps) ** 2 - ny ** 2))
  );
  const [, pyU, pzU] = deformChibiHeadPoint(
    nx,
    ny + eps,
    Math.sqrt(Math.max(0.001, 1 - nx ** 2 - (ny + eps) ** 2))
  );

  // Tangent-to-normal yaw & pitch for right-handed Three.js Y-up axes
  const yaw = Math.atan2(-(pzR - pz), Math.max(0.0001, pxR - px));
  const pitch = Math.atan2(pzU - pz, Math.max(0.0001, pyU - py));

  const normal = new THREE.Vector3(Math.sin(yaw), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).normalize();
  const point = new THREE.Vector3(px, py, pz).addScaledVector(normal, zOffset);
  return { point, yaw, pitch };
}

function createHeartShape(scale = 0.055): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -scale * 0.9);
  s.bezierCurveTo(scale * 1.15, -scale * 0.1, scale * 1.25, scale * 1.0, 0, scale * 0.45);
  s.bezierCurveTo(-scale * 1.25, scale * 1.0, -scale * 1.15, -scale * 0.1, 0, -scale * 0.9);
  return s;
}

function createRoundedRectPath(w: number, h: number, r: number): THREE.Path {
  const p = new THREE.Path();
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw, hh);
  p.moveTo(-hw + cr, -hh);
  p.lineTo(hw - cr, -hh);
  p.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  p.lineTo(hw, hh - cr);
  p.quadraticCurveTo(hw, hh, hw - cr, hh);
  p.lineTo(-hw + cr, hh);
  p.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  p.lineTo(-hw, -hh + cr);
  p.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return p;
}

function createGlassesRimShape(outerW: number, outerH: number, outerR: number, thick: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = outerW / 2;
  const hh = outerH / 2;
  const cr = Math.min(outerR, hw, hh);
  shape.moveTo(-hw + cr, -hh);
  shape.lineTo(hw - cr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  shape.lineTo(hw, hh - cr);
  shape.quadraticCurveTo(hw, hh, hw - cr, hh);
  shape.lineTo(-hw + cr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  shape.lineTo(-hw, -hh + cr);
  shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);

  shape.holes.push(createRoundedRectPath(outerW - thick * 2, outerH - thick * 2, Math.max(0.015, outerR - thick * 0.65)));
  return shape;
}

function createTaperedStrandGeometry(
  curve: THREE.CatmullRomCurve3,
  segments: number,
  radiusStart: number,
  radiusEnd: number,
  flattenZ = 0.42
): THREE.BufferGeometry {
  const radialSegs = 8;
  const frames = curve.computeFrenetFrames(segments, false);
  const positions: number[] = [];
  const indices: number[] = [];
  const v = new THREE.Vector3();
  const p = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    curve.getPointAt(u, p);
    // Smooth tapered profile: fuller upper body, dainty pointed tip
    const r = radiusStart * (1 - u * u) + radiusEnd * (u * u);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= radialSegs; j++) {
      const ang = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(ang);
      const cos = Math.cos(ang);
      v.copy(p);
      v.x += (cos * N.x + sin * B.x) * r;
      v.y += (cos * N.y + sin * B.y) * r;
      v.z += (cos * N.z + sin * B.z) * r * flattenZ;
      positions.push(v.x, v.y, v.z);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = (i + 1) * (radialSegs + 1) + j;
      const c = (i + 1) * (radialSegs + 1) + (j + 1);
      const d = i * (radialSegs + 1) + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds fully 3D-sculpted chibi protagonists for Gregorio & Gisselle.
 * Front faces +Z; feet sit flush at y = 0.
 */
export function buildCharacterRig(
  id: CharacterId,
  textures: ProceduralTextureSet
): CharacterRig {
  const isGregorio = id === 'gregorio';
  const root = new THREE.Group();
  root.name = `character_${id}`;

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.MeshStandardMaterial[] = [];
  const extraMats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.MeshStandardMaterial>(m: T): T => {
    mats.push(m);
    return m;
  };
  const trackExtraMat = <T extends THREE.Material>(m: T): T => {
    extraMats.push(m);
    return m;
  };

  // Warm vinyl-chibi palette faithfully inspired by both portraits
  const skinColor = isGregorio ? 0xdc9d74 : 0xebb28c;
  const innerEarColor = isGregorio ? 0xc68259 : 0xd99974;
  const hairColor = isGregorio ? 0x221b19 : 0x2b1f1c;
  const browColor = isGregorio ? 0x261b18 : 0x31211d;
  const shirtColor = isGregorio ? 0x25272d : 0x273059;
  const pantsColor = isGregorio ? 0x7ba9cf : 0x45484f;
  const cuffColor = isGregorio ? 0x628eb3 : 0x32353b;
  const shoeColor = isGregorio ? 0x2c2e33 : 0x23273b;

  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.68, metalness: 0.0 })
  );
  const innerEarMat = trackMat(
    new THREE.MeshStandardMaterial({ color: innerEarColor, roughness: 0.78, metalness: 0.0 })
  );
  const noseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isGregorio ? 0xcf8961 : 0xdf9f7a,
      roughness: 0.64,
      metalness: 0.0,
    })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: hairColor,
      roughness: isGregorio ? 0.9 : 0.56,
      metalness: 0.04,
    })
  );
  const browMat = trackMat(
    new THREE.MeshStandardMaterial({ color: browColor, roughness: 0.7, metalness: 0.02 })
  );
  const lashMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1a100e, roughness: 0.48, metalness: 0.04 })
  );
  const shirtMat = trackMat(
    new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.9, metalness: 0.0 })
  );
  const pantsMat = trackMat(
    new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.88, metalness: 0.0 })
  );
  const cuffMat = trackMat(
    new THREE.MeshStandardMaterial({ color: cuffColor, roughness: 0.9, metalness: 0.0 })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.65, metalness: 0.06 })
  );
  const whiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.6, metalness: 0.02 })
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf6c544, roughness: 0.2, metalness: 0.92 })
  );

  // --- LEGS & SHOES (pivot at hip y = 0.34, feet flush at y = 0) ---
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.135, 0.34, 0);

    const thigh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.1, 0.088, 0.24, 14)),
      pantsMat
    );
    thigh.position.y = -0.11;
    thigh.castShadow = true;
    leg.add(thigh);

    // Rolled jean cuff
    const cuff = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.098, 0.096, 0.065, 14)),
      cuffMat
    );
    cuff.position.y = -0.235;
    cuff.castShadow = true;
    leg.add(cuff);

    // Cute sneaker / shoe
    const shoe = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.1, 14, 10)),
      shoeMat
    );
    shoe.scale.set(0.95, 0.62, 1.32);
    shoe.position.set(0, -0.285, 0.042);
    shoe.castShadow = true;
    leg.add(shoe);

    if (isGregorio) {
      const sole = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.095, 0.098, 0.032, 14)),
        whiteMat
      );
      sole.scale.set(1, 1, 1.32);
      sole.position.set(0, -0.324, 0.042);
      leg.add(sole);

      const laceBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.09, 0.018, 0.05)),
        whiteMat
      );
      laceBar.position.set(0, -0.25, 0.09);
      laceBar.rotation.x = 0.25;
      leg.add(laceBar);
    }

    return leg;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  bodyPivot.add(leftLeg, rightLeg);

  // --- TORSO (chibi rounded hips + t-shirt) ---
  const hips = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.225, 0.235, 0.16, 18)),
    pantsMat
  );
  hips.position.y = 0.37;
  hips.scale.set(1.06, 1, 0.82);
  hips.castShadow = true;
  bodyPivot.add(hips);

  const buttonMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6eaf0, roughness: 0.24, metalness: 0.9 })
  );
  const waistButton = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 12)),
    isGregorio ? cuffMat : buttonMat
  );
  waistButton.rotation.x = Math.PI / 2;
  waistButton.position.set(0, 0.425, 0.188);
  bodyPivot.add(waistButton);

  const torso = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.215, 0.23, 0.34, 20)),
    shirtMat
  );
  torso.position.y = 0.6;
  torso.scale.set(1.05, 1, 0.78);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const neck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.082, 0.095, 0.14, 14)),
    skinMat
  );
  neck.position.y = 0.79;
  bodyPivot.add(neck);

  // Gisselle's gold chain necklace + red heart pendant
  if (!isGregorio) {
    const chain = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.11, 0.011, 8, 22, Math.PI * 1.15)),
      goldMat
    );
    chain.rotation.x = Math.PI * 0.52;
    chain.rotation.z = -Math.PI * 0.07;
    chain.position.set(0, 0.74, 0.095);
    bodyPivot.add(chain);

    const pendantGeo = trackGeo(
      new THREE.ExtrudeGeometry(createHeartShape(0.042), {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.005,
        bevelSegments: 2,
      })
    );
    const pendantMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe33c39, roughness: 0.22, metalness: 0.18 })
    );
    const pendant = new THREE.Mesh(pendantGeo, pendantMat);
    pendant.position.set(0, 0.655, 0.185);
    bodyPivot.add(pendant);
  }

  // --- ARMS (pivot at shoulders) ---
  const buildArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.245, 0.71, 0);

    const sleeve = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.078, 0.082, 0.15, 14)),
      shirtMat
    );
    sleeve.position.set(side * 0.025, -0.055, 0);
    sleeve.rotation.z = side * 0.38;
    sleeve.castShadow = true;
    arm.add(sleeve);

    const forearm = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.056, 0.19, 8, 12)),
      skinMat
    );
    forearm.position.set(side * 0.075, -0.175, 0.02);
    forearm.rotation.z = side * 0.28;
    forearm.castShadow = true;
    arm.add(forearm);

    const hand = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.062, 12, 10)),
      skinMat
    );
    hand.position.set(side * 0.108, -0.295, 0.032);
    arm.add(hand);

    return arm;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  bodyPivot.add(leftArm, rightArm);

  // --- 100% 3D SCULPTED CHIBI HEAD GROUP ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.85, 0);
  bodyPivot.add(headPivot);

  const headCenter = new THREE.Group();
  headCenter.position.set(0, HEAD_CENTER_Y, 0);
  headPivot.add(headCenter);

  const headGeo = trackGeo(createSculptedChibiHeadGeometry());
  const head = new THREE.Mesh(headGeo, skinMat);
  head.castShadow = true;
  head.receiveShadow = false; // Keep vinyl chibi face smooth and bright
  headCenter.add(head);

  // --- Ears with soft inner ear recess (+ gold stud earrings for Gisselle!) ---
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.092, 16, 12)),
      skinMat
    );
    ear.scale.set(0.62, 1.0, 0.82);
    ear.position.set(side * 0.448, -0.04, -0.02);
    headCenter.add(ear);

    const innerEar = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.056, 12, 10)),
      innerEarMat
    );
    innerEar.scale.set(0.45, 0.88, 0.55);
    innerEar.position.set(side * 0.464, -0.042, 0.008);
    headCenter.add(innerEar);

    if (!isGregorio) {
      const earring = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.036, 14, 10)),
        goldMat
      );
      earring.position.set(side * 0.468, -0.105, 0.038);
      headCenter.add(earring);
    }
  }

  // --- EXPRESSIVE 3D EYES (blinking groups, glossy iris, warm lower glow & dual sparkles!) ---
  const scleraMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbf7f2, roughness: 0.28, metalness: 0.0 })
  );
  const irisMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isGregorio ? 0x3b2217 : 0x381d14,
      roughness: 0.1,
      metalness: 0.04,
    })
  );
  const irisGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isGregorio ? 0x70432a : 0x6b3f28,
      roughness: 0.14,
      metalness: 0.04,
    })
  );
  const pupilMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x150c09, roughness: 0.06, metalness: 0.08 })
  );
  // Crisp unlit sparkles so catchlights stay lively from every camera angle
  const glintMat = trackExtraMat(new THREE.MeshBasicMaterial({ color: 0xffffff }));

  const eyeGroups: THREE.Group[] = [];
  for (const side of [-1, 1] as const) {
    const eyeSample = sampleHeadSurface(side * 0.165, -0.012, 0.008);
    const eyeGroup = new THREE.Group();
    eyeGroup.position.copy(eyeSample.point);
    eyeGroup.rotation.set(eyeSample.pitch * 0.35, eyeSample.yaw * 0.9, 0);
    headCenter.add(eyeGroup);
    eyeGroups.push(eyeGroup);

    // Subtle dark outer socket ring for crisp figure-ground contrast
    const socket = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(isGregorio ? 0.094 : 0.099, 20, 16)),
      lashMat
    );
    socket.scale.set(0.95, 1.02, 0.32);
    socket.position.set(0, 0, -0.006);
    eyeGroup.add(socket);

    // Clean warm-white sclera
    const sclera = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(isGregorio ? 0.087 : 0.092, 20, 16)),
      scleraMat
    );
    sclera.scale.set(0.95, 1.01, 0.36);
    sclera.position.set(0, -0.001, 0.002);
    eyeGroup.add(sclera);

    // Big adorable chocolate-brown iris
    const iris = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(isGregorio ? 0.075 : 0.08, 22, 18)),
      irisMat
    );
    iris.scale.set(0.94, 1.0, 0.42);
    iris.position.set(-side * 0.004, -0.002, 0.011);
    eyeGroup.add(iris);

    // Warm golden-brown lower iris sheen
    const irisGlow = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(isGregorio ? 0.056 : 0.06, 16, 12)),
      irisGlowMat
    );
    irisGlow.scale.set(0.96, 0.56, 0.36);
    irisGlow.position.set(-side * 0.004, -0.025, 0.021);
    eyeGroup.add(irisGlow);

    // Deep glossy pupil
    const pupil = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(isGregorio ? 0.04 : 0.044, 16, 12)),
      pupilMat
    );
    pupil.scale.set(0.94, 1.0, 0.35);
    pupil.position.set(-side * 0.004, 0.002, 0.028);
    eyeGroup.add(pupil);

    // Dual sparkling white catchlights (consistent upper-left primary sparkle!)
    const bigGlint = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(isGregorio ? 0.024 : 0.026, 12, 10)),
      glintMat
    );
    bigGlint.scale.set(1.0, 1.0, 0.42);
    bigGlint.position.set(-0.026, 0.028, 0.042);
    eyeGroup.add(bigGlint);

    const smallGlint = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.011, 10, 8)),
      glintMat
    );
    smallGlint.scale.set(1.0, 1.0, 0.42);
    smallGlint.position.set(0.026, -0.026, 0.039);
    eyeGroup.add(smallGlint);

    // Upper curved lash arch (+ winged lashes for Gisselle!)
    const lidPts = [
      new THREE.Vector3(-side * 0.072, 0.038, 0.02),
      new THREE.Vector3(0, isGregorio ? 0.088 : 0.094, 0.024),
      new THREE.Vector3(side * 0.084, isGregorio ? 0.036 : 0.046, 0.018),
    ];
    if (!isGregorio) {
      lidPts.push(new THREE.Vector3(side * 0.122, 0.072, 0.008));
    }
    const lidCurve = new THREE.CatmullRomCurve3(lidPts);
    const lidTube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(lidCurve, 14, isGregorio ? 0.012 : 0.015, 8, false)),
      lashMat
    );
    eyeGroup.add(lidTube);

    if (!isGregorio) {
      // Extra dainty side upper lash flick
      const upperFlick = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.068, 0.056, 0.018),
        new THREE.Vector3(side * 0.106, 0.092, 0.009),
      ]);
      eyeGroup.add(
        new THREE.Mesh(trackGeo(new THREE.TubeGeometry(upperFlick, 6, 0.009, 6, false)), lashMat)
      );

      // Two cute delicate lower outer lash ticks (matches Gisselle's portrait!)
      for (const [ox, oy, dx, dy] of [
        [0.062, -0.052, 0.026, -0.018],
        [0.042, -0.072, 0.02, -0.022],
      ]) {
        const tick = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * ox, oy, 0.019),
          new THREE.Vector3(side * (ox + dx), oy + dy, 0.013),
        ]);
        eyeGroup.add(
          new THREE.Mesh(trackGeo(new THREE.TubeGeometry(tick, 4, 0.0055, 6, false)), lashMat)
        );
      }
    }
  }

  // --- SCULPTED 3D EYEBROWS (bold for Gregorio, soft & fine for Gisselle) ---
  for (const side of [-1, 1] as const) {
    const bIn = sampleHeadSurface(side * (isGregorio ? 0.068 : 0.078), isGregorio ? 0.118 : 0.128, 0.012);
    const bMid = sampleHeadSurface(side * 0.168, isGregorio ? 0.145 : 0.15, 0.012);
    const bOut = sampleHeadSurface(side * 0.258, isGregorio ? 0.112 : 0.122, 0.012);
    const browCurve = new THREE.CatmullRomCurve3([bIn.point, bMid.point, bOut.point]);
    const browRadius = isGregorio ? 0.02 : 0.011;
    const browMesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(browCurve, 12, browRadius, 8, false)),
      browMat
    );
    browMesh.castShadow = false;
    headCenter.add(browMesh);
    // Soft rounded caps
    for (const endPt of [bIn.point, bOut.point]) {
      const cap = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(browRadius * 0.92, 8, 6)),
        browMat
      );
      cap.position.copy(endPt);
      headCenter.add(cap);
    }
  }

  // --- CUTE 3D BUTTON NOSE ---
  const noseSample = sampleHeadSurface(0, -0.074, 0.011);
  const nose = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(isGregorio ? 0.026 : 0.022, 12, 10)),
    noseMat
  );
  nose.scale.set(1.05, 0.85, 0.8);
  nose.position.copy(noseSample.point);
  headCenter.add(nose);

  // --- SWEET SCULPTED 3D SMILE ---
  const smileMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x452219, roughness: 0.55, metalness: 0.02 })
  );
  const sL = sampleHeadSurface(-0.074, isGregorio ? -0.15 : -0.148, 0.01);
  const sC = sampleHeadSurface(0, isGregorio ? -0.172 : -0.174, 0.01);
  const sR = sampleHeadSurface(0.074, isGregorio ? -0.146 : -0.148, 0.01);
  const smileCurve = new THREE.CatmullRomCurve3([sL.point, sC.point, sR.point]);
  const smileMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(smileCurve, 12, 0.01, 8, false)),
    smileMat
  );
  headCenter.add(smileMesh);
  for (const endPt of [sL.point, sR.point]) {
    const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.0095, 8, 6)), smileMat);
    cap.position.copy(endPt);
    headCenter.add(cap);
  }

  // --- SOFT ROSY CHEEKS (+ Gisselle's signature 3 tiny coral blush dashes!) ---
  const blushMat = trackExtraMat(
    new THREE.MeshBasicMaterial({
      color: isGregorio ? 0xe07b64 : 0xe97b74,
      transparent: true,
      opacity: isGregorio ? 0.28 : 0.36,
      depthWrite: false,
    })
  );
  const dashMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe26a66,
      roughness: 0.55,
      metalness: 0.0,
    })
  );
  for (const side of [-1, 1] as const) {
    const bSample = sampleHeadSurface(side * 0.242, -0.112, 0.005);
    const blush = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.072, 18)), blushMat);
    blush.scale.set(1.22, 0.72, 1);
    blush.position.copy(bSample.point);
    blush.rotation.set(bSample.pitch * 0.65, bSample.yaw, 0);
    headCenter.add(blush);

    if (!isGregorio) {
      for (const idx of [-1, 0, 1]) {
        const dSample = sampleHeadSurface(side * (0.242 + idx * 0.025), -0.11, 0.008);
        const dash = new THREE.Mesh(
          trackGeo(new THREE.CapsuleGeometry(0.006, 0.016, 4, 6)),
          dashMat
        );
        dash.position.copy(dSample.point);
        dash.rotation.set(dSample.pitch * 0.6, dSample.yaw, -0.35);
        headCenter.add(dash);
      }
    }
  }

  let hairBack: THREE.Group | undefined;

  if (isGregorio) {
    // --- GREGORIO'S SIGNATURE THICK 3D RECTANGULAR GLASSES ---
    const frameMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e1c20, roughness: 0.26, metalness: 0.16 })
    );
    const lensMat = trackExtraMat(
      new THREE.MeshStandardMaterial({
        color: 0xeaf6ff,
        roughness: 0.06,
        metalness: 0.1,
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
      })
    );

    const rimGeo = trackGeo(
      new THREE.ExtrudeGeometry(createGlassesRimShape(0.24, 0.195, 0.044, 0.024), {
        depth: 0.026,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.004,
        bevelSegments: 2,
      })
    );
    rimGeo.center();

    const lensGeo = trackGeo(new THREE.PlaneGeometry(0.198, 0.152));

    for (const side of [-1, 1] as const) {
      const eyeS = sampleHeadSurface(side * 0.165, -0.008, 0.074);
      const rimGroup = new THREE.Group();
      rimGroup.position.copy(eyeS.point);
      rimGroup.rotation.y = side * 0.18;
      headCenter.add(rimGroup);

      const rim = new THREE.Mesh(rimGeo, frameMat);
      rim.castShadow = false;
      rimGroup.add(rim);

      const lens = new THREE.Mesh(lensGeo, lensMat);
      lens.position.z = -0.004;
      rimGroup.add(lens);

      // Sleek temple arm connecting cleanly from outer hinge straight back to ear
      const arm = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.024, 0.03, 0.41)),
        frameMat
      );
      arm.position.set(side * 0.355, 0.004, 0.212);
      arm.rotation.y = -side * 0.34;
      arm.rotation.x = 0.08;
      headCenter.add(arm);
    }

    // Solid sculpted bridge between the two frames
    const bridge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.135, 0.028, 0.028)),
      frameMat
    );
    bridge.position.set(0, 0.028, 0.432);
    headCenter.add(bridge);

    // --- GREGORIO'S CURLY AFRO HAIR (hugging hairline cleanly above his bold brows!) ---
    const hairCap = new THREE.Mesh(
      trackGeo(
        new THREE.SphereGeometry(0.44, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56)
      ),
      hairMat
    );
    hairCap.scale.set(1.09, 1.0, 1.02);
    hairCap.position.set(0, 0.01, -0.04);
    hairCap.rotation.x = -0.78;
    hairCap.castShadow = false;
    headCenter.add(hairCap);

    const curlGeo = trackGeo(new THREE.SphereGeometry(0.092, 10, 8));
    const curlCoords: Array<[number, number, number, number]> = [
      // Lush front hairline arch (leaves full forehead, bold brows & glasses 100% open!)
      [-0.4, 0.16, 0.16, 0.96],
      [-0.31, 0.25, 0.22, 1.02],
      [-0.17, 0.31, 0.25, 1.06],
      [0.0, 0.33, 0.26, 1.08],
      [0.17, 0.31, 0.25, 1.06],
      [0.31, 0.25, 0.22, 1.02],
      [0.4, 0.16, 0.16, 0.96],
      // Side puffs framing above ears
      [-0.45, 0.07, 0.01, 1.08],
      [-0.45, 0.2, -0.09, 1.15],
      [0.45, 0.07, 0.01, 1.08],
      [0.45, 0.2, -0.09, 1.15],
      // Fuller rounded afro crown dome
      [-0.32, 0.4, 0.03, 1.18],
      [-0.12, 0.46, 0.01, 1.24],
      [0.12, 0.46, 0.01, 1.24],
      [0.32, 0.4, 0.03, 1.18],
      [0.0, 0.49, -0.12, 1.26],
      [-0.24, 0.43, -0.2, 1.18],
      [0.24, 0.43, -0.2, 1.18],
      // Dense back coverage
      [-0.34, 0.25, -0.32, 1.15],
      [0.0, 0.29, -0.39, 1.22],
      [0.34, 0.25, -0.32, 1.15],
      [-0.38, 0.05, -0.31, 1.1],
      [-0.15, 0.05, -0.41, 1.14],
      [0.15, 0.05, -0.41, 1.14],
      [0.38, 0.05, -0.31, 1.1],
      [0.0, -0.14, -0.4, 1.04],
      [-0.25, -0.12, -0.35, 0.98],
      [0.25, -0.12, -0.35, 0.98],
    ];
    for (const [cx, cy, cz, cs] of curlCoords) {
      const puff = new THREE.Mesh(curlGeo, hairMat);
      puff.position.set(cx, cy, cz);
      puff.scale.setScalar(cs);
      puff.castShadow = false;
      headCenter.add(puff);
    }
  } else {
    // --- GISSELLE'S LONG WAVY DARK ESPRESSO HAIR + SEPARATED WISPY 3D BANGS ---
    const crownCap = new THREE.Mesh(
      trackGeo(
        new THREE.SphereGeometry(0.455, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56)
      ),
      hairMat
    );
    crownCap.scale.set(1.13, 1.02, 1.05);
    crownCap.position.set(0, 0.02, -0.05);
    crownCap.rotation.x = -0.78;
    crownCap.castShadow = false;
    headCenter.add(crownCap);

    // Subtle warm chestnut crown shine tufts
    const highlightMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x45312c, roughness: 0.44, metalness: 0.06 })
    );
    const crownLocks: Array<[number, number, number, number, number]> = [
      [-0.29, 0.28, 0.22, 0.115, 0.35],
      [-0.15, 0.33, 0.26, 0.105, 0.18],
      [0.0, 0.345, 0.27, 0.1, 0],
      [0.15, 0.33, 0.26, 0.105, -0.18],
      [0.29, 0.28, 0.22, 0.115, -0.35],
    ];
    for (const [bx, by, bz, bw, rz] of crownLocks) {
      const tuft = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(bw, 12, 10)),
        highlightMat
      );
      tuft.scale.set(0.85, 0.68, 0.62);
      tuft.position.set(bx, by, bz);
      tuft.rotation.z = rz;
      tuft.castShadow = false;
      headCenter.add(tuft);
    }

    // 7 dainty tapered wispy bang strands curving naturally across her forehead
    // (stopping cleanly ABOVE her brows & sparkling eyes so her face shines!)
    const bangSpecs: Array<{
      xRoot: number;
      xMid: number;
      xTip: number;
      yTip: number;
      w: number;
    }> = [
      { xRoot: -0.28, xMid: -0.33, xTip: -0.36, yTip: 0.1, w: 0.05 },
      { xRoot: -0.19, xMid: -0.22, xTip: -0.24, yTip: 0.164, w: 0.046 },
      { xRoot: -0.105, xMid: -0.11, xTip: -0.095, yTip: 0.168, w: 0.042 },
      { xRoot: -0.015, xMid: 0.0, xTip: 0.025, yTip: 0.174, w: 0.036 },
      { xRoot: 0.09, xMid: 0.105, xTip: 0.095, yTip: 0.166, w: 0.044 },
      { xRoot: 0.185, xMid: 0.215, xTip: 0.235, yTip: 0.162, w: 0.046 },
      { xRoot: 0.28, xMid: 0.33, xTip: 0.36, yTip: 0.1, w: 0.05 },
    ];
    for (const b of bangSpecs) {
      const p0 = sampleHeadSurface(b.xRoot, 0.29, 0.026).point;
      const p1 = sampleHeadSurface(b.xMid, (0.29 + b.yTip) * 0.52, 0.024).point;
      const p2 = sampleHeadSurface(b.xTip, b.yTip, 0.018).point;
      const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
      const strand = new THREE.Mesh(
        trackGeo(createTaperedStrandGeometry(curve, 10, b.w, 0.008, 0.45)),
        hairMat
      );
      strand.castShadow = false;
      headCenter.add(strand);
    }

    // Long flowing wavy locks behind & flanking shoulders (gold earrings stay 100% visible!)
    hairBack = new THREE.Group();
    hairBack.position.set(0, 0.06, -0.13);
    headCenter.add(hairBack);

    const lockOffsets: Array<[number, number, number, number, number]> = [
      // Back waterfall curtain
      [-0.32, -0.22, -0.2, 0.2, 0.14],
      [-0.15, -0.28, -0.28, 0.22, 0.05],
      [0.0, -0.31, -0.3, 0.24, 0],
      [0.15, -0.28, -0.28, 0.22, -0.05],
      [0.32, -0.22, -0.2, 0.2, -0.14],
      // Flared wavy side locks framing outer cheeks & shoulders
      [-0.49, -0.1, -0.06, 0.185, 0.24],
      [0.49, -0.1, -0.06, 0.185, -0.24],
      [-0.56, -0.38, -0.09, 0.18, 0.3],
      [0.56, -0.38, -0.09, 0.18, -0.3],
      // Lower flowing tips
      [-0.31, -0.49, -0.22, 0.17, 0.16],
      [0.0, -0.54, -0.26, 0.19, 0],
      [0.31, -0.49, -0.22, 0.17, -0.16],
    ];
    for (const [lx, ly, lz, lr, rz] of lockOffsets) {
      const lock = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(lr, 14, 12)),
        hairMat
      );
      lock.scale.set(0.95, 1.72, 0.74);
      lock.position.set(lx, ly, lz);
      lock.rotation.z = rz;
      lock.castShadow = true;
      hairBack.add(lock);
    }
  }

  // --- Soft dynamic contact shadow disc ---
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(1.18, 1.18));
  const shadowMat = trackExtraMat(
    new THREE.MeshBasicMaterial({
      map: textures.shadowBlob,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    })
  );
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.renderOrder = 1;

  return {
    id,
    root,
    bodyPivot,
    headPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    hairBack,
    eyeGroups,
    shadowMesh,
    materials: mats,
    skinMaterial: skinMat,
    flashTimer: 0,
    animTime: 0,
    spinAngle: 0,
    blinkTimer: isGregorio ? 2.2 : 3.5, // Offset so the duo blinks naturally out of sync
    blinkProgress: 0,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      extraMats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Updates procedural character pose: natural blinking, idle breathing, happy run cycle,
 * jump stretch, double-jump spin, waving on title screen, victory bounce, and hurt flash.
 */
export function updateCharacterAnimation(
  rig: CharacterRig,
  dt: number,
  speedRatio: number,
  grounded: boolean,
  velY: number,
  celebrating: boolean,
  waving: boolean,
  dashing: boolean
): void {
  rig.animTime += dt * (1 + speedRatio * 1.45);
  const t = rig.animTime;

  // Natural blinking animation (every ~2.8–4.6s, snappy 0.16s blink)
  const BLINK_DURATION = 0.16;
  if (rig.blinkProgress > 0) {
    rig.blinkProgress += dt;
    if (rig.blinkProgress >= BLINK_DURATION) {
      rig.blinkProgress = 0;
      rig.blinkTimer = 2.8 + Math.random() * 1.8;
      for (const eye of rig.eyeGroups) eye.scale.y = 1;
    } else {
      const p = rig.blinkProgress / BLINK_DURATION;
      const closeFactor = Math.sin(p * Math.PI);
      const sy = Math.max(0.08, 1 - closeFactor * 0.92);
      for (const eye of rig.eyeGroups) eye.scale.y = sy;
    }
  } else {
    rig.blinkTimer -= dt;
    if (rig.blinkTimer <= 0) {
      rig.blinkProgress = 0.001;
    }
  }

  // Hurt white/coral emissive flash decay
  if (rig.flashTimer > 0) {
    rig.flashTimer = Math.max(0, rig.flashTimer - dt);
    const pulse = Math.sin(rig.flashTimer * 44) > 0;
    const emissiveHex = pulse ? 0xff8a7a : 0x000000;
    const emissiveInt = pulse ? 0.55 : 0;
    for (const m of rig.materials) {
      m.emissive.setHex(emissiveHex);
      m.emissiveIntensity = emissiveInt;
    }
  } else {
    for (const m of rig.materials) {
      if (m.emissiveIntensity !== 0) {
        m.emissiveIntensity = 0;
      }
    }
  }

  // Smooth double-jump spin decay
  if (rig.spinAngle > 0.01) {
    rig.spinAngle = Math.max(0, rig.spinAngle - dt * 11);
    rig.bodyPivot.rotation.y = rig.spinAngle;
  } else {
    rig.bodyPivot.rotation.y = 0;
  }

  if (celebrating) {
    const hop = Math.abs(Math.sin(t * 7.5));
    rig.bodyPivot.position.y = hop * 0.28;
    rig.bodyPivot.rotation.x = 0;
    rig.leftArm.rotation.x = -2.45 + Math.sin(t * 14) * 0.25;
    rig.rightArm.rotation.x = -2.45 - Math.sin(t * 14) * 0.25;
    rig.leftLeg.rotation.x = Math.sin(t * 7.5) * 0.3;
    rig.rightLeg.rotation.x = -Math.sin(t * 7.5) * 0.3;
    rig.headPivot.rotation.z = Math.sin(t * 6) * 0.08;
    if (rig.hairBack) rig.hairBack.rotation.x = 0.14 + hop * 0.18;
    return;
  }

  if (waving) {
    rig.bodyPivot.position.y = Math.sin(t * 2.8) * 0.025;
    rig.bodyPivot.rotation.x = 0;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.leftArm.rotation.x = 0.05;
    rig.leftArm.rotation.z = 0.12;
    rig.rightArm.rotation.x = -2.15;
    rig.rightArm.rotation.z = -0.35 + Math.sin(t * 6.5) * 0.32;
    rig.headPivot.rotation.z = Math.sin(t * 2.2) * 0.05;
    rig.headPivot.rotation.x = Math.sin(t * 1.7) * 0.03;
    if (rig.hairBack) rig.hairBack.rotation.x = 0.04 + Math.sin(t * 2.8) * 0.04;
    return;
  }

  if (dashing) {
    rig.bodyPivot.rotation.x = 0.38;
    rig.leftArm.rotation.x = 1.05;
    rig.rightArm.rotation.x = 1.05;
    rig.leftLeg.rotation.x = -0.5;
    rig.rightLeg.rotation.x = 0.45;
    if (rig.hairBack) rig.hairBack.rotation.x = 0.46;
    return;
  }

  if (!grounded) {
    const rise = THREE.MathUtils.clamp(velY / 10, -1, 1);
    rig.bodyPivot.rotation.x = THREE.MathUtils.lerp(rig.bodyPivot.rotation.x, rise * -0.1, dt * 10);
    rig.leftLeg.rotation.x = -0.45 * Math.sign(rise || 1);
    rig.rightLeg.rotation.x = 0.55 * Math.sign(rise || 1);
    rig.leftArm.rotation.x = rise > 0 ? -1.8 : -0.9;
    rig.rightArm.rotation.x = rise > 0 ? -1.6 : -1.0;
    rig.leftArm.rotation.z = 0.25;
    rig.rightArm.rotation.z = -0.25;
    if (rig.hairBack) {
      rig.hairBack.rotation.x = THREE.MathUtils.lerp(rig.hairBack.rotation.x, rise < 0 ? 0.38 : 0.08, dt * 8);
    }
    return;
  }

  rig.leftArm.rotation.z = 0;
  rig.rightArm.rotation.z = 0;
  if (speedRatio > 0.06) {
    const swing = Math.sin(t * 9.5) * 0.82 * speedRatio;
    const bounce = Math.abs(Math.cos(t * 9.5)) * 0.085 * speedRatio;
    rig.bodyPivot.position.y = bounce;
    rig.bodyPivot.rotation.x = 0.14 * speedRatio;
    rig.leftLeg.rotation.x = swing;
    rig.rightLeg.rotation.x = -swing;
    rig.leftArm.rotation.x = -swing * 0.85;
    rig.rightArm.rotation.x = swing * 0.85;
    rig.headPivot.rotation.z = Math.sin(t * 9.5) * 0.045 * speedRatio;
    rig.headPivot.rotation.x = -0.06 * speedRatio;
    if (rig.hairBack) {
      rig.hairBack.rotation.x = 0.18 * speedRatio + Math.abs(Math.sin(t * 9.5)) * 0.1;
    }
  } else {
    rig.bodyPivot.position.y = Math.sin(t * 2.8) * 0.018;
    rig.bodyPivot.rotation.x = THREE.MathUtils.lerp(rig.bodyPivot.rotation.x, 0, dt * 10);
    rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, 0, dt * 12);
    rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, 0, dt * 12);
    rig.leftArm.rotation.x = Math.sin(t * 2.6) * 0.05;
    rig.rightArm.rotation.x = -Math.sin(t * 2.6) * 0.05;
    rig.headPivot.rotation.z = Math.sin(t * 1.9) * 0.03;
    rig.headPivot.rotation.x = 0;
    if (rig.hairBack) {
      rig.hairBack.rotation.x = THREE.MathUtils.lerp(rig.hairBack.rotation.x, 0.04, dt * 8);
    }
  }
}
