// The bandstand, six instruments, and whoever is holding them.
import { MONSTERS } from '../core/data.js';
import { PARTS, STAND, chart } from '../core/band.js';
import { lookOf, sprite } from './sprites.js';
import { pen } from './arcade.js';
const INK = '#10252b', at = (x, y) => [(x - y) * 32, (x + y) * 16];
export const SEATS = [[-.9, -.9], [.1, -1], [-1, .1], [.95, -.35], [-.35, .95], [.55, .55]]; // where each part stands, from the middle of the stand
export const LANES = ['#ff8f7d', '#fff1c9', '#7fd6e0'];
// k runs from 1, just played, down to 0.
export function instrument(p, i, x, y, s, k = 0) {
  const q = (a, b) => [x + a * s, y + b * s], W = 2 * s, id = PARTS[i]?.id;
  if (id === 'fiddle') { p.line('#3a2418', 3 * s, [q(-2, 2), q(13, -9)]); p.oval('#b5602f', ...q(-5, 4), 6.6 * s, 5.2 * s, W, -.6); p.oval('#c8753c', ...q(1, 0), 4.8 * s, 3.8 * s, W, -.6); const b = (k - .5) * 9; p.line('#f5e6c4', 1.7 * s, [q(-8 + b, -9 + b * .4), q(6 + b, 11 + b * .4)]); }
  else if (id === 'whistle') { p.line(INK, 5.4 * s, [q(-1, -5), q(13, 7)]); p.line('#c9d4d8', 3.2 * s, [q(-1, -5), q(13, 7)]); for (let j = 0; j < 4; j++) p.oval(INK, ...q(4 + j * 2.4, -.7 + j * 2.05), .9 * s, .9 * s, 0); }
  else if (id === 'box') { const w = 4 + k * 5; for (let j = -2; j < 3; j++) p.box(j % 2 ? '#f3ead2' : '#a8322f', x + (j * w * .55 - 1.6) * s, y - 6 * s, 3.6 * s, 12 * s, 1, 1.2 * s); for (const d of [-1, 1]) p.poly('#6a3a2a', [[0, -7], [4, -5], [4, 5], [0, 7], [-4, 5], [-4, -5]].map(([a, b]) => q(d * (w * 1.4 + 4) + a, b)), W); }
  else if (id === 'bass') { p.line('#8a6040', 3 * s, [q(9, 12), q(6 - k * 2, -26)]); p.line('#f5e6c4', 1.2 * s, [q(6 - k * 2, -26), q(-2 + Math.sin(k * 20) * 2 * k, -8), q(-3, 6)]); p.poly('#8fa3ad', [q(-13, 5), q(9, 5), q(6, 17), q(-10, 17)], W); p.oval('#c9d4d8', ...q(-2, 5), 11 * s, 3.6 * s, W); }
  else if (id === 'drum') { p.poly('#c8455a', [q(-9, 2), q(9, 2), q(9, 12), q(-9, 12)], W); for (let j = -1; j < 2; j++) p.line('#ffe2a3', 1.4 * s, [q(j * 6 - 3, 3), q(j * 6, 11), q(j * 6 + 3, 3)]); p.oval('#fbf1da', ...q(0, 2), 9 * s, 3.6 * s, W); for (const d of [-1, 1]) p.line('#e6c684', 2 * s, [q(d * 10, -9 + (d > 0 ? k : k * .4) * 7), q(d * 3, 1 - (1 - k) * 4)]); }
  else if (id === 'bells') for (const d of [-1, 1]) { const u = d > 0 ? k * 5 : 0, X = d * 7; p.poly('#e6b84a', [q(X - 2, -4 - u), q(X + 2, -4 - u), q(X + 3.6, 3 - u), q(X + 5.4, 5 - u), q(X - 5.4, 5 - u), q(X - 3.6, 3 - u)], W); p.oval('#8a5524', ...q(X, 6 - u), 1.5 * s, 1.5 * s, 1 * s); p.line('#3a2418', 3 * s, [q(X, -5 - u), q(X, -10 - u)]); }
}
export function crab(c, x, y, s) { const q = sprite('book-crab', lookOf('crab', MONSTERS.crab), 0, false, null, 1); c.drawImage(q.cv, x - q.ox * s, y - q.oy * s, q.w * s, q.h * s); }
// How long ago each part last played a note, as 1 falling to 0. T is the song's own clock.
export function struck(song, part, T) { const l = chart(song).parts[part]; let o = null; for (const n of l) { if (n.t > T) break; o = n; } return o ? Math.max(0, 1 - (T - o.t) * 4.5) : 0; }
const flags = (p, a, b, sag, n, t) => { for (let i = 0; i < n; i++) { const f = u => { const k = u / n; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * sag]; }, u = f(i + .15), v = f(i + .85), m = f(i + .5); p.poly(['#ff8f7d', '#fff1c9', '#7fd6e0', '#ffd65a'][i % 4], [u, v, [m[0] + Math.sin(t * 2 + i) * 1.2, m[1] + 11]], 1.2); } };
// The floor of it lies under everybody; the posts and the roof line stand behind.
export function standFloor(c) { const p = pen(c), [X, Y] = at(STAND.x, STAND.y), ring = (r, y) => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * 6.283; return [X + Math.cos(a) * r, Y + Math.sin(a) * r * .5 - y]; }); p.poly('#0c141855', ring(84, -7), 0); p.poly('#5a3a28', ring(80, -3)); p.poly('#c8455a', ring(80, 3), 1.6); p.poly('#a8754a', ring(78, 7)); c.save(); c.beginPath(); ring(78, 7).forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.clip(); for (let i = -5; i < 6; i++) p.line('#8f6039', 1.4, [[X + i * 15 - 40, Y - 7 + 20], [X + i * 15 + 40, Y - 7 - 20]]); p.oval('#ffe2a322', X, Y - 7, 46, 23, 0); c.restore(); }
export function standBack(c, t, live) { const p = pen(c), [X, Y] = at(STAND.x, STAND.y), post = [[-73, -16], [-32, -38], [32, -38], [73, -16]]; for (const [a, b] of post) { p.line(INK, 6.4, [[X + a, Y + b], [X + a, Y + b - 66]]); p.line('#fff1c9', 3.4, [[X + a, Y + b], [X + a, Y + b - 66]]); p.oval('#ffd65a', X + a, Y + b - 69, 4, 4, 1.4); } for (let i = 0; i < 3; i++) flags(p, [X + post[i][0], Y + post[i][1] - 64], [X + post[i + 1][0], Y + post[i + 1][1] - 64], 9, i === 1 ? 5 : 4, t); if (live) p.glow(X, Y - 30, 110, '#ffe2a344'); }
// While something is being played: a crab for every empty place, and notes going up.
export function standCrabs(c, w, T, calm) { const p = pen(c), taken = new Set(Object.values(w.band.who)); PARTS.forEach((_, i) => { if (taken.has(i)) return; const [X, Y] = at(STAND.x + SEATS[i][0], STAND.y + SEATS[i][1]), k = struck(w.band.song, i, T), y = Y - 7 - (calm ? 0 : k * 4); crab(c, X, y, .8); instrument(p, i, X, y - 15, .75, k); }); }
export function rising(c, T, calm) { if (T < 0 || calm) return; const p = pen(c), [X, Y] = at(STAND.x, STAND.y); for (let i = 0; i < 7; i++) { const q = T * .34 + i / 7, k = q % 1, n = Math.floor(q) * 7 + i, x = X + (n * 37 % 90) - 45 + Math.sin(k * 6 + n) * 8, y = Y - 50 - k * 110; c.globalAlpha = Math.sin(k * Math.PI) * .9; const col = LANES[n % 3]; p.oval(col, x, y, 4.6, 3.6, 1.6, -.4); p.line(INK, 1.8, [[x + 4, y - 1], [x + 4, y - 15], [x + 10, y - 12]]); } c.globalAlpha = 1; }
