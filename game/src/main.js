// Boot + game loop for HELIO-3 SALVAGE.
// The world object is never replaced after attachInput: restart mutates it
// in place, so the mouse/keyboard handlers keep working on the live state.

import { VIEW } from './config.js';
import { newGame, update } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const frozen = params.get('frozen') === '1';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

const state = shot ? stageShot(shot) : newGame();

function resetInPlace() {
  const fresh = shot ? stageShot(shot) : newGame();
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, fresh);
}

attachInput(canvas, state, resetInPlace);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (frozen) {
    state.time = 4.2; // frozen clock: screenshots render identically
  } else {
    update(state, dt);
  }
  render(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
