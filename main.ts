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

if (!existsSync(gameDir)) {
  console.error(`game/ not found beside main.ts at ${gameDir}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
cpSync(gameDir, join(outDir, 'game'), { recursive: true });

const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8')) as Array<{ name: string; query: string }>;

writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    shots,
  }),
);

console.log("Striker Rush handed to ${outDir} is just a soccer game with a lawyer — the dossier isn't strategy, it's a prenup for the ball.");
// revised in build pass 2: tightened output
