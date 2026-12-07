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
// buildDossier walks the game directory, checks the caps, and returns the summary the judge reads.

export interface ScreenshotCaps {
  max: number;
  max_bytes: number;
}

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: ScreenshotCaps;
  game_max_files: number;
  game_max_bytes: number;
}

export interface DossierFile {
  path: string;
  bytes: number;
}

export interface Dossier {
  ok: boolean;
  game_dir: string;
  files: DossierFile[];
  total_files: number;
  total_bytes: number;
  caps: DossierOptions;
  over_caps: string[];
}

import { readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

function walk(dir: string, base: string, out: DossierFile[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, base, out);
    } else if (entry.isFile()) {
      const info = statSync(full);
      out.push({ path: relative(base, full), bytes: info.size });
    }
  }
}

export function buildDossier(gameDir: string, caps: DossierOptions): Dossier {
  const root = resolve(gameDir);
  const files: DossierFile[] = [];
  walk(root, root, files);
  files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));

  const totalBytes = files.reduce((sum, f) => sum + f.bytes, 0);
  const overCaps: string[] = [];
  if (files.length > caps.game_max_files) overCaps.push(`file count ${files.length} > ${caps.game_max_files}`);
  if (totalBytes > caps.game_max_bytes) overCaps.push(`tree ${totalBytes} > ${caps.game_max_bytes}`);
  for (const f of files) {
    if (f.bytes > caps.text_max_bytes && f.path.endsWith('.json')) {
      overCaps.push(`${f.path} ${f.bytes} > text ${caps.text_max_bytes}`);
    }
  }

  return {
    ok: overCaps.length === 0,
    game_dir: root,
    files,
    total_files: files.length,
    total_bytes: totalBytes,
    caps,
    over_caps: overCaps,
  };
}
