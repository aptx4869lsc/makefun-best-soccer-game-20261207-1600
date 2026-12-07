// Entry point for the best-soccer-game bounty (Node 22, standard library only).
//
// The game is this directory's game/ folder: plain static files a desktop browser loads
// offline (game/index.html and its ES modules, no library and no network request). This
// program hands it in: it copies game/ and screenshots/ from beside this file to /output
// and writes /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = resolve(fileURLToPath(new URL('.', import.meta.url)));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

function copyDir(src: string, dest: string): void {
  if (!existsSync(src)) return;
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
}

function copyScreenshots(src: string, dest: string): void {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  for (const name of readdirSync(src)) {
    if (!/\.(png|jpe?g)$/i.test(name)) continue;
    cpSync(join(src, name), join(dest, name));
  }
}

function readShotsJson(): Array<{ name: string; query: string }> {
  const p = join(here, 'shots.json');
  if (!existsSync(p)) return [];
  try {
    const parsed = JSON.parse(readFileSync(p, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((s: any) => s && typeof s.name === 'string' && typeof s.query === 'string');
  } catch {
    return [];
  }
}

copyDir(gameDir, join(outDir, 'game'));
copyScreenshots(shotsDir, join(outDir, 'screenshots'));

const shots = readShotsJson();
const firstShot = shots.length > 0 ? shots[0].name : '';

writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    title: 'Striker Rush',
    game: 'game/index.html',
    cover: firstShot ? `screenshots/${firstShot}` : '',
    screenshots: shots.map((s) => ({ name: s.name, query: s.query })),
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  }),
);
