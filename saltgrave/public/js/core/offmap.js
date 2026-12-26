// The eighth act, Off the Map: a coast that is only a drawing of one, the part of the old charts where they guessed, and the
// part nobody has got to yet. Here is what is its own about it: the shape of the places, how six of its creatures behave, its
// three new boss moves, and what goes by.
const R = v => Math.round(v * 100) / 100, C = Math.cos, S = Math.sin;
export const OFFMAP = ['paper', 'dragons', 'blank'], MAP_TIER = 23; // Soundings meet it only below this
const look = (m, p) => { m.left = (p.x - m.x) - (p.y - m.y) < 0; };
const strip = (w, x, y, a, len, wide, ms, dmg, lvl, el) => w.attack(['b', R(x), R(y), R(a), R(len), wide, Math.round(ms), Math.round(dmg), lvl, el || 'phys']), ring = (w, x, y, r, ms, dmg, lvl, el) => w.attack(['a', R(x), R(y), r, Math.round(ms), Math.round(dmg), lvl, el || 'phys']);
const near = (b, m, p, d, dt) => { const def = m.def; if (d <= def.range && b.w.zone.sight(m.x, m.y, p.x, p.y)) { look(m, p); return true; } b.walk(m, p, d, dt); return false; };
export const OWN = {
  // points four ways at once, and then the four between. It is only being thorough
  rose(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0) return; const w = b.w, def = m.def; if (w.time < (w.rosy || 0)) { m.hop = .3 + Math.random() * .6; return; } w.rosy = w.time + 1.9; m.hop = def.rest + 2.8; // one at a time, or the whole floor is red and nobody can read it
    m.st = 2; m.t = def.wind + .7; m.act = null; m.turn = !m.turn;
    const a0 = Math.atan2(p.y - m.y, p.x - m.x); for (const [o, late] of [[0, 0], [.7854, 750]]) for (let i = 0; i < 4; i++) strip(w, m.x, m.y, a0 + o + i * 1.5708, def.range + .8, 1.2, 900 + late, m.dmg * .85, m.lvl, def.el);
  },
  // up it goes, and down it comes, where you were standing
  thump(b, m, p, d, dt) {
    const w = b.w, z = w.zone, def = m.def; if (m.hop <= 0 && d < def.range && z.sight(m.x, m.y, p.x, p.y)) { look(m, p); const q = z.nearestFree(p.x, p.y, m.r); m.hop = def.rest + 2.2; m.st = 2; m.t = .95; m.act = () => { w.attack(['j', m.id, R(q.x), R(q.y)]); }; return ring(w, q.x, q.y, 1.9, 950, m.dmg * 1.15, m.lvl, def.el); }
    if (m.hop < 1.6) b.walk(m, p, d, dt);
  },
  // fills its cheeks. Three breaths side by side, the middle one last
  bluster(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0) return; const w = b.w, def = m.def, a = Math.atan2(p.y - m.y, p.x - m.x); m.hop = def.rest + 2.6; m.st = 2; m.t = def.wind + .4; m.act = null;
    for (const [o, late] of [[-.46, 0], [.46, 0], [0, 520]]) strip(w, m.x, m.y, a + o, def.range + 1, 1.25, def.wind * 1000 + 250 + late, m.dmg, m.lvl, def.el);
  },
  // in, and out, and in, and out: each loop of it nearer than the last
  loops(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt)) return; if (m.hop > 0) return; const w = b.w, def = m.def, a = Math.atan2(p.y - m.y, p.x - m.x), n = Math.max(2, Math.ceil(d / 1.9)); m.hop = def.rest + 2.4; m.st = 2; m.t = def.wind + n * .16; m.act = null;
    for (let i = 1; i <= n; i++) ring(w, m.x + C(a) * d * i / n, m.y + S(a) * d * i / n, i === n ? 1.5 : 1.15, 700 + i * 190, m.dmg, m.lvl, def.el);
  },
  // there and back again, rubbing. Not on the line it came by
  rub(b, m, p, d, dt, rate) {
    const z = b.w.zone, def = m.def; if (m.hop <= 0 && d < def.range && (p.lamp ? z.sight(m.x, m.y, p.x, p.y) : z.clear(m.x, m.y, p.x, p.y, .3))) { m.back = !m.back; m.hop = m.back ? 1.5 : def.rest + 2.2; return b.charge(m, Math.atan2(p.y - m.y, p.x - m.x), Math.min(def.range + 1.6, d + 2.4), def.wind, Math.round(m.dmg), def.el || 'phys', rate); }
    if (m.hop > 1.1) return; return b.walk(m, p, d, dt);
  },
  // draws a line, and another off the end of it, and another
  scrawl(b, m, p, d, dt) {
    if (!near(b, m, p, d, dt) || m.hop > 0) return; const w = b.w, def = m.def; m.hop = def.rest + 2.6; m.st = 2; m.t = def.wind + .7; m.act = null; let x = m.x, y = m.y, a = Math.atan2(p.y - y, p.x - x), s = m.id % 2 ? 1 : -1;
    for (let i = 0; i < 4; i++) { const l = i ? 3.6 : d + .6; strip(w, x, y, a, l, 1.15, 750 + i * 230, m.dmg, m.lvl, def.el); x += C(a) * l; y += S(a) * l; a += s * 2.25; s = -s; }
  },
};
// q: { p, ang, mad, rng, z, A circle, B strip, after }. Each returns how long the boss is busy.
export const MOVES = {
  // one leg goes down where you are, and the other one walks round it. There is always a gap where it started
  dividers(m, { p, ang, mad, rng, A, after }) { const go = () => { const x = p.x, y = p.y, s = rng() < .5 ? 1 : -1, a0 = rng() * 6.283; A(x, y, 1.9, 950, 1.35); for (let i = 1; i < 8; i++) { const a = a0 + s * i * .6283; A(x + C(a) * 4.3, y + S(a) * 4.3, 1.15, 1200 + i * 120, 1.2); } }; go(); if (mad) after(3.1, go); return mad ? 4.6 : 2.6; },
  // a curl, the way they always put one in the corner: out from the middle, and round, and over you
  flourish(m, { p, ang, mad, rng, A, after }) { const x = m.x, y = m.y, d = Math.max(2.4, Math.hypot(p.x - x, p.y - y)), curl = (s, late) => { const a0 = Math.atan2(p.y - y, p.x - x); for (let i = 0; i < 15; i++) { const r = 1.4 + i * .66, a = a0 + s * (r - d) * .52; A(x + C(a) * r, y + S(a) * r, 1.2, 850 + late + i * 95, 1.2); } }, s = rng() < .5 ? 1 : -1; curl(s, 0); if (mad) { curl(-s, 900); after(2.4, () => curl(s, 0)); } return mad ? 4.2 : 2.6; },
  // five strokes of a pen without lifting it. The first goes through you
  strokes(m, { p, ang, mad, rng, B, after }) { const go = a => { const x = p.x, y = p.y, f = rng() < .5 ? 1 : -1, at = (u, v) => [x + C(a) * u - S(a) * v * f, y + S(a) * u + C(a) * v * f], l = [at(-7, -1), at(4.5, .6), at(-1.5, 6), at(.5, -5.5), at(6.5, 3.6), at(-6, 4.4)]; for (let i = 0; i < 5; i++) { const [u, v] = l[i], [s, t] = l[i + 1]; B(u, v, Math.atan2(t - v, s - u), Math.hypot(s - u, t - v), 1.55, 950 + i * 330, 1.3); } }; go(ang); if (mad) after(2.7, () => go(ang + 1.9)); return mad ? 4.4 : 2.9; },
};
export const COOL = { dividers: 9, flourish: 10, strokes: 9 };
export const PASSING = {
  // the sheet folds, just there, and then again beside it
  crease(w, p, x, y, dmg, lvl) { const a = Math.random() < .5 ? 0 : 1.5708, o = Math.random() < .5 ? 1 : -1; for (let i = 0; i < 3; i++) strip(w, p.x - C(a) * 9 - S(a) * o * i * 2.5, p.y - S(a) * 9 + C(a) * o * i * 2.5, a, 18, 1.7, 1300 + i * 420, dmg, lvl, 'phys'); },
  // one of the four winds, from the corner of the page
  windy(w, p, x, y, dmg, lvl) { const a = (Math.random() * 4 | 0) * 1.5708 + .7854, gap = Math.random() * 4 | 0; for (let i = 0; i < 4; i++) if (i !== gap) strip(w, p.x - C(a) * 6.5 - S(a) * (i - 1) * 2.5, p.y - S(a) * 6.5 + C(a) * (i - 1) * 2.5, a, 13, 1.7, 1700, dmg, lvl, 'cold'); },
  // ink, off the end of a pen
  blot(w, p, x, y, dmg, lvl) { ring(w, p.x, p.y, 2.1, 1500, dmg * 1.2, lvl, 'storm'); const a = Math.random() * 6.283; for (let i = 0; i < 5; i++) ring(w, p.x + C(a + i * 1.2566) * (3.3 + i % 2), p.y + S(a + i * 1.2566) * (3.3 + i % 2), i % 2 ? .9 : 1.25, 1650 + i * 90, dmg, lvl, 'storm'); },
};
// ---------- the places ----------
// a long sheet folded like a fan: five pleats side by side, joined at one end and then the other, and here and there worn through
export function carvePaper(z, rng, disc, FLOOR) {
  const W = 10, G = 2, T = 8, D = z.h - 9, X = i => 5 + i * (W + G), box = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) z.set(x + i, y + j, FLOOR); };
  for (let i = 0; i < 5; i++) { for (let y = T; y <= D; y++) { const a = Math.max(0, Math.round(S(y * .31 + i * 2) + S(y * .13 + i) * .8)), b = Math.max(0, Math.round(S(y * .27 + i * 3 + 1))); box(X(i) + a, y, W - a - b, 1); } if (i < 4) { const low = i % 2 === 1; box(X(i) + W - 3, low ? D - 5 : T, G + 6, 6); if (rng.chance(.7)) box(X(i) + W - 3, rng.int(24, 40), G + 6, 3); } }
  const b = { x: X(4) + 5.5, y: D - 5.5 }; disc(z, b.x, b.y, 7.5); box(X(0) + 1, D - 5, 8, 6); return { spawn: { x: X(0) + 4.5, y: D - 2.5 }, boss: b };
}
// a compass: eight islands round the edge, a road that joins them, and three ways in to the middle
export function carveDragons(z, rng, disc) {
  const M = z.w / 2, Q = 25, road = (x0, y0, x1, y1, r) => { const n = Math.hypot(x1 - x0, y1 - y0); for (let t = 0; t <= n; t += .5) disc(z, x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n, r); }, at = Array.from({ length: 8 }, (_, i) => { const a = i * .7854 + 1.5708, r = Q + rng.range(-1.5, 1.5); return [M + C(a) * r, M + S(a) * r]; });
  at.forEach(([x, y], i) => { const r = i % 2 ? rng.range(4.6, 5.6) : rng.range(5.6, 6.8); disc(z, x, y, r); disc(z, x + rng.range(-3, 3), y + rng.range(-3, 3), r * .7); }); const cut = rng.int(1, 6); for (let i = 0; i < 8; i++) if (i !== cut) { for (let k = 0; k <= 26; k++) { const a = 1.5708 + (i + k / 26) * .7854, r = Q + S(k / 26 * 6.283) * 1.3; disc(z, M + C(a) * r, M + S(a) * r, 1.9); } }
  disc(z, M, M, 9); const ways = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 3); for (const i of ways) { const [x, y] = at[i]; road(x, y, M, M, 1.9); if (rng.chance(.6)) disc(z, (x + M) / 2, (y + M) / 2, 3.4); }
  return { spawn: { x: Math.floor(at[0][0]) + .5, y: Math.floor(at[0][1]) + .5 }, boss: { x: M + .5, y: M + .5 } };
}
// begun very neatly in one corner. By the far side it is hardly begun: walls with no rooms to them, and a great deal of white
export function carveBlank(z, rng, disc, FLOOR, VOID) {
  const E = z.w - 6, box = (x, y, w, h, v = FLOOR) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (x + i > 3 && y + j > 3 && x + i < z.w - 4 && y + j < z.h - 4) z.set(x + i, y + j, v); };
  box(5, z.h - 17, 12, 12); for (let i = 0; i < 26; i++) { const t = i / 25, w = 8 + t * 19, cx = 11 + t * (E - 24), cy = z.h - 11 - t * (z.h - 28); box(Math.round(cx - w / 2 + rng.range(-3, 3)), Math.round(cy - w / 2 + rng.range(-3, 3)), Math.round(w), Math.round(w * .85)); }
  const boss = { x: E - 11.5, y: 16.5 }, spawn = { x: 10.5, y: z.h - 10.5 }; disc(z, boss.x, boss.y, 9);
  for (let gy = 0; gy < 5; gy++) for (let gx = 0; gx < 5; gx++) { const x = 9 + gx * 10 + rng.int(0, 2), y = 8 + gy * 10 + rng.int(0, 2), l = rng.int(3, 5), h = rng.int(3, 5); if (Math.hypot(x + 2 - boss.x, y + 2 - boss.y) < 12 || Math.hypot(x + 2 - spawn.x, y + 2 - spawn.y) < 7 || rng.chance(.2)) continue; box(x, y, l, 1, VOID); if (rng.chance(.75)) box(rng.chance(.5) ? x : x + l - 1, y, 1, h, VOID); }
  return { spawn, boss };
}
