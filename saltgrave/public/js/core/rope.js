// The Rigger. Pins go into the ground and ropes run between them. Whoever walks into a rope is cut by it and goes over it, and three
// pins close enough together make a ring: anybody inside is fenced in, and everything done with rope hurts them more. Then you heave.
// Pins are ordinary fields, so everybody's screen works out the same ropes from the same pins. How many a rigger may have goes out
// with every skill, where a storm arc says how far it jumps.
import { ELEMENTS, SKILLS } from './data.js';
import { crush } from './smash.js';
import { dist } from './rng.js';
import { VOID, WALL } from './zone.js';
const H = Math.hypot, C = Math.cos, S = Math.sin, TAU = Math.PI * 2;
export const LONG = 7.5, PINS = 4, LAST = 16, ROUND = 2, FENCE = 1.25, TRIP = 3.5, BEAT = .4, GREAT = 6;
export const ROPE = { ropesend, peg, heaveho, hammock, boom, sail, mast, rigging };
const times = (n, k) => ({ ...n, total: n.total * k, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * k])) });
const turn = (a, b) => Math.abs(Math.atan2(S(a - b), C(a - b)));
export const rigger = w => w.body.cls === 'rigger', limit = w => PINS + (w.st.pegUp || 0);
export const pinsOf = (w, who, up = false) => w.fields.filter(f => f.k === 'peg' && f.who === who && !!f.up === up && f.t < f.dur);
// How far a point is from a rope.
export function off(s, x, y) { const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, l = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((x - s.a.x) * dx + (y - s.a.y) * dy) / l)); return H(x - s.a.x - dx * k, y - s.a.y - dy * k); }
// The ropes one rigger has up. Two pins make one; three or more are strung in a ring, going round, wherever neither the distance nor a wall is against it.
export function ropesOf(w, who) {
  const out = []; for (const up of [false, true]) {
    let l = pinsOf(w, who, up); if (l.length < 2) continue; const cx = l.reduce((v, p) => v + p.x, 0) / l.length, cy = l.reduce((v, p) => v + p.y, 0) / l.length; if (l.length > 2) l = l.map(p => [Math.atan2(p.y - cy, p.x - cx), p]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
    const segs = []; for (let i = 0; i < (l.length > 2 ? l.length : 1); i++) { const a = l[i], b = l[(i + 1) % l.length]; if (dist(a.x, a.y, b.x, b.y) <= LONG && w.zone.sight(a.x, a.y, b.x, b.y)) segs.push({ a, b, up }); }
    if (l.length > 2 && segs.length === l.length) segs.ring = l; out.push(segs);
  } return out;
}
export const inside = (l, x, y) => { let on = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i].y > y !== l[j].y > y && x < (l[j].x - l[i].x) * (y - l[i].y) / (l[j].y - l[i].y) + l[i].x) on = !on; return on; };
export const fenced = (sets, x, y) => sets.some(s => s.ring && inside(s.ring, x, y));
const strike = (w, m, n, o = {}, sets = ropesOf(w, w.me)) => w.hit(m, n, fenced(sets, m.x, m.y) ? { ...o, mult: (o.mult ?? 1) * (FENCE + (w.st.fenceMore || 0) / 100) } : o);
const once = (w, k, text, tone) => { const t = w.ch.tips; if (!t || t[k]) return; t[k] = 1; w.say(text, tone); };
// Every skill carries how many pins its owner may have.
export const roped = (w, act, n) => n.sk.tags.includes('rope') ? { ...n, chains: Math.min(9, limit(w)) + (w.st.keepPins ? 10 : 0) } : n;
const known = (src, n) => { if (n.chains) { src.pins = n.chains % 10 | 0; src.keepPins = n.chains >= 10; } };
function drive(w, src, x, y, own, extra) {
  const up = !!extra?.up; if (!up) { const l = pinsOf(w, src), max = src.pins || PINS; for (let i = 0; i <= l.length - max; i++) l[i].t = l[i].dur; }
  const p = { k: 'peg', x, y, r: .5, t: 0, dur: LAST, el: 'phys', who: src, own, ...extra }; w.fields.push(p); return p;
}
// Aimed at somebody, a pin goes in a little way behind them, and the next ones to the sides: keep at it and they are in the middle of a ring.
export function spot(w, src, ax, ay) {
  const max = src.pins || PINS, a = Math.atan2(ay - src.y, ax - src.x), l = pinsOf(w, src).slice(-(max - 1)).filter(p => dist(p.x, p.y, ax, ay) < ROUND * 2.4); let best = null, far = -1;
  for (let i = 0; i < max; i++) { const b = a + i * TAU / max, x = ax + C(b) * ROUND, y = ay + S(b) * ROUND, d = l.length ? Math.min(...l.map(p => dist(p.x, p.y, x, y))) : i ? 0 : 1; if (d > far + .01) { far = d; best = { x, y }; } }
  for (let k = 1; k > 0; k -= .25) { const x = ax + (best.x - ax) * k, y = ay + (best.y - ay) * k; if (w.zone.free(x, y) && w.zone.sight(ax, ay, x, y)) return { x, y }; } return w.zone.nearestFree(ax, ay);
}
export function stepRope(w, dt) {
  const m = w.me; for (const f of w.fields) if (f.k === 'hammock' && !m.dead && H(m.x - f.x, m.y - f.y) < f.r) { m.life = Math.min(w.st.maxLife, m.life + w.st.maxLife * f.sk.sip * dt); if (f.sk.x === 'swig') m.mana = Math.min(w.st.maxMana, m.mana + w.st.maxMana * .06 * dt); if ((f.cd = (f.cd || 0) - dt) <= 0) { f.cd = .5; w.buff({ id: 'hammock', dur: .9, stats: { dr: f.sk.dr } }); } }
  if (!rigger(w)) return; if (m.dead || w.zone.def.town) { for (const p of w.fields) if (p.k === 'peg' && p.own) p.t = p.dur; return; }
  const great = m.buffs.some(b => b.id === 'rigging'); if ((m.ropeT = (m.ropeT ?? 0) - dt) > 0) return; m.ropeT = great ? BEAT * .55 : BEAT; const sets = ropesOf(w, m); if (!sets.length) return;
  const n = times(w.num('peg'), .42 * (1 + (w.st.ropeMore || 0) / 100)), had = new Set(); if (sets.some(s => s.ring)) once(w, 'ring', 'That is a ring. Whoever is inside it is hurt more by everything you do with rope', 'good');
  for (const s of sets) for (const g of s) { const mx = (g.a.x + g.b.x) / 2, my = (g.a.y + g.b.y) / 2; for (const q of w.near(mx, my, dist(g.a.x, g.a.y, g.b.x, g.b.y) / 2 + 1)) { if (had.has(q) || off(g, q.x, q.y) > .5 + (q.def?.r || .4) * .5) continue; had.add(q); const trip = w.time - (q.trip ?? -9) > TRIP; if (trip) { q.trip = w.time; g.a.twang = g.b.twang = w.time; w.fx.push({ t: 'sfx', k: 'twang', x: q.x, y: q.y }); if (w.st.tripHeal) m.life = Math.min(w.st.maxLife, m.life + w.st.maxLife * w.st.tripHeal / 100); w.past?.deed('rigger'); } strike(w, q, n, { pin: trip, mult: trip ? 2 : 1 }, sets); } }
}
// The way across leaves a pin behind where you were standing.
export function tieOff(w, src, own) { drive(w, src, src.x, src.y, own); }
// ---------- the skills ----------
function ropesend(w, src, sk, ax, ay, n, own, r) {
  known(src, n); const x = src.x, y = src.y, a = Math.atan2(ay - y, ax - x); w.fields.push({ k: 'lash', x, y, who: src, a, r, arc: sk.arc, t: 0, dur: .28, el: n.el }); if (!own) return; crush(w, x + C(a) * r * .6, y + S(a) * r * .6, r * .5); const sets = ropesOf(w, w.me);
  for (const m of w.near(x, y, r)) if (turn(Math.atan2(m.y - y, m.x - x), a) < sk.arc || H(m.x - x, m.y - y) < .8) strike(w, m, n, sk.x === 'reel' ? { pull: .9, fx: x, fy: y } : {}, sets);
}
function peg(w, src, sk, ax, ay, n, own) {
  known(src, n); for (let i = 0; i < (sk.n || 1); i++) { const q = sk.x === 'exact' && !i && pinsOf(w, src).every(p => dist(p.x, p.y, ax, ay) > 1.2) ? w.zone.nearestFree(ax, ay) : spot(w, src, ax, ay); drive(w, src, q.x, q.y, own); w.fx.push({ t: 'ring', x: q.x, y: q.y, r: 1.1, el: 'phys' }, { t: 'sfx', k: 'pegin', x: q.x, y: q.y }); if (own) { crush(w, q.x, q.y, 1.1); for (const m of new Set([...w.near(q.x, q.y, 1.2), ...w.near(ax, ay, 1)])) strike(w, m, n, { fx: q.x, fy: q.y }); } }
}
// Everything comes in at once. With nothing up, it is one line thrown at whoever is in front.
function heaveho(w, src, sk, ax, ay, n, own, r) {
  known(src, n); const sets = ropesOf(w, src), segs = sets.flat(), a = Math.atan2(ay - src.y, ax - src.x);
  if (!segs.length) { w.fields.push({ k: 'lash', x: src.x, y: src.y, who: src, a, r: 5, arc: .2, t: 0, dur: .35, el: 'phys' }); if (own) { for (const m of w.near(src.x, src.y, 5)) if (turn(Math.atan2(m.y - src.y, m.x - src.x), a) < .25) w.hit(m, n, { mult: .45, pull: 1.4, fx: src.x, fy: src.y }); if (w.ch.lvl < 30) once(w, 'heave', 'Heave with two pins or more in the ground: every rope between them comes in at once', 'bad'); } return; }
  const k = 1 + Math.min(4, segs.length - 1) * .2, had = new Set(); if (segs.length > 2) w.fx.push({ t: 'shake', v: .15 + segs.length * .04 });
  for (const s of sets) { if (!s.length) continue; const l = [...new Set(s.flatMap(g => [g.a, g.b]))], cx = l.reduce((v, p) => v + p.x, 0) / l.length, cy = l.reduce((v, p) => v + p.y, 0) / l.length;
    for (const g of s) w.fields.push({ k: 'snap', x: (g.a.x + g.b.x) / 2, y: (g.a.y + g.b.y) / 2, x1: g.a.x, y1: g.a.y, x2: g.b.x, y2: g.b.y, cx, cy, t: 0, dur: .45, el: 'phys', r: 1 });
    if (own) for (const m of w.near(cx, cy, LONG)) { if (had.has(m) || !(s.ring && inside(s.ring, m.x, m.y)) && !s.some(g => off(g, m.x, m.y) < r)) continue; had.add(m); strike(w, m, n, { mult: k * (1 + (w.st.heaveMore || 0) / 100), pull: sk.x === 'out' ? 0 : 1.5, knock: sk.x === 'out' ? 1.2 : 0, fx: cx, fy: cy }, sets); crush(w, m.x, m.y, .6); } }
  if (sk.x !== 'leave' && !src.keepPins) for (const p of pinsOf(w, src)) p.t = p.dur;
}
function hammock(w, src, sk, ax, ay, n, own) { known(src, n); const q = w.zone.nearestFree(ax, ay); for (const f of w.fields) if (f.k === 'hammock' && f.who === src) f.t = f.dur; w.fields.push({ k: 'hammock', x: q.x, y: q.y, r: sk.r, t: 0, dur: sk.dur, el: 'heal', who: src, own, sk }); w.fx.push({ t: 'ring', x: q.x, y: q.y, r: sk.r, el: 'heal', slow: true }); }
// Once round, at head height.
function boom(w, src, sk, ax, ay, n, own, r) {
  known(src, n); const a = Math.atan2(ay - src.y, ax - src.x) - .6, had = new Set(), T = .5, laps = sk.laps || 1; w.fields.push({ k: 'spar', x: src.x, y: src.y, who: src, a, r, t: 0, dur: T * laps + .15, T, laps, el: 'phys' }); if (!own) return;
  for (let i = 0; i < 10 * laps; i++) w.after((i + .5) * T / 10, () => { if (w.me.dead) return; if (i % 10 === 0) had.clear(); const b = a + (i + .5) * TAU / 10; crush(w, src.x + C(b) * r * .6, src.y + S(b) * r * .6, r * .45); for (const m of w.near(src.x, src.y, r)) if (!had.has(m) && turn(Math.atan2(m.y - src.y, m.x - src.x), b) < .42) { had.add(m); strike(w, m, n, { knock: .8, fx: src.x, fy: src.y }); } });
}
function sail(w, src, sk, ax, ay, n, own, r) {
  known(src, n); const q = w.zone.nearestFree(ax, ay); w.fields.push({ k: 'canvas', x: q.x, y: q.y, r, t: 0, dur: sk.dur + .5, el: sk.el, who: src }); w.after(.45, () => { w.fx.push({ t: 'ring', x: q.x, y: q.y, r, el: 'phys', heavy: true }, { t: 'sfx', k: 'flump', x: q.x, y: q.y }); if (!own) return; crush(w, q.x, q.y, r); for (const m of w.near(q.x, q.y, r)) strike(w, m, n, { pin: true, fx: q.x, fy: q.y }); });
  if (own) for (let i = 1; i <= sk.dur / .5; i++) w.after(.45 + i * .5, () => { for (const m of w.near(q.x, q.y, r)) strike(w, m, n, { mult: .1, pin: sk.x === 'sewn' && i % 2 === 0 }); });
}
// It comes down where you are pointing, and it is still a good stout pole at both ends.
function mast(w, src, sk, ax, ay, n, own, r) {
  known(src, n); const a = Math.atan2(ay - src.y, ax - src.x), x = src.x, y = src.y; let len = 1.5; while (len < sk.range && ![WALL, VOID].includes(w.zone.at(x + C(a) * len, y + S(a) * len))) len += .3; w.fields.push({ k: 'pole', x: x + C(a) * len / 2, y: y + S(a) * len / 2, sx: x, sy: y, a, r, len, t: 0, dur: sk.delay + 1.1, delay: sk.delay, el: 'phys' });
  w.after(sk.delay, () => { w.fx.push({ t: 'shake', v: .55 }, { t: 'sfx', k: 'timber', x: x + C(a) * len / 2, y: y + S(a) * len / 2 }); if (own) { for (let d = 1; d < len; d += 1.4) crush(w, x + C(a) * d, y + S(a) * d, r); const s = { a: { x, y }, b: { x: x + C(a) * len, y: y + S(a) * len } }; for (const m of w.near(x + C(a) * len / 2, y + S(a) * len / 2, len / 2 + r)) if (off(s, m.x, m.y) < r) strike(w, m, n, { pin: true, fx: x, fy: y }); } for (const d of [1.2, len - .4]) { const q = w.zone.nearestFree(x + C(a) * d, y + S(a) * d); if (dist(q.x, q.y, x + C(a) * d, y + S(a) * d) < 2) drive(w, src, q.x, q.y, own); } });
}
function rigging(w, src, sk, ax, ay, n, own, r) {
  known(src, n); const x = src.x, y = src.y; for (const p of pinsOf(w, src, true)) p.t = p.dur; for (let i = 0; i < GREAT; i++) { const b = i * TAU / GREAT + .3; let d = r; while (d > 1 && !(w.zone.free(x + C(b) * d, y + S(b) * d) && w.zone.sight(x, y, x + C(b) * d, y + S(b) * d))) d -= .3; drive(w, src, x + C(b) * d, y + S(b) * d, own, { up: true, dur: sk.buff.dur }); }
  w.fx.push({ t: 'ring', x, y, r, el: 'phys', heavy: true }, { t: 'shake', v: .45 }); if (!own) return; crush(w, x, y, r); for (const m of w.near(x, y, r + .5)) w.hit(m, n, { pull: 1, fx: x, fy: y }); w.buff(sk.buff);
}
