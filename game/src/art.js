// Canvas art: saturated skyharbor tiles, props and big readable units
// with a distinct silhouette per class.
export const TILE = 76;
export const BOARD_X = 14, BOARD_Y = 118;

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function tileCenter(x, y) {
  return [BOARD_X + x * TILE + TILE / 2, BOARD_Y + y * TILE + TILE / 2];
}

export function drawTile(ctx, s, x, y) {
  const px = BOARD_X + x * TILE, py = BOARD_Y + y * TILE;
  const t = s.map[y][x];
  const alt = (x + y) % 2 === 0;
  if (t === 'g') {
    const g = ctx.createLinearGradient(px, py, px, py + TILE);
    g.addColorStop(0, '#7fd8e8'); g.addColorStop(1, '#2a7fa8');
    ctx.fillStyle = g; ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 3; i++) {
      const cx = px + 14 + ((x * 31 + y * 17 + i * 23) % 48);
      const cy = py + 16 + ((x * 13 + i * 19) % 44);
      ctx.beginPath(); ctx.ellipse(cx, cy, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  // warm plank deck
  ctx.fillStyle = alt ? '#d99a55' : '#cf8c47';
  ctx.fillRect(px, py, TILE, TILE);
  ctx.strokeStyle = 'rgba(120,66,20,.55)'; ctx.lineWidth = 2;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(px, py + i * TILE / 3); ctx.lineTo(px + TILE, py + i * TILE / 3); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(90,48,14,.8)';
  for (const [nx, ny] of [[7, 7], [TILE - 7, 7], [7, TILE - 7], [TILE - 7, TILE - 7]]) {
    ctx.beginPath(); ctx.arc(px + nx, py + ny, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  if (t === '.') drawProp(ctx, px, py, x, y);
  if (t === 'c') drawCanopy(ctx, px, py, x, y);
  if (t === 'p') drawPerch(ctx, px, py);
  if (t === 'v') drawVines(ctx, px, py, x, y);
  if (t === 's') drawShrine(ctx, px, py, s.t);
  ctx.strokeStyle = 'rgba(70,40,10,.35)'; ctx.lineWidth = 1;
  ctx.strokeRect(px + .5, py + .5, TILE - 1, TILE - 1);
}

// Harbor props tucked into tile corners so open deck never reads empty.
function drawProp(ctx, px, py, x, y) {
  const kind = (x * 7 + y * 13) % 5;
  if (kind === 0) { // crate
    ctx.fillStyle = '#a86f2e'; ctx.fillRect(px + 4, py + TILE - 24, 20, 20);
    ctx.strokeStyle = '#6e4517'; ctx.lineWidth = 2.5;
    ctx.strokeRect(px + 4, py + TILE - 24, 20, 20);
    ctx.beginPath(); ctx.moveTo(px + 4, py + TILE - 24); ctx.lineTo(px + 24, py + TILE - 4);
    ctx.moveTo(px + 24, py + TILE - 24); ctx.lineTo(px + 4, py + TILE - 4); ctx.stroke();
  } else if (kind === 1) { // barrel
    ctx.fillStyle = '#8a5a24';
    ctx.beginPath(); ctx.ellipse(px + TILE - 14, py + TILE - 14, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a3a14'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(px + TILE - 14, py + TILE - 20, 10, 4, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + TILE - 24, py + TILE - 14); ctx.lineTo(px + TILE - 4, py + TILE - 14); ctx.stroke();
  } else if (kind === 2) { // lantern post
    ctx.strokeStyle = '#5a3a14'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(px + 10, py + TILE - 4); ctx.lineTo(px + 10, py + TILE - 30); ctx.stroke();
    const g = ctx.createRadialGradient(px + 10, py + TILE - 36, 2, px + 10, py + TILE - 36, 16);
    g.addColorStop(0, 'rgba(255,220,120,.95)'); g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + 10, py + TILE - 36, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd94d'; rr(ctx, px + 4, py + TILE - 43, 12, 14, 3); ctx.fill();
    ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = 2; rr(ctx, px + 4, py + TILE - 43, 12, 14, 3); ctx.stroke();
  } else if (kind === 3) { // rope coil + fish basket
    ctx.strokeStyle = '#c8a86a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(px + TILE - 15, py + 15, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + TILE - 15, py + 15, 4.5, 0, Math.PI * 2); ctx.stroke();
  } else { // potted fern
    ctx.fillStyle = '#b5532e';
    ctx.beginPath(); ctx.moveTo(px + 5, py + TILE - 16); ctx.lineTo(px + 23, py + TILE - 16);
    ctx.lineTo(px + 20, py + TILE - 3); ctx.lineTo(px + 8, py + TILE - 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1e9e57'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(px + 14, py + TILE - 16);
      ctx.quadraticCurveTo(px + 14 + i * 10, py + TILE - 30, px + 14 + i * 14, py + TILE - 34); ctx.stroke();
    }
  }
}
function drawCanopy(ctx, px, py, x, y) {
  ctx.fillStyle = '#6e4517';
  ctx.fillRect(px + 32, py + 40, 12, 34);
  ctx.strokeStyle = '#54330f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(px + 38, py + 48); ctx.lineTo(px + 18, py + 30);
  ctx.moveTo(px + 38, py + 44); ctx.lineTo(px + 58, py + 28); ctx.stroke();
  const greens = ['#157a41', '#1e9e57', '#27b866', '#35cc74', '#5ee08a'];
  for (let i = 0; i < 11; i++) {
    const cx = px + 10 + ((x * 37 + i * 19) % 56);
    const cy = py + 8 + ((y * 29 + i * 23) % 48);
    ctx.fillStyle = greens[i % greens.length];
    ctx.beginPath(); ctx.arc(cx, cy, 17 - (i % 3) * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,200,.35)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(px + 14 + ((x * 23 + i * 17) % 44), py + 10 + ((y * 19 + i * 13) % 30), 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff8fb2';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(px + 14 + ((x * 21 + i * 17) % 48), py + 14 + ((y * 15 + i * 21) % 46), 3, 0, Math.PI * 2);
    ctx.fill();
  }
}
function drawPerch(ctx, px, py) {
  ctx.fillStyle = '#8a5a24';
  ctx.fillRect(px + 30, py + 34, 16, 38);
  ctx.fillStyle = '#b57a33';
  ctx.beginPath(); ctx.ellipse(px + 38, py + 34, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7c4d16'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(px + 38, py + 32, 30, 13, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('▲', px + 38, py + 20);
}
function drawVines(ctx, px, py, x, y) {
  ctx.strokeStyle = '#1c8a4c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const sx = px + 14 + i * 24;
    ctx.moveTo(sx, py + TILE - 4);
    ctx.bezierCurveTo(sx - 12, py + 46, sx + 14, py + 30, sx + ((x + i) % 3 - 1) * 8, py + 8);
    ctx.stroke();
  }
  ctx.fillStyle = '#35cc74';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(px + 12 + ((x * 17 + i * 13) % 52), py + 12 + ((y * 11 + i * 17) % 50), 7, 4, i, 0, Math.PI * 2);
    ctx.fill();
  }
}
function drawShrine(ctx, px, py, t) {
  const glow = 0.55 + Math.sin(t * 3) * 0.15;
  const g = ctx.createRadialGradient(px + 38, py + 38, 4, px + 38, py + 38, 40);
  g.addColorStop(0, `rgba(255,230,140,${glow})`); g.addColorStop(1, 'rgba(255,230,140,0)');
  ctx.fillStyle = g; ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = '#fff3c4'; ctx.strokeStyle = '#c9962e'; ctx.lineWidth = 3;
  rr(ctx, px + 22, py + 18, 32, 42, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8a91c';
  ctx.beginPath(); ctx.arc(px + 38, py + 34, 9, Math.PI, 0); ctx.fill();
  ctx.fillRect(px + 29, py + 34, 18, 5);
  ctx.beginPath(); ctx.arc(px + 38, py + 45, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a10'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('SHRINE', px + 38, py + 72);
}

// Big unit figure with class silhouette: weapon/hat shapes differ per class.
export function drawUnit(ctx, u, cx, cy, scale = 1, t = 0) {
  const bob = Math.sin(t * 2.4 + u.id * 1.7) * 1.6;
  cy += bob;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(scale, scale);
  // shadow + team ring
  ctx.fillStyle = 'rgba(40,20,0,.30)';
  ctx.beginPath(); ctx.ellipse(0, 30, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = u.side === 'hero' ? '#ffe066' : '#ff4d3d';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(0, 29, 25, 8, 0, 0, Math.PI * 2); ctx.stroke();
  const C = u.color, D = u.dark;
  const big = u.captain || u.cls === 'brute' ? 1.18 : 1;
  ctx.scale(big, big);
  // cloak / body
  ctx.fillStyle = D;
  ctx.beginPath();
  ctx.moveTo(-15, 28); ctx.quadraticCurveTo(-19, -2, -9, -12);
  ctx.lineTo(9, -12); ctx.quadraticCurveTo(19, -2, 15, 28);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = C;
  ctx.beginPath();
  ctx.moveTo(-12, 27); ctx.quadraticCurveTo(-15, 0, -7, -11);
  ctx.lineTo(7, -11); ctx.quadraticCurveTo(15, 0, 12, 27);
  ctx.closePath(); ctx.fill();
  // belt + chest emblem
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(-12, 12, 24, 5);
  ctx.fillStyle = '#fff7dd';
  ctx.beginPath(); ctx.arc(0, 2, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = D; ctx.font = 'bold 8px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(u.short, 0, 2.5);
  // head
  ctx.fillStyle = '#f2c184';
  ctx.beginPath(); ctx.arc(0, -20, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33241a';
  ctx.beginPath(); ctx.arc(-3.5, -20, 1.6, 0, Math.PI * 2); ctx.arc(3.5, -20, 1.6, 0, Math.PI * 2); ctx.fill();
  drawGear(ctx, u, C, D);
  ctx.restore();
}

function drawGear(ctx, u, C, D) {
  ctx.lineCap = 'round';
  const kind = u.cls;
  if (kind === 'blade' || kind === 'raider' || kind === 'captain') {
    // raised sword + plume helm
    ctx.strokeStyle = '#e8f2f8'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(13, 6); ctx.lineTo(27, -22); ctx.stroke();
    ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(15, 2); ctx.stroke();
    ctx.fillStyle = C;
    ctx.beginPath(); ctx.arc(0, -24, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = u.captain ? '#ffd94d' : '#ff5d5d';
    ctx.beginPath(); ctx.ellipse(0, -36, 4, 9, 0.3, 0, Math.PI * 2); ctx.fill();
    if (u.captain) { // crown spikes
      ctx.fillStyle = '#ffd94d';
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 8 - 3, -32); ctx.lineTo(i * 8, -42); ctx.lineTo(i * 8 + 3, -32); ctx.fill(); }
    }
  } else if (kind === 'bow' || kind === 'crossbow') {
    ctx.strokeStyle = '#7c4d16'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(17, -4, 17, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = '#fff7dd'; ctx.lineWidth = 1.6;
    const a = 1.25;
    ctx.beginPath();
    ctx.moveTo(17 + Math.cos(-a) * 17, -4 + Math.sin(-a) * 17);
    ctx.lineTo(17 + Math.cos(a) * 17, -4 + Math.sin(a) * 17); ctx.stroke();
    ctx.fillStyle = '#1e9e57'; // leaf hood
    ctx.beginPath(); ctx.moveTo(-11, -22); ctx.quadraticCurveTo(0, -40, 12, -24);
    ctx.quadraticCurveTo(0, -28, -11, -22); ctx.fill();
  } else if (kind === 'storm' || kind === 'shaman') {
    ctx.strokeStyle = '#5a3d1a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(14, 24); ctx.lineTo(20, -26); ctx.stroke();
    const g = ctx.createRadialGradient(21, -30, 1, 21, -30, 11);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, C); g.addColorStop(1, 'rgba(124,92,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(21, -30, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = D; // tall hat
    ctx.beginPath(); ctx.moveTo(-12, -26); ctx.lineTo(2, -48); ctx.lineTo(11, -26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C; ctx.fillRect(-13, -28, 25, 5);
  } else if (kind === 'priest') {
    ctx.strokeStyle = '#0d6e63'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(14, 22); ctx.lineTo(18, -18); ctx.stroke();
    ctx.fillStyle = '#2fd4c4';
    ctx.beginPath(); ctx.arc(19, -23, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -33, 9, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  } else if (kind === 'grapple' || kind === 'lancer') {
    ctx.strokeStyle = '#c8d6de'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(12, 8); ctx.quadraticCurveTo(30, -6, 24, -24); ctx.stroke();
    ctx.beginPath(); ctx.arc(23, -26, 6, 0.4, 4.6); ctx.stroke();
    ctx.strokeStyle = '#8a5a24'; ctx.lineWidth = 5; // coil of rope
    ctx.beginPath(); ctx.arc(-15, 8, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = C; ctx.fillRect(-11, -31, 22, 7); // headband
    ctx.fillStyle = '#fff7dd'; ctx.beginPath(); ctx.arc(0, -27.5, 3, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'herald') {
    // tall rally banner — unmistakable silhouette
    ctx.strokeStyle = '#5a3d1a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(15, 28); ctx.lineTo(15, -46); ctx.stroke();
    ctx.fillStyle = '#ff5d8f';
    ctx.beginPath();
    ctx.moveTo(15, -46); ctx.quadraticCurveTo(38, -40, 34, -28);
    ctx.quadraticCurveTo(26, -22, 15, -24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('⚡', 25, -32);
    ctx.fillStyle = C; ctx.beginPath(); ctx.arc(0, -25, 11, Math.PI, 0); ctx.fill();
  } else if (kind === 'brute') {
    ctx.fillStyle = D; // horned helm + huge club
    ctx.beginPath(); ctx.arc(0, -24, 12, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-11, -28); ctx.quadraticCurveTo(-22, -34, -20, -44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, -28); ctx.quadraticCurveTo(22, -34, 20, -44); ctx.stroke();
    ctx.strokeStyle = '#6e4517'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(14, 10); ctx.lineTo(28, -18); ctx.stroke();
  }
  if (u.shield > 0) {
    ctx.strokeStyle = 'rgba(127,216,232,.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -2, 27, 0, Math.PI * 2); ctx.stroke();
  }
  if (u.rooted) {
    ctx.strokeStyle = '#1c8a4c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-16, 28); ctx.quadraticCurveTo(0, 16, 16, 28); ctx.stroke();
  }
  if (u.rallied) {
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('⚡', -20, -30);
  }
}

export function drawPortrait(ctx, u, cx, cy, r) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  g.addColorStop(0, '#aee9f5'); g.addColorStop(1, '#2e8f6e');
  ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  drawUnit(ctx, u, cx, cy + r * 0.55, r / 34, 0);
  ctx.restore();
  ctx.strokeStyle = u.color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
}
