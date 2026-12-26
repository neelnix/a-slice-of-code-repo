// The ninth act, Lost Property: the office where whatever was left behind is kept in order, the attic where whatever was put
// away is kept in the dark, and the bottom of the well, where the wishes are. Here is what is its own about it: the shape of the
// places, how ten of its creatures behave, its three new boss moves, and what goes by.
const R = v => Math.round(v * 100) / 100, C = Math.cos, S = Math.sin;
export const LOST = ['luggage', 'attic', 'well'], LOST_TIER = 26; // Soundings turn it up only below this
const look = (m, p) => { m.left = (p.x - m.x) - (p.y - m.y) < 0; };
const strip = (w, x, y, a, len, wide, ms, dmg, lvl, el) => w.attack(['b', R(x), R(y), R(a), R(len), wide, Math.round(ms), Math.round(dmg), lvl, el || 'phys']), ring = (w, x, y, r, ms, dmg, lvl, el) => w.attack(['a', R(x), R(y), r, Math.round(ms), Math.round(dmg), lvl, el || 'phys']);
const near = (b, m, p, d, dt) => { const def = m.def; if (d <= def.range && b.w.zone.sight(m.x, m.y, p.x, p.y)) { look(m, p); return true; } b.walk(m, p, d, dt); return false; };
export const BEAT = 2.6; // the tin soldiers all count the same clock
export const OWN = {
  // opens as wide as it goes, at you. Then it shuts, on whatever is standing round it
  gape(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0) return; const w = b.w, def = m.def; m.hop = def.rest + 1.8; m.st = 2; m.t = def.wind + .55; m.act = null;
    strip(w, m.x, m.y, Math.atan2(p.y - m.y, p.x - m.x), def.range + .9, 2.1, def.wind * 1000 + 100, m.dmg, m.lvl, def.el); ring(w, m.x, m.y, 2.1, def.wind * 1000 + 700, m.dmg * .9, m.lvl, def.el);
  },
  // comes at you, and things fall off it all the way
  barrow(b, m, p, d, dt, rate) {
    const z = b.w.zone, def = m.def; if (m.hop > 0 || d > def.range || !(p.lamp ? z.sight(m.x, m.y, p.x, p.y) : z.clear(m.x, m.y, p.x, p.y, .3))) { if (m.hop < 1.2) b.walk(m, p, d, dt); return; }
    const a = Math.atan2(p.y - m.y, p.x - m.x), l = Math.min(def.range + 1.4, d + 1.6); m.hop = def.rest + 2; look(m, p); b.charge(m, a, l, def.wind, Math.round(m.dmg), def.el || 'phys', rate);
    for (let i = 1; i < 4; i++) { const s = i % 2 ? 1 : -1; ring(b.w, m.x + C(a) * l * i / 4 - S(a) * s * 1.1, m.y + S(a) * l * i / 4 + C(a) * s * 1.1, 1.05, def.wind * 1000 + 450 + i * 160, m.dmg * .7, m.lvl, def.el); }
  },
  // you never see it move. It was over there
  freeze(b, m, p, d, dt) {
    const def = m.def, on = (b.w.time + m.id * .37) % 1.9 < .85; if (d < def.range + .3 && b.w.zone.sight(m.x, m.y, p.x, p.y)) { if (m.hop > 0) return; look(m, p); m.hop = def.rest + .7; m.st = 2; m.t = def.wind; m.act = null; return ring(b.w, m.x, m.y, 1.8, def.wind * 1000, m.dmg, m.lvl, def.el); }
    if (on) b.walk(m, p, d, dt);
  },
  // round goes the handle, and you know what happens on the last note. First it looks one way, and then it goes everywhere
  spring(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0) return; const w = b.w, def = m.def, a = Math.atan2(p.y - m.y, p.x - m.x); m.hop = def.rest + 2.2; m.st = 2; m.t = def.wind + .8; m.act = null;
    strip(w, m.x, m.y, a, def.range + 1, 1.4, def.wind * 1000 + 150, m.dmg, m.lvl, def.el); for (let i = 0; i < 6; i++) ring(w, m.x + C(a + i * 1.047 + .52) * 2.6, m.y + S(a + i * 1.047 + .52) * 2.6, 1.25, def.wind * 1000 + 650 + i * 70, m.dmg * .8, m.lvl, def.el);
  },
  // the needle goes round
  grooves(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0) return; const w = b.w, def = m.def, a = Math.atan2(p.y - m.y, p.x - m.x), s = m.id % 2 ? 1 : -1; if (w.time < (w.rosy || 0)) { m.hop = .3 + Math.random() * .6; return; } w.rosy = w.time + 2.1; m.hop = def.rest + 2.8; m.st = 2; m.t = def.wind + 1.1; m.act = null;
    for (let i = 0; i < 6; i++) strip(w, m.x, m.y, a + s * (i - 1) * .42, def.range + .6, 1.15, def.wind * 1000 + 150 + i * 230, m.dmg * .9, m.lvl, def.el);
  },
  // they all fire on the same beat, wherever they happen to be standing
  drill(b, m, p, d, dt) {
    const w = b.w, def = m.def, beat = Math.floor(w.time / BEAT); if (d > def.range || !w.zone.sight(m.x, m.y, p.x, p.y)) { m.beat2 = beat; return b.walk(m, p, d, dt); } look(m, p); if (m.beat2 === beat) { if (d < 2.6) b.walk(m, p, d, dt, true); return; }
    m.beat2 = beat; m.st = 2; m.t = def.wind; m.act = () => w.attack(['p', R(m.x), R(m.y), R(Math.atan2(p.y - m.y, p.x - m.x)), 1, 0, def.ps, Math.round(m.dmg), m.lvl, def.el || 'phys']);
  },
  // rolls straight past you, turns, and rolls past you again. Three times, and it falls over
  roll(b, m, p, d, dt, rate) {
    const z = b.w.zone, def = m.def; if (m.hop <= 0 && d < def.range && (p.lamp ? z.sight(m.x, m.y, p.x, p.y) : z.clear(m.x, m.y, p.x, p.y, .28))) { m.n = ((m.n || 0) + 1) % 3; m.hop = m.n ? .95 : def.rest + 2; look(m, p); return b.charge(m, Math.atan2(p.y - m.y, p.x - m.x), Math.min(def.range + 2, d + 3), def.wind, Math.round(m.dmg), def.el || 'phys', rate); }
    if (m.hop > 1.4) return; b.walk(m, p, d, dt);
  },
  // tips it out over you, and it spreads
  pour(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0) return; const w = b.w, def = m.def, a = Math.atan2(p.y - m.y, p.x - m.x), W = def.wind * 1000; m.hop = def.rest + 2.4; m.st = 2; m.t = def.wind + .5; m.act = null;
    strip(w, m.x, m.y, a, 3.4, 1.5, W + 100, m.dmg, m.lvl, def.el); ring(w, m.x + C(a) * 4, m.y + S(a) * 4, 1.5, W + 380, m.dmg, m.lvl, def.el); for (const s of [-1, 1]) ring(w, m.x + C(a + s * .4) * 5.8, m.y + S(a + s * .4) * 5.8, 1.35, W + 650, m.dmg * .9, m.lvl, def.el);
  },
  // here; and here; and, a good deal quieter, here
  echo(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt)) { return; } if (m.hop > 0) { if (d < 3.4) b.walk(m, p, d, dt, true); return; } const w = b.w, def = m.def; m.hop = def.rest + 2.8; m.st = 2; m.t = def.wind + 1; m.act = null; const say = (r, k) => ring(w, p.x, p.y, r, 950, m.dmg * k, m.lvl, def.el);
    say(1.9, 1); for (const [s, r, k] of [[.65, 1.5, .8], [1.3, 1.1, .6]]) w.after(s, () => { if (!m.dead && w.owner && m.awake) say(r, k); });
  },
};
// q: { p, ang, mad, rng, z, A circle, B strip, after }. Each returns how long the boss is busy.
export const MOVES = {
  // calls the numbers, in no order anybody can see. The lines between the squares belong to nobody
  tickets(m, { p, mad, rng, A, after }) { const go = () => { const x = p.x, y = p.y, l = Array.from({ length: 9 }, (_, i) => i); for (let i = 8; i > 0; i--) { const j = rng() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } const mid = l.indexOf(4); if (mid > 3) [l[mid], l[1]] = [l[1], l[mid]]; l.forEach((k, i) => A(x + (k % 3 - 1) * 3.4, y + ((k / 3 | 0) - 1) * 3.4, 1.4, 1000 + i * 260, 1.25)); }; go(); if (mad) after(3.5, go); return mad ? 5.6 : 3.4; },
  // somebody has hold of two corners of it. Everything close, and then everything that got out of the way
  whisk(m, { p, mad, rng, A, after }) { const x = m.x, y = m.y, close = late => A(x, y, 3.3, 950 + late, 1.4), far = late => { const o = rng() * 6.283; for (let i = 0; i < 12; i++) A(x + C(o + i * .5236) * 5.3, y + S(o + i * .5236) * 5.3, 1.75, 950 + late, 1.3); }; close(0); far(800); if (mad) after(1.7, () => close(250)); return mad ? 3.2 : 2.2; },
  // it was this big. No. It was this big
  thisbig(m, { p, ang, mad, rng, B, after }) { const x = p.x, y = p.y, tell = (a, late) => [1.5, 3.2, 5].forEach((v, i) => B(x - C(a) * (5 + i * 2), y - S(a) * (5 + i * 2), a, 10 + i * 4, v, 900 + late + i * 620, 1.25 + i * .08)); tell(ang + 1.5708 + (rng() - .5) * .5, 0); if (mad) after(2.7, () => { const q = Math.atan2(p.y - m.y, p.x - m.x); B(m.x, m.y, q, 13, 3.2, 1050, 1.45); }); return mad ? 4 : 2.7; },
};
export const COOL = { tickets: 9, whisk: 8, thisbig: 9 };
export const PASSING = {
  // a stack goes over, from the bottom up: one, and then two, and then three
  topple(w, p, x, y, dmg, lvl) { const a = Math.random() * 6.283, ox = p.x - C(a) * 4.4, oy = p.y - S(a) * 4.4; for (let r = 0; r < 4; r++) for (let i = 0; i <= Math.min(2, r); i++) { const o = (i - Math.min(2, r) / 2) * 2.3; ring(w, ox + C(a) * r * 2.2 - S(a) * o, oy + S(a) * r * 2.2 + C(a) * o, 1.2, 1150 + r * 260, dmg, lvl, 'phys'); } },
  // only tread on the joists. It was every other one a moment ago
  joists(w, p, x, y, dmg, lvl) { const a = Math.random() < .5 ? 0 : 1.5708; for (let i = -1; i < 2; i++) strip(w, p.x - C(a) * 5.5 - S(a) * i * 2, p.y - S(a) * 5.5 + C(a) * i * 2, a, 11, 1.6, i % 2 ? 2250 : 1300, dmg, lvl, 'phys'); },
  // a handful of coins, coming down in a ring that gets smaller
  wishes(w, p, x, y, dmg, lvl) { const a = Math.random() * 6.283, s = Math.random() < .5 ? 1 : -1; for (let i = 0; i < 9; i++) { const r = 4.6 * (1 - i / 8), q = a + s * i * .95; ring(w, p.x + C(q) * r, p.y + S(q) * r, i < 8 ? 1.05 : 1.5, 1050 + i * 130, dmg, lvl, 'cold'); } },
};
// ---------- the places ----------
// aisle after aisle of shelving, all alike. Somebody has taken things down here and there, so there are ways through
export function carveLuggage(z, rng, disc, FLOOR) {
  const L = 6, Q = z.w - 7, N = 7, H = 5, G = 3, Y = i => z.h - 11 - i * (H + G), box = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (x + i > 3 && y + j > 3 && x + i < z.w - 4 && y + j < z.h - 4) z.set(x + i, y + j, FLOOR); };
  for (let i = 0; i < N; i++) { const a = rng.int(0, 5), b = rng.int(0, 5); box(L + (i % 2 ? 0 : a) * (i > 0), Y(i), Q - L - a - b, H); if (i === N - 1) continue; const ends = i % 2 ? [L + 1, L + 9] : [Q - 12, Q - 5]; box(rng.int(ends[0] + 4, ends[1]), Y(i) - G, 4, G + 1); const m = rng.int(1, 2); for (let k = 0; k < m; k++) box(rng.int(L + 12, Q - 16), Y(i) - G, rng.int(2, 4), G + 1); if (rng.chance(.45)) box(rng.int(L + 14, Q - 26), Y(i) - G, 10, G + 1); }
  const top = Y(N - 1), boss = { x: L + 12.5, y: top + 2.5 }, spawn = { x: L + 3.5, y: Y(0) + 2.5 }; box(L, Y(0), 14, H); disc(z, boss.x, boss.y, 7.5); box(L + 5, top, Q - L - 14, H); return { spawn, boss };
}
// nine lofts under nine roofs, one after another, because nobody ever built the walls right up to the top
export function carveAttic(z, rng, disc, FLOOR, VOID) {
  const U = (z.w - 8) / 3, T = Math.floor(U) - 3, at = i => { const r = i / 3 | 0, k = r % 2 ? 2 - i % 3 : i % 3; return [5 + Math.round(k * U), z.h - 5 - T - Math.round(r * U)]; }, box = (x, y, w, h, v = FLOOR) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (x + i > 3 && y + j > 3 && x + i < z.w - 4 && y + j < z.h - 4) z.set(x + i, y + j, v); };
  for (let i = 0; i < 9; i++) { const [x, y] = at(i), c = rng.int(2, 4); for (let j = 0; j < T; j++) { const e = Math.max(0, c - j, c - (T - 1 - j)); box(x + e, y + j, T - e * 2, 1); } if (i && i < 8) for (let n = rng.int(2, 4); n > 0; n--) box(x + rng.int(4, T - 7), y + rng.int(4, T - 7), rng.int(2, 3), rng.int(1, 3), VOID); }
  const door = (i, j) => { const [a, b] = at(i), [c, d] = at(j), o = rng.int(5, T - 8); if (b === d) box(Math.min(a, c) + T - 2, b + o, Math.abs(c - a) - T + 4, 3); else box(a + o, Math.min(b, d) + T - 2, 3, Math.abs(d - b) - T + 4); }; for (let i = 0; i < 8; i++) door(i, i + 1); for (const [i, j] of rng.shuffle([[1, 4], [0, 5], [4, 7], [3, 8]]).slice(0, 1)) if (j !== 8) door(i, j);
  const m = at(8), s = at(0), boss = { x: m[0] + T / 2, y: m[1] + T / 2 }, spawn = { x: s[0] + 5.5, y: s[1] + T - 4.5 }; disc(z, boss.x, boss.y, Math.min(8, T / 2)); disc(z, spawn.x, spawn.y, 2); return { spawn: { x: Math.floor(spawn.x) + .5, y: Math.floor(spawn.y) + .5 }, boss: { x: Math.floor(boss.x) + .5, y: Math.floor(boss.y) + .5 } };
}
// looking straight down it: three ledges, one inside another, with the water between, and only one way across each time
export function carveWell(z, rng, disc, FLOOR, VOID) {
  const M = z.w / 2, turn = rng.range(0, 6.283), at = (a, r) => [M + C(a) * r, M + S(a) * r], arc = (r, w, a, len) => { const n = Math.ceil(r * len * 1.6); for (let i = 0; i <= n; i++) { const q = a + len * i / n, [x, y] = at(q, r + S(q * 5) * .7); disc(z, x, y, w + S(q * 3 + turn) * .4); } }, span = (a, r0, r1) => { for (let r = r0; r <= r1; r += .5) { const [x, y] = at(a, r); disc(z, x, y, 1.7); } };
  const O = M - 7.5, I = O - 10.5, way = rng.chance(.5) ? 1 : -1, a1 = turn + way * 4.9, a2 = a1 + way * 3.4; arc(O, 3, way > 0 ? turn - .25 : a1 - .3, 5.45); arc(I, 2.7, way > 0 ? a1 - .4 : a2 - .3, 4.1); span(a1, I, O); disc(z, M, M, 8.5); span(a2, 6, I);
  for (let i = 0; i < 5; i++) { const [x, y] = at(turn + way * (.8 + i * .9), O + rng.range(-1, 1)); disc(z, x, y, rng.range(3.6, 4.6)); } for (let i = 0; i < 3; i++) { const [x, y] = at(a1 + way * (.6 + i * 1.1), I); disc(z, x, y, rng.range(3.2, 4)); }
  const [x, y] = at(turn, O); disc(z, x, y, 3.6); return { spawn: { x: Math.floor(x) + .5, y: Math.floor(y) + .5 }, boss: { x: M + .5, y: M + .5 } };
}
