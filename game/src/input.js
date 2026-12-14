// Mouse + keyboard control: select, move, attack with forecast,
// abilities, end turn, relic draft.
import { TILE, BOARD_X, BOARD_Y } from './art.js';
import { heroes, foes, unitAt, moveTiles, inRange, forecast, attack, useAbility, enemyPhase, pickRelic, computeIntents, dist } from './world.js';
import { COLS, ROWS } from './data.js';
import { sfx } from './audio.js';

export function attachInput(canvas, s, restart) {
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 800 / r.height];
  };
  const tileAt = (mx, my) => {
    const x = Math.floor((mx - BOARD_X) / TILE), y = Math.floor((my - BOARD_Y) / TILE);
    return x >= 0 && y >= 0 && x < COLS && y < ROWS ? [x, y] : null;
  };
  const selected = () => s.units.find((u) => u.id === s.selectedId && u.hp > 0);

  canvas.addEventListener('mousemove', (e) => {
    const [mx, my] = pos(e);
    const t = tileAt(mx, my);
    s.hover = t;
    const sel = selected();
    s.forecast = null;
    if (t && sel && s.phase === 'player' && !sel.acted) {
      const target = unitAt(s, t[0], t[1]);
      if (target && target.side === 'foe' && inRange(s, sel, target)) s.forecast = forecast(s, sel, target);
    }
  });

  canvas.addEventListener('click', (e) => {
    const [mx, my] = pos(e);
    if (s.screen === 'draft') {
      s.draft.forEach((r, i) => {
        const x = 220 + i * 300;
        if (mx >= x && mx <= x + 260 && my >= 424 && my <= 614) { sfx.win(); pickRelic(s, r); }
      });
      return;
    }
    if (s.screen !== 'battle') return;
    // end turn button
    if (mx >= 788 && my >= 738) return endTurn(s);
    // mode buttons
    if (my >= 738 && mx < 560) {
      const idx = Math.floor((mx - 26) / 172);
      s.mode = ['move', 'attack', 'ability'][Math.max(0, Math.min(2, idx))];
      sfx.select(); return;
    }
    // roster click (panel rows start ~y 300)
    if (mx >= 788) {
      const rows = heroes(s);
      const baseY = panelRosterY(s);
      rows.forEach((u, i) => {
        if (my >= baseY + i * 36 && my <= baseY + i * 36 + 33) { s.selectedId = u.id; s.mode = u.moved ? 'attack' : 'move'; sfx.select(); }
      });
      return;
    }
    const t = tileAt(mx, my);
    if (!t || s.phase !== 'player') return;
    const [x, y] = t;
    const clicked = unitAt(s, x, y);
    const sel = selected();
    if (clicked && clicked.side === 'hero') {
      if (s.mode === 'ability' && sel && sel.cls === 'priest' && sel.cd === 0 && !sel.acted) {
        useAbility(s, sel, clicked); sfx.heal(); afterAction(s); return;
      }
      if (s.mode === 'ability' && sel && sel.cls === 'grapple' && sel.cd === 0 && !sel.acted && clicked.id !== sel.id) {
        useAbility(s, sel, clicked); sfx.move(); afterAction(s); return;
      }
      s.selectedId = clicked.id; s.mode = clicked.moved ? 'attack' : 'move'; sfx.select(); return;
    }
    if (!sel) return;
    if (clicked && clicked.side === 'foe') {
      if (s.mode === 'ability' && sel.cd === 0 && !sel.acted) {
        if (sel.cls === 'storm') { useAbility(s, sel, clicked); sfx.zap(); afterAction(s); return; }
        if (sel.cls === 'bow' && inRange(s, sel, clicked)) { useAbility(s, sel, clicked); sfx.hit(); afterAction(s); return; }
        if (sel.cls === 'grapple' && dist(sel, clicked) <= 3) { useAbility(s, sel, clicked); sfx.move(); afterAction(s); return; }
      }
      if (!sel.acted && inRange(s, sel, clicked)) {
        const before = clicked.hp;
        attack(s, sel, clicked);
        if (clicked.hp < before) sfx.hit(); else sfx.miss();
        if (clicked.hp <= 0) sfx.down();
        afterAction(s); return;
      }
      // clicked foe out of range: show forecast attempt in log
      s.log.push(`${clicked.name} is out of ${sel.name}'s range (${sel.rng[0]}-${sel.rng[1]}).`);
      return;
    }
    // empty tile: move or self ability
    if (s.mode === 'ability' && sel.cd === 0 && !sel.acted && (sel.cls === 'blade' || sel.cls === 'herald')) {
      useAbility(s, sel, null); sfx.zap(); afterAction(s); return;
    }
    if (!sel.moved && moveTiles(s, sel).has(`${x},${y}`)) {
      sel.x = x; sel.y = y; sel.moved = true; s.mode = 'attack'; sfx.move();
      computeIntents(s);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') { sfx.toggleMute(); return; }
    if ((e.key === 'r' || e.key === 'R') && s.screen !== 'battle') return restart();
    if (s.screen === 'draft' && ['1', '2', '3'].includes(e.key)) {
      const r = s.draft[Number(e.key) - 1];
      if (r) { sfx.win(); pickRelic(s, r); }
      return;
    }
    if (s.screen !== 'battle') return;
    const hs = heroes(s);
    if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
      const u = hs[Number(e.key) - 1];
      if (u) { s.selectedId = u.id; s.mode = u.moved ? 'attack' : 'move'; sfx.select(); }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const ready = hs.filter((h) => !h.acted);
      const list = ready.length ? ready : hs;
      const i = list.findIndex((h) => h.id === s.selectedId);
      const next = list[(i + 1) % list.length];
      if (next) { s.selectedId = next.id; s.mode = next.moved ? 'attack' : 'move'; }
    } else if (e.key === ' ') { e.preventDefault(); endTurn(s); }
    else if (e.key === 'q' || e.key === 'Q') s.mode = 'ability';
    else if (e.key === 'a' || e.key === 'A') s.mode = 'attack';
    else if (e.key === 'Escape') { s.mode = 'move'; s.forecast = null; }
  });
}

function panelRosterY(s) {
  // mirrors render.js panel stacking: objective 64+8, contract 44+8, label 20
  return 118 + 60 + 44 + 16;
}
function afterAction(s) {
  s.forecast = null;
  computeIntents(s);
  const next = heroes(s).find((h) => !h.acted);
  if (next) { s.selectedId = next.id; s.mode = next.moved ? 'attack' : 'move'; }
  else if (s.screen === 'battle') endTurn(s);
}
export function endTurn(s) {
  if (s.screen !== 'battle' || s.phase !== 'player') return;
  s.forecast = null;
  enemyPhase(s);
  s.mode = 'move';
}
export { foes };
