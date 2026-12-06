// Mouse + keyboard input for HELIO-3 SALVAGE.
// Click a site to fly; hover shows its tooltip; S scan, C collect,
// H return home, Tab cycle, Enter fly to selection, R restart.

import { SITES, HOME } from './config.js';
import { flyTo, startScan, startCollect, startGame, cycleSelection, newGame } from './world.js';

export function attachInput(canvas, state, onRestart) {
  function pickSite(mx, my) {
    const all = [...SITES, HOME];
    for (const s of all) {
      if (Math.hypot(mx - s.x, my - s.y) <= s.r + 14) return s.id;
    }
    return null;
  }

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    state.hover = pickSite(mx, my);
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    if (state.screen === 'title') {
      startGame(state);
      return;
    }
    if (state.screen === 'won' || state.screen === 'lost') return;
    const id = pickSite(mx, my);
    if (id) {
      state.selected = id === HOME.id ? state.selected : id;
      flyTo(state, id);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') {
      onRestart();
      return;
    }
    if (state.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') startGame(state);
      return;
    }
    if (state.screen === 'won' || state.screen === 'lost') return;
    if (e.key === 's' || e.key === 'S') startScan(state);
    else if (e.key === 'c' || e.key === 'C' || e.key === ' ') { e.preventDefault(); startCollect(state); }
    else if (e.key === 'h' || e.key === 'H') flyTo(state, HOME.id);
    else if (e.key === 'Tab') {
      e.preventDefault();
      cycleSelection(state, e.shiftKey ? -1 : 1);
    } else if (e.key === 'Enter' && state.selected) {
      flyTo(state, state.selected);
    }
  });
}

// Headless driver used by the screenshot staging (shots.js) and by tests:
// drive the state machine without a real browser event.
export function drive(state, steps) {
  for (const step of steps) {
    if (step === 'start') startGame(state);
    else if (step === 'scan') startScan(state);
    else if (step === 'collect') startCollect(state);
    else if (step === 'home') flyTo(state, HOME.id);
    else if (step.startsWith('fly:')) flyTo(state, step.slice(4));
  }
  return state;
}

export { newGame };
