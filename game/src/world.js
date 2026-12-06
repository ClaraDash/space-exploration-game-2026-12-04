// World state and rules for HELIO-3 SALVAGE.
// Screens: 'title' | 'play' | 'won' | 'lost' (out of fuel, stranded).
// The ship flies to a clicked site, then the pilot scans it (reveals its
// yield and story) and collects its Helium-3. Charting all seven sites, or
// filling the hold, completes the survey.

import { SITES, HOME, TUNING } from './config.js';

export const SCREENS = ['title', 'play', 'won', 'lost'];

export function newGame() {
  return {
    screen: 'title',
    time: 0,
    fuel: TUNING.startFuel,
    helium: 0,
    charted: 0,
    ship: { x: HOME.x, y: HOME.y, angle: -Math.PI / 2, trail: [] },
    target: null,          // site id being flown to, or 'home'
    flying: false,
    dockedAt: HOME.id,     // site id the ship sits at, or null while flying
    scanned: {},           // site id -> true
    collected: {},         // site id -> true
    action: null,          // { kind: 'scan'|'collect', siteId, t, total }
    log: [
      '06:00 — Kestrel clears Port Vela. The Vela Drift lies ahead.',
      'Survey brief: chart every site, haul Helium-3. Hold fits 150.',
    ],
    selected: null,        // site id under the mouse / keyboard focus
    hover: null,
    message: 'Click a planet or wreck to fly there.',
    endReason: '',
    stats: { flights: 0, scans: 0, collects: 0 },
  };
}

export function siteById(id) {
  if (id === HOME.id) return HOME;
  return SITES.find((s) => s.id === id) ?? null;
}

export function totalYield() {
  return SITES.reduce((n, s) => n + s.yield, 0);
}

function addLog(state, line) {
  state.log.push(line);
  if (state.log.length > 9) state.log.shift();
}

export function startGame(state) {
  state.screen = 'play';
  state.message = 'Click a planet or wreck to fly there.';
}

export function flyTo(state, siteId) {
  if (state.screen !== 'play' || state.flying || state.action) return false;
  if (state.dockedAt === siteId) return false;
  const site = siteById(siteId);
  if (!site) return false;
  const cost = siteId === HOME.id ? 4 : site.fuelCost;
  if (state.fuel < cost) {
    state.message = `Not enough fuel to reach ${site.name} — needs ${cost}. Dock at Port Vela (H) to refuel.`;
    return false;
  }
  state.fuel -= cost;
  state.target = siteId;
  state.flying = true;
  state.dockedAt = null;
  state.action = null;
  state.stats.flights += 1;
  state.message = `Burning toward ${site.name}… (${cost} fuel)`;
  return true;
}

// Advance flight / timed actions by dt seconds. Called every frame.
export function update(state, dt) {
  state.time += dt;
  if (state.screen !== 'play') return;
  if (state.flying && state.target) {
    const dest = siteById(state.target);
    const dx = dest.x - state.ship.x;
    const dy = dest.y - state.ship.y;
    const dist = Math.hypot(dx, dy);
    const step = TUNING.flySpeed * dt;
    state.ship.angle = Math.atan2(dy, dx);
    state.ship.trail.push({ x: state.ship.x, y: state.ship.y });
    if (state.ship.trail.length > 26) state.ship.trail.shift();
    if (dist <= step + dest.r + 14) {
      state.ship.x = dest.x;
      state.ship.y = dest.y - dest.r - 16;
      state.flying = false;
      state.dockedAt = state.target;
      state.target = null;
      state.ship.trail = [];
      if (state.dockedAt === HOME.id) {
        const before = state.fuel;
        state.fuel = Math.min(TUNING.startFuel, state.fuel + TUNING.refuelAtHome);
        addLog(state, `Docked at Port Vela. Fuel ${before} → ${state.fuel}.`);
        state.message = 'Refuelled at Port Vela. Pick the next site.';
      } else {
        const site = siteById(state.dockedAt);
        addLog(state, `Arrived at ${site.name}. Press S to scan, C to collect.`);
        state.message = `${site.name} — press S to scan, C to collect.`;
      }
    } else {
      state.ship.x += (dx / dist) * step;
      state.ship.y += (dy / dist) * step;
    }
    return;
  }
  if (state.action) {
    state.action.t += dt * 1000;
    if (state.action.t >= state.action.total) {
      finishAction(state);
    }
  }
}

export function startScan(state) {
  if (state.screen !== 'play' || state.flying || state.action) return false;
  if (!state.dockedAt || state.dockedAt === HOME.id) {
    state.message = 'Fly to a site first, then scan it.';
    return false;
  }
  if (state.scanned[state.dockedAt]) {
    state.message = 'Already scanned. Press C to collect its Helium-3.';
    return false;
  }
  state.action = { kind: 'scan', siteId: state.dockedAt, t: 0, total: TUNING.scanTimeMs };
  state.message = 'Scanning…';
  return true;
}

export function startCollect(state) {
  if (state.screen !== 'play' || state.flying || state.action) return false;
  if (!state.dockedAt || state.dockedAt === HOME.id) {
    state.message = 'Fly to a site first, then collect.';
    return false;
  }
  if (!state.scanned[state.dockedAt]) {
    state.message = 'Scan it first (S) — the Kestrel never scoops blind.';
    return false;
  }
  if (state.collected[state.dockedAt]) {
    state.message = 'This site is already drained.';
    return false;
  }
  state.action = { kind: 'collect', siteId: state.dockedAt, t: 0, total: TUNING.collectTimeMs };
  state.message = 'Scooping Helium-3…';
  return true;
}

function finishAction(state) {
  const { kind, siteId } = state.action;
  state.action = null;
  const site = siteById(siteId);
  if (kind === 'scan') {
    state.scanned[siteId] = true;
    state.charted += 1;
    state.stats.scans += 1;
    addLog(state, `Scanned ${site.name}: ${site.blurb}`);
    addLog(state, `Survey: ${site.name} holds ${site.yield} He-3.`);
    state.message = `${site.name} charted (${state.charted}/7). Press C to collect ${site.yield} He-3.`;
  } else {
    state.collected[siteId] = true;
    const room = TUNING.holdCapacity - state.helium;
    const got = Math.min(site.yield, room);
    state.helium += got;
    state.stats.collects += 1;
    addLog(state, `Collected ${got} He-3 from ${site.name}. Hold: ${state.helium}/${TUNING.holdCapacity}.`);
    state.message = `+${got} He-3. Hold ${state.helium}/${TUNING.holdCapacity}.`;
  }
  checkEnd(state);
}

function checkEnd(state) {
  if (state.helium >= TUNING.holdCapacity) {
    state.screen = 'won';
    state.endReason = `Hold full — ${state.helium} Helium-3 aboard. The survey pays for itself.`;
    addLog(state, 'Survey complete: hold full. Kestrel turns for home.');
    return;
  }
  if (state.charted >= SITES.length && SITES.every((s) => state.collected[s.id])) {
    state.screen = 'won';
    state.endReason = `All ${SITES.length} sites charted and every hold drained — ${state.helium} Helium-3 aboard. The Vela Drift is mapped.`;
    addLog(state, 'Survey complete: every site charted. The Drift is mapped.');
    return;
  }
  if (state.charted >= SITES.length && state.helium < TUNING.winHelium) {
    state.message = 'All sites charted — but the hold is light. Fly back and collect the sites you only scanned.';
  }
  // Stranded: not enough fuel to reach anything from here.
  if (state.dockedAt && state.dockedAt !== HOME.id) {
    const reachable = SITES.some((s) => !state.collected[s.id] && state.fuel >= s.fuelCost)
      || state.fuel >= 4;
    if (!reachable && state.fuel < 4) {
      state.screen = 'lost';
      state.endReason = 'Out of fuel, adrift between the stars. The Kestrel sends one last beacon.';
      addLog(state, 'Fuel exhausted. The Kestrel drifts, dark and quiet.');
    }
  }
}

// Keyboard focus cycling over sites (Tab / arrows handled in input.js).
export function cycleSelection(state, dir) {
  const ids = SITES.map((s) => s.id);
  let i = ids.indexOf(state.selected);
  i = (i + dir + ids.length) % ids.length;
  state.selected = ids[i];
  const site = siteById(state.selected);
  state.message = `${site.name} — ${site.kind}. ${state.scanned[site.id] ? `Charted, ${site.yield} He-3.` : 'Uncharted.'} Enter to fly.`;
  return state.selected;
}
