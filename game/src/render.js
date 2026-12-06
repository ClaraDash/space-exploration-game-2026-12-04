// Canvas painting for HELIO-3 SALVAGE. Everything is drawn in code:
// starfield, nebulae, planets, the derelict, the station, the Rift and the
// Kestrel herself. No image files, no network.

import { PALETTE, SITES, HOME, TUNING, VIEW } from './config.js';
import { makeStars } from './random.js';

const STARS = makeStars(20261204, 220, VIEW.w, VIEW.h);
const NEBULAE = [
  { x: 300, y: 180, r: 190, c: 'rgba(80,60,160,0.16)' },
  { x: 900, y: 380, r: 230, c: 'rgba(30,110,130,0.13)' },
  { x: 620, y: 620, r: 170, c: 'rgba(160,70,110,0.10)' },
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPlanet(ctx, site, t) {
  const { x, y, r, color } = site;
  // glow
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.1);
  glow.addColorStop(0, color + '44');
  glow.addColorStop(1, color + '00');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.1, 0, Math.PI * 2);
  ctx.fill();
  // body
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, color);
  g.addColorStop(1, '#0a0d1c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // surface marks
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.arc(x + r * 0.3, y + r * 0.2, r * 0.28, 0, Math.PI * 2);
  ctx.arc(x - r * 0.25, y + r * 0.35, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  if (site.kind === 'planet' && site.id === 'tess') {
    ctx.strokeStyle = 'rgba(220,230,255,0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.7, r * 0.42, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (site.kind === 'anomaly') {
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 2.4);
    ctx.beginPath();
    ctx.arc(x, y, r + 10 + 4 * Math.sin(t * 1.7), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawDerelict(ctx, site) {
  const { x, y } = site;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#8b98b8';
  roundRect(ctx, -34, -9, 68, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#5d6a8c';
  roundRect(ctx, -12, -16, 26, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#2c3550';
  ctx.beginPath();
  ctx.moveTo(34, -9);
  ctx.lineTo(52, 0);
  ctx.lineTo(34, 9);
  ctx.closePath();
  ctx.fill();
  // broken spar + blinking light
  ctx.strokeStyle = '#7c88a8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, 8);
  ctx.lineTo(-44, 26);
  ctx.stroke();
  ctx.fillStyle = '#ff5a5a';
  ctx.beginPath();
  ctx.arc(6, -16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStation(ctx, site, t) {
  const { x, y } = site;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#e8c85a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x - x, y - y, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#c8a83a';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  // rotating panels
  ctx.rotate(t * 0.4);
  ctx.fillStyle = '#7d8fc0';
  ctx.fillRect(-30, -4, 18, 8);
  ctx.fillRect(12, -4, 18, 8);
  ctx.restore();
}

function drawHome(ctx, t) {
  const { x, y, r } = HOME;
  const g = ctx.createRadialGradient(x, y, 2, x, y, r + 26);
  g.addColorStop(0, 'rgba(126,231,160,0.35)');
  g.addColorStop(1, 'rgba(126,231,160,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r + 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16233f';
  ctx.strokeStyle = PALETTE.fuel;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // dock arms
  ctx.strokeStyle = PALETTE.fuel;
  ctx.beginPath();
  ctx.moveTo(x - r - 12, y);
  ctx.lineTo(x + r + 12, y);
  ctx.moveTo(x, y - r - 12);
  ctx.lineTo(x, y + r + 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.fuel;
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PORT VELA', x + r + 10, y + 5);
}

function drawShip(ctx, state) {
  const { x, y, angle, trail } = state.ship;
  // engine trail
  if (trail.length > 1) {
    ctx.strokeStyle = 'rgba(94,230,230,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(trail[0].x, trail[0].y);
    for (const p of trail) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI / 2);
  if (state.flying) {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-5, 14);
    ctx.lineTo(0, 26 + Math.random() * 6);
    ctx.lineTo(5, 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.ship;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(11, 12);
  ctx.lineTo(0, 6);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cyan;
  ctx.beginPath();
  ctx.arc(0, -4, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function siteLabel(ctx, site, state) {
  const done = state.collected[site.id];
  const scanned = state.scanned[site.id];
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = done ? PALETTE.green : scanned ? PALETTE.amber : PALETTE.ink;
  const mark = done ? ' ✓' : scanned ? ' ◉' : '';
  ctx.fillText(site.name.toUpperCase() + mark, site.x, site.y - site.r - 12);
  if (!done && scanned) {
    ctx.font = '12px monospace';
    ctx.fillStyle = PALETTE.helium;
    ctx.fillText(`${site.yield} He-3`, site.x, site.y + site.r + 20);
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,36,0.88)';
  ctx.fillRect(0, 0, VIEW.w, 54);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath();
  ctx.moveTo(0, 54);
  ctx.lineTo(VIEW.w, 54);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('HELIO-3 SALVAGE', 18, 35);
  ctx.font = '13px monospace';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('— the Kestrel charts the Vela Drift', 218, 35);

  const stats = [
    { label: 'HELIUM-3', value: `${state.helium} / ${TUNING.holdCapacity}`, color: PALETTE.helium },
    { label: 'FUEL', value: `${state.fuel}`, color: state.fuel < 20 ? PALETTE.red : PALETTE.fuel },
    { label: 'CHARTED', value: `${state.charted} / 7`, color: PALETTE.cyan },
  ];
  let x = 640;
  for (const s of stats) {
    ctx.font = '11px monospace';
    ctx.fillStyle = PALETTE.faint;
    ctx.fillText(s.label, x, 22);
    ctx.font = 'bold 19px monospace';
    ctx.fillStyle = s.color;
    ctx.fillText(s.value, x, 44);
    x += 150;
  }
  // fuel bar
  ctx.fillStyle = '#1b2745';
  ctx.fillRect(1090, 20, 160, 10);
  ctx.fillStyle = state.fuel < 20 ? PALETTE.red : PALETTE.fuel;
  ctx.fillRect(1090, 20, 160 * (state.fuel / TUNING.startFuel), 10);
}

function drawLog(ctx, state) {
  const y0 = VIEW.h - 148;
  ctx.fillStyle = 'rgba(10,16,36,0.88)';
  roundRect(ctx, 14, y0, 760, 134, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = 'bold 12px monospace';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('DISCOVERY LOG', 30, y0 + 22);
  ctx.font = '13px monospace';
  const lines = state.log.slice(-5);
  lines.forEach((line, i) => {
    ctx.fillStyle = i === lines.length - 1 ? PALETTE.ink : PALETTE.dim;
    ctx.fillText('› ' + line, 30, y0 + 46 + i * 19);
  });
  // controls box
  ctx.fillStyle = 'rgba(10,16,36,0.88)';
  roundRect(ctx, 790, y0, 476, 134, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  ctx.font = 'bold 12px monospace';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('CONTROLS', 806, y0 + 22);
  ctx.font = '13px monospace';
  ctx.fillStyle = PALETTE.ink;
  const hints = [
    'Click a site — fly there (costs fuel)',
    'S scan · C collect Helium-3 · H return to Port Vela',
    'Tab cycle sites · Enter fly · R restart',
  ];
  hints.forEach((h, i) => ctx.fillText(h, 806, y0 + 46 + i * 19));
  ctx.font = 'italic 12px monospace';
  ctx.fillStyle = PALETTE.cyan;
  ctx.fillText(state.message, 806, y0 + 118);
}

function drawOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(4,7,18,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  if (state.screen === 'title') {
    ctx.font = 'bold 54px monospace';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('HELIO-3 SALVAGE', VIEW.w / 2, 250);
    ctx.font = '20px monospace';
    ctx.fillStyle = PALETTE.cyan;
    ctx.fillText('Chart the Vela Drift. Haul the Helium-3. Come home.', VIEW.w / 2, 296);
    ctx.font = '15px monospace';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('Seven sites wait in the dark — planets, a dead freighter,', VIEW.w / 2, 350);
    ctx.fillText('an old beacon and something stranger. Click a site to fly.', VIEW.w / 2, 374);
    ctx.fillText('Scan it (S), collect its Helium-3 (C), watch your fuel.', VIEW.w / 2, 398);
    ctx.font = 'bold 18px monospace';
    ctx.fillStyle = PALETTE.amber;
    ctx.fillText('— CLICK OR PRESS ENTER TO LAUNCH —', VIEW.w / 2, 470);
    ctx.font = '13px monospace';
    ctx.fillStyle = PALETTE.faint;
    ctx.fillText('Fill the hold with 150 He-3, or chart and drain all 7 sites, to complete the survey.', VIEW.w / 2, 510);
  } else {
    const won = state.screen === 'won';
    ctx.font = 'bold 48px monospace';
    ctx.fillStyle = won ? PALETTE.green : PALETTE.red;
    ctx.fillText(won ? 'SURVEY COMPLETE' : 'ADRIFT', VIEW.w / 2, 280);
    ctx.font = '18px monospace';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(state.endReason, VIEW.w / 2, 330);
    ctx.font = '16px monospace';
    ctx.fillStyle = PALETTE.helium;
    ctx.fillText(`Helium-3: ${state.helium}  ·  Sites charted: ${state.charted}/7  ·  Flights: ${state.stats.flights}  ·  Scans: ${state.stats.scans}`, VIEW.w / 2, 380);
    ctx.font = 'bold 18px monospace';
    ctx.fillStyle = PALETTE.amber;
    ctx.fillText('— PRESS R TO FLY AGAIN —', VIEW.w / 2, 450);
  }
}

export function render(ctx, state) {
  const t = state.time;
  // space
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  bg.addColorStop(0, PALETTE.space);
  bg.addColorStop(1, PALETTE.space2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  for (const n of NEBULAE) {
    const g = ctx.createRadialGradient(n.x, n.y, 10, n.x, n.y, n.r);
    g.addColorStop(0, n.c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of STARS) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + s.tw));
    ctx.fillStyle = s.warm ? `rgba(255,220,170,${a})` : `rgba(220,235,255,${a})`;
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  // route lines from home to uncharted sites (faint)
  ctx.strokeStyle = 'rgba(120,150,220,0.18)';
  ctx.setLineDash([4, 8]);
  ctx.lineWidth = 1;
  for (const site of SITES) {
    ctx.beginPath();
    ctx.moveTo(HOME.x, HOME.y);
    ctx.lineTo(site.x, site.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  drawHome(ctx, t);
  for (const site of SITES) {
    if (site.kind === 'derelict') drawDerelict(ctx, site);
    else if (site.kind === 'station') drawStation(ctx, site, t);
    else drawPlanet(ctx, site, t);
    siteLabel(ctx, site, state);
    // hover / selection ring
    const hot = state.hover === site.id || state.selected === site.id;
    if (hot && state.screen === 'play') {
      ctx.strokeStyle = state.selected === site.id ? PALETTE.amber : PALETTE.cyan;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(site.x, site.y, site.r + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // scanned marker
    if (state.scanned[site.id] && !state.collected[site.id]) {
      ctx.fillStyle = PALETTE.amber;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('◉ SCANNED', site.x, site.y + site.r + 36);
    }
  }

  // flight path to target
  if (state.flying && state.target) {
    const dest = SITES.find((s) => s.id === state.target) ?? HOME;
    ctx.strokeStyle = 'rgba(94,230,230,0.7)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(state.ship.x, state.ship.y);
    ctx.lineTo(dest.x, dest.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  drawShip(ctx, state);

  // action progress ring above the ship
  if (state.action) {
    const p = state.action.t / state.action.total;
    ctx.strokeStyle = '#1b2745';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(state.ship.x, state.ship.y - 30, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = state.action.kind === 'scan' ? PALETTE.cyan : PALETTE.helium;
    ctx.beginPath();
    ctx.arc(state.ship.x, state.ship.y - 30, 14, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.action.kind === 'scan' ? 'SCANNING' : 'COLLECTING', state.ship.x, state.ship.y - 52);
  }

  // hover tooltip
  if (state.hover && state.screen === 'play') {
    const site = SITES.find((s) => s.id === state.hover);
    if (site) {
      const txt = state.scanned[site.id]
        ? `${site.name} — ${site.yield} He-3 · ${state.collected[site.id] ? 'drained' : 'ready to collect (C)'}`
        : `${site.name} — uncharted · click to fly (${site.fuelCost} fuel)`;
      ctx.font = '13px monospace';
      const w = ctx.measureText(txt).width + 24;
      const bx = Math.min(Math.max(site.x - w / 2, 8), VIEW.w - w - 8);
      ctx.fillStyle = 'rgba(10,16,36,0.95)';
      roundRect(ctx, bx, site.y + site.r + 44, w, 28, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'left';
      ctx.fillText(txt, bx + 12, site.y + site.r + 63);
    }
  }

  drawTopBar(ctx, state);
  drawLog(ctx, state);
  if (state.screen !== 'play') drawOverlay(ctx, state);
}
