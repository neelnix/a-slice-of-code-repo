// The Dredger. Whatever dies leaves a mound, and a mound is something to work with: hands get up out of it, or it goes off.
// Mounds are kept on every screen, so everybody sees much the same ones used; the hands belong to whoever raised them and only
// theirs do harm. Friends see them walk about like any other helper.
import { crush } from './smash.js';
const H = Math.hypot, C = Math.cos, S = Math.sin;
export const LIE = 22, MOST = 26, SAILOR = 0, HAND = 1, FOREMAN = 2, EXTRA = 6, SHOWN = 20; // seconds a mound lasts, mounds at once, the kinds of helper, hands over and above, helpers friends are told about
export const GRAVES = { getup, orders, disturb, foreman, opengrave, shift };
const small = m => !m.def.boss && !m.def.part && !m.def.crew && !m.duel && m.rar !== 2;
// ---------- mounds ----------
export function mound(w, x, y, src = null) { if (w.zone.def.town) return; const q = w.zone.nearestFree(x, y), l = w.graves; l.push({ x: q.x, y: q.y, t: 0, src, by: new Set(), a: (q.x * 7 + q.y * 3) % 1 }); if (l.length > MOST) l.shift(); }
export const moundsOf = (w, src) => w.graves.filter(g => !g.by.has(src) && (!g.src || g.src === src) && g.t < LIE);
// The nearest ones to a spot, used up for whoever is asking.
export function use(w, src, x, y, r, most) {
  const l = moundsOf(w, src).filter(g => H(g.x - x, g.y - y) < r && w.zone.sight(x, y, g.x, g.y)).sort((a, b) => H(a.x - x, a.y - y) - H(b.x - x, b.y - y)).slice(0, most); for (const g of l) g.by.add(src); if (src === w.me) w.past?.deed('dredger', l.length);
  if (src === w.me && l.length && w.st.graveHeal && !w.me.dead) w.me.life = Math.min(w.st.maxLife, w.me.life + w.st.maxLife * w.st.graveHeal * l.length / 100); return l;
}
// Every fourth spadeful turns something up.
export function dig(w, src, sk, x, y, a, own) { const every = sk.x === 'often' ? 2 : 4; src.dug = (src.dug || 0) + 1; if (src.dug % every) return; const d = 1.7, X = x + C(a) * d, Y = y + S(a) * d, at = w.zone.sight(x, y, X, Y) ? [X, Y] : [x, y]; mound(w, ...at, src); w.fx.push({ t: 'splat', x: at[0], y: at[1], n: 9, up: 9 }); if (own) w.fx.push({ t: 'sfx', k: 'dug', x, y }); }
// ---------- hands ----------
export const handsMax = (lvl, st, x) => { const n = 3 + (lvl >= 10) + (lvl >= 20) + (lvl >= 35) + (st.minions || 0); return x === 'few' ? Math.ceil(n / 2) : x === 'many' ? n + 3 : n; };
export function raise(w, q, n, { kind = HAND, dur = n.sk.dur, extra = false, big = 1, wait = 0, max = 9, goes = false, shout = false } = {}) {
  const like = w.minions.filter(o => o.kind === kind && !!o.extra === extra); if (like.length >= max) { const old = like.reduce((a, o) => o.t < a.t ? o : a); w.minions = w.minions.filter(o => o !== old); }
  const at = w.zone.nearestFree(q.x, q.y), t = dur * (1 + (w.st.handLife || 0) / 100), o = { id: `${w.id}m${w.minionN = (w.minionN || 0) + 1}`, kind, x: at.x, y: at.y, t, dur: t, n, big, extra, goes, shout, age: -wait, cd: .55 + Math.random() * .3, walk: 0, moving: false, left: q.x < w.me.x, swing: 0, stuck: 0 }; w.minions.push(o); w.fx.push({ t: 'splat', x: at.x, y: at.y, n: 8, up: 10 }); return o;
}
// What the hands do to things, all told: what you wear, and how loud the foreman is.
export const force = (w, o) => (o.big || 1) * (1 + ((w.st.minionMore || 0) + (o.kind === HAND && w.minions.some(q => q.shout && H(q.x - o.x, q.y - o.y) < 5) ? 35 : 0)) / 100);
// How many are already on each of them, so that hands spread out over a crowd instead of all taking the nearest.
export function crowd(w) { const n = new Map(); for (const o of w.minions) if (o.kind && o.at) n.set(o.at, (n.get(o.at) || 0) + 1); return n; }
export const busy = (on, o, m) => Math.min(5, Math.max(0, (on.get(m) || 0) - (o.at === m ? 1 : 0))) * .8;
// They are not made of much. A blow takes time off them; it has to land on them first.
export function wear(w, caught, dmg, area = true) {
  let l = w.minions.filter(o => o.kind && !o.order && o.age > .4 && caught(o.x, o.y)); if (!area) l = l.slice(0, 1);
  for (const o of l) { const k = Math.max(.015, Math.min(.3, dmg / Math.max(1, w.st.maxLife) * (o.kind === FOREMAN ? .16 : .42))); o.t -= o.dur * k / (1 + (w.st.handLife || 0) / 100); o.hurt = .22; }
}
function getup(w, src, sk, ax, ay, n, own) {
  const l = use(w, src, ax, ay, 5.5, sk.x === 'few' ? 1 : 2), at = l.length ? l : [{ x: ax, y: ay }]; for (const q of at) w.fx.push({ t: 'ring', x: q.x, y: q.y, r: .9, el: 'phys', slow: true }); if (!own) return;
  at.forEach((q, i) => raise(w, q, n, { max: handsMax(w.body.lvl, w.st, sk.x), wait: i * .12, big: sk.x === 'few' ? 2.05 : 1 }));
}
// Everybody, over there, now.
function orders(w, src, sk, ax, ay, n, own, r) {
  w.marks.push({ k: 'orders', x: ax, y: ay, sx: src.x, sy: src.y, r, t: 0, dur: 1, el: n.el }); if (!own) return; if (!w.minions.some(o => o.kind)) { const q = use(w, src, ax, ay, 5.5, 1)[0] || { x: src.x, y: src.y }; raise(w, q, w.num('getup'), { max: 9 }); }
  const l = w.minions.filter(o => o.kind); l.forEach((o, i) => { const a = i * 2.4, d = i ? .55 + (i % 3) * .2 : 0; o.order = { x: ax + C(a) * d, y: ay + S(a) * d, t: 1.5, r, n, pin: sk.x === 'dig' }; o.stuck = 0; });
}
function stepOrder(w, o, dt) {
  const q = o.order, d = H(q.x - o.x, q.y - o.y); q.t -= dt;
  if (d > .35 && q.t > 0) { const v = Math.min(d, 12 * dt), x = o.x, y = o.y; w.zone.move(o, (q.x - x) / d * v, (q.y - y) / d * v, .2); const went = H(o.x - x, o.y - y); o.walk += went; o.moving = true; o.left = (q.x - x) - (q.y - y) < 0; if (went < v * .2) q.t -= dt * 3; return true; }
  o.order = null; o.swing = .35; o.cd = .5; const near = H(q.x - o.x, q.y - o.y) < 3; if (!near) return true; w.fx.push({ t: 'ring', x: o.x, y: o.y, r: q.r, el: q.n.el, heavy: true }, { t: 'sfx', k: 'spade', x: o.x, y: o.y }); crush(w, o.x, o.y, q.r); for (const m of w.near(o.x, o.y, q.r)) w.hit(m, q.n, { mult: force(w, o), knock: .25, pin: q.pin, fx: o.x, fy: o.y }); return true;
}
// One helper's turn. False: nothing out of the ordinary, let it get on.
export function stepHand(w, o, dt) { o.age += dt; if (o.hurt > 0) o.hurt -= dt; if (o.age < .45) return true; return o.order ? stepOrder(w, o, dt) : false; }
// What a helper's blow is: a foreman's lands on everything round it.
export function blow(w, o, t) {
  const k = force(w, o); o.swing = .35; if (o.kind !== FOREMAN) { o.cd = o.kind ? o.n.sk.every2 || .9 : .9; w.hit(t, o.n, { mult: k }); return; } o.cd = 1.5; const r = 1.9 * o.n.area, x = o.x + (t.x - o.x) * .6, y = o.y + (t.y - o.y) * .6;
  w.after(.12, () => { w.fx.push({ t: 'ring', x, y, r, el: o.n.el, heavy: true }, { t: 'sfx', k: 'slam', x, y }); crush(w, x, y, r); for (const m of w.near(x, y, r)) w.hit(m, o.n, { mult: k, knock: .4, fx: x, fy: y }); });
}
// Its time is up, one way or another.
export function done(w, o) {
  if (w.st.minionBurst || o.goes) { const v = o.goes ? 3.2 : w.st.minionBurst / 100; w.blast(o.x, o.y, 2.2, o.n.total * v, o.kind ? o.n.el : 'cold'); } else w.fx.push({ t: 'pop', x: o.x, y: o.y, el: o.kind ? 'phys' : 'cold', r: .6 }, ...(o.kind ? [{ t: 'splat', x: o.x, y: o.y, n: 8, up: 6 }] : []));
  if (o.kind && w.st.unpaid && !o.extra) mound(w, o.x, o.y, w.me);
}
// ---------- the ground itself ----------
function disturb(w, src, sk, ax, ay, n, own, r) {
  const l = use(w, src, ax, ay, 4.2, sk.x === 'all' ? 10 : 5), at = l.length ? l : [{ x: ax, y: ay, bare: true }], more = 1 + (own ? w.st.graveMore || 0 : 0) / 100;
  at.forEach((q, i) => w.after(.12 + i * .09, () => { w.fields.push({ k: 'upheave', x: q.x, y: q.y, r, t: 0, dur: .7, el: n.el }); w.fx.push({ t: 'boom', x: q.x, y: q.y, r, el: n.el }, { t: 'splat', x: q.x, y: q.y, n: 14, up: 16 }); if (!own) return; crush(w, q.x, q.y, r); for (const m of w.near(q.x, q.y, r)) w.hit(m, n, { mult: (q.bare ? .75 : 1) * more, knock: .3, fx: q.x, fy: q.y }); if (sk.x === 'rise' && !q.bare) raise(w, q, w.num('getup'), { extra: true, dur: 8, max: EXTRA }); }));
}
function foreman(w, src, sk, ax, ay, n, own) {
  const l = use(w, src, ax, ay, 6, 5); for (const q of l) w.fx.push({ t: 'bolt', pts: [[q.x, q.y], [ax, ay]], el: 'phys' }); w.fx.push({ t: 'ring', x: ax, y: ay, r: 2.2, el: 'phys', heavy: true }, { t: 'shake', v: .35 }); if (!own) return;
  const two = sk.x === 'two'; for (let i = 0; i < (two ? 2 : 1); i++) raise(w, { x: ax + i * .9, y: ay - i * .9 }, n, { kind: FOREMAN, max: two ? 2 : 1, big: (1 + l.length * .12) * (two ? .6 : 1), shout: sk.x === 'shout' });
}
function opengrave(w, src, sk, ax, ay, n, own, r) { const old = w.fields.find(f => f.k === 'pit' && f.who === src); if (old) old.t = old.dur; w.fields.push({ k: 'pit', x: ax, y: ay, r, t: 0, dur: sk.dur, el: n.el, who: src, sk, n, own, cd: .3 }); w.fx.push({ t: 'ring', x: ax, y: ay, r, el: 'phys', slow: true }, { t: 'shake', v: .25 }); }
// Eight more, all round, out of nowhere, and for once in a hurry.
function shift(w, src, sk, ax, ay, n, own, r) {
  const boss = sk.x === 'boss', count = boss ? 3 : sk.crew; w.fx.push({ t: 'ring', x: src.x, y: src.y, r, el: 'phys', slow: true }, { t: 'shake', v: .3 });
  for (let i = 0; i < count; i++) w.after(.1 + i * .13, () => { if (src.dead) return; const a = i * 2.4, d = 1.4 + (i % 4) * .75, x = src.x + C(a) * d, y = src.y + S(a) * d; w.fx.push({ t: 'ring', x, y, r: .9, el: 'phys' }, { t: 'splat', x, y, n: 7, up: 12 }); if (own) for (const m of w.near(x, y, 1.7)) w.hit(m, n, { mult: 1.2, knock: .2, fx: x, fy: y }); if (own) raise(w, w.zone.sight(src.x, src.y, x, y) ? { x, y } : src, n, { kind: boss ? FOREMAN : HAND, extra: true, dur: sk.dur, max: 20, big: boss ? 2.6 : 1, goes: sk.x === 'goes' }); });
}
// ---------- what the world tells it ----------
export function buried(w, m, by) {
  if (by === null || m.def.part || m.def.crew || m.duel) return; const x = m.x, y = m.y; w.after(.35, () => mound(w, x, y)); if (by !== w.id) return;
  const f = w.fields.find(f => f.k === 'pit' && f.own && H(m.x - f.x, m.y - f.y) < f.r + .3); if (f && !w.me.dead) w.after(.4, () => raise(w, { x, y }, w.num('getup'), { extra: true, dur: 12, max: EXTRA }));
}
export function stepGraves(w, dt) {
  if (w.graves.length) { for (const g of w.graves) g.t += dt; w.graves = w.graves.filter(g => g.t < LIE && !(g.src && g.by.size)); }
  for (const f of w.fields) if (f.k === 'pit' && (f.cd -= dt) <= 0 && f.t < f.dur - .1) { f.cd += f.sk.every; if (!f.own) continue; crush(w, f.x, f.y, f.r); for (const m of w.near(f.x, f.y, f.r)) { const l = small(m); w.hit(m, f.n, { chill: true, pull: l ? .35 : 0, fx: f.x, fy: f.y }); if (l && !m.dead && f.sk.x === 'gulp' && m.hp < .25) w.hit(m, f.n, { mult: 8 }); } }
}
