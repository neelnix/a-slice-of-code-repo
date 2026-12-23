// Something under the floor with its eyes out. Easy to miss, fair to spot: the eyes blink and the heap is freshly turned.
export function mound(c, X, Y, m, t, look) {
  const s = Math.min(1.3, Math.max(.8, m.r / .4)), col = look?.floor?.[2] || '#d8d1c0', line = look?.void || look?.line || '#7d7468', open = Math.sin(t * .9 + m.id * 1.7) > -.86;
  c.save(); c.lineJoin = c.lineCap = 'round'; c.fillStyle = '#0003'; c.beginPath(); c.ellipse(X, Y + 2, 21 * s, 9 * s, 0, 0, 7); c.fill();
  c.fillStyle = col; c.strokeStyle = line; c.lineWidth = 2.6; c.beginPath(); c.moveTo(X - 19 * s, Y + 3); c.quadraticCurveTo(X - 12 * s, Y - 12 * s, X - 1, Y - 13 * s); c.quadraticCurveTo(X + 13 * s, Y - 12 * s, X + 19 * s, Y + 3); c.quadraticCurveTo(X, Y + 10 * s, X - 19 * s, Y + 3); c.fill(); c.stroke();
  c.lineWidth = 1.5; for (const [x, y, w] of [[-9, 1, 5], [6, 3, 6], [-15, 4, 3]]) { c.beginPath(); c.moveTo(X + x * s, Y + y * s); c.lineTo(X + (x + w) * s, Y + (y - 1.5) * s); c.stroke(); }
  if (open) for (const e of [-5, 5]) { c.fillStyle = '#0b1318'; c.beginPath(); c.arc(X + e * s, Y - 5 * s, 3.6 * s, 0, 7); c.fill(); c.fillStyle = m.rar ? '#ffd65a' : '#ff8a70'; c.beginPath(); c.arc(X + e * s, Y - 5 * s, 1.9 * s, 0, 7); c.fill(); }
  c.restore();
}
