import * as THREE from 'three';

export interface ProceduralTextureSet {
  grassTop: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  soilSide: THREE.CanvasTexture;
  stoneTop: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  woodPlank: THREE.CanvasTexture;
  cloudTile: THREE.CanvasTexture;
  coinFace: THREE.CanvasTexture;
  goalChecker: THREE.CanvasTexture;
  warningStripe: THREE.CanvasTexture;
  shadowBlob: THREE.CanvasTexture;
  crateWood: THREE.CanvasTexture;
  mushroomCap: THREE.CanvasTexture;
  // Custom Environment Themes
  lavaTop: THREE.CanvasTexture;
  lavaEmissive: THREE.CanvasTexture;
  lavaSide: THREE.CanvasTexture;
  snowTop: THREE.CanvasTexture;
  snowSide: THREE.CanvasTexture;
  halloweenTop: THREE.CanvasTexture;
  halloweenSide: THREE.CanvasTexture;
  marbleTop: THREE.CanvasTexture;
  marbleBump: THREE.CanvasTexture;
  marbleSide: THREE.CanvasTexture;
  sandTop: THREE.CanvasTexture;
  sandBump: THREE.CanvasTexture;
  sandSide: THREE.CanvasTexture;
  // Hero Outfit Textures
  nemesStripes: THREE.CanvasTexture;
  candyStripes: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAniso: number,
  repeatX = 1,
  repeatY = 1,
  wrap = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = maxAniso;
  if (wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAniso: number): ProceduralTextureSet {
  const list: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    list.push(t);
    return t;
  };

  // 1. Vibrant meadow grass top + bump
  const [grassC, gCtx] = makeCanvas(256, 256);
  const [grassBC, gbCtx] = makeCanvas(256, 256);
  gCtx.fillStyle = '#5eb84f';
  gCtx.fillRect(0, 0, 256, 256);
  gbCtx.fillStyle = '#808080';
  gbCtx.fillRect(0, 0, 256, 256);
  const randG = seededRandom(101);
  // Subtle sunlit patches
  for (let i = 0; i < 42; i++) {
    const x = randG() * 256;
    const y = randG() * 256;
    const r = 14 + randG() * 34;
    gCtx.fillStyle = randG() > 0.48 ? 'rgba(128, 212, 92, 0.28)' : 'rgba(66, 152, 68, 0.26)';
    gCtx.beginPath();
    gCtx.arc(x, y, r, 0, Math.PI * 2);
    gCtx.fill();
  }
  // Tiny crisp grass blades
  for (let i = 0; i < 900; i++) {
    const x = randG() * 256;
    const y = randG() * 256;
    const h = 4 + randG() * 7;
    const lean = (randG() - 0.5) * 4;
    gCtx.strokeStyle = randG() > 0.5 ? '#75cf5b' : '#4a9f44';
    gCtx.lineWidth = 1.6;
    gCtx.beginPath();
    gCtx.moveTo(x, y);
    gCtx.lineTo(x + lean, y - h);
    gCtx.stroke();

    gbCtx.strokeStyle = randG() > 0.5 ? '#b4b4b4' : '#565656';
    gbCtx.lineWidth = 1.8;
    gbCtx.beginPath();
    gbCtx.moveTo(x, y);
    gbCtx.lineTo(x + lean, y - h);
    gbCtx.stroke();
  }
  // Scattered tiny white clover dots
  for (let i = 0; i < 18; i++) {
    const x = randG() * 256;
    const y = randG() * 256;
    gCtx.fillStyle = randG() > 0.3 ? 'rgba(255, 250, 224, 0.72)' : 'rgba(255, 226, 120, 0.75)';
    gCtx.beginPath();
    gCtx.arc(x, y, 2.2, 0, Math.PI * 2);
    gCtx.fill();
  }
  const grassTop = track(finalizeTexture(grassC, true, maxAniso, 2, 2));
  const grassBump = track(finalizeTexture(grassBC, false, maxAniso, 2, 2));

  // 2. Warm terracotta earth cliff side
  const [soilC, sCtx] = makeCanvas(256, 256);
  const gradS = sCtx.createLinearGradient(0, 0, 0, 256);
  gradS.addColorStop(0, '#c2834c');
  gradS.addColorStop(0.55, '#a86939');
  gradS.addColorStop(1, '#844e2b');
  sCtx.fillStyle = gradS;
  sCtx.fillRect(0, 0, 256, 256);
  const randS = seededRandom(202);
  // Subtle horizontal strata & pebbles
  for (let y = 16; y < 256; y += 26) {
    sCtx.fillStyle = randS() > 0.5 ? 'rgba(255, 210, 165, 0.14)' : 'rgba(65, 34, 16, 0.18)';
    sCtx.fillRect(0, y, 256, 8 + randS() * 10);
  }
  for (let i = 0; i < 70; i++) {
    const x = randS() * 256;
    const y = 12 + randS() * 232;
    const rx = 5 + randS() * 12;
    const ry = 4 + randS() * 7;
    sCtx.fillStyle = randS() > 0.45 ? '#b97b49' : '#7b4c2e';
    sCtx.beginPath();
    sCtx.ellipse(x, y, rx, ry, randS() * Math.PI, 0, Math.PI * 2);
    sCtx.fill();
  }
  const soilSide = track(finalizeTexture(soilC, true, maxAniso, 2, 1));

  // 3. Carved warm sunlit sandstone blocks
  const [stoneC, stCtx] = makeCanvas(256, 256);
  const [stoneBC, stbCtx] = makeCanvas(256, 256);
  stCtx.fillStyle = '#ddd3c0';
  stCtx.fillRect(0, 0, 256, 256);
  stbCtx.fillStyle = '#b0b0b0';
  stbCtx.fillRect(0, 0, 256, 256);
  const randSt = seededRandom(303);
  const rows = 4;
  const cols = 4;
  const cellW = 256 / cols;
  const cellH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : cellW * 0.5;
    for (let c = -1; c <= cols; c++) {
      const bx = c * cellW + offset;
      const by = r * cellH;
      const shade = 212 + Math.floor((randSt() - 0.5) * 26);
      stCtx.fillStyle = `rgb(${shade}, ${shade - 10}, ${shade - 26})`;
      stCtx.fillRect(bx + 3, by + 3, cellW - 6, cellH - 6);
      stCtx.strokeStyle = 'rgba(255,252,240,0.45)';
      stCtx.lineWidth = 2;
      stCtx.strokeRect(bx + 4, by + 4, cellW - 8, cellH - 8);

      stbCtx.fillStyle = '#e0e0e0';
      stbCtx.fillRect(bx + 4, by + 4, cellW - 8, cellH - 8);
      stbCtx.strokeStyle = '#404040';
      stbCtx.lineWidth = 4;
      stbCtx.strokeRect(bx + 1, by + 1, cellW - 2, cellH - 2);
    }
  }
  for (let i = 0; i < 420; i++) {
    const x = randSt() * 256;
    const y = randSt() * 256;
    stCtx.fillStyle = randSt() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(90,78,60,0.16)';
    stCtx.fillRect(x, y, 2, 2);
  }
  const stoneTop = track(finalizeTexture(stoneC, true, maxAniso, 1.5, 1.5));
  const stoneBump = track(finalizeTexture(stoneBC, false, maxAniso, 1.5, 1.5));

  // 4. Warm wood planks
  const [woodC, wCtx] = makeCanvas(256, 256);
  wCtx.fillStyle = '#b97e48';
  wCtx.fillRect(0, 0, 256, 256);
  const randW = seededRandom(404);
  const plankH = 64;
  for (let p = 0; p < 4; p++) {
    const py = p * plankH;
    const tone = 175 + Math.floor((randW() - 0.5) * 28);
    wCtx.fillStyle = `rgb(${tone}, ${Math.floor(tone * 0.67)}, ${Math.floor(tone * 0.37)})`;
    wCtx.fillRect(0, py + 2, 256, plankH - 4);
    for (let g = 0; g < 18; g++) {
      wCtx.strokeStyle = randW() > 0.5 ? 'rgba(92, 52, 22, 0.22)' : 'rgba(245, 205, 155, 0.16)';
      wCtx.lineWidth = 1 + randW() * 1.5;
      wCtx.beginPath();
      const gy = py + 5 + randW() * (plankH - 10);
      wCtx.moveTo(0, gy);
      wCtx.bezierCurveTo(85, gy + (randW() - 0.5) * 8, 170, gy + (randW() - 0.5) * 8, 256, gy);
      wCtx.stroke();
    }
    // Iron nail rivets
    wCtx.fillStyle = '#4e423a';
    wCtx.beginPath();
    wCtx.arc(16, py + 16, 3.5, 0, Math.PI * 2);
    wCtx.arc(16, py + plankH - 16, 3.5, 0, Math.PI * 2);
    wCtx.arc(240, py + 16, 3.5, 0, Math.PI * 2);
    wCtx.arc(240, py + plankH - 16, 3.5, 0, Math.PI * 2);
    wCtx.fill();
  }
  const woodPlank = track(finalizeTexture(woodC, true, maxAniso, 1, 1));

  // 5. Fragile cloud-stone tile (cracked blue-white porcelain)
  const [cloudC, clCtx] = makeCanvas(256, 256);
  clCtx.fillStyle = '#f2f7fd';
  clCtx.fillRect(0, 0, 256, 256);
  clCtx.strokeStyle = '#a3c0df';
  clCtx.lineWidth = 12;
  clCtx.strokeRect(6, 6, 244, 244);
  // Subtle cracks signaling fragility
  clCtx.strokeStyle = '#5e84ac';
  clCtx.lineWidth = 5;
  clCtx.lineJoin = 'round';
  clCtx.beginPath();
  clCtx.moveTo(128, 30);
  clCtx.lineTo(116, 86);
  clCtx.lineTo(148, 128);
  clCtx.lineTo(122, 184);
  clCtx.lineTo(136, 224);
  clCtx.moveTo(116, 86);
  clCtx.lineTo(58, 118);
  clCtx.moveTo(148, 128);
  clCtx.lineTo(206, 154);
  clCtx.stroke();
  const cloudTile = track(finalizeTexture(cloudC, true, maxAniso, 1, 1, false));

  // 6. Embossed Gold Coin face
  const [coinC, coCtx] = makeCanvas(256, 256);
  const gradCo = coCtx.createRadialGradient(110, 96, 18, 128, 128, 124);
  gradCo.addColorStop(0, '#fff29c');
  gradCo.addColorStop(0.65, '#f5c02e');
  gradCo.addColorStop(1, '#c98712');
  coCtx.fillStyle = gradCo;
  coCtx.beginPath();
  coCtx.arc(128, 128, 124, 0, Math.PI * 2);
  coCtx.fill();
  coCtx.strokeStyle = '#9e6208';
  coCtx.lineWidth = 10;
  coCtx.beginPath();
  coCtx.arc(128, 128, 102, 0, Math.PI * 2);
  coCtx.stroke();
  // Cute star emblem in center
  coCtx.fillStyle = '#fff3b0';
  coCtx.strokeStyle = '#b47409';
  coCtx.lineWidth = 5;
  coCtx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? 58 : 26;
    const px = 128 + Math.cos(angle) * rad;
    const py = 128 + Math.sin(angle) * rad;
    if (i === 0) coCtx.moveTo(px, py);
    else coCtx.lineTo(px, py);
  }
  coCtx.closePath();
  coCtx.fill();
  coCtx.stroke();
  const coinFace = track(finalizeTexture(coinC, true, maxAniso, 1, 1, false));

  // 7. Goal checker banner
  const [chkC, chkCtx] = makeCanvas(256, 256);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      chkCtx.fillStyle = (x + y) % 2 === 0 ? '#fff9ea' : '#e04f47';
      chkCtx.fillRect(x * 32, y * 32, 32, 32);
    }
  }
  const goalChecker = track(finalizeTexture(chkC, true, maxAniso, 2, 1));

  // 8. Hazard warning stripes (barrel track / bumper)
  const [warnC, wnCtx] = makeCanvas(256, 256);
  wnCtx.fillStyle = '#fff1d2';
  wnCtx.fillRect(0, 0, 256, 256);
  wnCtx.fillStyle = '#df453d';
  for (let i = -256; i < 512; i += 64) {
    wnCtx.beginPath();
    wnCtx.moveTo(i, 0);
    wnCtx.lineTo(i + 32, 0);
    wnCtx.lineTo(i - 224, 256);
    wnCtx.lineTo(i - 256, 256);
    wnCtx.closePath();
    wnCtx.fill();
  }
  const warningStripe = track(finalizeTexture(warnC, true, maxAniso, 1, 1));

  // 9. Soft radial contact shadow blob
  const [shC, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(20, 32, 42, 0.72)');
  shGrad.addColorStop(0.55, 'rgba(20, 32, 42, 0.32)');
  shGrad.addColorStop(1, 'rgba(20, 32, 42, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const shadowBlob = track(finalizeTexture(shC, true, maxAniso, 1, 1, false));

  // 10. Wooden crate texture
  const [crC, crCtx] = makeCanvas(256, 256);
  crCtx.fillStyle = '#c88d4b';
  crCtx.fillRect(0, 0, 256, 256);
  crCtx.strokeStyle = '#8b5826';
  crCtx.lineWidth = 22;
  crCtx.strokeRect(11, 11, 234, 234);
  crCtx.beginPath();
  crCtx.moveTo(22, 22);
  crCtx.lineTo(234, 234);
  crCtx.moveTo(234, 22);
  crCtx.lineTo(22, 234);
  crCtx.strokeStyle = '#9c632d';
  crCtx.lineWidth = 18;
  crCtx.stroke();
  crCtx.strokeStyle = '#6c421c';
  crCtx.lineWidth = 4;
  crCtx.strokeRect(24, 24, 208, 208);
  const crateWood = track(finalizeTexture(crC, true, maxAniso, 1, 1, false));

  // 11. Spring mushroom spotted cap
  const [muC, muCtx] = makeCanvas(256, 256);
  muCtx.fillStyle = '#e54d42';
  muCtx.fillRect(0, 0, 256, 256);
  const spots = [
    [52, 68, 28],
    [182, 54, 24],
    [126, 134, 34],
    [42, 188, 22],
    [212, 180, 26],
    [118, 26, 19],
    [14, 120, 18],
    [244, 112, 18],
  ];
  muCtx.fillStyle = '#fff5e4';
  for (const [sx, sy, sr] of spots) {
    muCtx.beginPath();
    muCtx.arc(sx, sy, sr, 0, Math.PI * 2);
    muCtx.fill();
  }
  const mushroomCap = track(finalizeTexture(muC, true, maxAniso, 1, 1));

  // --- CUSTOM ENVIRONMENT THEME TEXTURES ---

  // 12. LAVA: Charred obsidian crust + glowing molten magma fissures
  const [lavaC, lCtx] = makeCanvas(256, 256);
  const [lavaEC, leCtx] = makeCanvas(256, 256);
  lCtx.fillStyle = '#241819';
  lCtx.fillRect(0, 0, 256, 256);
  leCtx.fillStyle = '#000000';
  leCtx.fillRect(0, 0, 256, 256);
  const randL = seededRandom(505);
  for (let i = 0; i < 40; i++) {
    lCtx.fillStyle = randL() > 0.5 ? '#352223' : '#1b1112';
    lCtx.beginPath();
    lCtx.arc(randL() * 256, randL() * 256, 12 + randL() * 28, 0, Math.PI * 2);
    lCtx.fill();
  }
  for (let i = 0; i < 14; i++) {
    let px = randL() * 256;
    let py = randL() * 256;
    lCtx.beginPath();
    leCtx.beginPath();
    lCtx.moveTo(px, py);
    leCtx.moveTo(px, py);
    for (let s = 0; s < 5; s++) {
      px += (randL() - 0.5) * 86;
      py += (randL() - 0.5) * 86;
      lCtx.lineTo(px, py);
      leCtx.lineTo(px, py);
    }
    lCtx.strokeStyle = '#dc2626';
    lCtx.lineWidth = 7;
    lCtx.stroke();
    lCtx.strokeStyle = '#fb923c';
    lCtx.lineWidth = 3.2;
    lCtx.stroke();
    leCtx.strokeStyle = '#ff5a1f';
    leCtx.lineWidth = 6.5;
    leCtx.stroke();
    leCtx.strokeStyle = '#fde047';
    leCtx.lineWidth = 2.4;
    leCtx.stroke();
  }
  const lavaTop = track(finalizeTexture(lavaC, true, maxAniso, 2, 2));
  const lavaEmissive = track(finalizeTexture(lavaEC, true, maxAniso, 2, 2));

  const [lavaSC, lsCtx] = makeCanvas(256, 256);
  const gradLS = lsCtx.createLinearGradient(0, 0, 0, 256);
  gradLS.addColorStop(0, '#3a2324');
  gradLS.addColorStop(0.55, '#261617');
  gradLS.addColorStop(1, '#140a0b');
  lsCtx.fillStyle = gradLS;
  lsCtx.fillRect(0, 0, 256, 256);
  for (let y = 24; y < 256; y += 36) {
    lsCtx.strokeStyle = y > 130 ? '#ea580c' : '#7c2d12';
    lsCtx.lineWidth = y > 180 ? 5 : 2.5;
    lsCtx.beginPath();
    lsCtx.moveTo(0, y);
    lsCtx.lineTo(85, y + 6);
    lsCtx.lineTo(170, y - 4);
    lsCtx.lineTo(256, y + 2);
    lsCtx.stroke();
  }
  const lavaSide = track(finalizeTexture(lavaSC, true, maxAniso, 2, 1));

  // 13. CHRISTMAS: Crisp fresh snowdrifts + frosted glacier stone side
  const [snowC, snCtx] = makeCanvas(256, 256);
  snCtx.fillStyle = '#f1f7fd';
  snCtx.fillRect(0, 0, 256, 256);
  const randSn = seededRandom(606);
  for (let i = 0; i < 42; i++) {
    snCtx.fillStyle = randSn() > 0.45 ? 'rgba(255,255,255,0.85)' : 'rgba(186,216,245,0.36)';
    snCtx.beginPath();
    snCtx.ellipse(randSn() * 256, randSn() * 256, 20 + randSn() * 34, 10 + randSn() * 18, 0, 0, Math.PI * 2);
    snCtx.fill();
  }
  for (let i = 0; i < 120; i++) {
    snCtx.fillStyle = '#ffffff';
    snCtx.fillRect(randSn() * 256, randSn() * 256, 2.5, 2.5);
  }
  const snowTop = track(finalizeTexture(snowC, true, maxAniso, 2, 2));

  const [snowSC, snsCtx] = makeCanvas(256, 256);
  const gradSn = snsCtx.createLinearGradient(0, 0, 0, 256);
  gradSn.addColorStop(0, '#cfe5fa');
  gradSn.addColorStop(0.28, '#7ea8cf');
  gradSn.addColorStop(1, '#476f95');
  snsCtx.fillStyle = gradSn;
  snsCtx.fillRect(0, 0, 256, 256);
  // Subtle candy-cane festive snow cornice along the very top
  snsCtx.fillStyle = '#f8fafc';
  for (let x = 0; x < 256; x += 28) {
    snsCtx.beginPath();
    snsCtx.arc(x + 14, 8, 18, 0, Math.PI);
    snsCtx.fill();
  }
  for (let i = 0; i < 36; i++) {
    snsCtx.fillStyle = 'rgba(255,255,255,0.16)';
    snsCtx.fillRect(randSn() * 256, 30 + randSn() * 210, 12 + randSn() * 30, 8);
  }
  const snowSide = track(finalizeTexture(snowSC, true, maxAniso, 2, 1));

  // 14. HALLOWEEN: Haunted plum-moss & autumn orange turf + gothic slate cliffs
  const [halC, hCtx] = makeCanvas(256, 256);
  hCtx.fillStyle = '#4c2666';
  hCtx.fillRect(0, 0, 256, 256);
  const randH = seededRandom(707);
  for (let i = 0; i < 44; i++) {
    hCtx.fillStyle = randH() > 0.55 ? 'rgba(234, 88, 12, 0.28)' : 'rgba(32, 14, 48, 0.36)';
    hCtx.beginPath();
    hCtx.arc(randH() * 256, randH() * 256, 14 + randH() * 28, 0, Math.PI * 2);
    hCtx.fill();
  }
  for (let i = 0; i < 650; i++) {
    const x = randH() * 256;
    const y = randH() * 256;
    hCtx.strokeStyle = randH() > 0.72 ? '#f97316' : '#7e22ce';
    hCtx.lineWidth = 1.6;
    hCtx.beginPath();
    hCtx.moveTo(x, y);
    hCtx.lineTo(x + (randH() - 0.5) * 4, y - 5 - randH() * 5);
    hCtx.stroke();
  }
  const halloweenTop = track(finalizeTexture(halC, true, maxAniso, 2, 2));

  const [halSC, hsCtx] = makeCanvas(256, 256);
  hsCtx.fillStyle = '#2d1c3d';
  hsCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 5; r++) {
    const off = (r % 2) * 32;
    for (let c = -1; c <= 4; c++) {
      const shade = 48 + Math.floor((randH() - 0.5) * 20);
      hsCtx.fillStyle = `rgb(${shade + 12}, ${shade - 4}, ${shade + 24})`;
      hsCtx.fillRect(c * 64 + off + 3, r * 51 + 3, 58, 45);
    }
  }
  hsCtx.fillStyle = 'rgba(249, 115, 22, 0.25)';
  hsCtx.fillRect(0, 0, 256, 14);
  const halloweenSide = track(finalizeTexture(halSC, true, maxAniso, 2, 1));

  // 15. ROMAN MARBLE: Luxurious Carrara veined white-cream marble + classical gold cornice
  const [marC, mCtx] = makeCanvas(256, 256);
  const [marBC, mbCtx] = makeCanvas(256, 256);
  mCtx.fillStyle = '#f5f0e6';
  mCtx.fillRect(0, 0, 256, 256);
  mbCtx.fillStyle = '#c8c8c8';
  mbCtx.fillRect(0, 0, 256, 256);
  const randM = seededRandom(808);
  for (let i = 0; i < 18; i++) {
    let px = randM() * 256;
    let py = randM() * 256;
    mCtx.strokeStyle = randM() > 0.3 ? 'rgba(176, 165, 148, 0.32)' : 'rgba(217, 155, 46, 0.22)';
    mCtx.lineWidth = 1.2 + randM() * 2.2;
    mCtx.beginPath();
    mCtx.moveTo(px, py);
    for (let s = 0; s < 5; s++) {
      px += 30 + randM() * 35;
      py += (randM() - 0.5) * 38;
      mCtx.lineTo(px, py);
    }
    mCtx.stroke();
  }
  // Crisp marble slab grid + subtle gold bevels
  mCtx.strokeStyle = '#d4b475';
  mCtx.lineWidth = 4;
  mbCtx.strokeStyle = '#686868';
  mbCtx.lineWidth = 5;
  for (let i = 0; i <= 2; i++) {
    const p = i * 128;
    mCtx.strokeRect(p, 0, 128, 128);
    mCtx.strokeRect(p, 128, 128, 128);
    mbCtx.strokeRect(p, 0, 128, 128);
    mbCtx.strokeRect(p, 128, 128, 128);
  }
  const marbleTop = track(finalizeTexture(marC, true, maxAniso, 2, 2));
  const marbleBump = track(finalizeTexture(marBC, false, maxAniso, 2, 2));

  const [marSC, msCtx] = makeCanvas(256, 256);
  msCtx.fillStyle = '#e7dfd1';
  msCtx.fillRect(0, 0, 256, 256);
  // Classical travertine band & gold meander trim
  msCtx.fillStyle = '#d99b2e';
  msCtx.fillRect(0, 14, 256, 16);
  msCtx.fillStyle = '#b91c1c';
  msCtx.fillRect(0, 34, 256, 10);
  // Fluted marble pilasters
  for (let x = 0; x < 256; x += 32) {
    msCtx.fillStyle = x % 64 === 0 ? 'rgba(255,255,255,0.42)' : 'rgba(150,136,115,0.2)';
    msCtx.fillRect(x, 48, 18, 208);
  }
  const marbleSide = track(finalizeTexture(marSC, true, maxAniso, 2, 1));

  // 16. EGYPT PYRAMID: Golden desert sandstone blocks + lapis-blue & gold geometric band
  const [saC, saCtx] = makeCanvas(256, 256);
  const [saBC, sabCtx] = makeCanvas(256, 256);
  saCtx.fillStyle = '#ecc878';
  saCtx.fillRect(0, 0, 256, 256);
  sabCtx.fillStyle = '#b8b8b8';
  sabCtx.fillRect(0, 0, 256, 256);
  const randE = seededRandom(909);
  for (let y = 0; y < 256; y += 16) {
    saCtx.strokeStyle = y % 32 === 0 ? 'rgba(180, 120, 32, 0.28)' : 'rgba(255, 244, 198, 0.42)';
    saCtx.lineWidth = 4;
    saCtx.beginPath();
    saCtx.moveTo(0, y);
    saCtx.bezierCurveTo(85, y + 8, 170, y - 8, 256, y);
    saCtx.stroke();
    sabCtx.strokeStyle = y % 32 === 0 ? '#787878' : '#e0e0e0';
    sabCtx.lineWidth = 4;
    sabCtx.beginPath();
    sabCtx.moveTo(0, y);
    sabCtx.bezierCurveTo(85, y + 8, 170, y - 8, 256, y);
    sabCtx.stroke();
  }
  for (let i = 0; i < 320; i++) {
    saCtx.fillStyle = randE() > 0.5 ? 'rgba(255,250,220,0.35)' : 'rgba(160,105,30,0.2)';
    saCtx.fillRect(randE() * 256, randE() * 256, 2.5, 2.5);
  }
  const sandTop = track(finalizeTexture(saC, true, maxAniso, 2, 2));
  const sandBump = track(finalizeTexture(saBC, false, maxAniso, 2, 2));

  const [saSC, sasCtx] = makeCanvas(256, 256);
  sasCtx.fillStyle = '#d4a34f';
  sasCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) {
    const off = (r % 2) * 32;
    for (let c = -1; c <= 4; c++) {
      const sh = 205 + Math.floor((randE() - 0.5) * 28);
      sasCtx.fillStyle = `rgb(${sh}, ${Math.floor(sh * 0.77)}, ${Math.floor(sh * 0.42)})`;
      sasCtx.fillRect(c * 64 + off + 3, r * 64 + 3, 58, 58);
    }
  }
  // Royal lapis-blue & gold Egyptian temple frieze band
  sasCtx.fillStyle = '#1d4ed8';
  sasCtx.fillRect(0, 14, 256, 20);
  sasCtx.fillStyle = '#facc15';
  sasCtx.fillRect(0, 12, 256, 4);
  sasCtx.fillRect(0, 32, 256, 4);
  for (let x = 8; x < 256; x += 28) {
    sasCtx.fillStyle = '#06b6d4';
    sasCtx.fillRect(x, 18, 12, 12);
  }
  const sandSide = track(finalizeTexture(saSC, true, maxAniso, 2, 1));

  // --- HERO OUTFIT TEXTURES ---
  // 17. Egyptian Nemes royal gold & lapis-blue stripes
  const [nemC, nCtx] = makeCanvas(128, 128);
  for (let i = 0; i < 8; i++) {
    nCtx.fillStyle = i % 2 === 0 ? '#f6c544' : '#1d4ed8';
    nCtx.fillRect(0, i * 16, 128, 16);
  }
  nCtx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let i = 0; i < 8; i += 2) {
    nCtx.fillRect(0, i * 16 + 2, 128, 4);
  }
  const nemesStripes = track(finalizeTexture(nemC, true, maxAniso, 1, 1));

  // 18. Christmas peppermint candy-cane spiral stripes
  const [canC, cCtx] = makeCanvas(128, 128);
  cCtx.fillStyle = '#f8fafc';
  cCtx.fillRect(0, 0, 128, 128);
  cCtx.fillStyle = '#dc2626';
  for (let i = -128; i < 256; i += 32) {
    cCtx.beginPath();
    cCtx.moveTo(i, 0);
    cCtx.lineTo(i + 16, 0);
    cCtx.lineTo(i - 112, 128);
    cCtx.lineTo(i - 128, 128);
    cCtx.closePath();
    cCtx.fill();
  }
  const candyStripes = track(finalizeTexture(canC, true, maxAniso, 1, 2));

  return {
    grassTop,
    grassBump,
    soilSide,
    stoneTop,
    stoneBump,
    woodPlank,
    cloudTile,
    coinFace,
    goalChecker,
    warningStripe,
    shadowBlob,
    crateWood,
    mushroomCap,
    lavaTop,
    lavaEmissive,
    lavaSide,
    snowTop,
    snowSide,
    halloweenTop,
    halloweenSide,
    marbleTop,
    marbleBump,
    marbleSide,
    sandTop,
    sandBump,
    sandSide,
    nemesStripes,
    candyStripes,
    dispose: () => {
      for (const tex of list) {
        tex.dispose();
      }
    },
  };
}
