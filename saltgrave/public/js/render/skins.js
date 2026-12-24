// The Selkie's work, drawn: the seals, the water they come with, and the other one of you.
import { SEAL } from '../core/skins.js';
const iso = (x, y) => [(x - y) * 32, (x + y) * 16], INK = '#0a1a20', TAU = Math.PI * 2, C = Math.cos, S = Math.sin;
export const SKIN_KINDS = ['verse', 'wake', 'comber', 'crest', 'pup', 'twin', 'huddle'];
const oval = (c, X, Y, a, b, w) => { c.beginPath(); c.ellipse(X, Y, a, b, 0, 0, 7); c.strokeStyle = w; c.stroke(); };
const KIN = [['#6f8797', '#33444f', '#d5dde0'], ['#8a7a68', '#43382f', '#e6dccb'], ['#59666f', '#2a343b', '#c9d1d4'], ['#a3aeb2', '#56626a', '#eef1f0'], ['#6b6170', '#352e3a', '#d8d0da']];
const kin = i => [`kin${i % KIN.length}`, { body: 'seal', col: KIN[i % KIN.length] }];
const facing = a => ({ back: C(a) + S(a) < -.3, left: C(a) - S(a) < 0 });
// A wall of water going the way it is going. k: how high it stands, 0 to 1.
function wall(r, c, x, y, a, wide, k) {
  const n = 12, base = [], top = [], px = -S(a), py = C(a), t = r.calm ? 0 : r.t; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, bend = (1 - u * u) * .7, bx = x + px * u * wide + C(a) * (bend - .5), by = y + py * u * wide + S(a) * (bend - .5), h = (1 - u * u * .75) * 66 * k * (1 + S(i * 1.7 + t * 9) * .05), [X, Y] = iso(bx, by), [U, V] = iso(bx + C(a) * .55 * k, by + S(a) * .55 * k); base.push([X, Y]); top.push([U, V - h]); }
  c.lineJoin = c.lineCap = 'round'; c.beginPath(); base.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); [...top].reverse().forEach(p => c.lineTo(...p)); c.closePath(); const Y0 = Math.max(...base.map(p => p[1])), g = c.createLinearGradient(0, Y0, 0, Y0 - 80 * k - 20); g.addColorStop(0, '#0f4a66e6'); g.addColorStop(.6, '#2f8fae'); g.addColorStop(1, '#9fe0ea'); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = '#d9f6f8aa'; c.lineWidth = 1.6; for (const q of [.35, .62]) { c.beginPath(); base.forEach((p, i) => { const X = p[0] + (top[i][0] - p[0]) * q, Y = p[1] + (top[i][1] - p[1]) * q; c[i ? 'lineTo' : 'moveTo'](X, Y); }); c.stroke(); }
  for (const [w, col] of [[9, INK], [6, '#f4fbfa']]) { c.strokeStyle = col; c.lineWidth = w * (.5 + k * .5); c.beginPath(); top.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1] + (i % 2 ? 3 : -2))); c.stroke(); }
}
export function skinGround(r, c, f) {
  const [X, Y] = iso(f.x, f.y), R = (f.r || 1) * 45.25, q = f.t / f.dur; c.save(); c.lineCap = c.lineJoin = 'round';
  if (f.k === 'verse') { c.globalAlpha = Math.max(0, 1 - q); for (let i = 0; i < 4; i++) { const z = R * (1 - Math.min(1, Math.max(0, q * 1.5 - i * .08)) * .92) * (1 - i * .12); c.lineWidth = 3.4 - i * .6; oval(c, X, Y, z, z / 2, i % 2 ? '#8fd8f2' : '#e6f7f4'); } }
  else if (f.k === 'wake') { const L = f.len * Math.min(1, q * 2.2); c.globalAlpha = Math.max(0, 1 - q) * .85; for (const side of [-1, 0, 1]) { c.beginPath(); for (let i = 0; i <= 14; i++) { const d = L * i / 14, o = side * f.r * (.45 + .4 * i / 14) + (r.calm ? 0 : S(d * 3 + side + r.t * 7) * .07), p = iso(f.x + C(f.a) * d - S(f.a) * o, f.y + S(f.a) * d + C(f.a) * o); c[i ? 'lineTo' : 'moveTo'](...p); } c.lineWidth = side ? 3 : 9; c.strokeStyle = side ? '#f0fbfb' : '#5fb7cf88'; c.stroke(); } }
  else if (f.k === 'comber' && f.t < f.land) { c.globalAlpha = .35 + .4 * q; c.lineWidth = 2.6; c.setLineDash([9, 7]); oval(c, X, Y, R, R / 2, '#bff0f4'); }
  else if (f.k === 'huddle') { const k = Math.min(1, f.t * 4, (f.dur - f.t) * 4); c.globalAlpha = .5 * k; c.lineWidth = 2.4; oval(c, X, Y, R, R / 2, '#cfeef2'); c.globalAlpha = 1; pile(r, c, f, k, false); }
  c.restore();
}
// The back half of them lie down before you are drawn, the front half after.
function pile(r, c, f, k, front) { const N = f.many || 5; for (let i = 0; i < N; i++) { const a = i / N * TAU + (r.calm ? 0 : f.t * .9), near = C(a) + S(a) > 0; if (near !== front) continue; const d = f.r * .52 * (.4 + .6 * k), [key, look] = kin(i), g = a + Math.PI / 2, shove = ((f.t * 2 + i / N) % 1) < .35; c.globalAlpha = k; r.body(c, key, look, f.who.x + C(a) * d, f.who.y + S(a) * d, shove ? 8 + Math.floor(((f.t * 2 + i / N) % 1) / .35 * 5.9) : Math.floor(f.t * 9 + i) % 8, facing(g).back, facing(g).left, .82); } c.globalAlpha = 1; }
export function skinStand(r, c, f, w) {
  const q = f.t / f.dur; c.save();
  if (f.k === 'pup') { const x = f.x + C(f.a) * f.len * q, y = f.y + S(f.a) * f.len * q, [key, look] = kin(Math.floor(Math.abs(f.x * 7 + f.y * 13))), o = facing(f.a); c.globalAlpha = Math.min(1, q * 8, (1 - q) * 6); r.body(c, key, look, x, y, Math.floor(f.t * 22) % 8, o.back, o.left, .95 * (f.big || 1), null, Math.abs(S(f.t * 13)) * 9); }
  else if (f.k === 'comber') { const go = Math.min(1, f.t / f.land), after = Math.max(0, (f.t - f.land) / (f.dur - f.land)), x = f.sx + (f.x - f.sx) * go, y = f.sy + (f.y - f.sy) * go; c.globalAlpha = 1 - after; wall(r, c, x + C(f.a) * after * f.r * .6, y + S(f.a) * after * f.r * .6, f.a, f.r * (.45 + .55 * go), (.35 + .65 * go) * (1 - after * .85)); }
  else if (f.k === 'crest') { const go = Math.min(1, f.t / .52), after = Math.max(0, (f.t - .52) / .23), d = f.len * go - .5; c.globalAlpha = Math.max(0, 1 - after); wall(r, c, f.x + C(f.a) * d, f.y + S(f.a) * d, f.a, f.r * 1.1, .62 * (1 - after * .8)); }
  else if (f.k === 'twin') { const o = facing(f.a), [key, look] = r.skinned(w, f.who, f.seal), k = 1 - q; c.globalAlpha = .62 * k; c.globalCompositeOperation = 'lighter'; r.body(c, key, look, f.x + C(f.a) * q * .5, f.y + S(f.a) * q * .5, 8 + Math.min(5, Math.floor(q * 6)), o.back, o.left, 1.04, 'cold'); }
  else if (f.k === 'huddle') pile(r, c, f, Math.min(1, f.t * 4, (f.dur - f.t) * 4), true);
  c.restore();
}
// Over and over, along its own length.
export function rolling(r, c, key, look, p, d, left, back) { const [X, Y] = iso(p.x, p.y), k = Math.min(1, d.t / d.dur), z = r.calm ? 1 : C(k * TAU * 2), up = 13; c.save(); c.translate(X, Y - up); c.scale(1, Math.abs(z) < .2 ? .2 * (z < 0 ? -1 : 1) : z); c.translate(-X, up - Y); r.body(c, key, look, p.x, p.y, 2, back, left, 1); c.restore(); }
export { SEAL };
