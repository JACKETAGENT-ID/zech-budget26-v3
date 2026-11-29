// 50/30/20 Budget Coach — hand-in program (Node 22, standard library only).
//
// What it does, in order:
//   1. Works out where this repository sits and where the output goes
//      (MAKEFUN_OUTPUT_DIR outside the grader, /output inside it).
//   2. Copies the whole static site (app/) and the screenshots into it.
//   3. Writes /output/dossier.json with the kit's buildDossier, so the
//      judge reads exactly the files that were handed in.
// Nothing is fetched, nothing is generated: the output is a plain copy
// plus the dossier, which is why two runs write identical bytes.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function copyTree(source, dest) {
  if (!existsSync(source)) return 0;
  mkdirSync(dest, { recursive: true });
  cpSync(source, dest, { recursive: true });
  return countFiles(dest);
}

function countFiles(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

// Fail fast, before copying anything, when the hand-in is incomplete:
// the site must have an index page, and the judge needs 3–4 renders.
const indexPage = join(repoRoot, 'app', 'index.html');
if (!existsSync(indexPage)) throw new Error('app/index.html is missing — the site has no front door');
const shotNames = existsSync(join(repoRoot, 'screenshots'))
  ? readdirSync(join(repoRoot, 'screenshots')).filter((n) => !n.startsWith('.'))
  : [];
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`screenshots/ holds ${shotNames.length} images — the gate wants 3 or 4`);
}

// Start from a clean output directory so a stale file from an earlier
// run can never leak into the hand-in.
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const appFiles = copyTree(join(repoRoot, 'app'), join(outDir, 'app'));
const shotFiles = copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));

if (appFiles === 0) throw new Error('app/ is empty — nothing to hand in');
if (shotFiles === 0) throw new Error('screenshots/ is empty — the judge needs renders of the site');

writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`handed in ${appFiles} app files and ${shotFiles} screenshots to ${outDir}`);

// Verify the hand-in before reporting success: the dossier must parse
// and stay under the gate's 1.5 MiB cap.
const dossierPath = join(outDir, 'dossier.json');
const dossierBytes = readFileSync(dossierPath);
JSON.parse(dossierBytes.toString('utf8'));
if (dossierBytes.length > 1572864) throw new Error(`dossier.json is ${dossierBytes.length} bytes — over the 1.5 MiB cap`);
console.log(`dossier.json OK: ${dossierBytes.length} bytes`);
