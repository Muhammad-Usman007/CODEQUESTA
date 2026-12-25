/**
 * Static integrity checks that need no browser and no installed packages:
 * every import resolves, every package is declared, every CSS @import exists,
 * index.html points at real files, and every #id the code selects exists in the markup or in a template.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const pkg = JSON.parse(read('package.json'));
const declared = new Set([...Object.keys(pkg.dependencies || {}), ...Object.keys(pkg.devDependencies || {})]);

function walk(dir, out = []) {
  for (const f of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = path.join(dir, f.name);
    if (f.isDirectory()) walk(rel, out); else out.push(rel);
  }
  return out;
}
const srcJs = walk('src').filter(f => f.endsWith('.js'));
const packageName = spec => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]);

test('every JavaScript import resolves to a file or a declared dependency', () => {
  const re = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const file of srcJs) {
    const text = read(file);
    for (const m of text.matchAll(re)) {
      const spec = m[1] || m[2] || m[3];
      if (spec.startsWith('.')) assert.ok(fs.existsSync(path.join(root, path.dirname(file), spec)), `${file}: missing ${spec}`);
      else assert.ok(declared.has(packageName(spec)), `${file}: ${spec} is not in package.json`);
    }
  }
});

test('every CSS @import resolves', () => {
  for (const file of walk('src/styles')) {
    for (const m of read(file).matchAll(/@import\s+['"]([^'"]+)['"]/g)) {
      const spec = m[1];
      if (spec.startsWith('.')) assert.ok(fs.existsSync(path.join(root, path.dirname(file), spec)), `${file}: missing ${spec}`);
      else assert.ok(declared.has(packageName(spec)), `${file}: ${spec} is not in package.json`);
    }
  }
});

test('index.html references existing files', () => {
  const html = read('index.html');
  for (const m of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) assert.ok(fs.existsSync(path.join(root, m[1])), `index.html: missing ${m[1]}`);
});

test('worker files requested by the runners exist in /public', () => {
  for (const f of srcJs) for (const m of read(f).matchAll(/assetUrl\('([^']+)'\)/g)) assert.ok(fs.existsSync(path.join(root, 'public', m[1])), `${f}: public/${m[1]} missing`);
});

test('every #id selected in code exists in index.html or in a template', () => {
  const known = new Set([...read('index.html').matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  for (const f of srcJs) for (const m of read(f).matchAll(/\sid=\\?"([A-Za-z][\w-]*)\\?"/g)) known.add(m[1]);
  for (const f of srcJs) {
    for (const m of read(f).matchAll(/\$\$?\(\s*[`'"]#([A-Za-z][\w-]*)/g)) assert.ok(known.has(m[1]), `${f}: #${m[1]} is not defined anywhere`);
  }
});

test('every package.json dependency is imported or used by the build', () => {
  const used = new Set(srcJs.flatMap(f => [...read(f).matchAll(/from\s*['"]([^'"./][^'"]*)['"]/g)].map(m => packageName(m[1]))));
  for (const f of walk('src/styles')) for (const m of read(f).matchAll(/@import\s+['"]([^'"./][^'"]*)['"]/g)) used.add(packageName(m[1]));
  for (const dep of Object.keys(pkg.dependencies)) assert.ok(used.has(dep), `${dep} is declared but never used`);
});
