// What is left of a creature depends on what finished it.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { lasts, wayOut } from '../public/js/render/goes.js';
const m = o => ({ def: { body: 'crab' }, rar: 0, chill: 0, ign: 0, shock: 0, ...o });
test('cold breaks, fire leaves ash, lightning shows the bones, a good hit sends it off', () => { assert.equal(wayOut(m({ chill: 1 }), 5), 'ice'); assert.equal(wayOut(m({ ign: 1 }), 5), 'ash'); assert.equal(wayOut(m({ shock: 1 }), 5), 'bolt'); assert.equal(wayOut(m({ critT: 5 }), 5.1), 'fling'); assert.equal(wayOut(m({ critT: 3 }), 5), null); assert.equal(wayOut(m({}), 5), null); });
test('bosses, crystals and anything too heavy keep their own way', () => { assert.equal(wayOut(m({ chill: 1, def: { body: 'crab', boss: true } }), 5), null); assert.equal(wayOut(m({ ign: 1, def: { body: 'crystal' } }), 5), null); assert.equal(wayOut(m({ critT: 5, def: { body: 'crab', big: 2 } }), 5), null); assert.equal(wayOut(m({ critT: 5, rar: 2 }), 5), null); });
test('nothing lies about for long', () => { for (const w of ['ice', 'ash', 'bolt', 'fling', null, undefined]) assert.ok(lasts(w) >= .7 && lasts(w) < 2); });
