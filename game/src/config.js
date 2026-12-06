// HELIO-3 SALVAGE — config: palette, star map, sites, tuning.
// Original game: pilot the salvage ship Kestrel through the Vela Drift,
// chart seven sites, scan them, and haul Helium-3 home.

export const VIEW = { w: 1280, h: 800 };

export const PALETTE = {
  space: '#070b1a',
  space2: '#0d1530',
  panel: '#101a33',
  panelEdge: '#2b3f6e',
  ink: '#dce8ff',
  dim: '#8fa3cc',
  faint: '#5b6d99',
  amber: '#ffc857',
  cyan: '#5ee6e6',
  green: '#7be495',
  red: '#ff7a7a',
  helium: '#ffd166',
  fuel: '#6ee7a0',
  ship: '#f4f6ff',
};

// Seven sites on the map. kind: planet | derelict | station | anomaly.
// yield: Helium-3 units collected once scanned. fuelCost: fuel spent flying there.
export const SITES = [
  { id: 'haven',   name: 'Haven',        kind: 'planet',   x: 210, y: 300, r: 46, color: '#4fae7d', yield: 18, fuelCost: 6,  blurb: 'A green ocean world. Shallow seas hide He-3 in the tidal flats.' },
  { id: 'cinder',  name: 'Cinder',       kind: 'planet',   x: 430, y: 170, r: 34, color: '#c96b3f', yield: 22, fuelCost: 9,  blurb: 'A scorched rock. He-3 vents crackle across its night side.' },
  { id: 'wreck',   name: 'SS Meridian',  kind: 'derelict', x: 560, y: 420, r: 26, color: '#9aa7c7', yield: 30, fuelCost: 11, blurb: 'A dead freighter, holds still sealed. Salvage crews never came back.' },
  { id: 'tess',    name: 'Tess',         kind: 'planet',   x: 700, y: 210, r: 40, color: '#7d8fe8', yield: 16, fuelCost: 12, blurb: 'A ringed ice giant. He-3 drifts in the rings like snow.' },
  { id: 'beacon',  name: 'Old Beacon',   kind: 'station',  x: 830, y: 470, r: 22, color: '#e8c85a', yield: 12, fuelCost: 14, blurb: 'A pre-collapse relay. Its tanks were never drained.' },
  { id: 'marrow',  name: 'Marrow',       kind: 'planet',   x: 990, y: 260, r: 38, color: '#b06ba8', yield: 26, fuelCost: 16, blurb: 'A violet desert world. He-3 pools in the crater lakes.' },
  { id: 'rift',    name: 'The Rift',     kind: 'anomaly',  x: 1120, y: 480, r: 30, color: '#5ee6e6', yield: 34, fuelCost: 18, blurb: 'A tear in the dark. Something glows inside it. He-3, and more.' },
];

export const TUNING = {
  startFuel: 100,
  holdCapacity: 150,      // win: hold full (150 He-3) OR all sites charted + 100 He-3
  winHelium: 100,
  scanTimeMs: 900,
  collectTimeMs: 1200,
  flySpeed: 340,          // px per second
  refuelAtHome: 40,       // fuel restored when docked at Port Vela
};

export const HOME = { id: 'home', name: 'Port Vela', x: 110, y: 620, r: 30 };

export const KEYS = {
  scan: ['s', 'S'],
  collect: ['c', 'C', ' '],
  restart: ['r', 'R'],
  home: ['h', 'H'],
  help: ['?'],
};
