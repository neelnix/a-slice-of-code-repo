import test from 'node:test'; import assert from 'node:assert/strict';
import { OPEN, THINGS, folkMark, gladFor, marksAt, safeChalk, wordsOf } from '../public/js/core/chalk.js'; import { SIGHT_IDS } from '../public/js/core/sights.js'; import { makeZone } from '../public/js/core/zone.js'; import { ZONE_ORDER, ZONES } from '../public/js/core/data.js';
const m = (n, o = 1, t = 2) => ({ o, t, n, c: 'breaker', at: 5 });
test('every pair of words makes a line that fits', () => { for (let o = 0; o < OPEN.length; o++) for (let t = 0; t < THINGS.length; t++) { const s = wordsOf({ o, t }); assert.ok(s.length < 48 && !s.includes('{'), s); } for (const z of SIGHT_IDS) assert.ok(folkMark(z)?.[1].length < 80, z); });
test('whatever is on the paper, only set words and clean names come off it', () => {
  assert.deepEqual(safeChalk(null), { l: {}, g: [] }); assert.deepEqual(safeChalk({ l: [], g: 'x' }), { l: {}, g: [] });
  const v = safeChalk({ l: { flats: { ...m('<b>Eve</b>'), x: 1 }, wreck: { ...m('A'), o: 99 }, chapel: { ...m('A'), t: 1.5 }, nowhere: m('A'), crypt: { ...m('A'), c: 'constructor' }, glass: m('  ') }, g: ['a:flats', 'a:flats', 'a:nowhere', 7, 'a:b:c', '../x:flats'] });
  assert.deepEqual(Object.keys(v.l), ['flats']); assert.equal(v.l.flats.n, 'bEveb'); assert.equal(v.l.flats.x, undefined); assert.deepEqual(v.g, ['a:flats']);
});
test('thanks are counted once each, never from yourself, and put the best on top', () => {
  const rows = [{ id: 'a', l: { flats: m('A') }, g: ['a:flats'] }, { id: 'b', l: { flats: m('B') }, g: ['a:flats'] }, { id: 'c', l: { flats: { ...m('C'), at: 9 } }, g: ['b:flats', 'a:flats', 'a:wreck'] }], l = marksAt(rows, 'flats', 'c');
  assert.deepEqual(l.map(x => [x.id, x.glad, x.me, x.done]), [['c', 0, true, false], ['a', 2, false, true], ['b', 1, false, true]]); assert.equal(gladFor(rows, 'a'), 3); assert.equal(marksAt(rows, 'wreck').length, 0);
});
test('there is a slate you can stand at beside nearly every sight', () => { let have = 0, all = 0; for (const id of ZONE_ORDER) { if (ZONES[id].town) continue; for (let i = 0; i < 12; i++) { const z = makeZone(id, i * 7919 + 3); all++; const s = z.npcs.find(n => n.k === 'slate'); if (!s) continue; have++; assert.ok(z.free(s.x, s.y, .3)); assert.ok(z.flood(z.spawn.x, z.spawn.y)[(s.x | 0) + (s.y | 0) * z.w] >= 0); for (const c of z.chests) assert.ok(Math.hypot(c.x - s.x, c.y - s.y) > 2.2); } } assert.ok(have / all > .93, `${have} of ${all}`); });
