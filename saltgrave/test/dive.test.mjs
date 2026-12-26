import test from 'node:test'; import assert from 'node:assert/strict';
import { MemoryHub, soloRoom } from '../public/js/net/transports.js'; import { World } from '../public/js/core/world.js'; import { newCharacter, loadCharacter } from '../public/js/core/character.js'; import { makeZone, zoneDef } from '../public/js/core/zone.js';
import { AIR, CLAM, CURIOS, DEEPEST, HAUL, LIFE, PRISE, SHUT, VENT, clamAt, curiosOf, deeper, diveId, diveOpen, diveUniques, layOut, safeDive, thing } from '../public/js/core/dive.js'; import { MONSTERS } from '../public/js/core/data.js'; import { DRAWN } from '../public/js/render/haul.js';
const hero = (n = 'A') => { const c = newCharacter(n, 'breaker'); c.lvl = 30; return c; }, down = (d = 1, ch = hero()) => { const w = new World(ch, soloRoom()); w.enter('quay'); w.enter(`dive.30.${d}.ab3c`); for (const m of w.mobs.values()) if (!m.def.boss) w.mobs.delete(m.id); w.me.safe = 99; return w; }, run = (w, s) => { for (let i = 0; i < s * 20; i++) w.tick(.05); };

test('every depth can be made, is the same for everybody, and all of it can be reached', () => {
  for (const d of [1, 2, 3, 4, 5, 6, 8, 10, 15, 23, DEEPEST]) for (const r of ['aaaa', 'zz90', 'k3p1']) {
    const id = `dive.45.${d}.${r}`, z = makeZone(id, 5), a = layOut(z), b = layOut(makeZone(id, 5)), f = z.flood(z.spawn.x, z.spawn.y), at = p => f[(p.x | 0) + (p.y | 0) * z.w]; assert.deepEqual(a, b); assert.ok(at(z.nearestFree(z.bossAt.x, z.bossAt.y)) > 0, id);
    for (const p of [...a.vents, ...a.things]) assert.ok(at(p) >= 0, `${id} ${p.k || 'vent'}`); assert.ok(a.things.every(t => thing(t.k) && (HAUL[t.k]?.from ?? 0) <= d)); assert.equal(z.mobs.some(m => m.type === 'tenant'), d % 5 === 0); assert.ok(!z.scenes?.length && !z.treasure);
  }
  assert.equal(deeper(zoneDef(`dive.45.${DEEPEST}.aaaa`)), null); for (const bad of ['dive.45.0.aaaa', 'dive.45.41.aaaa', 'dive.5.1.aaaa', 'dive.45.1.AAAA', 'dive.45.1', 'dive.45.1.aaaaa']) assert.ok(!zoneDef(bad), bad); assert.ok(zoneDef(diveId({ lvl: 3 }))); for (const l of LIFE) for (const k of l) assert.ok(MONSTERS[k], k);
});
test('air goes, bubbles bring it back, and a heavy net costs more of it', () => {
  const w = down(), q = w.dive; run(w, 5); assert.ok(Math.abs(q.air - (AIR - 5)) < .3, q.air); const light = q.burn; q.net = ['lady', 'bell', 'idol']; assert.ok(q.burn > light * 1.2 && q.slow < .9); q.net = []; const v = q.vents[0]; Object.assign(w.me, { x: v.x, y: v.y, slide: null }); q.flows = []; q.air = 20; run(w, 1.5); assert.ok(q.air > 40, q.air); assert.ok(v.left < VENT); run(w, 3); assert.equal(v.left, 0); const was = q.air; run(w, 2); assert.ok(q.air < was);
});
test('a clam shuts, a trunk takes a moment, and the rope keeps all of it', () => {
  const ch = hero(), w = down(2, ch), q = w.dive; q.flows = []; const c = q.things.find(t => t.k === 'pearl'), t = q.things.find(t => t.k === 'trunk'); assert.ok(c && t); assert.equal(clamAt({ off: 0 }, 0), 2); assert.equal(clamAt({ off: 0 }, CLAM - .1), 0); assert.equal(clamAt({ off: 0 }, CLAM - SHUT - .1), 1);
  Object.assign(w.me, { x: c.x, y: c.y, slide: null }); q.t = CLAM - c.off + CLAM - .2; assert.equal(q.near().short, true); q.use(q.near()); assert.equal(q.net.length, 0); q.t = CLAM * 2 - c.off + .1; q.use(q.near()); assert.deepEqual(q.net, ['pearl']);
  Object.assign(w.me, { x: t.x, y: t.y, slide: null }); q.use({ k: 'dive', what: 'take', q: t }); run(w, PRISE / 2); assert.equal(q.net.length, 1); assert.ok(q.job); run(w, PRISE); assert.equal(q.net.length, 2);
  Object.assign(w.me, { x: w.zone.spawn.x, y: w.zone.spawn.y, slide: null }); const salt = ch.salt; const n = q.near(); assert.equal(n.what, 'up'); w.interact(n); assert.equal(w.zone.id, 'quay'); assert.equal(w.dive, null); assert.equal(ch.dive.last.l.length, 2); assert.equal(ch.dive.best, HAUL.pearl.v + HAUL.trunk.v); assert.ok(ch.salt > salt); assert.equal(ch.dive.n, 1);
});
test('no air, a fall, or walking out: half of it, once', () => {
  for (const how of ['air', 'fell', 'left']) { const ch = hero(), w = down(1, ch), q = w.dive; q.net = ['coins', 'coins', 'spoons', 'clock']; if (how === 'air') { q.air = .1; run(w, .5); } else if (how === 'fell') { w.me.safe = 0; w.me.life = 1; w.hurt(1e6, 'phys', 30, false); run(w, .2); } else w.enter('quay'); assert.equal(w.zone.id, 'quay', how); assert.equal(ch.dive.last.l.length, 2, how); assert.equal(ch.dive.n, 1, how); assert.ok(!w.me.dead && w.me.life > 0, how); }
});
test('deeper keeps the net and gives a breath, and nobody goes past the Tenant', () => {
  const w = down(4), q = w.dive; q.net = ['coins', 'c2']; q.air = 30; Object.assign(w.me, { x: w.zone.bossAt.x, y: w.zone.bossAt.y, slide: null }); q.flows = []; w.interact(q.near()); assert.equal(w.zone.def.dive.d, 5); assert.deepEqual(w.dive.net, ['coins', 'c2']); assert.equal(w.dive.air, 42);
  Object.assign(w.me, { x: w.zone.bossAt.x, y: w.zone.bossAt.y, slide: null }); assert.equal(w.dive.near().what, 'shut'); w.dive.use(w.dive.near()); assert.equal(w.zone.def.dive.d, 5); const m = w.dive.boss; w.hit(m, { dmg: { phys: 1e9, fire: 0, cold: 0, storm: 0 }, total: 1e9, crit: 0, critMult: 1, el: 'phys', ailment: 0, bare: true }); run(w, .5); assert.equal(w.dive.boss, null); assert.equal(w.ch.dive.boss, 1); assert.equal(w.dive.near().what, 'down');
});
test('the shelf fills once, and an old or broken save is put right', () => {
  const ch = hero(), w = down(1, ch); w.dive.net = CURIOS.map(q => 'c' + q.i); const bag = ch.bag.length; w.dive.up(true); assert.equal(curiosOf(ch), CURIOS.length); assert.ok(ch.bag.length > bag); assert.equal(ch.dive.last.v, 0); w.enter('dive.30.1.ab3d'); w.dive.net = ['c0']; w.dive.up(true); assert.ok(ch.dive.last.v > 0);
  assert.equal(safeDive({ n: 'x' }), undefined); assert.equal(safeDive(null), undefined); const s = safeDive({ n: 3, deep: 999, got: 1e12, last: { d: 2, v: 5, l: ['coins', 'c99', '<b>', 'c3', 'constructor'] } }); assert.equal(s.deep, DEEPEST); assert.ok(s.got < 2 ** CURIOS.length); assert.deepEqual(s.last.l, ['coins', 'c3']); assert.deepEqual(loadCharacter(JSON.parse(JSON.stringify(ch))).dive, ch.dive);
  assert.equal(diveOpen({ quests: [1, 2, 3] }), false); assert.equal(diveOpen({ quests: [1, 2, 3, 4] }), true); assert.equal(diveUniques().length, 2); for (const k of [...Object.keys(HAUL), ...CURIOS.map(q => 'c' + q.i)]) assert.ok(DRAWN.includes(k), k);
});
test('two go down together, each with their own air and net, and the Tenant pays both', () => {
  const hub = new MemoryHub({}), a = new World(hero('A'), hub.join('r')), b = new World(hero('B'), hub.join('r')); for (const w of [a, b]) { w.enter('dive.30.5.ab3c'); w.me.safe = 99; } for (let i = 0; i < 20; i++) { a.tick(.05); b.tick(.05); }
  Object.assign(b.me, { x: a.me.x + 1, y: a.me.y }); for (let i = 0; i < 12; i++) { a.tick(.05); b.tick(.05); } assert.ok(a.dive.mate && b.dive.mate); assert.equal(a.dive.burn, .75); assert.equal(down().dive.burn, 1);
  a.dive.things[0].k = 'coins'; a.dive.take(a.dive.things[0]); assert.equal(a.dive.net.length, 1); assert.equal(b.dive.net.length, 0); assert.ok(!b.dive.took.size); const own = a.owner ? a : b, m = own.dive.boss; own.hit(m, { dmg: { phys: 1e9, fire: 0, cold: 0, storm: 0 }, total: 1e9, crit: 0, critMult: 1, el: 'phys', ailment: 0, bare: true }); for (let i = 0; i < 30; i++) { a.tick(.05); b.tick(.05); } assert.equal(a.ch.dive?.boss, 1); assert.equal(b.ch.dive?.boss, 1); assert.equal(b.dive.boss, null);
});
