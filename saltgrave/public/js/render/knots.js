// A knot drawn as rope: a line that goes round as often as its three numbers say, nearer parts over further ones.
import { KNOTS } from '../core/knots.js';
const N = 150;
export function drawKnot(cv, id, on = true) {
  const c = cv.getContext('2d'), k = KNOTS[id]; if (!k) return; const { width: W, height: H } = cv, [p, q, r] = k.w, R = Math.min(W, H), pts = [], wide = R * .085; c.clearRect(0, 0, W, H); c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i <= N; i++) { const a = i / N * 6.28319; pts.push([W / 2 + Math.cos(p * a + .7) * W * .4, H / 2 + Math.cos(q * a + .2) * H * .4, Math.cos(r * a)]); }
  const parts = pts.slice(1).map((b, i) => [pts[i], b, i]).sort((a, b) => a[0][2] + a[1][2] - b[0][2] - b[1][2]), line = (a, b, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
  for (const [a, b, i] of parts) { const z = (a[2] + b[2]) / 4 + .5; c.lineCap = 'butt'; line(a, b, wide * 1.75, on ? '#1a1410' : '#0c2026'); c.lineCap = 'round'; line(a, b, wide, on ? `hsl(${38 + z * 6} ${44 + z * 14}% ${42 + z * 26}%)` : `hsl(195 18% ${20 + z * 10}%)`); if (on && i % 3 === 0) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, h = wide * .42; line([x - ux * h * .6 - uy * h, y - uy * h * .6 + ux * h], [x + ux * h * .6 + uy * h, y + uy * h * .6 - ux * h], Math.max(1, wide * .16), '#6b4a22'); } }
}
