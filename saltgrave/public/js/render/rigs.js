// The stand-in, a scarecrow in a jersey that does as you showed it, and the tripwire: a loop of line, a peg and a small bell.
import { ARMED } from '../core/rigs.js';
const INK = '#0b1318', iso = (x, y) => [(x - y) * 32, (x + y) * 16];
export function rigParts(w) { return w.rigs.filter(q => !q.trip && q.t < q.dur).map(o => ({ s: o.x + o.y, k: 48, o })); }
export function drawRig(r, c, o, w, EL) {
  const [X, Y] = iso(o.x, o.y), col = EL[o.el], did = r.calm ? 0 : Math.max(0, 1 - (w.time - o.did) / .3), left = Math.cos(o.face) - Math.sin(o.face) < 0 ? -1 : 1, up = Math.min(1, o.t * 5), end = o.dur - o.t < 1.2 && !r.calm && Math.floor(o.t * 8) % 2; c.save(); c.translate(X, Y); c.globalAlpha = (o.own ? 1 : .75) * (end ? .55 : 1);
  c.fillStyle = 'rgba(8,16,20,.35)'; c.beginPath(); c.ellipse(0, 0, 15, 7.5, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 20, 10, 0, 0, 7); c.stroke(); c.strokeStyle = col; c.lineWidth = 2.6; c.beginPath(); c.ellipse(0, 0, 20, 10, 0, -1.57, -1.57 + 6.283 * Math.max(0, 1 - o.t / o.dur)); c.stroke();
  c.scale(left * 1.28, up * 1.28); c.rotate(did * .26 + (r.calm ? 0 : Math.sin(w.time * 2.4 + o.x) * .03)); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 2;
  const line = (x, y, u, v, wd, f) => { c.lineWidth = wd + 3; c.strokeStyle = INK; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); c.lineWidth = wd; c.strokeStyle = f; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); c.lineWidth = 2; c.strokeStyle = INK; };
  line(0, 0, 0, -40, 3, '#8a6240'); line(-15, -28 + did * 3, 16 + did * 5, -30 - did * 7, 7, '#e9e2cf'); // the pole, and both sleeves on one stick
  for (const [x, y] of [[-17, -28 + did * 3], [19 + did * 5, -30 - did * 7]]) { c.strokeStyle = '#d9b45a'; c.lineWidth = 1.8; for (const q of [-3, 0, 3]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sign(x) * 5, y + q); c.stroke(); } }
  c.strokeStyle = INK; c.lineWidth = 2; c.fillStyle = '#f3ecd8'; c.beginPath(); c.moveTo(-9, -34); c.lineTo(9, -34); c.lineTo(11, -13); c.lineTo(5, -10); c.lineTo(1, -13); c.lineTo(-4, -9); c.lineTo(-10, -13); c.closePath(); c.fill(); c.save(); c.clip(); c.fillStyle = '#2f5a78'; for (const y of [-31, -25, -19, -13]) c.fillRect(-14, y, 28, 2.8); c.restore(); c.stroke();
  c.fillStyle = col; c.beginPath(); c.moveTo(-8, -36); c.quadraticCurveTo(0, -30, 8, -36); c.lineTo(7, -31); c.quadraticCurveTo(0, -26, -7, -31); c.closePath(); c.fill(); c.stroke(); // a scarf in the colour of what it does
  c.fillStyle = '#d8bd8c'; c.beginPath(); c.ellipse(0, -43, 8.5, 9, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(1, -44, 1.7, 0, 7); c.arc(6, -44, 1.7, 0, 7); c.fill(); c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -39); c.lineTo(7, -39); for (const q of [1.5, 3.5, 5.5]) { c.moveTo(q, -40.3); c.lineTo(q, -37.7); } c.stroke();
  c.lineWidth = 2; c.fillStyle = '#e8b93c'; c.beginPath(); c.moveTo(-14, -45); c.quadraticCurveTo(-8, -48, -8, -51); c.quadraticCurveTo(0, -60, 8, -51); c.quadraticCurveTo(9, -48, 13, -48); c.quadraticCurveTo(0, -44, -14, -45); c.closePath(); c.fill(); c.stroke(); c.restore();
}
export function tripGround(r, c, w, EL) {
  for (const o of w.rigs) if (o.trip && o.t < o.dur) {
    const [X, Y] = iso(o.x, o.y), k = Math.min(1, o.t / ARMED), col = EL[o.el], beat = r.calm ? .5 : .5 + .5 * Math.sin(w.time * 5 + o.x * 3); c.globalAlpha = o.own ? 1 : .6; c.lineCap = 'round';
    c.fillStyle = col; c.globalAlpha *= .1 + .14 * k * beat; r.oval(c, o.x, o.y, .62); c.fill(); c.globalAlpha = o.own ? 1 : .6; c.setLineDash([]); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(X, Y, 20 * k, 10 * k, 0, .5, 6.6); c.stroke(); c.strokeStyle = '#e6d2a2'; c.lineWidth = 2.4; c.stroke();
    c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(X + 17 * k, Y + 5 * k); c.lineTo(X + 21 * k, Y - 8); c.stroke(); c.strokeStyle = '#8a6240'; c.lineWidth = 3; c.stroke(); // the peg
    c.fillStyle = k < 1 ? '#8b9aa0' : col; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(X + 21 * k, Y - 11, 4, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1;
  }
}
