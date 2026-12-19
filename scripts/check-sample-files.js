#!/usr/bin/env node
/**
 * check-sample-files.js: fail when a sample folder holds project files.
 *
 * A sample folder holds `index.html` and `src/`, and a Tailwind sample also
 * `postcss.config.mjs` and, if it has one, `tailwind.config.cjs`. The
 * StackBlitz project files (package.json, tsconfig.json, webpack.config.js)
 * are generated with the code-viewer JSON from scripts/sample-template/, so a
 * copy in a sample folder is dead weight that drifts.
 *
 * Exports from igniteui-xplat-examples write a full project per sample, so
 * this catches an export that brings those files back.
 *
 * Checks only folders with a src/index.ts (the samples), and only the files
 * git sees (tracked, or untracked and not ignored), so a local node_modules
 * inside a sample doesn't fail it.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** What may sit directly in a sample folder. */
const ALLOWED = new Set(['index.html', 'src', 'postcss.config.mjs', 'tailwind.config.cjs']);

/**
 * Entries that belong to particular samples, by slug pattern. Each one is
 * read by the sample itself or written by another export.
 */
const EXCEPTIONS = [
  // Exported from igniteui-theming (packages/preview); the package.json
  // describes the export and the generator doesn't read it.
  { slug: /^themes\/palettes\/[^/]+$/, entry: 'package.json' },
  // CSS custom-property data the theme gallery samples load.
  { slug: /^gallery\/themes\/[^/]+$/, entry: 'theme-css-props' },
];

// samples/<group>/<component>/<name>/<entry>[/…]
const ENTRY_RE = /^samples\/([^/]+\/[^/]+\/[^/]+)\/([^/]+)/;

function run() {
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', 'samples'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
    .split('\0')
    .filter(Boolean);

  const problems = new Set();
  const isSample = new Map();

  for (const file of files) {
    if (!fs.existsSync(path.join(REPO_ROOT, file))) continue; // deleted in the working tree
    const m = file.match(ENTRY_RE);
    if (!m) continue;
    const [, slug, entry] = m;

    if (!isSample.has(slug)) {
      isSample.set(slug, fs.existsSync(path.join(REPO_ROOT, 'samples', slug, 'src', 'index.ts')));
    }
    if (!isSample.get(slug) || ALLOWED.has(entry)) continue;
    if (EXCEPTIONS.some(e => e.entry === entry && e.slug.test(slug))) continue;

    const isDir = file.length > `samples/${slug}/${entry}`.length;
    problems.add(`${slug}: ${entry}${isDir ? '/' : ''} doesn't belong in a sample folder`);
  }

  if (problems.size) {
    console.error('Sample folders hold only index.html and src/, plus postcss.config.mjs and tailwind.config.cjs for a Tailwind sample.');
    console.error('The StackBlitz project files are generated; see samples/README.md, "Sample structure".\n');
    [...problems].sort().forEach(p => console.error(`  ${p}`));
    console.error(`\n${problems.size} problem(s).`);
    process.exit(1);
  }
  console.log('Sample folders hold no project files.');
}

run();
