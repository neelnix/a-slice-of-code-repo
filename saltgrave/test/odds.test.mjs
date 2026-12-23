import test from 'node:test'; import assert from 'node:assert/strict';
import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { newCharacter } from '../public/js/core/character.js';
import { finish, looseDone, looseNear, placeLoose, stepLoose, useLoose } from '../public/js/core/loose.js';
import { BEAT, TAPS, anvilAt, countUp, heatOf, HOT, loadOf, tileAt, weightAt } from '../public/js/core/odds.js';
const at = (z, k, s = 1) => { const ch = newCharacter('T', 'breaker'); ch.lvl = 24; ch.quests = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']; const w = new World(ch, soloRoom()); w.load(z, s); for (const m of w.mobs.values()) m.dead = m.gone = true; placeLoose(w); const l = w.loose.find(q => q.k === k); put(w, l); return { w, l }; };
const put = (w, p) => { w.me.x = p.x; w.me.y = p.y; }, still = (w, s, f) => { for (let t = 0; t < s; t += .05) { w.time += .05; f?.(); stepLoose(w, .05); } };
test('the warder: be seen moving and you start again, keep still and the key is yours', () => {
  const { w, l } = at('crypt', 'warder'), a = [...Array(12).keys()].map(i => ({ x: l.x + Math.cos(i * .524) * 2.5, y: l.y + Math.sin(i * .524) * 2.5 })).find(p => w.zone.sight(l.x, l.y, p.x, p.y)); put(w, a);
  w.me.moving = true; still(w, 5); assert.equal(l.ok, false); put(w, l); w.me.moving = false; l.up = false; assert.equal(looseNear(w), null); put(w, { x: l.x + 9.5, y: l.y }); still(w, .2); assert.ok(l.ok);
  put(w, a); still(w, 6); assert.ok(l.ok, 'standing still is never seen'); l.up = true; put(w, { x: l.x + .8, y: l.y }); assert.equal(looseNear(w), null); l.up = false; w.interact(looseNear(w)); assert.ok(looseDone(w.ch, 'crypt', 0));
});
test('the last prisoner follows, waits when left, and stops for creatures', () => {
  for (let s = 1; s < 9; s++) { const { w, l } = at('crypt', 'convict', s); useLoose(w, { l }); const f = w.zone.flood(l.tx, l.ty); let c = (l.x | 0) + (l.y | 0) * w.zone.w; for (let i = 0; i < 90 && f[c] > 0; i++) { c = [1, -1, w.zone.w, -w.zone.w].map(o => c + o).find(q => f[q] === f[c] - 1); put(w, { x: c % w.zone.w + .5, y: (c / w.zone.w | 0) + .5 }); still(w, .3); } still(w, 3); assert.ok(l.gone, 'seed ' + s); }
  const { w, l } = at('crypt', 'convict'); useLoose(w, { l }); const m = [...w.mobs.values()][0]; Object.assign(m, { x: l.x + 2, y: l.y, dead: false, gone: false, awake: true }); const x = l.x; put(w, { x: l.x + 3, y: l.y + 3 }); still(w, 1); assert.equal(l.x, x); assert.match(l.said, /THAT/);
});
test('the bowls: as many as there are, and a wrong number costs only a moment', () => { for (let s = 1; s < 30; s++) { const { w, l } = at('crypt', 'bowls', s), n = l.l.length; assert.ok(n >= 5 && n <= 9 && l.pick.includes(n)); assert.equal(countUp(w, l, n + 1, finish), false); assert.equal(countUp(w, l, n, finish), false); w.time += 5; assert.equal(countUp(w, l, n, finish), true); assert.ok(l.gone); } });
test('the anvils play first, then listen, longer each time', () => {
  const { w, l } = at('foundry', 'anvils'); put(w, anvilAt(l, 1)); w.interact(looseNear(w)); assert.equal(l.mode, 'play'); assert.equal(looseNear(w), null); still(w, TAPS[0] * BEAT + 1); assert.equal(l.mode, 'yours'); useLoose(w, { l, j: (l.seq[0] + 1) % 3 }); assert.equal(l.mode, 'play'); assert.equal(l.stage, 0);
  for (const n of TAPS) { still(w, n * BEAT + 1); for (let i = 0; i < n; i++) useLoose(w, { l, j: l.seq[i] }); } assert.ok(l.gone);
});
test('the blade: yellow three times', () => { const { w, l } = at('foundry', 'blade'); useLoose(w, { l }); useLoose(w, { l }); assert.equal(l.n, 0); for (let k = 0; k < 3; k++) { w.time += 1; let i = 0; while (heatOf(l) < (HOT[0] + HOT[1]) / 2 && i++ < 200) still(w, .05); useLoose(w, { l }); assert.equal(l.n, k + 1); } assert.ok(l.gone); });
test('the scales always come level, one way only', () => { for (let s = 1; s < 40; s++) { const { w, l } = at('foundry', 'scales', s); assert.equal(new Set(l.w).size, 4); for (let i = 0; i < 4 && !l.gone; i++) { put(w, weightAt(l, i)); assert.equal(looseNear(w).j, i); if (l.want & l.w[i]) useLoose(w, { l, j: i }); } assert.equal(loadOf(l), l.want); assert.ok(l.gone); } });
test('the cup slops if you hurry, dash or are hit', () => {
  const { w, l } = at('throne', 'cup'), fill = () => { put(w, l); w.me.moving = false; w.me.dash = null; w.me.life = 100; useLoose(w, { l }); }; fill(); assert.ok(l.has); w.me.moving = true; still(w, 4); assert.ok(!l.has); fill(); w.me.dash = {}; still(w, .1); assert.ok(!l.has); fill(); w.me.life = 80; still(w, .1); assert.ok(!l.has);
  fill(); for (let i = 0; i < 6; i++) { w.me.moving = true; still(w, 2); w.me.moving = false; still(w, 2.5); } assert.ok(l.has); put(w, { x: l.tx, y: l.ty }); w.interact(looseNear(w)); assert.ok(l.gone);
});
test('the dance: every tile once', () => { const { w, l } = at('throne', 'dance'), go = i => { put(w, tileAt(l, i)); still(w, .1); }; put(w, { x: l.x + 9, y: l.y }); still(w, .1); go(0); go(1); go(0); assert.equal(l.lit, 0); put(w, { x: l.x + 3, y: l.y }); still(w, .1); for (const i of [0, 1, 2, 5, 4, 3, 6, 7]) go(i); assert.ok(!l.gone); go(8); assert.ok(l.gone); });
test('the bust turns to face you, but not as fast as you can run', () => { const { w, l } = at('throne', 'bust'); let a = l.face; put(w, { x: l.x + 1.3, y: l.y }); still(w, 4); assert.equal(looseNear(w), null); let t = 0; a = 0; while (!looseNear(w) && t++ < 80) { a += 4 / 1.3 * .05; put(w, { x: l.x + Math.cos(a) * 1.3, y: l.y + Math.sin(a) * 1.3 }); still(w, .05); } assert.ok(t < 80); w.interact(looseNear(w)); assert.ok(l.gone); });
