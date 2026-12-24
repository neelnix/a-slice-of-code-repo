// Bottles, the small ships inside them, and what it looks like from in there.
import { KINDS } from '../core/bottles.js';
export const TINT = { bath: '#7fd0dc', thimble: '#e8b04a', ice: '#cfeaf6', moment: '#a99be0', kettle: '#ef8a5a', payday: '#e7e2cf', powder: '#d8604f', lullaby: '#7f9be0' };
// A bottle on its side. full: a ship in it. s: 1 is about 40 across.
export function drawBottle(c, x, y, s, kind, full, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = c.lineCap = 'round'; const body = () => { c.beginPath(); c.moveTo(-18, -5); c.quadraticCurveTo(-18, -9, -13, -9); c.lineTo(5, -9); c.quadraticCurveTo(10, -9, 12, -4); c.lineTo(19, -3); c.lineTo(19, 3); c.lineTo(12, 4); c.quadraticCurveTo(10, 9, 5, 9); c.lineTo(-13, 9); c.quadraticCurveTo(-18, 9, -18, 5); c.closePath(); };
  body(); c.fillStyle = full ? '#dff3f2' : '#5e7a80'; c.globalAlpha = full ? .5 : .35; c.fill(); c.globalAlpha = 1; c.save(); body(); c.clip();
  if (full) { const b = Math.sin(t * 1.6) * .8; c.fillStyle = TINT[kind]; c.beginPath(); c.moveTo(-20, 3 + b); c.quadraticCurveTo(-10, 1 - b, -3, 3); c.quadraticCurveTo(6, 5 + b, 14, 2.4); c.lineTo(14, 12); c.lineTo(-20, 12); c.fill(); c.fillStyle = '#6b3f28'; c.beginPath(); c.moveTo(-11, 1 + b); c.lineTo(3, 1 + b); c.lineTo(0, 5 + b); c.lineTo(-8, 5 + b); c.closePath(); c.fill(); c.strokeStyle = '#3a2418'; c.lineWidth = 1; c.beginPath(); c.moveTo(-4, 1 + b); c.lineTo(-4, -7.4 + b); c.stroke(); c.fillStyle = '#fbf6e6'; c.beginPath(); c.moveTo(-3.4, -7 + b); c.quadraticCurveTo(3, -4 + b, 1.6, 0 + b); c.lineTo(-3.4, 0 + b); c.fill(); c.beginPath(); c.moveTo(-4.8, -6 + b); c.lineTo(-9.6, 0 + b); c.lineTo(-4.8, 0 + b); c.fill(); }
  c.restore(); body(); c.strokeStyle = '#10252b'; c.lineWidth = 1.6; c.stroke(); c.strokeStyle = '#ffffffb0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-14, -6); c.lineTo(1, -6); c.stroke(); c.fillStyle = '#b98553'; c.strokeStyle = '#10252b'; c.lineWidth = 1.2; c.beginPath(); c.rect(18, -3.4, 5, 6.8); c.fill(); c.stroke(); c.restore();
}
// The rack in the lamp room: two boards, four cradles each.
export function drawRack(c, X, Y, done, t) {
  c.fillStyle = '#0006'; c.beginPath(); c.ellipse(X, Y, 78, 15, 0, 0, 7); c.fill(); c.strokeStyle = '#1b1410'; c.lineWidth = 1.6; for (const x of [-72, 66]) { c.fillStyle = '#4a3323'; c.fillRect(X + x, Y - 66, 7, 66); c.strokeRect(X + x, Y - 66, 7, 66); }
  for (const [r, y] of [[0, -38], [1, -6]]) { c.fillStyle = '#7a563a'; c.fillRect(X - 76, Y + y, 152, 7); c.strokeRect(X - 76, Y + y, 152, 7); for (let i = 0; i < 4; i++) { const k = r * 4 + i; drawBottle(c, X - 55 + i * 36.5, Y + y - 9.5, .82, KINDS[k], done[k] > 0, t + k); } }
}
// Seen from inside: the curve of the glass at the edges of the screen, and a long shine down one side.
export function insideGlass(c, W, H, kind, held = 1) {
  c.save(); const s = Math.min(W, H), g = c.createRadialGradient(W / 2, H / 2, s * .42, W / 2, H / 2, Math.hypot(W, H) * .56); g.addColorStop(0, 'transparent'); g.addColorStop(.8, TINT[kind] + '1c'); g.addColorStop(1, TINT[kind] + '66'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (held < .9) { c.fillStyle = `rgba(70,60,130,${((1 - held) * .26).toFixed(3)})`; c.fillRect(0, 0, W, H); }
  c.lineCap = 'round'; c.strokeStyle = '#ffffff'; for (const [x, w, a] of [[.045, 9, .16], [.085, 3, .13]]) { c.globalAlpha = a; c.lineWidth = w; c.beginPath(); c.moveTo(W * (x + .05), H * .2); c.quadraticCurveTo(W * x - 6, H * .42, W * (x + .035), H * .68); c.stroke(); } c.restore();
}
// A piece of sea glass: a worn pebble with the light in it. s: 1 is about 24 across.
const PEBBLE = [[-11, 1], [-8, -7], [1, -9], [10, -5], [11, 4], [3, 9], [-7, 8]];
const pebble = c => { c.beginPath(); const at = i => PEBBLE[(i + 7) % 7], mid = i => [(at(i)[0] + at(i + 1)[0]) / 2, (at(i)[1] + at(i + 1)[1]) / 2]; c.moveTo(...mid(6)); for (let i = 0; i < 7; i++) c.quadraticCurveTo(...at(i), ...mid(i)); c.closePath(); };
export function drawPebble(c, x, y, s, col, polish = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); pebble(c); c.fillStyle = '#0f2b31'; c.fill(); c.globalAlpha *= .86; c.fillStyle = col; c.fill(); c.globalAlpha /= .86; c.strokeStyle = '#0a1a20'; c.lineWidth = 1.8; c.stroke();
  c.fillStyle = '#ffffff'; c.globalAlpha *= .3 + polish * .1; c.beginPath(); c.ellipse(-3, -4, 5, 2.4, -.35, 0, 7); c.fill(); c.globalAlpha *= .7; c.beginPath(); c.ellipse(5, 4, 3, 1.4, -.5, 0, 7); c.fill(); c.restore();
}
