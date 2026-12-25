// Lantern Week at the harbour: strings of paper lanterns over the pier, and fireworks out over the water.
import { rocket } from './spark.js';
const iso = (x, y) => [(x - y) * 32, (x + y) * 16], COLS = ['#ff8a5c', '#ffd77a', '#73e0c4', '#f5a8d8', '#9fc0ff', '#fff1c9'], INK = '#0b1b22';
export const STRINGS = [{ x: 8, y: 9, x2: 15, y2: 8.4 }, { x: 15, y: 8.4, x2: 22, y2: 9 }, { x: 8, y: 9, x2: 8, y2: 16 }, { x: 22, y: 9, x2: 22, y2: 16 }, { x: 8, y: 16, x2: 9, y2: 21 }, { x: 22, y: 16, x2: 21, y2: 21 }, { x: 9, y: 21, x2: 15, y2: 21.4 }, { x: 15, y: 21.4, x2: 21, y2: 21 }];
const UP = 132;
export function festoon(r, c, o) {
  const [ax, ay] = iso(o.x, o.y), [bx, by] = iso(o.x2, o.y2), t = r.calm ? 0 : r.t; for (const [x, y] of [[ax, ay], [bx, by]]) { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - UP); c.stroke(); c.strokeStyle = '#7a5a3c'; c.lineWidth = 4; c.stroke(); }
  const at = k => [ax + (bx - ax) * k, ay + (by - ay) * k - UP + S(k) * 9 + Math.sin(t * 1.3 + ax * .01 + k * 5) * 1.6]; c.strokeStyle = '#1c2c33'; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i <= 10; i++) { const [x, y] = at(i / 10); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  for (let i = 1; i < 6; i++) { const [x, y] = at(i / 6), col = COLS[(i + (o.x * 3 + o.y2 * 5 | 0)) % 6]; c.fillStyle = INK; c.beginPath(); c.ellipse(x, y + 11, 8.6, 10, 0, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x, y + 11, 6.8, 8.2, 0, 0, 7); c.fill(); c.fillStyle = '#fff8dc'; c.globalAlpha = .55; c.beginPath(); c.ellipse(x, y + 12, 3, 4.6, 0, 0, 7); c.fill(); c.globalAlpha = 1; c.fillStyle = INK; c.fillRect(x - 3.5, y + 1, 7, 2.4); }
}
const S = k => Math.sin(k * Math.PI);
export function glowStrings(g) { for (const o of STRINGS) for (let i = 1; i < 6; i += 2) { const k = i / 6; g(o.x + (o.x2 - o.x) * k, o.y + (o.y2 - o.y) * k, 44, COLS[i % 6], .34, UP - S(k) * 9 - 12); } }
// Drawn in added light, in the sky at the far end of the harbour. None for people who asked for a calmer picture.
const wild = () => { const n = Math.random() < .3 ? 2 : 1, p = v => (Math.random() * v | 0).toString(16); return p(3) + Array.from({ length: n }, () => '01230146721'[Math.random() * 11 | 0] + p(11) + (Math.random() * 3 | 0)).join(''); };
export function fireworks(r, c, w, dt, asked) {
  if (r.calm || r.lite && !asked) return; const F = r.fw ||= { t: 1, list: [] }; F.t -= dt; const [mx, my] = iso(w.me.x, w.me.y), mine = w.ch.sparks?.d;
  if (F.t <= 0) { F.t = (1.1 + Math.random() * 2.6) * (w.snow?.party > w.time ? .16 : 1); if (F.list.length < 18) F.list.push({ x: mx + (Math.random() - .5) * 520, y: my - 230 - Math.random() * 150, t: 0, code: mine && Math.random() < .4 ? mine[Math.random() * 3 | 0] : wild(), size: .8 + Math.random() * .35 }); }
  for (const f of F.list) { f.t += dt; f.on = rocket(c, f.code, f.t, f.x, f.y, f.size, 220, r.lite); } F.list = F.list.filter(f => f.on); c.globalAlpha = 1;
}
