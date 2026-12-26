// Pictures for skills people make themselves: eight shapes, painted in whatever the skill is made of.
import { bg } from './deeds.js';
const INK = '#10252b', COL = [['iron', '#f1e6cb', '#93a7ae', '#fff'], ['fire', '#ffc24a', '#e4572e', '#fff3c4'], ['sea', '#d9f4ff', '#5bb6e4', '#fff'], ['storm', '#f7e67c', '#a57ae2', '#fffbe0']], kept = new Map();
const l = (d, col, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, f = (d, col) => `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`, o = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${INK}" stroke-width="2.4"/>`;
const drop = 'q-5 8-5 12a5 5 0 0 0 10 0q0-4-5-12z', tongue = 'q8 9 8 16a8 8 0 0 1-16 0q0-4 3-7q1 3 3 3q-1-7 2-12z';
const DRAW = {
  b: (a, b, c) => l('M5 40l10-9M11 45l8-7', b, 2.6) + f('M42 6q0 16-12 24a9 9 0 0 1-13-13Q26 6 42 6z', b) + f('M37 11q-2 10-9 15a5 5 0 0 1-7-7Q28 12 37 11z', a) + o(26, 22, 2.6, c),
  r: (a, b, c) => l('M24 7a17 17 0 1 0 .01 0z', b, 4) + l('M24 15.500a8.500 8.500 0 1 0 .01 0z', a, 3) + o(24, 24, 3.4, c),
  s: (a, b, c) => l('M6 34L17 20l7 11L34 11l8 9', a, 3.4) + o(6, 34, 3.4, b) + o(17, 20, 3.8, b) + o(24, 31, 3.8, b) + o(34, 11, 4.2, c) + o(42, 20, 3.4, b),
  w: (a, b) => f('M11 19a7 7 0 0 1 3-13 10 10 0 0 1 18-1 7.500 7.500 0 0 1 5 14z', b) + f('M14 24' + drop, a) + f('M25 27' + drop, a) + f('M36 23' + drop, a),
  k: (a, b, c) => f('M12 20q-3 12 1 22h20q4-10 1-22z', b) + l('M12.500 27h21M12.500 35h21', a, 1.6) + l('M24 19q1-8 9-8', '#d9c08a', 2) + o(36, 10, 4.4, c) + l('M36 2.500v1M43.500 10h1M41.500 4.500l1-1', a, 1.6),
  l: (a, b, c) => f('M3 45L30 8l10 8L3 45z', b) + f('M8 39L32 12l4 3.200z', a) + f('M29 4l15-1-3 15z', c),
  c: (a, b, c) => f('M7 40Q8 10 40 6 22 17 17 41z', b) + f('M11 34q3-17 20-24Q19 19 15.500 35z', a) + l('M28 34l6-7M36 39l5-8', c, 2),
  f: (a, b, c) => [9, 24, 39].map((x, i) => f(`M${x} ${i === 1 ? 11 : 17}${tongue}`, i === 1 ? a : b)).join('') + l('M4 43h40', c, 2.4),
};
export const ownPic = (shape, el) => { const k = shape + el; if (!DRAW[shape] || !COL[el]) return ''; if (!kept.has(k)) { const [back, a, b, c] = COL[el]; kept.set(k, `<svg class="deed" viewBox="0 0 48 48" aria-hidden="true">${bg(back)}${DRAW[shape](a, b, c)}</svg>`); } return kept.get(k); };
/** What comes down in somebody's own weather: embers, hail or small lightning. r: where, k: how far through, 0 to 1. */
export function drawFall(c, r, k, iso) {
  const [X, Y] = iso(r.x, r.y), down = Math.min(1, k / .24), after = Math.max(0, (k - .24) / .76), up = (1 - down) * (1 - down * .3) * 210; c.save(); c.lineJoin = c.lineCap = 'round'; c.globalAlpha = 1 - after * after; c.fillStyle = '#0003'; c.beginPath(); c.ellipse(X, Y, 4 + down * 6, 2 + down * 2.6, 0, 0, 7); c.fill();
  if (r.el === 'storm') { if (k < .24) { c.restore(); return; } c.globalAlpha = Math.max(0, 1 - after * 2.6); const h = q => { const v = Math.sin(r.x * 91.7 + r.y * 57.3 + q * 12.9) * 43758.5; return v - Math.floor(v); }, pts = [[0, 0], [-7 - h(1) * 7, -30], [4 + h(2) * 6, -36], [-5 - h(3) * 9, -76], [7 + h(4) * 7, -83], [-3 - h(5) * 10, -140]]; for (const [col, w] of [[INK, 4.5], ['#a57ae2', 2.4], ['#fffbe0', 0]]) { c.fillStyle = c.strokeStyle = col; c.lineWidth = w || .1; c.beginPath(); pts.forEach(([x, y], n) => c[n ? 'lineTo' : 'moveTo'](X + x, Y + y)); for (let n = pts.length - 1; n > 0; n--) c.lineTo(X + pts[n][0] + 1.2 + n * .9, Y + pts[n][1] - (n % 2 ? -2 : 2)); c.closePath(); if (w) c.stroke(); c.fill(); } c.restore(); return; }
  const cold = r.el === 'cold', y = Y - up; c.strokeStyle = INK; c.lineWidth = 2.4;
  if (!after) { c.fillStyle = cold ? '#5bb6e4' : '#e4572e'; c.beginPath(); if (cold) { c.moveTo(X - 6, y - 30); c.lineTo(X + 6, y - 30); c.lineTo(X, y); } else { c.moveTo(X, y - 38); c.quadraticCurveTo(X + 11, y - 14, X + 8, y - 6); c.arc(X, y - 7, 8, .1, 3.04); c.quadraticCurveTo(X - 11, y - 14, X, y - 38); } c.closePath(); c.stroke(); c.fill(); c.fillStyle = cold ? '#d9f4ff' : '#ffc24a'; c.beginPath(); if (cold) { c.moveTo(X - 3, y - 28); c.lineTo(X + 1, y - 28); c.lineTo(X - .5, y - 9); } else c.arc(X, y - 7, 4.4, 0, 7); c.fill(); }
  else for (const i of [0, 1, 2, 3, 4]) { const a = i * 1.257 + r.x * 9, d = 5 + after * 17, h = Math.sin(Math.min(1, after * 1.6) * 3.14) * 13, px = X + Math.cos(a) * d, py = Y + Math.sin(a) * d * .5 - h, z = 3.6 * (1 - after * .5); c.fillStyle = cold ? '#d9f4ff' : i % 2 ? '#ffc24a' : '#e4572e'; c.beginPath(); if (cold) { c.moveTo(px, py - z * 1.5); c.lineTo(px + z, py + z); c.lineTo(px - z, py + z); c.closePath(); } else c.arc(px, py, z, 0, 7); c.stroke(); c.fill(); }
  c.restore();
}
