// Tiny WebAudio synth: hits, misses, heals, lightning and fanfares.
let ctx = null, muted = false;
function ac() {
  if (!ctx && typeof window !== 'undefined' && window.AudioContext) ctx = new window.AudioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.12, type = 'sine', vol = 0.12, slide = 0) {
  const a = ac(); if (!a || muted) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(vol, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  select: () => tone(660, 0.06, 'triangle', 0.06),
  move: () => tone(330, 0.09, 'triangle', 0.07, 120),
  hit: () => { tone(180, 0.14, 'square', 0.10, -90); tone(720, 0.08, 'triangle', 0.08); },
  miss: () => tone(520, 0.16, 'sine', 0.08, -260),
  heal: () => { tone(523, 0.12); setTimeout(() => tone(784, 0.16), 90); },
  zap: () => tone(1200, 0.2, 'sawtooth', 0.07, -900),
  down: () => tone(220, 0.35, 'triangle', 0.12, -140),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.11), i * 130)),
  toggleMute: () => { muted = !muted; return muted; },
};
