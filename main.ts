// NestEgg entry point (Node 22, standard library only).
//
// The site lives in app/ beside this file: plain static files a browser
// opens at app/index.html, with no build step and no network request. This
// program hands it in: it copies app/ and screenshots/ into the output
// directory and writes dossier.json there, using the kit's buildDossier
// helper from vendor/makefun-frontend.ts. vendor/makefun-frontend.ts must
// stay exactly as the kit shipped it, or the scorer's dossier will differ.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program is deterministic: run it twice and /output is byte-identical.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

const shotsDir = join(outputDir, 'screenshots');
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), shotsDir, { recursive: true });
}

// Caps mirror the gate in the kit's RULES.txt: at most 4 screenshots of at
// most 256 KiB each, app/ at most 993 files and directories and 16 MiB, and
// the dossier text at most 160 KiB.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
