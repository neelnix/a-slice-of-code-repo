// The Long Table: a rug, a cloth, far too much food, and everybody you have ever beaten sitting behind it.
import { MONSTERS } from '../core/data.js';
import { CORNER, EDGE, FAR } from '../core/dine.js';
import { lookOf } from './sprites.js';
import { pen } from './arcade.js';
const A = 11.7, B = EDGE - .15, END = FAR - .4, TOP = 25, FOOD = ['plate', 'pie', 'candle', 'fish', 'plate', 'jug', 'cake', 'candle', 'plate', 'fruit', 'lobster', 'candle', 'plate', 'bread'];
const iso = (x, y) => [(x - y) * 32, (x + y) * 16];
export function dineGround(c, w) {
  const quad = (a, b, col) => { c.fillStyle = col; c.beginPath(); [[a, a], [b, a], [b, b], [a, b]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](...iso(x, y))); c.closePath(); c.fill(); };
  c.save(); quad(15.4, 30.6, '#3d1522'); quad(15.7, 30.3, '#c79a4c'); quad(16, 30, '#8f2f3e'); quad(17.2, 28.8, '#a63c49'); quad(17.35, 28.65, '#8f2f3e'); c.fillStyle = '#e2b765'; c.globalAlpha = .75;
  for (let i = 0; i < 12; i++) for (const [x, y] of [[16.6 + i * 1.164, 16.6], [16.6 + i * 1.164, 29.4], [16.6, 16.6 + i * 1.164], [29.4, 16.6 + i * 1.164]]) { const [X, Y] = iso(x, y); c.beginPath(); c.moveTo(X, Y - 4); c.lineTo(X + 8, Y); c.lineTo(X, Y + 4); c.lineTo(X - 8, Y); c.fill(); }
  const [X, Y] = iso(23, 23); c.globalAlpha = .5; c.lineWidth = 3; c.strokeStyle = '#e2b765'; for (const r of [74, 60]) { c.beginPath(); c.ellipse(X, Y, r, r / 2, 0, 0, 7); c.stroke(); } c.globalAlpha = .65; c.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * 6.283, r = i % 2 ? 24 : 52; c[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * r, Y + Math.sin(a) * r / 2); } c.fill(); c.restore();
}
export function dineParts(w) {
  const v = w.last, out = [{ s: CORNER * 2, o: { what: 'butler', x: CORNER, y: CORNER } }], up = new Set(v.up.map(m => m.type));
  v.guests.forEach((k, i) => { const p = v.chairOf(k); out.push({ s: p.x + p.y, o: { what: 'guest', k, i, ...p, here: !up.has(k), done: v.done.has(k) } }); });
  for (let a = A; a < END; a += 1) { out.push({ s: a + .4 + B - .5, o: { what: 'cloth', arm: 0, a, x: a, y: B } }); } for (let a = B; a < END; a += 1) out.push({ s: a + .4 + B - .5, o: { what: 'cloth', arm: 1, a, x: B, y: a } }); return out;
}
const flame = (c, x, y, t, i, calm) => { const q = calm ? 0 : Math.sin(t * 8 + i * 1.7) * .9; const g = c.createRadialGradient(x, y - 4, 1, x, y - 4, 20); g.addColorStop(0, '#ffe2a077'); g.addColorStop(1, '#ffe2a000'); c.fillStyle = g; c.fillRect(x - 20, y - 24, 40, 40); c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(x - 2.4, y); c.quadraticCurveTo(x - 3, y - 5, x + q, y - 10); c.quadraticCurveTo(x + 3, y - 5, x + 2.4, y); c.fill(); c.fillStyle = '#fff3c4'; c.beginPath(); c.ellipse(x, y - 2.4, 1.3, 2.6, 0, 0, 7); c.fill(); };
function dish(c, p, k, x, y, i, t, calm) {
  if (k === 'candle') { p.oval('#c79a4c', x, y, 6, 3, 1.4); p.line('#c79a4c', 2.4, [[x, y], [x, y - 12]]); for (const q of [-6, 0, 6]) { const h = q ? 12 : 16; p.line('#c79a4c', 1.8, [[x, y - 9], [x + q, y - h]]); p.box('#fbf5e6', x + q - 1.7, y - h - 9, 3.4, 9, 1, 1); flame(c, x + q, y - h - 9, t, i + q, calm); } return; }
  if (k === 'jug') { p.poly('#5f86a8', [[x - 6, y], [x - 7, y - 10], [x - 4, y - 18], [x + 4, y - 18], [x + 7, y - 10], [x + 6, y]], 1.6); p.line('#f5efdf', 1.6, [[x - 6, y - 8], [x + 6, y - 8]]); return; }
  p.oval('#fdfaf2', x, y, 11, 5.4, 1.4); p.oval(null, x, y, 7.4, 3.4, .8); const put = { pie() { p.oval('#d9a45c', x, y - 3, 9, 5, 1.4); p.line('#9a6a34', 1.3, [[x - 6, y - 4], [x + 6, y - 2]]); p.line('#9a6a34', 1.3, [[x + 5, y - 6], [x - 5, y - 1]]); }, fish() { p.oval('#8fb6c4', x - 1, y - 3, 8, 3.4, 1.3); p.poly('#6f97a6', [[x + 6, y - 3], [x + 12, y - 7], [x + 11, y + 1]], 1.2); p.oval('#10252b', x - 6, y - 4, 1, 1, 0); }, cake() { p.box('#f7d9e0', x - 8, y - 13, 16, 12, 2, 1.5); p.line('#c8455a', 2, [[x - 7, y - 7], [x + 7, y - 7]]); p.oval('#c8455a', x, y - 14, 2.4, 2.4, 1); },
    fruit() { for (const [a, b, col] of [[-5, -4, '#c8455a'], [4, -4, '#e8a23a'], [0, -8, '#7aa84f'], [-1, -3, '#8a4f9a']]) p.oval(col, x + a, y + b, 4, 4, 1.2); }, lobster() { p.oval('#d9483b', x, y - 4, 7, 4, 1.4); for (const q of [-1, 1]) { p.line('#d9483b', 2.6, [[x + q * 5, y - 5], [x + q * 9, y - 10]]); p.oval('#d9483b', x + q * 10, y - 11, 3, 2.4, 1.1); } }, bread() { p.oval('#c98f4e', x, y - 4, 9, 4.6, 1.4); for (const q of [-4, 0, 4]) p.line('#8f5f2c', 1.2, [[x + q - 1, y - 7], [x + q + 1, y - 3]]); }, plate() { p.line('#b9c4c6', 1.4, [[x + 13, y - 3], [x + 15, y + 3]]); p.oval('#8fa86a', x, y - 1.4, 4, 2, .8); } }; put[k]();
}
const crusts = (c, p, x, y) => { p.oval('#fdfaf2', x, y, 11, 5.4, 1.4); for (const [a, b] of [[-4, 0], [2, 1], [5, -1], [-1, -2]]) { c.fillStyle = '#b98a4e'; c.fillRect(x + a, y + b, 2.4, 1.6); } p.poly('#fff', [[x + 3, y - 4], [x + 12, y - 8], [x + 15, y - 2], [x + 6, y + 1]], 1.2); };
export function drawDine(r, c, o, w) {
  const v = w.last, p = pen(c), [X, Y] = iso(o.x, o.y), t = r.calm ? 0 : r.t;
  if (o.what === 'guest') {
    const arm = o.i % 2, s = arm ? 1 : -1; c.save(); c.translate(X, Y); p.poly('#5b2f2a', [[-15, -4 + 7 * s], [15, -4 - 7 * s], [15, -62 - 7 * s], [0, -70], [-15, -62 + 7 * s]], 2); p.poly(o.here ? '#a63c49' : '#c2525e', [[-10, -14 + 5 * s], [10, -14 - 5 * s], [10, -56 - 5 * s], [-10, -56 + 5 * s]], 1.4); c.restore(); if (!o.here) return;
    const def = MONSTERS[o.k], talk = w.bubbles.get('crew' + o.k), said = talk && w.time - talk.t < 3.5, bob = r.calm ? 0 : Math.abs(Math.sin(t * (said ? 7 : 1.3) + o.i)) * (said ? 5 : 1.6), big = Math.min(1.7, (def.big || 1) * .86);
    r.body(c, 'dn' + o.k, lookOf(o.k, def), o.x, o.y, 0, false, !arm, big, null, 13 + bob, o.done ? .1 : 0); return;
  }
  if (o.what === 'butler') { r.body(c, 'dncrab', { ...lookOf('crab', MONSTERS.crab), col: ['#e88a5a', '#a8553f', '#ffe9c9'] }, o.x, o.y, 0, false, false, 1.15, null, 34 + (r.calm ? 0 : Math.sin(t * 2) * 1.2)); c.save(); c.translate(X, Y - 60); p.box('#1c2430', -9, -14, 18, 12, 1, 1.6); p.box('#1c2430', -14, -3, 28, 4, 2, 1.6); p.box('#c8455a', -9, -6, 18, 3, 0, 0); p.poly('#1c2430', [[-8, 24], [0, 28], [8, 24], [8, 32], [0, 28], [-8, 32]], 1.2); c.restore(); return; }
  // one stretch of cloth: the top, the hanging side, and whatever is on it
  const a = o.a, b = Math.min(END, a + 1), P = (l, d) => o.arm ? iso(d, l) : iso(l, d), top = [P(a, A), P(b, A), P(b, B), P(a, B)].map(([x, y]) => [x, y - TOP]), front = [P(a, B), P(b, B)], h = Math.round((a - A)) | 0;
  c.fillStyle = o.arm ? '#e9dfca' : '#d3c7ad'; c.beginPath(); c.moveTo(front[0][0], front[0][1] - TOP); c.lineTo(front[1][0], front[1][1] - TOP); c.lineTo(front[1][0], front[1][1] - 5); const mx = (front[0][0] + front[1][0]) / 2, my = (front[0][1] + front[1][1]) / 2; c.quadraticCurveTo(mx, my + 3, front[0][0], front[0][1] - 5); c.fill(); c.strokeStyle = '#a89a7c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(front[0][0], front[0][1] - 5); c.quadraticCurveTo(mx, my + 3, front[1][0], front[1][1] - 5); for (const k of [.3, .7]) { const x = front[0][0] + (front[1][0] - front[0][0]) * k, y = front[0][1] + (front[1][1] - front[0][1]) * k; c.moveTo(x, y - TOP + 5); c.lineTo(x, y - 6); } c.stroke();
  c.fillStyle = '#fbf6ea'; c.beginPath(); top.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fill(); const mid = (l, d) => { const [x, y] = P(l, d); return [x, y - TOP]; }; c.fillStyle = '#a63c49'; c.beginPath(); [mid(a, 12.05), mid(b + .02, 12.05), mid(b + .02, 12.5), mid(a, 12.5)].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.fill(); c.strokeStyle = '#10252b'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(...top[3]); c.lineTo(...top[2]); if (b >= END - .5) c.lineTo(...top[1]); c.stroke();
  const [x, y] = mid(a + .5, 12.28), k = FOOD[(h * 5 + o.arm * 3) % FOOD.length]; if (h || o.arm) if (k === 'plate' && v.n > 1 && h % 3 === 0) crusts(c, p, x, y); else dish(c, p, k, x, y, h, t, r.calm);
}
