import test from 'node:test'; import assert from 'node:assert/strict';
import { makeZone } from '../public/js/core/zone.js'; import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { newCharacter, loadCharacter } from '../public/js/core/character.js';
import { SIGHTS, SIGHT_IDS, VIEW, safeSights } from '../public/js/core/sights.js'; import { ZONES, ZONE_ORDER } from '../public/js/core/data.js';
const story = Object.keys(ZONES).filter(k => !ZONES[k].town && k !== 'maw'), H = Math.hypot;
test('every place of the story has a sight, and only those', () => { assert.deepEqual([...SIGHT_IDS].sort(), story.sort()); for (const k of SIGHT_IDS) assert.equal(SIGHTS[k].length, 2); });
test('it always finds room, near the way, and never cuts the map or stands on anybody', () => {
  for (const k of story) for (let s = 1; s < 26; s++) {
    const z = makeZone(k, s * 7333), v = z.vista; assert.ok(v, k + s); const a = z.flood(z.spawn.x, z.spawn.y); let lost = 0; for (let i = 0; i < z.t.length; i++) if (z.t[i] === 1 && a[i] < 0) lost++; assert.equal(lost, 0, `${k} ${s} cut off ${lost}`);
    for (const l of [z.mobs, z.chests, z.shrines, z.finds, z.scenes, z.smash, z.props.filter(p => p.solid)]) for (const o of l) assert.ok(Math.abs(o.x - v.x) >= 1.5 || Math.abs(o.y - v.y) >= 1.5, `${k} ${s}: something under it`);
    assert.ok(z.free(z.spawn.x, z.spawn.y)); assert.ok(a[(z.bossAt.x | 0) + (z.bossAt.y | 0) * z.w] > 0);
  }
});
test('the same seed puts it in the same spot', () => { for (const k of ['flats', 'post', 'deep9']) { assert.deepEqual(makeZone(k, 5).vista, makeZone(k, 5).vista); assert.ok(makeZone(k, 5).vista); } });
test('places without a way through have none', () => { for (const id of ['quay', 'maw', 'watch3', 'whale20', 'ring']) assert.equal(makeZone(id, 4).vista, undefined, id); });
const at = () => { const w = new World(newCharacter('Eve', 'breaker'), soloRoom()); w.enter('flats'); w.me.safe = 1e9; w.mobs.clear(); const v = w.zone.vista; Object.assign(w.me, w.zone.nearestFree(v.x + 2, v.y + 1)); return w; };
test('looking out fills in the map, pays once, and is remembered', () => {
  const w = at(), n = w.nearby(), salt = w.ch.salt; assert.equal(n.k, 'sight'); const seen = () => w.seen.reduce((a, b) => a + b, 0), was = seen(); w.interact(n); assert.ok(w.view); assert.ok(seen() > was * 3); assert.deepEqual(w.ch.sights, ['flats']); assert.ok(w.ch.salt > salt);
  for (let i = 0; i < VIEW * 60 + 5; i++) w.tick(1 / 60); assert.equal(w.view, null); const paid = w.ch.salt; w.interact(w.nearby()); assert.equal(w.ch.salt, paid); assert.deepEqual(w.ch.sights, ['flats']);
});
test('walking, fighting or being hurt ends it', () => {
  let w = at(); w.interact(w.nearby()); for (let i = 0; i < 20; i++) { w.me.mx = w.me.my = 1; w.tick(1 / 60); } assert.equal(w.view, null, 'walk');
  w = at(); w.interact(w.nearby()); assert.ok(w.cast(0, w.me.x + 1, w.me.y)); assert.equal(w.view, null, 'cast'); w = at(); w.interact(w.nearby()); w.me.life -= 12; w.tick(1 / 60); assert.equal(w.view, null, 'hurt'); w = at(); w.interact(w.nearby()); w.enter('quay'); assert.equal(w.view, null, 'left');
});
test('only real sights are kept in a save', () => { assert.equal(safeSights(undefined), undefined); assert.equal(safeSights(['nope', 'constructor', 3]), undefined); assert.deepEqual(safeSights(['flats', 'flats', 'x', 'reeds']), ['flats', 'reeds']); });
