// The seventh act, Home Before Dark: a railway halt nobody built, a wood where it is always nearly dark, and a house with one
// light left on. Here is what is its own about it: the shape of the places, how five of its creatures behave, its three new
// boss moves, and what goes by.
import { dist } from './rng.js';
const R = v => Math.round(v * 100) / 100, C = Math.cos, S = Math.sin;
export const HOMEWARD = ['halt', 'fallow', 'house'], HOME_TIER = 20; // Soundings meet it only below this
export const RAILS = [14, 34, 54], DIVE = 900;
export const OWN = {
  // the arm goes up, the arm comes down, and something runs along the line it points
  semaphore(b, m, p, d, dt, rate) {
    const w = b.w, def = m.def; if (d > def.range || !w.zone.sight(m.x, m.y, p.x, p.y)) return b.walk(m, p, d, dt); m.left = (p.x - m.x) - (p.y - m.y) < 0; if (m.hop > 0) { if (d < 3) b.walk(m, p, d, dt, true); return; }
    m.hop = def.rest + 2.6; m.st = 2; m.t = def.wind; m.act = null; const a = Math.atan2(p.y - m.y, p.x - m.x); w.attack(['b', R(m.x), R(m.y), R(a), R(def.range + 1.5), 1.5, Math.round(def.wind / rate * 1000) + 150, Math.round(m.dmg), m.lvl, def.el || 'phys']);
  },
  // goes under the leaves where it is and comes up where you are
  heap(b, m, p, d, dt, rate) {
    const w = b.w, z = w.zone, def = m.def; if (m.hop <= 0 && d > 3 && d < 9 && z.sight(m.x, m.y, p.x, p.y)) { const a = Math.random() * 6.283, q = z.nearestFree(p.x + C(a) * .7, p.y + S(a) * .7, m.r); m.hop = 4.4 + m.id % 4 * .4; m.st = 2; m.t = DIVE / 1000; m.act = () => { w.attack(['j', m.id, R(q.x), R(q.y)]); }; return w.attack(['a', R(q.x), R(q.y), 1.7, DIVE, Math.round(m.dmg * 1.1), m.lvl, def.el || 'phys']); }
    if (d > def.range || !z.sight(m.x, m.y, p.x, p.y)) return b.walk(m, p, d, dt); m.left = (p.x - m.x) - (p.y - m.y) < 0; m.st = 2; m.t = def.wind; m.act = null; w.attack(['m', m.id, Math.round(def.wind / rate * 1000), R(def.range + .4), Math.round(m.dmg), m.lvl, def.el || 'phys']);
  },
  // rolls up and comes straight at you, and then has to unroll
  bowl(b, m, p, d, dt, rate) {
    const z = b.w.zone, def = m.def; if (m.hop <= 0 && d < def.range && (p.lamp ? z.sight(m.x, m.y, p.x, p.y) : z.clear(m.x, m.y, p.x, p.y, .3))) { m.hop = def.rest + 2; return b.charge(m, Math.atan2(p.y - m.y, p.x - m.x), Math.min(def.range + 2, d + 3), def.wind, Math.round(m.dmg), def.el || 'phys', rate); }
    if (m.hop > 1.2) return; return b.walk(m, p, d, dt);
  },
  // strikes twelve, one after another, all the way round itself
  chime(b, m, p, d, dt) {
    const w = b.w, def = m.def; if (d > def.range || !w.zone.sight(m.x, m.y, p.x, p.y)) return b.walk(m, p, d, dt); m.left = (p.x - m.x) - (p.y - m.y) < 0; if (m.hop > 0) return;
    m.hop = def.rest + 3; m.st = 2; m.t = 1.6; m.act = null; const a0 = Math.atan2(p.y - m.y, p.x - m.x) - 1.05, r = Math.max(1.8, Math.min(def.range, d)); for (let i = 0; i < 8; i++) { const a = a0 + i * .5236; w.attack(['a', R(m.x + C(a) * r), R(m.y + S(a) * r), 1.05, 800 + i * 130, Math.round(m.dmg), m.lvl, def.el || 'phys']); }
  },
};
// q: { p, ang, mad, rng, z, A circle, B strip, after }. Each returns how long the boss is busy.
export const MOVES = {
  // three lines side by side, and something on every one of them, one at a time: stand where it has just been
  through(m, { p, ang, mad, rng, B, after }) { const go = a => { const x = p.x, y = p.y; [-1, 0, 1].map(k => [rng(), k]).sort((u, v) => u[0] - v[0]).forEach(([, k], i) => { const o = k * 3; B(x - C(a) * 9 - S(a) * o, y - S(a) * 9 + C(a) * o, a, 18, 2.5, 1000 + i * 480, 1.4); }); }; go(ang); if (mad) after(2.5, () => go(ang + 1.5708)); return mad ? 4 : 2.4; },
  // the head goes round. Be where it has already looked
  gaze(m, { ang, mad, rng, B, after }) { const x = m.x, y = m.y, s = rng() < .5 ? 1 : -1, look = (q, late) => { for (let i = 0; i < 9; i++) B(x, y, ang + q * (i - 4) * .36, 10, 2.1, 950 + late + i * 150, 1.2); }; look(s, 0); if (mad) after(2.5, () => look(-s, 0)); return mad ? 4.4 : 2.5; },
  // one two three, one two three: every other square of the floor, and then the others
  waltz(m, { p, mad, rng, A, after }) { const x = p.x, y = p.y, a = rng() * 1.571, f = rng() < .5 ? 1 : 0, beat = k => { for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if ((i + j + 4 + k) % 2 === 0) A(x + (C(a) * i - S(a) * j) * 2.35, y + (S(a) * i + C(a) * j) * 2.35, 1.22, 1000, 1.25); }; beat(f); after(.95, () => beat(1 - f)); after(1.9, () => beat(f)); if (mad) after(2.85, () => beat(1 - f)); return mad ? 3.9 : 3; },
};
export const COOL = { through: 9, gaze: 10, waltz: 11 };
export const PASSING = {
  // the express does not stop here, or anywhere. It keeps to the rails
  express(w, p, x, y, dmg, lvl) { const l = w.zone.rails || [], at = l.reduce((b, r) => Math.abs(r - p.y) < Math.abs(b - p.y) ? r : b, 1e9), back = Math.random() < .5; if (Math.abs(at - p.y) < 9) w.attack(['b', R(p.x + (back ? 15 : -15)), R(at), back ? 3.14 : 0, 30, 3, 1900, Math.round(dmg * 1.35), lvl, 'phys']); else w.attack(['a', R(x), R(y), 1.8, 1500, dmg, lvl, 'phys']); },
  // a gust with half the wood in it
  gust(w, p, x, y, dmg, lvl) { const a = Math.random() * 6.283; for (let i = 0; i < 4; i++) w.attack(['a', R(p.x + C(a) * (i - 1.5) * 2.7 - S(a) * S(i * 1.4) * 1.4), R(p.y + S(a) * (i - 1.5) * 2.7 + C(a) * S(i * 1.4) * 1.4), 1.5, 1200 + i * 230, dmg, lvl, 'cold']); },
  // somebody upstairs opens a door, and the light falls across the floor
  doorlight(w, p, x, y, dmg, lvl) { const a = Math.random() * 6.283; for (const [o, ms] of [[-1.7, 1250], [1.7, 1250], [0, 2100]]) w.attack(['b', R(p.x - C(a) * 7 - S(a) * o), R(p.y - S(a) * 7 + C(a) * o), R(a), 14, 1.5, ms, dmg, lvl, 'fire']); },
};
// ---------- the places ----------
// three platforms with a line down the middle of each, footpaths between them, and a goods yard or two
export function carveRails(z, rng, disc, FLOOR, VOID) {
  const L = 6, E = z.w - 7, box = (x, y, w, h, v = FLOOR) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) z.set(x + i, y + j, v); }; z.rails = RAILS.map(y => y + .5);
  for (const y of RAILS) box(L, y - 5, E - L, 11);
  for (const [a, b] of [[14, 34], [34, 54]]) { const xs = [L + 2 + rng.int(0, 5), 24 + rng.int(0, 6), 43 + rng.int(0, 5), E - 8 - rng.int(0, 3)]; for (const x of xs) if (x === xs[0] || x === xs[3] || rng.chance(.7)) box(x, a + 5, 3, b - a - 9); if (rng.chance(.8)) disc(z, xs[1] + 9, (a + b) / 2, rng.range(3.6, 4.8)); for (let x = xs[1]; x < xs[1] + 10; x++) box(x, (a + b) / 2 - 1, 1, 3); }
  for (const y of RAILS) for (const s of [-1, 1]) for (let x = L + rng.int(8, 13); x < E - 13; x += rng.int(14, 19)) box(x, s < 0 ? y - 5 : y + 4, rng.int(4, 6), 2, VOID); // waiting rooms
  box(L, 14 - 3, 6, 7); disc(z, E - 8, 14, 8.5); return { spawn: { x: L + 2.5, y: 57.5 }, boss: { x: E - 8 + .5, y: 14.5 } };
}
// clearings in a wood, and the paths somebody has worn between them
export function carveFallow(z, rng, disc) {
  const X = 4, Y = 3, at = []; for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) at.push([12 + i * (z.w - 24) / (X - 1) + rng.range(-3, 3), 13 + j * (z.h - 26) / (Y - 1) + rng.range(-3.4, 3.4), rng.range(4.6, 6.6)]);
  for (const [x, y, r] of at) { disc(z, x, y, r); disc(z, x + rng.range(-3, 3), y + rng.range(-2, 2), r * .7); }
  const path = (a, b) => { const [x0, y0] = at[a], [x1, y1] = at[b], n = Math.hypot(x1 - x0, y1 - y0), bend = rng.range(-3.5, 3.5); for (let t = 0; t <= n; t += .5) { const k = t / n, o = S(k * Math.PI) * bend; disc(z, x0 + (x1 - x0) * k - (y1 - y0) / n * o, y0 + (y1 - y0) * k + (x1 - x0) / n * o, 1.7); } };
  const joined = new Set([8]); while (joined.size < at.length) { const l = []; for (const a of joined) for (const b of [a % X ? a - 1 : -1, a % X < X - 1 ? a + 1 : -1, a - X, a + X]) if (b >= 0 && b < at.length && !joined.has(b)) l.push([a, b]); const [a, b] = l[rng.int(0, l.length - 1)]; path(a, b); joined.add(b); } for (let k = 0; k < 4; k++) { const a = rng.int(0, X * Y - 1); if (a % X < X - 1) path(a, a + 1); }
  disc(z, at[3][0], at[3][1], 8); return { spawn: { x: Math.floor(at[8][0]) + .5, y: Math.floor(at[8][1]) + .5 }, boss: { x: Math.floor(at[3][0]) + .5, y: Math.floor(at[3][1]) + .5 } };
}
// a small house, remembered from when somebody was much smaller: nine rooms and a door in nearly every wall
export const ROOM = 19;
export function carveHouse(z, rng, FLOOR, VOID) {
  const box = (x, y, w, h, v = FLOOR) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) z.set(x + i, y + j, v); }, X = i => 5 + i * ROOM, joined = new Set([6]);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) box(X(i), X(j), ROOM - 2, ROOM - 2);
  const door = (a, b) => { const [p, q] = a < b ? [a, b] : [b, a], i = p % 3, j = p / 3 | 0, o = rng.int(3, ROOM - 9); if (q - p === 1) box(X(i) + ROOM - 2, X(j) + o, 2, 4); else box(X(i) + o, X(j) + ROOM - 2, 4, 2); }, done = new Set();
  while (joined.size < 9) { const l = []; for (const a of joined) for (const b of [a % 3 ? a - 1 : -1, a % 3 < 2 ? a + 1 : -1, a - 3, a + 3]) if (b >= 0 && b < 9 && !joined.has(b)) l.push([a, b]); const [a, b] = l[rng.int(0, l.length - 1)]; door(a, b); done.add(Math.min(a, b) * 9 + Math.max(a, b)); joined.add(b); }
  for (let a = 0; a < 9; a++) for (const b of [a % 3 < 2 ? a + 1 : -1, a + 3]) if (b >= 0 && b < 9 && !done.has(a * 9 + b) && rng.chance(.45)) door(a, b);
  for (let a = 0; a < 9; a++) if (a !== 6 && a !== 2 && rng.chance(.85)) { const w = rng.int(3, 5), h = rng.int(2, 4); box(X(a % 3) + rng.int(4, ROOM - 7 - w), X(a / 3 | 0) + rng.int(4, ROOM - 7 - h), w, h, VOID); } // the furniture is as big as the walls
  return { spawn: { x: X(0) + 4.5, y: X(2) + 11.5 }, boss: { x: X(2) + 8.5, y: X(0) + 8.5 } };
}
