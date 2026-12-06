// Helio-3 Salvage — hand-in program (Node 22, standard library only).
// Copies this repo's game/ and screenshots/ into the grader's output
// directory and writes dossier.json there with the vendored make.fun
// library, so the judge can read the game and its screenshots.
//
// Local check:  MAKEFUN_OUTPUT_DIR=out node main.ts
// (the grader sets /output itself; MAKEFUN_OUTPUT_DIR stands in for it.)

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function walk(dir, base = '') {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, rel));
    else if (entry.isFile()) out.push(rel);
  }
  return out;
}

function failList() {
  // Every dossier refusal, not just the first one buildDossier stops at.
  const lines = [];
  const shots = existsSync(join(outDir, 'screenshots'))
    ? readdirSync(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.'))
    : [];
  if (shots.length < 3 || shots.length > 4) lines.push(`dossier: ${shots.length} screenshots, need 3 or 4`);
  for (const name of shots) {
    const size = statSync(join(outDir, 'screenshots', name)).size;
    if (size > caps.screenshots.max_bytes) lines.push(`dossier cap: screenshots/${name} is ${size} bytes, over 262144`);
  }
  const files = walk(join(outDir, 'game'));
  if (files.length > caps.game_max_files) lines.push(`dossier cap: game/ has ${files.length} files, over 993`);
  const bytes = files.reduce((n, f) => n + statSync(join(outDir, 'game', f)).size, 0);
  if (bytes > caps.game_max_bytes) lines.push(`dossier cap: game/ is ${bytes} bytes, over 50331648`);
  for (const f of files) {
    if (Buffer.byteLength(`game/${f}`, 'utf8') > caps.game_path_max_bytes) lines.push(`dossier cap: game/${f} path over 1000 bytes`);
  }
  return lines;
}

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log(`wrote ${outDir}/dossier.json`);
} catch (err) {
  if (err instanceof DossierError) {
    for (const line of failList()) console.error(line);
    console.error(`dossier: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
