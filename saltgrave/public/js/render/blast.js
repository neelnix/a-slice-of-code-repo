// What a blow looks like where it lands. Dust and cracks, flame and smoke, splinters of ice, sparks: each in its own way, and never a white blot over what you are fighting.
const C = Math.cos, S = Math.sin, TAU = Math.PI * 2, INK = '#10252b';
const KIND = { '#ff8a4c': 'fire', '#8fd8f2': 'cold', '#d6a8ff': 'storm', '#9ff0b8': 'heal', '#f2ead8': 'dust' };
export const kindOf = col => KIND[col] || 'plain';
// A number from 0 to 1 that is always the same for the same blast.
const H = (s, i) => { const v = S(s * 127.1 + i * 311.7) * 43758.5453; return v - Math.floor(v); };
const puff = (c, x, y, r, col, a) => { if (r < .8) return; c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
// How much of its light each one keeps when several go off on top of each other.
export function shares(rings) {
  const on = rings.filter(r => (r.k === 'boom' || r.k === 'ring') && r.x !== undefined); for (const r of on) { let n = 0; for (const q of on) if (Math.abs(q.x - r.x) + Math.abs(q.y - r.y) < r.r + q.r) n++; r.share = 1 / Math.sqrt(Math.max(1, n)); } return on.length;
}
// k runs from 0 to 1. busy: a lot is going on, or the phone is slow, so say it with less.
export function drawBlast(c, r, X, Y, k, busy, glow) {
  const f = 1 - k, s = r.share ?? 1, W = r.r * 45.25, kind = kindOf(r.col), sd = r.seed ??= Math.random() * 100, out = 1 - f * f, big = Math.min(1.5, Math.max(.6, r.r)); if (k < .5) glow(r.r * 42, (1 - k * 2) * .55 * s);
  c.globalCompositeOperation = 'source-over'; c.lineCap = c.lineJoin = 'round';
  // the ground
  const n = busy ? 3 : 6; if (kind === 'dust' || kind === 'plain' || kind === 'fire') { c.globalAlpha = f * .5; c.strokeStyle = kind === 'fire' ? '#3a1a10' : INK; c.lineWidth = 2.4 * f + .6; c.beginPath(); for (let i = 0; i < n; i++) { const a = (i + H(sd, i) * .7) / n * TAU, l = W * (.55 + H(sd, i + 9) * .4) * Math.min(1, k * 4), b = a + (H(sd, i + 20) - .5) * .5; c.moveTo(X + C(a) * l * .2, Y + S(a) * l * .1); c.lineTo(X + C(b) * l * .6, Y + S(b) * l * .3); c.lineTo(X + C(a) * l, Y + S(a) * l * .5); } c.stroke(); }
  c.globalAlpha = f * .8 * Math.max(.5, s); c.strokeStyle = r.col; c.lineWidth = 1 + 4 * f; c.beginPath(); c.ellipse(X, Y, W * (.45 + .55 * out), W * (.225 + .275 * out), 0, 0, 7); c.stroke();
  // what flies up
  if (kind === 'cold') { const m = busy ? 5 : 9, up = Math.min(1, k * 5) * Math.min(1, f * 2.4); for (const back of [1, 0]) for (let i = 0; i < m; i++) { const a = (i + H(sd, i) * .6) / m * TAU; if ((S(a) < 0) !== !!back) continue; const d = W * (.42 + H(sd, i + 5) * .4), x = X + C(a) * d, y = Y + S(a) * d * .5, h = (15 + H(sd, i + 9) * 17) * big * up, w = 4.5 * big, lean = C(a) * h * .45; c.globalAlpha = Math.min(1, f * 1.8) * .92; c.fillStyle = '#c9f0fb'; c.strokeStyle = '#2c6f8c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + lean, y - h); c.lineTo(x + w, y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#7cc8e4'; c.beginPath(); c.moveTo(x + w * .15, y); c.lineTo(x + lean, y - h); c.lineTo(x + w, y); c.fill(); } }
  else if (kind === 'storm') { const m = busy ? 3 : 5, turn = Math.floor(k * 7); for (const [wd, col] of [[3.6, r.col], [1.3, '#ffffff']]) { c.globalAlpha = Math.min(1, f * 1.5); c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); for (let i = 0; i < m; i++) { const a = (i + H(sd + turn, i) * .9) / m * TAU; let l = W * .12; c.moveTo(X + C(a) * l, Y + S(a) * l * .5 - 6); for (let j = 1; j < 4; j++) { l = W * (.12 + j * .29); const b = a + (H(sd + turn, i * 5 + j) - .5) * .7; c.lineTo(X + C(b) * l, Y + S(b) * l * .5 - 6 * (1 - j / 3)); } } c.stroke(); } }
  else if (kind === 'fire') { // tongues, tallest in the middle, and smoke after them
    const m = busy ? 5 : 11, al = Math.min(1, f * 2) * (.5 + .5 * s), T = [...Array(m)].map((_, i) => { const a = H(sd, i) * TAU, d = W * (.12 + .7 * Math.sqrt(H(sd, i + 3))) * (.6 + .4 * out), near = 1 - d / W; return [X + C(a) * d, Y + S(a) * d * .5, (14 + 26 * near + H(sd, i + 7) * 10) * big * Math.min(1, k * 5) * Math.pow(f, .7), (5 + 5 * near) * big * Math.pow(f, .4), (H(sd, i + 30) - .5) * 12]; }).sort((a, b) => a[1] - b[1]);
    if (k > .3) for (let i = 0; i < m; i += 2) { const [x, y, , w] = T[i]; puff(c, x + 3, y - 20 * big - 46 * (k - .3) * big, w * (.8 + k), '#2e2528', f * .5); }
    for (const [sc, col] of [[1.22, '#7a2a16'], [1, '#ff7a32'], [.55, '#ffd266']]) { c.globalAlpha = al * (sc > 1 ? .7 : .95); c.fillStyle = col; c.beginPath(); for (const [x, y, h, w, l] of T) { const u = w * sc, v = h * sc; c.moveTo(x - u, y); c.quadraticCurveTo(x - u, y - v * .5, x + l, y - v); c.quadraticCurveTo(x + u, y - v * .45, x + u, y); c.quadraticCurveTo(x, y + u * .7, x - u, y); } c.fill(); }
  } else { // one cloud of dust, not a handful of balls: every edge first, then every body, then the light on top
    const m = busy ? 5 : 11, own = kind === 'plain', a0 = Math.min(1, f * 1.25) * (own ? .45 : .62) * (.45 + .55 * s), T = [...Array(m)].map((_, i) => { const a = (i + H(sd, i) * .9) / m * TAU, d = W * (.16 + .62 * out * (.6 + H(sd, i + 3) * .4)), up = (3 + 15 * k * (.4 + H(sd, i + 7))) * big; return [X + C(a) * d, Y + S(a) * d * .5 - up, (6 + H(sd, i + 11) * 7) * big * (.55 + .6 * out) * (k > .7 ? 1 - (k - .7) * 1.6 : 1)]; });
    for (const [grow, dx, dy, col, al] of [[1.8, 0, 1.2, own ? '#1c2230' : '#6f6552', .75], [0, 0, 0, own ? r.col : '#bdb196', 1], [-2.6, -1.2, -2.4, own ? r.col : '#ded3ba', own ? .5 : .9]]) { c.globalAlpha = a0 * al; c.fillStyle = col; c.beginPath(); for (const [x, y, q] of T) { const z = q + grow; if (z < .8) continue; c.moveTo(x + dx + z, y + dy); c.arc(x + dx, y + dy, z, 0, TAU); } c.fill(); }
  }
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1;
}
// A swing: a bright edge with a thin veil behind it.
export function drawSlash(c, r, k, iso) {
  const f = 1 - k, a0 = r.a - r.arc, n = 14, lim = .35 + .65 * Math.min(1, k * 1.8), at = (i, q) => { const a = a0 + r.arc * 2 * lim * i / n, [X, Y] = iso(r.x + C(a) * q, r.y + S(a) * q); return [X, Y - 14]; }, blade = (deep, col, al) => { c.globalAlpha = al; c.fillStyle = col; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...at(i, r.r)); for (let i = n; i >= 0; i--) c.lineTo(...at(i, r.r * (1 - deep * S(i / n * Math.PI)))); c.closePath(); c.fill(); };
  blade(.5, r.col, f * .22); blade(.26, r.col, f * .4); blade(.1, '#ffffff', f * .75);
}
