import * as THREE from 'three';
import { OUTFITS, type CharacterId, type OutfitAccessory, type OutfitId } from './types';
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
  hairCrownGroup: THREE.Group;
  hairBack?: THREE.Group;
  eyeGroups: THREE.Group[];
  shadowMesh: THREE.Mesh;
  materials: THREE.MeshStandardMaterial[];
  skinMaterial: THREE.MeshStandardMaterial;
  bodySkinMaterial: THREE.MeshStandardMaterial;
  ninjaClothMaterial: THREE.MeshStandardMaterial;
  cuffMaterial: THREE.MeshStandardMaterial;
  shirtMaterial: THREE.MeshStandardMaterial;
  pantsMaterial: THREE.MeshStandardMaterial;
  shoeMaterial: THREE.MeshStandardMaterial;
  baseSkinColor: number;
  baseCuffColor: number;
  baseShirtColor: number;
  basePantsColor: number;
  baseShoeColor: number;
  headMesh: THREE.Mesh;
  waistButtonMesh: THREE.Mesh;
  shoeDetailMeshes: THREE.Object3D[];
  earsGroup: THREE.Group;
  nonEyeFaceGroup: THREE.Group;
  glassesGroup?: THREE.Group;
  necklaceGroup?: THREE.Group;
  bangsGroup?: THREE.Group;
  ninjaBodyGroup: THREE.Group;
  ninjaLimbWraps: THREE.Object3D[];
  crownGroup: THREE.Group;
  crownMat: THREE.MeshStandardMaterial;
  crownGemMat: THREE.MeshStandardMaterial;
  capePivot: THREE.Group;
  capeMat: THREE.MeshStandardMaterial;
  haloMesh: THREE.Mesh;
  skirtMesh: THREE.Mesh;
  skirtMat: THREE.MeshStandardMaterial;
  fairyWings: THREE.Group;
  chickenBodyGroup: THREE.Group;
  chickenLeftWing: THREE.Group;
  chickenRightWing: THREE.Group;
  astroPack: THREE.Group;
  accessoryGroups: Partial<Record<OutfitAccessory, THREE.Group>>;
  shieldAura: THREE.Mesh;
  magnetAura: THREE.Mesh;
  tripleAura: THREE.Mesh;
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

/**
 * Builds a smooth curved rounded-rectangle surface patch conforming to the sculpted chibi head.
 * Used for the ninja hood's uncovered skin-tone eye-slit strip.
 */
function createHeadContourPatchGeometry(
  halfW: number,
  yBottom: number,
  yTop: number,
  cornerR: number,
  zOffset: number,
  segX = 24,
  segY = 12
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  const yCenter = (yBottom + yTop) * 0.5;
  const halfH = (yTop - yBottom) * 0.5;
  const cr = Math.min(cornerR, halfW * 0.5, halfH * 0.9);
  const innerW = halfW - cr;
  const innerH = halfH - cr;

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const rawY = -halfH + v * (halfH * 2);
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const rawX = -halfW + u * (halfW * 2);

      // Clamp corners smoothly onto rounded-rectangle perimeter
      let x = rawX;
      let y = rawY;
      const absX = Math.abs(x);
      const absY = Math.abs(y);
      if (absX > innerW && absY > innerH) {
        const dx = absX - innerW;
        const dy = absY - innerH;
        const d = Math.hypot(dx, dy) || 1;
        if (d > cr) {
          x = Math.sign(x) * (innerW + (dx / d) * cr);
          y = Math.sign(y) * (innerH + (dy / d) * cr);
        }
      }

      const pt = sampleHeadSurface(x, yCenter + y, zOffset).point;
      positions.push(pt.x, pt.y, pt.z);
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1) + 1;
      const d = a + (segX + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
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
  // Dedicated material for neck, forearms & hands so full-body ninja suit wraps them seamlessly
  const bodySkinMat = trackMat(
    new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.68, metalness: 0.0 })
  );
  const ninjaClothMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0e1014, roughness: 0.86, metalness: 0.04 })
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

  const shoeDetailMeshes: THREE.Object3D[] = [];
  const ninjaLimbWraps: THREE.Object3D[] = [];
  const ninjaCrimsonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isGregorio ? 0xe11d2f : 0x9333ea,
      roughness: 0.54,
      metalness: 0.06,
    })
  );
  const ninjaTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x222630, roughness: 0.78, metalness: 0.06 })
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

    // Shinobi crimson ankle/shin wrap (visible only in ninja outfit)
    const shinWrap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.102, 0.099, 0.075, 14)),
      ninjaCrimsonMat
    );
    shinWrap.position.y = -0.21;
    shinWrap.visible = false;
    leg.add(shinWrap);
    ninjaLimbWraps.push(shinWrap);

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
      shoeDetailMeshes.push(sole);

      const laceBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.09, 0.018, 0.05)),
        whiteMat
      );
      laceBar.position.set(0, -0.25, 0.09);
      laceBar.rotation.x = 0.25;
      leg.add(laceBar);
      shoeDetailMeshes.push(laceBar);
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
    bodySkinMat
  );
  neck.position.y = 0.79;
  bodyPivot.add(neck);

  // Gisselle's gold chain necklace + red heart pendant
  let necklaceGroup: THREE.Group | undefined;
  if (!isGregorio) {
    necklaceGroup = new THREE.Group();
    bodyPivot.add(necklaceGroup);

    const chain = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.11, 0.011, 8, 22, Math.PI * 1.15)),
      goldMat
    );
    chain.rotation.x = Math.PI * 0.52;
    chain.rotation.z = -Math.PI * 0.07;
    chain.position.set(0, 0.74, 0.095);
    necklaceGroup.add(chain);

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
    necklaceGroup.add(pendant);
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
      bodySkinMat
    );
    forearm.position.set(side * 0.075, -0.175, 0.02);
    forearm.rotation.z = side * 0.28;
    forearm.castShadow = true;
    arm.add(forearm);

    // Shinobi crimson wrist wrap (visible only in ninja outfit)
    const wristWrap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.062, 0.06, 0.055, 12)),
      ninjaCrimsonMat
    );
    wristWrap.position.set(side * 0.095, -0.23, 0.028);
    wristWrap.rotation.z = side * 0.28;
    wristWrap.visible = false;
    arm.add(wristWrap);
    ninjaLimbWraps.push(wristWrap);

    const hand = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.062, 12, 10)),
      bodySkinMat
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
  const earsGroup = new THREE.Group();
  headCenter.add(earsGroup);
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.092, 16, 12)),
      skinMat
    );
    ear.scale.set(0.62, 1.0, 0.82);
    ear.position.set(side * 0.448, -0.04, -0.02);
    earsGroup.add(ear);

    const innerEar = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.056, 12, 10)),
      innerEarMat
    );
    innerEar.scale.set(0.45, 0.88, 0.55);
    innerEar.position.set(side * 0.464, -0.042, 0.008);
    earsGroup.add(innerEar);

    if (!isGregorio) {
      const earring = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.036, 14, 10)),
        goldMat
      );
      earring.position.set(side * 0.468, -0.105, 0.038);
      earsGroup.add(earring);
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

  // Non-eye face features grouped so the full-body ninja mask shows ONLY the eyes
  const nonEyeFaceGroup = new THREE.Group();
  headCenter.add(nonEyeFaceGroup);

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
    nonEyeFaceGroup.add(browMesh);
    // Soft rounded caps
    for (const endPt of [bIn.point, bOut.point]) {
      const cap = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(browRadius * 0.92, 8, 6)),
        browMat
      );
      cap.position.copy(endPt);
      nonEyeFaceGroup.add(cap);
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
  nonEyeFaceGroup.add(nose);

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
  nonEyeFaceGroup.add(smileMesh);
  for (const endPt of [sL.point, sR.point]) {
    const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.0095, 8, 6)), smileMat);
    cap.position.copy(endPt);
    nonEyeFaceGroup.add(cap);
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
    nonEyeFaceGroup.add(blush);

    if (!isGregorio) {
      for (const idx of [-1, 0, 1]) {
        const dSample = sampleHeadSurface(side * (0.242 + idx * 0.025), -0.11, 0.008);
        const dash = new THREE.Mesh(
          trackGeo(new THREE.CapsuleGeometry(0.006, 0.016, 4, 6)),
          dashMat
        );
        dash.position.copy(dSample.point);
        dash.rotation.set(dSample.pitch * 0.6, dSample.yaw, -0.35);
        nonEyeFaceGroup.add(dash);
      }
    }
  }

  const hairCrownGroup = new THREE.Group();
  headCenter.add(hairCrownGroup);
  let hairBack: THREE.Group | undefined;
  let glassesGroup: THREE.Group | undefined;
  let bangsGroup: THREE.Group | undefined;

  if (isGregorio) {
    // --- GREGORIO'S SIGNATURE THICK 3D RECTANGULAR GLASSES ---
    glassesGroup = new THREE.Group();
    headCenter.add(glassesGroup);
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
      glassesGroup.add(rimGroup);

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
      glassesGroup.add(arm);
    }

    // Solid sculpted bridge between the two frames
    const bridge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.135, 0.028, 0.028)),
      frameMat
    );
    bridge.position.set(0, 0.028, 0.432);
    glassesGroup.add(bridge);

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
    hairCrownGroup.add(hairCap);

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
      hairCrownGroup.add(puff);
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
    hairCrownGroup.add(crownCap);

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
      hairCrownGroup.add(tuft);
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
    bangsGroup = new THREE.Group();
    headCenter.add(bangsGroup);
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
      bangsGroup.add(strand);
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

  // --- Unlockable 3D Outfits, Gender-Tailored Headgear & Full White Chicken Suit ---
  // Calibrated mathematically against exact hair bounds:
  //   Gregorio afro: top y=0.606, side x=±0.556, back z=-0.515, front z=0.359
  //   Gisselle crownCap: top y=0.484, at y=0.36 (x=0.35,z=0.325), y=0.40 (x=0.295,z=0.274)
  const mkStd = (color: number, roughness = 0.65, metalness = 0.05, emissive = 0x000000, emissiveIntensity = 0) =>
    trackMat(new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity }));

  const redMat = mkStd(0xe63946, 0.58, 0.04);
  const orangeMat = mkStd(0xf59e0b, 0.52, 0.05);
  const creamWhiteMat = mkStd(0xfbf8f0, 0.85, 0.0);
  const darkMat = mkStd(0x1f2937, 0.6, 0.1);
  const brownMat = mkStd(0x7c5329, 0.78, 0.02);
  const strawMat = mkStd(0xe9c46a, 0.82, 0.0);
  const greenMat = mkStd(0x15803d, 0.7, 0.03);
  const pinkMat = mkStd(0xf472b6, 0.55, 0.04);
  const skyBlueMat = mkStd(0x38bdf8, 0.45, 0.12);
  const silverMat = mkStd(0xdbe4ee, 0.25, 0.82);
  const purpleMat = mkStd(0x6d28d9, 0.62, 0.06);
  const yellowMat = mkStd(0xfde047, 0.35, 0.35, 0x9c7200, 0.22);

  // Cute flared skirt/dress (only shown on Gisselle for feminine outfits!)
  const skirtMat = mkStd(0xf472b6, 0.72, 0.02);
  const skirtMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.22, 0.36, 0.26, 18)),
    skirtMat
  );
  skirtMesh.position.y = 0.38;
  skirtMesh.scale.set(1.06, 1, 0.9);
  skirtMesh.castShadow = true;
  skirtMesh.visible = false;
  bodyPivot.add(skirtMesh);

  // Cute helper to build a bow (used on Gisselle's feminine hats/chicken hood)
  const buildBow = (colorMat: THREE.MeshStandardMaterial, scale = 1): THREE.Group => {
    const bg = new THREE.Group();
    const l = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.065 * scale, 0.12 * scale, 6)), colorMat);
    l.rotation.z = -Math.PI / 2;
    l.position.x = -0.055 * scale;
    const r = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.065 * scale, 0.12 * scale, 6)), colorMat);
    r.rotation.z = Math.PI / 2;
    r.position.x = 0.055 * scale;
    const c = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.036 * scale, 8, 8)), colorMat);
    bg.add(l, r, c);
    return bg;
  };

  // Crown (tall 5-point king crown perched atop Gregorio's FULL afro / dainty tiara for Gisselle!)
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, isGregorio ? 0.57 : 0.43, isGregorio ? -0.08 : 0.01);
  crownGroup.visible = false;
  const crownMat = mkStd(0xffd147, 0.22, 0.85, 0x4d3200, 0.25);
  const crownGemMat = mkStd(0x3ec8ff, 0.12, 0.25, 0x1e88c9, 0.55);
  if (isGregorio) {
    const crownBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.31, 0.27, 0.14, 10)), crownMat);
    crownBase.position.y = 0.07;
    crownGroup.add(crownBase);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.072, 0.16, 4)), crownMat);
      spike.position.set(Math.sin(a) * 0.25, 0.2, Math.cos(a) * 0.25);
      crownGroup.add(spike);
      const jewel = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.036, 8, 8)), crownGemMat);
      jewel.position.set(Math.sin(a) * 0.285, 0.085, Math.cos(a) * 0.285);
      crownGroup.add(jewel);
    }
  } else {
    // Dainty princess tiara sitting forward cleanly in front of Gisselle's crownCap
    const band = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.31, 0.024, 8, 24, Math.PI)), crownMat);
    band.rotation.x = Math.PI * 0.44;
    band.position.set(0, 0.03, 0.03);
    crownGroup.add(band);
    for (const [ox, h, s] of [
      [-0.14, 0.12, 0.82],
      [0, 0.2, 1.15],
      [0.14, 0.12, 0.82],
    ] as const) {
      const peak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.05 * s, h, 4)), crownMat);
      peak.position.set(ox, 0.05 + h * 0.5, 0.30 - Math.abs(ox) * 0.32);
      crownGroup.add(peak);
    }
    const centerGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.052, 0)), crownGemMat);
    centerGem.position.set(0, 0.13, 0.335);
    crownGroup.add(centerGem);
  }
  headCenter.add(crownGroup);

  // Sport Cap (Gregorio - sits proudly on top of FULL curly afro!) / Tennis Visor + Bow (Gisselle)
  const capGroup = new THREE.Group();
  if (isGregorio) {
    capGroup.position.set(0, 0.27, -0.05);
    const dome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.51, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52)), greenMat);
    dome.scale.set(1.13, 0.78, 1.12);
    const trim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.525, 0.03, 8, 28)), whiteMat);
    trim.rotation.x = Math.PI / 2;
    trim.scale.set(1.09, 1.07, 1);
    const brim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.40, 0.036, 18, 1, false, -Math.PI * 0.42, Math.PI * 0.84)), whiteMat);
    brim.position.set(0, 0.025, 0.34);
    const btn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.044, 8, 8)), whiteMat);
    btn.position.set(0, 0.405, 0);
    capGroup.add(dome, trim, brim, btn);
  } else {
    capGroup.position.set(0, 0.21, -0.03);
    const band = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.49, 0.035, 8, 28)), pinkMat);
    band.rotation.x = Math.PI / 2;
    band.scale.set(1.05, 0.99, 1);
    const brim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.38, 0.03, 18, 1, false, -Math.PI * 0.42, Math.PI * 0.84)), whiteMat);
    brim.position.set(0, -0.01, 0.31);
    const bow = buildBow(pinkMat, 1.12);
    bow.position.set(0.38, 0.08, 0.26);
    bow.rotation.y = 0.6;
    capGroup.add(band, brim, bow);
  }
  capGroup.visible = false;
  headCenter.add(capGroup);

  // Explorer Safari Hat (sized cleanly ABOVE Gregorio's FULL afro / Gisselle crown)
  const explorerGroup = new THREE.Group();
  explorerGroup.position.set(0, isGregorio ? 0.535 : 0.41, isGregorio ? -0.07 : -0.05);
  const expBrim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(isGregorio ? 0.64 : 0.60, isGregorio ? 0.66 : 0.62, 0.045, 24)), isGregorio ? strawMat : brownMat);
  const expCrown = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(isGregorio ? 0.34 : 0.30, isGregorio ? 0.40 : 0.36, isGregorio ? 0.24 : 0.22, 18)), isGregorio ? strawMat : brownMat);
  expCrown.position.y = 0.12;
  const expBand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(isGregorio ? 0.39 : 0.35, isGregorio ? 0.405 : 0.365, 0.06, 18)), isGregorio ? brownMat : pinkMat);
  expBand.position.y = 0.055;
  explorerGroup.add(expBrim, expCrown, expBand);
  if (!isGregorio) {
    const bow = buildBow(pinkMat, 1.0);
    bow.position.set(0.32, 0.08, 0.18);
    bow.rotation.y = 0.8;
    explorerGroup.add(bow);
  }
  explorerGroup.visible = false;
  headCenter.add(explorerGroup);

  // Beach / Summer (Surf headband wrapping cleanly around FULL afro / Wide straw sun hat for Gisselle)
  const sunHatGroup = new THREE.Group();
  if (isGregorio) {
    sunHatGroup.position.set(0, 0.25, -0.06);
    const surfBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.57, 0.042, 8, 28)), skyBlueMat);
    surfBand.rotation.x = Math.PI / 2;
    surfBand.scale.set(1.07, 0.98, 1);
    const sunGlint = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.12, 0.045)), darkMat);
    sunGlint.position.set(0, 0.05, 0.50);
    sunHatGroup.add(surfBand, sunGlint);
  } else {
    sunHatGroup.position.set(0, 0.39, -0.05);
    const brim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.70, 0.74, 0.04, 28)), strawMat);
    brim.rotation.x = -0.06;
    const dome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.40, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)), strawMat);
    dome.scale.set(1.0, 0.72, 1.0);
    const ribbon = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.40, 0.032, 8, 26)), skyBlueMat);
    ribbon.rotation.x = Math.PI / 2;
    ribbon.position.y = 0.045;
    const flower = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 8, 8)), pinkMat);
    flower.position.set(-0.32, 0.1, 0.27);
    const petalCenter = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 8, 8)), yellowMat);
    petalCenter.position.set(-0.33, 0.11, 0.32);
    sunHatGroup.add(brim, dome, ribbon, flower, petalCenter);
  }
  sunHatGroup.visible = false;
  headCenter.add(sunHatGroup);

  // FULL HILARIOUS WHITE CHICKEN COSTUME (Gallo Blanco / Gallina Blanca)!
  // hairCrownGroup & Gisselle's hairBack are hidden when wearing this costume,
  // so ZERO black hair can ever clip through the plush white hood or tail!
  const chickenHeadGroup = new THREE.Group();
  chickenHeadGroup.visible = false;
  // Full cozy white plush hood wrapping top, sides & back cleanly above the brow/glasses line
  const hoodCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.51, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.66)),
    creamWhiteMat
  );
  hoodCap.scale.set(1.10, 1.0, 1.04);
  hoodCap.position.set(0, 0.04, -0.05);
  hoodCap.rotation.x = -0.58;
  chickenHeadGroup.add(hoodCap);
  // Plush back-of-head wrap so there is zero gap or bald spot from rear/side camera angles
  const hoodBack = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.45, 18, 14)), creamWhiteMat);
  hoodBack.scale.set(1.04, 0.90, 0.90);
  hoodBack.position.set(0, -0.05, -0.14);
  chickenHeadGroup.add(hoodBack);
  // Fluffy side cheek puffs tucked safely behind ears & Gregorio's glasses arms
  for (const side of [-1, 1] as const) {
    const cheekFluff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 12, 10)), creamWhiteMat);
    cheekFluff.position.set(side * 0.46, -0.05, -0.04);
    cheekFluff.scale.set(0.76, 1.1, 0.98);
    chickenHeadGroup.add(cheekFluff);
  }
  // Iconic bright red 3-lobe comb (cresta) perched cleanly on top of the hood!
  for (const [cz, ch, r] of [
    [0.14, 0.61, 0.082],
    [-0.02, 0.66, 0.095],
    [-0.18, 0.59, 0.078],
  ] as const) {
    const lobe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(r, 10, 8)), redMat);
    lobe.scale.set(0.62, 1.25, 0.95);
    lobe.position.set(0, ch, cz);
    chickenHeadGroup.add(lobe);
  }
  // Cute orange beak perched on the front upper hood rim (clearly above brows & bangs!)
  const beakTop = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.24, 6)), orangeMat);
  beakTop.rotation.x = Math.PI * 0.52;
  beakTop.position.set(0, 0.37, 0.43);
  chickenHeadGroup.add(beakTop);
  const wattle = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 8, 8)), redMat);
  wattle.scale.set(0.75, 1.15, 0.7);
  wattle.position.set(0, 0.285, 0.445);
  chickenHeadGroup.add(wattle);
  // Cute pink bow for Gisselle's Gallina Blanca!
  if (!isGregorio) {
    const cBow = buildBow(pinkMat, 1.25);
    cBow.position.set(0.27, 0.50, 0.14);
    cBow.rotation.z = -0.35;
    cBow.rotation.y = 0.25;
    chickenHeadGroup.add(cBow);
  }
  headCenter.add(chickenHeadGroup);

  // Full fluffy white chicken body suit + flapping wings + tail fan!
  const chickenBodyGroup = new THREE.Group();
  chickenBodyGroup.visible = false;
  const fluffBelly = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 18, 14)), creamWhiteMat);
  fluffBelly.position.set(0, 0.56, 0.02);
  fluffBelly.scale.set(1.16, 1.0, 0.98);
  fluffBelly.castShadow = true;
  chickenBodyGroup.add(fluffBelly);
  // Cute feathery tail fan at back
  for (let i = -1; i <= 1; i++) {
    const feather = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8)), creamWhiteMat);
    feather.scale.set(0.55, 1.25, 0.9);
    feather.position.set(i * 0.09, 0.46 + (i === 0 ? 0.05 : 0), -0.31);
    feather.rotation.x = -0.6;
    feather.rotation.z = i * 0.35;
    chickenBodyGroup.add(feather);
  }
  // Flapping mini white wings!
  const makeChickenWing = (side: -1 | 1): THREE.Group => {
    const wg = new THREE.Group();
    wg.position.set(side * 0.31, 0.65, -0.02);
    const wing = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 12, 10)), creamWhiteMat);
    wing.scale.set(0.55, 1.05, 1.35);
    wing.position.set(side * 0.07, -0.06, -0.04);
    wing.castShadow = true;
    wg.add(wing);
    return wg;
  };
  const chickenLeftWing = makeChickenWing(-1);
  const chickenRightWing = makeChickenWing(1);
  chickenBodyGroup.add(chickenLeftWing, chickenRightWing);
  bodyPivot.add(chickenBodyGroup);

  // Superhero Headband & Crest (curved cleanly around FULL hair & above glasses/brows!)
  const heroGroup = new THREE.Group();
  const maskMat = mkStd(0x1d4ed8, 0.4, 0.2);
  const heroBand = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(isGregorio ? 0.57 : 0.475, 0.042, 8, 28)),
    maskMat
  );
  heroBand.rotation.x = Math.PI / 2;
  heroBand.scale.set(isGregorio ? 1.07 : 1.03, isGregorio ? 0.98 : 0.99, 1);
  heroBand.position.set(0, 0.23, isGregorio ? -0.06 : -0.04);
  heroGroup.add(heroBand);
  const emblemZ = isGregorio ? 0.50 : 0.445;
  if (!isGregorio) {
    const star = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.065, 0)), yellowMat);
    star.position.set(0, 0.26, emblemZ);
    heroGroup.add(star);
  } else {
    const crest = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.06, 0.17, 4)), yellowMat);
    crest.position.set(0, 0.30, emblemZ);
    heroGroup.add(crest);
  }
  heroGroup.visible = false;
  headCenter.add(heroGroup);

  // Pirate Tricorn Hat (sits above Gregorio's FULL afro; female red plume for Gisselle)
  const pirateGroup = new THREE.Group();
  pirateGroup.position.set(0, isGregorio ? 0.535 : 0.41, isGregorio ? -0.07 : -0.05);
  const hatBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(isGregorio ? 0.64 : 0.58, isGregorio ? 0.64 : 0.58, 0.04, 3)), darkMat);
  hatBase.scale.set(1.05, 1, 0.85);
  const hatDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(isGregorio ? 0.41 : 0.36, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)), darkMat);
  const badge = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.058, 8, 8)), isGregorio ? yellowMat : redMat);
  badge.position.set(0, 0.15, isGregorio ? 0.38 : 0.33);
  pirateGroup.add(hatBase, hatDome, badge);
  if (!isGregorio) {
    const feather = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.052, 0.34, 6)), redMat);
    feather.position.set(0.32, 0.24, -0.08);
    feather.rotation.z = -0.5;
    pirateGroup.add(feather);
  }
  pirateGroup.visible = false;
  headCenter.add(pirateGroup);

  // Forest Ranger Hat (above Gregorio's FULL afro) / Blooming Floral Wreath (Gisselle)
  const forestGroup = new THREE.Group();
  if (isGregorio) {
    forestGroup.position.set(0, 0.535, -0.07);
    const brimRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.42, 0.036, 8, 22)), greenMat);
    brimRing.rotation.x = Math.PI / 2;
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.42, 0.44, 14)), greenMat);
    cap.position.y = 0.21;
    cap.rotation.x = -0.22;
    const plume = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.042, 0.28, 5)), redMat);
    plume.position.set(0.28, 0.22, -0.04);
    plume.rotation.z = -0.45;
    forestGroup.add(brimRing, cap, plume);
  } else {
    forestGroup.position.set(0, 0.37, -0.05);
    const wreath = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.38, 0.032, 8, 24)), greenMat);
    wreath.rotation.x = Math.PI / 2;
    wreath.scale.set(1.06, 0.99, 1);
    forestGroup.add(wreath);
    const flowerColors = [pinkMat, yellowMat, skyBlueMat, whiteMat];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const fl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.056, 8, 8)), flowerColors[i % flowerColors.length]);
      fl.position.set(Math.sin(a) * 0.40, 0.03, Math.cos(a) * 0.38);
      forestGroup.add(fl);
    }
  }
  forestGroup.visible = false;
  headCenter.add(forestGroup);

  // Full-Head Ninja Hood Trim & Crimson Shinobi Headband (head itself turns obsidian cloth; ONLY eyes stay visible!)
  const ninjaGroup = new THREE.Group();
  // Snug crimson shinobi headband hugging flush against the hooded head (zero air gap!)
  const nBand = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.40, 0.036, 10, 32)),
    ninjaCrimsonMat
  );
  nBand.rotation.x = Math.PI / 2;
  nBand.scale.set(1.06, 0.90, 1);
  nBand.position.set(0, 0.185, -0.008);
  ninjaGroup.add(nBand);

  // Metallic shinobi forehead protector plate
  const plate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.088, 0.034)), silverMat);
  plate.position.set(0, 0.185, 0.365);
  ninjaGroup.add(plate);
  const plateTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.104, 0.022)), darkMat);
  plateTrim.position.set(0, 0.185, 0.352);
  ninjaGroup.add(plateTrim);

  // Uncovered skin-tone eye-slit band framing the eyes inside the ninja hood
  const slitHalfW = 0.305;
  const slitBottom = -0.112;
  const slitTop = 0.106;
  const slitCornerR = 0.042;
  const faceBand = new THREE.Mesh(
    trackGeo(createHeadContourPatchGeometry(slitHalfW, slitBottom, slitTop, slitCornerR, 0.004)),
    skinMat
  );
  faceBand.castShadow = false;
  faceBand.receiveShadow = false;
  ninjaGroup.add(faceBand);

  // Seamless closed stitched cloth border framing all 4 sides of the uncovered skin strip
  const slitPerimeter: THREE.Vector3[] = [];
  const yMid = (slitBottom + slitTop) * 0.5;
  const halfH = (slitTop - slitBottom) * 0.5;
  const pushArc = (cx: number, cy: number, a0: number, a1: number, steps: number) => {
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (i / steps) * (a1 - a0);
      const px = cx + Math.cos(a) * slitCornerR;
      const py = cy + Math.sin(a) * slitCornerR;
      slitPerimeter.push(sampleHeadSurface(px, yMid + py, 0.009).point);
    }
  };
  const iW = slitHalfW - slitCornerR;
  const iH = halfH - slitCornerR;
  pushArc(iW, iH, 0, Math.PI * 0.5, 4);
  slitPerimeter.push(sampleHeadSurface(0, yMid + halfH, 0.011).point);
  pushArc(-iW, iH, Math.PI * 0.5, Math.PI, 4);
  pushArc(-iW, -iH, Math.PI, Math.PI * 1.5, 4);
  slitPerimeter.push(sampleHeadSurface(0, yMid - halfH, 0.011).point);
  pushArc(iW, -iH, Math.PI * 1.5, Math.PI * 2, 4);

  const slitCurve = new THREE.CatmullRomCurve3(slitPerimeter, true);
  const slitFrame = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(slitCurve, 56, 0.015, 8, true)),
    ninjaTrimMat
  );
  ninjaGroup.add(slitFrame);

  // Subtle hood ridge seam over crown so silhouette reads unmistakably as tailored ninja cloth
  const hoodCrest = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.405, 0.016, 8, 28, Math.PI)),
    ninjaTrimMat
  );
  hoodCrest.rotation.y = Math.PI / 2;
  hoodCrest.scale.set(0.95, 0.96, 1);
  hoodCrest.position.set(0, 0.0, -0.005);
  ninjaGroup.add(hoodCrest);

  if (isGregorio) {
    for (const s of [-1, 1] as const) {
      const tail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.062, 0.32, 0.024)), ninjaCrimsonMat);
      tail.position.set(s * 0.072, 0.06, -0.405);
      tail.rotation.x = 0.36;
      tail.rotation.z = s * 0.24;
      ninjaGroup.add(tail);
    }
    const knot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 10, 8)), ninjaCrimsonMat);
    knot.position.set(0, 0.185, -0.375);
    ninjaGroup.add(knot);
  } else {
    const nBow = buildBow(ninjaCrimsonMat, 1.04);
    nBow.position.set(0.34, 0.20, 0.16);
    nBow.rotation.y = 0.65;
    ninjaGroup.add(nBow);
  }
  ninjaGroup.visible = false;
  headCenter.add(ninjaGroup);

  // Full-body shinobi torso details (high wrapped neck cowl, crimson obi sash & back katana!)
  const ninjaBodyGroup = new THREE.Group();
  ninjaBodyGroup.visible = false;
  const neckCowl = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.145, 0.215, 0.145, 18)),
    ninjaClothMat
  );
  neckCowl.position.set(0, 0.785, 0);
  neckCowl.scale.set(1.06, 1, 0.88);
  ninjaBodyGroup.add(neckCowl);

  const cowlTrim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.175, 0.032, 8, 22)),
    ninjaCrimsonMat
  );
  cowlTrim.rotation.x = Math.PI / 2;
  cowlTrim.scale.set(1.06, 0.88, 1);
  cowlTrim.position.set(0, 0.75, 0);
  ninjaBodyGroup.add(cowlTrim);

  // Crimson waist sash (obi) + hanging tail knot
  const obiSash = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.242, 0.248, 0.10, 20)),
    ninjaCrimsonMat
  );
  obiSash.position.set(0, 0.45, 0);
  obiSash.scale.set(1.06, 1, 0.83);
  ninjaBodyGroup.add(obiSash);

  const obiKnot = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.056, 10, 8)),
    ninjaCrimsonMat
  );
  obiKnot.position.set(0, 0.45, 0.21);
  ninjaBodyGroup.add(obiKnot);

  for (const s of [-1, 1] as const) {
    const sashEnd = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.048, 0.16, 0.02)),
      ninjaCrimsonMat
    );
    sashEnd.position.set(s * 0.04, 0.36, 0.215);
    sashEnd.rotation.z = s * 0.2;
    ninjaBodyGroup.add(sashEnd);
  }

  // Diagonal shinobi katana scabbard & hilt across back (looks awesome from gameplay camera!)
  const katanaPivot = new THREE.Group();
  katanaPivot.position.set(0.02, 0.62, -0.22);
  katanaPivot.rotation.z = -0.68;
  const scabbard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.052, 0.62, 0.042)),
    darkMat
  );
  const guard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.115, 0.026, 0.08)),
    silverMat
  );
  guard.position.set(0, 0.32, 0);
  const hilt = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.20, 8)),
    ninjaCrimsonMat
  );
  hilt.position.set(0, 0.42, 0);
  katanaPivot.add(scabbard, guard, hilt);
  ninjaBodyGroup.add(katanaPivot);
  bodyPivot.add(ninjaBodyGroup);

  // Knight Helmet (sized over Gregorio's FULL afro so curly sides & nape still frame his face!) / Winged Valkyrie Tiara (Gisselle)
  const knightGroup = new THREE.Group();
  if (isGregorio) {
    const helm = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.56, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54)),
      silverMat
    );
    helm.scale.set(1.11, 1.04, 1.08);
    helm.position.set(0, 0.07, -0.05);
    helm.rotation.x = -0.58;
    const helmBack = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.50, 18, 14)), silverMat);
    helmBack.scale.set(1.04, 0.90, 0.90);
    helmBack.position.set(0, 0.05, -0.17);
    const helmRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.555, 0.032, 8, 28)), silverMat);
    helmRim.rotation.x = Math.PI / 2;
    helmRim.position.set(0, 0.22, -0.05);
    helmRim.scale.set(1.11, 1.02, 1);
    const plume = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.27, 0.38)), skyBlueMat);
    plume.position.set(0, 0.70, -0.06);
    knightGroup.add(helm, helmBack, helmRim, plume);
  } else {
    knightGroup.position.set(0, 0.35, -0.05);
    const band = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.40, 0.028, 8, 24)), silverMat);
    band.rotation.x = Math.PI / 2;
    band.scale.set(1.06, 0.99, 1);
    for (const side of [-1, 1] as const) {
      const wing = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.068, 0.28, 4)), whiteMat);
      wing.position.set(side * 0.47, 0.09, -0.01);
      wing.rotation.z = side * -1.05;
      knightGroup.add(wing);
    }
    knightGroup.add(band);
  }
  knightGroup.visible = false;
  headCenter.add(knightGroup);

  // Wizard / Witch Tall Pointed Hat with Star (sits cleanly ABOVE Gregorio's FULL afro)
  const wizardGroup = new THREE.Group();
  wizardGroup.position.set(0, isGregorio ? 0.535 : 0.40, isGregorio ? -0.07 : -0.05);
  const wBrim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(isGregorio ? 0.68 : 0.64, isGregorio ? 0.70 : 0.66, 0.04, 24)), purpleMat);
  const wCone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(isGregorio ? 0.41 : 0.36, isGregorio ? 0.74 : 0.72, 18)), purpleMat);
  wCone.position.set(0, 0.37, -0.04);
  wCone.rotation.x = -0.14;
  const wBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(isGregorio ? 0.40 : 0.35, 0.032, 8, 24)), yellowMat);
  wBand.rotation.x = Math.PI / 2;
  wBand.position.y = 0.04;
  const wStar = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.068, 0)), yellowMat);
  wStar.position.set(0, 0.70, -0.11);
  wizardGroup.add(wBrim, wCone, wBand, wStar);
  if (!isGregorio) {
    const wBow = buildBow(pinkMat, 0.95);
    wBow.position.set(0.32, 0.09, 0.19);
    wBow.rotation.y = 0.7;
    wizardGroup.add(wBow);
  }
  wizardGroup.visible = false;
  headCenter.add(wizardGroup);

  // Astronaut Glossy Bubble Helmet + Backpack Oxygen Tank
  const astroGroup = new THREE.Group();
  const bubbleMat = trackExtraMat(
    new THREE.MeshStandardMaterial({
      color: isGregorio ? 0xdff6ff : 0xffe6f4,
      transparent: true,
      opacity: 0.28,
      roughness: 0.06,
      metalness: 0.2,
      depthWrite: false,
    })
  );
  const bubble = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.66, 24, 18)), bubbleMat);
  bubble.position.set(0, 0.06, -0.02);
  const collar = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.42, 0.055, 8, 24)),
    isGregorio ? skyBlueMat : pinkMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, -0.34, 0.0);
  astroGroup.add(bubble, collar);
  astroGroup.visible = false;
  headCenter.add(astroGroup);

  const astroPack = new THREE.Group();
  const packBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.4, 0.18)), silverMat);
  packBody.position.set(0, 0.62, -0.32);
  const packLight = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.05, 8, 8)), isGregorio ? skyBlueMat : pinkMat);
  packLight.position.set(0.09, 0.72, -0.42);
  astroPack.add(packBody, packLight);
  astroPack.visible = false;
  bodyPivot.add(astroPack);

  // Translucent Fairy Wings (for Gisselle's Hada del Jardín!)
  const fairyWings = new THREE.Group();
  const wingMat = trackExtraMat(
    new THREE.MeshBasicMaterial({
      color: 0xbfffe8,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  for (const side of [-1, 1] as const) {
    const upper = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 12, 8)), wingMat);
    upper.scale.set(0.95, 1.35, 0.1);
    upper.position.set(side * 0.28, 0.72, -0.22);
    upper.rotation.z = side * -0.45;
    upper.rotation.y = side * 0.25;
    const lower = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 10, 8)), wingMat);
    lower.scale.set(0.8, 1.1, 0.1);
    lower.position.set(side * 0.22, 0.46, -0.22);
    lower.rotation.z = side * -0.25;
    fairyWings.add(upper, lower);
  }
  fairyWings.visible = false;
  bodyPivot.add(fairyWings);

  const accessoryGroups: Partial<Record<OutfitAccessory, THREE.Group>> = {
    cap: capGroup,
    explorer_hat: explorerGroup,
    sun_hat: sunHatGroup,
    chicken: chickenHeadGroup,
    crown: crownGroup,
    hero_mask: heroGroup,
    pirate_hat: pirateGroup,
    forest_hat: forestGroup,
    ninja_band: ninjaGroup,
    knight_helm: knightGroup,
    wizard_hat: wizardGroup,
    astro_helm: astroGroup,
  };

  // Cape
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.72, -0.18);
  capePivot.rotation.x = 0.22;
  capePivot.visible = false;
  const capeMat = mkStd(0x2ea8f0, 0.65, 0.05);
  capeMat.side = THREE.DoubleSide;
  const capeMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.56, 0.04)), capeMat);
  capeMesh.position.set(0, -0.28, -0.02);
  capeMesh.castShadow = true;
  capePivot.add(capeMesh);
  bodyPivot.add(capePivot);

  // Celestial Halo
  const haloMat = trackExtraMat(
    new THREE.MeshBasicMaterial({
      color: 0xffe97a,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  const haloMesh = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.32, 0.028, 8, 28)), haloMat);
  haloMesh.rotation.x = Math.PI / 2;
  haloMesh.position.set(0, isGregorio ? 0.97 : 0.85, isGregorio ? -0.06 : -0.02);
  haloMesh.visible = false;
  headCenter.add(haloMesh);

  // --- Active Power-Up Visual Auras ---
  const shieldAura = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.95, 18, 14)),
    trackExtraMat(
      new THREE.MeshBasicMaterial({
        color: 0x38d9ff,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      })
    )
  );
  shieldAura.position.set(0, 0.82, 0);
  shieldAura.visible = false;
  root.add(shieldAura);

  const magnetAura = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.76, 0.045, 8, 28)),
    trackExtraMat(
      new THREE.MeshBasicMaterial({
        color: 0xffd147,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    )
  );
  magnetAura.rotation.x = Math.PI / 2;
  magnetAura.position.set(0, 0.56, 0);
  magnetAura.visible = false;
  root.add(magnetAura);

  const tripleAura = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.62, 0.04, 8, 24)),
    trackExtraMat(
      new THREE.MeshBasicMaterial({
        color: 0xd966ff,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      })
    )
  );
  tripleAura.rotation.x = Math.PI / 2;
  tripleAura.position.set(0, 0.14, 0);
  tripleAura.visible = false;
  root.add(tripleAura);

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
    hairCrownGroup,
    hairBack,
    eyeGroups,
    shadowMesh,
    materials: mats,
    skinMaterial: skinMat,
    bodySkinMaterial: bodySkinMat,
    ninjaClothMaterial: ninjaClothMat,
    cuffMaterial: cuffMat,
    shirtMaterial: shirtMat,
    pantsMaterial: pantsMat,
    shoeMaterial: shoeMat,
    baseSkinColor: skinColor,
    baseCuffColor: cuffColor,
    baseShirtColor: shirtColor,
    basePantsColor: pantsColor,
    baseShoeColor: shoeColor,
    headMesh: head,
    waistButtonMesh: waistButton,
    shoeDetailMeshes,
    earsGroup,
    nonEyeFaceGroup,
    glassesGroup,
    necklaceGroup,
    bangsGroup,
    ninjaBodyGroup,
    ninjaLimbWraps,
    crownGroup,
    crownMat,
    crownGemMat,
    capePivot,
    capeMat,
    haloMesh,
    skirtMesh,
    skirtMat,
    fairyWings,
    chickenBodyGroup,
    chickenLeftWing,
    chickenRightWing,
    astroPack,
    accessoryGroups,
    shieldAura,
    magnetAura,
    tripleAura,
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

export function applyCharacterOutfit(rig: CharacterRig, outfitId: OutfitId): void {
  const meta = OUTFITS.find((o) => o.id === outfitId) ?? OUTFITS[0];
  const isFemale = rig.id === 'gisselle';

  // Hide all headgear groups first
  for (const grp of Object.values(rig.accessoryGroups)) {
    if (grp) grp.visible = false;
  }
  const activeHead = rig.accessoryGroups[meta.accessory];
  if (activeHead) activeHead.visible = true;

  if (meta.accessory === 'crown') {
    if (meta.crownColor !== undefined) {
      rig.crownMat.color.setHex(meta.crownColor);
      rig.crownMat.emissive.setHex(meta.crownColor);
      rig.crownMat.emissiveIntensity = 0.22;
    }
    if (meta.crownGemColor !== undefined) {
      rig.crownGemMat.color.setHex(meta.crownGemColor);
      rig.crownGemMat.emissive.setHex(meta.crownGemColor);
    }
  }

  const isChicken = meta.accessory === 'chicken';
  const isNinja = meta.accessory === 'ninja_band';
  const isAstro = meta.accessory === 'astro_helm';

  // Reset hair & facial visibility first (Gregorio keeps FULL lush afro under every open hat & knight helmet!)
  rig.hairCrownGroup.visible = true;
  rig.hairCrownGroup.scale.set(1, 1, 1);
  rig.hairCrownGroup.position.set(0, 0, 0);
  if (rig.hairBack) {
    rig.hairBack.visible = true;
    rig.hairBack.scale.set(1, 1, 1);
  }
  if (rig.bangsGroup) rig.bangsGroup.visible = true;
  rig.earsGroup.visible = true;
  rig.nonEyeFaceGroup.visible = true;
  if (rig.glassesGroup) rig.glassesGroup.visible = true;
  if (rig.necklaceGroup) rig.necklaceGroup.visible = true;
  rig.waistButtonMesh.visible = true;
  for (const d of rig.shoeDetailMeshes) d.visible = true;
  rig.headMesh.material = rig.skinMaterial;
  rig.bodySkinMaterial.color.setHex(rig.baseSkinColor);
  rig.bodySkinMaterial.roughness = 0.68;
  rig.cuffMaterial.color.setHex(rig.baseCuffColor);

  rig.ninjaBodyGroup.visible = isNinja;
  for (const w of rig.ninjaLimbWraps) w.visible = isNinja;

  if (isNinja) {
    // Full-body black ninja suit: uncovered skin strip frames eyes (+ Gregorio's glasses stay visible!)
    rig.hairCrownGroup.visible = false;
    if (rig.hairBack) rig.hairBack.visible = false;
    if (rig.bangsGroup) rig.bangsGroup.visible = false;
    rig.earsGroup.visible = false;
    rig.nonEyeFaceGroup.visible = false;
    if (rig.glassesGroup) rig.glassesGroup.visible = true;
    if (rig.necklaceGroup) rig.necklaceGroup.visible = false;
    rig.waistButtonMesh.visible = false;
    for (const d of rig.shoeDetailMeshes) d.visible = false;

    rig.headMesh.material = rig.ninjaClothMaterial;
    rig.bodySkinMaterial.color.setHex(0x0e1014);
    rig.bodySkinMaterial.roughness = 0.86;
    rig.cuffMaterial.color.setHex(0x0e1014);
  } else if (isChicken) {
    // Full-coverage plush chicken hood: hide hair so zero dark strands poke through white plumage
    rig.hairCrownGroup.visible = false;
    if (rig.hairBack) rig.hairBack.visible = false;
    if (rig.bangsGroup) rig.bangsGroup.visible = false;
  } else if (isFemale && isAstro && rig.hairBack) {
    // Gently gather Gisselle's flowing locks inside the clear glass astronaut bubble
    rig.hairBack.scale.set(0.68, 0.65, 0.62);
  }

  rig.chickenBodyGroup.visible = isChicken;
  rig.astroPack.visible = isAstro;
  rig.fairyWings.visible = isFemale && Boolean(meta.hasFairyWings);
  rig.capePivot.visible = Boolean(meta.hasCape) && !isNinja;
  if (meta.hasCape && meta.capeColor !== undefined) {
    rig.capeMat.color.setHex(meta.capeColor);
  }
  rig.haloMesh.visible = Boolean(meta.hasHalo);

  // Feminine flared skirt/dress for Gisselle (full pants suit for ninja & chicken)
  const showSkirt = isFemale && Boolean(meta.hasSkirtForFemale) && !isChicken && !isNinja;
  rig.skirtMesh.visible = showSkirt;
  if (showSkirt && meta.femaleDressColor !== undefined) {
    rig.skirtMat.color.setHex(meta.femaleDressColor);
  }

  // Color shirt, pants & shoes per theme + gender
  if (isNinja) {
    rig.shirtMaterial.color.setHex(0x0e1014);
    rig.pantsMaterial.color.setHex(0x0b0c10);
    rig.shoeMaterial.color.setHex(0x0b0c10);
  } else {
    if (isFemale && meta.femaleDressColor !== undefined) {
      rig.shirtMaterial.color.setHex(meta.femaleDressColor);
    } else if (meta.shirtColor !== undefined) {
      rig.shirtMaterial.color.setHex(meta.shirtColor);
    } else {
      rig.shirtMaterial.color.setHex(rig.baseShirtColor);
    }

    if (meta.pantsColor !== undefined) {
      rig.pantsMaterial.color.setHex(meta.pantsColor);
    } else {
      rig.pantsMaterial.color.setHex(rig.basePantsColor);
    }

    if (meta.shoeColor !== undefined) {
      rig.shoeMaterial.color.setHex(meta.shoeColor);
    } else {
      rig.shoeMaterial.color.setHex(rig.baseShoeColor);
    }
  }
}

export function updateCharacterAuras(
  rig: CharacterRig,
  worldTime: number,
  speedRatio: number,
  shield: boolean,
  magnet: boolean,
  tripleJump: boolean
): void {
  if (rig.capePivot.visible) {
    rig.capePivot.rotation.x = 0.16 + speedRatio * 0.55 + Math.sin(worldTime * 6.5) * 0.08;
  }
  if (rig.chickenBodyGroup.visible) {
    const flap = Math.sin(worldTime * (6.5 + speedRatio * 9)) * (0.28 + speedRatio * 0.35);
    rig.chickenLeftWing.rotation.z = -0.18 - flap;
    rig.chickenRightWing.rotation.z = 0.18 + flap;
  }
  if (rig.fairyWings.visible) {
    const s = 0.94 + Math.sin(worldTime * 11) * 0.1;
    rig.fairyWings.scale.set(s, 1, 1);
  }
  if (rig.haloMesh.visible) {
    rig.haloMesh.position.y = (rig.id === 'gregorio' ? 0.97 : 0.85) + Math.sin(worldTime * 3.4) * 0.035;
    rig.haloMesh.rotation.z += 0.015;
  }
  rig.shieldAura.visible = shield;
  if (shield) {
    const s = 1 + Math.sin(worldTime * 5.2) * 0.045;
    rig.shieldAura.scale.setScalar(s);
    rig.shieldAura.rotation.y += 0.018;
  }
  rig.magnetAura.visible = magnet;
  if (magnet) {
    const s = 0.94 + Math.sin(worldTime * 6.8) * 0.09;
    rig.magnetAura.scale.setScalar(s);
    rig.magnetAura.rotation.z -= 0.04;
  }
  rig.tripleAura.visible = tripleJump;
  if (tripleJump) {
    const s = 0.92 + Math.sin(worldTime * 7.6) * 0.08;
    rig.tripleAura.scale.setScalar(s);
    rig.tripleAura.position.y = 0.14 + Math.sin(worldTime * 5.2) * 0.06;
  }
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
