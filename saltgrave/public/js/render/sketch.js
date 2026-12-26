// Something somebody drew, on its feet. Lines keep the pen's wobble, closed shapes are filled in, and legs come with how it gets about.
import { EYE, INKS9, boxOf, shut } from '../core/sketch.js';
const INK = '#10252b', TAU = 6.283;
function trace(c, p) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); if (p.length === 1) c.lineTo(p[0][0] + .1, p[0][1]); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); if (p.length > 1) c.lineTo(p.at(-1)[0], p.at(-1)[1]); }
/** The drawing as it was drawn, in its own measure of ninety by ninety. look: where the eyes look, wide: how fat the lines are. */
export function paintArt(c, l, { look = [0, 0], wide = 1 } = {}) {
  c.save(); c.lineCap = c.lineJoin = 'round'; for (const q of l) { if (q.c === EYE) { const [x, y] = q.p[0]; c.lineWidth = 2 * wide; c.strokeStyle = INK; c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(x, y, 5.4, 0, TAU); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(x + look[0] * 2, y + look[1] * 2, 2.5, 0, TAU); c.fill(); continue; }
    const col = INKS9[q.c]; trace(c, q.p); if (shut(q.p)) { c.closePath(); c.fillStyle = q.c ? col : '#3a4d57'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6 * wide; c.stroke(); } else if (!q.c) { c.strokeStyle = INK; c.lineWidth = 2.9 * wide; c.stroke(); } else { c.strokeStyle = INK; c.lineWidth = 6.2 * wide; c.stroke(); c.strokeStyle = col; c.lineWidth = 3 * wide; c.stroke(); } }
  c.restore();
}
const leg = (c, pts, w = 3.4) => { c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.lineWidth = w; c.stroke(); }, shoe = (c, x, y) => { c.beginPath(); c.ellipse(x + 2, y - 1.6, 4.6, 2.7, 0, 0, TAU); c.fill(); };
/** Standing at 0,0 with everything above. p: how far through a step, a: how far through a blow. */
export function drawBeast(c, art, p = 0, a = 0) {
  const b = boxOf(art.l), k = Math.min(62 / b.w, 58 / b.h, 1.5), h = b.h * k, w = b.w * k, g = art.gait, s = Math.sin(p * TAU), up = g === 3 ? 13 + s * 2.4 : g === 2 ? 8 : g === 1 ? 11 + Math.abs(s) * 5 : 11 + Math.abs(s) * 1.4; c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = INK;
  if (g === 0) for (const q of [-1, 1]) { const x = q * Math.min(13, w * .22), f = x + s * q * 5, y = -Math.max(0, s * q) * 3.4; leg(c, [[x, -up - 4], [f, y - 1]]); shoe(c, f, y); }
  if (g === 1) { const n = 5, pts = [[0, -up - 3]]; for (let i = 0; i < n; i++) pts.push([i % 2 ? -6 : 6, -up + (i + 1) / (n + 1) * up]); pts.push([0, -1]); leg(c, pts, 3); c.beginPath(); c.ellipse(0, -1, 9, 3, 0, 0, TAU); c.fill(); }
  if (g === 2) for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, r = (i >> 1) - 1, x = r * w * .22 + q * 3, f = Math.sin(p * TAU + i * 2.1); leg(c, [[x, -up - 3], [x + q * 9 + r * 3, -up - 5 + f * 1.6], [x + q * 12 + r * 5 + f * 3, -.6 - Math.max(0, f) * 2.4]], 2.8); }
  const lunge = a ? Math.sin(Math.min(1, a) * Math.PI) : 0, squash = g === 1 ? 1 + s * .05 : 1 + Math.abs(s) * .025; c.translate(lunge * 7, -up); c.rotate((g === 0 ? s * .045 : g === 3 ? Math.cos(p * TAU) * .05 : 0) + lunge * .17); c.scale(1 / squash * (1 + lunge * .1), squash * (1 - lunge * .06)); c.scale(k, k); c.translate(-b.x - b.w / 2, -b.y - b.h); paintArt(c, art.l, { look: [.55 + lunge * .4, .15], wide: 1 / Math.sqrt(k) }); c.restore();
}
export const sketchBody = (c, o, p, a) => drawBeast(c, o.art, p, a);
