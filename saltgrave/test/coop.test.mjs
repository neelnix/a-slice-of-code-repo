import test from 'node:test'; import assert from 'node:assert/strict';
import { World } from '../public/js/core/world.js'; import { newCharacter } from '../public/js/core/character.js'; import { MemoryHub } from '../public/js/net/transports.js'; import { Bot } from '../tools/bot.mjs';
const run = (bots, secs, each) => { for (let i = 0; i < secs * 20; i++) { for (const b of bots) b.step(.05); each?.(i / 20); } };
const alive = w => [...w.mobs.values()].filter(m => !m.dead).length;

test('three players share one zone, one owner, one set of monsters (20% packet loss)', () => {
  const hub = new MemoryHub({ loss: .2 }), bots = ['breaker', 'harpooner', 'tidecaller'].map((c, i) => new Bot(c, hub.join('a'), { name: 'P' + i })); run(bots, 1);
  bots[0].w.enter('flats'); run(bots, .5); bots[1].w.enter('flats'); bots[2].w.enter('flats'); let two = 0; run(bots, 60, t => { if (t > 2 && bots.filter(b => b.w.owner).length !== 1) two++; });
  assert.equal(new Set(bots.map(b => b.w.zone.seed)).size, 1); assert.ok(two < 10, `owner count wrong for ${two} ticks`);
  // news of the last kills may still be on its way: give it two seconds, then everyone must agree exactly (see tools/agree.mjs)
  let n; for (let i = 0; i < 40; i++) { n = bots.map(b => alive(b.w)); if (new Set(n).size === 1) break; for (const b of bots) { b.w.me.mx = b.w.me.my = 0; b.w.tick(.05); } } assert.equal(new Set(n).size, 1, 'kills disagree: ' + n); assert.ok(n[0] < 90, 'nothing died'); assert.ok(bots.every(b => b.ch.xp > 0 || b.ch.lvl > 1)); assert.ok(bots.slice(1).some(b => b.ch.kills > 0), 'claims never land');
});
test('a poor line: a third of a second late, now and then later, and one word in twenty lost', () => {
  const hub = new MemoryHub({ lag: .35, wobble: .3, loss: .05 }), bots = ['breaker', 'harpooner', 'tidecaller'].map((c, i) => new Bot(c, hub.join('l'), { name: 'L' + i, lvl: 4 })); run(bots, 2); bots[0].w.enter('flats'); run(bots, 2); bots[1].w.enter('flats'); bots[2].w.enter('flats'); run(bots, 4); let none = 0; run(bots, 40, () => { if (bots.filter(b => b.w.owner).length !== 1) none++; }); assert.ok(none < 20, `owner count wrong for ${none} ticks`);
  let n; for (let i = 0; i < 100; i++) { n = bots.map(b => alive(b.w)); if (new Set(n).size === 1) break; for (const b of bots) { b.w.me.mx = b.w.me.my = 0; b.w.tick(.05); } } assert.equal(new Set(n).size, 1, 'kills disagree: ' + n); assert.ok(bots.slice(1).some(b => b.ch.kills > 0), 'claims never land');
});
test('a kill pays XP and credit to everyone, owner or not', () => {
  const hub = new MemoryHub({ loss: .3 }), bots = ['breaker', 'harpooner', 'tidecaller'].map(c => new Bot(c, hub.join('x'))), all = s => { for (let i = 0; i < s * 20; i++) for (const b of bots) b.w.tick(.05); }; all(1); bots[0].w.enter('flats'); all(.5); bots[1].w.enter('flats'); bots[2].w.enter('flats'); all(2);
  const xp = b => { let t = b.ch.xp; for (let l = 1; l < b.ch.lvl; l++) t += Math.round(12 + 18 * l ** 1.9); return t; }, ids = [...bots[0].w.mobs.values()].filter(m => !m.def.boss).slice(0, 30).map(m => m.id);
  for (const id of ids) { const m = bots[1].w.mobs.get(id); bots[1].w.hit(m, { dmg: { phys: 1e6, fire: 0, cold: 0, storm: 0 }, total: 1e6, crit: 0, critMult: 1, el: 'phys', ailment: 0 }); } all(4);
  assert.equal(bots[1].ch.kills, 30); for (const b of bots) assert.equal(alive(b.w), alive(bots[0].w)); assert.ok(xp(bots[0]) > 100); assert.ok(Math.abs(xp(bots[0]) - xp(bots[1])) < 30 && Math.abs(xp(bots[0]) - xp(bots[2])) < 30, bots.map(xp).join());
});
test('when the owner leaves, someone takes over and the dead stay dead', () => {
  const hub = new MemoryHub(), [a, b] = ['harpooner', 'tidecaller'].map(c => new Bot(c, hub.join('b'))); run([a, b], 1); a.w.enter('flats'); run([a, b], .5); b.w.enter('flats'); run([a, b], 45);
  assert.ok(a.w.owner && !b.w.owner); const before = alive(b.w); assert.ok(before < 100); a.w.enter('quay'); run([a, b], 3); assert.ok(b.w.owner, 'nobody took over'); assert.ok(alive(b.w) <= before + 1); const k = b.ch.kills; run([a, b], 40); assert.ok(b.ch.kills > k, 'zone froze after handover');
});
test('two people opening the same zone at once end up together', () => { const hub = new MemoryHub(), bots = ['breaker', 'breaker'].map(c => new Bot(c, hub.join('c'))); run(bots, 1); for (const b of bots) b.w.enter('flats'); run(bots, 3); assert.equal(bots[0].w.zone.seed, bots[1].w.zone.seed); assert.equal(bots.filter(b => b.w.owner).length, 1); });
test('chat arrives, revive works, updates stay under the 4 KiB limit', () => {
  const hub = new MemoryHub(), rooms = Array.from({ length: 6 }, () => hub.join('d')); let max = 0; for (const r of rooms) { const s = r.set; r.set = p => { max = Math.max(max, Buffer.byteLength(JSON.stringify(p))); s(p); }; }
  const bots = rooms.map((r, i) => new Bot(['breaker', 'harpooner', 'tidecaller'][i % 3], r, { name: 'Ünïcødé ' + i })); run(bots, 1); bots[0].w.enter('chapel'); run(bots, .4); for (const b of bots.slice(1)) b.w.enter('chapel'); bots[0].w.talk('hello'); let heard = false; for (let i = 0; i < 20; i++) { for (const b of bots) b.w.tick(.05); heard ||= bots[1].w.fx.some(f => f.t === 'chat' && f.text === 'hello'); } assert.ok(heard);
  run(bots, 40); assert.ok(max < 4096, 'largest update ' + max); console.log('largest update:', max, 'bytes');
  const [a, b] = bots; a.w.me.dead = false; b.w.me.safe = 0; b.w.die(); a.w.send(['r', b.w.id]); for (let i = 0; i < 20; i++) { a.w.tick(.05); b.w.tick(.05); } assert.ok(!b.w.me.dead);
});
test('a phone that fell asleep without a word does not put the clock back for everybody else', () => {
  const hub = new MemoryHub({}), A = new World(newCharacter('Ada', 'breaker'), hub.join('nap')), B = new World(newCharacter('Bo', 'selkie'), hub.join('nap')), run = (ws, s) => { for (let t = 0; t < s; t += .034) for (const w of ws) { w.me.safe = 9; w.tick(.034); w.fx.length = 0; } };
  run([A, B], 1); A.enter('flats'); run([A, B], 1); B.enter('flats'); run([A, B], 1.5); assert.ok(A.owner && !B.owner); run([B], 6); assert.ok(B.owner); const m = [...B.mobs.values()].find(m => !m.def.boss && !m.dead); B.kill(m, B.id); run([B], 1);
  A.woke(); run([A, B], 3); assert.ok(B.owner && !A.owner); assert.ok(B.mobs.get(m.id)?.dead ?? true); assert.ok(A.mobs.get(m.id)?.dead ?? true, 'and she hears that it is dead'); B.enter('quay'); run([A, B], 4); assert.ok(A.owner, 'hers again once there is nobody else');
});
