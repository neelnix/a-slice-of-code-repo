// The Honesty Stall: a plank on two barrels under a striped cloth, a few things on it, and a tin.
const INK = '#0a1a20', THINGS = ['#c9d4d8', '#e6b84a', '#8a5a9a', '#6fae8a'];
export function drawStall(c, X, Y, lots = 0, t = 0) {
  const box = (x, y, w, h, col, r = 2) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.stroke(); }; c.save(); c.translate(X, Y); c.lineJoin = 'round'; c.fillStyle = '#0006'; c.beginPath(); c.ellipse(0, 1, 42, 13, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2;
  for (const x of [-35, 31]) box(x, -74, 4, 74, '#6b4630'); for (const x of [-26, 10]) { c.fillStyle = '#7a4d30'; c.beginPath(); c.moveTo(x, -22); c.quadraticCurveTo(x - 4, -10, x, 1); c.lineTo(x + 16, 1); c.quadraticCurveTo(x + 20, -10, x + 16, -22); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c9d4d8'; for (const y of [-17, -6]) c.fillRect(x - 1, y, 18, 2.4); }
  box(-38, -29, 76, 8, '#b07c50'); c.fillStyle = '#8f6040'; c.fillRect(-37, -24, 74, 2);
  const n = Math.min(4, 2 + lots); for (let i = 0; i < n; i++) { const x = -29 + i * 13; c.fillStyle = THINGS[i]; c.beginPath(); if (i === 0) { c.moveTo(x - 4, -30); c.lineTo(x + 7, -45); c.lineTo(x + 10, -42); c.lineTo(x, -30); } else if (i === 1) c.arc(x + 1, -35, 5.4, 0, 7); else if (i === 2) c.roundRect(x - 5, -40, 11, 10, 3); else { c.moveTo(x - 5, -30); c.lineTo(x - 3, -41); c.lineTo(x + 3, -41); c.lineTo(x + 5, -30); } c.closePath(); c.fill(); c.stroke(); }
  box(23, -40, 11, 11, '#a63c49'); c.fillStyle = INK; c.fillRect(26, -37.6, 5, 1.8); // the tin
  const s = Math.sin(t * 1.3) * 1.2; for (let i = 0; i < 6; i++) { const x = -42 + i * 14; c.fillStyle = i % 2 ? '#f3ead2' : '#3f7d9a'; c.beginPath(); c.moveTo(x + 3, -84); c.lineTo(x + 14 + (i > 4 ? 0 : 1), -84); c.lineTo(x + 14, -66 + s); c.quadraticCurveTo(x + 7, -59 + s, x, -66 + s); c.closePath(); c.fill(); c.stroke(); } c.restore();
}
