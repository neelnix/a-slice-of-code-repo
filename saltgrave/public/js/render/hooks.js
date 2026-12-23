// Hooks in the floor, the lines to them, nets in the air.
const INK = '#141a1f';
const shape = (c, k = 1) => { c.beginPath(); c.moveTo(0, -11 * k); c.lineTo(0, 0); c.quadraticCurveTo(0, 6 * k, -5 * k, 5 * k); c.quadraticCurveTo(-9 * k, 4 * k, -8 * k, -2 * k); };
const both = (c, k, col) => { shape(c, k); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 5 * k; c.stroke(); c.strokeStyle = col; c.lineWidth = 2.4 * k; c.stroke(); };
const rope = (c, X, Y, U, V, sag, a, col = '#e9dfc4', w = 1.3) => { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo((X + U) / 2, (Y + V) / 2 + sag, U, V); c.stroke(); c.globalAlpha = 1; };
export function floorHooks(r, c, w, iso, EL) {
  for (const q of w.hooks) { const [X, Y] = iso(q.x, q.y), [U, V] = iso(q.src.x, q.src.y), far = Math.hypot(X - U, Y - V); if (far > 900) continue; const late = q.back ? 1 : Math.min(1, q.t * 8, (q.dur - q.t) * 1.2);
    rope(c, U, V - 22, X, Y - (q.back ? 14 : 6), q.back ? 0 : Math.min(26, far * .1), (q.own ? q.back ? .85 : .3 : .16) * late, q.back ? '#fff6dc' : '#cfc3a2', q.back ? 1.8 : 1.1);
    c.save(); c.globalAlpha = (q.own ? 1 : .6) * Math.max(0, late); c.fillStyle = '#0007'; c.beginPath(); c.ellipse(X, Y + 1, 8, 3.6, 0, 0, 7); c.fill(); if (q.back) { c.translate(X, Y - 14); c.rotate(Math.atan2(Y - V, X - U) + 1.57); both(c, 1.05, EL[q.el] || '#dfe7e8'); } else { c.translate(X + 3, Y - 4); c.rotate(.25 + (r.calm ? 0 : Math.max(0, .3 - q.t) * 2)); both(c, .92, '#dfe7e8'); } c.restore(); }
}
export function flyingHook(c, a, col) { c.rotate(a + 1.57); both(c, 1, col); }
export function strungLines(r, c, f, iso, EL) {
  const k = Math.min(1, f.t * 6, (f.dur - f.t) * 4), hum = r.calm ? 0 : 1; for (const [p, q] of f.lines) { if (p.back || q.back || p.t >= p.dur || q.t >= q.dur) continue; const [X, Y] = iso(p.x, p.y), [U, V] = iso(q.x, q.y), s = Math.sin(r.t * 38 + p.x * 3) * 3 * hum; rope(c, X, Y - 8, U, V - 8, s, .75 * k, INK, 5); rope(c, X, Y - 8, U, V - 8, s, k, EL[f.el] || '#fff', 2.6); rope(c, X, Y - 8, U, V - 8, s, .8 * k, '#ffffff', 1); c.globalAlpha = .16 * k; c.strokeStyle = EL[f.el] || '#fff'; c.lineWidth = 13; c.beginPath(); c.moveTo(X, Y); c.lineTo(U, V); c.stroke(); c.globalAlpha = 1; }
}
export function netFlight(r, c, m, iso) {
  const k = Math.min(1, m.t / m.dur), [X, Y0] = iso(m.sx + (m.x - m.sx) * k, m.sy + (m.y - m.sy) * k), Y = Y0 - 20 - Math.sin(k * Math.PI) * 46, R = m.r * 45 * (.25 + .75 * k), q = R / 2; c.save(); c.globalAlpha = .9; c.strokeStyle = '#efe6cc'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(X, Y, R, q, 0, 0, 7); c.stroke();
  for (let i = 1; i < 4; i++) { c.beginPath(); c.ellipse(X, Y, R * i / 4, q * i / 4, 0, 0, 7); c.stroke(); } for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; c.beginPath(); c.moveTo(X, Y - 7); c.lineTo(X + Math.cos(a) * R, Y + Math.sin(a) * q); c.stroke(); c.fillStyle = '#8b9aa0'; c.beginPath(); c.arc(X + Math.cos(a) * R, Y + Math.sin(a) * q, 2.6, 0, 7); c.fill(); } c.restore();
}
