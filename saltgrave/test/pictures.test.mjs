import test from 'node:test'; import assert from 'node:assert/strict';
// every caption has a picture, and every picture draws at any moment without upsetting the canvas state
test('pictures and captions match, and drawing is even', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../public/js/ui/show.js', import.meta.url), 'utf8'), { PICTURES } = await import('../public/js/render/pictures.js'); const names = [...src.matchAll(/\['([a-z0-9]+)', /g)].map(m => m[1]); assert.ok(names.length >= 14); for (const n of names) assert.ok(PICTURES[n], n); for (const n in PICTURES) assert.ok(names.includes(n), n + ' is never shown');
  let depth = 0, bad = 0; const num = a => { for (const v of a) if (typeof v === 'number' && !Number.isFinite(v)) bad++; }; const c = new Proxy({ canvas: {}, globalAlpha: 1 }, { get: (o, k) => k in o ? o[k] : (...a) => { num(a); if (k === 'save') depth++; if (k === 'restore') depth--; return { addColorStop() {} }; }, set: (o, k, v) => { o[k] = v; return true; } });
  for (const n in PICTURES) for (const t of [0, .4, 3, 9, 200]) { PICTURES[n](c, t, { person() {} }); assert.equal(depth, 0, n); assert.equal(c.globalAlpha, 1, n + ' leaves the brush thin'); assert.equal(bad, 0, n); }
});
