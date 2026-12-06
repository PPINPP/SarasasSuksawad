import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createFootballFieldTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 1536);

  // Alternating mowed grass stripes
  const stripeCount = 12;
  const stripeH = canvas.height / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#34d373';
    ctx.fillRect(0, i * stripeH, canvas.width, stripeH + 1);
  }

  // Crisp white pitch lines
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;

  const pad = 44;
  const w = canvas.width - pad * 2;
  const h = canvas.height - pad * 2;
  ctx.strokeRect(pad, pad, w, h);

  // Halfway line & center circle
  ctx.beginPath();
  ctx.moveTo(pad, canvas.height / 2);
  ctx.lineTo(canvas.width - pad, canvas.height / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 130, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 14, 0, Math.PI * 2);
  ctx.fill();

  // Top & Bottom penalty boxes
  const penW = 460;
  const penH = 220;
  const goalW = 220;
  const goalH = 85;
  ctx.strokeRect((canvas.width - penW) / 2, pad, penW, penH);
  ctx.strokeRect((canvas.width - goalW) / 2, pad, goalW, goalH);

  ctx.strokeRect((canvas.width - penW) / 2, canvas.height - pad - penH, penW, penH);
  ctx.strokeRect((canvas.width - goalW) / 2, canvas.height - pad - goalH, goalW, goalH);

  // Penalty arcs
  ctx.beginPath();
  ctx.arc(canvas.width / 2, pad + penH - 50, 95, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height - pad - penH + 50, 95, 1.22 * Math.PI, 1.78 * Math.PI);
  ctx.stroke();

  return finalizeColorTexture(canvas, anisotropy);
}

export function createRunningTrackTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 1536);

  const cx = canvas.width / 2;
  const straightH = 580;
  const topY = (canvas.height - straightH) / 2;
  const botY = topY + straightH;

  const drawStadiumPath = (radius: number) => {
    ctx.beginPath();
    ctx.arc(cx, topY, radius, Math.PI, 0, false);
    ctx.lineTo(cx + radius, botY);
    ctx.arc(cx, botY, radius, 0, Math.PI, false);
    ctx.closePath();
  };

  // Clean smooth grey stadium surround (no lane lines)
  const outerR = 492;
  drawStadiumPath(outerR);
  ctx.fillStyle = '#cbd5e1';
  ctx.fill();

  drawStadiumPath(outerR - 14);
  ctx.fillStyle = '#94a3b8';
  ctx.fill();

  return finalizeColorTexture(canvas, anisotropy);
}

export function createVolleyballTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 768);
  ctx.fillStyle = '#fb923c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Inner court
  ctx.fillStyle = '#f97316';
  ctx.fillRect(48, 56, canvas.width - 96, canvas.height - 112);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 56, canvas.width - 96, canvas.height - 112);

  // Center & attack lines
  ctx.beginPath();
  ctx.moveTo(48, canvas.height / 2);
  ctx.lineTo(canvas.width - 48, canvas.height / 2);
  ctx.moveTo(48, canvas.height / 2 - 105);
  ctx.lineTo(canvas.width - 48, canvas.height / 2 - 105);
  ctx.moveTo(48, canvas.height / 2 + 105);
  ctx.lineTo(canvas.width - 48, canvas.height / 2 + 105);
  ctx.stroke();

  return finalizeColorTexture(canvas, anisotropy);
}

export function createFutsalTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 768);
  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0d9488';
  ctx.fillRect(42, 46, canvas.width - 84, canvas.height - 92);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.strokeRect(42, 46, canvas.width - 84, canvas.height - 92);

  // Halfway & circle
  ctx.beginPath();
  ctx.moveTo(42, canvas.height / 2);
  ctx.lineTo(canvas.width - 42, canvas.height / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 72, 0, Math.PI * 2);
  ctx.stroke();

  // Penalty semicircles
  ctx.beginPath();
  ctx.arc(canvas.width / 2, 46, 90, 0, Math.PI);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height - 46, 90, Math.PI, Math.PI * 2);
  ctx.stroke();

  return finalizeColorTexture(canvas, anisotropy);
}

export function createBasketballTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(768, 512);
  // Warm rosewood/peach low-poly court
  ctx.fillStyle = '#fdba74';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Pink-painted keys for theme harmony
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(36, canvas.height / 2 - 58, 120, 116);
  ctx.fillRect(canvas.width - 156, canvas.height / 2 - 58, 120, 116);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Center line & circle
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 36);
  ctx.lineTo(canvas.width / 2, canvas.height - 36);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 62, 0, Math.PI * 2);
  ctx.stroke();

  // Keys & 3-pt arcs
  ctx.strokeRect(36, canvas.height / 2 - 58, 120, 116);
  ctx.strokeRect(canvas.width - 156, canvas.height / 2 - 58, 120, 116);

  ctx.beginPath();
  ctx.arc(72, canvas.height / 2, 165, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(canvas.width - 72, canvas.height / 2, 165, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.stroke();

  return finalizeColorTexture(canvas, anisotropy);
}

export function createKindergartenHallTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 512);

  // Bright blue epoxy floor matching the uploaded hall photo
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle glossy border trim
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

  // Left side: Colorful rainbow oval track (red, yellow, green, sky-blue inner)
  const drawOval = (cx: number, cy: number, rx: number, ry: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(cx - rx, cy - ry, rx * 2, ry * 2, ry);
    ctx.fill();
  };

  const ocx = 310;
  const ocy = 256;
  drawOval(ocx, ocy, 250, 178, '#ffffff');
  drawOval(ocx, ocy, 244, 172, '#ef4444'); // Red outer lane
  drawOval(ocx, ocy, 206, 138, '#facc15'); // Yellow lane
  drawOval(ocx, ocy, 168, 104, '#22c55e'); // Green inner lane
  drawOval(ocx, ocy, 130, 72, '#38bdf8');  // Blue center play zone

  // Cute white inner court rectangle & colorful play dots inside the oval
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeRect(ocx - 86, ocy - 40, 172, 80);
  const dotColors = ['#f43f5e', '#facc15', '#4ade80', '#fb923c'];
  dotColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(ocx - 54 + i * 36, ocy, 11, 0, Math.PI * 2);
    ctx.fill();
  });

  // Right side: Colorful hopscotch / snakes-and-ladders tile rows
  const tilePalette = ['#ef4444', '#facc15', '#22c55e', '#2563eb', '#a855f7', '#f97316'];
  const startX = 600;
  const startY = 82;
  const tileW = 48;
  const tileH = 44;
  const gapX = 14;
  const gapY = 6;
  for (let row = 0; row < 4; row++) {
    const rx = startX + row * (tileW + gapX);
    for (let col = 0; col < 7; col++) {
      const ry = startY + col * (tileH + gapY);
      ctx.fillStyle = tilePalette[(row * 3 + col) % tilePalette.length];
      ctx.fillRect(rx, ry, tileW, tileH);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(rx, ry, tileW, tileH);
    }
  }

  // Cute white ladders connecting columns
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  [
    [startX + tileW, startY + 115],
    [startX + tileW * 2 + gapX, startY + 225],
    [startX + tileW * 3 + gapX * 2, startY + 140],
  ].forEach(([lx, ly]) => {
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + gapX, ly);
    ctx.moveTo(lx, ly + 22);
    ctx.lineTo(lx + gapX, ly + 22);
    ctx.moveTo(lx + gapX * 0.35, ly);
    ctx.lineTo(lx + gapX * 0.35, ly + 22);
    ctx.moveTo(lx + gapX * 0.65, ly);
    ctx.lineTo(lx + gapX * 0.65, ly + 22);
    ctx.stroke();
  });

  return finalizeColorTexture(canvas, anisotropy);
}

export function createCrosswalkTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ffffff';
  const stripes = 5;
  const step = canvas.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillRect(i * step + 10, 14, step - 20, canvas.height - 28);
  }
  return finalizeColorTexture(canvas, anisotropy);
}

export function createThaiFlagTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 160);
  const h = canvas.height;
  // Red, White, Blue (2x), White, Red
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(0, 0, canvas.width, h / 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, h / 6, canvas.width, h / 6);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, (h * 2) / 6, canvas.width, (h * 2) / 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, (h * 4) / 6, canvas.width, h / 6);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(0, (h * 5) / 6, canvas.width, h / 6);
  return finalizeColorTexture(canvas, anisotropy);
}

export function createBuildingSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  textHex: string,
  anisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.fillStyle = textHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 52px "Kanit", sans-serif';
  ctx.fillText(title, canvas.width / 2, subtitle ? 64 : 80);

  if (subtitle) {
    ctx.font = '500 28px "Kanit", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(subtitle, canvas.width / 2, 114);
  }

  return finalizeColorTexture(canvas, anisotropy);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(30, 15, 35, 0.32)');
  grad.addColorStop(0.6, 'rgba(30, 15, 35, 0.12)');
  grad.addColorStop(1, 'rgba(30, 15, 35, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFootprintTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 192);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Smooth minimalist rounded left footprint pointing UP (y = 0); UV-flipped for right foot
  ctx.fillStyle = 'rgba(244, 114, 182, 0.85)';

  ctx.beginPath();
  ctx.moveTo(62, 18);
  // Inner forefoot (right side)
  ctx.bezierCurveTo(86, 18, 98, 42, 95, 72);
  // Gentle inner arch curve
  ctx.bezierCurveTo(92, 96, 84, 110, 86, 128);
  // Smooth rounded heel
  ctx.bezierCurveTo(88, 148, 89, 174, 65, 174);
  ctx.bezierCurveTo(42, 174, 41, 148, 42, 130);
  // Outer mid-foot gentle taper (left side)
  ctx.bezierCurveTo(42, 110, 29, 90, 29, 64);
  // Outer forefoot back to rounded top
  ctx.bezierCurveTo(29, 36, 40, 18, 62, 18);
  ctx.closePath();
  ctx.fill();

  return finalizeColorTexture(canvas, anisotropy);
}

