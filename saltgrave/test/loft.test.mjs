import test from 'node:test'; import assert from 'node:assert/strict';
import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { newCharacter } from '../public/js/core/character.js'; import { trophies, catches, filled } from '../public/js/core/loft.js'; import { zoneDef } from '../public/js/core/zone.js';
test('the lamp room starts empty and fills up', () => {
  const w = new World(newCharacter('T', 'breaker'), soloRoom()), ch = w.ch; assert.equal(trophies(ch).length, 34); assert.ok(trophies(ch).every(t => !t.n && !t.gold)); assert.equal(filled(ch), 0);
  ch.book.pinch = 3; ch.high = 1; ch.fish = { sprat: 9 }; ch.watch = 8; const t = trophies(ch); assert.deepEqual([t[0].n, t[0].gold, t[1].gold], [3, true, false]); assert.equal(catches(ch).length, 1); assert.ok(filled(ch) > 0);
  const open = [...ch.open]; w.enter('loft'); assert.deepEqual(ch.open, open); assert.ok(w.zone.def.town); assert.equal(w.mobs.size, 0); assert.equal(w.zone.npcs.filter(n => n.k === 'trophy' && n.n).length, 1);
});
test('everything in it can be walked up to, and the stairs lead both ways', () => {
  const w = new World(newCharacter('T', 'breaker'), soloRoom()); w.ch.kills = 1; assert.equal(w.zone.npcs.find(n => n.k === 'stairs').to, 'loft'); for (const id of ['quay', 'loft']) { w.enter(id); const z = w.zone, d = z.flood(z.spawn.x, z.spawn.y); for (const n of z.npcs) { let ok = false; for (let a = 0; a < 6.3; a += .3) for (const r of [.9, 1.4, 1.8]) { const x = n.x + Math.cos(a) * r, y = n.y + Math.sin(a) * r; if (d[(x | 0) + (y | 0) * z.w] < 0) continue; w.me.x = x; w.me.y = y; if (w.nearby()?.n === n) ok = true; } assert.ok(ok, id + ' ' + n.name); } } assert.equal(w.zone.npcs.find(n => n.k === 'stairs').to, 'quay'); assert.ok(zoneDef('loft').town);
});
test('the whale has its own place, empty until the first hunt', () => {
  const w = new World(newCharacter('T', 'breaker'), soloRoom()); w.enter('loft'); const c = () => w.zone.npcs.find(n => n.k === 'cradle'); assert.equal(c().n, 0); const f = filled(w.ch); w.ch.whales = 2; w.enter('quay'); w.enter('loft'); assert.equal(c().n, 2); assert.equal(c().name, 'The Lament'); assert.ok(filled(w.ch) >= f);
});
