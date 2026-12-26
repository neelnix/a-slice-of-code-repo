// The quill that tells the story, and the dark it can bring down.
const iso = (x, y) => [(x - y) * 32, (x + y) * 16], INK = '#1d2a33';
/** A feather over an ink spot, hanging above the walls. Everybody can see it. */
export function drawQuill(r, c, o, w, mine) {
  const t = r.t, [X, Y] = iso(o.x, o.y), T = w.yarn?.teller, bob = r.calm ? 0 : Math.sin(t * 2.6) * 4, lean = (o.mx || 0) * .16; c.save(); c.translate(X, Y);
  if (mine && T) { const bad = !!T.why('few', o.x, o.y); c.strokeStyle = bad ? '#ff6a55' : '#ffe9a8'; c.globalAlpha = .75; c.lineWidth = 3; c.setLineDash([9, 7]); c.beginPath(); c.ellipse(0, 0, 52, 26, 0, 0, 7); c.stroke(); c.setLineDash([]); }
  c.globalAlpha = .7; c.fillStyle = '#0c1a2a'; c.beginPath(); c.ellipse(0, 0, 13, 6.5, 0, 0, 7); c.fill(); for (let i = 0; i < 4; i++) { const a = i * 1.7 + 1; c.beginPath(); c.ellipse(Math.cos(a) * 21, Math.sin(a) * 10, 3.4, 1.8, 0, 0, 7); c.fill(); }
  c.globalAlpha = mine ? 1 : .85; c.translate(0, -26 + bob); c.rotate(.42 + lean); c.scale(1.25, 1.25); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = '#f7f1df'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -14); c.bezierCurveTo(-19, -24, -21, -56, -7, -84); c.bezierCurveTo(4, -76, 17, -52, 11, -30); c.lineTo(5, -33); c.lineTo(8, -23); c.bezierCurveTo(5, -18, 2, -15, 0, -14); c.fill(); c.stroke();
  c.fillStyle = '#c8553d'; c.beginPath(); c.moveTo(-15.500, -50); c.bezierCurveTo(-15, -64, -12, -75, -7, -84); c.bezierCurveTo(-1, -79, 6, -69, 10, -57); c.quadraticCurveTo(-4, -50, -15.500, -50); c.fill(); c.stroke();
  c.strokeStyle = '#8a7a5a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(-2, -48, -7, -80); for (const [y, k] of [[-28, 7], [-38, 9], [-48, 9], [-60, 7]]) { c.moveTo(-1, y); c.lineTo(-k - 3, y - 7); c.moveTo(-1, y); c.lineTo(k, y - 6); } c.stroke();
  c.fillStyle = '#e0b84e'; c.strokeStyle = INK; c.lineWidth = 2.200; c.beginPath(); c.moveTo(-3.500, -14); c.lineTo(3.500, -14); c.lineTo(0, 3); c.closePath(); c.fill(); c.stroke(); c.restore();
}
/** Lights out: a few paces of lamp and nothing else. The teller only gets a shade of it. */
export function drawDark(r, c, w) {
  const T = w.yarn?.teller; if (!T || !(T.dark > 0)) return; const on = Math.min(1, T.dark, 8.2 - T.dark < .5 ? Math.max(0, (8 - T.dark) * 2) : 1), [X, Y] = iso(w.me.x, w.me.y); c.save(); c.globalAlpha = on * (T.me ? .35 : .93); const g = c.createRadialGradient(X, Y - 24, 70, X, Y - 24, 270); g.addColorStop(0, '#05090f00'); g.addColorStop(.55, '#05090faa'); g.addColorStop(1, '#05090f'); c.fillStyle = g; c.fillRect(X - 2600, Y - 2600, 5200, 5200); c.restore();
}
