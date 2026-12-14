// Campaign state and tactics rules: movement, forecast, abilities,
// telegraphed enemy intents, rival captains, contracts and the enemy AI.
import { CLASSES, SQUAD, FOES, CAPTAINS, MISSIONS, RELICS, CONTRACTS, COLS, ROWS } from './data.js';
import { makeRng, dailySeed } from './random.js';

let uid = 1;
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const inBounds = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const terrainAt = (s, x, y) => s.map[y][x];
export const unitAt = (s, x, y) => s.units.find((u) => u.hp > 0 && u.x === x && u.y === y);
export const heroes = (s) => s.units.filter((u) => u.side === 'hero' && u.hp > 0);
export const foes = (s) => s.units.filter((u) => u.side === 'foe' && u.hp > 0);

function makeHero(spec, x, y, carry) {
  const c = CLASSES[spec.cls];
  return { id: uid++, side: 'hero', cls: spec.cls, name: spec.name, className: c.name, short: c.short,
    color: c.color, dark: c.dark, x, y, maxHp: c.hp + (carry?.hpBonus || 0),
    hp: carry?.hp ?? c.hp + (carry?.hpBonus || 0), mov: c.mov, rng: c.rng, dmg: c.dmg, hit: c.hit,
    init: c.init, weapon: c.weapon, ability: c.ability, abilityText: c.abilityText, cdMax: c.cd,
    cd: 0, moved: false, acted: false, shield: 0, rooted: false, rallied: 0 };
}
function makeFoe(kind, x, y, mission) {
  if (kind === 'captain') {
    const c = CAPTAINS[mission.captain];
    return { id: uid++, side: 'foe', cls: 'captain', captain: true, name: c.name, className: c.title,
      short: '★', color: c.color, dark: c.dark, x, y, maxHp: c.hp, hp: c.hp, mov: c.mov, rng: c.rng,
      dmg: c.dmg, hit: c.hit, init: c.init, weapon: 'Captain\'s arms', trait: c.trait,
      cd: 0, moved: false, acted: false, shield: 0, rooted: false, rallied: 0 };
  }
  const f = FOES[kind];
  return { id: uid++, side: 'foe', cls: kind, name: f.name, className: f.name, short: f.short,
    color: f.color, dark: f.dark, x, y, maxHp: f.hp, hp: f.hp, mov: f.mov, rng: f.rng, dmg: f.dmg,
    hit: f.hit, init: f.init, weapon: f.name, cd: 0, moved: false, acted: false, shield: 0, rooted: false, rallied: 0 };
}

export function newCampaign(seed = dailySeed()) {
  const rng = makeRng(seed);
  const s = { seed, rng, screen: 'battle', missionIdx: 0, turn: 1, phase: 'player', t: 0,
    units: [], map: [], selectedId: null, hover: null, mode: 'move', forecast: null,
    log: [], floaters: [], beams: [], relics: [], renown: 0, kills: 0, shots: 0, hits: 0,
    bonus: { hit: 0, mov: 0, dmg: 0, hp: 0, armor: 0, cdCut: 0 },
    contract: CONTRACTS[rng.int(0, CONTRACTS.length - 1)], contractProgress: 0, contractDone: false,
    holdCount: 0, draft: [], message: '', carry: {} };
  startMission(s, 0);
  return s;
}

export function startMission(s, idx) {
  const m = MISSIONS[idx];
  s.missionIdx = idx; s.mission = m; s.map = m.map; s.turn = 1; s.phase = 'player';
  s.screen = 'battle'; s.holdCount = 0; s.forecast = null; s.mode = 'move';
  const spots = [[1, 1], [1, 3], [0, 4], [1, 5], [2, 6], [0, 2]];
  s.units = SQUAD.map((spec, i) => makeHero(spec, spots[i][0], spots[i][1], s.carry[spec.name]));
  for (const [kind, x, y] of m.foes) s.units.push(makeFoe(kind, x, y, m));
  s.selectedId = heroes(s)[0]?.id;
  s.log = [`Mission ${idx + 1}/8 — ${m.name}`, m.text];
  computeIntents(s);
  return s;
}

export function moveTiles(s, u) {
  if (u.rooted || u.moved) return new Map();
  const budget = u.mov + (u.side === 'hero' ? s.bonus.mov : 0);
  const seen = new Map([[`${u.x},${u.y}`, 0]]);
  const queue = [[u.x, u.y, 0]];
  while (queue.length) {
    const [x, y, cost] = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!inBounds(nx, ny) || terrainAt(s, nx, ny) === 'g') continue;
      const occ = unitAt(s, nx, ny);
      if (occ && occ.side !== u.side) continue;
      const step = terrainAt(s, nx, ny) === 'v' ? 2 : 1;
      const nc = cost + step;
      if (nc > budget) continue;
      const key = `${nx},${ny}`;
      if (seen.has(key) && seen.get(key) <= nc) continue;
      seen.set(key, nc); queue.push([nx, ny, nc]);
    }
  }
  for (const [key] of [...seen]) {
    const [x, y] = key.split(',').map(Number);
    const occ = unitAt(s, x, y);
    if (occ && occ.id !== u.id) seen.delete(key);
  }
  return seen;
}

export function rangeTiles(s, u, from = u) {
  const bonus = terrainAt(s, from.x, from.y) === 'p' ? 1 : 0;
  const [lo, hi] = [u.rng[0], u.rng[1] + bonus];
  const out = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const d = Math.abs(x - from.x) + Math.abs(y - from.y);
    if (d >= lo && d <= hi) out.push([x, y]);
  }
  return out;
}
export const inRange = (s, u, target, from = u) => {
  const bonus = terrainAt(s, from.x, from.y) === 'p' ? 1 : 0;
  const d = dist(from, target);
  return d >= u.rng[0] && d <= u.rng[1] + bonus;
};
function flanked(s, attacker, target) {
  return s.units.some((u) => u.hp > 0 && u.side === attacker.side && u.id !== attacker.id && dist(u, target) === 1);
}

export function forecast(s, attacker, target) {
  const mods = [];
  let hit = attacker.hit + (attacker.side === 'hero' ? s.bonus.hit : 0) + (attacker.rallied ? 15 : 0);
  let dmg = attacker.dmg + (attacker.side === 'hero' ? s.bonus.dmg : 0) + (attacker.rallied ? 3 : 0);
  if (terrainAt(s, attacker.x, attacker.y) === 'p') { hit += 10; dmg += 2; mods.push('perch +10/+2'); }
  if (terrainAt(s, target.x, target.y) === 'c') { hit -= 25; dmg -= 2; mods.push('cover -25/-2'); }
  const flank = flanked(s, attacker, target);
  if (flank) { hit += 15; dmg += 2; mods.push('flank +15/+2'); }
  if (attacker.side === 'foe' && s.units.some((u) => u.captain && u.hp > 0 && u.name === 'Vex Marlowe' && dist(u, attacker) <= 2)) {
    dmg += 2; mods.push('greed aura +2');
  }
  if (target.side === 'hero') dmg -= s.bonus.armor;
  hit = Math.max(5, Math.min(100, hit));
  dmg = Math.max(1, dmg);
  const crit = Math.round(dmg * 1.6);
  const lethal = dmg >= target.hp + target.shield;
  let counter = null;
  if (!lethal && inRange(s, target, attacker)) {
    const cf = { hit: Math.max(5, Math.min(100, target.hit - (terrainAt(s, attacker.x, attacker.y) === 'c' ? 25 : 0))),
      dmg: Math.max(1, Math.round(target.dmg * 0.6)) };
    counter = cf;
  }
  return { attackerId: attacker.id, targetId: target.id, hit, dmg, crit, critChance: 10, flank, mods, lethal, counter };
}

function applyDamage(s, target, amount, source) {
  let left = amount;
  if (target.shield > 0) { const absorbed = Math.min(target.shield, left); target.shield -= absorbed; left -= absorbed; }
  target.hp -= left;
  s.floaters.push({ x: target.x, y: target.y, text: `-${amount}`, color: target.side === 'hero' ? '#ff6b5e' : '#ffd94d', t: 0 });
  if (target.hp <= 0) {
    target.hp = 0;
    s.floaters.push({ x: target.x, y: target.y, text: 'DOWN', color: '#ffffff', t: 0 });
    s.log.push(`${target.name} is down!`);
    if (target.side === 'foe') { s.kills++; s.renown += target.captain ? 150 : 25; }
  }
  return left;
}

export function attack(s, attacker, target, opts = {}) {
  const f = forecast(s, attacker, target);
  attacker.acted = true;
  if (attacker.side === 'hero') {
    s.shots++;
    if (f.flank) bumpContract(s, 'flank');
    if (terrainAt(s, attacker.x, attacker.y) === 'p') bumpContract(s, 'perch');
  }
  const roll = opts.forceHit ? 0 : s.rng.next() * 100;
  if (roll < f.hit) {
    if (attacker.side === 'hero') s.hits++;
    const crit = s.rng.chance(0.10);
    applyDamage(s, target, crit ? f.crit : f.dmg, attacker);
    s.log.push(`${attacker.name} hits ${target.name} for ${crit ? f.crit + ' CRIT' : f.dmg}.`);
    if (attacker.name === 'Mother Silt' && target.hp > 0) { target.rooted = true; s.log.push(`${target.name} is rooted by Hex Rain!`); }
    if (attacker.name === 'Captain Rook') {
      for (const u of heroes(s)) if (u.id !== target.id && dist(u, target) === 1) applyDamage(s, u, 4, attacker);
    }
  } else {
    const why = terrainAt(s, target.x, target.y) === 'c' ? 'canopy cover' : 'a gust of sky-wind';
    s.floaters.push({ x: target.x, y: target.y, text: 'MISS', color: '#bfe9ff', t: 0 });
    s.log.push(`${attacker.name} misses ${target.name} — ${why} turned the blow (${f.hit}%).`);
  }
  if (target.hp > 0 && f.counter && !opts.noCounter) {
    const croll = s.rng.next() * 100;
    if (croll < f.counter.hit) { applyDamage(s, attacker, f.counter.dmg, target); s.log.push(`${target.name} counters for ${f.counter.dmg}.`); }
    else s.log.push(`${target.name}'s counter whiffs.`);
  }
  checkEnd(s);
  return f;
}

function bumpContract(s, key) {
  if (s.contractDone || s.contract.key !== key) return;
  s.contractProgress++;
  if (s.contractProgress >= s.contract.goal) {
    s.contractDone = true; s.renown += 120;
    s.log.push(`${s.contract.name} complete! ${s.contract.reward}`);
  }
}

export function useAbility(s, u, target) {
  const cd = Math.max(1, u.cdMax - s.bonus.cdCut);
  u.cd = cd; u.acted = true;
  if (u.cls === 'blade') {
    for (const f of foes(s).filter((e) => dist(e, u) === 1)) applyDamage(s, f, 7 + s.bonus.dmg, u);
    s.log.push(`${u.name} cleaves every adjacent foe!`);
  } else if (u.cls === 'bow' && target) {
    target.rooted = true; applyDamage(s, target, 4, u);
    s.log.push(`${u.name} pins ${target.name} — rooted!`);
  } else if (u.cls === 'storm' && target) {
    let cur = target; const hitSet = new Set(); const amounts = [7, 5, 3];
    for (let i = 0; i < 3 && cur; i++) {
      s.beams.push({ x1: u.x, y1: u.y, x2: cur.x, y2: cur.y, t: 0 });
      applyDamage(s, cur, amounts[i] + s.bonus.dmg, u); hitSet.add(cur.id);
      cur = foes(s).filter((e) => !hitSet.has(e.id) && dist(e, cur) <= 2)
        .sort((a, b) => dist(a, cur) - dist(b, cur))[0];
    }
    s.log.push(`${u.name}'s lightning chains across the canopy!`);
  } else if (u.cls === 'priest' && target) {
    target.hp = Math.min(target.maxHp, target.hp + 12); target.shield += 5;
    s.floaters.push({ x: target.x, y: target.y, text: '+12 ⛨5', color: '#7dffb0', t: 0 });
    s.log.push(`${u.name} mends ${target.name} (+12, shield 5).`);
  } else if (u.cls === 'grapple' && target) {
    if (target.side === 'foe') {
      for (let step = 0; step < 2; step++) {
        const dx = Math.sign(u.x - target.x), dy = Math.sign(u.y - target.y);
        const nx = target.x + (Math.abs(u.x - target.x) >= Math.abs(u.y - target.y) ? dx : 0);
        const ny = target.y + (Math.abs(u.x - target.x) >= Math.abs(u.y - target.y) ? 0 : dy);
        if (inBounds(nx, ny) && terrainAt(s, nx, ny) !== 'g' && !unitAt(s, nx, ny)) { target.x = nx; target.y = ny; }
      }
      s.log.push(`${u.name} skyhooks ${target.name} into the open!`);
    } else {
      [u.x, target.x] = [target.x, u.x]; [u.y, target.y] = [target.y, u.y];
      s.log.push(`${u.name} swaps places with ${target.name}.`);
    }
  } else if (u.cls === 'herald') {
    for (const a of heroes(s)) if (dist(a, u) <= 2) a.rallied = 2;
    s.log.push(`${u.name} raises the Rally Banner! (+3 dmg, +15 hit)`);
  }
  checkEnd(s);
}

export function computeIntents(s) {
  s.intents = foes(s).map((f) => {
    const plan = planFoe(s, f);
    return { foeId: f.id, ...plan };
  });
  return s.intents;
}
function planFoe(s, f) {
  const targets = heroes(s);
  if (!targets.length) return { kind: 'wait' };
  const inR = targets.filter((h) => inRange(s, f, h));
  if (inR.length && !f.rooted || inR.length) {
    const t = inR.sort((a, b) => a.hp - b.hp)[0];
    const fc = forecast(s, f, t);
    return { kind: 'attack', targetId: t.id, dmg: fc.dmg, hit: fc.hit, lethal: fc.lethal };
  }
  const t = targets.sort((a, b) => dist(f, a) - dist(f, b) || a.hp - b.hp)[0];
  return { kind: 'advance', targetId: t.id };
}

export function enemyPhase(s) {
  s.phase = 'enemy';
  for (const f of foes(s).sort((a, b) => b.init - a.init)) {
    if (f.hp <= 0 || !heroes(s).length) continue;
    // move toward weakest reachable hero, preferring cover/perch
    const tiles = [...moveTiles(s, f).keys()].map((k) => k.split(',').map(Number));
    let best = [f.x, f.y], bestScore = -1e9;
    for (const [x, y] of tiles) {
      const probe = { ...f, x, y };
      const canHit = heroes(s).filter((h) => inRange(s, f, h, probe));
      let score = -Math.min(...heroes(s).map((h) => dist(probe, h))) * 3;
      if (canHit.length) score += 40 + (canHit.some((h) => h.hp <= f.dmg) ? 30 : 0);
      if (terrainAt(s, x, y) === 'c') score += 6;
      if (terrainAt(s, x, y) === 'p') score += 8;
      if (score > bestScore) { bestScore = score; best = [x, y]; }
    }
    f.x = best[0]; f.y = best[1]; f.moved = true;
    const inR = heroes(s).filter((h) => inRange(s, f, h)).sort((a, b) => a.hp - b.hp);
    if (inR.length) attack(s, f, inR[0]);
    if (s.screen !== 'battle') return;
  }
  // new player turn
  s.turn++; s.phase = 'player';
  for (const u of s.units) {
    u.moved = false; u.acted = false;
    if (u.cd > 0) u.cd--;
    if (u.rallied > 0) u.rallied--;
    if (u.hp > 0 && terrainAt(s, u.x, u.y) === 's') u.hp = Math.min(u.maxHp, u.hp + 4);
  }
  for (const f of foes(s)) f.rooted = false;
  if (s.mission.objective === 'hold') {
    const onShrine = heroes(s).some((h) => terrainAt(s, h.x, h.y) === 's');
    if (onShrine) { s.holdCount++; s.log.push(`Shrine held ${s.holdCount}/${s.mission.holdTurns}.`); }
  }
  const first = heroes(s).find((h) => !h.acted);
  if (first) s.selectedId = first.id;
  computeIntents(s);
  checkEnd(s);
}

export function checkEnd(s) {
  if (s.screen !== 'battle') return;
  const captainDown = s.mission.objective === 'captain' && !s.units.some((u) => u.captain && u.hp > 0);
  const routed = foes(s).length === 0;
  const held = s.mission.objective === 'hold' && s.holdCount >= s.mission.holdTurns;
  if (!heroes(s).length) { s.screen = 'defeat'; s.message = 'The sentinels fall. The skyharbor dims.'; return; }
  if (routed || captainDown || held) {
    if (s.turn <= 6) bumpContract(s, 'swift');
    if (heroes(s).length === SQUAD.length) bumpContract(s, 'untouched');
    for (const h of heroes(s)) s.carry[h.name] = { hp: Math.max(1, h.hp), hpBonus: s.bonus.hp };
    if (s.missionIdx >= MISSIONS.length - 1) {
      s.screen = 'victory';
      s.message = 'Captain Rook yields the Crown. The Skyharbor is yours!';
    } else {
      s.screen = 'draft';
      const pool = RELICS.filter((r) => !s.relics.includes(r.key));
      s.draft = s.rng.shuffle(pool.length >= 3 ? pool : RELICS).slice(0, 3);
      s.message = `${s.mission.name} won in ${s.turn} turns! Choose a relic.`;
    }
  }
}

export function pickRelic(s, relic) {
  s.relics.push(relic.key);
  if (relic.key === 'lens') s.bonus.hit += 10;
  if (relic.key === 'boots') s.bonus.mov += 1;
  if (relic.key === 'heart') { s.bonus.hp += 8; for (const h of heroes(s)) { h.maxHp += 8; h.hp += 8; } }
  if (relic.key === 'edge') s.bonus.dmg += 2;
  if (relic.key === 'aegis') s.bonus.armor += 2;
  if (relic.key === 'bell') s.bonus.cdCut += 1;
  for (const h of heroes(s)) h.hp = Math.min(h.maxHp, h.hp + 6);
  for (const h of heroes(s)) s.carry[h.name] = { hp: h.hp, hpBonus: s.bonus.hp };
  startMission(s, s.missionIdx + 1);
}

export function turnOrder(s) {
  return s.units.filter((u) => u.hp > 0).sort((a, b) => b.init - a.init || a.id - b.id);
}
export { MISSIONS, RELICS };
