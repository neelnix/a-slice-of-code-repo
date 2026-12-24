// The Dredger's work, drawn: mounds, the hands that get up out of them, ground going off, and a hole with arms in it.
const iso = (x, y) => [(x - y) * 32, (x + y) * 16], INK = '#0a1a20', TAU = Math.PI * 2;
const oval = (c, X, Y, a, b, col, w) => { c.beginPath(); c.ellipse(X, Y, a, b, 0, 0, 7); if (col) { c.fillStyle = col; c.fill(); } if (w) { c.strokeStyle = w; c.stroke(); } };
const path = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? p.length === 4 ? c.quadraticCurveTo(...p) : c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
export const GRAVE_KINDS = ['pit', 'upheave', 'orders'];
export const WORKER = { body: 'human', col: ['#9a7f55', '#5a4630', '#d9c48f'], skin: '#8fc2a4', head: 'rot', weapon: 'spade' }, BOSS = { body: 'human', col: ['#7a4a35', '#40281f', '#ffcf6a'], skin: '#8fc2a4', head: 'helm', metal: '#c79a4c', eyes: '#ffe27a', weapon: 'maul', armor: '#6b5a48' };
// A heap with somebody's fingers in it.
export function mounds(r, c, list, me, vis, lie) {
  for (const g of list) { if (g.by.has(me) || g.src && g.src !== me || !vis(g.x, g.y)) continue; const [X, Y] = iso(g.x, g.y), k = Math.min(1, g.t * 4), left = lie - g.t; c.globalAlpha = left < 3 ? Math.max(.15, left / 3) : 1; c.save(); c.translate(X, Y); if (g.a > .5) c.scale(-1, 1);
    oval(c, 0, 2, 19, 8.5, '#05101466'); path(c, [[-17, 3], [-12, -9 * k, -1, -10 * k], [11, -10 * k, 17, 3], [0, 9, -17, 3]]); c.fillStyle = '#6f5a3e'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); path(c, [[-10, -3 * k], [-6, -9 * k, 0, -9 * k], [5, -8 * k, 7, -4 * k], [0, -2 * k, -10, -3 * k]]); c.fillStyle = '#92795a'; c.fill();
    const w = r.calm ? 0 : Math.sin(r.t * 2.2 + g.a * 20) * 1.4; c.lineCap = 'round'; for (const [lw, col] of [[5, INK], [2.6, '#a9d6bb']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(2, -5 * k); c.lineTo(3 + w * .5, -14 * k); for (const [u, v] of [[-3, -19], [1.500, -21], [5.5, -20]]) { c.moveTo(3 + w * .5, -14 * k); c.lineTo(3 + u + w, v * k); } c.stroke(); } c.restore(); }
  c.globalAlpha = 1;
}
// Up out of the floor, a day's work, and down again.
export function hand(r, c, o) {
  const age = o.age ?? 9, up = Math.max(0, Math.min(1, age / .45)), end = o.t !== undefined && o.t < .4 ? Math.max(0, o.t / .4) : 1, k = Math.min(up, end), boss = o.kind === 2, big = boss ? 1.5 : .94 + ((o.big || 1) > 1.5 ? .24 : 0), [X, Y] = iso(o.x, o.y);
  const frame = o.swing > 0 ? 8 + Math.min(5, Math.floor((.35 - o.swing) / .35 * 6)) : o.moving ? Math.floor(o.walk * (o.order ? 2.6 : 4)) % 8 : 0; if (k <= 0) return;
  if (k < 1) { c.save(); c.beginPath(); c.rect(X - 60 * big, Y - 120 * big, 120 * big, 120 * big + 3); c.clip(); r.body(c, boss ? 'foreman' : 'worker', boss ? BOSS : WORKER, o.x, o.y, frame, false, o.left, big, null, -(1 - k) * 54 * big); c.restore(); oval(c, X, Y + 2, 17 * big, 7 * big, '#5a4630', INK); return; }
  r.body(c, boss ? 'foreman' : 'worker', boss ? BOSS : WORKER, o.x, o.y, frame, false, o.left, big, o.hurt > 0 ? '#ffffff' : null, 0);
  if (o.dur && o.t < o.dur * .3) { const w = 15 * big, q = o.t / o.dur; c.fillStyle = INK; c.fillRect(X - w / 2 - 1, Y - 50 * big, w + 2, 4); c.fillStyle = '#d9c48f'; c.fillRect(X - w / 2, Y - 50 * big + 1, w * q, 2); }
}
export function graveGround(r, c, f) {
  const [X, Y] = iso(f.x, f.y), R = f.r * 45.25, q = f.t / f.dur; c.save(); c.lineCap = c.lineJoin = 'round';
  if (f.k === 'pit') { const k = Math.min(1, f.t * 4, (f.dur - f.t) * 3), n = 22, edge = s => { c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, z = R * k * s * (1 + (i % 2 ? -.045 : .05)); c[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * z, Y + Math.sin(a) * z * .5); } c.closePath(); }; edge(1.05); c.fillStyle = '#7d6546'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); edge(.93); c.fillStyle = '#2c2119'; c.fill(); edge(.78); c.fillStyle = '#0b0d10'; c.fill(); }
  else if (f.k === 'upheave') { c.globalAlpha = 1 - q; const z = R * (.45 + q * .6); oval(c, X, Y, z, z / 2, '#2c2119'); c.lineWidth = 5 * (1 - q) + 1; oval(c, X, Y, z, z / 2, null, '#d9c48f'); }
  else { const [U, V] = iso(f.sx, f.sy); c.globalAlpha = .75 * (1 - q); c.setLineDash([9, 8]); c.lineDashOffset = r.calm ? 0 : -f.t * 90; c.lineWidth = 3; c.strokeStyle = '#d9c48f'; c.beginPath(); c.moveTo(U, V); c.lineTo(X, Y); c.stroke(); c.setLineDash([]); oval(c, X, Y, R, R / 2, null, '#ffcf6a'); }
  c.restore();
}
export function graveStand(r, c, f) {
  const [X, Y] = iso(f.x, f.y), R = f.r * 45.25, q = f.t / f.dur, t = r.calm ? 0 : r.t; c.save(); c.lineCap = c.lineJoin = 'round';
  if (f.k === 'pit') { const k = Math.min(1, f.t * 3, (f.dur - f.t) * 3), n = Math.round(7 + f.r * 2), at = Array.from({ length: n }, (_, i) => { const a = i * 2.4, d = Math.sqrt((i + .6) / n) * .8; return [X + Math.cos(a) * R * d, Y + Math.sin(a) * R * d * .5, i]; }).sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of at) { const s = Math.sin(t * 3.4 + i * 1.7) * 7, h = (24 + (i % 3) * 7) * k; for (const [lw, col] of [[8, INK], [4.6, i % 3 ? '#8fc2a4' : '#a9d6bb']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s * .4, y - h * .6, x + s, y - h); c.stroke(); c.lineWidth = lw * .62; c.beginPath(); for (const u of [-5, -1, 3, 6]) { c.moveTo(x + s, y - h); c.lineTo(x + s + u * 1.1, y - h - 9 * k + Math.abs(u - 1) * .6); } c.stroke(); } } }
  else if (f.k === 'upheave' && q < .8) { const k = Math.sin(Math.min(1, q / .8) * Math.PI); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + f.x, d = R * (.16 + .5 * q), x = X + Math.cos(a) * d, y = Y + Math.sin(a) * d * .5, h = (26 + i % 3 * 12) * k * (f.r / 2.2); path(c, [[x - 8, y + 2], [x - 5 + Math.cos(a) * 8, y - h * .8], [x + Math.cos(a) * 10, y - h], [x + 8, y + 2]]); c.fillStyle = i % 2 ? '#6f5a3e' : '#92795a'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); } }
  else if (f.k === 'orders') { const k = Math.min(1, f.t * 6), y = Y - 40 * k; c.globalAlpha = Math.min(1, (1 - q) * 3); c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(X, Y); c.lineTo(X, y - 8); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#d9c48f'; c.stroke(); path(c, [[X, y - 8], [X + 24, y - 2], [X, y + 7]]); c.fillStyle = '#e5533f'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
  c.restore();
}
