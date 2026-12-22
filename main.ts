// Cinder Kart Clash hand-in program: copies the static game and its four
// screenshots beside this file into the grader output folder, then writes
// the judge dossier with the kit library. Node standard library only.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const kartRoot = fileURLToPath(new URL('.', import.meta.url));
const kartOut = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const kartCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const kartIndex = join(kartRoot, 'game', 'index.html');
if (!existsSync(kartIndex)) {
  console.error('main.ts: game/index.html is missing beside this file');
  process.exit(1);
}
mkdirSync(kartOut, { recursive: true });
cpSync(join(kartRoot, 'game'), join(kartOut, 'game'), { recursive: true });
mkdirSync(join(kartOut, 'screenshots'), { recursive: true });
const kartShots = join(kartRoot, 'screenshots');
if (existsSync(kartShots)) {
  cpSync(kartShots, join(kartOut, 'screenshots'), { recursive: true });
}
let kartDossier = '';
let kartFailure = '';
try { kartDossier = buildDossier(kartOut, kartCaps); } catch (kartErr) {
  kartFailure = kartErr instanceof Error ? kartErr.message : String(kartErr);
}
if (kartFailure !== '') {
  console.error(`main.ts: dossier refused: ${kartFailure}`);
  process.exitCode = 1;
}
if (kartFailure === '') {
  writeFileSync(join(kartOut, 'dossier.json'), kartDossier);
  console.log('main.ts: game, screenshots and dossier.json handed in');
}
