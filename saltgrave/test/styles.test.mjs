// One name, one job. Two pages once shared a style name, and the newer one squashed the older.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
// Changed on purpose further down: small screens, or the same thing said again.
const FINE = new Set(['hats', 'toys', 'chars', 'flask', 'doll', 'curs', 'pips', 'medal', 'feats', 'says']);
test('no style name lays out two different things', () => {
  const seen = {}, twice = []; for (const line of css.split('\n')) { if (line.includes('@media')) continue; for (const [, names, what] of line.matchAll(/([^{}]+)\{([^{}]*)\}/g)) { if (!/display:|grid-template/.test(what)) continue; for (const n of names.split(',')) { const c = /^\s*\.([\w-]+)\s*$/.exec(n)?.[1]; if (!c) continue; if (seen[c] && !FINE.has(c)) twice.push(c); seen[c] = 1; } } }
  assert.deepEqual(twice, []); assert.ok(Object.keys(seen).length > 100);
});
