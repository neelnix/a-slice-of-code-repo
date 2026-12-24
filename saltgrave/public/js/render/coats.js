// The coat rack at the harbour: a post with arms, and whoever is hanging on it. The coat that is out leaves an empty hook.
const INK = '#0a1a20', DEF = ['#6d5a8a', '#3f6a8a', '#9a5a2b'];
function coat(c, x, y, col, t, i) {
  const s = Math.sin(t * 1.1 + i * 2) * 1.6; c.save(); c.translate(x, y); c.lineWidth = 1.8; c.lineJoin = 'round'; c.strokeStyle = INK;
  c.fillStyle = col; c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-11, 3, -11, 11); c.lineTo(-10 + s * .4, 26); c.lineTo(-7, 26); c.lineTo(-8 + s, 39); c.quadraticCurveTo(s, 42, 8 + s, 39); c.lineTo(7, 26); c.lineTo(10 + s * .4, 26); c.lineTo(11, 11); c.quadraticCurveTo(11, 3, 3, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#1b3037'; c.beginPath(); c.moveTo(-4, .5); c.lineTo(0, 11); c.lineTo(4, .5); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#f0d9a6'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 12); c.lineTo(s * .7, 38); c.stroke(); c.fillStyle = '#f0d9a6'; for (const q of [17, 23, 29]) { c.beginPath(); c.arc(2.6 + s * q / 50, q, 1.1, 0, 7); c.fill(); } c.restore();
}
export function drawCoats(c, X, Y, cols, t) {
  const l = (cols || DEF).slice(0, 3); c.save(); c.translate(X, Y); c.fillStyle = '#0006'; c.beginPath(); c.ellipse(0, 1, 27, 9, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.lineJoin = 'round';
  c.fillStyle = '#4a3323'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-3, -8); c.lineTo(3, -8); c.lineTo(s * 17 + 3, 3); c.lineTo(s * 17 - 3, 4); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = '#7a563a'; c.beginPath(); c.roundRect(-3.4, -78, 6.8, 76, 2); c.fill(); c.stroke();
  c.fillStyle = '#8f6a48'; c.beginPath(); c.roundRect(-28, -68, 56, 5.5, 2.5); c.fill(); c.stroke(); c.fillStyle = '#e6b84a'; c.beginPath(); c.arc(0, -81, 4.6, 0, 7); c.fill(); c.stroke();
  [[-20, 0], [20, 2], [0, 1]].forEach(([x, i]) => { const y = i === 1 ? -58 : -63; c.lineWidth = 2; c.strokeStyle = '#c9d4d8'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 4); c.stroke(); if (l[i]) coat(c, x, y + 3, l[i], t, i); }); c.restore();
}
