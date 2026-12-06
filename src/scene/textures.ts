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

export function createVerticalCedarTexture(anisotropy: number, dark = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = dark ? '#20130c' : '#3a2214';
  ctx.fillRect(0, 0, 512, 512);

  const plankCount = 8;
  const plankW = 512 / plankCount;

  for (let p = 0; p < plankCount; p++) {
    const shade = (p % 3 - 1) * (dark ? 4 : 7);
    const r = (dark ? 32 : 58) + shade;
    const g = (dark ? 19 : 34) + Math.round(shade * 0.6);
    const b = (dark ? 12 : 20) + Math.round(shade * 0.4);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(p * plankW, 0, plankW, 512);

    // Subtle vertical wood grain streaks
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(130,82,45,0.09)';
      const gx = p * plankW + Math.random() * (plankW - 4) + 2;
      ctx.fillRect(gx, 0, 1 + Math.random() * 2, 512);
    }

    // Plank seam
    ctx.fillStyle = 'rgba(10,5,2,0.72)';
    ctx.fillRect(p * plankW, 0, 3, 512);
    ctx.fillStyle = 'rgba(160,108,64,0.12)';
    ctx.fillRect(p * plankW + 3, 0, 1, 512);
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

  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 180;
    const tint = (r % 3 - 1) * 6;
    ctx.fillStyle = `rgb(${54 + tint}, ${34 + Math.round(tint * 0.7)}, ${20 + Math.round(tint * 0.4)})`;
    ctx.fillRect(0, y, 512, rowH);

    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(12,6,3,0.16)' : 'rgba(145,95,55,0.1)';
      ctx.fillRect(0, y + Math.random() * rowH, 512, 1 + Math.random() * 2);
    }

    ctx.fillStyle = 'rgba(8,4,2,0.75)';
    ctx.fillRect(0, y, 512, 3);
    ctx.fillRect((offset + 256) % 512, y, 2, rowH);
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

  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#656565' : '#9a9a9a';
    ctx.fillRect(Math.random() * 256, 0, 1 + Math.random() * 2, 256);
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

  // Inner weathered border
  ctx.strokeStyle = '#9a7448';
  ctx.lineWidth = 14;
  ctx.strokeRect(22, 22, 468, 340);

  ctx.strokeStyle = '#1d2b2b';
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, 428, 300);

  // Geometric lodge medallion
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

  // Subtle fabric weave noise
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(235,210,175,0.06)';
    ctx.fillRect(Math.random() * 512, Math.random() * 384, 2, 2);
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

  // Contour lines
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

  // Cauldron Lake dark patch
  ctx.fillStyle = '#0d1517';
  ctx.beginPath();
  ctx.ellipse(190, 260, 62, 86, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Sector pins and labels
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
  anisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = colorHex || '#1c3d5a';
  ctx.fillRect(0, 0, 128, 512);

  // Leather grain & edge shading
  const sideGrad = ctx.createLinearGradient(0, 0, 128, 0);
  sideGrad.addColorStop(0, 'rgba(0,0,0,0.45)');
  sideGrad.addColorStop(0.22, 'rgba(255,255,255,0.08)');
  sideGrad.addColorStop(0.8, 'rgba(0,0,0,0.12)');
  sideGrad.addColorStop(1, 'rgba(0,0,0,0.52)');
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, 0, 128, 512);

  // Gold foil bands
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(14, 24, 100, 6);
  ctx.fillRect(14, 36, 100, 2);
  ctx.fillRect(14, 98, 100, 3);
  ctx.fillRect(14, 470, 100, 2);
  ctx.fillRect(14, 478, 100, 6);

  // Course badge at top of spine
  ctx.fillStyle = '#f5d372';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(courseCode.slice(0, 7).toUpperCase(), 64, 76);

  // Spine vertical title
  ctx.save();
  ctx.translate(64, 286);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  const cleanTitle = title.replace(/\/\/.*$/, '').trim().slice(0, 24).toUpperCase();
  ctx.font = 'bold 17px monospace';
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillText(cleanTitle, 1.5, 1.5);
  ctx.fillStyle = '#f5e2a8';
  ctx.fillText(cleanTitle, 0, 0);
  ctx.restore();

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
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 380;
  const ctx = c.getContext('2d')!;

  const badgeColor = COURSE_BADGE_COLORS[pin.courseCode] ?? '#8f6b3e';

  if (pin.cardStyle === 'sticky_note') {
    // Aged yellow detective sticky note
    ctx.fillStyle = '#d6ba5e';
    ctx.fillRect(0, 0, 320, 380);

    const grad = ctx.createLinearGradient(0, 0, 0, 380);
    grad.addColorStop(0, 'rgba(255,255,255,0.08)');
    grad.addColorStop(1, 'rgba(75,52,8,0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 320, 380);

    // Top tape/header strip
    ctx.fillStyle = badgeColor;
    ctx.fillRect(20, 24, 280, 38);

    ctx.fillStyle = '#fff9ec';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`${pin.courseCode} · ${pin.type.replace('_', ' ').toUpperCase()}`, 30, 49);

    ctx.fillStyle = '#14100b';
    ctx.font = 'bold 23px sans-serif';
    wrapCanvasText(ctx, pin.title, 24, 108, 272, 30, 4);

    ctx.fillStyle = '#3b2e1d';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(pin.tags.slice(0, 3).map((t) => `#${t}`).join(' '), 24, 290);

    ctx.fillStyle = '#52422c';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(pin.subtitle || 'MIND PLACE NOTE', 24, 344);
  } else if (pin.cardStyle === 'index_card') {
    // Lined aged ivory index card (Alan Wake 2 clue card style)
    ctx.fillStyle = '#ddd1ba';
    ctx.fillRect(0, 0, 320, 380);

    // Ruled lines
    ctx.strokeStyle = 'rgba(60, 96, 134, 0.32)';
    ctx.lineWidth = 1.5;
    for (let y = 94; y < 350; y += 28) {
      ctx.beginPath();
      ctx.moveTo(18, y);
      ctx.lineTo(302, y);
      ctx.stroke();
    }
    // Red margin line
    ctx.strokeStyle = 'rgba(176, 48, 48, 0.58)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 68);
    ctx.lineTo(302, 68);
    ctx.stroke();

    // Header stamp
    ctx.fillStyle = badgeColor;
    ctx.fillRect(20, 22, 114, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(pin.courseCode, 30, 42);

    ctx.fillStyle = '#4f4133';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(pin.type.replace('_', ' ').toUpperCase(), 144, 42);

    ctx.fillStyle = '#14100c';
    ctx.font = 'bold 22px sans-serif';
    wrapCanvasText(ctx, pin.title, 22, 116, 276, 30, 4);

    ctx.fillStyle = '#3c3127';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(pin.subtitle || 'CROSS-COURSE EVIDENCE', 22, 272);
    ctx.fillStyle = '#7c2424';
    ctx.fillText(pin.tags.slice(0, 3).map((t) => `[${t}]`).join(' '), 22, 318);
  } else {
    // Classic Polaroid snapshot card with warm aged border
    ctx.fillStyle = '#dfd4be';
    ctx.fillRect(0, 0, 320, 380);

    // Dark atmospheric photo interior
    ctx.fillStyle = '#14110f';
    ctx.fillRect(18, 18, 284, 222);

    const grad = ctx.createRadialGradient(160, 126, 12, 160, 126, 155);
    grad.addColorStop(0, badgeColor);
    grad.addColorStop(0.55, '#2b2019');
    grad.addColorStop(1, '#090706');
    ctx.fillStyle = grad;
    ctx.fillRect(18, 18, 284, 222);

    // Subtle schematic rings inside photo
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

    // Polaroid lower caption
    ctx.textAlign = 'left';
    ctx.fillStyle = '#15110d';
    ctx.font = 'bold 19px sans-serif';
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

  return configureColorTexture(new THREE.CanvasTexture(c), anisotropy);
}

export function createArchiveBoxTexture(label: string, anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#8b6f4e';
  ctx.fillRect(0, 0, 256, 256);

  // Corrugated cardboard subtle lines
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(0, y, 256, 2);
  }

  // Lid seam
  ctx.fillStyle = 'rgba(25,16,9,0.5)';
  ctx.fillRect(0, 52, 256, 4);

  // Evidence tag sticker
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

  // Header
  ctx.fillStyle = '#241b14';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('CASE FILE // ACTIVE', 22, 36);

  ctx.fillStyle = '#a82b2b';
  ctx.fillRect(22, 46, 212, 2);

  // Simulated typed dossier lines
  ctx.fillStyle = '#4a3e31';
  for (let y = 74; y < 280; y += 18) {
    const w = 135 + ((y * 37) % 72);
    ctx.fillRect(22, y, w, 4);
  }

  // Redacted bar & stamp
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
