// Somebody in the salt: the salt behind them, them, and the salt in front. Afterwards, the bits.
import { makeMob } from '../core/mobs.js';
const iso = (x, y) => [(x - y) * 32, (x + y) * 16], INK = '#1d2a30';
const facet = (c, p, col, a) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
export function drawPillar(r, c, w, p) {
  const [X, Y] = iso(p.x, p.y), n = p.n; c.save(); c.translate(X, Y); c.lineJoin = 'round';
  if (p.open) { c.globalAlpha = .3; c.fillStyle = '#04090c'; c.beginPath(); c.ellipse(0, 2, 40, 18, 0, 0, 7); c.fill(); for (let i = 0; i < 9; i++) { const a = i * 2.4 + p.seed % 7, q = 12 + i * 37 % 26, x = Math.cos(a) * q, y = Math.sin(a) * q * .5, h = 7 + i * 5 % 9; facet(c, [[x - 6, y], [x - 1, y - h], [x + 6, y - 2], [x + 2, y + 4]], i % 2 ? '#e9f0ee' : '#c3d3d6', 1); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); } c.restore(); return; }
  const s = 1 + n * .07; c.scale(s, s); c.globalAlpha = .34; c.fillStyle = '#04090c'; c.beginPath(); c.ellipse(0, 3, 40, 18, 0, 0, 7); c.fill();
  const out = [[-34, 2], [-30, -52], [-17, -84], [-3, -106], [14, -90], [28, -60], [35, -6], [16, 13], [-14, 14]]; facet(c, out, '#aebfc4', 1); c.restore();
  { const m = p.stand ||= Object.assign(makeMob({ id: 7, type: p.type, lvl: 1, rar: 0, x: p.x, y: p.y }), { awake: true, left: p.seed % 2 > 0 }), t = r.t; r.t = 3; try { r.mob(c, m, w); } finally { r.t = t; } }
  c.save(); c.translate(X, Y); c.scale(s, s); facet(c, [[-34, 2], [-30, -52], [-17, -84], [-12, -40], [-14, 14]], '#dfe9e8', .5); facet(c, [[-17, -84], [-3, -106], [14, -90], [8, -44], [-12, -40]], '#ffffff', .42); facet(c, [[14, -90], [28, -60], [35, -6], [16, 13], [8, -44]], '#8fa9b2', .5); facet(c, [[-12, -40], [8, -44], [16, 13], [-14, 14]], '#d3e2e4', .3);
  c.globalAlpha = .8; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, -84); c.lineTo(-12, -40); c.lineTo(-14, 14); c.moveTo(-12, -40); c.lineTo(8, -44); c.lineTo(14, -90); c.moveTo(8, -44); c.lineTo(16, 13); c.stroke();
  for (let i = 0; i < n; i++) { c.globalAlpha = .9; c.strokeStyle = '#e2574c'; c.lineWidth = 2.2; c.beginPath(); const x = -16 + i * 17, y = -66 + i * 21; c.moveTo(x, y); c.lineTo(x + 6, y + 9); c.lineTo(x + 2, y + 17); c.lineTo(x + 9, y + 27); c.stroke(); }
  c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); out.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.stroke(); if (!r.calm) { const k = (r.t * .5 + p.seed % 10 / 10) % 1; c.globalAlpha = Math.sin(k * Math.PI) * .9; c.fillStyle = '#fff'; c.beginPath(); const x = -12 + p.seed % 23, y = -74 + p.seed % 41; c.moveTo(x, y - 7); c.lineTo(x + 2, y - 2); c.lineTo(x + 7, y); c.lineTo(x + 2, y + 2); c.lineTo(x, y + 7); c.lineTo(x - 2, y + 2); c.lineTo(x - 7, y); c.lineTo(x - 2, y - 2); c.fill(); } c.restore(); c.globalAlpha = 1;
}
