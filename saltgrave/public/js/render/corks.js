// A cork, and what gets spilled when it comes out.
const INK = '#0a1a20';
export function drawCork(c, X, Y, k, col) {
  c.save(); c.translate(X, Y); c.scale(k, k); c.rotate(-.25); c.lineWidth = 1.6; c.lineJoin = 'round'; c.strokeStyle = INK;
  c.fillStyle = '#c99a62'; c.beginPath(); c.moveTo(-6, -3); c.lineTo(6, -3); c.lineTo(4.4, 8); c.lineTo(-4.4, 8); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#a87a48'; for (const [x, y] of [[-2, 1], [2, 4], [-1, 6]]) c.fillRect(x, y, 1.6, 1.6);
  c.fillStyle = col; c.beginPath(); c.roundRect(-8, -8, 16, 6, 2.4); c.fill(); c.stroke(); c.fillStyle = '#ffffff88'; c.fillRect(-5.5, -6.6, 5, 1.5); c.restore();
}
export function spillGround(r, c, f, iso) {
  const [X, Y] = iso(f.x, f.y), k = Math.max(0, Math.min(1, f.t * 5, (f.dur - f.t) * 2)), R = f.r * 45.25 * Math.min(1, .5 + f.t * 3); c.save(); c.lineWidth = 2.4;
  c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, q = R * (1 + .07 * Math.sin(a * 3 + f.x) + .05 * Math.sin(a * 5 + f.y)); c.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q / 2); } c.closePath(); c.globalAlpha = .42 * k; c.fillStyle = '#3fae9f'; c.fill(); c.globalAlpha = .9 * k; c.strokeStyle = '#a9f0e2'; c.stroke();
  for (let i = 0; i < 5; i++) { const q = r.calm ? .4 : (r.t * .55 + i * .2) % 1, x = X + Math.cos(i * 2.4) * R * .55, y = Y + Math.sin(i * 2.4) * R * .27 - q * 26; c.globalAlpha = (1 - q) * k; c.fillStyle = '#d6fff6'; c.fillRect(x - 1.3, y - 4, 2.6, 8); c.fillRect(x - 4, y - 1.3, 8, 2.6); } c.restore();
}
