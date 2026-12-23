// Old Lament, drawn from circles along its spine so that it can lie at any angle.
import { LEN, girth, PARTS } from '../core/whale.js';
const INK = '#0b1b22', C = Math.cos, S = Math.sin, iso = (x, y) => [(x - y) * 32, (x + y) * 16];
const SKIN = '#456b7e', TOP = '#5f8a9c', BELLY = '#b9c6bb', STEP = .4;
const shape = (c, pts, fill, w = 3) => { c.beginPath(); pts.forEach((p, i) => p.length > 2 ? c.quadraticCurveTo(...p) : i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = fill; c.fill(); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
// q: { x, y, a, on: [left, right, back, tail], hurt: [head, left, right, back, tail], z, t, eye }
export function paint(c, q) {
  const ca = C(q.a), sa = S(q.a), P = (s, o = 0, up = 0) => { const [X, Y] = iso(q.x + ca * s - sa * o, q.y + sa * s + ca * o); return [X, Y - up - q.z]; }, near = ca - sa > 0 ? 1 : -1, sway = q.still ? 0 : S(q.t * 1.7), lift = s => girth(s) * 17, tint = (i, col) => q.hurt[i] ? '#eaf6f4' : col;
  const fin = side => { const i = side < 0 ? 0 : 1, l = q.on[i] ? 1 : .34, f = q.on[i] ? sway * 5 : 0, w = side * girth(1.7) * .7; shape(c, [P(2.6, w, 12), [...P(1.9, side * (1 + 2 * l), 12 + f), ...P(.3, side * (1.1 + 2.3 * l), 4 + f)], [...P(.7, side * 1.6, 6), ...P(1, w, 8)]], tint(i + 1, SKIN)); if (!q.on[i]) shape(c, [P(1.8, side * 2.1, 9), P(1.4, side * 1.8, 6), P(1, side * 1.95, 6), P(1.3, side * 1.5, 7)], '#c5675a', 0); };
  const tail = () => { const f = 12 + sway * 7, one = side => { const l = q.on[3] || side < 0 ? 1 : .4; shape(c, [P(-LEN + .5, side * .2, 10), [...P(-LEN - .3, side * 1.9 * l, f), ...P(-LEN - 1.3 * l, side * 2.5 * l, f + 4)], [...P(-LEN - .9, side * 1.1 * l, f), ...P(-LEN - .5, 0, 11)]], tint(4, SKIN)); }; one(-1); one(1); };
  const ss = []; for (let s = -LEN; s <= LEN; s += STEP) ss.push(s); const row = (col, grow, up, k = 1, from = -99) => { c.fillStyle = col; c.beginPath(); for (const s of ss) if (s >= from) { const r = girth(s) * 32, [X, Y] = P(s, 0, lift(s) + up * r); c.moveTo(X + r * k + grow, Y); c.arc(X, Y, Math.max(1, r * k + grow), 0, 6.284); } c.fill(); };
  const behind = sa + ca > 0; if (behind) tail(); fin(-near); row(INK, 3.4, 0); row(tint(0, BELLY), 0, 0); row(tint(0, SKIN), 0, .16, .95); row(tint(3, TOP), 0, .44, .62);
  c.strokeStyle = '#8fa196'; c.lineWidth = 1.6; for (const o of [.62, .82]) { c.beginPath(); for (let s = 1; s <= 4.6; s += .6) { const [X, Y] = P(s, near * girth(s) * o, lift(s) * (.62 - o * .42)); s === 1 ? c.moveTo(X, Y) : c.lineTo(X, Y); } c.stroke(); }
  if (!behind) tail();
  c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(...P(LEN - .1, near * .25, lift(5) * .8)); c.quadraticCurveTo(...P(5, near * 1.1, lift(5) * .7), ...P(3.3, near * 1.3, lift(3.3) * .95)); c.stroke();
  const [ex, ey] = P(3.1, near * 1.22, lift(3) * 1.25); c.fillStyle = INK; c.beginPath(); c.arc(ex, ey, 7, 0, 7); c.fill(); c.fillStyle = q.dead ? '#7c8c8c' : q.mad ? '#ff9d5c' : '#ffe9a8'; c.beginPath(); c.arc(ex, ey, 4.6, 0, 7); c.fill(); c.fillStyle = INK; if (q.dead) c.fillRect(ex - 5, ey - 1, 10, 2.6); else { c.beginPath(); c.arc(ex + 1, ey, 2.1, 0, 7); c.fill(); }
  fin(near);
  for (let i = 0; i < 17; i++) { const s = -2.7 + (i * .618 % 1) * 4, o = ((i * .377 % 1) - .5) * 1.1, [X, Y] = P(s, o, lift(s) * 2 - Math.abs(o) * 14), r = 5 + i % 4 * 1.8; if (q.on[2]) { c.fillStyle = INK; c.beginPath(); c.arc(X, Y, r + 2, 0, 7); c.fill(); c.fillStyle = tint(3, i % 3 ? '#d8cfb4' : '#b9ad8a'); c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.fillStyle = '#4d4632'; c.beginPath(); c.arc(X, Y - 1, r * .38, 0, 7); c.fill(); } else if (i % 2) { c.fillStyle = '#c5675a'; c.beginPath(); c.ellipse(X, Y, r, r * .55, .4, 0, 7); c.fill(); } }
  for (const [s, o, l, k] of [[-1.9, .3, 74, .35], [.6, -.35, 92, -.3], [2.2, .2, 62, .12]]) { const [X, Y] = P(s, o, lift(s) * 1.9), tx = X + S(k) * l, ty = Y - C(k) * l; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(X, Y); c.lineTo(tx, ty); c.stroke(); c.strokeStyle = '#a9794c'; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#d9cfae'; c.lineWidth = 2; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + 24, ty + 40, X + 34, Y + 12); c.stroke(); }
}
const stateOf = (r, w, more) => { const W = w.w, on = [1, 2, 3, 4].map(i => !!w.part(i)), hurt = [0, 1, 2, 3, 4].map(i => (W.mobs.get(i)?.flash || 0) > 0); return { x: w.x, y: w.y, a: w.a, on, hurt, z: 0, t: r.t, still: r.calm, mad: w.mad, ...more }; };
export function drawWhale(r, c, w) {
  c.save(); let z = 0; const [X, Y] = iso(w.x, w.y);
  if (w.phase === 'rise') { const k = 1 - Math.min(1, (1.8 - w.t) / .5); z = S(k * Math.PI * .8 + .3) * 120 - 30 * (1 - k); c.globalAlpha = Math.min(1, k * 3); }
  else if (w.phase === 'dive') { const k = Math.min(1, w.t / 1.6); z = -k * 70; c.globalAlpha = Math.max(0, 1 - k * 1.1); }
  else if (w.phase === 'dead') { z = -w.t * 6; c.globalAlpha = Math.max(0, Math.min(1, 1.6 - w.t * .28)); if (c.globalAlpha <= 0) { c.restore(); return; } }
  if (w.phase === 'up' || w.phase === 'dead') { c.save(); c.globalAlpha *= .4; c.fillStyle = '#040b0e'; c.beginPath(); for (let s = -LEN; s <= LEN; s += .8) { const [a, b] = iso(...w.at(s)), g = girth(s) * 40; c.moveTo(a + g, b + 6); c.ellipse(a, b + 6, g, g * .5, 0, 0, 7); } c.fill(); c.restore(); }
  paint(c, stateOf(r, w, { z, dead: w.phase === 'dead' })); c.restore();
  if (w.phase === 'up') for (let i = 0; i < 5; i++) { const m = w.part(i) || i === 0 && w.mob; if (!m || m.dead) continue; const [a, b] = iso(m.x, m.y), y = b - [104, 58, 58, 128, 62][i], wd = i ? 46 : 64; c.fillStyle = '#0c1418dd'; c.fillRect(a - wd / 2 - 2, y - 2, wd + 4, 9); c.fillStyle = i ? '#ffd65a' : w.left ? '#8aa0a8' : '#e5533f'; c.fillRect(a - wd / 2, y, wd * m.hp, 5); }
  if (w.phase === 'up' && !r.calm && !r.lite && Math.random() < .3) { const [x, y] = w.at(2.6); r.parts.push({ x, y, z: 70, vx: (Math.random() - .5) * 1.4, vy: (Math.random() - .5) * 1.4, vz: 90, t: .7, l: .7, col: '#dff4f6', size: 3 }); }
}
// What shows of it while it is below: a long dark shape and broken ground above it.
export function whaleShadow(r, c, w) {
  if (w.phase === 'dead' || w.phase === 'up') return; const k = w.phase === 'under' ? Math.min(1, w.t * 1.5) : w.phase === 'dive' ? Math.min(1, w.t) : 1; c.save(); c.fillStyle = '#02090c'; c.globalAlpha = .5 * k; c.beginPath(); for (let s = -LEN; s <= LEN; s += .7) { const [a, b] = iso(...w.at(s)), g = girth(s) * 40; c.moveTo(a + g, b); c.ellipse(a, b, g, g * .5, 0, 0, 7); } for (const [s, o] of [[1.7, -2.2], [1.7, 2.2], [-LEN - .6, -1.4], [-LEN - .6, 1.4]]) { const [a, b] = iso(...w.at(s, o)); c.moveTo(a + 34, b); c.ellipse(a, b, 34, 15, 0, 0, 7); } c.fill();
  c.globalAlpha = .55 * k; c.strokeStyle = '#8fc9d6'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const q = r.calm ? .5 : (r.t * .8 + i / 3) % 1, [a, b] = iso(...w.at(4 - i * 3)); c.globalAlpha = .5 * k * (1 - q); c.beginPath(); c.ellipse(a, b, 30 + q * 70, 15 + q * 35, 0, 0, 7); c.stroke(); } c.restore();
}
// Everyone beside it is sorted by which side of the spine they stand on, not by where its middle is.
export function whaleOrder(list, w) { const s = w.x + w.y; for (const e of list) { const o = e.o; if (!o || !Number.isFinite(o.x) || e.k === 0) continue; const dx = o.x - w.x, dy = o.y - w.y; if (Math.hypot(dx, dy) > LEN + 5) continue; const f = Math.max(-LEN, Math.min(LEN, dx * C(w.a) + dy * S(w.a))), [ax, ay] = w.at(f), d = o.x + o.y - ax - ay; e.s = s + (d >= 0 ? .001 : -.001) + d * .01; } list.push({ s, k: 13, o: w }); }
export function whalePicture(c, W, H) { c.save(); c.translate(W * .535, H * .66); const k = W / 610; c.scale(k, k); paint(c, { x: 0, y: 0, a: -.5, on: [true, true, true, true], hurt: [], z: 0, t: 0, still: true }); c.restore(); }

// Its place in the lamp room: a model on two trestles, or just the trestles.
let model; const INK2 = '#0b1b22';
export function cradle(c, X, Y, n) {
  const post = x => { for (const [w, col] of [[11, INK2], [7, '#7a5234']]) { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(X + x - 13, Y + 3); c.lineTo(X + x, Y - 30); c.lineTo(X + x + 13, Y + 3); c.moveTo(X + x - 15, Y - 38); c.quadraticCurveTo(X + x, Y - 22, X + x + 15, Y - 38); c.stroke(); } };
  c.save(); c.globalAlpha = .3; c.fillStyle = INK2; c.beginPath(); c.ellipse(X, Y + 4, 88, 17, 0, 0, 7); c.fill(); c.globalAlpha = 1; post(-42); post(42);
  for (const [w, col] of [[9, INK2], [5, '#6e4f34']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(X - 42, Y - 12); c.lineTo(X + 42, Y - 12); c.stroke(); }
  if (n) { if (!model) { model = document.createElement('canvas'); model.width = 520; model.height = 380; whalePicture(model.getContext('2d'), 520, 380); } c.drawImage(model, X - 118, Y - 146, 236, 172); }
  c.restore();
}
