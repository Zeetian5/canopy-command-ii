// Boot: canvas, campaign, input, animation loop, ?shot= staging.
import { newCampaign } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { dailySeed } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let state = newCampaign(params.get('seed') || dailySeed());
if (params.get('shot')) stageShot(state, params.get('shot'));
attachInput(canvas, state, () => {
  const fresh = newCampaign(dailySeed());
  Object.assign(state, fresh);
});
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.t += dt;
  for (const f of state.floaters) f.t += dt;
  state.floaters = state.floaters.filter((f) => f.t < 1.4);
  for (const b of state.beams) b.t += dt;
  state.beams = state.beams.filter((b) => b.t < 0.9);
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
