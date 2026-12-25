// The tenth act, Brought Back: the harbour on the night the sea left it, the road it went away down with everything on its back,
// and the place, halfway down, where somebody had gone in. Here is what is its own about it: the shape of the three places, how
// nine of its creatures behave, its three new boss moves, what goes by, and who has hold of the other end of the rope.
const R = v => Math.round(v * 100) / 100, C = Math.cos, S = Math.sin;
export const BACK = ['thatnight', 'flit', 'wentin'], BACK_TIER = 29; // Soundings turn it up only below this
const look = (m, p) => { m.left = (p.x - m.x) - (p.y - m.y) < 0; };
const strip = (w, x, y, a, len, wide, ms, dmg, lvl, el) => w.attack(['b', R(x), R(y), R(a), R(len), wide, Math.round(ms), Math.round(dmg), lvl, el || 'phys']), ring = (w, x, y, r, ms, dmg, lvl, el) => w.attack(['a', R(x), R(y), r, Math.round(ms), Math.round(dmg), lvl, el || 'phys']);
const near = (b, m, p, d, dt) => { const def = m.def; if (d <= def.range && b.w.zone.sight(m.x, m.y, p.x, p.y)) { look(m, p); return true; } b.walk(m, p, d, dt); return false; };
const busy = (m, rest, t) => { m.hop = m.def.rest + rest; m.st = 2; m.t = m.def.wind + t; m.act = null; };
// A yard full of them all pointing at once is a floor with nowhere left to stand, so the ones that are close together take it in turns.
const turns = (b, m, far, until) => { let n = 0; for (const o of b.w.mobs.values()) if (o !== m && !o.dead && o.type === m.type && o.hop > until && Math.hypot(o.x - m.x, o.y - m.y) < far && ++n > 1) return false; return true; };
export const OWN = {
  // open: both sides at once. Shut: you were in the middle
  bang(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0 || !turns(b, m, 4, .5)) return; const w = b.w, def = m.def, a = Math.atan2(p.y - m.y, p.x - m.x), W = def.wind * 1000; busy(m, 1.7, .55);
    for (const s of [-.62, .62]) strip(w, m.x, m.y, a + s, def.range + .4, 1.5, W + 80, m.dmg * .9, m.lvl, def.el); strip(w, m.x, m.y, a, def.range + .8, 1.7, W + 560, m.dmg, m.lvl, def.el);
  },
  // it goes past you, and then what it was floating on does
  towline(b, m, p, d, dt, rate) {
    const z = b.w.zone, def = m.def; if (m.hop > 0 || d > def.range || !(p.lamp ? z.sight(m.x, m.y, p.x, p.y) : z.clear(m.x, m.y, p.x, p.y, .3))) { if (m.hop < 1.2) b.walk(m, p, d, dt); return; }
    const a = Math.atan2(p.y - m.y, p.x - m.x), l = Math.min(def.range + 1.6, d + 2); m.hop = def.rest + 2.2; look(m, p); b.charge(m, a, l, def.wind, Math.round(m.dmg), def.el || 'phys', rate); for (const s of [-1, 1]) strip(b.w, m.x, m.y, a + s * .5, l * .95, 1.15, def.wind * 1000 + 620, m.dmg * .75, m.lvl, 'cold');
  },
  // north, south, east and west. And then the other four
  compass(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0 || !turns(b, m, 5, .75)) return; const w = b.w, def = m.def, a = Math.atan2(p.y - m.y, p.x - m.x), W = def.wind * 1000; busy(m, 2.2, .75);
    for (let i = 0; i < 8; i++) strip(w, m.x, m.y, a + i * .7854, def.range + .5, 1.05, i % 2 ? W + 760 : W + 80, m.dmg * .8, m.lvl, def.el);
  },
  // both doors, and then everything that was on the hangers
  doors(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0) return; const w = b.w, def = m.def, W = def.wind * 1000; busy(m, 2.2, .7); ring(w, m.x + (p.x - m.x) / d * 1.5, m.y + (p.y - m.y) / d * 1.5, 1.8, W + 60, m.dmg, m.lvl, def.el);
    w.after(def.wind + .5, () => { if (!m.dead && w.owner && m.awake) w.attack(['p', R(m.x), R(m.y), R(Math.atan2(p.y - m.y, p.x - m.x)), 5, .95, 6.4, Math.round(m.dmg * .7), m.lvl, 'phys']); });
  },
  // to you. To me. To you
  heavyend(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0) return; const w = b.w, def = m.def, x = p.x, y = p.y, o = Math.random() * 6.283, W = def.wind * 1000; busy(m, 3, .8); ring(w, x, y, 2.1, W + 500, m.dmg, m.lvl, def.el);
    for (let i = 0; i < 6; i++) ring(w, x + C(o + i * 1.0472) * 3.5, y + S(o + i * 1.0472) * 3.5, 1.05, W + 950 + i * 90, m.dmg * .7, m.lvl, 'storm');
  },
  // holds it up to see who it is, and then along a bit
  lampsweep(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0) return; const w = b.w, def = m.def, s = m.id % 2 ? 1 : -1, a = Math.atan2(p.y - m.y, p.x - m.x) - s * .5; busy(m, 2.5, .9); for (let i = 0; i < 4; i++) strip(w, m.x, m.y, a + s * i * .36, def.range + .8, 1.1, def.wind * 1000 + 120 + i * 270, m.dmg * .9, m.lvl, def.el);
  },
  // it is all round you before it is anywhere in particular. The way out is not to be there when it gets to the middle
  closein(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt)) return; if (m.hop > 0) { if (d > 2) b.walk(m, p, d, dt); return; } const w = b.w, def = m.def, x = p.x, y = p.y, o = Math.random() * 6.283; busy(m, 2.7, .4);
    for (let i = 0; i < 9; i++) ring(w, x + C(o + i * .698) * 3.1, y + S(o + i * .698) * 3.1, 1.05, 850 + i * 25, m.dmg * .8, m.lvl, def.el); ring(w, x, y, 1.75, 1850, m.dmg, m.lvl, def.el);
  },
  // one. And one. And one
  slosh(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0) return; const w = b.w, def = m.def; busy(m, 3, 1.5); const step = i => { if (i && (m.dead || !w.owner || !m.awake)) return; const e = Math.hypot(p.x - m.x, p.y - m.y) || 1, l = Math.min(3.1, e), q = w.zone.nearestFree(m.x + (p.x - m.x) / e * l, m.y + (p.y - m.y) / e * l, .4); ring(w, q.x, q.y, 1.6, 720, m.dmg * (i === 2 ? 1.1 : .85), m.lvl, def.el); w.after(.7, () => { if (!m.dead && w.owner && m.awake) { w.attack(['j', m.id, R(q.x), R(q.y)]); m.x = q.x; m.y = q.y; } }); if (i < 2) w.after(.74, () => step(i + 1)); }; step(0);
  },
  // it nearly says it. It nearly says it again
  almost(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt)) return; if (m.hop > 0) { if (d < 3.2) b.walk(m, p, d, dt, true); return; } const w = b.w, def = m.def; busy(m, 2, .5); for (const [s, n, wide] of [[def.wind, 1, 0], [def.wind + .28, 2, .34], [def.wind + .56, 3, .62]]) w.after(s, () => { if (!m.dead && w.owner && m.awake) w.attack(['p', R(m.x), R(m.y), R(Math.atan2(p.y - m.y, p.x - m.x)), n, wide, def.ps, Math.round(m.dmg * .8), m.lvl, def.el]); });
  },
};
// q: { p, ang, mad, rng, z, A circle, B strip, after }. Each returns how long the boss is busy.
export const MOVES = {
  // laid properly, each one over the join of the two below. First the odd ones, then the even
  bond(m, { p, ang, mad, B, after }) { const x = p.x, y = p.y, a = ang, lay = (odd, ms) => { for (let r = -2; r < 3; r++) for (let i = -2; i < 3; i++) { if ((i + r & 1) !== odd) continue; const u = r * 2, v = i * 3 + (r & 1 ? 1.5 : 0) - 1.35, X = x + C(a) * u - S(a) * v, Y = y + S(a) * u + C(a) * v; B(X, Y, a + 1.5708, 2.7, 1.7, ms, 1.1); } }; lay(0, 1000); after(.95, () => lay(1, 1000)); if (mad) after(1.9, () => lay(0, 1000)); return mad ? 3.6 : 2.6; },
  // the lights go off, one room at a time, and there is always one she has not got to yet
  lightsout(m, { p, mad, rng, A, after }) { const go = (x, y, ms) => { const a = rng() * 6.283, lx = x + C(a) * 3, ly = y + S(a) * 3; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) { const X = x + i * 2.6 + (j & 1 ? 1.3 : 0), Y = y + j * 2.25; if (Math.hypot(X - x, Y - y) < 7.6 && Math.hypot(X - lx, Y - ly) > 2.35) A(X, Y, 1.5, ms, 1.35); } return [lx, ly]; }; const [x, y] = go(p.x, p.y, 1650); if (mad) after(1.75, () => go(x, y, 1550)); return mad ? 3.8 : 2.2; },
  // everything goes down the same way, from the outside in. When it has gone by, go the other way
  under(m, { p, mad, rng, A, after }) { const go = () => { const x = p.x, y = p.y, o = rng() * 6.283; [[6.8, 14, 1.5, 950, 0], [4.5, 9, 1.35, 1150, .5], [2.35, 6, 1.1, 1300, 1.05]].forEach(([r, n, z, ms, late]) => { const go = () => { for (let i = 0; i < n; i++) A(x + C(o + i / n * 6.283) * r, y + S(o + i / n * 6.283) * r, z, ms, 1.25); }; late ? after(late, go) : go(); }); after(2.36, () => A(x, y, 1.35, 1400, 1.5)); }; go(); if (mad) after(3.9, go); return mad ? 6.6 : 3.9; },
};
export const COOL = { bond: 8, lightsout: 10, under: 10 };
export const PASSING = {
  // slates, off a roof, in the order they were put on
  slates(w, p, x, y, dmg, lvl) { const a = Math.random() * 6.283; for (let i = 0; i < 7; i++) { const u = (i - 3) * 1.9, v = i % 2 ? .8 : -.8; ring(w, p.x + C(a) * u - S(a) * v, p.y + S(a) * u + C(a) * v, 1.1, 1050 + i * 170, dmg, lvl, 'phys'); } },
  // that was on the top. It was not tied on. It bounces
  leftbehind(w, p, x, y, dmg, lvl) { const a = Math.random() * 6.283; for (let i = 0; i < 4; i++) ring(w, p.x + C(a) * (i * 2.9 - 1.5), p.y + S(a) * (i * 2.9 - 1.5), 1.9 - i * .28, 1200 + i * 420, dmg * (1 - i * .1), lvl, 'phys'); },
  // the same way as everything else
  current(w, p, x, y, dmg, lvl) { const a = Math.random() * 6.283; for (let i = -1; i < 2; i++) strip(w, p.x - C(a) * 8 - S(a) * i * 3.7, p.y - S(a) * 8 + C(a) * i * 3.7, a, 16, 1.7, 1250 + (i + 1) * 260, dmg, lvl, 'cold'); },
};
// ---------- who has hold of the other end ----------
// Everybody you went and fetched is up there, on the side of the boat. As it pulls harder, another line comes down.
export const LINES = [[.78, 'Corrie has got hold of one end of this. He says to say that he never lets go of anything'], [.52, 'Somebody is ringing a bell up there, and shouting your name. The whole boat is shouting your name'], [.27, 'There is a lamp over the side. Long, short, short. Long, short, short']];
export function stepBack(w, dt) {
  const z = w.zone; if (z.def.set !== 'wentin') return; const m = w.mobs.get(0), me = w.me; if (!m || m.type !== 'thepull') return;
  if (m.dead || !m.awake) { if (!m.dead && m.hp >= 1) z.lines = 0; } else { const n = LINES.filter(l => m.hp < l[0]).length; if (n > (z.lines || 0) && w.time > 1) { z.lines = n; const a = Math.atan2(me.y - m.y, me.x - m.x) + (n - 2) * .7, q = z.nearestFree(m.x + C(a) * 5.4, m.y + S(a) * 5.4, .5); w.fields.push({ k: 'lifeline', x: q.x, y: q.y, r: 2.5, t: 0, dur: 16, n, el: 'fire' }); w.say(LINES[n - 1][1], 'good'); w.fx.push({ t: 'sfx', k: n === 2 ? 'toll1' : 'lifeline' }, { t: 'ring', x: q.x, y: q.y, r: 2.5, el: 'fire', slow: true }); } }
  if (!me.dead) for (const f of w.fields) if (f.k === 'lifeline' && Math.hypot(f.x - me.x, f.y - me.y) < f.r) { me.life = Math.min(w.st.maxLife, me.life + w.st.maxLife * .07 * dt); me.mana = Math.min(w.st.maxMana, me.mana + w.st.maxMana * .06 * dt); }
}
// ---------- the places ----------
// streets, going down to a wall. In the middle of some of the blocks there is a basin, with nothing left in it but the chain
export function carveNight(z, rng, disc, FLOOR, VOID) {
  const N = 4, U = (z.w - 16) / (N - 1), at = (i, j) => [8 + i * U, 8 + j * U], box = (x, y, w, h, v = FLOOR) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = Math.round(x + i), Y = Math.round(y + j); if (X > 3 && Y > 3 && X < z.w - 4 && Y < z.h - 4) z.set(X, Y, v); } };
  const edges = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (i < N - 1) edges.push([i, j, i + 1, j]); if (j < N - 1) edges.push([i, j, i, j + 1]); } const up = Array.from({ length: N * N }, (_, i) => i), top = i => up[i] === i ? i : top(up[i]); let spare = 5;
  for (const [a, b, c, d] of rng.shuffle(edges)) { const s = top(a + b * N), e = top(c + d * N); if (s === e && spare-- <= 0) continue; up[s] = e; const [x, y] = at(a, b), w = rng.int(4, 5); if (b === d) box(x - 2, y - 2, U + 4, w); else box(x - 2, y - 2, w, U + 4); }
  for (const k of rng.shuffle(up.map((_, i) => i)).slice(0, 5)) { const [x, y] = at(k % N, k / N | 0); disc(z, x, y, rng.range(4.2, 5.4)); }
  for (let n = 0; n < 3; n++) { const i = rng.int(0, N - 2), j = rng.int(0, N - 2), [x, y] = at(i, j), w = rng.int(6, 8), h = rng.int(6, 8); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const X = Math.round(x + U / 2 - w / 2 + a), Y = Math.round(y + U / 2 - h / 2 + b); if (z.at(X, Y) !== FLOOR) z.set(X, Y, VOID); } }
  const s = at(0, N - 1), b = at(N - 1, 0); disc(z, s[0], s[1], 4.6); disc(z, b[0] - 1, b[1] + 1, 8.4); return { spawn: { x: Math.floor(s[0]) + .5, y: Math.floor(s[1]) + .5 }, boss: { x: Math.floor(b[0] - 1) + .5, y: Math.floor(b[1] + 1) + .5 } };
}
// one long road, back and forth, as wide as something that was not looking where it was going. It put its feet down either side
export function carveFlit(z, rng, disc, FLOOR, VOID) {
  const W = z.w, n = 4, L = 10, Q = W - 11, pts = [], Y = i => W - 11 - i * (W - 22) / (n - 1); for (let i = 0; i < n; i++) { const [a, b] = i % 2 ? [Q, L] : [L, Q]; for (let k = 0; k <= 8; k++) pts.push([a + (b - a) * k / 8, Y(i) + (k && k < 8 ? rng.range(-2.4, 2.4) : 0)]); }
  const walk = (l, r) => { for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], e = Math.hypot(c - a, d - b); for (let t = 0; t <= e; t += .7) disc(z, a + (c - a) * t / e, b + (d - b) * t / e, r + S(t * .4 + i) * .5); } }; walk(pts, 3);
  for (let i = 2; i < pts.length - 2; i += 2) if (rng.chance(.7)) disc(z, pts[i][0], pts[i][1] + rng.pick([-2, 2]), rng.range(3.6, 5)); if (rng.chance(.5)) { const a = pts[rng.int(12, 14)]; walk([a, [a[0], Y(2)]], 2); }
  const wet = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = Math.round(x + i), Yy = Math.round(y + j); if (i * i + j * j <= r * r && X > 2 && Yy > 2 && X < W - 3 && Yy < W - 3 && z.at(X, Yy) !== FLOOR) z.set(X, Yy, VOID); } }; for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) wet(L + 6 + k * (Q - L - 8) / 3 + rng.range(-3, 3), (Y(i) + Y(i + 1)) / 2 + (k % 2 ? 1.6 : -1.6), rng.int(3, 4));
  const s = pts[0], b = pts.at(-1); disc(z, s[0], s[1], 4.4); disc(z, b[0] + 2, b[1] + 1, 8.6); return { spawn: { x: Math.floor(s[0]) + .5, y: Math.floor(s[1]) + .5 }, boss: { x: Math.floor(b[0] + 2) + .5, y: Math.floor(b[1] + 1) + .5 } };
}
// wherever the light from the top gets down to, and nowhere else. It gets down to fewer places the further you go
export function carveWentin(z, rng, disc, FLOOR, VOID) {
  for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) z.set(x, y, VOID); const n = 4, m = 3, U = (z.w - 20) / (n - 1), V = (z.h - 22) / (m - 1), l = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = j % 2 ? n - 1 - i : i; l.push([10 + k * U + rng.range(-1.6, 1.6), z.h - 11 - j * V + rng.range(-1.6, 1.6)]); }
  const beam = (a, b, w) => { const [x, y] = l[a], [X, Y] = l[b], e = Math.hypot(X - x, Y - y), o = rng.range(-3, 3); for (let t = 0; t <= e; t += .5) { const u = t / e, q = S(u * 3.1416) * o; disc(z, x + (X - x) * u - (Y - y) / e * q, y + (Y - y) * u + (X - x) / e * q, w); } };
  l.forEach(([x, y], i) => { if (i < l.length - 1) disc(z, x, y, 7.2 - i * .16 + rng.range(-.5, .4)); }); for (let i = 0; i < l.length - 1; i++) beam(i, i + 1, 1.9); beam(...rng.pick([[1, 6], [2, 5], [5, 10], [0, 7]]), 1.7);
  const [sx, sy] = l[0], [bx, by] = l.at(-1); disc(z, bx, by, 8.8); return { spawn: { x: Math.floor(sx) + .5, y: Math.floor(sy) + .5 }, boss: { x: Math.floor(bx) + .5, y: Math.floor(by) + .5 } };
}
