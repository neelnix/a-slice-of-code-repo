// The Red Hour, drawn: Scarlet and the people she sends, the clams, the basin, and the colour of everything else.
import { CLAMS, HEARTS } from '../core/red.js';
const iso = (x, y) => [(x - y) * 32, (x + y) * 16], INK = '#1a0a10', TAU = Math.PI * 2, C = Math.cos, S = Math.sin;
export function redArt({ P, fill, dot, limb, shade }) {
  const line = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; P(c, pts, false); c.stroke(); }, hit = a => a > 0 ? S(Math.min(1, a) * Math.PI) : 0;
  return {
    // Eight skirts, one inside the other, a very small waist, and a hat with the brim down so nobody has to see.
    scarlet(c, o, p, a) {
      const [m, d, h] = o.col, k = hit(a), sw = S(p * TAU) * 3; const g = c.createRadialGradient(0, -30, 6, 0, -30, 52); g.addColorStop(0, '#ff5a6e66'); g.addColorStop(1, '#ff5a6e00'); c.fillStyle = g; c.fillRect(-52, -86, 104, 92);
      for (let i = 0; i < 4; i++) { const w = 34 - i * 6.5 + k * (9 - i * 2), top = -40 + i, y = -1 - i * 9.5, col = i % 2 ? d : m, n = 7, pts = [[-6, top]]; pts.push([-w * .6, y - 16, -w + sw * (i % 2 ? 1 : -1), y]); for (let j = 0; j < n; j++) { const x0 = -w + sw * (i % 2 ? 1 : -1) + (j + .5) / n * 2 * w, x1 = -w + sw * (i % 2 ? 1 : -1) + (j + 1) / n * 2 * w; pts.push([x0, y + 5.5, x1, y]); } pts.push([w * .6, y - 16, 6, top]); P(c, pts); fill(c, shade(col, i * .04)); for (const q of [-.5, 0, .5]) line(c, [[q * 6, top + 6], [q * w * .8 + sw * .5, y - 2]], 1.1, shade(col, -.22)); }
      P(c, [[-6, -38], [-8, -50, -6, -56], [6, -56, 7, -50], [6, -38, 0, -36], [-3, -36, -6, -38]]); fill(c, d); for (const y of [-42, -46, -50]) line(c, [[-3, y], [4, y + 1]], 1.1, h);
      limb(c, -6, -53, -17 - k * 5, -44 - k * 10, 3.6, h); limb(c, -17 - k * 5, -44 - k * 10, -20 - k * 8, -33 - k * 24, 3, h); limb(c, 7, -53, 17 + k * 6, -46 - k * 12, 3.6, h); limb(c, 17 + k * 6, -46 - k * 12, 21 + k * 9, -36 - k * 26, 3, h);
      for (const s of [-1, 1]) for (const q of [-1.6, 0, 1.6]) line(c, [[s * (20.5 + k * 8.5), -34 - k * 25], [s * (22 + k * 9) + q * 1.4, -28 - k * 30 + (k > .3 ? -6 : 0)]], 1.5, h);
      line(c, [[0, -56], [0, -61]], 4.4, h); dot(c, 0, -65, 6, 6.6, h); c.fillStyle = INK; for (const q of [-2.4, 2.6]) { c.beginPath(); c.ellipse(q, -63.4, 1.2, 1.7, 0, 0, 7); c.fill(); } line(c, [[-1.6, -60.4], [1.8, -60.6]], 1.4, '#a3203b');
      P(c, [[-21, -67], [-14, -72, 0, -71.5], [15, -72, 22, -66], [12, -64.6, 0, -66], [-12, -64.6, -21, -67]]); fill(c, d); P(c, [[-9, -70], [-9, -81, 1, -82], [10, -81, 10, -70], [0, -67, -9, -70]]); fill(c, m); line(c, [[-9, -71.5], [0, -69, 10, -71.5]], 2.6, INK);
      for (const [x, y, r] of [[12, -73, 3.4], [16, -70, 2.6], [8, -72, 2.6]]) dot(c, x, y, r, r, '#ffb8c4', 1); for (let i = 0; i < 5; i++) line(c, [[-16 + i * 8, -66], [-16 + i * 8 + S(p * TAU + i) * 1.4, -55 + (i % 2) * 3]], 1.2, '#ff9db088');
    },
    // Somebody she sends: a long red coat, collar up, and nobody much in it.
    redcoat(c, o, p, a) {
      const [m, d, h] = o.col, k = hit(a), s = S(p * TAU); for (const [x, q] of [[-4, s], [5, -s]]) { limb(c, x, -14, x + q * 5, -2 - Math.max(0, q) * 3, 5, '#2a1620'); dot(c, x + q * 5 + 1.6, -1 - Math.max(0, q) * 3, 4, 2.6, '#1f1118', 1.2); }
      c.translate(k * 4, -Math.abs(s) * 1.3); P(c, [[-9, -40], [-13, -24, -15 - s * 2, -7], [-4, -4, 0, -9], [5, -4, 15 - s * 2, -7], [13, -24, 10, -40], [0, -44, -9, -40]]); fill(c, m); line(c, [[0, -39], [0, -10]], 1.5, d); for (const y of [-34, -27, -20]) dot(c, 3, y, 1.5, 1.5, h, .8);
      limb(c, -9, -37, -14, -25 + s * 2, 4.6, d); limb(c, 9, -37, 17 + k * 9, -29 - k * 7, 4.6, d); line(c, [[16 + k * 9, -30 - k * 7], [25 + k * 13, -47 - k * 1]], 4.2, INK); line(c, [[16 + k * 9, -30 - k * 7], [25 + k * 13, -47 - k * 1]], 2.2, '#d8cfc4');
      dot(c, 0, -48, 6.4, 6.6, '#3a1622'); c.fillStyle = '#ff8a9a'; for (const q of [-1.4, 3.6]) { c.beginPath(); c.arc(q, -48.4, 1.5, 0, 7); c.fill(); } P(c, [[-10, -40], [-9, -49, -6, -51], [-3, -43, 0, -41], [4, -43, 8, -51], [10, -48, 10, -40], [0, -37, -10, -40]]); fill(c, d);
      P(c, [[-12, -52], [0, -56, 13, -52], [0, -49, -12, -52]]); fill(c, d); P(c, [[-7, -53], [-6, -63, 0, -63], [7, -63, 8, -53], [0, -51, -7, -53]]); fill(c, m);
    },
  };
}
// A place gone red: the same ground, warmer, with the pools and the dark between the rocks the colour of wine.
const mix = (a, b, k) => { const n = i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0'); return '#' + n(1) + n(3) + n(5); };
export const redSet = q => ({ ...q, floor: q.floor.map(f => mix(f, '#a83a44', .17)), pool: ['#8f1f35', '#d9566a'], void: mix(q.void, '#3a0a16', .72), amb: [58, 8, 22, Math.min(.6, q.amb[3] + .08)], ...(q.bloom ? { bloom: '#ff6a7a' } : {}) });
export function redParts(q) { const w = q.w, out = q.clams.map(c => ({ s: c.x + c.y, o: { what: 'clam', x: c.x, y: c.y, c } })); out.push({ s: q.basin.x + q.basin.y, o: { what: 'basin', x: q.basin.x, y: q.basin.y } }); if (q.heap) out.push({ s: q.heap.x + q.heap.y - .2, o: { what: 'heap', x: q.heap.x, y: q.heap.y } }); return w.zone.def.red ? out : []; }
const pearl = (c, x, y, r) => { c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + 1.1, 0, 7); c.fill(); c.fillStyle = '#e5414f'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#ffd3d8'; c.beginPath(); c.arc(x - r * .35, y - r * .35, r * .34, 0, 7); c.fill(); };
export const heart = (c, x, y, s, col = '#e5414f') => { c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.7, y - s * .2, x - s * .8, y - s * 1.3, x, y - s * .35); c.bezierCurveTo(x + s * .8, y - s * 1.3, x + s * 1.7, y - s * .2, x, y + s); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); };
// What it says it has inside, scratched on the lid.
function sign(c, k, x, y) {
  c.strokeStyle = '#6b2333'; c.lineWidth = 1.9; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  if (k === 'arms') { c.moveTo(x - 5, y + 5); c.lineTo(x + 5, y - 5); c.moveTo(x - 5.4, y + .4); c.lineTo(x - .4, y + 5.4); } else if (k === 'coat') { c.moveTo(x - 3, y - 5); c.lineTo(x - 7, y - 1); c.moveTo(x + 3, y - 5); c.lineTo(x + 7, y - 1); c.moveTo(x - 3, y - 5); c.lineTo(x - 3.6, y + 5); c.lineTo(x + 3.6, y + 5); c.lineTo(x + 3, y - 5); c.closePath(); }
  else if (k === 'ring') { c.arc(x, y + 1.4, 3.8, 0, 7); c.moveTo(x - 2, y - 4.2); c.lineTo(x, y - 6.4); c.lineTo(x + 2, y - 4.2); } else if (k === 'purse') { c.arc(x, y + 1.4, 4.4, 0, 7); c.moveTo(x - 2.6, y - 5.6); c.lineTo(x + 2.6, y - 5.6); } else for (let i = 0; i < 5; i++) { const a = -1.571 + i * 2.513; c[i ? 'lineTo' : 'moveTo'](x + C(a) * 6, y + S(a) * 6); } if (k === 'star') c.closePath(); c.stroke();
}
const lid = (c, X, Y, w, h, col, ribs) => { c.beginPath(); c.moveTo(X - w, Y); for (let i = 0; i < 7; i++) { const a0 = Math.PI - i / 7 * Math.PI, a1 = Math.PI - (i + 1) / 7 * Math.PI, am = (a0 + a1) / 2; c.quadraticCurveTo(X + C(am) * w * 1.14, Y - S(am) * h * 1.16, X + C(a1) * w, Y - S(a1) * h); } c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = ribs; c.beginPath(); for (let i = 1; i < 7; i++) { const a = Math.PI - i / 7 * Math.PI; c.moveTo(X, Y - 2); c.lineTo(X + C(a) * w * .92, Y - S(a) * h * .92); } c.stroke(); };
export function drawRed(r, c, o, w) {
  const q = w.red, [X, Y] = iso(o.x, o.y), t = r.calm ? 0 : r.t, on = q.phase === 'on'; c.save(); c.fillStyle = '#0c0a1444'; c.beginPath(); c.ellipse(X, Y + 2, 26, 11, 0, 0, 7); c.fill();
  if (o.what === 'heap') { for (const [x, y] of [[-8, 0], [0, 2], [8, 0], [-4, -6], [4, -6], [0, -12]]) pearl(c, X + x, Y + y - 2, 4.4); }
  else if (o.what === 'clam') {
    const k = o.c, big = k.k === 'old' ? 1.35 : 1, open = !q.shut(k), can = on && !open && w.ch.red.p >= q.cost(k), W = 25 * big, up = open ? 1 : can && !r.calm ? .1 + .1 * Math.max(0, S(t * 2.4 + k.i)) : .02, col = k.k === 'old' ? '#e8c58a' : '#e3a3a0';
    if (open) { lid(c, X, Y - 9 * big, W, 25 * big, '#f0cfc4', '#b0706e'); c.fillStyle = '#c9566a'; c.beginPath(); c.ellipse(X, Y - 9 * big, W * .86, 6 * big, 0, 0, 7); c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); }
    c.save(); c.translate(X, Y - 7 * big); c.scale(1, -1); lid(c, 0, 0, W, 9 * big, shadeOf(col), '#8d4a50'); c.restore(); if (!open) { if (can) { c.globalAlpha = .7; c.fillStyle = '#ffb8b0'; c.beginPath(); c.ellipse(X, Y - 8 * big, W * .9, 3 + up * 16, 0, 0, 7); c.fill(); c.globalAlpha = 1; } lid(c, X, Y - 7 * big - up * 18, W, 20 * big, col, '#a85e60'); sign(c, CLAMS[k.k].icon, X, Y - 16 * big - up * 18); }
  } else {
    const n = q.put, glow = q.rose || q.boss; for (const [y, a, b, col] of [[0, 27, 12, '#6f5a5c'], [-9, 14, 7, '#5d494c'], [-18, 30, 13, '#8a7072']]) { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y + y, a, b, 0, 0, 7); c.fill(); c.stroke(); if (y === 0) { c.fillStyle = '#5d494c'; c.fillRect(X - 12, Y - 14, 24, 14); } }
    c.fillStyle = glow ? '#ff5a6e' : '#a3203b'; c.beginPath(); c.ellipse(X, Y - 20, 24, 9, 0, 0, 7); c.fill(); c.lineWidth = 1.5; c.stroke(); for (let i = 0; i < HEARTS; i++) { const a = i * 2.094 + t * .5, x = X + C(a) * 13, y = Y - 21 + S(a) * 4.4 - (i < n || q.rose ? 7 + S(t * 3 + i * 2) * 2 : 0); if (i < n || q.rose) heart(c, x, y, 6.4 * (1 + Math.max(0, S(t * 5 + i)) ** 4 * .16)); else { c.globalAlpha = .6; c.beginPath(); c.ellipse(X + C(i * 2.094) * 13, Y - 20 + S(i * 2.094) * 4.4, 4.4, 2, 0, 0, 7); c.fillStyle = '#4a0f1f'; c.fill(); c.globalAlpha = 1; } }
    if (q.rose && !r.calm) { c.globalAlpha = .5; c.strokeStyle = '#ff8a9a'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; c.beginPath(); c.ellipse(X, Y - 20 - k * 60, 24 * (1 - k * .5), 9 * (1 - k * .5), 0, 0, 7); c.stroke(); } }
  }
  c.restore();
}
const shadeOf = h => mix(h, '#5a2a34', .3);
// Pearls on their way to you.
export function pearls(r, c, w, dt) {
  const L = r.redP ||= []; for (const p of L) p.t += dt; r.redP = L.filter(p => p.t < p.d); const [X, Y] = iso(w.me.x, w.me.y); for (const p of r.redP) { if (p.t < 0) continue; const k = p.t / p.d, e = k * k, [x, y] = iso(p.x, p.y); pearl(c, x + p.ox * S(k * 3.14) * 1.4 + (X - x) * e, y - 14 - S(k * 3.14) * 26 + (Y - 26 - y + 14) * e, 3.4 * (1 - k * .4)); }
}
export const throwPearls = (r, f) => { const L = r.redP ||= []; if (L.length < 60) for (let i = 0; i < f.n; i++) L.push({ x: f.x, y: f.y, t: -i * .05, d: .55 + Math.random() * .2, ox: (Math.random() - .5) * 46 }); };
