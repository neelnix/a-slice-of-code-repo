// The way down: a ragged hole, a rope going into it, and a light at the bottom that says what sort of place it is.
const LIGHT = { f: '#73e0d6', h: '#ff6a55', s: '#c9a2ff', r: '#ffd98a', b: '#ff4a3a' };
export function drawHole(c, X, Y, kind, t, still) {
  const glow = LIGHT[kind] || LIGHT.f, s = kind === 'b' ? 1.4 : 1, p = still ? .5 : .5 + Math.sin(t * 2 + X) * .5, edge = r => { c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.2832, k = r * s * (1 + Math.sin(i * 2.7) * .06 + Math.cos(i * 4.1) * .05); c[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * k, Y + Math.sin(a) * k * .5); } c.closePath(); };
  c.save(); c.lineJoin = 'round'; edge(46); c.fillStyle = '#10252b'; c.fill(); edge(41); c.fillStyle = '#3a4a4c'; c.fill(); c.save(); c.translate(0, 5); edge(36); c.fillStyle = '#05090b'; c.fill(); c.clip();
  const g = c.createRadialGradient(X, Y + 12 * s, 1, X, Y + 12 * s, 34 * s); g.addColorStop(0, glow); g.addColorStop(1, glow + '00'); c.globalAlpha = .55 + p * .35; c.fillStyle = g; c.fillRect(X - 60, Y - 40, 120, 90); c.restore();
  // a stake, and the rope over the edge
  const A = X - 40 * s, B = Y - 14 * s; c.strokeStyle = '#10252b'; c.lineWidth = 2; c.fillStyle = '#8a6a44'; c.beginPath(); c.roundRect(A - 4, B - 26, 8, 30, 2); c.fill(); c.stroke();
  for (const [col, w] of [['#10252b', 6], ['#d9c08a', 3]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(A - 3, B - 18); c.lineTo(A + 4, B - 16); c.quadraticCurveTo(X - 16 * s, Y - 26, X - 6, Y - 4); c.lineTo(X - 5, Y + 14 * s); c.stroke(); } c.restore();
}
