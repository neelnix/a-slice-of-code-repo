// Six runes that change who does the work: shots that come home, a stand-in, a tripwire, one skill setting off the next, a hit that skips, and shots that go round you.
// Everything here belongs to whoever cast it. Friends are told where a stand-in or a tripwire is put and when it goes off, and see the same thing.
import { SKILLS, ELEMENTS } from './data.js';
import { usable } from './stats.js';
export const STANDS = 2, STAND_FOR = 8, TRIPS = 5, TRIP_FOR = 14, ARMED = .45, ROUND = 4, SKIPS = .4, LAP = .9, RINGFUL = 12;
const H = Math.hypot, scaled = (n, k) => ({ ...n, total: n.total * k, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * k])) });
const SIDE = new Set(['arc', 'nova', 'spin']); // these go off where the figure stands, so it has to stand close
const reachOf = (sk, n) => SIDE.has(sk.exec) ? sk.r * n.area : sk.exec === 'slam' ? sk.reach + sk.r * n.area * .7 : sk.exec === 'drag' ? sk.range * n.area : Math.min(9, sk.range || 9);
// ---------- a stand-in, and a tripwire ----------
export function plant(w, act, n, seed) {
  const m = w.me, trip = !!n.f.trip, a = Math.atan2(act.ay - m.y, act.ax - m.x), far = Math.min(trip ? 7 : 6, H(act.ax - m.x, act.ay - m.y)); let x = m.x, y = m.y;
  for (let d = .3; d <= far; d += .3) { const u = m.x + Math.cos(a) * d, v = m.y + Math.sin(a) * d; if (!w.zone.free(u, v, .25)) break; x = u; y = v; }
  const mine = w.rigs.filter(q => q.own && q.trip === trip), most = trip ? TRIPS : STANDS + (n.kn?.more || 0); if (mine.length >= most) mine[0].t = 1e9;
  put(w, { sid: act.sid, x, y, trip, own: true, src: m, n, el: n.el, seed, dur: trip ? TRIP_FOR : STAND_FOR });
  w.send(['c', act.sid, r2(x), r2(y), r2(act.ax), r2(act.ay), 1, 1, ELEMENTS.indexOf(n.el), 0, 0, 0, 0, 0, trip ? 3 : 2]);
}
const r2 = v => Math.round(v * 100) / 100;
export function put(w, q) { w.rigs = w.rigs.filter(o => o.t < o.dur); w.rigs.push({ face: 0, did: -9, t: 0, cd: .35, ...q }); w.fx.push({ t: 'pop', x: q.x, y: q.y, el: q.el, r: .6 }, { t: 'sfx', k: q.trip ? 'click' : 'clank', x: q.x, y: q.y }); }
// Somebody else's: 2 and 3 put one down, 1 is one of theirs going off.
export function heardRig(w, p, m, how, n) {
  const x = +m[2] || 0, y = +m[3] || 0, sid = m[1]; if (H(x - p.x, y - p.y) > 60) return;
  if (how > 1) { const trip = how === 3, mine = w.rigs.filter(q => q.src === p && q.trip === trip); if (mine.length >= (trip ? TRIPS : STANDS + 1)) mine[0].t = 1e9; return put(w, { sid, x, y, trip, own: false, src: p, el: n.el, dur: trip ? TRIP_FOR : STAND_FOR }); }
  const q = w.rigs.find(o => o.src === p && H(o.x - x, o.y - y) < .6); if (q) { q.did = w.time; q.face = Math.atan2(+m[5] - y, +m[4] - x); if (q.trip) q.t = 1e9; }
  w.exec({ x, y, id: p.id, cls: p.cls, rig: true }, sid, +m[4] || 0, +m[5] || 0, n, false, +m[10] || 0);
}
export function stepRigs(w, dt) {
  if (!w.rigs.length) return;
  for (const q of w.rigs) {
    q.t += dt; if (!q.own || q.t >= q.dur) continue; const sk = q.n.sk;
    if (q.trip) { if (q.t < ARMED) continue; const by = nearest(w, q, 1.15); if (!by) continue; q.t = 1e9; w.fx.push({ t: 'ring', x: q.x, y: q.y, r: 1.2, el: q.el, heavy: true }, { t: 'sfx', k: 'ping', x: q.x, y: q.y }); goes(w, q, by); if (q.n.kn?.twice) { const X = by.x, Y = by.y; w.after(.45, () => { if (w.rigs) goes(w, q, by.dead ? { x: X, y: Y } : by); }); } continue; }
    q.cd -= dt; if (q.cd > 0) continue; const by = nearest(w, q, reachOf(sk, q.n)); if (!by) continue; q.cd = Math.max(.3, q.n.time * 1.15, q.n.cd + q.n.time); q.seed++; goes(w, q, by); if (q.n.echo) w.after(.2, () => { if (!by.dead) goes(w, q, by); });
  }
  if (w.rigs.some(q => q.t >= q.dur)) { for (const q of w.rigs) if (q.t >= q.dur && q.t < 1e8) w.fx.push({ t: 'pop', x: q.x, y: q.y, el: q.el, r: .5 }); w.rigs = w.rigs.filter(q => q.t < q.dur); }
}
function nearest(w, q, r) { let best = null, bd = 1e9; for (const m of w.near(q.x, q.y, r)) { if (!m.awake && !m.straw && !m.duel && !q.trip) continue; const d = H(m.x - q.x, m.y - q.y); if (d < bd && w.zone.sight(q.x, q.y, m.x, m.y)) { bd = d; best = m; } } return best; }
function goes(w, q, by) {
  const n = q.n; q.did = w.time; q.face = Math.atan2(by.y - q.y, by.x - q.x); const s = { x: q.x, y: q.y, id: w.id, cls: w.body.cls, rig: true };
  w.exec(s, q.sid, by.x, by.y, n, true, q.seed); w.send(['c', q.sid, r2(q.x), r2(q.y), r2(by.x), r2(by.y), n.n, r2(n.area), ELEMENTS.indexOf(n.el), n.chains, q.seed, n.pierce, w.waysOf(n), n.v || 0, 1]);
}
// ---------- in the round ----------
export const nextAlong = w => { const bar = w.body.bar; return (sid => { const at = bar.indexOf(sid); if (at < 0) return null; for (let i = 1; i < 5; i++) { const k = bar[(at + i) % 5], s = SKILLS[k]; if (!s || k === sid || s.great || s.cd > 4 || !s.eff && !s.base || ['travel', 'buff', 'minion'].some(t => s.tags.includes(t)) || ['haul', 'string'].includes(s.exec) || !usable(k, w.st)) continue; return k; } return null; }); };
export function round(w, act, n, seed) {
  const c = (w.turns ||= {}); if ((c[act.sid] = (c[act.sid] || 0) + 1) % (ROUND - (n.kn?.often || 0))) return; const k = nextAlong(w)(act.sid); if (!k) return; const q = scaled(w.num(k), .7), m = w.me;
  w.after(.12, () => { if (m.dead) return; const a = Math.atan2(act.ay - m.y, act.ax - m.x), d = Math.min(q.sk.range || 99, H(act.ax - m.x, act.ay - m.y)), at = { sid: k, ax: m.x + Math.cos(a) * d, ay: m.y + Math.sin(a) * d }; w.fx.push({ t: 'ring', x: m.x, y: m.y, r: .9, el: q.el, slow: true }); if (q.f.stand || q.f.trip) plant(w, at, q, seed); else w.play(k, at.ax, at.ay, q, seed + 7); });
}
// ---------- a hit that skips ----------
export function skips(w, m, v, n) {
  if (w.time - (w.skipT ?? -9) > .1) { w.skipT = w.time; w.skipN = 0; } if (++w.skipN > 5) return; const bare = { dmg: Object.fromEntries(ELEMENTS.map(e => [e, e === n.el ? v * SKIPS : 0])), total: v * SKIPS, crit: 0, critMult: 1, el: n.el, ailment: 0, bare: true, id: n.id };
  const hop = (from, seen, left) => w.after(.08, () => { let best = null, bd = 4.2; for (const o of w.near(from.x, from.y, 4.2)) { const d = H(o.x - from.x, o.y - from.y); if (!seen.includes(o) && !o.duel && (o.awake || o.straw) && d < bd && w.zone.sight(from.x, from.y, o.x, o.y)) { bd = d; best = o; } } if (!best) return; w.fx.push({ t: 'bolt', pts: [[from.x, from.y], [best.x, best.y]], el: n.el }); const at = { x: best.x, y: best.y }; w.hit(best, bare); if (left) hop(at, [...seen, best], left - 1); });
  hop({ x: m.x, y: m.y }, [m], n.kn?.hops || 0);
}
// ---------- shots that go round you, and shots that come home ----------
export function launch(w, s, src, n) {
  s.src = src; if (!n.f?.orbit || s.splash) return s; const all = w.shots.filter(o => o.orb && o.src === src); if (all.length >= RINGFUL) all[0].dead = true; w.orbs = (w.orbs || 0) + 1; s.orb = 1.3 + w.orbs % 3 * .42; s.ang = Math.atan2(s.vy, s.vx); s.v = Math.max(9, Math.min(16, H(s.vx, s.vy))); s.life = 2.6; s.lap = 0; return s;
}
export function circle(w, s, dt) {
  const o = s.src === w.me && w.me.dead ? null : s.src; if (!o || (s.life -= dt) <= 0) { s.dead = true; return; } const sp = 6.283 / LAP * (1.3 / s.orb) ** .4; s.ang += sp * dt; s.lap += dt; if (s.lap > LAP) { s.lap = 0; s.hitSet.clear(); }
  s.x = o.x + Math.cos(s.ang) * s.orb; s.y = o.y + Math.sin(s.ang) * s.orb; s.vx = -Math.sin(s.ang) * s.v; s.vy = Math.cos(s.ang) * s.v;
  if (s.n.kn?.shield && s.own) for (const f of w.shots) if (f.foe && !f.dead && H(f.x - s.x, f.y - s.y) < .55 + f.r) { f.dead = true; w.pop(f); }
  for (const m of w.near(s.x, s.y, s.r + .1)) { if (s.hitSet.has(m.id)) continue; s.hitSet.add(m.id); if (s.own) w.hit(m, s.n); w.pop(s); }
}
// True if it turned round and is on its way. `on` is whatever stopped it, which it has hit enough for now.
export function homeward(w, s, on, ox, oy) {
  if (!s.n?.f?.back || s.home || s.half || s.splash || s.hook || !s.src) return false; s.home = true; s.hitSet.clear(); if (on) s.hitSet.add(on.id); if (ox !== undefined) { s.x = ox; s.y = oy; } s.pierce = (s.n.pierce || 0) + 3; s.life = 1.6; bend(s); w.fx.push({ t: 'pop', x: s.x, y: s.y, el: s.el, r: .35 }); return true;
}
export function bend(s) { const v = H(s.vx, s.vy), a = Math.atan2(s.src.y - s.y, s.src.x - s.x); s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; if (H(s.src.x - s.x, s.src.y - s.y) < .45) s.dead = true; }
