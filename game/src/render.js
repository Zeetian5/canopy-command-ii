// Full-frame renderer: banner header, readable board with translucent
// overlays, dense stacked side panel, forecast card and draft screens.
import { COLS, ROWS, TERRAIN, MISSIONS } from './data.js';
import { TILE, BOARD_X, BOARD_Y, rr, tileCenter, drawTile, drawUnit, drawPortrait } from './art.js';
import { heroes, foes, moveTiles, rangeTiles, turnOrder, forecast, dist } from './world.js';

const W = 1280, H = 800;
const PANEL_X = 788, PANEL_W = 478;
export const LAYOUT = { PANEL_X, PANEL_W };

function text(ctx, str, x, y, size, color, bold = false, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}
function plate(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 10); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 10); ctx.stroke(); }
}
function hpBar(ctx, x, y, w, u, h = 8) {
  ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(ctx, x, y, w, h, h / 2); ctx.fill();
  const frac = Math.max(0, u.hp / u.maxHp);
  ctx.fillStyle = frac > 0.5 ? '#3ddc68' : frac > 0.25 ? '#ffb02e' : '#ff4d3d';
  if (frac > 0) { rr(ctx, x, y, Math.max(h, w * frac), h, h / 2); ctx.fill(); }
  if (u.shield > 0) { ctx.fillStyle = '#7fd8e8'; rr(ctx, x, y - 4, Math.min(w, u.shield * 4), 3, 1.5); ctx.fill(); }
}

export function render(ctx, s) {
  drawBackdrop(ctx, s);
  if (s.screen === 'draft') return drawDraft(ctx, s);
  if (s.screen === 'victory' || s.screen === 'defeat') return drawEnd(ctx, s);
  drawHeader(ctx, s);
  drawBoard(ctx, s);
  drawPanel(ctx, s);
  drawBottom(ctx, s);
}

function drawBackdrop(ctx, s) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0b5e63'); g.addColorStop(0.45, '#0e7a6e'); g.addColorStop(1, '#083f3a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // distant canopy silhouettes + sun
  // hanging lantern strings in the sky behind the header
  for (let i = 0; i < 9; i++) {
    const lx = 60 + i * 150, ly = 26 + Math.sin(i * 1.7) * 7;
    ctx.strokeStyle = 'rgba(255,240,200,.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(lx - 70, 14); ctx.quadraticCurveTo(lx, ly + 14, lx + 70, 14); ctx.stroke();
    const g = ctx.createRadialGradient(lx, ly + 10, 2, lx, ly + 10, 20);
    g.addColorStop(0, 'rgba(255,220,120,.95)'); g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly + 10, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ['#ffd94d', '#ff8fb2', '#7fd8e8'][i % 3];
    rr(ctx, lx - 7, ly + 2, 14, 16, 5); ctx.fill();
  }
  ctx.fillStyle = 'rgba(6,60,44,.55)';
  for (let i = 0; i < 16; i++) {
    const cx = i * 86 + ((i * 37) % 30);
    ctx.beginPath(); ctx.arc(cx, H + 6, 58 + (i % 4) * 14, Math.PI, 0); ctx.fill();
  }
  // bunting
  const cols = ['#ff5d5d', '#ffd94d', '#35cc74', '#2fb9d8', '#ff8fb2'];
  for (let i = 0; i < 32; i++) {
    ctx.fillStyle = cols[i % cols.length];
    const x = i * 40;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 20, 17); ctx.closePath(); ctx.fill();
  }
}

function drawHeader(ctx, s) {
  text(ctx, `MISSION ${s.missionIdx + 1}/8`, 16, 40, 16, '#bfe9d8', true);
  text(ctx, `TURN ${s.turn} · ${s.phase === 'player' ? 'YOUR MOVE' : 'ENEMY PHASE'}`, 16, 62, 15, '#ffffff', true);
  text(ctx, 'CANOPY COMMAND II', 420, 44, 37, '#ffffff', true, 'center');
  text(ctx, '8 MISSIONS · 6 CLASSES · RIVAL CAPTAINS', 420, 66, 13, '#ffd94d', true, 'center');
  text(ctx, `FOES LEFT ${foes(s).length}`, 1264, 40, 17, '#ffb3a3', true, 'right');
  text(ctx, `RENOWN ${s.renown} · KILLS ${s.kills}`, 1264, 62, 15, '#ffffff', true, 'right');
  // turn order rail
  text(ctx, 'TURN ORDER', 16, 92, 13, '#ffd94d', true);
  const order = turnOrder(s);
  order.forEach((u, i) => {
    const x = 108 + i * 52;
    if (x > 740) return;
    const active = u.id === s.selectedId;
    plate(ctx, x, 74, 46, 34, active ? '#ffd94d' : u.side === 'hero' ? 'rgba(20,90,70,.92)' : 'rgba(110,30,25,.92)',
      active ? '#ffffff' : 'rgba(255,255,255,.35)');
    ctx.fillStyle = u.color;
    ctx.beginPath(); ctx.arc(x + 13, 91, 10, 0, Math.PI * 2); ctx.fill();
    text(ctx, u.short, x + 13, 95, 9, '#ffffff', true, 'center');
    text(ctx, String(u.init), x + 33, 97, 15, active ? '#5a3d00' : '#ffffff', true, 'center');
    if (u.acted) { ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(ctx, x, 74, 46, 34, 10); ctx.fill(); }
  });
  const sel = s.units.find((u) => u.id === s.selectedId);
  if (sel && order.length <= 12) text(ctx, `▶ ${sel.name}`, 108 + order.length * 52 + 8, 97, 15, '#ffd94d', true);
}

function drawBoard(ctx, s) {
  // board frame + sky glow behind gaps
  plate(ctx, BOARD_X - 6, BOARD_Y - 6, COLS * TILE + 12, ROWS * TILE + 12, '#5a3a14', '#2e1c08');
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) drawTile(ctx, s, x, y);
  const sel = s.units.find((u) => u.id === s.selectedId && u.hp > 0);
  if (sel && s.phase === 'player') {
    // move overlay (translucent blue, board stays readable)
    if (!sel.moved) {
      for (const key of moveTiles(s, sel).keys()) {
        const [x, y] = key.split(',').map(Number);
        ctx.fillStyle = 'rgba(64,156,255,.26)';
        ctx.fillRect(BOARD_X + x * TILE + 3, BOARD_Y + y * TILE + 3, TILE - 6, TILE - 6);
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.beginPath(); ctx.arc(BOARD_X + x * TILE + TILE / 2, BOARD_Y + y * TILE + TILE / 2, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    // weapon range overlay (red dashes)
    ctx.strokeStyle = 'rgba(255,60,45,.95)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
    for (const [x, y] of rangeTiles(s, sel)) {
      ctx.strokeRect(BOARD_X + x * TILE + 5, BOARD_Y + y * TILE + 5, TILE - 10, TILE - 10);
    }
    ctx.setLineDash([]);
    // selected tile
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    rr(ctx, BOARD_X + sel.x * TILE + 2, BOARD_Y + sel.y * TILE + 2, TILE - 4, TILE - 4, 10); ctx.stroke();
  }
  // intent threat lines
  ctx.lineWidth = 2.5;
  for (const intent of s.intents || []) {
    if (intent.kind !== 'attack') continue;
    const f = s.units.find((u) => u.id === intent.foeId);
    const t = s.units.find((u) => u.id === intent.targetId);
    if (!f || !t || f.hp <= 0 || t.hp <= 0) continue;
    const [x1, y1] = tileCenter(f.x, f.y), [x2, y2] = tileCenter(t.x, t.y);
    ctx.strokeStyle = intent.lethal ? 'rgba(255,40,30,.95)' : 'rgba(255,120,60,.65)';
    ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(x1, y1 - 18); ctx.lineTo(x2, y2 - 18); ctx.stroke();
    ctx.setLineDash([]);
  }
  // units sorted by row
  const sorted = [...s.units].filter((u) => u.hp > 0).sort((a, b) => a.y - b.y);
  for (const u of sorted) {
    const [cx, cy] = tileCenter(u.x, u.y);
    drawUnit(ctx, u, cx, cy + 2, 1.14, s.t);
    hpBar(ctx, cx - 26, cy + 30, 52, u, 7);
    text(ctx, String(u.hp), cx, cy + 52, 13, '#ffffff', true, 'center');
    // intent badge
    const intent = (s.intents || []).find((i) => i.foeId === u.id);
    if (intent && intent.kind === 'attack') {
      plate(ctx, cx + 10, cy - 56, 46, 23, intent.lethal ? '#d92b1c' : '#8a2a1c', '#ffd9d2');
      text(ctx, `⚔${intent.dmg}`, cx + 33, cy - 40, 15, '#ffffff', true, 'center');
    } else if (intent && intent.kind === 'advance') {
      plate(ctx, cx + 16, cy - 52, 30, 20, 'rgba(90,40,30,.92)', 'rgba(255,200,180,.6)');
      text(ctx, '»', cx + 31, cy - 37, 14, '#ffd9c9', true, 'center');
    }
    if (u.captain) text(ctx, '★ CAPTAIN', cx, cy - 58, 12, '#ffd94d', true, 'center');
  }
  // beams + floaters
  for (const b of s.beams) {
    const [x1, y1] = tileCenter(b.x1, b.y1), [x2, y2] = tileCenter(b.x2, b.y2);
    ctx.strokeStyle = '#c9b8ff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1 - 24);
    ctx.lineTo((x1 + x2) / 2 + 14, (y1 + y2) / 2 - 40); ctx.lineTo(x2, y2 - 24); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1 - 24);
    ctx.lineTo((x1 + x2) / 2 + 14, (y1 + y2) / 2 - 40); ctx.lineTo(x2, y2 - 24); ctx.stroke();
  }
  for (const f of s.floaters) {
    const [cx, cy] = tileCenter(f.x, f.y);
    text(ctx, f.text, cx, cy - 44 - f.t * 22, 19, f.color, true, 'center');
  }
  // forecast card over board bottom-left
  if (s.forecast) drawForecast(ctx, s);
}

function drawForecast(ctx, s) {
  const f = s.forecast;
  const atk = s.units.find((u) => u.id === f.attackerId);
  const tgt = s.units.find((u) => u.id === f.targetId);
  if (!atk || !tgt) return;
  const x = 26, y = 596, w = 352, h = 116;
  plate(ctx, x, y, w, h, 'rgba(255,250,235,.97)', '#c9962e');
  plate(ctx, x, y, w, 34, f.lethal ? '#d92b1c' : '#0e7a6e');
  text(ctx, `${atk.name} ⚔ ${tgt.name}`, x + 14, y + 24, 18, '#ffffff', true);
  if (f.lethal) text(ctx, 'LETHAL!', x + w - 14, y + 24, 18, '#ffe066', true, 'right');
  text(ctx, `HIT ${f.hit}%`, x + 14, y + 66, 26, '#123c2e', true);
  text(ctx, `DMG ${f.dmg}`, x + 140, y + 66, 26, '#123c2e', true);
  text(ctx, `CRIT ${f.crit} (${f.critChance}%)`, x + 250, y + 66, 15, '#8a4d12', true);
  const mods = f.mods.length ? f.mods.join(' · ') : 'clean shot, no modifiers';
  text(ctx, mods, x + 14, y + 88, 14.5, '#5a6b60', true);
  hpBar(ctx, x + 238, y + 76, 100, tgt, 8);
  text(ctx, f.counter ? `Counter: ${f.counter.dmg} dmg at ${f.counter.hit}%` : '✓ No counter — target falls or out of reach',
    x + 14, y + 108, 14.5, f.counter ? '#b03a2a' : '#1e8a4c', true);
}

function drawPanel(ctx, s) {
  let y = 118;
  const x = PANEL_X, w = PANEL_W;
  // objective + contract
  plate(ctx, x, y, w, 54, 'rgba(6,52,44,.94)', '#ffd94d');
  text(ctx, '◎ OBJECTIVE', x + 14, y + 24, 14, '#ffd94d', true);
  const obj = s.mission.objective === 'hold'
    ? `${s.mission.text} (${s.holdCount}/${s.mission.holdTurns})` : s.mission.text;
  text(ctx, obj, x + 14, y + 44, 16.5, '#ffffff', true);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i < s.missionIdx ? '#3ddc68' : i === s.missionIdx ? '#ffd94d' : 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(x + w - 118 + i * 15, y + 18, 5.5, 0, Math.PI * 2); ctx.fill();
  }
  y += 60;
  plate(ctx, x, y, w, 38, 'rgba(255,244,214,.96)', '#c9962e');
  text(ctx, `✦ ${s.contract.name}: ${s.contract.text}`, x + 12, y + 20, 14.5, '#6b4a08', true);
  text(ctx, s.contractDone ? 'DONE ✓' : `${Math.min(s.contractProgress, s.contract.goal)}/${s.contract.goal}`,
    x + w - 12, y + 20, 14, '#1e8a4c', true, 'right');
  // contract progress pips
  for (let i = 0; i < s.contract.goal; i++) {
    ctx.fillStyle = i < s.contractProgress || s.contractDone ? '#1e9e57' : 'rgba(107,74,8,.25)';
    ctx.beginPath(); ctx.arc(x + 16 + i * 18, y + 34, 5, 0, Math.PI * 2); ctx.fill();
  }
  y += 36;
  // squad roster
  text(ctx, 'YOUR SENTINELS — click to select', x + 2, y + 12, 13, '#bfe9d8', true);
  y += 16;
  for (const u of heroes(s)) {
    const active = u.id === s.selectedId;
    plate(ctx, x, y, w, 33, active ? '#fff3c4' : 'rgba(255,250,235,.94)', active ? '#e8a91c' : 'rgba(0,0,0,.15)');
    ctx.fillStyle = u.color;
    ctx.beginPath(); ctx.arc(x + 20, y + 16, 13, 0, Math.PI * 2); ctx.fill();
    text(ctx, u.short, x + 20, y + 20, 10, '#ffffff', true, 'center');
    text(ctx, `${u.name} · ${u.className}`, x + 42, y + 16, 15, '#123c2e', true);
    hpBar(ctx, x + 42, y + 21, 160, u, 7);
    text(ctx, `${u.hp}/${u.maxHp}`, x + 208, y + 29, 12, '#123c2e', true);
    text(ctx, `MOV ${u.mov + s.bonus.mov} · RNG ${u.rng[0]}-${u.rng[1]} · DMG ${u.dmg + s.bonus.dmg}`, x + w - 12, y + 16, 13, '#5a6b60', true, 'right');
    text(ctx, u.cd > 0 ? `⚡ ${u.ability} (${u.cd})` : `⚡ ${u.ability} ready`, x + w - 12, y + 30, 12.5,
      u.cd > 0 ? '#9a8a6a' : '#7c3dff', true, 'right');
    if (u.acted) { ctx.fillStyle = 'rgba(90,90,90,.28)'; rr(ctx, x, y, w, 33, 10); ctx.fill(); }
    y += 36;
  }
  // selected unit card / rival captain card
  const sel = s.units.find((u) => u.id === s.selectedId);
  const captain = foes(s).find((f) => f.captain);
  if (captain) {
    plate(ctx, x, y, w, 50, 'rgba(74,16,28,.95)', '#ff5d5d');
    drawPortrait(ctx, captain, x + 30, y + 25, 21);
    text(ctx, `★ RIVAL CAPTAIN — ${captain.name}`, x + 66, y + 23, 15.5, '#ffd9d2', true);
    text(ctx, captain.trait, x + 66, y + 43, 13.5, '#ffb3a3', true);
    hpBar(ctx, x + w - 118, y + 38, 106, captain, 7);
    text(ctx, `${captain.hp}/${captain.maxHp}`, x + w - 12, y + 25, 13, '#ffffff', true, 'right');
    y += 55;
  }
  if (sel) {
    plate(ctx, x, y, w, 54, 'rgba(255,250,235,.96)', '#c9962e');
    text(ctx, `${sel.name} the ${sel.className}`, x + 14, y + 20, 16, '#123c2e', true);
    text(ctx, `${sel.weapon} · hit ${sel.hit + s.bonus.hit} · init ${sel.init} · standing: ${TERRAIN[s.map[sel.y][sel.x]].name} (${TERRAIN[s.map[sel.y][sel.x]].note})`,
      x + 14, y + 37, 13, '#5a6b60', true);
    text(ctx, `⚡ ${sel.ability} — ${sel.cd > 0 ? `recharging (${sel.cd})` : 'READY'}: ${sel.abilityText}`, x + 14, y + 51, 13, '#7c3dff', true);
    y += 59;
  }
  // enemy intents
  text(ctx, '⚠ ENEMY INTENTS — what they will do', x + 2, y + 12, 13, '#ffd94d', true);
  y += 16;
  for (const intent of (s.intents || []).slice(0, 5)) {
    const f = s.units.find((u) => u.id === intent.foeId);
    if (!f || f.hp <= 0) continue;
    const t = s.units.find((u) => u.id === intent.targetId);
    plate(ctx, x, y, w, 23, 'rgba(255,238,230,.95)', 'rgba(176,58,42,.35)');
    ctx.fillStyle = f.color;
    ctx.beginPath(); ctx.arc(x + 15, y + 11, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, f.short, x + 15, y + 15, 9, '#ffffff', true, 'center');
    const label = intent.kind === 'attack'
      ? `${f.name} ⚔ ${t?.name} for ${intent.dmg} (${intent.hit}%)${intent.lethal ? ' LETHAL' : ''}`
      : `${f.name} » advances on ${t?.name}`;
    text(ctx, label, x + 32, y + 16, 13.5, intent.lethal ? '#b01a0a' : '#5a2a1a', true);
    text(ctx, `${f.hp}/${f.maxHp} HP`, x + w - 12, y + 16, 12, '#8a6a5a', true, 'right');
    y += 25;
  }
  // terrain legend + relics
  y += 2;
  plate(ctx, x, y, w, 30, 'rgba(6,52,44,.88)');
  text(ctx, '🌿 Cover -25 hit', x + 14, y + 20, 13, '#bfe9d8', true);
  text(ctx, '▲ Perch +range', x + 150, y + 20, 13, '#ffd94d', true);
  text(ctx, '〰 Vines slow', x + 272, y + 20, 13, '#7dffb0', true);
  text(ctx, '✦ Shrine heal', x + 382, y + 20, 13, '#fff3c4', true);
  y += 35;
  text(ctx, 'RELICS', x + 2, y + 16, 13, '#ffd94d', true);
  if (!s.relics.length) text(ctx, 'none yet — win a mission to draft', x + 66, y + 16, 13, '#bfe9d8');
  s.relics.forEach((key, i) => {
    plate(ctx, x + 66 + i * 118, y, 110, 24, '#fff3c4', '#c9962e');
    text(ctx, key, x + 121 + i * 118, y + 17, 13, '#6b4a08', true, 'center');
  });
}

function drawBottom(ctx, s) {
  const y = 738;
  plate(ctx, 14, y, 760, 50, 'rgba(255,250,235,.96)', '#c9962e');
  const sel = s.units.find((u) => u.id === s.selectedId);
  const buttons = [
    ['👣 MOVE', s.mode === 'move'], ['⚔ ATTACK', s.mode === 'attack'],
    [`⚡ ${sel ? sel.ability.toUpperCase() : 'ABILITY'}`, s.mode === 'ability'],
  ];
  buttons.forEach(([label, active], i) => {
    const bx = 26 + i * 172;
    plate(ctx, bx, y + 8, 162, 34, active ? '#ffd94d' : '#e8f2e4', '#8a6a2a');
    text(ctx, label, bx + 81, y + 31, 15, '#123c2e', true, 'center');
  });
  text(ctx, (s.log[s.log.length - 1] || '').slice(0, 36), 548, y + 22, 12.5, '#5a6b60', true);
  text(ctx, 'Blue: move · red dashes: range · 1-6 select · Tab cycle', 548, y + 40, 12, '#8a9a8e');
  plate(ctx, PANEL_X, y, PANEL_W, 50, '#d92b1c', '#ffb3a3');
  text(ctx, 'END TURN ▶', PANEL_X + PANEL_W / 2, y + 33, 21, '#ffffff', true, 'center');
}

function drawDraft(ctx, s) {
  drawHeader(ctx, s);
  plate(ctx, 140, 150, 1000, 520, 'rgba(255,250,235,.97)', '#c9962e');
  text(ctx, '🏆 VICTORY!', 640, 216, 44, '#123c2e', true, 'center');
  text(ctx, s.message, 640, 252, 20, '#5a6b60', true, 'center');
  // campaign progress nodes
  MISSIONS.forEach((m, i) => {
    const cx = 250 + i * 112, cy = 316;
    ctx.fillStyle = i <= s.missionIdx ? '#1e9e57' : 'rgba(90,107,96,.3)';
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
    text(ctx, i <= s.missionIdx ? '✓' : String(i + 1), cx, cy + 7, 19, '#ffffff', true, 'center');
    text(ctx, m.name.split(' ')[0], cx, cy + 44, 12.5, '#5a6b60', true, 'center');
    if (i < MISSIONS.length - 1) {
      ctx.strokeStyle = i < s.missionIdx ? '#1e9e57' : 'rgba(90,107,96,.35)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx + 26, cy); ctx.lineTo(cx + 86, cy); ctx.stroke();
    }
  });
  text(ctx, `Renown ${s.renown} · Kills ${s.kills} · Accuracy ${s.shots ? Math.round(100 * s.hits / s.shots) : 100}% · ${s.contract.name} ${s.contractDone ? 'DONE ✓' : `${s.contractProgress}/${s.contract.goal}`}`,
    640, 392, 17, '#6b4a08', true, 'center');
  s.draft.forEach((r, i) => {
    const x = 220 + i * 300, y = 424;
    plate(ctx, x, y, 260, 190, '#fff8e2', '#e8a91c');
    text(ctx, r.icon, x + 130, y + 66, 52, '#e8a91c', true, 'center');
    text(ctx, r.name, x + 130, y + 108, 21, '#123c2e', true, 'center');
    text(ctx, r.text, x + 130, y + 140, 15, '#5a6b60', true, 'center');
    plate(ctx, x + 55, y + 152, 150, 28, '#1e9e57');
    text(ctx, `CHOOSE ${i + 1}`, x + 130, y + 172, 15, '#ffffff', true, 'center');
  });
  // squad survivors
  heroes(s).forEach((u, i) => {
    const cx = 330 + i * 124;
    drawPortrait(ctx, u, cx, 716, 30);
    text(ctx, `${u.name} ${u.hp}/${u.maxHp}`, cx, 762, 13, '#ffffff', true, 'center');
  });
}

function drawEnd(ctx, s) {
  plate(ctx, 290, 190, 700, 400, 'rgba(255,250,235,.97)', '#c9962e');
  const win = s.screen === 'victory';
  text(ctx, win ? '👑 SKYHARBOR CHAMPIONS' : '🌧 THE CANOPY FALLS', 640, 280, 40, '#123c2e', true, 'center');
  text(ctx, s.message, 640, 326, 19, '#5a6b60', true, 'center');
  text(ctx, `Missions cleared ${win ? 8 : s.missionIdx}/8 · Renown ${s.renown} · Kills ${s.kills}`, 640, 384, 20, '#6b4a08', true, 'center');
  text(ctx, `Accuracy ${s.shots ? Math.round(100 * s.hits / s.shots) : 100}% · Relics ${s.relics.length} · ${s.contract.name} ${s.contractDone ? 'DONE ✓' : 'open'}`, 640, 420, 17, '#5a6b60', true, 'center');
  heroes(s).forEach((u, i) => drawPortrait(ctx, u, 400 + i * 96, 492, 34));
  plate(ctx, 520, 548, 240, 40, '#1e9e57');
  text(ctx, 'PLAY AGAIN (R)', 640, 575, 18, '#ffffff', true, 'center');
}
export { forecast, dist };
