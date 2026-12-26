// The Playhouse's boards and drapes, and the understudy. Kept free of imports, like nine.js, because sprites.js needs them.
const S = Math.sin;
export const PLAYSET = { amb: [34, 18, 26, .42], floor: ['#a9744a', '#a06c44', '#b27d52'], line: '#6b4327', style: 'boards', top: '#5a1a28', l: '#7f1f33', r: '#a32c42', h: 74, pool: ['#22506e', '#6fb8d0'], void: '#0e0810' };
// Long boards across the stage, with a joint here and there and two nails at each.
export function boards(c, X, Y, n) { c.save(); c.translate(X, Y); c.transform(32, 16, -32, 16, 0, 0); for (let i = 0; i < 3; i++) { const y = i / 3; if ((n * 7 + i * 5) % 4 === 0) { c.fillStyle = '#5a341c26'; c.fillRect(0, y, 1, 1 / 3); } if ((n * 3 + i) % 5 === 0) { c.fillStyle = '#ffd9a01e'; c.fillRect(0, y, 1, 1 / 3); } c.fillStyle = '#6b432799'; c.fillRect(0, y, 1, .024); const j = (n * 13 + i * 11) % 7; if (j < 2) { const x = .25 + j * .4; c.fillRect(x, y, .022, 1 / 3); c.fillStyle = '#4a2c18'; for (const d of [-.05, .06]) c.fillRect(x + d, y + .15, .025, .025); } } c.restore(); }
// Red velvet in folds, a gold fringe at the foot and a swag along the top.
export function drapes(c, H, v) {
  for (const s of [-1, 1]) {
    const pal = s < 0 ? ['#6d1a2d', '#872338', '#54121f'] : ['#94283d', '#b5374e', '#771c2e'], Y = x => 32 - x / 2, n = 4;
    for (let i = 0; i < n; i++) { const a = i * 32 / n, b = (i + 1) * 32 / n, m = (a + b) / 2, q = (x, y) => [x * s, Y(x) + y]; for (const [x0, x1, col] of [[a, m - 1, pal[0]], [m - 1, m + 2, pal[1]], [m + 2, b, pal[2]]]) { c.fillStyle = col; c.beginPath(); c.moveTo(...q(x0, 0)); c.lineTo(...q(x1 + .3, 0)); c.lineTo(...q(x1 + .3, H)); c.lineTo(...q(x0, H)); c.fill(); } }
    c.fillStyle = s < 0 ? '#b98a34' : '#e2b64a'; c.beginPath(); c.moveTo(0, 32 + H - 7); c.lineTo(32 * s, 16 + H - 7); c.lineTo(32 * s, 16 + H - 1); c.lineTo(0, 32 + H - 1); c.fill(); c.strokeStyle = '#7a5520'; c.lineWidth = .8; c.beginPath(); for (let i = 1; i < 11; i++) { const x = i * 2.9; c.moveTo(x * s, Y(x) + H - 6); c.lineTo(x * s, Y(x) + H - 1); } c.stroke();
    c.fillStyle = pal[1]; c.beginPath(); c.moveTo(0, 32); c.lineTo(32 * s, 16); c.lineTo(32 * s, 22); c.quadraticCurveTo(16 * s, 24 + 22, 0, 38); c.fill(); c.strokeStyle = s < 0 ? '#c79a44' : '#f0c860'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(32 * s, 22); c.quadraticCurveTo(16 * s, 46, 0, 38); c.stroke();
    if (v === 1 && s > 0) { c.fillStyle = '#e2b64a'; c.beginPath(); c.arc(16, 24 + H * .5, 5, 0, 7); c.fill(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.ellipse(16, 24 + H * .5 - 8, 3, 5, 0, 0, 7); c.fill(); }
  } c.beginPath();
}
// The understudy: a harlequin's suit and a ruff, and a face for every part. o.v is which part.
export function understudyArt({ P: poly, fill, dot, limb, shade }) {
  return { understudy(c, o, p, a) {
    const v = o.v || 0, s = S(p * 6.283), k = a > 0 ? S(Math.min(1, a) * Math.PI) : 0, [m, d] = [['#c9435a', '#f2e6cf'], ['#3f6fa8', '#dfe9f4'], ['#2f3350', '#8f2a3c']][v]; c.scale(.86, .86); c.translate(0, -Math.abs(s) * 2.4); c.rotate(s * .035);
    if (v === 2) { poly(c, [[-10, -52], [11, -52], [26 - k * 6, -30], [24 + s * 3, 0], [6, -7], [-8, 1], [-25 + s * 3, -3], [-22, -32]]); fill(c, '#23263c'); poly(c, [[-9, -50], [10, -50], [20 - k * 5, -28], [18 + s * 3, -5], [6, -10], [-8, -3], [-18 + s * 3, -7], [-16, -30]]); fill(c, '#8f2a3c', 0); }
    for (const q of [-1, 1]) { const x = q * 5 + s * q * 4; limb(c, q * 4, -26, x, -5, 6, q < 0 ? m : d); poly(c, [[x - 4, -5], [x + 4, -5], [x + 11, 0], [x + 12, -4], [x + 13, 2], [x - 4, 2]]); fill(c, shade(m, -.25), 1.5); }
    poly(c, [[-9, -52], [9, -52], [11, -38], [8, -24], [0, -20], [-8, -24], [-11, -38]]); fill(c, d); c.save(); c.clip(); c.fillStyle = m; for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) { const X = -11 + x * 7, Y = -54 + y * 8; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 4.5, Y + 6); c.lineTo(X, Y + 12); c.lineTo(X - 4.5, Y + 6); c.fill(); } c.fillStyle = '#1b223026'; c.fillRect(-14, -56, 9, 40); c.restore(); if (v < 2) for (const y of [-46, -39, -32]) dot(c, 0, y, 1.9, 1.9, '#ffd98a', 1);
    limb(c, -10, -48, -18 - k * 3, -36 + s * 2, 5, m); dot(c, -19 - k * 3, -34 + s * 2, 3.2, 3.2, '#f4efe2', 1.3);
    const hx = 17 + k * 8, hy = -40 - k * 16; limb(c, 10, -48, hx, hy, 5, v === 2 ? m : d);
    if (v === 0) { dot(c, hx + 1, hy - 5, 9, 3.4, '#c98a4a', 1.5); poly(c, [[hx - 7, hy - 6], [hx - 6, hy - 14], [hx - 1, hy - 11], [hx + 2, hy - 18], [hx + 5, hy - 11], [hx + 9, hy - 12], [hx + 9, hy - 6]]); fill(c, '#fff8ea', 1.5); dot(c, hx + 2, hy - 18, 2, 2, '#d9384e', 1); }
    else if (v === 1) { poly(c, [[hx - 1, hy - 1], [hx + 9, hy + 1], [hx + 7, hy + 15], [hx + 1, hy + 10], [hx - 4, hy + 14]]); fill(c, '#f4f8ff', 1.4); }
    else { c.save(); c.translate(hx, hy); c.rotate(.9 - k * 1.3); limb(c, 0, 0, 0, -33, 2.2, '#dfe8ea'); limb(c, -5, 0, 5, 0, 2.6, '#e2b64a'); c.restore(); }
    dot(c, hx, hy, 3.2, 3.2, '#f4efe2', 1.3);
    for (let i = 0; i < 7; i++) { const x = -12 + i * 4; dot(c, x, -53 + Math.abs(i - 3) * -.6, 3.6, 3.4, i % 2 ? '#fff' : '#e8e0d0', 1.2); }
    dot(c, 0, -65, 10, 11, ['#ffe1a0', '#cfe0f2', '#f2ddc4'][v], 1.8); const eye = (x, y, up) => { c.beginPath(); c.moveTo(x - 3.4, y); c.quadraticCurveTo(x, y - (up ? 5 : -4), x + 3.4, y); c.quadraticCurveTo(x, y + (up ? .5 : -.5), x - 3.4, y); c.fillStyle = '#1b2230'; c.fill(); };
    if (v === 0) { eye(-4, -66, true); eye(5, -66, true); c.beginPath(); c.moveTo(-6, -61); c.quadraticCurveTo(.5, -50, 7, -61); c.quadraticCurveTo(.5, -57, -6, -61); c.fill(); for (const q of [-7, 8]) dot(c, q, -61, 1.8, 1.3, '#ff9a8a', 0); for (const [x, y, q] of [[-11, -76, m], [0, -83, '#ffd98a'], [11, -76, '#6fae8a']]) { poly(c, [[x * .5 - 4, -73], [x * 1.2, y - 6, x * 1.5, y], [x * .7, y + 4, x * .5 + 4, -73]]); fill(c, q, 1.5); dot(c, x * 1.5, y + 1, 2.2, 2.2, '#ffe9a8', 1.2); } }
    else if (v === 1) { eye(-4, -67, false); eye(5, -67, false); c.beginPath(); c.moveTo(-5, -56.5); c.quadraticCurveTo(.5, -64, 6, -56.5); c.quadraticCurveTo(.5, -60, -5, -56.5); c.fill(); poly(c, [[6, -64], [8.5, -59, 6.5, -57], [4.2, -58.5, 6, -64]]); fill(c, '#6fc8f0', 1); poly(c, [[-11, -66], [-13, -78, -3, -78], [6, -79, 11, -66], [6, -73, 0, -73], [-6, -73, -11, -66]]); fill(c, '#2c3a52', 1.6); poly(c, [[-8, -76], [-6, -82], [-2, -78], [1, -84], [4, -78], [8, -82], [9, -75], [0, -78]]); fill(c, '#e2b64a', 1.4); }
    else { eye(-4, -67, true); eye(5, -67, true); c.strokeStyle = '#1b2230'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-8, -73); c.lineTo(-1.5, -70); c.moveTo(9, -73); c.lineTo(2.5, -70); c.stroke(); c.lineWidth = 2.2; c.beginPath(); c.moveTo(.5, -60); c.quadraticCurveTo(-5, -57, -10, -63); c.moveTo(.5, -60); c.quadraticCurveTo(6, -57, 11, -63); c.stroke(); poly(c, [[-14, -73], [14, -73], [14, -76], [-14, -76]]); fill(c, '#23263c', 1.6); poly(c, [[-8, -76], [-9, -92], [10, -92], [9, -76]]); fill(c, '#23263c', 1.6); poly(c, [[-8.3, -77], [-8.5, -81], [9.3, -81], [9, -77]]); fill(c, '#8f2a3c', 1); }
  } };
}
// Both Faces, worn: the laughing one in front, pushed up off the eyes, and the sad one on the back of the head.
export function bothFaces(c, back) {
  const I = '#1b2230', path = (a, col, w = 1.6) => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 4) c.quadraticCurveTo(a[i], a[i + 1], a[i + 2], a[i + 3]); if (col) { c.closePath(); c.fillStyle = col; c.fill(); } c.strokeStyle = I; c.lineWidth = w; c.stroke(); };
  c.lineCap = c.lineJoin = 'round'; for (const s of [-1, 1]) path([s * 8, -7, s * 15, -4, s * 13, 5, s * 11, 1, s * 8, -3], s < 0 ? '#a32c42' : '#3f5f95', 1.3);
  if (back) { path([-9, -11, 0, -16, 9, -11, 10, 3, 0, 11, -10, 3, -9, -11], '#bcd3ea'); path([-6, -3, -4, -6, -1.5, -3], null, 1.4); path([1.5, -3, 4, -6, 6, -3], null, 1.4); path([-4, 6, 0, .5, 4, 6], null, 1.6); c.fillStyle = '#6fa3d8'; c.beginPath(); c.arc(-4.4, .4, 1.3, 0, 7); c.fill(); return; }
  path([-10, -8, 0, -21, 11, -8, 10, 0, 7, 0, 0, -4, -8, 0, -11, -1, -10, -8], '#ffe1a0'); path([-6, -8, -4, -11, -2, -8], null, 1.4); path([2.5, -8, 4.5, -11, 7, -8], null, 1.4); path([-4.5, -6, 1, .5, 6, -6, 1, -4, -4.5, -6], I, .8); c.fillStyle = '#d9705a77'; for (const x of [-6.5, 7.5]) { c.beginPath(); c.arc(x, -5.5, 1.5, 0, 7); c.fill(); }
}
