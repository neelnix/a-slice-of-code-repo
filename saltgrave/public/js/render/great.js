// How the great skills look: one hand-drawn thing each. 'ground' goes under everybody, 'above' is sorted in among them.
import { prop } from './sprites.js';
const iso = (x, y) => [(x - y) * 32, (x + y) * 16], INK = '#0a1a20';
export const GREAT = new Set(['ship', 'wreck', 'lance', 'surf', 'dawn', 'greatbell']);
const front = f => f.t / f.dur * (f.len + f.back) - f.back;
export const surfAt = f => { const q = front(f); return f.x + Math.cos(f.a) * q + f.y + Math.sin(f.a) * q + .3; };
const poly = (c, p, col, w = 0) => { c.beginPath(); p.forEach((q, i) => q.length > 2 ? c.quadraticCurveTo(...q) : i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fillStyle = col; c.fill(); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
export function hull(c, X, Y, tilt, a) {
  c.save(); c.translate(X, Y); c.rotate(tilt); c.globalAlpha = a;
  poly(c, [[-9, -150], [-4, -150], [0, -78], [-13, -78]], '#4a3222', 3); poly(c, [[-52, -138], [40, -146], [41, -140], [-51, -132]], '#5b4030', 2.5); poly(c, [[-46, -132], [-40, -100, -50, -86], [-22, -96, -12, -84], [-8, -112, -10, -136]], '#cfc4ad', 2.5); poly(c, [[2, -138], [6, -108, 0, -88], [20, -100, 34, -90], [30, -116, 36, -142]], '#b9ae98', 2.5);
  poly(c, [[-138, -84], [-60, -66, 0, -66], [70, -68, 146, -100], [130, -30, 86, -4], [0, 12, -84, -4], [-124, -30, -138, -84]], '#6b4530', 4); poly(c, [[-133, -66], [-60, -48, 0, -48], [70, -50, 138, -78], [134, -64], [70, -36, 0, -34], [-60, -34, -129, -52]], '#8a5a3c'); poly(c, [[-122, -38], [-60, -18, 0, -16], [70, -18, 122, -46], [112, -28], [60, -4, 0, -2], [-60, -4, -110, -20]], '#4f3222');
  for (const x of [-84, -42, 0, 42, 84]) { c.beginPath(); c.arc(x, -44 - Math.abs(x) * .06, 7, 0, 7); c.fillStyle = '#1a2a30'; c.fill(); c.strokeStyle = '#d9a441'; c.lineWidth = 2.5; c.stroke(); } poly(c, [[146, -100], [186, -124], [150, -92]], '#5b4030', 3);
  c.restore(); c.globalAlpha = 1;
}
export function greatGround(r, c, f) {
  const k = Math.max(0, Math.min(1, f.t * 3, (f.dur - f.t) * 2.5)), [X, Y] = iso(f.x, f.y), rx = f.r * 45.25;
  if (f.k === 'dawn') {
    c.save(); c.translate(X, Y); c.scale(1, .5); c.globalAlpha = .85 * k; const g = c.createRadialGradient(0, 0, 10, 0, 0, rx); g.addColorStop(0, '#fff3c4cc'); g.addColorStop(.55, '#ffb95e66'); g.addColorStop(1, '#ff7a4c00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill();
    c.fillStyle = '#fff0b8'; for (let i = 0; i < 14; i++) { const a = i * .4488 + (r.calm ? 0 : r.t * .35), l = rx * (i % 2 ? .98 : .8); c.globalAlpha = .2 * k; c.beginPath(); c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); c.lineTo(Math.cos(a - .09) * l, Math.sin(a - .09) * l); c.lineTo(Math.cos(a + .09) * l, Math.sin(a + .09) * l); c.fill(); } c.restore(); c.globalAlpha = 1;
  } else if (f.k === 'greatbell') { c.globalAlpha = .22 * k; c.fillStyle = '#e6b84a'; c.beginPath(); c.ellipse(X, Y, rx, rx / 2, 0, 0, 7); c.fill(); c.globalAlpha = .8 * k; c.strokeStyle = '#ffe2a3'; c.lineWidth = 3; c.setLineDash([16, 10]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
  else if (f.k === 'wreck') { c.globalAlpha = .5 * k; c.fillStyle = '#17110d'; c.beginPath(); c.ellipse(X, Y, rx, rx / 2, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
  else if (f.k === 'surf') { const q = front(f); for (let i = 0; i < 3; i++) { const p = q - 1.3 - i * 1.1; if (p < -f.back) continue; const pts = edge(f, p); c.globalAlpha = (.34 - i * .1) * k; c.strokeStyle = '#8fd8f2'; c.lineWidth = 20 - i * 4; c.lineCap = 'round'; c.beginPath(); pts.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } c.globalAlpha = 1; }
}
// Points along the crest, bowed a little so the middle runs ahead.
const edge = (f, q) => { const out = [], ux = Math.cos(f.a), uy = Math.sin(f.a); for (let i = -6; i <= 6; i++) { const s = i / 6, d = q - s * s * 1.2, w = s * f.w / 2; out.push(iso(f.x + ux * d - uy * w, f.y + uy * d + ux * w)); } return out; };
export function greatAbove(r, c, f) {
  const [X, Y] = iso(f.x, f.y), t = f.t, k = Math.max(0, Math.min(1, f.t * 4, (f.dur - f.t) * 2.5));
  if (f.k === 'ship') { const q = 1 - t / f.dur; hull(c, X, Y - q * q * 620, -.2 * q - .05, Math.min(1, t * 5)); }
  else if (f.k === 'wreck') hull(c, X, Y + Math.min(8, t * 6), .06, Math.min(1, (f.dur - t) * 1.4));
  else if (f.k === 'lance') {
    const q = Math.min(1, t / .3), d = f.len * q, [ax, ay] = iso(f.x + Math.cos(f.a) * d, f.y + Math.sin(f.a) * d), [bx, by] = iso(f.x, f.y), l = Math.hypot(ax - bx, ay - by) || 1, a = Math.atan2(ay - by, ax - bx), n = Math.min(l, 190);
    c.globalAlpha = Math.min(1, (f.dur - t) * 5); c.strokeStyle = '#d9cfae'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(bx, by - 26); c.lineTo(ax, ay - 26); c.stroke(); c.save(); c.translate(ax, ay - 26); c.rotate(a); poly(c, [[-n, -5], [-30, -6], [-30, 6], [-n, 5]], '#7a5234', 2.5); poly(c, [[26, 0], [-34, -21], [-22, -6], [-34, 0], [-22, 6], [-34, 21]], '#dfe6e6', 3); c.restore(); c.globalAlpha = 1;
  } else if (f.k === 'surf') {
    const p = edge(f, front(f)), h = 52 * Math.min(1, t * 6, (f.dur - t) * 5), top = p.map(([x, y], i) => [x, y - h * (1 - Math.abs(i - 6) / 6 * .45) - Math.sin(t * 14 + i) * 3]); c.globalAlpha = .86; poly(c, [...p, ...top.slice().reverse()], '#2f7f97', 2.5); poly(c, [...p.map(([x, y], i) => [x, y - h * .15]), ...top.slice().reverse().map(([x, y]) => [x, y + h * .35])], '#4aa9bd'); c.globalAlpha = 1; c.strokeStyle = '#f2fbf8'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); top.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.fillStyle = '#f2fbf8'; top.forEach(([x, y], i) => { c.beginPath(); c.arc(x, y - 3, 6 + (i * 7 + Math.floor(t * 12)) % 5, 0, 7); c.fill(); });
  } else if (f.k === 'greatbell') { const beat = (t - .25) / .85, near = Math.abs(beat - Math.round(beat)), s = prop('stormbell', r.calm || near > .3 ? 0 : 1 + (Math.round(beat) & 1)), z = 2.1, up = 74 + (1 - k) * 150; c.globalAlpha = .82 * k; c.drawImage(s.cv, 0, 0, s.cv.width, s.cv.height * .8, X - s.ox * z, Y - up - s.oy * z * .8, s.w * z, s.h * z * .8); c.globalAlpha = 1; }
}
