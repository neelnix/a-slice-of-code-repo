// The galley drawn: things to eat, the pot, the long table and the mugs.
import { CLASSES } from '../core/data.js';
const INK = '#16232a';
const DRAW = {
  claw: c => { sh(c, '#d9593c', () => { c.ellipse(-2, 3, 8, 6, .5, 0, 7); }); sh(c, '#e8744f', () => { c.moveTo(1, 0); c.quadraticCurveTo(-3, -13, 9, -11); c.quadraticCurveTo(4, -7, 7, -2); c.quadraticCurveTo(10, -8, 13, -5); c.quadraticCurveTo(12, 4, 3, 4); c.closePath(); }); },
  egg: c => { sh(c, '#eae3cc', () => c.ellipse(0, 0, 8, 10.5, .25, 0, 7)); c.fillStyle = '#9a8f74'; for (const [x, y] of [[-3, -3], [3, 1], [-1, 5], [2, -6]]) { c.beginPath(); c.arc(x, y, 1.2, 0, 7); c.fill(); } },
  beef: c => { sh(c, '#a8423c', () => c.ellipse(-1, 1, 12, 8.5, -.3, 0, 7)); ln(c, '#f0cdb4', 2.4, [[-8, 3], [-2, -1], [5, -3]]); sh(c, '#f0e6d2', () => c.ellipse(6, -4, 3, 2.6, 0, 0, 7)); },
  wine: c => { sh(c, '#6b2540', () => { c.moveTo(-5, 11); c.lineTo(-5, -1); c.quadraticCurveTo(-2, -4, -2, -12); c.lineTo(2, -12); c.quadraticCurveTo(2, -4, 5, -1); c.lineTo(5, 11); c.closePath(); }); c.fillStyle = '#efe3c0'; c.fillRect(-4, 1, 8, 6); },
  kelp: c => { for (const x of [-6, 0, 6]) { ln(c, INK, 6, wave(x)); } for (const x of [-6, 0, 6]) ln(c, x ? '#4f8a4a' : '#6cae57', 3.6, wave(x)); },
  pepper: c => { sh(c, '#e2542c', () => { c.moveTo(-5, -5); c.quadraticCurveTo(7, -9, 8, 0); c.quadraticCurveTo(7, 9, -4, 12); c.quadraticCurveTo(3, 5, -2, 2); c.quadraticCurveTo(-7, 0, -5, -5); }); ln(c, '#4f7d3c', 3, [[0, -7], [1, -11], [4, -13]]); },
  salt: c => { sh(c, '#f0a8b4', () => { c.moveTo(-10, 7); c.lineTo(-6, -4); c.lineTo(1, 0); c.lineTo(3, -10); c.lineTo(10, 7); c.closePath(); }); ln(c, '#ffe3e6', 1.8, [[3, -6], [5, 3]]); },
  roe: c => { for (const [x, y] of [[-6, 3], [1, 5], [7, 2], [-3, -3], [4, -4]]) { sh(c, '#8f7be0', () => c.arc(x, y, 4.6, 0, 7)); c.fillStyle = '#e8e0ff'; c.beginPath(); c.arc(x - 1.4, y - 1.4, 1.3, 0, 7); c.fill(); } },
  butter: c => { sh(c, '#d9b23f', () => { c.moveTo(-10, 0); c.lineTo(0, -6); c.lineTo(11, -1); c.lineTo(11, 5); c.lineTo(1, 11); c.lineTo(-10, 6); c.closePath(); }); ln(c, '#fff0a8', 2, [[-8, 1], [1, 5], [9, 0]]); },
  cheese: c => { sh(c, '#f3e9b8', () => { c.moveTo(-10, 5); c.quadraticCurveTo(-8, -10, 9, -8); c.lineTo(9, 6); c.closePath(); }); c.fillStyle = '#c9ba7c'; for (const [x, y, r] of [[-2, 0, 2.4], [5, -4, 1.8], [5, 3, 1.6]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } },
  biscuit: c => { sh(c, '#c89a5c', () => c.roundRect(-9, -8, 18, 16, 4)); c.fillStyle = '#7d5a30'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-5 + i % 3 * 5, -4 + (i / 3 | 0) * 4, .95, 0, 7); c.fill(); } },
  shroom: c => { sh(c, '#efe6cf', () => c.roundRect(-3, 0, 6, 11, 2)); sh(c, '#6f9a45', () => { c.moveTo(-11, 2); c.quadraticCurveTo(-9, -11, 0, -11); c.quadraticCurveTo(9, -11, 11, 2); c.closePath(); }); c.fillStyle = '#e6e07a'; for (const [x, y] of [[-5, -3], [1, -7], [6, -2]]) { c.beginPath(); c.arc(x, y, 1.7, 0, 7); c.fill(); } },
  plum: c => { sh(c, '#6b3a78', () => c.ellipse(0, 1, 9, 9.6, .2, 0, 7)); ln(c, '#4a2458', 1.6, [[1, -8], [4, 0], [1, 9]]); c.fillStyle = '#b48ac4'; c.beginPath(); c.ellipse(-4, -2, 2, 3.4, .4, 0, 7); c.fill(); ln(c, '#5a3a22', 2.4, [[1, -8], [3, -13]]); },
  chestnut: c => { sh(c, '#8a4a28', () => { c.moveTo(0, -10); c.quadraticCurveTo(12, -5, 9, 6); c.quadraticCurveTo(0, 12, -9, 6); c.quadraticCurveTo(-12, -5, 0, -10); }); c.fillStyle = '#e0c09a'; c.beginPath(); c.ellipse(0, 7, 6.4, 2.6, 0, 0, 7); c.fill(); ln(c, '#c98a5a', 1.8, [[-4, -4], [-6, 1]]); },
  cone: c => { sh(c, '#d99a4e', () => { c.moveTo(-6, 0); c.lineTo(6, 0); c.lineTo(0, 12); c.closePath(); }); sh(c, '#fff6e6', () => { c.moveTo(-8, 1); c.quadraticCurveTo(-10, -6, -4, -7); c.quadraticCurveTo(-3, -12, 2, -13); c.quadraticCurveTo(3, -8, 6, -6); c.quadraticCurveTo(10, -3, 7, 1); c.closePath(); }); ln(c, '#7a4a2c', 3, [[3, -9], [8, -14]]); },
  rock: c => { ln(c, INK, 9.6, [[-9, 8], [9, -8]]); ln(c, '#ff8fb4', 6.4, [[-9, 8], [9, -8]]); for (const q of [-6, -1, 4]) ln(c, '#fff6f0', 1.8, [[q - 1.4, -q * .9 - 1.6], [q + 2.4, -q * .9 + 1.4]]); },
  honey: c => { sh(c, '#e8a02e', () => c.roundRect(-8, -5, 16, 16, 5)); sh(c, '#8a5a34', () => c.roundRect(-7, -11, 14, 6, 2)); ln(c, '#ffdf8a', 2, [[-4, 0], [-4, 6]]); },
};
const wave = x => [[x, 11], [x + 3, 6], [x - 2, 0], [x + 3, -6], [x, -11]];
function sh(c, col, path) { c.beginPath(); path(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.lineJoin = 'round'; c.stroke(); }
function ln(c, col, w, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
export function food(c, id, x, y, s = 1) { if (!DRAW[id]) return; c.save(); c.translate(x, y); c.scale(s, s); DRAW[id](c); c.restore(); }
// A bowl of whatever it turned out to be, coloured by what went in.
const TINTS = { claw: '#e07a50', egg: '#f0d98a', beef: '#a8563f', wine: '#83304f', kelp: '#5f8f4c', pepper: '#d95a30', salt: '#eeb6bd', roe: '#8f7be0', butter: '#e0bd55', cheese: '#f0e4ac', biscuit: '#c89a5c', shroom: '#8a9a55', honey: '#e8a83e' };
export function bowl(c, of, x, y, s = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); sh(c, '#3f6f7d', () => { c.moveTo(-15, -2); c.quadraticCurveTo(-12, 13, 0, 13); c.quadraticCurveTo(12, 13, 15, -2); c.closePath(); }); sh(c, TINTS[of[0]] || '#b8a47c', () => c.ellipse(0, -2, 15, 5.5, 0, 0, 7)); of.slice(1).forEach((k, i) => { c.fillStyle = TINTS[k]; for (const [a, b] of i ? [[5, -3], [-1, 0]] : [[-7, -2], [2, -5]]) { c.beginPath(); c.ellipse(a, b, 3.4, 1.8, .4, 0, 7); c.fill(); } });
  c.strokeStyle = '#ffffff66'; c.lineWidth = 2; for (const o of [-5, 4]) { c.beginPath(); for (let i = 0; i < 7; i++) { const Y = -9 - i * 2.6, X = o + Math.sin(i * .9 + t * 2 + o) * 2.4; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); } c.restore();
}
export function stove(c, X, Y, t) {
  c.save(); c.translate(X, Y); c.fillStyle = '#0004'; c.beginPath(); c.ellipse(0, 6, 44, 17, 0, 0, 7); c.fill();
  sh(c, '#4a5058', () => { c.moveTo(-38, -26); c.lineTo(0, -8); c.lineTo(0, 14); c.lineTo(-38, -5); c.closePath(); }); sh(c, '#626a73', () => { c.moveTo(38, -26); c.lineTo(0, -8); c.lineTo(0, 14); c.lineTo(38, -5); c.closePath(); }); sh(c, '#7a838c', () => { c.moveTo(0, -45); c.lineTo(38, -26); c.lineTo(0, -8); c.lineTo(-38, -26); c.closePath(); });
  const f = .75 + Math.sin(t * 9) * .15; sh(c, '#1c1412', () => { c.moveTo(10, -3); c.lineTo(29, -12); c.lineTo(29, -2); c.lineTo(10, 7); c.closePath(); }); c.globalAlpha = f; c.fillStyle = '#ff9a3c'; c.beginPath(); c.moveTo(12, 5); c.lineTo(16, -4); c.lineTo(19, 0); c.lineTo(23, -8); c.lineTo(27, -1); c.closePath(); c.fill(); c.globalAlpha = 1;
  sh(c, '#2b3036', () => { c.moveTo(-23, -47); c.quadraticCurveTo(-25, -24, 0, -22); c.quadraticCurveTo(25, -24, 23, -47); c.closePath(); }); sh(c, '#c98a4a', () => c.ellipse(0, -47, 23, 9, 0, 0, 7)); c.fillStyle = '#f0c27a'; for (let i = 0; i < 4; i++) { const k = (t * .8 + i * .27) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.arc(Math.sin(i * 2.6) * 13, -47 + Math.cos(i * 1.9) * 3.5, 1.5 + k * 2.6, 0, 7); c.fill(); } c.globalAlpha = 1; ln(c, INK, 6, [[6, -47], [19, -76]]); ln(c, '#a8794a', 3.4, [[6, -47], [19, -76]]);
  c.strokeStyle = '#ffffff'; c.lineWidth = 3.4; c.lineCap = 'round'; for (const o of [-9, 1, 10]) { c.globalAlpha = .16; c.beginPath(); for (let i = 0; i < 9; i++) { const y = -58 - i * 5, x = o + Math.sin(i * .7 + t * 1.6 + o) * 4; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.restore();
}
export function mugs(c, X, Y, l) {
  c.save(); c.translate(X, Y - 18); sh(c, '#5b412b', () => c.roundRect(-66, -48, 132, 52, 3)); for (const y of [-26, -1]) { c.fillStyle = '#8a6242'; c.fillRect(-62, y - 1, 124, 4); }
  for (let i = 0; i < 12; i++) { const x = -52 + i % 6 * 20.6, y = i < 6 ? -26 : -1, k = l[i]; if (!k) { ln(c, '#2b1d12', 2, [[x, y - 9], [x, y - 5], [x + 3, y - 4]]); continue; } sh(c, CLASSES[k]?.look.coat || '#777', () => c.roundRect(x - 6, y - 15, 12, 13, 2)); c.strokeStyle = CLASSES[k]?.look.trim || '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x + 7, y - 8.5, 3.6, -1.5, 1.5); c.stroke(); c.fillStyle = CLASSES[k]?.look.trim || '#fff'; c.fillRect(x - 5, y - 11, 10, 2.4); } c.restore();
}
// The hatch on the pier: a little galley chimney with a warm door.
export function hatch(c, X, Y, t) {
  c.save(); c.translate(X, Y); c.fillStyle = '#0004'; c.beginPath(); c.ellipse(0, 4, 36, 15, 0, 0, 7); c.fill(); sh(c, '#5d3f2a', () => { c.moveTo(-32, -44); c.lineTo(0, -30); c.lineTo(0, 12); c.lineTo(-32, -4); c.closePath(); }); sh(c, '#7d5738', () => { c.moveTo(32, -44); c.lineTo(0, -30); c.lineTo(0, 12); c.lineTo(32, -4); c.closePath(); }); sh(c, '#b5503c', () => { c.moveTo(0, -72); c.lineTo(37, -46); c.lineTo(0, -28); c.lineTo(-37, -46); c.closePath(); });
  sh(c, '#ffcf7a', () => { c.moveTo(-23, -31); c.lineTo(-9, -25); c.lineTo(-9, 5); c.lineTo(-23, -1); c.closePath(); }); sh(c, '#ffe2a3', () => { c.moveTo(9, -25); c.lineTo(23, -31); c.lineTo(23, -18); c.lineTo(9, -12); c.closePath(); }); sh(c, '#4a5058', () => c.roundRect(10, -84, 9, 24, 1.5)); c.fillStyle = '#e8eef0'; for (let i = 0; i < 4; i++) { const k = (t * .32 + i / 4) % 1; c.globalAlpha = .4 * (1 - k); c.beginPath(); c.arc(14.5 + Math.sin(k * 5 + i) * 6, -88 - k * 40, 4 + k * 7, 0, 7); c.fill(); } c.restore();
}
