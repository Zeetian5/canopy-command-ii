// Headless bot proof: a greedy sentinel player vs the real enemy AI
// across full 8-mission campaigns. Run: node sim-test.mjs [campaigns]
import { newCampaign, heroes, foes, moveTiles, inRange, forecast, attack, useAbility, enemyPhase, pickRelic, dist } from './game/src/world.js';

function botTurn(s) {
  for (const h of heroes(s)) {
    if (s.screen !== 'battle') return;
    if (h.hp <= 0) continue;
    // priest mends the most wounded ally in reach
    if (h.cls === 'priest' && h.cd === 0) {
      const hurt = heroes(s).filter((a) => a.hp < a.maxHp - 6).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (hurt && dist(h, hurt) <= 4) { useAbility(s, h, hurt); continue; }
    }
    if (h.cls === 'herald' && h.cd === 0 && heroes(s).filter((a) => dist(a, h) <= 2).length >= 3) {
      useAbility(s, h, null);
    }
    // move: tile that enables best forecast, else closest to foes, prefer cover/perch
    const tiles = [...moveTiles(s, h).keys()].map((k) => k.split(',').map(Number));
    let best = [h.x, h.y], bestScore = -1e9;
    for (const [x, y] of tiles) {
      const probe = { ...h, x, y };
      let score = -Math.min(...foes(s).map((f) => dist(probe, f))) * 4;
      for (const f of foes(s)) if (inRange(s, h, f, probe)) {
        const fc = forecast(s, probe, f);
        score += 50 + fc.dmg * fc.hit / 10 + (fc.lethal ? 80 : 0);
      }
      const t = s.map[y][x];
      if (t === 'c') score += 7;
      if (t === 'p') score += 9;
      if (t === 's' && s.mission.objective === 'hold') score += 25;
      if (score > bestScore) { bestScore = score; best = [x, y]; }
    }
    h.x = best[0]; h.y = best[1]; h.moved = true;
    if (h.acted) continue;
    // abilities
    if (h.cls === 'storm' && h.cd === 0) {
      const cluster = foes(s).find((f) => foes(s).filter((e) => dist(e, f) <= 2).length >= 2 && dist(h, f) <= 4);
      if (cluster) { useAbility(s, h, cluster); continue; }
    }
    if (h.cls === 'blade' && h.cd === 0 && foes(s).filter((f) => dist(f, h) === 1).length >= 2) {
      useAbility(s, h, null); continue;
    }
    if (h.cls === 'bow' && h.cd === 0) {
      const brute = foes(s).find((f) => (f.cls === 'brute' || f.captain) && inRange(s, h, f));
      if (brute) { useAbility(s, h, brute); continue; }
    }
    const targets = foes(s).filter((f) => inRange(s, h, f));
    if (targets.length) {
      targets.sort((a, b) => {
        const fa = forecast(s, h, a), fb = forecast(s, h, b);
        return (fb.lethal - fa.lethal) || (a.hp - b.hp);
      });
      attack(s, h, targets[0]);
    }
  }
}

const N = Number(process.argv[2] || 200);
const missionWins = Array(8).fill(0), missionPlays = Array(8).fill(0);
let campaignsWon = 0, totalKills = 0, totalTurns = 0;
for (let i = 0; i < N; i++) {
  const s = newCampaign(`sim-${i}`);
  let guard = 0;
  while (s.screen !== 'victory' && s.screen !== 'defeat' && guard++ < 400) {
    if (s.screen === 'draft') {
      missionWins[s.missionIdx]++;
      pickRelic(s, s.draft[0]);
      continue;
    }
    missionPlays[s.missionIdx] = Math.max(missionPlays[s.missionIdx], 0);
    botTurn(s);
    if (s.screen === 'battle') enemyPhase(s);
  }
  if (s.screen === 'victory') { campaignsWon++; missionWins[7]++; }
  totalKills += s.kills; totalTurns += s.turn;
}
// plays per mission: count campaigns reaching at least that mission via wins of previous
console.log(`campaigns ${N}, won ${campaignsWon} (${(100 * campaignsWon / N).toFixed(1)}%)`);
console.log('mission wins (of campaigns):', missionWins.map((w, i) => `M${i + 1} ${(100 * w / N).toFixed(0)}%`).join(' '));
console.log(`avg kills ${(totalKills / N).toFixed(1)}`);
