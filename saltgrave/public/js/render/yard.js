// The gate to the practice yard, and the board where the count is kept.
const INK = '#141a1f';
const P = (c, pts, f, w = 1.6) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = f; c.fill(); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); } };
const L = (c, col, w, ...pts) => { for (const [k, q] of [[INK, w + 2.4], [col, w]]) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = k; c.lineWidth = q; c.stroke(); } };
export function gate(c, X, Y) {
  c.save(); c.translate(X, Y); c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.ellipse(0, 2, 34, 10, 0, 0, 7); c.fillStyle = '#0003'; c.fill();
  L(c, '#7a5a40', 5, [-28, 4], [-28, -66]); L(c, '#7a5a40', 5, [28, 4], [28, -66]); L(c, '#94704e', 5, [-34, -62], [34, -62]);
  P(c, [[-24, -58], [24, -58], [24, -38], [-24, -38]], '#e8dcc0'); L(c, '#5b4030', 1.2, [-16, -66], [-16, -58]); L(c, '#5b4030', 1.2, [16, -66], [16, -58]);
  for (const [r, col] of [[8, '#c2543f'], [5.4, '#fff6dc'], [2.6, '#c2543f']]) { c.beginPath(); c.arc(-12, -48, r, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = .9; c.strokeStyle = INK; c.stroke(); } for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(3 + i * 4, -53); c.lineTo(3 + i * 4, -43); c.strokeStyle = '#33475f'; c.lineWidth = 1.7; c.stroke(); } c.beginPath(); c.moveTo(0, -44.5); c.lineTo(19, -51.5); c.stroke();
  for (const [a, b, q] of [[-28, -10, 1], [10, 28, -1]]) { for (const y of [-8, -22]) L(c, '#b08a5e', 3, [a, y + q * 2], [b, y - q * 2]); L(c, '#b08a5e', 2.4, [a + 2, -6], [b - 2, -24]); }
  P(c, [[-46, 4], [-46, -9], [-32, -9], [-32, 4]], '#e0b85a'); for (const y of [-6, -2, 2]) { c.beginPath(); c.moveTo(-45, y); c.lineTo(-33, y - .6); c.strokeStyle = '#a97f33'; c.lineWidth = 1; c.stroke(); } c.restore();
}
export function board(c, X, Y, marks) {
  c.save(); c.translate(X, Y); c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.ellipse(0, 2, 24, 7, 0, 0, 7); c.fillStyle = '#0003'; c.fill(); L(c, '#7a5a40', 3.6, [-16, 3], [-11, -50]); L(c, '#7a5a40', 3.6, [16, 3], [11, -50]);
  P(c, [[-22, -52], [22, -52], [22, -18], [-22, -18]], '#8a5f3c'); P(c, [[-19, -49], [19, -49], [19, -21], [-19, -21]], '#26343a', 1);
  c.strokeStyle = '#f3efe2'; c.lineWidth = 1.5; for (let i = 0; i < Math.min(20, marks); i++) { const g = i / 5 | 0, k = i % 5, x = -15 + (g % 2) * 17, y = -46 + (g / 2 | 0) * 12; c.beginPath(); if (k < 4) { c.moveTo(x + k * 3, y); c.lineTo(x + k * 3, y + 9); } else { c.moveTo(x - 2, y + 7); c.lineTo(x + 11, y + 2); } c.stroke(); } c.restore();
}
