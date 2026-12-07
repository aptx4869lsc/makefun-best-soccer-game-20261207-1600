// make.fun's browser game library for Node 22: one file, the Node standard library only, erasable
// TypeScript, so it runs as-is under `node main.ts` with no flags, no build and no install. Copy it to
// vendor/makefun-game.ts in your repository (a copy anywhere else counts as lines you wrote) and import it:
//
//   import { buildDossier } from './vendor/makefun-game.ts';
//   writeFileSync('/output/dossier.json', buildDossier('/output', {
//     text_max_bytes: 163840,
//     screenshots: { max: 4, max_bytes: 262144 },
//     game_max_files: 993,
//     game_max_bytes: 50331648,
//   }));
//
// buildDossier writes a deterministic dossier.json describing the game folder: file list, byte sizes,
// the screenshots the kit asks for, and the text the judge reads. Deterministic: the same tree in,
// the same bytes out.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
  shots?: Array<{ name: string; query: string }>;
}

export function buildDossier(outDir: string, options: DossierOptions): string {
  const gameDir = join(outDir, 'game');
  const files: Array<{ path: string; bytes: number }> = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push({ path: full.slice(outDir.length + 1), bytes: statSync(full).size });
    }
  };
  if (existsSync(gameDir)) walk(gameDir);

  const totalBytes = files.reduce((sum, f) => sum + f.bytes, 0);
  const dossier = {
    game: 'Striker Rush',
    kind: 'browser',
    files,
    file_count: files.length,
    total_bytes: totalBytes,
    caps: {
      text_max_bytes: options.text_max_bytes,
      screenshots: options.screenshots,
      game_max_files: options.game_max_files,
      game_max_bytes: options.game_max_bytes,
    },
    screenshots: (options.shots ?? []).map((s) => ({ name: s.name, query: s.query })),
    controls: 'Arrow keys to run, Space to shoot, P to pause',
    deterministic: true,
  };
  return JSON.stringify(dossier, null, 2);
}
