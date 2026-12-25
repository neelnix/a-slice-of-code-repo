// The last six, one to a class, from level 40. Each is about what its class does already: a Breaker stands there, a Harpooner
// keeps moving, a Tidecaller joins things up, a Lamplighter lights them, a Bellringer rings, a Longliner has rope.
// Played by everybody from the same cast, like the others; only your own do harm on your screen.
import { endOld } from './rng.js'; import { thicker } from './stats.js';
import { lay } from './hooks.js';
import { crush } from './smash.js';
const H = Math.hypot, C = Math.cos, S = Math.sin, TAU = Math.PI * 2;
const light = m => !m.def.boss && !m.def.part && !m.def.crew && !m.duel && m.rar !== 2;
export const FORTY = { brace, swing, ice, tower: sweep, carillon, splice };
export const SPARE = .3, BACK = 3.5, SHARE = .34, SWEEP = 1.7;
// ---------- Stand fast ----------
// What you are spared while you stand there is put by, and all of it goes back at once.
function brace(w, src, sk, ax, ay, n, own, r) {
  const f = { k: 'brace', x: src.x, y: src.y, r, t: 0, dur: sk.dur, el: n.el, who: src, sk, n, own, spared: 0, blows: 0 }; w.fields.push(f); w.fx.push({ t: 'ring', x: f.x, y: f.y, r: 1.3, el: 'phys', heavy: true });
  w.after(sk.dur, () => { if (src.dead) return; const k = 1 + Math.min(BACK, f.spared * (sk.x === 'parry' ? 14 : 6)), R = r * Math.min(1.35, .9 + k * .1); w.fx.push({ t: 'ring', x: src.x, y: src.y, r: R, el: n.el, heavy: true }, { t: 'shake', v: .2 + k * .07 }, { t: 'sfx', k: 'slam', x: src.x, y: src.y }, ...(f.blows ? [{ t: 'word', x: src.x, y: src.y, v: `${f.blows} returned`, el: n.el, both: f.blows > 5 }] : []));
    if (own) { crush(w, src.x, src.y, R); for (const m of w.near(src.x, src.y, R)) w.hit(m, n, { mult: k, knock: .9, fx: src.x, fy: src.y }); } });
}
// Called with every blow you are about to take. Friends standing in a wide one are half covered.
export function braced(w, v) {
  let k = 1; for (const f of w.fields) if (f.k === 'brace') { if (f.who === w.me) { k = Math.min(k, SPARE); f.spared += v * (1 - SPARE) / w.st.maxLife; f.blows++; w.fx.push({ t: 'sfx', k: 'clank', x: w.me.x, y: w.me.y }); } else if (f.sk.x === 'all' && H(f.who.x - w.me.x, f.who.y - w.me.y) < f.r) k = Math.min(k, .5); } return v * k;
}
// ---------- Swing shot ----------
// Round the spot you point at on the end of a line, shooting inwards the whole way. The line is taken in where rock is in the way. The path is worked out first, the same for everybody.
export function swingPath(z, x, y, ax, ay, turn, steps) {
  const way = dir => { const d0 = Math.max(.1, H(x - ax, y - ay)), R = Math.max(2, Math.min(5.5, d0)), a0 = Math.atan2(y - ay, x - ax), out = []; let px = x, py = y, was = d0; for (let i = 1; i <= steps; i++) { const q = i / steps, a = a0 + dir * turn * q, d = d0 + (R - d0) * Math.min(1, q * 3); let at = null; for (const u of [1.12, .9, .75, .6, .45]) { const e = u > 1 ? Math.min(d, was * u) : Math.min(d, was) * u, X = ax + C(a) * e, Y = ay + S(a) * e; if (e > .8 && z.free(X, Y, .3) && z.sight(px, py, X, Y)) { at = [X, Y, a]; was = e; break; } } if (!at) break; out.push(at); [px, py] = at; } return out; };
  const l = way(1), r = way(-1); return r.length > l.length ? r : l;
}
function swing(w, src, sk, ax, ay, n, own) {
  const steps = 22, path = swingPath(w.zone, src.x, src.y, ax, ay, sk.turn * Math.PI, steps), each = n.time / steps, f = { k: 'swing', x: ax, y: ay, r: 1, t: 0, dur: Math.max(.3, path.length * each), el: n.el, who: src }; w.fields.push(f); if (src === w.me) { w.me.safe = Math.max(w.me.safe, f.dur + .15); w.me.dash = null; }
  const shot = (x, y) => { const a = Math.atan2(ay - y, ax - x); if (src !== w.me) src.face = a; w.shots.push({ x, y, vx: C(a) * sk.speed, vy: S(a) * sk.speed, life: Math.max(.25, (H(ax - x, ay - y) + 2.5) / sk.speed), r: sk.size, pierce: n.pierce, el: n.el, kind: 'harpoon', own, n, knock: 0, hitSet: new Set() }); w.fx.push({ t: 'sfx', k: 'proj', el: n.el, x, y }); };
  path.forEach(([x, y, a], i) => w.after(i * each, () => { if (src.dead) return; if (src === w.me) { Object.assign(w.me, { x, y, face: a + Math.PI, moving: true }); w.me.left = C(a + Math.PI) - S(a + Math.PI) < 0; } }));
  const many = Math.round(sk.ticks * thicker(n.n)); for (let i = 0; i < many; i++) w.after(.02 + i * n.time / many, () => { if (src.dead) return; const at = path[Math.min(path.length - 1, Math.floor(i / many * steps))] || [src.x, src.y]; shot(at[0], at[1]); }); // with no room to swing you stand and shoot
}
// ---------- Black ice ----------
// Whatever you hit on it, everybody else on it feels some of.
function ice(w, src, sk, ax, ay, n, own, r) {
  const old = w.fields.find(f => f.k === 'ice' && f.who === src); if (old) old.t = old.dur; const f = { k: 'ice', x: ax, y: ay, r, t: 0, dur: sk.dur, el: n.el, who: src, sk, n, own, shared: 0 }; w.fields.push(f); w.fx.push({ t: 'ring', x: ax, y: ay, r, el: 'cold', slow: true }); if (own) for (const m of w.near(ax, ay, r)) w.hit(m, { ...n, bare: true }, { mult: .7, chill: true });
}
const crackIce = (w, f) => { if (f.cracked) return; f.cracked = true; f.t = Math.max(f.t, f.dur - .25); w.fx.push({ t: 'ring', x: f.x, y: f.y, r: f.r * 1.05, el: 'cold', heavy: true }, { t: 'sfx', k: 'shatter', x: f.x, y: f.y }, { t: 'splat', x: f.x, y: f.y, n: 16, up: 10 }); if (f.own) { crush(w, f.x, f.y, f.r); for (const m of w.near(f.x, f.y, f.r)) w.hit(m, { ...f.n, bare: true, tied: true }, { mult: 1 + Math.min(12, f.shared) * .06, chill: true }); } };
export function iced(w, m, v, n) {
  if (n.tied || m.duel) return; const f = w.fields.find(f => f.k === 'ice' && f.own && !f.cracked && f.t > .1 && H(m.x - f.x, m.y - f.y) < f.r); if (!f) return; const mates = w.near(f.x, f.y, f.r).filter(o => o !== m && !o.dead && !o.duel).slice(0, 7); if (!mates.length) return; f.shared++; if (w.time - (f.said ?? -9) > .16) { f.said = w.time; f.lines = mates.map(o => [m.x, m.y, o.x, o.y]); f.lit = w.time; }
  const none = { phys: 0, fire: 0, cold: 0, storm: 0 }, part = { total: v * SHARE, el: n.el, dmg: { ...none, [n.el]: v * SHARE }, crit: 0, critMult: 1, bare: true, tied: true, ailment: 0, leech: 0, area: 1 }; for (const o of mates) w.hit(o, part); if (f.sk.x === 'thin' && f.shared >= 10) crackIce(w, f);
}
// ---------- The sweep ----------
// A tall light whose beam goes round. Every lantern you have standing sends out a shorter one of its own.
function sweep(w, src, sk, ax, ay, n, own, r) {
  endOld(w.fields, 'sweep', src); const at = w.zone.nearestFree(ax, ay), a = Math.atan2(at.y - src.y, at.x - src.x), arms = [{ x: at.x, y: at.y, a, r, k: 1 }]; if (sk.x === 'two') arms.push({ x: at.x, y: at.y, a: a + Math.PI, r, k: 1 });
  for (const q of w.lamps.filter(q => q.src === src && !q.sun && !q.bell).slice(0, 4)) arms.push({ x: q.x, y: q.y, a: a + arms.length * 1.7, r: r * .62, k: .5, lamp: q }); w.fields.push({ k: 'sweep', x: at.x, y: at.y, r, t: 0, dur: sk.dur, el: n.el, who: src, sk, n, own, arms, cd: 0, hits: new Map() }); w.fx.push({ t: 'ring', x: at.x, y: at.y, r: 1.4, el: 'fire', slow: true });
}
const turnTo = (a, b, most) => { const d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + Math.max(-most, Math.min(most, d)); };
function stepSweep(w, f, dt) {
  for (const q of f.arms) {
    const was = q.a, stay = f.sk.x === 'stay'; let to = null; if (stay) { let bd = q.r; for (const m of w.near(q.x, q.y, q.r)) { const d = H(m.x - q.x, m.y - q.y); if (d < bd && w.zone.sight(q.x, q.y, m.x, m.y)) { bd = d; to = m; } } } q.a = stay ? to ? turnTo(q.a, Math.atan2(to.y - q.y, to.x - q.x), dt * 3.4) : q.a + dt * .8 : q.a + dt * TAU / SWEEP; if (!f.own) continue;
    for (const m of w.near(q.x, q.y, q.r)) { const id = m.id + ':' + f.arms.indexOf(q); if (f.t - (f.hits.get(id) ?? -9) < (stay ? .3 : .5)) continue; const d = H(m.x - q.x, m.y - q.y), a = Math.atan2(m.y - q.y, m.x - q.x), wide = Math.atan2(.42 + (m.def.r || .4), Math.max(.4, d)), mid = turnTo(was, a, 9) - was, step = q.a - was; if (mid < Math.min(0, step) - wide || mid > Math.max(0, step) + wide || !w.zone.sight(q.x, q.y, m.x, m.y)) continue; f.hits.set(id, f.t); w.hit(m, f.n, { mult: q.k * (stay ? .52 : 1) }); }
    if ((f.cd -= dt) <= 0) { f.cd = .2; crush(w, q.x + C(q.a) * q.r * .5, q.y + S(q.a) * q.r * .5, .9); }
  }
}
// ---------- Change ringing ----------
// Bells out of nowhere, one on each head in turn, every one a note higher and a little harder than the last.
export const DROP = .34;
function carillon(w, src, sk, ax, ay, n, own, r) {
  const had = new Map(); let first = null; for (let i = 0; i < sk.ticks; i++) w.after(i * sk.every2, () => {
    if (src.dead) return; let to = sk.x === 'one' && first && !first.dead ? first : null; if (!to) { let best = 1e9; for (const m of w.near(ax, ay, 5.5)) { const d = H(m.x - ax, m.y - ay) + (had.get(m) || 0) * 20; if (d < best && w.zone.sight(ax, ay, m.x, m.y)) { best = d; to = m; } } } if (to) had.set(to, (had.get(to) || 0) + 1); first ||= to;
    const a = i * 2.4, x = to ? to.x : ax + C(a) * 1.6, y = to ? to.y : ay + S(a) * 1.6; w.marks.push({ k: 'bellfall', x, y, r, t: 0, dur: DROP, el: n.el, i });
    w.after(DROP, () => { const X = to && !to.dead ? to.x : x, Y = to && !to.dead ? to.y : y; w.fields.push({ k: 'bellsat', x: X, y: Y, r: .9, t: 0, dur: .5, el: n.el, i }); w.fx.push({ t: 'ring', x: X, y: Y, r, el: n.el, brass: true }, { t: 'sfx', k: 'change' + Math.min(7, i % 8), x: X, y: Y }); if (own) { crush(w, X, Y, r); for (const m of w.near(X, Y, r)) w.hit(m, n, { mult: (1 + Math.min(7, i) * .09) * (m === to ? 1 : .6), knock: .15, fx: X + .01, fy: Y }); } });
  });
}
// ---------- Splice ----------
// Tie them together two by two, and let the lines go tight.
export function pairsOf(list, all) { const l = [...list].sort((a, b) => a.id < b.id ? -1 : 1), out = []; if (all) return l.length ? [l] : []; while (l.length > 1) { const a = l.shift(); let far = 0; l.forEach((m, i) => { if (H(m.x - a.x, m.y - a.y) > H(l[far].x - a.x, l[far].y - a.y)) far = i; }); out.push([a, l.splice(far, 1)[0]]); } if (l.length) out.push([l[0]]); return out; }
function splice(w, src, sk, ax, ay, n, own, r) {
  w.fx.push({ t: 'ring', x: ax, y: ay, r, el: 'phys', slow: true }); const go = () => {
    const near = w.near(ax, ay, r).filter(m => !m.dead).slice(0, sk.x === 'all' ? 12 : 8), pairs = pairsOf(near, sk.x === 'all'), f = { k: 'splice', x: ax, y: ay, r, t: 0, dur: sk.delay + .12, el: n.el, pairs, snap: sk.delay }; w.fields.push(f);
    if (own && near.length) for (const m of near) w.hit(m, n, { mult: .12, chill: true });
    w.after(sk.delay, () => { for (const p of pairs) { const l = p.filter(m => !m.dead); if (!l.length) continue; const big = l.find(m => !light(m)), one = l.length < 2, x = one ? ax : big ? big.x : l.reduce((s, m) => s + m.x, 0) / l.length, y = one ? ay : big ? big.y : l.reduce((s, m) => s + m.y, 0) / l.length; w.fx.push({ t: 'ring', x, y, r: 1.3, el: n.el, heavy: true }, { t: 'sfx', k: 'snap', x, y }); if (own) { crush(w, x, y, 1.2); for (const m of l) w.hit(m, n, { mult: (one ? .9 : 1) + (big ? .25 : 0) + Math.max(0, l.length - 2) * .05, pull: 9, fx: x, fy: y }); } for (let i = 0; i < (one ? 1 : 2); i++) lay(w, src, x + C(i * 3.1 + 1) * .5, y + S(i * 3.1 + 1) * .5, n, own); } });
  }; go(); if (sk.x === 'again') w.after(sk.delay + .55, go);
}
// What goes on by itself between blows.
export function stepForty(w, dt) { for (const f of w.fields) if (f.k === 'brace') { f.x = f.who.x; f.y = f.who.y; } else if (f.k === 'sweep') stepSweep(w, f, dt); else if (f.k === 'ice' && !f.cracked && f.t > f.dur - .3) crackIce(w, f); }
