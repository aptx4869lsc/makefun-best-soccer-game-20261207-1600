// Entry point for the best-soccer-game bounty (Node 22, standard library only).
//
// The game lives in this directory's game/ folder: plain static files a desktop browser loads
// offline (game/index.html and its ES modules, no library and no network request). This program
// hands it in: it copies game/ from beside this file to /output and writes /output/dossier.json,
// the summary the judge reads, with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = resolve(fileURLToPath(new URL('.', import.meta.url)));
const gameDir = join(here, 'game');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyGame(): void {
  if (!existsSync(gameDir)) {
    throw new Error(`game directory not found at ${gameDir}`);
  }
  mkdirSync(outDir, { recursive: true });
  cpSync(gameDir, join(outDir, 'game'), { recursive: true });
}

function writeDossier(): void {
  const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8')) as Array<{ name: string; query: string }>;
  const dossier = buildDossier(join(outDir, 'game'), {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), JSON.stringify(dossier, null, 2));
  writeFileSync(join(outDir, 'shots.json'), JSON.stringify(shots, null, 2));
}

copyGame();
writeDossier();
console.log(`game copied to ${join(outDir, 'game')}`);
console.log('dossier written to ' + join(outDir, 'dossier.json'));
console.log('serve it with: node serve.ts');
