import test from 'node:test'; import assert from 'node:assert/strict';
import { FOLK, MOST, Shipmates, comes, hail, mayCall, picture } from '../public/js/core/shipmates.js'; import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js';
import { CLASSES } from '../public/js/core/data.js'; import { borrow } from '../public/js/core/lend.js'; import { lookCode } from '../public/js/core/items.js'; import { newCharacter } from '../public/js/core/character.js'; import { ownWay } from '../public/js/core/ownway.js';
const lead = async (zone = 'quay', who = ['breaker', 'harpooner', 'tidecaller']) => { const w = new World(await borrow('lamplighter', 'Ada', 1), soloRoom()), c = new Shipmates(w, await hail(who, w.ch)); w.enter(zone); return { w, c }; };
const pass = ({ w, c }, secs, each) => { for (let t = 0; t < secs; t += .025) { w.me.mx = w.me.my = 0; each?.(); w.tick(.025); c.step(.025); w.fx.length = 0; } };
const near = (w, m) => Math.hypot(m.b.me.x - w.me.x, m.b.me.y - w.me.y);
test('there is somebody for every trade, and what they say fits in a bubble', () => {
  assert.deepEqual(Object.keys(FOLK).sort(), Object.keys(CLASSES).sort()); const names = new Set();
  for (const k in FOLK) { const f = FOLK[k]; names.add(f.n); assert.ok(f.n.length <= 16 && f.about.length < 90, k); for (const s of ['hi', 'enter', 'boss', 'won', 'down', 'lift']) { assert.ok(f.say[s]?.length, k + s); for (const l of f.say[s]) assert.ok(l.length <= 28 && !/[\u2013\u2014]/.test(l), l); } } assert.equal(names.size, 12);
});
test('they come when called, look like their picture and are your level', async () => {
  const p = await lead(); pass(p, 4); assert.equal(p.w.peers.size, 3); for (const m of p.c.all) { assert.equal(m.b.ch.lvl, p.w.ch.lvl); assert.equal(m.b.zone.id, 'quay'); assert.equal(lookCode(m.b.ch).split('.').slice(12).join('.'), picture(m.cls).split('.').slice(12).join('.')); }
  assert.ok([...p.w.peers.values()].every(q => q.sc && !q.al)); assert.equal(p.w.owner, true);
});
test('they follow you to the next place, fight there and leave you everything', async () => {
  const p = await lead('flats'), { w, c } = p; w.ch.salt = 0; pass(p, 4); for (const m of c.all) assert.equal(m.b.zone.id, 'flats'); w.ownFree = true; const bag = w.ch.bag.length, k0 = w.ch.kills; pass(p, 50, () => { w.me.life = w.st.maxLife; const q = ownWay(w, .025); if (q?.use && q.use.k !== 'exit') w.interact(q.use); });
  assert.ok(c.all.reduce((n, m) => n + m.b.ch.kills, 0) > 0, 'they did something'); assert.ok(w.ch.kills > k0); assert.ok(w.ch.bag.length > bag || w.ch.salt > 0); for (const m of c.all) { assert.equal(m.b.ch.bag.length, 0); assert.equal(m.b.ch.salt, 0); assert.ok(near(w, m) < 20); } assert.equal((w.ch.mugs || []).length, 0, 'nobody is written down as a friend');
});
test('somebody gets you up, and they get up again by themselves', async () => {
  const p = await lead('flats'), { w, c } = p; w.mobs.clear(); pass(p, 4); for (const m of c.all) m.b.mobs.clear(); w.me.x += 0; w.me.dead = true; w.me.life = 0; let t = 0; pass(p, 9, () => { if (w.me.dead) t += .025; }); assert.equal(w.me.dead, false); assert.ok(t > 1 && t < 9, `${t}`);
  const m = c.all[1]; m.b.me.dead = true; m.b.me.life = 0; pass(p, 11); assert.equal(m.b.me.dead, false);
});
test('what is yours alone they wait out, and come back after', async () => {
  const p = await lead('flats'), { w, c } = p; pass(p, 3); w.enter('golf'); assert.equal(comes(w), false); pass(p, 2); assert.ok(c.all.every(m => m.out && m.b.zone.id === 'flats')); assert.ok([...w.peers.values()].every(q => !q.fresh)); w.enter('wreck'); assert.equal(comes(w), true); pass(p, 4); assert.ok(c.all.every(m => !m.out && m.b.zone.id === 'wreck'));
});
test('they do not all stand on one spot', async () => { const p = await lead('flats'); p.w.mobs.clear(); pass(p, 5, () => { for (const m of p.c.all) m.b.mobs.clear(); }); const l = p.c.all; for (const m of l) for (const q of l) if (m !== q) assert.ok(Math.hypot(m.b.me.x - q.b.me.x, m.b.me.y - q.b.me.y) > .5); });
test('sent home, the place is yours again and goes on', async () => {
  const p = await lead('wreck'), { w, c } = p; pass(p, 3); c.leave(); assert.equal(w.room.kind, 'solo'); assert.equal(w.peers.size, 0); assert.equal(w.owner, true); assert.equal(c.step(.05), false); w.tick(.05); const m = [...w.mobs.values()].find(q => !q.dead), h = w.mobMax(m); assert.equal(h, m.base);
});
test('no more than three, no strangers, nobody for a hero with one life or no name yet', async () => { const ch = await borrow('breaker', 'Ada', 1); assert.equal((await hail(Object.keys(FOLK), ch)).length, MOST); assert.equal((await hail(['breaker', 'breaker', 'nobody', '__proto__'], ch)).length, 1); assert.equal(mayCall(ch), true); assert.equal(mayCall({ ...ch, one: true }), false); assert.equal(mayCall(newCharacter('x', 'breaker')), false); });
test('what a friend casts is marked as theirs, now and later, and what you cast is not', async () => {
  const p = await lead('flats', ['tidecaller', 'kiter', 'lamplighter']), { w, c } = p; w.mobs.clear(); pass(p, 4, () => { for (const m of c.all) m.b.mobs.clear(); }); let seen = 0, mine = 0; const look = () => { for (const k of ['fx', 'fields', 'marks', 'shots']) for (const q of w[k]) q.pal ? seen++ : 0; }, m = c.all[0].b;
  for (let i = 0; i < 5; i++) { m.me.cds = {}; m.me.mana = 9999; m.cast(i, m.me.x + 3, m.me.y); for (let t = 0; t < .6; t += .025) { w.tick(.025); c.step(.025); look(); w.fx.length = 0; } } assert.ok(seen > 3, `${seen}`);
  c.leave(); pass(p, 4); w.fields.length = w.marks.length = w.shots.length = 0; for (let i = 0; i < 5; i++) { w.me.cds = {}; w.me.mana = 9999; w.cast(i, w.me.x + 3, w.me.y); for (let t = 0; t < .6; t += .025) { w.tick(.025); for (const k of ['fx', 'fields', 'marks', 'shots']) for (const q of w[k]) { assert.ok(!q.pal, q.k || q.t); mine++; } w.fx.length = 0; } } assert.ok(mine > 3);
});
test('low, with one of them near, a flask is thrown to you: not at full life, not in town, not from the ground, and only now and then', async () => {
  const p = await lead('flats'), { w, c } = p, still = () => { w.mobs.clear(); for (const m of c.all) m.b.mobs.clear(); }; let n = 0; const go = s => { for (let t = 0; t < s; t += .025) { still(); w.me.mx = w.me.my = 0; w.tick(.025); c.step(.025); n += w.fx.filter(f => f.t === 'lob').length; w.fx.length = 0; } }, low = () => { w.me.heal = 0; w.me.life = w.st.maxLife * .1; };
  still(); go(3); w.me.life = w.st.maxLife; go(1); assert.equal(n, 0); low(); go(.2); assert.equal(n, 1); assert.ok(w.me.heal > 0 || w.me.life > w.st.maxLife * .1); low(); go(2); assert.equal(n, 1);
  for (let i = 0; i < 30; i++) { low(); go(.5); } assert.ok(n >= 2 && n <= 4, `${n}`);
  for (const m of c.all) m.flask = 0; c.gaveAt = -99; const was = n; w.me.dead = true; go(.2); assert.equal(n, was); w.me.dead = false; w.enter('quay'); go(3); c.gaveAt = -99; for (const m of c.all) m.flask = 0; low(); go(.5); assert.equal(n, was);
});
