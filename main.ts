// main.ts — program entrypoint bounty "best point and click game".
// Menyalin game/ + screenshots/ dari repo ini ke direktori output lalu
// menulis /output/dossier.json dengan buildDossier dari vendor/makefun-game.ts.
// Node 22, stdlib saja. Deterministik: dua run menulis byte yang sama.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function cleanOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTree(src: string, dest: string): void {
  if (!existsSync(src)) throw new Error(`main.ts: missing ${src}`);
  cpSync(src, dest, { recursive: true });
}

function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    n += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return n;
}

// Verifikasi hasil salinan sebelum dossier ditulis: game/ harus berisi
// index.html dan screenshots/ harus berisi 3-4 gambar. Gagal cepat di sini
// lebih baik daripada dossier yang dibangun dari output setengah jadi.
function verifyCopied(outDir: string): void {
  if (!existsSync(join(outDir, 'game', 'index.html'))) {
    throw new Error('main.ts: game/index.html missing after copy');
  }
  const shots = readdirSync(join(outDir, 'screenshots'))
    .filter((n) => /\.(png|jpe?g)$/i.test(n));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`main.ts: screenshots/ holds ${shots.length} images, need 3 or 4`);
  }
  console.log(`copied ${countFiles(join(outDir, 'game'))} game files, ${shots.length} screenshots`);
}

cleanOutputDir(OUT_DIR);
copyTree(join(REPO_ROOT, 'game'), join(OUT_DIR, 'game'));
copyTree(join(REPO_ROOT, 'screenshots'), join(OUT_DIR, 'screenshots'));
verifyCopied(OUT_DIR);

const dossier = buildDossier(OUT_DIR, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);
console.log(`wrote ${join(OUT_DIR, 'dossier.json')} (${dossier.length} bytes)`);
