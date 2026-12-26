// A slate in a wooden frame, and chalk that breaks up a little as it goes.
export const CHALK = ['#f6f1e2', '#ffd76a', '#ff9a8a', '#8fd6e8', '#a8e08a', '#d8b0f0'];
const GRAIN = [9, .7, 14, .9, 6, .6, 21, 1];
export function chalkLine(c, p, col, w = 2.8) {
  if (!p?.length) return; c.strokeStyle = c.fillStyle = col; c.lineCap = c.lineJoin = 'round'; if (p.length === 1 || p.length === 2 && p[0][0] === p[1][0] && p[0][1] === p[1][1]) { c.beginPath(); c.arc(p[0][0], p[0][1], w * .6, 0, 7); c.fill(); return; } const go = () => { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(p.at(-1)[0], p.at(-1)[1]); c.stroke(); };
  c.save(); c.globalAlpha = .28; c.lineWidth = w * 1.5; go(); c.globalAlpha = .92; c.lineWidth = w; c.setLineDash(GRAIN); go(); c.restore();
}
export function drawSlate(cv, ink, hung = null) {
  const c = cv.getContext('2d'), k = cv.width / 112; if (!c) return; c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = '#10252b'; c.fillRect(0, 0, 112, 112); c.fillStyle = '#8a5a34'; c.fillRect(1, 1, 110, 110); c.fillStyle = '#a8713f'; c.fillRect(1, 1, 110, 2); c.fillStyle = '#6b4326'; c.fillRect(1, 109, 110, 2); c.strokeStyle = '#10252b'; c.lineWidth = .9; for (const [a, b, x, y] of [[1, 1, 6, 6], [111, 1, 106, 6], [1, 111, 6, 106], [111, 111, 106, 106]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); }
  c.fillStyle = '#23423f'; c.fillRect(5.5, 5.5, 101, 101); c.strokeRect(5.5, 5.5, 101, 101); c.fillStyle = 'rgba(255,255,255,.035)'; for (const [x, y, a, b, q] of [[36, 34, 30, 9, -.4], [74, 72, 34, 10, -.3], [40, 88, 26, 7, .2]]) { c.beginPath(); c.ellipse(x, y, a, b, q, 0, 7); c.fill(); }
  c.save(); c.beginPath(); c.rect(6, 6, 100, 100); c.clip(); c.translate(6, 6); for (const s of ink) chalkLine(c, s.p, CHALK[s.c] || CHALK[0]);
  if (hung) { const n = hung.length > 4 ? 3 : 2, z = 100 / n; hung.slice(0, 9).forEach((h, i) => { c.save(); c.translate(i % n * z + z * .13, Math.floor(i / n) * (hung.length > 6 || n === 2 ? z : z * 1.4) + z * .06); c.save(); c.scale(z / 100 * .74, z / 100 * .74); for (const s of h.ink) chalkLine(c, s.p, CHALK[s.c] || CHALK[0], 3.4); c.restore(); c.fillStyle = '#f6f1e2'; c.textAlign = 'center'; c.font = `700 ${n === 2 ? 5.2 : 3.9}px 'Alegreya Sans', sans-serif`; c.fillText(h.word, z * .37, z * .84); c.restore(); }); } c.restore();
}
