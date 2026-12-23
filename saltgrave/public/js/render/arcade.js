// What stands in the Penny Arcade, and its little booth on the pier. The machines you play are drawn in ui/arcade.js.
import { MONSTERS } from '../core/data.js';
import { BACK, COINR, FRONT, ROUND, X0, X1, clawAt } from '../core/slot.js';
import { sprite, lookOf } from './sprites.js';
const INK = '#10252b';
export const pen = c => {
  const go = (col, w = 2) => { if (col) { c.fillStyle = col; c.fill(); } if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
  return {
    poly(col, pts, w) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); go(col, w); }, box(col, x, y, W, H, r = 0, w) { c.beginPath(); c.roundRect(x, y, W, H, r); go(col, w); }, oval(col, x, y, a, b = a, w, turn = 0) { c.beginPath(); c.ellipse(x, y, a, b, turn, 0, 7); go(col, w); },
    line(col, w, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); }, glow(x, y, r, col) { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); },
    text(s, x, y, size, col, font = "700 1px 'Alegreya Sans', sans-serif") { c.font = font.replace('1px', size + 'px'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); c.textBaseline = 'alphabetic'; },
  };
};
function outline(s) { const o = document.createElement('canvas'), q = o.getContext('2d'); o.width = s.cv.width; o.height = s.cv.height; q.drawImage(s.cv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#3d6975'; q.fillRect(0, 0, o.width, o.height); return o; } // only its shape
// A stuffed one: rounder than the real thing, a seam down the middle, a button and a label. h is how tall it may be.
export function toy(c, k, x, y, h, turn = 0, shadow = false) {
  const s = sprite('book-' + k, lookOf(k, MONSTERS[k]), 0, false, null, 1), m = Math.min(h / s.h, h * 1.1 / s.w) * 1.3; c.save(); c.translate(x, y); c.rotate(turn); c.scale(m * 1.06, m * .92); c.drawImage(shadow ? outline(s) : s.cv, -s.ox, -s.oy, s.w, s.h); c.restore(); if (shadow) return;
  c.save(); c.translate(x, y); c.rotate(turn); c.setLineDash([h * .05, h * .05]); c.strokeStyle = '#fff9'; c.lineWidth = Math.max(1, h * .018); c.beginPath(); c.moveTo(0, -h * .34); c.quadraticCurveTo(h * .03, -h * .18, 0, -h * .06); c.stroke(); c.setLineDash([]); c.fillStyle = '#fbf6ea'; c.strokeStyle = INK; c.lineWidth = Math.max(.8, h * .014); c.beginPath(); c.roundRect(h * .16, -h * .1, h * .13, h * .09, 1); c.fill(); c.stroke(); c.restore();
}
const bulbs = (p, list, t) => list.forEach(([x, y], i) => p.oval((i + Math.floor(t * 3)) % 3 ? '#ffe9a0' : '#ff9a6a', x, y, 2.6, 2.6, 1));
// o.m says which. They stand against the wall and face the room, a little turned.
export function machine(c, X, Y, o, t) {
  const p = pen(c); c.save(); c.translate(X, Y); if (o.y > 3) c.scale(-1, 1); c.fillStyle = '#0005'; c.beginPath(); c.ellipse(0, 4, 48, 18, 0, 0, 7); c.fill();
  const side = (col, dark, h) => { p.poly(dark, [[-40, -14], [0, 6], [0, 6 - h], [-40, -14 - h]]); p.poly(col, [[40, -14], [0, 6], [0, 6 - h], [40, -14 - h]]); }, lid = (col, h) => p.poly(col, [[0, 6 - h], [40, -14 - h], [0, -34 - h], [-40, -14 - h]]);
  if (o.m === 'bell') { // a tower with a bell on it
    p.poly('#8a3a48', [[-22, -8], [0, 3], [22, -8], [0, -19]]); p.poly('#c8455a', [[-12, -8], [0, -2], [0, -132], [-12, -138]]); p.poly('#e8b84a', [[12, -8], [0, -2], [0, -132], [12, -138]]); for (let i = 0; i < 6; i++) p.line('#fff6e0', 2, [[2, -16 - i * 19], [10, -20 - i * 19]]); p.glow(0, -150, 34, '#ffe2a399'); c.beginPath(); c.moveTo(-14, -140); c.quadraticCurveTo(-12, -164, 0, -164); c.quadraticCurveTo(12, -164, 14, -140); c.closePath(); c.fillStyle = '#ffd65a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); p.oval('#8a5a2a', 0, -138, 4, 4); p.oval('#c8455a', 2, -24 - Math.abs(Math.sin(t * .7)) * 60, 6, 5); p.box('#6b4a30', 20, -22, 6, 26, 2); p.box('#a8703a', 12, -30, 24, 13, 3); bulbs(p, [[-12, -120], [-12, -96], [-12, -72], [-12, -48], [-12, -24]], t); c.restore(); return; }
  if (o.m === 'crabs') { side('#3f86a8', '#2a5f7a', 34); lid('#e6c684', 34); for (const [x, y, k] of [[-20, -48, 0], [0, -58, 1], [20, -48, 2], [0, -38, 3]]) { p.oval('#3a2418', x, y, 9, 5, 1.4); if (Math.sin(t * 1.7 + k * 2.1) > .45) { p.oval('#e2573f', x, y - 5, 7, 6, 1.6); p.oval('#fff', x - 3, y - 11, 2, 2.4, 1); p.oval('#fff', x + 3, y - 11, 2, 2.4, 1); } } p.box('#c8455a', -34, -112, 68, 24, 5); c.save(); if (o.y > 3) c.scale(-1, 1); p.text('CRAB TAP', 0, -99, 14, '#fff6e0'); c.restore(); p.line('#6b4a30', 4, [[-26, -44], [-26, -88]]); p.line('#6b4a30', 4, [[26, -44], [26, -88]]); bulbs(p, [[-32, -114], [-16, -116], [0, -116], [16, -116], [32, -114]], t); c.restore(); return; }
  const claw = o.m === 'claw', col = claw ? '#c8455a' : '#4f8f6a', dark = claw ? '#8f2f42' : '#356a4c'; side(col, dark, 44); p.glow(0, -76, 60, '#ffe9b088'); // glass
  p.poly('#ffe9b033', [[-37, -56], [0, -38], [0, -100], [-37, -118]], 0); p.poly('#ffffff2a', [[37, -56], [0, -38], [0, -100], [37, -118]], 0); lid(shadeOf(col), 44);
  if (claw) { toy(c, 'snowman', -15, -44, 30, -.1); toy(c, 'punch', 16, -46, 32, .12); toy(c, 'grabber', 1, -39, 28, 0); const x = Math.sin(t * .6) * 18; p.line('#c9d4d8', 1.6, [[x, -112], [x, -88]]); for (const q of [-1, 1]) p.line('#e9f0f2', 2.4, [[x, -88], [x + q * 7, -83], [x + q * 4, -76]]); }
  else { for (let i = 0; i < 16; i++) p.oval(i % 4 ? '#d79a4a' : '#e6b464', -24 + i * 7 % 50, -56 + i * 5 % 20, 6, 3, 1.1); p.poly('#a9b7bd', [[-24, -76 + Math.sin(t * 1.5) * 3], [0, -64 + Math.sin(t * 1.5) * 3], [24, -76 + Math.sin(t * 1.5) * 3], [0, -90]], 1.4); }
  for (const [x, y] of [[-38, -58], [38, -58], [0, -38]]) p.line(INK, 4.5, [[x, y], [x, y - 60]]); for (const [x, y] of [[-38, -58], [38, -58], [0, -38]]) p.line('#e8c25a', 2.2, [[x, y], [x, y - 60]]); p.poly(dark, [[-42, -118], [0, -98], [0, -112], [-42, -132]]); p.poly(col, [[42, -118], [0, -98], [0, -112], [42, -132]]); p.poly(shadeOf(col), [[0, -112], [42, -132], [0, -152], [-42, -132]]); bulbs(p, [[-34, -121], [-20, -114], [-7, -107], [7, -107], [20, -114], [34, -121]], t); p.box('#1d2b32', 13, -22, 14, 8, 2, 1.4); p.oval('#ffd65a', 32, -26, 2.6, 3.4, 1.2); c.restore();
}
const shadeOf = c => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * 1.16 + 10)).toString(16).padStart(2, '0')).join('');
export function counter(c, X, Y, o, toys) {
  const p = pen(c); c.save(); c.translate(X, Y); c.fillStyle = '#0004'; c.beginPath(); c.ellipse(0, 6, 60, 22, 0, 0, 7); c.fill(); p.poly('#7a3f55', [[-52, -12], [8, 18], [8, -14], [-52, -44]]); p.poly('#a85a6e', [[8, 18], [40, 2], [40, -30], [8, -14]]); p.poly('#e8c98a', [[-55, -44], [8, -13], [43, -30], [-20, -61]]); for (let i = 0; i < 4; i++) p.poly('#ffd65a', [[-46 + i * 14, -33 + i * 7], [-38 + i * 14, -29 + i * 7], [-38 + i * 14, -16 + i * 7], [-46 + i * 14, -20 + i * 7]], 1.2);
  const l = toys?.length ? toys.slice(-3) : []; l.forEach((k, i) => toy(c, k, -24 + i * 20, -40 + i * 8, 34)); if (!l.length) { p.box('#fbf6ea', -22, -66, 30, 20, 3); p.text('PRIZES', -7, -55, 8, '#8f2f42'); } c.restore();
}
// The booth on the pier.
export function booth(c, X, Y, t) {
  const p = pen(c); c.save(); c.translate(X, Y); c.fillStyle = '#0004'; c.beginPath(); c.ellipse(0, 4, 36, 15, 0, 0, 7); c.fill(); p.poly('#356a7a', [[-32, -50], [0, -34], [0, 12], [-32, -4]]); p.poly('#4a8a9a', [[32, -50], [0, -34], [0, 12], [32, -4]]); p.poly('#2b1a2a', [[-24, -36], [-8, -28], [-8, 6], [-24, -2]]); p.glow(-16, -14, 26, '#ffb86a88'); p.poly('#ffe2a3', [[8, -28], [25, -36], [25, -20], [8, -12]]);
  for (let i = 0; i < 4; i++) { const a = i * 8; p.poly(i % 2 ? '#fff6e0' : '#c8455a', [[-36 + a * 1.12, -54 + a * .56], [-36 + (a + 8) * 1.12, -54 + (a + 8) * .56], [-36 + (a + 8) * 1.12, -44 + (a + 8) * .56], [-36 + a * 1.12, -44 + a * .56]], 1.2); p.poly(i % 2 ? '#c8455a' : '#fff6e0', [[36 - a * 1.12, -54 + a * .56], [36 - (a + 8) * 1.12, -54 + (a + 8) * .56], [36 - (a + 8) * 1.12, -44 + (a + 8) * .56], [36 - a * 1.12, -44 + a * .56]], 1.2); } p.poly('#d9607a', [[0, -76], [37, -55], [0, -36], [-37, -55]]);
  p.oval('#e6b464', 0, -90, 13, 13); p.oval('#d79a4a', 0, -90, 9.4, 9.4, 1.4); p.text('1d', 0, -89.4, 11, '#5a3414'); bulbs(p, [[-28, -46], [-19, -41], [-10, -37], [10, -37], [19, -41], [28, -46]], t); c.restore();
}

// ---------- down the side ----------
const at = (x, y) => [(x - y) * 32, (x + y) * 16];
// The big shelf, which comes and goes, with the light catching the coins it has on it.
export function shelfUnder(c, v, t) {
  const p = pen(c), e = v.edge, up = 15, P = (x, y, u = 0) => { const [X, Y] = at(x, y); return [X, Y - u]; }, soon = v.phase !== 'won' && v.clock % ROUND > 6.9 && v.clock % ROUND < 9.6;
  p.poly('#122a20', [P(X0, FRONT), P(X1, FRONT), P(X1, FRONT, -34), P(X0, FRONT, -34)], 0); p.line('#e8b84a', 6, [P(X0, FRONT), P(X1, FRONT)]);
  if (soon) { c.globalAlpha = .16 + .1 * Math.sin(t * 9); p.poly('#ff6a55', [P(X0, e), P(X1, e), P(X1, 21), P(X0, 21)], 0); c.globalAlpha = 1; p.line('#ff8a70', 3, [P(X0, 21), P(X1, 21)]); }
  if (e < BACK + .06) return; p.poly('#7d929c', [P(X0, e, up), P(X1, e, up), P(X1, e), P(X0, e)]); p.poly('#a9bdc6', [P(X0, BACK, up), P(X1, BACK, up), P(X1, e, up), P(X0, e, up)]); for (let i = 1; i < 11; i++) p.line('#93a8b2', 1.4, [P(X0 + i * 2, BACK, up), P(X0 + i * 2, e, up)]);
  for (let i = 0; i < 26; i++) { const y = e - 1.2 - i * 37 % 90 / 10; if (y < BACK + 1) continue; const [X, Y] = P(X0 + 1.3 + i * 53 % 194 / 10, y, up); p.oval('#9c642c', X, Y + 2.6, 24, 12, 1.4); p.oval('#d9964a', X, Y, 24, 12, 1.4); c.strokeStyle = '#f2c07a'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, Y, 17, 8.2, 0, 3.4, 5.6); c.stroke(); }
}
// Pennies on their way down.
export function dropping(c, w, calm) {
  const p = pen(c); for (const m of w.marks) { if (m.k !== 'circle' || !m.foe || Math.abs(m.r - COINR) > .001) continue; const k = m.t / m.dur, [X, Y] = at(m.x, m.y), h = 460 * (1 - k * k); if (h > 420) continue; const a = calm ? .6 : Math.abs(Math.cos(k * 9 + m.x)) * .7 + .12; p.oval('#9c642c', X, Y - h + 5, 62, 62 * a * .6 + 6, 2.4); p.oval('#d9964a', X, Y - h, 62, 62 * a * .6 + 6, 2.4); c.strokeStyle = '#f2c07a'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y - h, 46, 46 * a * .6 + 4, 0, 3.4, 5.6); c.stroke(); }
}
// Drawn instead of the usual body. body(x, y, frame, up) puts the claw there.
export function theClaw(c, w, m, t, calm, body) {
  const q = clawAt(w, m), [X, Y] = at(q.x, q.y), h = q.h + (calm || q.h < 6 ? 0 : Math.sin(t * 2.2) * 4), top = Y - h - 160; const g = c.createLinearGradient(0, top - 460, 0, top); g.addColorStop(0, '#c9d4d800'); g.addColorStop(.6, '#c9d4d8'); c.strokeStyle = '#10252b'; c.globalAlpha = .7; c.lineWidth = 8; c.beginPath(); c.moveTo(X, top - 300); c.lineTo(X, top + 4); c.stroke(); c.globalAlpha = 1; c.strokeStyle = g; c.lineWidth = 4.5; c.beginPath(); c.moveTo(X, top - 460); c.lineTo(X, top + 4); c.stroke(); body(q.x, q.y, q.shut ? 12 : 0, h);
}
// Stitches and a label, so that nobody takes them for the real thing.
export function stitched(c, m, big) { const [X, Y] = at(m.x, m.y), h = 46 * big; c.save(); c.translate(X, Y); c.setLineDash([3, 3]); c.strokeStyle = '#fffc'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(0, -h * .72); c.quadraticCurveTo(h * .06, -h * .4, 0, -h * .14); c.stroke(); c.setLineDash([]); c.fillStyle = '#fbf6ea'; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.roundRect(h * .2, -h * .24, 8, 6, 1); c.fill(); c.stroke(); c.restore(); }
