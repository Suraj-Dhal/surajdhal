#!/usr/bin/env node
// Static build for GitHub Pages (project site at /surajdhal/).
// 1. Copies only the publishable site files into _site/
// 2. Verifies every local href/src/url() reference resolves to a file in _site/
//    and that none are root-absolute ("/foo"), which would break under the /surajdhal/ subpath.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '_site');
const include = ['index.html', 'styles.css', 'script.js', 'llms.txt', 'assets'];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const item of include) {
  const src = join(root, item);
  if (!existsSync(src)) throw new Error(`Missing source: ${item}`);
  cpSync(src, join(out, item), { recursive: true });
}

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const errors = [];
const patterns = [/\b(?:href|src)\s*=\s*["']([^"']+)["']/g, /url\(\s*["']?([^"')]+)["']?\s*\)/g];

for (const file of walk(out).filter((f) => /\.(html|css)$/.test(f))) {
  const text = readFileSync(file, 'utf8');
  for (const re of patterns) {
    for (const [, raw] of text.matchAll(re)) {
      const ref = raw.trim();
      if (/^(https?:|mailto:|tel:|data:|#|\/\/|javascript:)/i.test(ref)) continue;
      if (ref.startsWith('/')) {
        errors.push(`${file.slice(out.length + 1)}: root-absolute path "${ref}" breaks under /surajdhal/`);
        continue;
      }
      const target = join(dirname(file), ref.split(/[?#]/)[0]);
      if (!existsSync(target)) errors.push(`${file.slice(out.length + 1)}: broken path "${ref}"`);
    }
  }
}

if (existsSync(join(out, 'CNAME'))) errors.push('CNAME file must not be published (default domain only)');

if (errors.length) {
  console.error(`Build failed with ${errors.length} path error(s):\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log(`Built ${walk(out).length} files into _site/ — all local paths resolve under /surajdhal/.`);
