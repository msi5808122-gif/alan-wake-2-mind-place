import * as THREE from 'three';
import type { BoardPin } from '../types/mindplace';

function configureColorTexture(tex: THREE.CanvasTexture, anisotropy: number, repeat = false) {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

// Fast reusable pre-baked tile patterns (eliminates thousands of per-pixel fillRect calls on init)
const noisePatternCanvases = new Map<string, HTMLCanvasElement>();

function getNoiseTileCanvas(
  key: string,
  size: number,
  drawTile: (ctx: CanvasRenderingContext2D, size: number) => void
): HTMLCanvasElement {
  const cached = noisePatternCanvases.get(key);
  if (cached) return cached;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d')!;
  drawTile(tctx, size);
  noisePatternCanvases.set(key, tile);
  return tile;
}

function deterministicRand(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 10000) / 10000;
  };
}

// Memoized procedural texture caches so edits never rebuild unchanged cards or book spines
const bookSpineCache = new Map<string, THREE.CanvasTexture>();
const evidenceCardCache = new Map<string, THREE.CanvasTexture>();
const plaqueTextureCache = new Map<string, THREE.CanvasTexture>();

export function clearTextureCache() {
  for (const tex of bookSpineCache.values()) tex.dispose();
  bookSpineCache.clear();
  for (const tex of evidenceCardCache.values()) tex.dispose();
  evidenceCardCache.clear();
  for (const tex of plaqueTextureCache.values()) tex.dispose();
  plaqueTextureCache.clear();
}

export function createVerticalCedarTexture(anisotropy: number, dark = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = dark ? '#20130c' : '#3a2214';
  ctx.fillRect(0, 0, 512, 512);

  const plankCount = 8;
  const plankW = 512 / plankCount;

  const grainTile = getNoiseTileCanvas(`wood_grain_v_${dark ? 'd' : 'l'}`, 64, (gctx, sz) => {
    const rnd = deterministicRand(dark ? 17 : 41);
    for (let i = 0; i < 36; i++) {
      gctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.14)' : 'rgba(130,82,45,0.08)';
      gctx.fillRect(rnd() * (sz - 2), 0, 1 + rnd() * 1.8, sz);
    }
  });
  const grainPat = ctx.createPattern(grainTile, 'repeat');

  for (let p = 0; p < plankCount; p++) {
    const shade = ((p % 3) - 1) * (dark ? 4 : 7);
    const r = (dark ? 32 : 58) + shade;
    const g = (dark ? 19 : 34) + Math.round(shade * 0.6);
    const b = (dark ? 12 : 20) + Math.round(shade * 0.4);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(p * plankW, 0, plankW, 512);

    ctx.fillStyle = 'rgba(10,5,2,0.68)';
    ctx.fillRect(p * plankW, 0, 3, 512);
    ctx.fillStyle = 'rgba(160,108,64,0.12)';
    ctx.fillRect(p * plankW + 3, 0, 1, 512);
  }

  if (grainPat) {
    ctx.fillStyle = grainPat;
    ctx.fillRect(0, 0, 512, 512);
  }

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy, true);
}

export function createWoodPlankFloorTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#332013';
  ctx.fillRect(0, 0, 512, 512);

  const grainTile = getNoiseTileCanvas('wood_grain_h', 64, (gctx, sz) => {
    const rnd = deterministicRand(88);
    for (let i = 0; i < 36; i++) {
      gctx.fillStyle = i % 2 === 0 ? 'rgba(12,6,3,0.14)' : 'rgba(145,95,55,0.09)';
      gctx.fillRect(0, rnd() * sz, sz, 1 + rnd() * 1.8);
    }
  });
  const grainPat = ctx.createPattern(grainTile, 'repeat');

  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 180;
    const tint = ((r % 3) - 1) * 6;
    ctx.fillStyle = `rgb(${54 + tint}, ${34 + Math.round(tint * 0.7)}, ${20 + Math.round(tint * 0.4)})`;
    ctx.fillRect(0, y, 512, rowH);

    ctx.fillStyle = 'rgba(8,4,2,0.7)';
    ctx.fillRect(0, y, 512, 3);
    ctx.fillRect((offset + 256) % 512, y, 2, rowH);
  }

  if (grainPat) {
    ctx.fillStyle = grainPat;
    ctx.fillRect(0, 0, 512, 512);
  }

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy, true);
}

export function createWoodBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  const rnd = deterministicRand(19);
  for (let i = 0; i < 95; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#686868' : '#969696';
    ctx.fillRect(rnd() * 256, 0, 1 + rnd() * 2, 256);
  }
  for (let p = 0; p < 8; p++) {
    ctx.fillStyle = '#262626';
    ctx.fillRect(p * 32, 0, 2, 256);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createRugTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#4a1d19';
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = '#9a7448';
  ctx.lineWidth = 14;
  ctx.strokeRect(22, 22, 468, 340);

  ctx.strokeStyle = '#1d2b2b';
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, 428, 300);

  ctx.fillStyle = '#241814';
  ctx.beginPath();
  ctx.moveTo(256, 92);
  ctx.lineTo(356, 192);
  ctx.lineTo(256, 292);
  ctx.lineTo(156, 192);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#b48854';
  ctx.lineWidth = 4;
  ctx.stroke();

  const weaveTile = getNoiseTileCanvas('rug_weave', 64, (wctx, sz) => {
    const rnd = deterministicRand(73);
    for (let i = 0; i < 220; i++) {
      wctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.1)' : 'rgba(235,210,175,0.05)';
      wctx.fillRect(rnd() * sz, rnd() * sz, 2, 2);
    }
  });
  const weavePat = ctx.createPattern(weaveTile, 'repeat');
  if (weavePat) {
    ctx.fillStyle = weavePat;
    ctx.fillRect(0, 0, 512, 384);
  }

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
}

export function createTopographicMapTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#1f2826';
  ctx.fillRect(0, 0, 384, 512);

  ctx.strokeStyle = 'rgba(182, 200, 178, 0.22)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.ellipse(
      195 + Math.sin(i) * 18,
      245 + Math.cos(i) * 12,
      45 + i * 15,
      65 + i * 19,
      0.2,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  ctx.fillStyle = '#0d1517';
  ctx.beginPath();
  ctx.ellipse(190, 260, 62, 86, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('BRIGHT FALLS // SECTOR 04', 28, 42);
  ctx.font = '11px monospace';
  ctx.fillStyle = '#c9bca8';
  ctx.fillText('CAULDRON LAKE OVERLAP', 112, 378);

  const nodes = [
    [130, 180],
    [220, 230],
    [175, 315],
    [260, 155],
  ];
  ctx.strokeStyle = '#b82b2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  nodes.forEach(([x, y], idx) => {
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  nodes.forEach(([x, y]) => {
    ctx.fillStyle = '#e89e43';
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
}

export function createBookSpineTexture(
  title: string,
  courseCode: string,
  colorHex: string,
  chapterCount: number,
  anisotropy: number
): THREE.CanvasTexture {
  const key = `${courseCode}|${title}|${colorHex}|${chapterCount}|${anisotropy}`;
  const cached = bookSpineCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 768;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = colorHex || '#1c3d5a';
  ctx.fillRect(0, 0, 256, 768);

  // Fast leather grain overlay via cached pattern
  const leatherTile = getNoiseTileCanvas('book_leather', 96, (lctx, sz) => {
    const rnd = deterministicRand(307);
    for (let i = 0; i < 65; i++) {
      lctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.035)';
      lctx.fillRect(rnd() * sz, rnd() * sz, 2, 12 + rnd() * 20);
    }
  });
  const leatherPat = ctx.createPattern(leatherTile, 'repeat');
  if (leatherPat) {
    ctx.fillStyle = leatherPat;
    ctx.fillRect(0, 0, 256, 768);
  }

  // Smooth rounded spine cylinder shading
  const sideGrad = ctx.createLinearGradient(0, 0, 256, 0);
  sideGrad.addColorStop(0, 'rgba(0,0,0,0.52)');
  sideGrad.addColorStop(0.24, 'rgba(255,255,255,0.14)');
  sideGrad.addColorStop(0.76, 'rgba(0,0,0,0.12)');
  sideGrad.addColorStop(1, 'rgba(0,0,0,0.58)');
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, 0, 256, 768);

  // Gold foil borders
  ctx.fillStyle = '#e0b84c';
  ctx.fillRect(22, 30, 212, 8);
  ctx.fillRect(22, 46, 212, 3);
  ctx.fillRect(22, 148, 212, 4);
  ctx.fillRect(22, 622, 212, 4);
  ctx.fillRect(22, 718, 212, 3);
  ctx.fillRect(22, 728, 212, 8);

  // Top course emblem box
  ctx.fillStyle = 'rgba(10, 7, 5, 0.52)';
  ctx.fillRect(26, 62, 204, 72);
  ctx.strokeStyle = '#e0b84c';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(26, 62, 204, 72);

  ctx.fillStyle = '#ffe599';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(courseCode.slice(0, 7).toUpperCase(), 128, 110);

  // Crisp vertical readable title
  ctx.save();
  ctx.translate(128, 386);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  const cleanTitle = title.replace(/\/\/.*$/, '').trim().slice(0, 24).toUpperCase();
  ctx.font = 'bold 32px "Vazirmatn", sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.fillText(cleanTitle, 2.5, 11);
  ctx.fillStyle = '#fff3d2';
  ctx.fillText(cleanTitle, 0, 8);
  ctx.restore();

  // Bottom chapter count badge
  ctx.fillStyle = 'rgba(10, 7, 5, 0.52)';
  ctx.fillRect(42, 646, 172, 54);
  ctx.fillStyle = '#f2cc6c';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${chapterCount} NOTES`, 128, 681);

  const tex = configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
  bookSpineCache.set(key, tex);
  return tex;
}

export function createCorkBoardTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#2d1c11';
  ctx.fillRect(0, 0, 1024, 512);

  // Seamless cork tile pattern (100x faster than 12,000 individual draw calls)
  const corkTile = getNoiseTileCanvas('cork_grain', 128, (gctx, sz) => {
    const rnd = deterministicRand(509);
    for (let i = 0; i < 480; i++) {
      gctx.fillStyle =
        i % 3 === 0
          ? 'rgba(0,0,0,0.16)'
          : i % 3 === 1
          ? 'rgba(152,102,62,0.12)'
          : 'rgba(84,48,24,0.15)';
      gctx.fillRect(rnd() * sz, rnd() * sz, 2 + rnd() * 3, 2);
    }
  });
  const corkPat = ctx.createPattern(corkTile, 'repeat');
  if (corkPat) {
    ctx.fillStyle = corkPat;
    ctx.fillRect(0, 0, 1024, 512);
  }

  // Faint investigative grid lines
  ctx.strokeStyle = 'rgba(212, 163, 115, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 64; x < 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 64; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  const vig = ctx.createRadialGradient(512, 256, 200, 512, 256, 610);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(8,4,2,0.46)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1024, 512);

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
}

export function createShelfPlaqueTexture(label: string, anisotropy: number): THREE.CanvasTexture {
  const key = `${label}|${anisotropy}`;
  const cached = plaqueTextureCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 56;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#24180d';
  ctx.fillRect(0, 0, 384, 56);
  ctx.strokeStyle = '#d4a353';
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 378, 50);

  ctx.fillStyle = '#f5d98e';
  ctx.font = 'bold 21px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label.toUpperCase(), 192, 36);

  const tex = configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
  plaqueTextureCache.set(key, tex);
  return tex;
}

export function createCabinetLabelTexture(label: string, anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 220;
  c.height = 72;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#dfd4ba';
  ctx.fillRect(0, 0, 220, 72);
  ctx.strokeStyle = '#5a4e3f';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 216, 68);

  ctx.fillStyle = '#a82b2b';
  ctx.fillRect(10, 10, 200, 5);

  ctx.fillStyle = '#181410';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label.toUpperCase(), 110, 46);

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
}

export function createDeskBlotterTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#141715';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = '#7a5e36';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, 492, 300);

  ctx.fillStyle = '#241b13';
  [
    [0, 0],
    [452, 0],
    [0, 260],
    [452, 260],
  ].forEach(([x, y]) => ctx.fillRect(x, y, 60, 60));

  ctx.fillStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('ALAN WAKE 2 · MIND PLACE // POUYA OSKUEAI', 486, 298);

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
}

export function createBrassNameplateTexture(text: string, anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 64);
  grad.addColorStop(0, '#9b742a');
  grad.addColorStop(0.5, '#e5c158');
  grad.addColorStop(1, '#8c6522');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 64);

  ctx.strokeStyle = '#3a270b';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 56);

  ctx.fillStyle = '#1b1104';
  ctx.font = 'bold 20px serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 128, 39);

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
}

const COURSE_BADGE_COLORS: Record<string, string> = {
  CCNA: '#2a7ab8',
  MTCNA: '#b83232',
  MCSA: '#a66b2e',
  'LINUX+': '#2f7a49',
};

export function createEvidenceCardTexture(
  pin: BoardPin,
  highlighted: boolean,
  anisotropy: number
): THREE.CanvasTexture {
  const key = `${pin.id}|${pin.title}|${pin.subtitle ?? ''}|${pin.courseCode}|${pin.type}|${pin.cardStyle}|${pin.tags.join(',')}|${highlighted}|${anisotropy}`;
  const cached = evidenceCardCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 380;
  const ctx = c.getContext('2d')!;

  const badgeColor = COURSE_BADGE_COLORS[pin.courseCode] ?? '#8f6b3e';

  if (pin.cardStyle === 'sticky_note') {
    ctx.fillStyle = '#d6ba5e';
    ctx.fillRect(0, 0, 320, 380);

    const grad = ctx.createLinearGradient(0, 0, 0, 380);
    grad.addColorStop(0, 'rgba(255,255,255,0.08)');
    grad.addColorStop(1, 'rgba(75,52,8,0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 320, 380);

    ctx.fillStyle = badgeColor;
    ctx.fillRect(20, 24, 280, 38);

    ctx.fillStyle = '#fff9ec';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`${pin.courseCode} · ${pin.type.replace('_', ' ').toUpperCase()}`, 30, 49);

    ctx.fillStyle = '#14100b';
    ctx.font = 'bold 23px "Vazirmatn", sans-serif';
    wrapCanvasText(ctx, pin.title, 24, 108, 272, 30, 4);

    ctx.fillStyle = '#3b2e1d';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(pin.tags.slice(0, 3).map((t) => `#${t}`).join(' '), 24, 290);

    ctx.fillStyle = '#52422c';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(pin.subtitle || 'MIND PLACE NOTE', 24, 344);
  } else if (pin.cardStyle === 'index_card') {
    ctx.fillStyle = '#ddd1ba';
    ctx.fillRect(0, 0, 320, 380);

    ctx.strokeStyle = 'rgba(60, 96, 134, 0.32)';
    ctx.lineWidth = 1.5;
    for (let y = 94; y < 350; y += 28) {
      ctx.beginPath();
      ctx.moveTo(18, y);
      ctx.lineTo(302, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(176, 48, 48, 0.58)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 68);
    ctx.lineTo(302, 68);
    ctx.stroke();

    ctx.fillStyle = badgeColor;
    ctx.fillRect(20, 22, 114, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(pin.courseCode, 30, 42);

    ctx.fillStyle = '#4f4133';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(pin.type.replace('_', ' ').toUpperCase(), 144, 42);

    ctx.fillStyle = '#14100c';
    ctx.font = 'bold 22px "Vazirmatn", sans-serif';
    wrapCanvasText(ctx, pin.title, 22, 116, 276, 30, 4);

    ctx.fillStyle = '#3c3127';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(pin.subtitle || 'CROSS-COURSE EVIDENCE', 22, 272);
    ctx.fillStyle = '#7c2424';
    ctx.fillText(pin.tags.slice(0, 3).map((t) => `[${t}]`).join(' '), 22, 318);
  } else {
    ctx.fillStyle = '#dfd4be';
    ctx.fillRect(0, 0, 320, 380);

    ctx.fillStyle = '#14110f';
    ctx.fillRect(18, 18, 284, 222);

    const grad = ctx.createRadialGradient(160, 126, 12, 160, 126, 155);
    grad.addColorStop(0, badgeColor);
    grad.addColorStop(0.55, '#2b2019');
    grad.addColorStop(1, '#090706');
    ctx.fillStyle = grad;
    ctx.fillRect(18, 18, 284, 222);

    ctx.strokeStyle = 'rgba(245, 226, 168, 0.56)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(160, 118, 46, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(232, 158, 67, 0.4)';
    ctx.beginPath();
    ctx.arc(160, 118, 68, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(pin.courseCode, 160, 126);

    ctx.fillStyle = '#f2b15c';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(pin.type.replace('_', ' ').toUpperCase(), 160, 206);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#15110d';
    ctx.font = 'bold 19px "Vazirmatn", sans-serif';
    wrapCanvasText(ctx, pin.title, 20, 274, 280, 24, 3);

    ctx.fillStyle = '#5c4e40';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(pin.tags.slice(0, 3).join(' · ').toUpperCase() || 'DOSSIER', 20, 360);
  }

  if (highlighted) {
    ctx.strokeStyle = '#ff9f43';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 310, 370);
  }

  const tex = configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
  evidenceCardCache.set(key, tex);
  return tex;
}

export function createArchiveBoxTexture(label: string, anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#8b6f4e';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(0, y, 256, 2);
  }

  ctx.fillStyle = 'rgba(25,16,9,0.5)';
  ctx.fillRect(0, 52, 256, 4);

  ctx.fillStyle = '#e4d8bf';
  ctx.fillRect(68, 102, 120, 66);
  ctx.strokeStyle = '#5b4b38';
  ctx.lineWidth = 2;
  ctx.strokeRect(68, 102, 120, 66);

  ctx.fillStyle = '#1f1912';
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, 128, 144);

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
}

export function createDossierPageTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#e4d8c0';
  ctx.fillRect(0, 0, 256, 320);

  ctx.fillStyle = '#241b14';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('CASE FILE // ACTIVE', 22, 36);

  ctx.fillStyle = '#a82b2b';
  ctx.fillRect(22, 46, 212, 2);

  ctx.fillStyle = '#4a3e31';
  for (let y = 74; y < 280; y += 18) {
    const w = 135 + ((y * 37) % 72);
    ctx.fillRect(22, y, w, 4);
  }

  ctx.fillStyle = '#1a1512';
  ctx.fillRect(22, 164, 110, 12);

  ctx.strokeStyle = 'rgba(176, 40, 40, 0.72)';
  ctx.lineWidth = 2;
  ctx.strokeRect(142, 232, 86, 32);
  ctx.fillStyle = 'rgba(176, 40, 40, 0.8)';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('LINKED', 162, 252);

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const words = text.split(/\s+/);
  let line = '';
  let y = startY;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
      lineCount++;
      if (lineCount >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
  }
}

function wrapHandwrittenLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';

  for (let i = 0; i < words.length; i++) {
    const candidate = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
      if (lines.length >= maxLines) break;
    } else {
      line = candidate;
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line);
  } else if (lines.length === maxLines && line && !lines[maxLines - 1].endsWith('…')) {
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, Math.max(4, lines[maxLines - 1].length - 2))}…`;
  }
  return lines;
}

export function createTaskBoardTexture(
  tasks: Array<{ id: string; title: string; done: boolean; priority: string; courseCode: string }>,
  lang: 'en' | 'fa',
  anisotropy: number,
  existingCanvas?: HTMLCanvasElement
): THREE.CanvasTexture {
  const c = existingCanvas ?? document.createElement('canvas');
  c.width = 920;
  c.height = 1200;
  const ctx = c.getContext('2d')!;

  // Warm weathered parchment paper pad (rich tone avoids specular blowout under lighting)
  const paperGrad = ctx.createLinearGradient(0, 0, 0, 1200);
  paperGrad.addColorStop(0, '#eee0be');
  paperGrad.addColorStop(0.6, '#e6d3a7');
  paperGrad.addColorStop(1, '#dac08c');
  ctx.fillStyle = paperGrad;
  ctx.fillRect(0, 0, 920, 1200);

  // Subtle top pad binding strip (warm leather-brown tape)
  ctx.fillStyle = '#361f12';
  ctx.fillRect(0, 0, 920, 44);
  ctx.fillStyle = 'rgba(218, 178, 108, 0.36)';
  ctx.fillRect(0, 40, 920, 4);

  // Two painted red pushpins holding the top corners
  [78, 842].forEach((px) => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.arc(px + 4, 30, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c42727';
    ctx.beginPath();
    ctx.arc(px, 26, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8b78';
    ctx.beginPath();
    ctx.arc(px - 4, 21, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Classic legal pad vertical double margin line
  const isFaDefault = lang === 'fa';
  ctx.strokeStyle = 'rgba(176, 46, 46, 0.42)';
  ctx.lineWidth = 2.5;
  const marginX = isFaDefault ? 808 : 114;
  ctx.beginPath();
  ctx.moveTo(marginX, 50);
  ctx.lineTo(marginX, 1140);
  ctx.moveTo(marginX + 6, 50);
  ctx.lineTo(marginX + 6, 1140);
  ctx.stroke();

  // Horizontal notebook ruled lines
  ctx.strokeStyle = 'rgba(55, 100, 162, 0.3)';
  ctx.lineWidth = 2.2;
  for (let y = 178; y <= 1100; y += 116) {
    ctx.beginPath();
    ctx.moveTo(32, y);
    ctx.lineTo(888, y);
    ctx.stroke();
  }

  // Big bold handwritten header
  const doneCount = tasks.filter((t) => t.done).length;
  ctx.fillStyle = '#661111';
  ctx.textAlign = 'center';
  ctx.font = isFaDefault
    ? '700 48px "Vazirmatn", sans-serif'
    : '700 72px "Caveat", "Segoe Print", cursive';
  const headerText = isFaDefault
    ? `یادداشت و تسک‌های من (${doneCount}/${tasks.length})`
    : `Case Tasks & Notes (${doneCount}/${tasks.length})`;
  ctx.fillText(headerText, 460, 124);

  // Expressive hand-drawn ink underline under header
  ctx.strokeStyle = '#8a1b1b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(86, 144);
  ctx.quadraticCurveTo(460, 152, 834, 142);
  ctx.stroke();

  const visible = tasks.slice(0, 8);
  visible.forEach((task, i) => {
    const rowY = 248 + i * 114;
    const isRtl = /[\u0600-\u06FF]/.test(task.title);
    const tilt = ((i % 3) - 1) * 0.008;

    ctx.save();
    ctx.translate(460, rowY);
    ctx.rotate(tilt);
    ctx.translate(-460, -rowY);

    const boxX = isRtl ? 828 : 48;
    const boxY = rowY - 30;
    const boxSize = 42;

    // Hand-drawn ink square checkbox
    ctx.strokeStyle = task.done ? '#145c30' : task.priority === 'high' ? '#a61c1c' : '#241a12';
    ctx.lineWidth = 5.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(boxX + 2, boxY + 1);
    ctx.lineTo(boxX + boxSize - 1, boxY + 2);
    ctx.lineTo(boxX + boxSize - 2, boxY + boxSize - 1);
    ctx.lineTo(boxX + 1, boxY + boxSize);
    ctx.closePath();
    ctx.stroke();

    if (task.done) {
      // Bold thick hand-drawn pen checkmark
      ctx.strokeStyle = '#116b34';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(boxX + 7, boxY + 22);
      ctx.lineTo(boxX + 19, boxY + 35);
      ctx.lineTo(boxX + boxSize + 10, boxY - 7);
      ctx.stroke();
    } else if (task.priority === 'high') {
      ctx.fillStyle = '#b31b1b';
      ctx.font = '700 44px "Caveat", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', isRtl ? boxX + 54 : boxX - 22, rowY + 10);
    }

    // Large, high-contrast, thick handwritten task title
    const inkColor = task.done ? '#4d4438' : '#0d0905';
    ctx.fillStyle = inkColor;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = isRtl ? 0.6 : 1.1;
    ctx.font = isRtl
      ? '700 36px "Vazirmatn", sans-serif'
      : '700 54px "Caveat", "Segoe Print", cursive';
    ctx.textAlign = isRtl ? 'right' : 'left';
    const textAnchorX = isRtl ? 798 : 130;
    const maxTextWidth = 650;

    const tagSuffix =
      task.courseCode && task.courseCode !== 'FREE' ? `  [${task.courseCode}]` : '';
    const displayLine = `${task.title}${tagSuffix}`;
    const lines = wrapHandwrittenLines(ctx, displayLine, maxTextWidth, 2);

    const drawPenLine = (txt: string, lx: number, ly: number) => {
      ctx.fillText(txt, lx, ly);
      if (!isRtl) ctx.strokeText(txt, lx, ly);
    };

    if (lines.length === 1) {
      drawPenLine(lines[0], textAnchorX, rowY + 6);
      if (task.done) {
        const w = Math.min(maxTextWidth, ctx.measureText(lines[0]).width);
        ctx.strokeStyle = 'rgba(128, 26, 26, 0.8)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        if (isRtl) {
          ctx.moveTo(textAnchorX, rowY - 8);
          ctx.lineTo(textAnchorX - w, rowY - 6);
        } else {
          ctx.moveTo(textAnchorX, rowY - 8);
          ctx.lineTo(textAnchorX + w, rowY - 10);
        }
        ctx.stroke();
      }
    } else if (lines.length >= 2) {
      drawPenLine(lines[0], textAnchorX, rowY - 12);
      drawPenLine(lines[1], textAnchorX, rowY + 34);
      if (task.done) {
        const w1 = Math.min(maxTextWidth, ctx.measureText(lines[0]).width);
        ctx.strokeStyle = 'rgba(128, 26, 26, 0.8)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        if (isRtl) {
          ctx.moveTo(textAnchorX, rowY - 22);
          ctx.lineTo(textAnchorX - w1, rowY - 20);
        } else {
          ctx.moveTo(textAnchorX, rowY - 22);
          ctx.lineTo(textAnchorX + w1, rowY - 24);
        }
        ctx.stroke();
      }
    }

    ctx.restore();
  });

  if (tasks.length === 0) {
    ctx.fillStyle = '#5c4e40';
    ctx.textAlign = 'center';
    ctx.font = isFaDefault
      ? '600 34px "Vazirmatn", sans-serif'
      : '700 46px "Caveat", cursive';
    ctx.fillText(
      isFaDefault
        ? 'هنوز تسکی ننوشته‌اید — کلیک کنید و اضافه کنید'
        : 'Empty pad — click to write your tasks',
      460,
      480
    );
  } else if (tasks.length > 8) {
    ctx.fillStyle = '#7a2626';
    ctx.textAlign = 'center';
    ctx.font = isFaDefault
      ? '700 24px "Vazirmatn", sans-serif'
      : '700 32px "Caveat", cursive';
    ctx.fillText(
      isFaDefault ? `+ ${tasks.length - 8} مورد دیگر...` : `+ ${tasks.length - 8} more tasks inside...`,
      460,
      1120
    );
  }

  ctx.fillStyle = '#735a40';
  ctx.textAlign = 'center';
  ctx.font = isFaDefault
    ? '700 22px "Vazirmatn", sans-serif'
    : '700 28px "Caveat", cursive';
  ctx.fillText(
    isFaDefault ? 'برای نوشتن یا تیک زدن روی برگه کلیک کنید' : 'Click sheet to write or check tasks',
    460,
    1168
  );

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
}
