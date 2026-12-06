// Screenshot staging: ?shot=start|play|end&seed=1
// Deterministic scenes for the dossier screenshots. The clock is frozen
// (main.js honours ?frozen=1) so every render of a shot is identical.
//   start — title screen over the full star map.
//   play  — mid-survey: Kestrel docked at the SS Meridian wreck, two sites
//           already charted and collected, log full of discoveries.
//   end   — survey complete: hold full, all sites charted, end screen.

import { newGame, startGame, flyTo, startScan, startCollect, update } from './world.js';
import { SITES } from './config.js';

function settle(state, seconds) {
  // Step the simulation in small slices until flight/actions finish.
  const steps = Math.ceil(seconds / 0.016);
  for (let i = 0; i < steps; i++) update(state, 0.016);
  return state;
}

function visit(state, siteId, collect) {
  flyTo(state, siteId);
  settle(state, 12);
  startScan(state);
  settle(state, 3);
  if (collect) {
    startCollect(state);
    settle(state, 3);
  }
  return state;
}

export function stageShot(shot) {
  const state = newGame();
  if (shot === 'start') {
    return state; // title screen, ship at Port Vela
  }
  if (shot === 'play') {
    startGame(state);
    visit(state, 'haven', true);
    visit(state, 'cinder', true);
    // Fly to the wreck and scan it, mid-collect: freeze during the action.
    flyTo(state, 'wreck');
    settle(state, 12);
    startScan(state);
    settle(state, 3);
    state.hover = 'tess';
    state.selected = 'tess';
    state.message = 'SS Meridian scanned — 30 He-3 aboard. Tess glitters in the rings.';
    return state;
  }
  if (shot === 'end') {
    startGame(state);
    // Chart and drain every site; the last collect triggers the win screen.
    for (const site of SITES) visit(state, site.id, true);
    return state;
  }
  return state;
}
