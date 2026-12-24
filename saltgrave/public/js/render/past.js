// Somebody only you can see, and the door they are behind.
import { sprite, playerLook } from './sprites.js';
import { PASTS } from '../core/pasts.js';
import { BENCH } from '../core/bench.js';
const INK = '#141a1f';
export function pastParts(w) { const p = w.past, l = []; if (w.bench?.pair.length) l.push({ s: BENCH.x + BENCH.y - .5, o: { what: 'bench', ...BENCH } }, { s: BENCH.x + BENCH.y + .3, o: { what: 'arms', ...BENCH } }); if (p?.g && p.g.a > 0) l.push({ s: p.g.x + p.g.y, o: { what: 'ghost', x: p.g.x, y: p.g.y } }); if (p?.door) l.push({ s: p.door.x + p.door.y, o: { what: 'door', ...p.door } }); if (p?.out) l.push({ s: p.out.x + p.out.y, o: { what: 'door', ...p.out } }); for (const q of p?.after || []) l.push({ s: q.x + q.y, o: { what: 'door', x: q.x, y: q.y } }); return l; }
export function drawPast(c, iso, o, w, t, calm) {
  const [X, Y] = iso(o.x, o.y), T = calm ? .4 : t; if (o.what === 'bench' || o.what === 'arms') return bench(c, X, Y, o.what === 'arms'); if (o.what === 'door') return door(c, X, Y, T, w.zone.def.past ? '#73e0d6' : '#ffd98a');
  const g = w.past.g, d = PASTS[w.ch.cls].ghost.look, s = sprite('past' + w.ch.cls, playerLook(d.cls, d, d.code), g.moving ? Math.floor(g.walk * 3) % 8 : 0, false, null, 1), up = calm ? 3 : 3 + Math.sin(t * 2) * 2;
  c.save(); c.globalAlpha = .3 * g.a; c.fillStyle = '#bfeaf0'; c.beginPath(); c.ellipse(X, Y, 20, 10, 0, 0, 7); c.fill(); c.globalAlpha = (.62 + Math.sin(T * 3) * .08) * g.a; c.translate(X, Y - up); if (g.left) c.scale(-1, 1); c.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .22 * g.a; c.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h); c.restore();
  if (!calm) for (let i = 0; i < 5; i++) { const k = (t * .5 + i / 5) % 1; c.globalAlpha = (1 - k) * .7 * g.a; c.fillStyle = '#dff6f8'; c.beginPath(); c.arc(X + Math.sin(i * 2.4 + t) * 13, Y - 6 - k * 58, 1.7, 0, 7); c.fill(); } c.globalAlpha = 1;
}
// A door frame with nothing round it, and light on the far side.
function door(c, X, Y, t, col) {
  c.save(); c.translate(X, Y); c.lineJoin = 'round'; const g = c.createLinearGradient(0, -66, 0, 4); g.addColorStop(0, col); g.addColorStop(1, '#fffbe8'); c.fillStyle = 'rgba(8,14,20,.3)'; c.beginPath(); c.ellipse(0, 1, 28, 11, 0, 0, 7); c.fill();
  c.globalAlpha = .26 + Math.sin(t * 2) * .05; c.fillStyle = col; c.beginPath(); c.moveTo(-15, 0); c.lineTo(15, 0); c.lineTo(34, 25); c.lineTo(-22, 25); c.fill(); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(-15, -62, 30, 62);
  c.fillStyle = '#7a5a40'; c.strokeStyle = INK; c.lineWidth = 1.8; for (const [x, y, w, h] of [[-21, -66, 7, 68], [14, -66, 7, 68], [-24, -73, 48, 9]]) { c.beginPath(); c.rect(x, y, w, h); c.fill(); c.stroke(); }
  c.fillStyle = '#94704e'; c.beginPath(); c.moveTo(-14, -63); c.lineTo(-30, -55); c.lineTo(-30, 9); c.lineTo(-14, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e6b84a'; c.beginPath(); c.arc(-26, -22, 2, 0, 7); c.fill(); c.stroke(); c.restore();
}
// Long enough for two people who are not sure about each other. The arms are drawn after whoever is sitting there.
function bench(c, X, Y, arms) {
  const box = (x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.rect(x, y, w, h); c.fill(); c.stroke(); }; c.save(); c.translate(X, Y); c.lineWidth = 1.8; c.lineJoin = 'round'; c.strokeStyle = INK;
  if (arms) { for (const x of [-66, 60]) { box(x, -26, 6, 30, '#6d4d38'); box(x - 3, -30, 12, 6, '#a57d57'); } c.restore(); return; }
  c.fillStyle = 'rgba(8,14,20,.3)'; c.beginPath(); c.ellipse(0, 3, 74, 13, 0, 0, 7); c.fill(); for (const x of [-60, -3, 54]) box(x, -46, 6, 46, '#5b4030'); for (const y of [-46, -36, -26]) box(-66, y, 132, 7, y === -46 ? '#a57d57' : '#94704e'); box(-68, -14, 136, 8, '#a57d57'); c.restore();
}
