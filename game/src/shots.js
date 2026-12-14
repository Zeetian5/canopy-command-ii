// Screenshot staging: real game states posed through the game's own
// rules (positions, damage, forecasts, intents) for the four shots.
import { startMission, computeIntents, forecast, heroes, foes } from './world.js';

function place(s, name, x, y, hp) {
  const u = s.units.find((a) => a.name === name);
  if (u) { u.x = x; u.y = y; if (hp) u.hp = hp; }
  return u;
}
function wound(s, name, hp) {
  const u = s.units.find((a) => a.name === name);
  if (u) u.hp = hp;
  return u;
}

export function stageShot(s, name) {
  if (name === 'cover') {
    startMission(s, 0);
    s.turn = 3; s.renown = 275; s.kills = 2; s.shots = 9; s.hits = 7;
    s.contractProgress = 2;
    // squad advanced into the dock, Kessa about to finish a raider
    place(s, 'Kessa', 6, 3); place(s, 'Tilo', 3, 1); place(s, 'Vey', 4, 5);
    place(s, 'Mara', 2, 5); place(s, 'Odo', 5, 6); place(s, 'Sable', 4, 3);
    const raiders = s.units.filter((u) => u.cls === 'raider');
    const raider = raiders[1];
    raider.x = 7; raider.y = 3; raider.hp = 8;
    wound(s, 'Kessa', 27); wound(s, 'Vey', 15); wound(s, 'Odo', 22);
    const shaman = s.units.find((u) => u.cls === 'shaman'); shaman.x = 8; shaman.y = 5;
    const cb = s.units.filter((u) => u.cls === 'crossbow');
    cb[0].x = 9; cb[0].y = 2; cb[1].x = 8; cb[1].y = 6;
    raiders[0].x = 8; raiders[0].y = 1;
    s.selectedId = s.units.find((u) => u.name === 'Kessa').id;
    s.mode = 'attack';
    computeIntents(s);
    s.forecast = forecast(s, s.units.find((u) => u.name === 'Kessa'), raider);
    s.log.push('Sable rallies the line — Kessa lines up the finish.');
  } else if (name === 'ability') {
    startMission(s, 4); // Ember Canopy
    s.turn = 4; s.renown = 640; s.kills = 9; s.relics = ['lens', 'boots'];
    s.bonus.hit = 10; s.bonus.mov = 1; s.contractProgress = 0;
    place(s, 'Vey', 3, 4); place(s, 'Kessa', 5, 5); place(s, 'Tilo', 2, 1);
    place(s, 'Mara', 2, 5); place(s, 'Odo', 6, 6); place(s, 'Sable', 4, 6);
    const brute = s.units.find((u) => u.cls === 'brute'); brute.x = 6; brute.y = 4; brute.hp = 21;
    const lancer = s.units.find((u) => u.cls === 'lancer'); lancer.x = 7; lancer.y = 3;
    const shaman = s.units.filter((u) => u.cls === 'shaman')[0]; shaman.x = 8; shaman.y = 4;
    const cb = s.units.find((u) => u.cls === 'crossbow'); cb.x = 9; cb.y = 5;
    const raider = s.units.find((u) => u.cls === 'raider'); raider.x = 7; raider.y = 6;
    wound(s, 'Kessa', 24); wound(s, 'Vey', 16);
    const vey = s.units.find((u) => u.name === 'Vey');
    s.selectedId = vey.id; s.mode = 'ability';
    s.beams = [
      { x1: 3, y1: 4, x2: 6, y2: 4, t: 0 },
      { x1: 6, y1: 4, x2: 7, y2: 3, t: 0 },
      { x1: 7, y1: 3, x2: 8, y2: 4, t: 0 },
    ];
    s.floaters = [
      { x: 6, y: 4, text: '-7', color: '#ffd94d', t: 0 },
      { x: 7, y: 3, text: '-5', color: '#ffd94d', t: 0 },
      { x: 8, y: 4, text: '-3', color: '#ffd94d', t: 0 },
    ];
    computeIntents(s);
    s.forecast = forecast(s, vey, brute);
    s.log.push("Vey's lightning chains Brute → Lancer → Shaman!");
  } else if (name === 'boss') {
    startMission(s, 7); // Crown of the Skyharbor vs Captain Rook
    s.turn = 6; s.renown = 1480; s.kills = 31; s.relics = ['lens', 'edge', 'aegis'];
    s.bonus.hit = 10; s.bonus.dmg = 2; s.bonus.armor = 2; s.contractDone = true;
    place(s, 'Kessa', 6, 3); place(s, 'Tilo', 3, 1); place(s, 'Vey', 4, 5);
    place(s, 'Mara', 4, 4); place(s, 'Odo', 6, 5); place(s, 'Sable', 5, 4);
    const rook = s.units.find((u) => u.captain); rook.x = 7; rook.y = 3; rook.hp = 34;
    const brute = s.units.find((u) => u.cls === 'brute'); brute.x = 8; brute.y = 2; brute.hp = 18;
    const lancer = s.units.find((u) => u.cls === 'lancer'); lancer.x = 8; lancer.y = 5;
    const shaman = s.units.find((u) => u.cls === 'shaman'); shaman.x = 9; shaman.y = 4;
    wound(s, 'Kessa', 21); wound(s, 'Mara', 17); wound(s, 'Sable', 19);
    const sable = s.units.find((u) => u.name === 'Sable');
    sable.rallied = 2;
    for (const h of heroes(s)) if (h.name !== 'Sable') h.rallied = 2;
    const kessa = s.units.find((u) => u.name === 'Kessa');
    s.selectedId = kessa.id; s.mode = 'attack';
    computeIntents(s);
    s.forecast = forecast(s, kessa, rook);
    s.log.push('Rally Banner up — the squad converges on Captain Rook!');
  } else if (name === 'upgrade') {
    startMission(s, 3);
    s.turn = 5; s.renown = 890; s.kills = 17; s.shots = 26; s.hits = 21;
    s.relics = ['boots']; s.bonus.mov = 1; s.contractProgress = 3; s.contractDone = true;
    for (const h of heroes(s)) h.hp = Math.min(h.maxHp, h.hp - [6, 3, 8, 2, 5, 4][heroes(s).indexOf(h)]);
    s.screen = 'draft';
    s.message = 'The Toll-Taker won in 5 turns! Vex Marlowe yields the bridge.';
    const { RELICS } = s._relics || {};
    s.draft = [
      { key: 'edge', name: 'Sunsteel Edge', icon: '⚔', text: '+2 damage for the whole squad.' },
      { key: 'heart', name: 'Canopy Heart', icon: '♥', text: '+8 max HP, heal 8 now.' },
      { key: 'bell', name: 'Shrine Bell', icon: '♪', text: 'Abilities recharge 1 turn faster.' },
    ];
    void RELICS;
  }
  return s;
}
export { foes };
