// The sixth act, the Last Resort: a seaside town where it has been the thirty-first of August for longer than anybody
// can say. Here is what is its own about it: the shape of the places, how four of its creatures behave, its three
// new boss moves, and what goes by on the pier.
import { dist } from './rng.js';
const R = v => Math.round(v * 100) / 100, C = Math.cos, S = Math.sin;
export const RESORT = ['pier', 'hotel', 'sands'], RESORT_TIER = 17; // Soundings meet it only below this
export const RIDE = 4.1, CLAW = 1350, CLAWR = 2.6; // how far off the horses go round, how long the claw takes to come down, how wide it closes
export const OWN = {
  // carousel horses go round you, all the same way, until one of them does not
  ride(b, m, p, d, dt, rate) {
    const w = b.w, z = w.zone, def = m.def; if (d > def.range + 2.2 || !(p.lamp ? z.sight(m.x, m.y, p.x, p.y) : z.clear(m.x, m.y, p.x, p.y, .3)) || p.lamp && m.hop <= 0 && d > def.range) return b.walk(m, p, d, dt);
    const a = Math.atan2(m.y - p.y, m.x - p.x); m.turn ||= (m.pk ?? 0) % 2 ? 1 : -1; if (m.ready === undefined) { m.ready = 1; m.hop = Math.max(m.hop, .5 + m.id % 5 * .5); }
    if (m.hop <= 0) { m.hop = def.rest + 2.2 + m.id % 3 * .5; return b.charge(m, a + Math.PI, Math.min(def.range + 2, d + 2.4), def.wind, Math.round(m.dmg), def.el || 'phys', rate); }
    const s = m.spd * (m.chill > 0 ? .62 : 1) * dt, k = Math.max(-1, Math.min(1, (RIDE - d) * .8)), vx = -S(a) * m.turn + C(a) * k, vy = C(a) * m.turn + S(a) * k, l = Math.hypot(vx, vy) || 1, x = m.x, y = m.y;
    z.move(m, vx / l * s, vy / l * s, Math.min(.42, m.r)); m.left = vx - vy < 0; if (dist(x, y, m.x, m.y) < s * .3) { m.stuck = (m.stuck || 0) + dt; if (m.stuck > .25) { m.stuck = 0; m.turn = -m.turn; } } else m.stuck = 0;
  },
  // moves in hops, clack, clack, and shuts on whoever is in reach
  snap(b, m, p, d, dt, rate) {
    const w = b.w, def = m.def; if (d < def.range && w.zone.sight(m.x, m.y, p.x, p.y)) { m.left = (p.x - m.x) - (p.y - m.y) < 0; m.st = 2; m.t = def.wind; m.act = null; return w.attack(['a', R(m.x), R(m.y), R(def.range + .45), Math.round(def.wind / rate * 1000), Math.round(m.dmg), m.lvl, def.el || 'phys']); }
    if (m.puff > 0) return b.walk(m, p, d, dt); if (m.hop <= 0) { m.puff = .3; m.hop = .72; }
  },
  // a claw comes down where you are, and closes
  claw(b, m, p, d, dt) {
    const w = b.w, def = m.def; if (d > def.range || !w.zone.sight(m.x, m.y, p.x, p.y)) return b.walk(m, p, d, dt); m.left = (p.x - m.x) - (p.y - m.y) < 0; if (m.hop > 0) { if (d < 3.5) b.walk(m, p, d, dt, true); return; }
    m.hop = def.rest + 2.4; m.st = 2; m.t = def.wind; const el = def.el || 'phys'; m.act = () => w.attack([p.lamp ? 'a' : 'w', R(p.x), R(p.y), CLAWR, CLAW, Math.round(m.dmg), m.lvl, el]);
  },
  // rings, and shows somebody who was standing at the back to a seat right behind you
  usher(b, m, p, d, dt, rate) {
    const w = b.w, z = w.zone, def = m.def; if (m.hop <= 0 && d < 8 && z.sight(m.x, m.y, p.x, p.y)) { let o = null; for (const q of w.mobs.values()) if (q !== m && !q.dead && q.awake && !q.def.boss && !q.def.crew && q.def.ai !== 'usher' && dist(q.x, q.y, m.x, m.y) < 9 && dist(q.x, q.y, p.x, p.y) > 4.2 && (!o || q.rar < o.rar)) o = q;
      if (o) { m.hop = 5.5; m.st = 2; m.t = .7; m.act = () => { if (o.dead) return; const a = Math.atan2(p.y - m.y, p.x - m.x), q = z.nearestFree(p.x + C(a) * 2.6, p.y + S(a) * 2.6, o.r); w.attack(['j', o.id, R(q.x), R(q.y)]); o.st = 3; o.t = .6; o.act = o.dash = null; }; return; } m.hop = 1; }
    if (d > def.range || !z.sight(m.x, m.y, p.x, p.y)) return b.walk(m, p, d, dt); m.left = (p.x - m.x) - (p.y - m.y) < 0; m.st = 2; m.t = def.wind; m.act = null; w.attack(['m', m.id, Math.round(def.wind / rate * 1000), R(def.range + .4), Math.round(m.dmg), m.lvl, 'phys']);
  },
};
// q: { p, ang, mad, rng, z, A circle, B strip, after }. Each returns how long the boss is busy.
export const MOVES = {
  // all of one side of him, then all of the other: that's the way to do it
  slapstick(m, { p, ang, mad, rng, B, after }) { const x = m.x, y = m.y, s = rng() < .5 ? 1 : -1, side = (q, ms) => { for (let i = 0; i < 4; i++) B(x, y, ang + q * (.2 + i * .42), 8.5, 2.3, ms, 1.15); }; side(s, 1000); after(1.05, () => side(-s, 950)); if (mad) after(2.1, () => side(s, 900)); return mad ? 3 : 2; },
  // nine rooms, and eight of the doors slam: one is yours
  rooms(m, { p, mad, rng, z, A, after }) {
    const go = () => { const x = p.x, y = p.y, a = rng() * 1.571, cells = []; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) cells.push([x + (C(a) * i - S(a) * j) * 2.7, y + (S(a) * i + C(a) * j) * 2.7]); const free = cells.map((q, i) => i).filter(i => i !== 4 && z.free(...cells[i], .4) && z.clear(x, y, ...cells[i], .3)), mine = free.length ? free[rng() * free.length | 0] : -1; let n = 0; cells.map((q, i) => [rng(), i]).sort((u, v) => u[0] - v[0]).forEach(([, i]) => { if (i !== mine) A(cells[i][0], cells[i][1], 1.42, 1050 + n++ * 150, 1.35); }); };
    go(); if (mad) after(2.3, go); return mad ? 3.2 : 2.1;
  },
  // every hour at once but one, and then the hours in between
  sundial(m, { ang, mad, rng, B, after }) { const x = m.x, y = m.y, o = (rng() - .5) * .9, turn = rng() < .5 ? 1 : -1, face = (at, ms) => { for (let i = 0; i < 12; i++) { const a = at + (i + .5) * .5236; if (Math.abs(Math.atan2(S(a - at), C(a - at))) > .75) B(x, y, a, 10.5, 1.9, ms, 1.4); } }; face(ang + o, 1350); after(1.6, () => face(ang + o + turn * .95, 1300)); if (mad) after(3.1, () => face(ang + o + turn * 1.9, 1200)); return mad ? 4 : 2.7; },
};
export const COOL = { slapstick: 8, rooms: 10, sundial: 12 };
// What goes by. x, y is somewhere near p; every one of these can be seen coming and walked round.
export const PASSING = {
  gallop(w, p, x, y, dmg, lvl) { const a = Math.random() * 6.283; for (let i = 0; i < 5; i++) w.attack(['b', R(x - C(a) * 8 - S(a) * (i - 2) * 2.5), R(y - S(a) * 8 + C(a) * (i - 2) * 2.5), R(a), 16, 1.25, 1300 + (i * 2 % 5) * 210, dmg, lvl, 'phys']); }, // the horses have got off
  trolley(w, p, x, y, dmg, lvl) { const a = Math.random() < .5 ? 0 : 1.5708, back = Math.random() < .5 ? 0 : Math.PI; w.attack(['b', R(p.x - C(a + back) * 8), R(p.y - S(a + back) * 8), R(a + back), 16, 1.8, 1250, dmg, lvl, 'phys']); w.attack(['b', R(x - C(a) * 8 - S(a) * 2.6), R(y - S(a) * 8 + C(a) * 2.6), R(a), 16, 1.8, 1800, dmg, lvl, 'phys']); }, // laundry coming through
  glare(w, p, x, y, dmg, lvl) { const a = Math.random() * 6.283; for (let i = 0; i < 6; i++) w.attack(['a', R(p.x + C(a) * (i - 1) * 1.9), R(p.y + S(a) * (i - 1) * 1.9), 1.35, 1150 + i * 240, dmg, lvl, 'fire']); }, // somebody left a magnifying glass out
};
// ---------- the places ----------
// one long deck out over the water, with smaller ones hung off both sides and planks between those
export function carvePier(z, rng, disc, FLOOR) {
  const L = 8, end = z.w - 13, mid = z.h / 2 | 0, pads = [[], []];
  for (let x = L - 2; x <= end; x++) for (let j = -3; j <= 3; j++) z.set(x, mid + j, FLOOR); disc(z, end, mid, 8);
  for (const s of [0, 1]) { const q = s ? 1 : -1; for (let x = 15 + rng.int(0, 3); x < end - 12; x += rng.int(13, 15)) { const off = rng.int(13, 17), r = rng.range(5, 6.4), cy = mid + q * off, round = rng.chance(.55); if (round) disc(z, x, cy, r); else for (let j = -5; j <= 5; j++) for (let i = -6; i <= 6; i++) z.set(x + i, cy + j, FLOOR); for (let j = 0; j < off; j++) for (let i = -1; i < 2; i++) z.set(x + i, mid + q * j, FLOOR); pads[s].push([x, cy]); } }
  for (const l of pads) for (let i = 0; i + 1 < l.length; i++) { const [a, b] = l[i], [c, d] = l[i + 1], n = Math.hypot(c - a, d - b); if (rng.chance(.72)) for (let t = 0; t <= n; t += .5) disc(z, a + (c - a) * t / n, b + (d - b) * t / n, 1.4); }
  return { spawn: { x: L + .5, y: mid + .5 }, boss: { x: end + .5, y: mid + .5 } };
}
// three long corridors with rooms down both sides, stairs at the ends, and the ballroom
export function carveHotel(z, rng, FLOOR) {
  const L = 5, W = z.w - 6, rows = [12, 34, 56], box = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) z.set(x + i, y + j, FLOOR); };
  for (const y of rows) { box(L, y - 1, W - L, 4); for (const q of [-1, 1]) for (let x = L + rng.int(1, 4); x < W - 8;) { const w = rng.int(6, 9), h = rng.int(5, 7), door = x + rng.int(1, w - 3); if (y === rows[0] && x + w > W - 19 && q < 0 || rng.chance(.12)) { x += w + 2; continue; } if (q < 0) { box(x, y - 2 - h, w, h); box(door, y - 2, 2, 1); } else { box(x, y + 4, w, h); box(door, y + 3, 2, 1); } x += w + 2; } }
  for (const x of [L, W - 4, L + rng.int(20, 34)]) box(x, rows[0], 4, rows[2] - rows[0] + 1); box(W - 16, 4, 16, 14);
  return { spawn: { x: L + 2.5, y: rows[2] + 1.5 }, boss: { x: W - 7.5, y: 11.5 } };
}
// a beach: breakwaters with gaps in them, rows of huts, and the tide a long way out
export function carveSands(z, rng, disc, FLOOR, VOID) {
  const ph = rng.range(0, 6.28), edge = Array.from({ length: z.w }, (_, x) => z.h - 7 + Math.sin(x * .21 + ph) * 2), top = 6; for (let x = 5; x < z.w - 5; x++) for (let y = top; y < edge[x]; y++) z.set(x, y, FLOOR);
  const n = 5, step = (z.w - 14) / n; for (let k = 1; k < n; k++) { const x0 = Math.round(7 + k * step), lean = rng.range(-.12, .12), gaps = [rng.range(.1, .34), rng.range(.62, .9)].map(q => top + q * (z.h - 15)); for (let y = top; y < z.h - 5; y++) { if (gaps.some(g => Math.abs(y - g) < 2.6)) continue; const x = Math.round(x0 + (y - z.h / 2) * lean); z.set(x, y, VOID); if (y % 2) z.set(x + 1, y, VOID); } }
  for (let k = 0; k < n; k++) for (const [f, odds] of [[.24, .9], [.5, .9], [.76, .75]]) { if (!rng.chance(odds)) continue; const x = Math.round(7 + (k + .5) * step + rng.range(-1.5, 1.5)), y = Math.round(top + f * (z.h - 14) + rng.range(-2, 2)), w = rng.int(3, 5), tall = rng.chance(.35); for (let j = 0; j < (tall ? w : 2); j++) for (let i = 0; i < (tall ? 2 : w); i++) z.set(x + i - 1, y + j - 1, VOID); }
  disc(z, 9, z.h - 13, 4); disc(z, z.w - 13, 14, 8); return { spawn: { x: 9.5, y: z.h - 12.5 }, boss: { x: z.w - 12.5, y: 14.5 } };
}
