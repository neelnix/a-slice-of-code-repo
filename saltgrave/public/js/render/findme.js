// Never losing yourself in a crowd: whatever stands in front of you goes thin, and in the thick of it a small mark hangs over your head.
export const THIN = .46;
// Is this one drawn over you? In screen terms: in front, close enough to the side, and tall enough to reach.
export function covers(m, me, big = 1) { const front = m.x + m.y - me.x - me.y; return front > 0 && front * 16 < 50 * big + 4 && Math.abs(m.x - m.y - me.x + me.y) * 32 < 17 * big + 9; }
// How badly it is needed, 0 to 1: how many are awake round you, and whether anything is in the way.
export function press(w) { const me = w.me; if (me.dead || w.zone.def.town && !w.yard || w.derby || w.ball || w.games) return 0; let n = 0; for (const m of w.mobs.values()) if (!m.dead && m.awake) { const d = Math.hypot(m.x - me.x, m.y - me.y); if (d < 3.4) n += m.def.boss ? 3 : covers(m, me, m.def.big || 1) ? 2 : 1; } for (const p of w.inZone()) if (Math.hypot(p.x - me.x, p.y - me.y) < 3) n += 1; return Math.min(1, Math.max(0, (n - 1) / 3)); }
export function ease(r, w, dt) { const now = r.pressK || 0; r.pressK = now + (press(w) - now) * Math.min(1, dt * 6); }
// Words and numbers that would land on you are held back, more so the thicker it gets.
export function clearOf(r, w, x, y) { const k = r.pressK || 0; if (k < .06) return 1; const X = (w.me.x - w.me.y) * 32, Y = (w.me.x + w.me.y) * 16; return Math.abs(x - X) < 34 && y > Y - 92 && y < Y + 14 ? 1 - .72 * k : 1; }
export function findMe(r, c, w, X, Y) {
  const k = w.me.dead ? 0 : r.pressK || 0; if (k < .06) return; const up = (w.me.ride ? 96 : 74) + (r.calm ? 0 : Math.sin(r.t * 5) * 2.4), y = Y - up, col = w.me.life < w.st.maxLife * .35 ? '#ff8f7d' : '#fff3c9';
  c.save(); c.globalAlpha = Math.min(1, k * 1.2); c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(X - 9, y - 6); c.lineTo(X, y + 5); c.lineTo(X + 9, y - 6); c.closePath(); c.strokeStyle = '#10181c'; c.lineWidth = 5; c.stroke(); c.fillStyle = col; c.fill();
  c.globalAlpha = k * .85; c.strokeStyle = '#10181c'; c.lineWidth = 4.4; c.beginPath(); c.ellipse(X, Y, 18, 9, 0, .25, 2.9); c.stroke(); c.strokeStyle = col; c.lineWidth = 2.2; c.stroke(); c.restore();
}
