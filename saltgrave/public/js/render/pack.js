// What a caller looks like: a pennant on its back all the time, and while the horn is up a brass horn, a ring that runs out,
// and a line on the ground to everybody who is listening.
import { REEL, calling, reeling } from '../core/pack.js';
const INK = '#1a1012', GOLD = '#f2c14e';
export function pennant(c, iso, m, big, t, calm) {
  const [X, Y] = iso(m.x, m.y), s = m.left ? 1 : -1, sw = calm ? 0 : Math.sin(t * 4 + m.id) * 3, top = Y - 70 * big, x = X + s * 11 * big; c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4.4; c.beginPath(); c.moveTo(x, Y - 22 * big); c.lineTo(x, top); c.stroke(); c.strokeStyle = '#a5794a'; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x + s * 12, top + 1 + sw, x + s * 25, top + 6 + sw); c.lineTo(x + s * 15, top + 9.500 + sw * .6); c.lineTo(x + s * 24, top + 15 + sw); c.quadraticCurveTo(x + s * 11, top + 13 + sw, x, top + 14); c.closePath(); c.fillStyle = '#d8503f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fillStyle = GOLD; c.beginPath(); c.arc(x + s * 7, top + 7 + sw * .4, 2.600, 0, 7); c.fill(); c.restore();
}
/** On the ground, under everybody. */
export function listening(c, iso, w, t, calm) {
  for (const m of w.mobs.values()) { if (!calling(m, w.time)) continue; const q = (w.time - m.calling.t) / m.calling.dur, [X, Y] = iso(m.x, m.y); c.save(); c.strokeStyle = GOLD; c.lineCap = 'round'; c.globalAlpha = .75; c.lineWidth = 3; c.setLineDash([3, 9]); c.lineDashOffset = calm ? 0 : -t * 40; for (const o of w.mobs.values()) if (o !== m && o.pk === m.pk && !o.dead && o.awake && Math.hypot(o.x - m.x, o.y - m.y) < 10) { const [x, y] = iso(o.x, o.y); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + (x - X) * Math.min(1, q * 1.7), Y + (y - Y) * Math.min(1, q * 1.7)); c.stroke(); if (q > .55) { c.setLineDash([]); c.beginPath(); c.ellipse(x, y, 15, 7.500, 0, 0, 7); c.stroke(); c.setLineDash([3, 9]); } } c.setLineDash([]); c.lineWidth = 5; c.globalAlpha = .9; c.strokeStyle = INK; c.beginPath(); c.ellipse(X, Y, 30, 15, 0, 0, 7); c.stroke(); c.lineWidth = 3.4; c.strokeStyle = GOLD; c.beginPath(); c.ellipse(X, Y, 30, 15, 0, -1.57, -1.57 + 6.283 * (1 - q)); c.stroke(); c.restore(); }
}
/** Over its head while the call goes up. */
export function hornUp(c, iso, m, big, now, calm) {
  const q = (now - m.calling.t) / m.calling.dur, [X, Y] = iso(m.x, m.y), pop = calm ? 1 : Math.min(1, q * 7) * (1 + Math.sin(now * 16) * .05), s = m.left ? -1 : 1; c.save(); c.translate(X, Y - 94 * big); c.scale(pop * s * 1.15, pop * 1.15); c.rotate(-.3); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 2.400;
  c.fillStyle = GOLD; c.beginPath(); c.moveTo(-17, 5); c.quadraticCurveTo(-6, 9, 3, 2); c.quadraticCurveTo(9, -4, 15, -13); c.lineTo(23, 3); c.quadraticCurveTo(12, 5, 5, 10); c.quadraticCurveTo(-6, 16, -18, 9); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8a5a1e'; c.beginPath(); c.ellipse(19, -5, 3.600, 9, -.46, 0, 7); c.fill(); c.stroke(); if (!calm) { c.strokeStyle = '#fff2c8'; c.lineWidth = 2.200; for (let i = 0; i < 3; i++) { const r = 8 + (now * 26 + i * 8) % 24; c.globalAlpha = Math.max(0, 1 - r / 32); c.beginPath(); c.arc(19, -6, r, -.95, .35); c.stroke(); } } c.restore();
}
/** Left standing there: stars going round. */
export function dizzy(c, iso, m, big, now, calm) {
  if (!reeling(m, now)) return; const [X, Y] = iso(m.x, m.y), a = Math.min(1, (m.reel - now) * 3, (REEL - (m.reel - now)) * 8 + .2); c.save(); c.globalAlpha = Math.max(0, a); for (let i = 0; i < 3; i++) { const g = i * 2.094 + (calm ? 0 : now * 3.2), x = X + Math.cos(g) * 17, y = Y - 60 * big + Math.sin(g) * 6; c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 2.300 : 5.600, b = j * .628 - 1.57; c[j ? 'lineTo' : 'moveTo'](x + Math.cos(b) * r, y + Math.sin(b) * r); } c.closePath(); c.fillStyle = '#ffe27a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.600; c.stroke(); } c.restore();
}
