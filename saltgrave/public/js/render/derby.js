// The Crab Derby: what lies on the course, and the crabs going round it.
import { CLASSES } from '../core/data.js';
import { SHELLS } from '../core/steed.js';
import { CLOTHS, TRICKS, WIDE } from '../core/derby.js';
import { npcLook } from './sprites.js';
import { pen } from './arcade.js';
const INK = '#10252b';
export const RIDERS = {
  nan: { f: 'nan', coat: '#b5523a', trim: '#f0d2a0', skin: '#c98e66', head: 'souwester' }, tidy: { f: 'tidy', coat: '#5a6f9a', trim: '#f3ead2', skin: '#e0b48c', head: 'ringer' }, half: { f: 'half', coat: '#5f8a4a', trim: '#efe2b0', skin: '#8a5a3c', head: 'flatcap' },
  vicar: { f: 'vicar', coat: '#23233a', trim: '#ffffff', skin: '#9c6644', head: 'hood' }, twins: { f: 'twins', coat: '#d9a23a', trim: '#23495e', skin: '#d8a27c', head: 'beard' },
};
const quad = (c, iso, pts) => { c.beginPath(); for (const [x, y] of pts) c.lineTo(...iso(x, y)); c.closePath(); };
// The line, the kerbs, the arrows, the brine and whatever has been dropped.
export function derbyGround(c, iso, w, vis, t, calm) {
  const D = w.derby, T = D.track, P = T.P;
  for (let i = 0; i < P.length; i += 3) { const p = P[i]; if (!vis(p.x, p.y)) continue; for (const s of [-1, 1]) { const o = (WIDE - .25) * s, a = P[(i + 3) % P.length]; c.strokeStyle = i / 3 % 2 ? '#d9504a' : '#f3ead2'; c.lineWidth = 5; c.beginPath(); c.moveTo(...iso(p.x - p.ty * o, p.y + p.tx * o)); c.lineTo(...iso(a.x - a.ty * o, a.y + a.tx * o)); c.stroke(); } }
  { const p = P[0]; if (vis(p.x, p.y)) for (let j = -7; j < 7; j++) for (let k = 0; k < 3; k++) { const f = (u, v) => [p.x + p.tx * u * .38 - p.ty * v * .42, p.y + p.ty * u * .38 + p.tx * v * .42]; c.fillStyle = (j + k) & 1 ? '#f3ead2' : '#1c2b31'; quad(c, iso, [f(k, j), f(k + 1, j), f(k + 1, j + 1), f(k, j + 1)]); c.fill(); } }
  for (const q of T.brine) if (vis(q.x, q.y)) { const [X, Y] = iso(q.x, q.y); c.fillStyle = '#2f6f84cc'; c.strokeStyle = '#bfe9e4aa'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * 6.283, r = q.r * 45 * (1 + .1 * Math.sin(a * 3 + q.x) + .06 * Math.sin(a * 5)); c.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r / 2); } c.closePath(); c.fill(); c.stroke(); const b = calm ? .4 : (t * .6 + q.x) % 1; c.globalAlpha = 1 - b; c.beginPath(); c.ellipse(X + 8, Y + 2, 6 + b * 18, 3 + b * 9, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
  for (const q of T.pads) if (vis(q.x, q.y)) for (let k = 0; k < 3; k++) { const f = (u, v) => [q.x + q.tx * u - q.ty * v, q.y + q.ty * u + q.tx * v], on = calm ? 1 : Math.floor(t * 9) % 3 === k; c.fillStyle = on ? '#fff3b0' : '#ffb84a'; c.strokeStyle = '#7a4a14'; c.lineWidth = 2; const u = k * .62 - 1; quad(c, iso, [f(u, -.85), f(u + .55, 0), f(u, .85), f(u + .4, .85), f(u + .95, 0), f(u + .4, -.85)]); c.fill(); c.stroke(); }
  for (const s of D.slicks) if (vis(s.x, s.y)) { const [X, Y] = iso(s.x, s.y), k = Math.min(1, s.t * 6); c.fillStyle = '#17142ae6'; c.strokeStyle = '#7a6ac0'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, r = k * 30 * (1 + .22 * Math.sin(a * 4 + s.x) + .1 * Math.sin(a * 7 + s.y)); c.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r / 2); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffffff66'; c.beginPath(); c.ellipse(X - 8, Y - 4, 6 * k, 2.4 * k, 0, 0, 7); c.fill(); }
}
export function derbyParts(w) { const D = w.derby, out = D.ai.map(o => ({ s: o.x + o.y, o })); D.track.floats.forEach((q, i) => { if (!(D.gone[i] > D.clock)) out.push({ s: q.x + q.y, o: { x: q.x, y: q.y, float: i } }); }); return out; }
const float = (c, X, Y, i, t, calm) => { const p = pen(c), b = calm ? 0 : Math.sin(t * 3 + i) * 3, y = Y - 20 + b; p.oval('#0b131855', X, Y, 13, 6, 0); p.oval('#7fd0c4', X, y, 13, 14, 2.4); c.strokeStyle = '#f3ead2'; c.lineWidth = 1.6; c.globalAlpha = .8; for (const r of [-6, 0, 6]) { c.beginPath(); c.moveTo(X + r, y - 12); c.quadraticCurveTo(X + r * 1.7, y, X + r, y + 12); c.stroke(); } c.globalAlpha = 1; p.oval('#ffffffaa', X - 4, y - 6, 3, 4, 0); };
// A cloth over the shell, bright enough to know somebody by.
export function cloth(c, X, Y, i) { const q = CLOTHS[i]?.[1]; if (!q) return; c.lineWidth = 2; c.strokeStyle = INK; c.fillStyle = q[0]; c.beginPath(); c.moveTo(X - 15, Y - 26); c.quadraticCurveTo(X, Y - 33, X + 15, Y - 26); c.lineTo(X + 18, Y - 10); c.lineTo(X + 9, Y - 13); c.lineTo(X, Y - 7); c.lineTo(X - 9, Y - 13); c.lineTo(X - 18, Y - 10); c.closePath(); c.fill(); c.stroke(); c.fillStyle = q[1]; c.fillRect(X - 13, Y - 20, 26, 3.6); if (i === 4) { c.beginPath(); c.arc(X, Y - 12, 3, 0, 7); c.fill(); } }
export function halo(r, c, X, Y, up, q) { // bubble, spinning head, wind behind
  if (q.bubble) { c.globalAlpha = .28; c.fillStyle = '#dff6ff'; c.beginPath(); c.ellipse(X, Y - 28 - up * .4, 34, 40, 0, 0, 7); c.fill(); c.globalAlpha = .9; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; }
  if (q.spin) for (let i = 0; i < 4; i++) { const a = i * 1.571 + (r.calm ? 0 : r.t * 7); c.fillStyle = '#ffd65a'; c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); for (let j = 0; j < 10; j++) { const b = j * .628, l = j % 2 ? 2.4 : 5.6; c.lineTo(X + Math.cos(a) * 18 + Math.sin(b) * l, Y - 66 - up + Math.sin(a) * 6 - Math.cos(b) * l); } c.closePath(); c.fill(); c.stroke(); }
}
export function drawDerby(r, c, o, w) {
  const [X, Y] = r.iso(o.x, o.y); if (o.float !== undefined) return float(c, X, Y, o.float, r.t, r.calm);
  const f = o.moving ? Math.floor(o.walk * 2.4) % 8 : 0, bob = o.moving && !r.calm ? Math.abs(Math.sin(o.walk * 3.6)) * 2.4 : 0, up = 25 + bob, fx = Math.cos(o.face) - Math.sin(o.face), fy = Math.cos(o.face) + Math.sin(o.face);
  if (o.boost > 0 && !r.calm) { c.globalAlpha = .3; r.steed(c, o.x - o.vx * .09, o.y - o.vy * .09, o.shell, f, false); c.globalAlpha = 1; } r.steed(c, o.x, o.y, o.shell, f, false); r.body(c, 'npcderby' + o.id, npcLook({ look: RIDERS[o.id] }), o.x, o.y, 0, fy < -.3, fx < 0, 1, null, up); if (o.id === 'twins') r.body(c, 'npcderbytwin', npcLook({ look: { ...RIDERS.twins, f: 'twin', coat: '#3f7d9a' } }), o.x - .16, o.y - .16, 0, fy < -.3, fx < 0, .8, null, up + 14);
  halo(r, c, X, Y, up, { bubble: o.bubble > 0, spin: o.spin > 0 }); r.text(c, o.name, X, Y - 92, 12, '#ffe2a3'); if (o.said && w.time - o.saidT < 2.2) r.text(c, o.said, X, Y - 110, 13, '#ffffff');
}
export function derbySky(r, c, w) { // gulls on their way down
  if (w.pals) for (const [m, k] of w.pals) { if (!k) continue; const [X, Y] = r.iso(m.x, m.y), t = TRICKS[k][0], z = 1 / Math.max(.6, w.focus?.z || 1); c.font = `700 ${Math.round(12 * z)}px "Alegreya Sans", sans-serif`; const W = c.measureText(t).width + 12 * z, H = 17 * z, y = Y + 20; c.fillStyle = '#10252be0'; c.beginPath(); c.roundRect(X - W / 2, y, W, H, 5); c.fill(); c.fillStyle = '#ffe2a3'; c.textAlign = 'center'; c.fillText(t, X, y + H * .74); }
  for (const b of w.derby.birds || []) { const at = b.id === w.id ? w.me : w.derby.ai.find(a => a.id === b.id) || w.peers.get(b.id); if (!at) continue; const [X, Y] = r.iso(at.x, at.y), k = b.t / .55, x = X - (1 - k) * 90, y = Y - 70 - (1 - Math.min(1, k)) * 130 - Math.max(0, k - 1) * 90, u = r.calm ? 0 : Math.sin(b.t * 26) * 9, p = pen(c); p.poly('#f3f6f6', [[x, y], [x - 22, y - 8 - u], [x - 8, y + 3]], 2); p.poly('#f3f6f6', [[x, y], [x + 22, y - 8 - u], [x + 8, y + 3]], 2); p.oval('#ffffff', x, y, 9, 6, 2); p.poly('#f0a03a', [[x + 8, y - 1], [x + 15, y + 1], [x + 8, y + 3]], 1.4); }
}
