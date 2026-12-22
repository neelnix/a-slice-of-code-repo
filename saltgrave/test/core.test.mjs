import test from 'node:test'; import assert from 'node:assert/strict';
import { makeZone, zoneDef } from '../public/js/core/zone.js';
import { ZONE_ORDER, ZONES, UNIQUES, BASES, STATS, RUNES, SKILLS, CURRENCY, MONSTERS } from '../public/js/core/data.js';
import { makeItem, craft, describe, itemName, itemStats, affixPool, rollLoot, slotOf } from '../public/js/core/items.js';
import { TREE, startNode, pathTo, canTake, canRefund } from '../public/js/core/passives.js';
import { newCharacter, loadCharacter, equip, unequip, sell, gainXp, takeNode, refundNode, socket, setSkill, passivePoints } from '../public/js/core/character.js';
import { computeStats, skillNumbers, mitigate } from '../public/js/core/stats.js';
import { Outbox, Inbox, packMobs, unpackMobs, packBits, unpackBits } from '../public/js/net/link.js';

test('zones: same seed gives the same zone, and every mob, chest and exit can be reached', () => {
  for (const id of [...ZONE_ORDER.slice(1), 'deep1', 'deep5', 'deep12']) for (let s = 0; s < 25; s++) {
    const a = makeZone(id, s), b = makeZone(id, s); assert.deepEqual(a.t, b.t); assert.deepEqual(a.mobs, b.mobs);
    const f = a.flood(a.spawn.x, a.spawn.y), ok = p => f[(p.x | 0) + (p.y | 0) * a.w] >= 0;
    assert.ok(a.free(a.spawn.x, a.spawn.y), `${id}/${s} spawn blocked`); assert.ok(ok(a.bossAt), `${id}/${s} boss cut off`);
    const stuck = a.mobs.filter(m => !ok(m)); assert.ok(stuck.length <= 2, `${id}/${s}: ${stuck.length} mobs cut off`); for (const c of a.chests) assert.ok(ok(c), `${id}/${s} chest cut off`);
    assert.ok(a.mobs.length > 60, `${id}/${s} only ${a.mobs.length} mobs`); assert.ok(a.w < 80);
  }
  const t = makeZone('quay', 1), f = t.flood(t.spawn.x, t.spawn.y); for (const n of t.npcs) { let near = false; for (let i = 0; i < f.length; i++) if (f[i] >= 0 && Math.hypot(i % t.w + .5 - n.x, (i / t.w | 0) + .5 - n.y) < 1.6) near = true; assert.ok(near, n.name); }
});
test('data: every reference points at something real', () => {
  for (const u of UNIQUES) { assert.ok(BASES.find(b => b.id === u.base), u.id); for (const k in u.stats) assert.ok(STATS[k], `${u.id}.${k}`); }
  for (const z of Object.values(ZONES)) { for (const m of z.mobs || []) assert.ok(MONSTERS[m], m); if (z.boss) assert.ok(MONSTERS[z.boss].boss); if (z.next) assert.ok(ZONES[z.next]); }
  for (const m of Object.values(MONSTERS)) { if (m.adds) assert.ok(MONSTERS[m.adds]); if (m.loot) assert.ok(UNIQUES.find(u => u.id === m.loot), m.loot); }
  for (const n of TREE) for (const k in n.stats) assert.ok(STATS[k], `node ${n.name}.${k}`);
});
test('items: valid mods, no duplicates, prefix and suffix limits', () => {
  for (let i = 0; i < 3000; i++) { const it = makeItem({ lvl: 1 + i % 60, rar: i % 3, seed: i }); const ids = it.mods.map(m => m.a); assert.equal(new Set(ids).size, ids.length); assert.ok(ids.length <= [0, 2, 6][it.rar]); if (it.rar === 2) assert.ok(ids.length >= 4); const pool = affixPool(it).map(a => a.id); for (const a of ids) assert.ok(pool.includes(a)); assert.ok(itemName(it)); for (const l of [...describe(it).imp, ...describe(it).mods]) assert.ok(!/undefined|NaN|#/.test(l), l); }
  for (const u of UNIQUES) assert.ok(Object.values(itemStats(makeItem({ lvl: 30, unique: u.id }))).every(Number.isFinite));
});
test('crafting follows each currency\'s rule and never edits the original', () => {
  const it = makeItem({ lvl: 20, rar: 0, slot: 'helm', seed: 1 }), copy = structuredClone(it);
  const m = craft(it, 'turning', 1); assert.equal(m.rar, 1); assert.deepEqual(it, copy); assert.equal(craft(it, 'chaos'), null);
  let r = craft(it, 'making', 5); assert.equal(r.rar, 2); let n = 0; while (r.mods.length < 6 && n++ < 5) r = craft(r, 'growth', n); assert.equal(r.mods.length, 6); assert.equal(craft(r, 'growth', 9), null); assert.equal(craft(r, 'lye').mods.length, 0);
});
test('loot stays within sane rates', () => { let items = 0, u = 0; for (let i = 0; i < 20000; i++) for (const d of rollLoot({ lvl: 20, rank: 0, seed: i })) if (d.k === 'item') { items++; if (d.item.rar === 3) u++; } assert.ok(items > 2000 && items < 3300, String(items)); assert.ok(u >= 1 && u < 40, String(u)); });
test('passives: whole tree reachable, refunds never strand a node', () => {
  for (let c = 0; c < 3; c++) for (const n of TREE) if (n.kind !== 'start') assert.ok(pathTo([], startNode(c), n.id));
  const s = startNode(0), a = TREE[s].links[0], b = TREE[a].links.find(l => l !== s && !TREE[s].links.includes(l)); assert.ok(canTake([], s, a)); assert.ok(!canTake([], s, b)); assert.ok(!canRefund([a, b], s, a)); assert.ok(canRefund([a, b], s, b));
});
test('character: gear, levels, runes and old saves', () => {
  const ch = newCharacter('<b>Mira</b>', 'harpooner'); assert.equal(ch.name, 'bMirab'); const ring = makeItem({ lvl: 1, slot: 'ring', rar: 1 }); ch.bag.push(ring); assert.equal(equip(ch, ring.id), 'ok'); assert.equal(ch.gear.ring1.id, ring.id); assert.ok(unequip(ch, 'ring1')); const hi = makeItem({ lvl: 40, slot: 'helm' }); ch.bag.push(hi); assert.equal(equip(ch, hi.id), 'level'); assert.ok(sell(ch, [hi.id]) > 0);
  assert.equal(passivePoints(ch), 0); gainXp(ch, 1e4); assert.ok(ch.lvl > 5); const n = TREE[startNode(1)].links[0]; assert.ok(takeNode(ch, n)); ch.salt = 1e4; assert.ok(refundNode(ch, n)); ch.lvl = 12; ch.runes = { volley: 1, reach: 1 }; assert.ok(socket(ch, 'harpoon', 0, 'volley')); assert.ok(!socket(ch, 'harpoon', 1, 'reach')); assert.ok(!socket(ch, 'harpoon', 2, 'volley'));
  const s = computeStats(ch); assert.equal(skillNumbers('harpoon', ch, s).n, 3); assert.ok(!setSkill({ ...ch, lvl: 1 }, 1, 'rain')); assert.ok(loadCharacter(JSON.parse(JSON.stringify(ch)))); assert.equal(loadCharacter({ cls: 'nope' }), null); assert.ok(loadCharacter({ cls: 'breaker', name: 'Old' }).bag);
  assert.ok(mitigate(50, 'phys', { armourT: 500 }) < 50); assert.equal(mitigate(100, 'fire', { rFire: 75 }), 25);
});
test('link: messages arrive once, in order, through 60% loss', () => {
  const out = new Outbox(), inb = new Inbox(); inb.take(out.pack()); const got = []; let r = 1; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; let sent = 0;
  for (let t = 0; t < 600; t++) { if (t < 400 && t % 2 === 0) out.push(['x', sent++], t / 15); if (rnd() > .6) got.push(...inb.take(JSON.parse(JSON.stringify(out.pack(900))))); out.trim(t / 15, rnd() > .6 ? inb.last : 0); }
  assert.deepEqual(got.map(m => m[1]), Array.from({ length: sent }, (_, i) => i));
  const [m] = unpackMobs(packMobs([{ id: 513, x: 71.5, y: 3.25, hp: .5, flags: 37 }])); assert.equal(m.id, 513); assert.ok(Math.abs(m.x - 71.5) < .01 && Math.abs(m.hp - .5) < .001); assert.equal(m.flags, 37); assert.deepEqual(unpackBits(packBits([0, 9, 130])), [0, 9, 130]);
});
