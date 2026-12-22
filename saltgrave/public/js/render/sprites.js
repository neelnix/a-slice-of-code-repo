import { SHRINES } from '../core/data.js';
// Every creature and object is drawn by code into small cached canvases. Feet sit at (0, 0).
const INK = '#141a1f', cache = new Map();
export const RES = 2;
export const EL = { phys: '#f2ead8', fire: '#ff8a4c', cold: '#8fd8f2', storm: '#d6a8ff', heal: '#9ff0b8' };
export function shade(hex, k) { // k < 0 darker, > 0 lighter
  const n = parseInt(hex.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
}
const P = (c, pts, close = true) => { c.beginPath(); pts.forEach((p, i) => i ? (p.length === 4 ? c.quadraticCurveTo(...p) : p.length === 6 ? c.bezierCurveTo(...p) : c.lineTo(...p)) : c.moveTo(...p)); if (close) c.closePath(); };
const fill = (c, col, line = 1.6) => { c.fillStyle = col; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } };
const dot = (c, x, y, rx, ry, col, line = 1.6, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); fill(c, col, line); };
const limb = (c, x1, y1, x2, y2, w, col) => { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + 2.6; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const clipShade = (c, x, y, w, h, a = .22) => { c.save(); c.clip(); c.fillStyle = `rgba(10,16,24,${a})`; c.fillRect(x, y, w, h); c.restore(); };

function weapon(c, kind, x, y, ang, col, shine) {
  c.save(); c.translate(x, y); c.rotate(ang); if (shine) { const g = c.createRadialGradient(0, -20, 1, 0, -20, 19); g.addColorStop(0, shine); g.addColorStop(1, 'transparent'); c.globalAlpha = .5; c.fillStyle = g; c.fillRect(-20, -40, 40, 40); c.globalAlpha = 1; }
  const wood = '#7a5535', steel = '#c6d0d3';
  if (kind === 'cleaver') { limb(c, 0, 0, 0, -12, 3, wood); P(c, [[-2, -10], [9, -13], [11, -27], [2, -31], [-3, -26]]); fill(c, steel); c.fillStyle = '#eef6f6'; c.fillRect(7, -26, 2, 12); }
  else if (kind === 'maul' || kind === 'hammer') { limb(c, 0, 4, 0, -24, 3.4, wood); P(c, [[-10, -24], [10, -24], [12, -36], [-12, -36]]); fill(c, kind === 'hammer' ? '#5b4a4a' : '#8d9aa0'); c.fillStyle = '#fff3'; c.fillRect(-10, -35, 20, 3); }
  else if (kind === 'launcher') { P(c, [[-3, 3], [3, 3], [4, -22], [-4, -22]]); fill(c, wood); P(c, [[-10, -16], [0, -22, 10, -16], [8, -13], [0, -18, -8, -13]]); fill(c, steel); limb(c, 0, -20, 0, -31, 1.6, steel); P(c, [[-4, -30], [0, -38], [4, -30]]); fill(c, steel); }
  else if (kind === 'pistol' || kind === 'gun') { P(c, [[-3, 4], [3, 4], [2, -6], [-2, -6]]); fill(c, wood); P(c, [[-2.6, -4], [2.6, -4], [2.2, -20], [-2.2, -20]]); fill(c, '#59656c'); }
  else if (kind === 'staff') { limb(c, 0, 14, 0, -28, 2.8, wood); P(c, [[-6, -28], [-9, -40, 0, -42], [9, -40, 6, -28], [0, -33]]); fill(c, '#4f8f8a'); dot(c, 0, -35, 4, 4, col || '#aef3ee'); }
  else if (kind === 'wand') { limb(c, 0, 3, 0, -13, 2.4, '#e4d9bd'); dot(c, 0, -16, 3.4, 3.4, col || '#c9a4ff'); }
  else if (kind === 'cutlass') { limb(c, 0, 2, 0, -4, 3, wood); P(c, [[-2, -4], [3, -4], [9, -16, 3, -28], [1, -16, -2, -4]]); fill(c, steel); }
  else if (kind === 'spear') { limb(c, 0, 14, 0, -26, 2.6, wood); P(c, [[-4, -25], [0, -39], [4, -25]]); fill(c, steel); }
  c.restore();
}
// p: walk phase 0..1, a: attack 0..1, back: seen from behind
function human(c, o, p, a, back) {
  const s = Math.sin(p * 6.283), bob = Math.abs(s) * 1.6, [coat, dark, trim] = o.col, skin = o.skin || trim, sw = a > 0 ? Math.sin(Math.min(1, a) * Math.PI) : 0, lean = sw * 3;
  limb(c, -4, -13, -4 + s * 5, -1 - Math.max(0, s) * 3, 5, dark); limb(c, 4, -13, 4 - s * 5, -1 - Math.max(0, -s) * 3, 5, dark);
  c.translate(lean, -bob); const armA = -.5 + (a > 0 ? -1.9 + 3.6 * Math.min(1, a * 1.3) : s * .35), hx = 11 + Math.sin(armA + 1) * 5, hy = -22 - Math.cos(armA + 1) * 6;
  const w = o.weapon, two = ['maul', 'hammer', 'launcher'].includes(w); if (back && w) weapon(c, w, hx, hy, armA + .5, o.glow, o.shine);
  limb(c, -9, -31, -12 + (two ? 12 : -s * 3), -20 + (two ? 2 : 0), 4.6, shade(coat, -.2));
  P(c, [[-10, -34], [0, -38, 10, -34], [11, -20], [10, -9], [0, -6, -10, -9], [-11, -20]]); fill(c, coat); clipShade(c, -13, -40, 9, 36);
  if (back) { P(c, [[-8, -34], [8, -34], [10, -8], [0, -4, -10, -8]]); fill(c, shade(coat, -.12), 1.2); } else { P(c, [[-3, -35], [3, -35], [2, -9], [-2, -9]]); fill(c, trim, 0); c.fillStyle = dark; c.fillRect(-10, -18, 20, 3.4); c.fillStyle = trim; c.fillRect(-2.4, -18.4, 5, 4.2); }
  if (o.skirt) { P(c, [[-10, -19], [10, -19], [14 + s, -3], [6, -1], [0, -3], [-6, -1], [-14 + s, -3]]); fill(c, shade(coat, -.1)); clipShade(c, -16, -20, 9, 20); if (!back) { P(c, [[-2.5, -18], [2.5, -18], [4, -3], [-4, -3]]); fill(c, trim, 0); } }
  if (o.plate && !back) { P(c, [[-9, -34], [0, -36, 9, -34], [9, -22], [0, -17], [-9, -22]]); fill(c, o.plate); c.strokeStyle = '#0004'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -35); c.lineTo(0, -18); c.stroke(); c.fillStyle = '#fff5'; c.fillRect(3, -33, 2.4, 9); }
  if (o.strap && !back) { limb(c, -8, -33, 8, -13, 2.6, o.strap); c.fillStyle = trim; for (let i = 1; i < 4; i++) c.fillRect(-9 + i * 4, -34 + i * 5, 2.4, 3); }
  if (o.armor) { dot(c, -9, -33, 5, 4, o.armor); dot(c, 9, -33, 5, 4, o.armor); }
  c.save(); c.translate(0, -43 + sw);
  dot(c, 0, 0, 7.4, 8, skin);
  if (!back) { c.fillStyle = o.eyes || INK; c.fillRect(1, -2, 2.2, 3); c.fillRect(-4, -2, 2.2, 3); }
  const h = o.head;
  if (h === 'beard') { if (!back) { P(c, [[-7, 0], [-6, 11, 0, 12], [6, 11, 7, 0], [0, 5]]); fill(c, '#6b2f1d', 1.3); } P(c, [[-8, -1], [-9, -10, 0, -10], [9, -10, 8, -1], [0, -5]]); fill(c, '#53616a'); c.fillStyle = '#fff4'; c.fillRect(1, -9, 3, 4); }
  else if (h === 'tricorn') { P(c, [[-14, -2], [-9, -8, -6, -11], [0, -15, 6, -11], [9, -8, 14, -2], [0, -7]]); fill(c, o.hat || '#23423f'); c.strokeStyle = trim; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-12, -3); c.quadraticCurveTo(0, -8, 12, -3); c.stroke(); }
  else if (h === 'hood') { P(c, [[-9, 7], [-12, -8, 0, -13], [12, -8, 9, 7], ...(back ? [] : [[6, 2], [6, -6, 0, -7], [-6, -6, -6, 2]])]); fill(c, shade(coat, -.08)); if (o.gem && !back) dot(c, 0, -9, 2.4, 2.8, o.gem, 1.2); }
  else if (h === 'helm') { P(c, [[-8, 6], [-9, -10, 0, -11], [9, -10, 8, 6]]); fill(c, o.metal || coat); if (o.metal) { c.fillStyle = '#fff5'; c.fillRect(-5, -9, 3, 5); } if (!back) { c.fillStyle = INK; c.fillRect(-5, -3, 10, 3); c.fillStyle = o.eyes || '#ffd27d'; c.fillRect(-3, -2.4, 2, 1.8); c.fillRect(2, -2.4, 2, 1.8); } P(c, [[-2, -10], [0, -18], [3, -10]]); fill(c, trim); }
  else if (h === 'rot') { c.fillStyle = dark; c.fillRect(-7, -9, 6, 4); c.fillRect(1, -10, 4, 3); if (!back) { c.fillStyle = INK; c.fillRect(-3, 3, 6, 2); } }
  else { P(c, [[-8, -1], [-8, -10, 0, -10], [8, -10, 8, -1], [0, -6]]); fill(c, o.hair || '#3a2a22', 1.2); }
  c.restore();
  if (!back) { limb(c, 9, -31, hx, hy, 4.6, coat); if (w) weapon(c, w, hx, hy, armA + .5, o.glow, o.shine); dot(c, hx, hy, 2.8, 2.8, skin, 1.2); } else limb(c, 9, -31, hx, hy, 4.6, coat);
}
function robe(c, o, p, a, back) {
  const [coat, dark, trim] = o.col, s = Math.sin(p * 6.283), up = a > 0 ? Math.sin(Math.min(1, a) * Math.PI) : 0; c.translate(0, -2 - Math.abs(s) * 1.4);
  P(c, [[-7, -34], [7, -34], [12, -8, 14 + s * 2, 0], [8, -3], [4, 1], [0, -3], [-4, 1], [-8, -3], [-14 + s * 2, 0], [-12, -8, -7, -34]]); fill(c, coat); clipShade(c, -16, -36, 12, 40);
  if (!back) { P(c, [[-2.5, -34], [2.5, -34], [4, -3], [-4, -3]]); fill(c, trim, 0); }
  limb(c, -7, -30, -15, -20 - up * 20, 5, coat); limb(c, 7, -30, 15, -20 - up * 20, 5, coat); dot(c, -15, -20 - up * 20, 2.8, 2.8, o.skin || trim, 1.2); dot(c, 15, -20 - up * 20, 2.8, 2.8, o.skin || trim, 1.2);
  if (o.weapon) weapon(c, o.weapon, 15, -20 - up * 20, .1 + up * .3, o.glow);
  dot(c, 0, -40, 6.6, 7.4, o.skin || INK); if (!back) { c.fillStyle = o.eyes || trim; c.fillRect(-3.6, -42, 2.2, 2.4); c.fillRect(1.4, -42, 2.2, 2.4); }
  if (o.mitre) { P(c, [[-8, -44], [-9, -58, 0, -68], [9, -58, 8, -44], [0, -47]]); fill(c, trim); c.fillStyle = coat; c.fillRect(-1.6, -62, 3.2, 14); c.fillRect(-5, -57, 10, 3); }
  else { P(c, [[-9, -32], [-12, -48, 0, -53], [12, -48, 9, -32], ...(back ? [] : [[6, -38], [6, -46, 0, -46], [-6, -46, -6, -38]])]); fill(c, shade(coat, -.1)); }
}
function crab(c, o, p, a) {
  const [sh, dark, trim] = o.col, s = Math.sin(p * 6.283), k = a > 0 ? Math.sin(Math.min(1, a) * Math.PI) : 0;
  for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const q = s * (i % 2 ? 2.5 : -2.5) * m; limb(c, m * 9, -10 + i * 2, m * (17 + i), -13 + i * 4 + q, 3, dark); limb(c, m * (17 + i), -13 + i * 4 + q, m * (20 + i), -1 + i * 1.5, 2.4, dark); }
  P(c, [[-17, -11], [-15, -24, 0, -25], [15, -24, 17, -11], [10, -3, 0, -3], [-10, -3, -17, -11]]); fill(c, sh); clipShade(c, -18, -11, 36, 10); c.fillStyle = shade(sh, .25); for (const [x, y] of [[-7, -19], [1, -21], [8, -17], [-2, -15]]) { c.beginPath(); c.ellipse(x, y, 2.4, 1.6, 0, 0, 7); c.fill(); }
  for (const m of [-1, 1]) { limb(c, m * 5, -21, m * 6, -28, 1.8, dark); dot(c, m * 6, -29, 2.5, 2.5, trim, 1.2); c.fillStyle = INK; c.fillRect(m * 6, -30, 1.6, 2); const x = m * 19, y = -19 - k * 11; limb(c, m * 13, -14, x, y, 4, sh); c.save(); c.translate(x, y); c.rotate(m * (.3 - k * .4)); dot(c, 0, -5, 6, 8, sh); P(c, [[-1.5, -14], [0, -4], [2.5 + k * 3, -14]]); fill(c, INK, 0); c.restore(); }
}
function bird(c, o, p, a) {
  const [w, g, b] = o.col, f = Math.sin(p * 12.566) * 12; c.translate(a > 0 ? a * 5 : 0, -24);
  P(c, [[-2, -2], [-14, -8 - f, -25, -3 - f], [-14, 2 - f * .3, -4, 4]]); fill(c, g); dot(c, 0, 0, 10, 6, w, 1.6, -.15); P(c, [[2, -2], [-4, -12 - f, -15, -9 - f], [-7, 1, 3, 4]]); fill(c, w); dot(c, 9, -5, 5, 4.6, w); P(c, [[13, -6], [21, -3], [13, -2]]); fill(c, b); c.fillStyle = '#b3202c'; c.fillRect(9, -7, 2.4, 2.4); P(c, [[-9, 0], [-17, 3], [-9, 4]]); fill(c, g);
}
function wisp(c, o, p, a) {
  const [m, d, h] = o.col, s = Math.sin(p * 6.283); c.translate(0, -24 + s * 2); const g = c.createRadialGradient(0, 0, 2, 0, 0, 22); g.addColorStop(0, m); g.addColorStop(1, 'transparent'); c.globalAlpha = .55; c.fillStyle = g; c.fillRect(-24, -24, 48, 48); c.globalAlpha = 1;
  P(c, [[-9, 1], [-10, -10, 0, -18 - a * 5], [10, -10, 9, 1], [6, 11, 3, 17 + s * 3], [1, 10], [-3, 15 - s * 3], [-5, 9, -9, 1]]); fill(c, m); dot(c, 0, 0, 5, 6, h, 0); c.fillStyle = d; c.fillRect(-4, -2, 2.6, 4); c.fillRect(1.6, -2, 2.6, 4);
}
function blob(c, o, p, a) {
  const [m, d, h] = o.col, s = Math.sin(p * 6.283) * 1.5 + a * 6; dot(c, -7, -2, 5, 3, d); dot(c, 7, -2, 5, 3, d); P(c, [[-15 - s, -11], [-15 - s, -32 - s, 0, -33 - s], [15 + s, -32 - s, 15 + s, -11], [10, -1, 0, -1], [-10, -1, -15 - s, -11]]); fill(c, m); clipShade(c, -24, -11, 48, 14);
  c.fillStyle = h; for (const [x, y, r] of [[-8, -22, 3], [6, -25, 2.4], [9, -13, 3.4], [-4, -10, 2]]) { c.beginPath(); c.arc(x, y, r + a * 1.4, 0, 7); c.fill(); } c.fillStyle = INK; c.fillRect(-5, -20, 3, 3); c.fillRect(3, -20, 3, 3); P(c, [[-5, -14], [0, -11 + a * 5, 6, -14], [0, -15]]); fill(c, INK, 0);
}
function eel(c, o, p, a) {
  const [m, d, h] = o.col, s = p * 6.283, r = a > 0 ? Math.sin(Math.min(1, a) * Math.PI) * 9 : 0, seg = []; for (let i = 0; i < 9; i++) seg.push([-20 + i * 3.6 + (i > 6 ? r * .5 : 0), -5 - (i > 4 ? (i - 4) ** 1.7 * 2 : 0) + Math.sin(s + i * .9) * 2.4]);
  c.lineCap = c.lineJoin = 'round'; for (const [w, col] of [[14, INK], [11, m]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); seg.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); } c.strokeStyle = h; c.lineWidth = 2; c.setLineDash([2, 5]); c.beginPath(); seg.forEach((q, i) => i ? c.lineTo(q[0], q[1] - 3) : c.moveTo(q[0], q[1] - 3)); c.stroke(); c.setLineDash([]);
  const [x, y] = seg[8]; P(c, [[x - 6, y - 7], [x + 9 + r, y - 9], [x + 15 + r, y - 3], [x + 5, y - 1]]); fill(c, m); P(c, [[x - 5, y + 1], [x + 12 + r, y + 3 + r * .5], [x + 3, y + 6]]); fill(c, d); c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { P(c, [[x + 5 + i * 3 + r, y - 2], [x + 6 + i * 3 + r, y + 2], [x + 7 + i * 3 + r, y - 2]]); c.fill(); } dot(c, x + 3, y - 6, 2.2, 2.2, h, 1);
}
function jelly(c, o, p, a) {
  const [m, d, h] = o.col, s = Math.sin(p * 6.283); c.translate(0, -24 + s * 2); c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = -10 + i * 4; c.strokeStyle = i % 2 ? d : m; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + s * 5, 7, x - s * 6, 13, x + Math.sin(p * 6.283 + i) * 4, 20 + (i % 3) * 2); c.stroke(); }
  P(c, [[-16, 0], [-17, -21 - a * 4, 0, -22 - a * 4], [17, -21 - a * 4, 16, 0], [11, 4, 8, 0], [4, 4, 0, 0], [-4, 4, -8, 0], [-11, 4, -16, 0]]); c.globalAlpha = .93; fill(c, m); c.globalAlpha = 1; clipShade(c, -18, -24, 9, 28, .16); dot(c, 0, -9, 6, 5, h, 0); c.fillStyle = d; c.fillRect(-4, -10, 2.4, 4); c.fillRect(2, -10, 2.4, 4); c.fillStyle = '#ffffff88'; c.beginPath(); c.ellipse(6, -15, 4, 2, .5, 0, 7); c.fill();
}
function imp(c, o, p, a) {
  const [m, d, h] = o.col, s = Math.sin(p * 6.283), k = a > 0 ? Math.sin(Math.min(1, a) * Math.PI) : 0; limb(c, -3, -8, -4 + s * 4, -1, 3.4, d); limb(c, 3, -8, 4 - s * 4, -1, 3.4, d); c.translate(0, -Math.abs(s) * 2); limb(c, -6, -14, -12, -12 - k * 12, 3, m); limb(c, 6, -14, 12, -12 - k * 12, 3, m); dot(c, 0, -14, 8, 8.5, m); dot(c, 0, -24, 7.5, 7, m);
  P(c, [[-6, -28], [-11, -37], [-2, -30]]); fill(c, d); P(c, [[6, -28], [11, -37], [2, -30]]); fill(c, d); dot(c, 0, -13, 4, 5, h, 0); c.fillStyle = h; c.fillRect(-4.6, -26, 3, 3.4); c.fillRect(1.8, -26, 3, 3.4); c.fillStyle = INK; c.fillRect(-3, -20.5, 6, 1.8);
}
function urchin(c, o, p, a) {
  const [m, d, h] = o.col, r = p * 1.05 + (a > 0 ? a * 3 : 0), k = a > 0 ? 1 + Math.sin(Math.min(1, a) * Math.PI) * .35 : 1; c.translate(0, -17); for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 14; i++) { const q = r + i / 14 * 6.283 + pass * .22, l = (pass ? 17 : 24) * k, x = Math.cos(q), y = Math.sin(q); P(c, [[x * 8 - y * 2.6, y * 8 + x * 2.6], [x * l, y * l], [x * 8 + y * 2.6, y * 8 - x * 2.6]]); fill(c, pass ? m : d, 1.2); }
  dot(c, 0, 0, 12, 11.5, m); c.fillStyle = shade(m, .28); for (const [x, y] of [[-5, -5], [2, -7], [-7, 1]]) { c.beginPath(); c.arc(x, y, 1.7, 0, 7); c.fill(); } dot(c, 3, 1, 5, 4.6, h, 1.2); c.fillStyle = INK; c.fillRect(3.4, -1.6, 2.4, 5);
}
function snail(c, o, p, a) {
  const [sh, dark, skin] = o.col, s = Math.sin(p * 6.283), k = a > 0 ? Math.sin(Math.min(1, a) * Math.PI) : 0; P(c, [[-21 - s, 0], [-14, -9], [8, -9], [13, -22 - k * 4], [21, -21 - k * 4], [21, -8, 17 + s, 0]]); fill(c, skin); clipShade(c, -24, -4, 48, 6);
  for (const x of [15, 20]) { limb(c, x, -21 - k * 4, x + 2 + s, -31 - k * 6, 1.8, skin); dot(c, x + 2 + s, -32 - k * 6, 2.4, 2.4, INK, 0); } dot(c, -4, -20, 16, 15.5, sh); clipShade(c, -22, -16, 34, 14); c.strokeStyle = dark; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 40; i++) { const q = i * .34, r = 13 - i * .32; const x = -4 + Math.cos(q) * r, y = -20 + Math.sin(q) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); for (const [x, y] of [[-14, -33], [-2, -37], [9, -31]]) { P(c, [[x - 3, y + 4], [x, y - 5], [x + 3, y + 4]]); fill(c, dark, 1.2); }
}
function angler(c, o, p, a) {
  const [m, d, h] = o.col, s = Math.sin(p * 6.283), k = a > 0 ? Math.sin(Math.min(1, a) * Math.PI) : 0; c.translate(k * 6, -24 + s * 2); P(c, [[-15, -2], [-28, -12 + s * 4], [-24, 0], [-28, 11 + s * 4]]); fill(c, d); P(c, [[-4, -13], [-10, -23], [6, -15]]); fill(c, d);
  P(c, [[-17, 0], [-12, -17, 6, -17], [20, -15, 20, -5 - k * 5], [8, -1], [19, 7 + k * 6], [6, 16, -5, 14], [-14, 11, -17, 0]]); fill(c, m); clipShade(c, -20, 3, 44, 16); P(c, [[20, -5 - k * 5], [8, -1], [19, 7 + k * 6], [12, 1]]); fill(c, '#4a1220', 0); c.fillStyle = '#fffbe8'; for (let i = 0; i < 4; i++) { const x = 9.5 + i * 3; P(c, [[x - 1.3, -2 - i * 1.1 - k * i], [x + .3, 3.5 - i * .4], [x + 1.6, -2.5 - i * 1.1 - k * i]]); c.fill(); P(c, [[x - 1.3, 1.5 + i * 1.5 + k * i], [x + .3, -2 + i * .8], [x + 1.6, 2 + i * 1.5 + k * i]]); c.fill(); }
  dot(c, 9, -10, 3.4, 3.4, '#fff', 1.2); c.fillStyle = INK; c.fillRect(9.5, -11.5, 2, 3); P(c, [[-6, 2], [-13, 9 + s * 3], [-2, 8]]); fill(c, d); c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(4, -16); c.quadraticCurveTo(14, -32, 24, -21 + s * 2); c.stroke(); const g = c.createRadialGradient(24, -19 + s * 2, 1, 24, -19 + s * 2, 11); g.addColorStop(0, h); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(12, -32, 26, 26); dot(c, 24, -19 + s * 2, 3.4, 3.4, h, 1);
}
function crystal(c, o, p, a) {
  const [m, d, h] = o.col, s = Math.sin(p * 6.283), k = a > 0 ? Math.sin(Math.min(1, a) * Math.PI) : 0; c.translate(0, -26 + s * 2.5); const shard = (x, y, w, l, r) => { c.save(); c.translate(x, y); c.rotate(r); P(c, [[0, -l], [w, -l * .3], [w * .7, l * .6], [0, l], [-w * .7, l * .6], [-w, -l * .3]]); fill(c, m); P(c, [[0, -l], [-w, -l * .3], [-w * .7, l * .6], [0, l]]); fill(c, d, 0); P(c, [[0, -l], [w * .35, -l * .2], [0, l * .5], [-w * .3, -l * .2]]); fill(c, h, 0); c.restore(); };
  for (const [x, y, w, l, r] of [[-15, 3, 4, 10, -.5], [15, 3, 4, 10, .5], [-9, 14, 3.5, 8, -.25], [9, 14, 3.5, 8, .25]]) shard(x * (1 + k * .5), y - s * 1.5 * Math.sign(x), w, l, r * (1 + k)); shard(0, 0, 10, 22, 0); dot(c, 0, -3, 4.5, 5.5, '#fff', 1.2); c.fillStyle = d; c.fillRect(-1, -6, 2.6, 6);
}
function wave(c, o, p, a) {
  const [m, d, h] = o.col, s = Math.sin(p * 6.283), k = a > 0 ? Math.sin(Math.min(1, a) * Math.PI) : 0; c.translate(k * 4, 0); P(c, [[-18, 1], [-20 + s * 2, -14, -10, -24], [-14, -40, 1, -46 - k * 4], [15, -48, 20 + k * 5, -34], [12, -39, 9, -32], [16, -18, 19, 1], [10, 5, 0, 2], [-10, 5, -18, 1]]); fill(c, m); clipShade(c, -22, -50, 14, 54, .2);
  c.strokeStyle = h; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -27); c.quadraticCurveTo(-13, -40, 1, -45 - k * 4); c.quadraticCurveTo(14, -47, 19 + k * 5, -35); c.stroke(); c.lineWidth = 2; c.globalAlpha = .7; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-13 + i * 3, -6 - i * 7 + s); c.quadraticCurveTo(-2, -2 - i * 7 - s * 2, 11 - i, -7 - i * 7 + s); c.stroke(); } c.globalAlpha = 1;
  limb(c, -9, -24, -19, -15 - k * 18, 5, d); limb(c, 9, -24, 20, -15 - k * 18, 5, m); for (const [x, y] of [[-19, -15 - k * 18], [20, -15 - k * 18]]) dot(c, x, y, 3.6, 3.6, h, 1.2); c.fillStyle = '#0d2836'; c.fillRect(-4, -34, 3, 4.5); c.fillRect(3, -34, 3, 4.5); c.fillStyle = '#fff'; for (const [x, y] of [[-7, -44], [8, -50], [16, -44]]) { c.beginPath(); c.arc(x + s, y - k * 4, 1.7, 0, 7); c.fill(); }
}
function serpent(c, o, p, a) {
  const [m, d, h] = o.col, s = Math.sin(p * 6.283), k = a > 0 ? Math.sin(Math.min(1, a) * Math.PI) : 0, pt = t => [-16 + Math.sin(t * 4.2) * 17 + t * 14 + k * t * 8, -6 - t * 44 + Math.sin(p * 6.283 + t * 4) * 2 + k * t * 7]; dot(c, -15, -3, 15, 7, d); dot(c, 11, -2, 12, 6, d);
  c.lineCap = c.lineJoin = 'round'; for (const [w0, w1, col] of [[21, 13, INK], [18, 10, m]]) for (let i = 0; i < 16; i++) { const [x1, y1] = pt(i / 16), [x2, y2] = pt((i + 1) / 16); c.strokeStyle = col; c.lineWidth = w0 + (w1 - w0) * i / 16; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  for (let i = 1; i < 14; i += 2) { const [x, y] = pt(i / 16); P(c, [[x - 9, y + 3], [x - 15, y - 8 - s], [x - 5, y - 4]]); fill(c, d, 1.1); c.fillStyle = h; c.beginPath(); c.arc(x + 3, y, 1.7, 0, 7); c.fill(); }
  const [x, y] = pt(1); P(c, [[x - 11, y + 5], [x - 13, y - 9, x - 2, y - 13], [x + 13, y - 13, x + 21, y - 4 - k * 3], [x + 10, y + 1], [x - 2, y + 5]]); fill(c, '#e6dfcc'); P(c, [[x - 6, y + 4], [x + 5, y + 4 + k * 4, x + 17, y + 3 + k * 9], [x + 6, y + 10 + k * 7], [x - 6, y + 9]]); fill(c, '#cfc6ae'); c.fillStyle = INK; for (let i = 0; i < 4; i++) { P(c, [[x + 4 + i * 4, y - 1 - i * .6], [x + 5.5 + i * 4, y + 4], [x + 7 + i * 4, y - 1.4 - i * .6]]); c.fillStyle = '#fff'; c.fill(); }
  dot(c, x + 3, y - 6, 3.6, 3.2, INK, 0); dot(c, x + 3.4, y - 6, 1.9, 1.9, h, 0); for (const [a1, l] of [[-2.5, 17], [-2.1, 13]]) { P(c, [[x - 7, y - 7], [x - 7 + Math.cos(a1) * l, y - 7 + Math.sin(a1) * l], [x - 2, y - 11]]); fill(c, '#e6dfcc'); }
}
const BODY = { serpent, urchin, snail, angler, crystal, wave, human, robe, crab, bird, wisp, blob, eel, jelly, imp };
export function lookOf(type, def) {
  const heads = { husk: 'rot', deckhand: 'rot', netter: 'tricorn', knight: 'helm', smith: 'helm', morrow: 'tricorn', crucible: 'helm', shade: 'rot' };
  return { body: def.body, col: def.col, weapon: def.weapon, head: heads[type], mitre: type === 'bishop', armor: ['knight', 'crucible'].includes(type) ? def.col[1] : null, skin: { siren: '#9fd6c4', shade: '#efe6ff', seer: '#f3f1ee', acolyte: '#0f1830', bishop: '#b8c9c4', morrow: '#9fb8a6', netter: '#a5b68a' }[type], eyes: { siren: '#ffe27a', shade: '#ff5fb4', husk: '#7ce8de', deckhand: '#e6f79a', netter: '#e6f79a', morrow: '#ff6a55', acolyte: '#8fd8f2', bishop: '#ff6a55', seer: '#a3203b' }[type], hat: type === 'morrow' ? '#31182b' : '#3f4a33' };
}
const HEAD = { breaker: 'beard', harpooner: 'tricorn', tidecaller: 'hood' };
const METAL = ['#8d7a64', '#8d9aa0', '#c79a4c', '#8fc7cf'], GLOW = [null, '#86b6ff', '#ffd65a', '#ff8a4c'];
// code comes from gearCode() in items.js, or is just a weapon name
export function playerLook(cls, look, code) {
  const [wep, rar, body, bt, helm, ht] = String(code || '').split('.'), coat = body === 'bodyE' ? hexShade(look.coat, -.18) : look.coat;
  return { body: 'human', col: [coat, shade(coat, -.5), look.trim], skin: look.skin, head: helm === 'helmA' ? 'helm' : helm === 'helmW' ? 'hood' : HEAD[cls], metal: helm === 'helmA' ? METAL[ht] || METAL[1] : null, gem: helm === 'helmW' ? METAL[ht] || METAL[1] : null, weapon: /^[a-z]+$/.test(wep) ? wep : null, shine: GLOW[rar] || null, plate: body === 'bodyA' ? METAL[bt] || METAL[1] : null, strap: body === 'bodyE' ? METAL[bt] || METAL[0] : null, skirt: body === 'bodyW', armor: body === 'bodyA' ? METAL[bt] || METAL[1] : cls === 'breaker' && !body ? '#7f8d94' : null };
}
const hexShade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
export const npcLook = n => ({ body: n.k === 'keeper' ? 'robe' : 'human', col: [n.look.coat, shade(n.look.coat, -.45), n.look.trim], skin: n.look.skin, head: null, weapon: null });

// key must identify the look; frame 0-7 walk, 8-13 attack
export function sprite(key, look, frame, back, tint, big = 1) {
  const k = `${key}|${frame}|${back ? 1 : 0}|${tint || ''}`; let s = cache.get(k); if (s) return s;
  const W = Math.ceil(76 * big), H = Math.ceil(86 * big), cv = document.createElement('canvas'); cv.width = W * RES; cv.height = H * RES; const c = cv.getContext('2d'); c.scale(RES, RES); c.translate(W / 2, H - 9 * big); c.scale(big, big); c.save();
  const atk = frame >= 8; BODY[look.body](c, look, atk ? 0 : frame / 8, atk ? (frame - 7) / 6 : 0, back); c.restore();
  if (tint) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = { hit: 'rgba(255,255,255,.75)', cold: 'rgba(110,190,240,.42)', fire: 'rgba(255,120,50,.32)', rare: 'rgba(255,214,90,.2)', champ: 'rgba(120,160,255,.22)' }[tint]; c.fillRect(0, 0, cv.width, cv.height); }
  if (cache.size > 900) cache.delete(cache.keys().next().value);
  s = { cv, w: W, h: H, ox: W / 2, oy: H - 9 * big }; cache.set(k, s); return s;
}

// ---------- tiles and props ----------
export const SETS = {
  quay:    { amb: [14, 30, 44, .5], floor: ['#8a6a4a', '#7e6043', '#93724f'], line: '#5a412c', style: 'plank', top: '#6b8791', l: '#40565f', r: '#526b75', h: 30, pool: ['#1f5a66', '#2c7480'], void: '#123640' },
  flats:   { amb: [18, 44, 58, .34], floor: ['#d8d1c0', '#cfc7b5', '#e0dacb'], line: '#b3a994', style: 'crack', top: '#bfb5a2', l: '#7d7468', r: '#9a9082', h: 34, pool: ['#5fa7a6', '#7fc0bb'], void: '#35565b' },
  wreck:   { amb: [10, 26, 30, .52], floor: ['#5d6b55', '#566450', '#64725b'], line: '#454f3e', style: 'moss', top: '#7a5c40', l: '#3e2c20', r: '#5b422f', h: 50, pool: ['#20484a', '#2b5b5a'], void: '#17231f' },
  chapel:  { amb: [10, 14, 34, .62], floor: ['#6c7488', '#646c80', '#747c90'], line: '#4a5063', style: 'slab', top: '#8b93a6', l: '#3d4358', r: '#575e74', h: 54, pool: ['#183b56', '#21506f'], void: '#0d1020' },
  crypt:   { amb: [4, 18, 16, .66], floor: ['#4c5f55', '#46584f', '#53665b'], line: '#33433b', style: 'slab', top: '#647a6d', l: '#24352d', r: '#374d42', h: 50, pool: ['#1f4a33', '#2c6243'], void: '#08120f' },
  foundry: { amb: [30, 8, 16, .58], floor: ['#77504e', '#6e4947', '#805856'], line: '#4c2f31', style: 'slab', top: '#a8615a', l: '#4a2229', r: '#6e353a', h: 50, pool: ['#d1522c', '#ff9a4a'], void: '#1a0a10' },
  throne:  { amb: [8, 8, 34, .64], floor: ['#535a8a', '#4c5380', '#5b6294'], line: '#383e66', style: 'slab', top: '#8f98cc', l: '#2a2f5a', r: '#414880', h: 56, pool: ['#131a3e', '#273072'], void: '#070920' },
  shelf:   { amb: [8, 34, 46, .46], floor: ['#a9ab8c', '#9da184', '#b3b496'], line: '#7f8a72', style: 'ripple', top: '#7f9a90', l: '#3a544f', r: '#54716a', h: 38, pool: ['#2b7f88', '#6cc4c0'], void: '#12383f' },
  glass:   { amb: [38, 12, 48, .48], floor: ['#b79fc4', '#ab93ba', '#c3abce'], line: '#8a6f9e', style: 'facet', top: '#f0c3e4', l: '#7d4f94', r: '#a874b4', h: 44, pool: ['#5a3f8a', '#a583d8'], void: '#2a1638' },
  brink:   { amb: [4, 22, 42, .6], floor: ['#4d7284', '#46697b', '#567c8e'], line: '#2f4d5e', style: 'slab', top: '#8fc0cc', l: '#1d3f54', r: '#2f5b72', h: 56, pool: ['#1a6a8c', '#58b8cf'], void: '#04202e' },
};
export function drawFloorTile(c, set, x, y, n, pool, edge) {
  const S = SETS[set], X = (x - y) * 32, Y = (x + y) * 16; c.beginPath(); c.moveTo(X, Y - .7); c.lineTo(X + 32.8, Y + 16); c.lineTo(X, Y + 32.7); c.lineTo(X - 32.8, Y + 16); c.closePath();
  if (pool) { c.fillStyle = S.pool[0]; c.fill(); c.strokeStyle = S.pool[1]; c.lineWidth = 1.5; c.globalAlpha = .6; for (let i = 0; i < 2; i++) { const o = (n * 7 + i * 11) % 14; c.beginPath(); c.moveTo(X - 14 + o, Y + 11 + i * 9); c.quadraticCurveTo(X - 4 + o, Y + 7 + i * 9, X + 6 + o, Y + 11 + i * 9); c.stroke(); } c.globalAlpha = 1; if (edge) { c.strokeStyle = S.line; c.lineWidth = 3; c.beginPath(); if (edge & 1) { c.moveTo(X - 32, Y + 16); c.lineTo(X, Y); } if (edge & 2) { c.moveTo(X, Y); c.lineTo(X + 32, Y + 16); } c.stroke(); } return; }
  c.fillStyle = S.floor[n % 3]; c.fill(); c.strokeStyle = S.line; c.lineWidth = 1; const st = S.style;
  if (st === 'plank') { c.globalAlpha = .8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(X - i * 8, Y + i * 4); c.lineTo(X + 32 - i * 8, Y + 16 + i * 4); c.stroke(); } if (n % 4 === 0) { c.beginPath(); c.moveTo(X + 12, Y + 6); c.lineTo(X + 4, Y + 10); c.stroke(); } }
  else if (st === 'slab') { c.globalAlpha = .75; c.stroke(); c.globalAlpha = .28; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(X - 29, Y + 16); c.lineTo(X, Y + 1.6); c.stroke(); if (n % 5 === 0) { c.strokeStyle = S.line; c.globalAlpha = .8; c.beginPath(); c.moveTo(X - 10, Y + 14); c.lineTo(X - 2, Y + 18); c.lineTo(X + 3, Y + 15); c.lineTo(X + 11, Y + 20); c.stroke(); } }
  else if (st === 'ripple') { c.globalAlpha = .6; for (let i = 0; i < 3; i++) { const y = Y + 8 + i * 7 + n % 3; c.beginPath(); c.moveTo(X - 14 + i * 2, y); c.quadraticCurveTo(X - 6, y - 4, X + 1, y); c.quadraticCurveTo(X + 8, y + 4, X + 15 - i * 2, y); c.stroke(); } if (n % 7 === 0) { c.globalAlpha = .5; c.fillStyle = '#5fb0b0'; c.beginPath(); c.ellipse(X, Y + 16, 13, 5.5, 0, 0, 7); c.fill(); c.globalAlpha = .7; c.fillStyle = '#d8f4ee'; c.fillRect(X - 6, Y + 13, 7, 1.5); } }
  else if (st === 'facet') { const q = (n % 5 - 2) * 5; c.globalAlpha = .5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + q, Y + 16); c.lineTo(X - 32, Y + 16); c.moveTo(X + q, Y + 16); c.lineTo(X + 32, Y + 16); c.moveTo(X + q, Y + 16); c.lineTo(X, Y + 32); c.stroke(); c.globalAlpha = .16; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 32, Y + 16); c.lineTo(X + q, Y + 16); c.closePath(); c.fill(); c.fillStyle = '#5b2f78'; c.beginPath(); c.moveTo(X - 32, Y + 16); c.lineTo(X + q, Y + 16); c.lineTo(X, Y + 32); c.closePath(); c.fill(); }
  else if (st === 'crack') { if (n % 3 === 0) { c.globalAlpha = .55; c.beginPath(); c.moveTo(X - 18, Y + 14); c.lineTo(X - 5, Y + 17); c.lineTo(X + 2, Y + 9); c.moveTo(X - 5, Y + 17); c.lineTo(X + 4, Y + 24); c.lineTo(X + 19, Y + 19); c.stroke(); } if (n % 11 === 0) { c.globalAlpha = .8; c.fillStyle = '#f6f2e8'; c.beginPath(); c.ellipse(X + 4, Y + 16, 9, 4, 0, 0, 7); c.fill(); } }
  else { c.globalAlpha = .7; c.strokeStyle = n % 2 ? '#78875f' : S.line; for (let i = 0; i < 3; i++) { const o = (n * 13 + i * 17) % 34 - 17, q = 9 + (n * 5 + i * 7) % 14; c.beginPath(); c.moveTo(X + o, Y + q + 4); c.lineTo(X + o + 1, Y + q); c.moveTo(X + o + 3, Y + q + 4); c.lineTo(X + o + 5, Y + q); c.stroke(); } }
  c.globalAlpha = 1;
}
export function wallSprite(set, v) {
  const k = `w|${set}|${v}`; if (cache.has(k)) return cache.get(k); const S = SETS[set], H = S.h + (v % 3) * (['flats', 'wreck', 'shelf', 'glass'].includes(set) ? 7 : 0), cv = document.createElement('canvas'); cv.width = 68 * RES; cv.height = (H + 36) * RES; const c = cv.getContext('2d'); c.scale(RES, RES); c.translate(34, 1); const raw = ['flats', 'wreck', 'shelf', 'glass'].includes(set), j = raw ? (v * 5) % 6 - 3 : 0;
  P(c, [[-32.5, 16], [0, 32.5], [0, 32.5 + H], [-32.5, 16 + H]]); fill(c, S.l, 0); P(c, [[32.5, 16], [0, 32.5], [0, 32.5 + H], [32.5, 16 + H]]); fill(c, S.r, 0); P(c, [[0, j * .3], [32.5, 16], [0, 32.5 + j * .4], [-32.5, 16]]); fill(c, S.top, 0); c.strokeStyle = '#0003'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 32); c.lineTo(0, 32 + H); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-32, 16); c.lineTo(0, 32); c.lineTo(32, 16); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.26)'; c.lineWidth = 1.2; c.beginPath();
  if (set === 'wreck' || set === 'quay') for (let i = 1; i < 4; i++) { const x = i * 8; c.moveTo(-x, 32 - x / 2); c.lineTo(-x, 32 - x / 2 + H); c.moveTo(x, 32 - x / 2); c.lineTo(x, 32 - x / 2 + H); }
  else if (raw) { c.moveTo(-26, 24); c.lineTo(-18, 24 + H * .4); c.lineTo(-22, 20 + H); c.moveTo(20, 24); c.lineTo(12, 30 + H * .5); c.lineTo(17, 24 + H); }
  else for (let i = 1; i * 13 < H; i++) { const y = i * 13; c.moveTo(-32, 16 + y); c.lineTo(0, 32 + y); c.lineTo(32, 16 + y); const o = i % 2 ? 11 : 21; c.moveTo(-o, 32 - o / 2 + y); c.lineTo(-o, 32 - o / 2 + y - 13); c.moveTo(o, 32 - o / 2 + y); c.lineTo(o, 32 - o / 2 + y - 13); }
  c.stroke(); if (v === 2 && !raw) { c.globalAlpha = .8; P(c, [[8, 34], [22, 27], [22, 38], [18, 52, 14, 44], [11, 58, 8, 40]]); fill(c, { chapel: '#8c1f36', crypt: '#4c8a4d', foundry: '#ff8a4c', throne: '#c9d4ff', brink: '#58b8cf' }[set] || '#555', 0); }
  const s = { cv, w: 68, h: H + 36, ox: 34, oy: H + 1, H }; cache.set(k, s); return s;
}
const PD = {
  shrine: (c, v) => { const used = v & 1, col = used ? '#5c6a70' : Object.values(SHRINES)[v >> 1]?.col || '#fff'; dot(c, 0, 2, 17, 8, '#5a6266'); dot(c, 0, -2, 12, 6, '#7b858a'); for (const m of [-1, 1]) { P(c, [[m * 4, -2], [m * 17, -16, m * 13, -44], [m * 11, -56, m * 3, -60], [m * 9, -46, m * 8, -34], [m * 9, -16, m * 9, -3]]); fill(c, used ? '#b3ac9c' : '#efe7d3'); } limb(c, -11, -22, 11, -22, 2.6, used ? '#b3ac9c' : '#efe7d3'); dot(c, 0, -34, used ? 4 : 6.5, used ? 4 : 7.5, col); if (!used) { c.fillStyle = '#fff'; c.beginPath(); c.arc(-2, -37, 1.8, 0, 7); c.fill(); } },
  tubes: (c, v) => { for (const [x, y, h, r] of [[-9, -1, 20, 5], [8, -2, 26, 5.5], [0, 3, 15 + v * 2, 6]]) { const col = ['#d9a24f', '#cf7f5a', '#b98fc0', '#d9a24f'][v]; P(c, [[x - r * .7, y], [x - r, y - h], [x + r, y - h], [x + r * .7, y], [x, y + 3]]); fill(c, col); clipShade(c, x - r, y - h, r, h + 4); dot(c, x, y - h, r, r * .5, shade(col, .25)); dot(c, x, y - h, r * .6, r * .28, '#3b2230', 0); } }, starfish: (c, v) => { c.save(); c.scale(1, .55); c.rotate(v); const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 12, q = i / 10 * 6.283; pts.push([Math.cos(q) * r, Math.sin(q) * r]); } P(c, pts); fill(c, ['#ff8f6b', '#e9b64f', '#d86a8f', '#ff8f6b'][v]); c.restore(); },
  shard: (c, v) => { for (const [x, l, w, r] of [[-9, 26, 5, -.3], [9, 22 + v * 2, 5, .35], [0, 44 - v * 3, 8, .04]]) { c.save(); c.translate(x, 2); c.rotate(r); P(c, [[-w, 0], [-w, -l * .75], [0, -l], [w, -l * .7], [w, 0], [0, 4]]); fill(c, '#e9a3d8'); P(c, [[-w, 0], [-w, -l * .75], [0, -l], [-w * .1, 3]]); fill(c, '#9a5bb0', 0); P(c, [[w * .3, -l * .1], [w * .3, -l * .7], [w * .7, -l * .64], [w * .7, -l * .15]]); fill(c, '#fff0fb', 0); c.restore(); } }, bell: (c) => { P(c, [[-19, 2], [-15, -8, -12, -24], [-10, -37, 0, -38], [10, -37, 12, -24], [15, -8, 19, 2], [0, 10, -19, 2]]); fill(c, '#7f9a72'); clipShade(c, -20, -40, 14, 50); c.strokeStyle = '#4c6650'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-15, -8); c.quadraticCurveTo(0, -1, 15, -8); c.moveTo(-12, -25); c.quadraticCurveTo(0, -19, 12, -25); c.stroke(); dot(c, 0, -40, 4, 4, '#7f9a72'); limb(c, 3, -18, 7, -2, 1.6, '#2f4336'); },
  rock: (c, v) => { P(c, [[-15, 2], [-17, -9, -7, -17 - v * 3], [4, -23 - v * 3], [15, -9], [15, 3], [0, 8]]); fill(c, '#a59b8b'); clipShade(c, -18, -30, 14, 40); }, salt: (c) => { P(c, [[-16, 3], [-6, -8, 2, -10], [12, -5, 17, 4], [0, 9]]); fill(c, '#f3efe6', 0); },
  bones: (c) => { for (let i = 0; i < 4; i++) { c.strokeStyle = '#efe7d3'; c.lineWidth = 2.4; c.beginPath(); c.arc(-9 + i * 6, 2, 7 - i, 3.4, 6.1); c.stroke(); } dot(c, 14, 0, 5, 4.4, '#efe7d3', 1.2); c.fillStyle = INK; c.fillRect(13, -1, 2, 2); }, anchor: (c) => { limb(c, 0, 2, 0, -34, 4, '#5c6a70'); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.arc(0, -10, 14, .3, 2.84); c.stroke(); c.strokeStyle = '#5c6a70'; c.lineWidth = 4.4; c.stroke(); limb(c, -9, -28, 9, -28, 3.4, '#5c6a70'); dot(c, 0, -38, 4, 4, '#5c6a70'); },
  boat: (c) => { P(c, [[-34, -14], [-24, 8, 0, 9], [24, 8, 34, -14], [0, -4]]); fill(c, '#6b4a33'); clipShade(c, -34, -2, 68, 14); P(c, [[-34, -14], [0, -24, 34, -14], [0, -4]]); fill(c, '#3b281d'); limb(c, -14, -16, -14, -7, 2.4, '#94704e'); limb(c, 10, -17, 10, -6, 2.4, '#94704e'); }, mast: (c, v) => { limb(c, 0, 2, v * 2 - 3, -92, 7, '#6d5039'); limb(c, -22, -66, 20, -72, 4, '#5a412e'); P(c, [[-20, -64], [16, -69], [10, -46, 14, -34], [2, -42], [-8, -34], [-14, -48, -20, -64]]); fill(c, '#a99e86'); },
  crate: (c, v) => { P(c, [[-16, -8], [0, 0], [0, 0 - 0], [0, 8], [-16, 0]]); P(c, [[-17, -18], [0, -10], [0, 8], [-17, 0]]); fill(c, '#6e4f34'); P(c, [[17, -18], [0, -10], [0, 8], [17, 0]]); fill(c, '#8b6642'); P(c, [[0, -27], [17, -18], [0, -10], [-17, -18]]); fill(c, '#a87f55'); if (v & 1) { c.strokeStyle = '#4b3420'; c.lineWidth = 2; c.beginPath(); c.moveTo(3, -8); c.lineTo(14, 0); c.stroke(); } }, planks: (c) => { limb(c, -16, 2, 10, -4, 4, '#77573c'); limb(c, -8, 5, 15, 3, 4, '#654831'); }, rope: (c) => { for (let i = 0; i < 3; i++) { c.strokeStyle = i % 2 ? '#c9ad7d' : '#a98d60'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -i * 2.6, 10, 5, 0, 0, 7); c.stroke(); } },
  pillar: (c) => { dot(c, 0, 0, 15, 8, '#5a6176'); P(c, [[-10, -1], [-9, -58], [9, -58], [10, -1], [0, 4]]); fill(c, '#8f97ab'); clipShade(c, -12, -60, 9, 66); dot(c, 0, -60, 13, 6.5, '#a8b0c4'); }, candles: (c) => { for (const [x, y, h] of [[-7, 0, 10], [0, 3, 15], [7, 0, 8]]) { c.fillStyle = '#f0e6cc'; c.fillRect(x - 2, y - h, 4, h); P(c, [[x - 2.4, y - h], [x, y - h - 8], [x + 2.4, y - h]]); fill(c, '#ffc65c', 0); } }, pew: (c) => { P(c, [[-20, -6], [16, -22], [16, -8], [-20, 8]]); fill(c, '#5b4030'); P(c, [[-20, -6], [16, -22], [20, -18], [-16, -2]]); fill(c, '#7d5a42'); },
  kelp: (c, v) => { for (let i = 0; i < 4; i++) { const x = -9 + i * 6; c.strokeStyle = i % 2 ? '#3f7d4a' : '#2f6240'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 3); c.bezierCurveTo(x + 7, -10, x - 8, -20, x + 3, -30 - (v + i) % 3 * 6); c.stroke(); } }, coffin: (c) => { P(c, [[-20, -4], [-8, -14], [20, -4], [14, 8], [-2, 9]]); fill(c, '#4a5a52'); P(c, [[-20, -12], [-8, -21], [20, -12], [14, -1], [-2, 1]]); fill(c, '#718579'); }, glow: (c) => { for (const [x, y, r] of [[-6, 0, 4], [3, 2, 6], [9, -2, 3]]) { limb(c, x, y, x, y - r * 2, 2.4, '#d7e8d0'); dot(c, x, y - r * 2, r, r * .7, '#7dffc0', 1.2); } },
  vent: (c) => { dot(c, 0, 0, 14, 7, '#3b1a1d'); dot(c, 0, 0, 9, 4.4, '#ff8a3c', 0); dot(c, 0, 0, 5, 2.4, '#ffe08a', 0); }, coral: (c, v) => { const col = ['#e0604f', '#d98a6a', '#b7466a', '#e9a27d'][v]; for (const [a, l] of [[-.7, 22], [-.15, 32], [.4, 26], [.9, 17]]) { const x = Math.sin(a) * l, y = -Math.cos(a) * l; limb(c, 0, 1, x, y, 5, col); limb(c, x * .6, y * .6, x * .6 + 7, y * .6 - 8, 3.6, col); } }, anvil: (c) => { P(c, [[-7, 3], [-4, -8], [4, -8], [7, 3]]); fill(c, '#3b4147'); P(c, [[-18, -16], [15, -18], [15, -9], [-8, -8]]); fill(c, '#5f6a72'); }, pearl: (c) => { P(c, [[-17, 0], [-13, 9, 0, 9], [13, 9, 17, 0], [0, 4]]); fill(c, '#7a83bd'); dot(c, 0, -5, 8, 8, '#f4f0ff'); c.fillStyle = '#fff'; c.fillRect(1, -10, 3, 3); P(c, [[-17, -4], [-14, -25, 0, -26], [14, -25, 17, -4], [9, -17, 0, -17], [-9, -17, -17, -4]]); fill(c, '#a6aee0'); },
  lamp: (c) => { limb(c, 0, 2, 0, -46, 3.4, '#3c4a50'); limb(c, 0, -46, 9, -48, 3, '#3c4a50'); P(c, [[4, -44], [14, -44], [12, -32], [6, -32]]); fill(c, '#ffd98a'); P(c, [[3, -44], [9, -51], [15, -44]]); fill(c, '#3c4a50'); }, chest: (c, v) => { const big = v & 2, o = v & 1, hex = v & 4; c.scale(big ? 1.3 : 1, big ? 1.3 : 1); P(c, [[-15, -12], [15, -12], [15, 3], [-15, 3]]); fill(c, hex ? '#43305e' : big ? '#8c1f36' : '#7a5535'); if (o) { P(c, [[-15, -12], [-12, -26], [12, -26], [15, -12]]); fill(c, '#3b281d'); } else { P(c, [[-15, -12], [-14, -22, 0, -22], [14, -22, 15, -12]]); fill(c, hex ? '#5d4384' : big ? '#a83347' : '#94704e'); c.fillStyle = '#ffd98a'; c.fillRect(-3, -14, 6, 7); } c.fillStyle = hex ? '#c07bff' : big ? '#ffd98a' : '#59656c'; c.fillRect(-15, -3, 30, 2.6); if (hex) { c.strokeStyle = '#c07bff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-15, -11); c.lineTo(15, 2); c.moveTo(15, -11); c.lineTo(-15, 2); c.stroke(); } },
  bench: (c) => { P(c, [[-24, -16], [16, -24], [24, -16], [-16, -8]]); fill(c, '#94704e'); limb(c, -15, -8, -15, 5, 4, '#5b4030'); limb(c, 21, -15, 21, -2, 4, '#5b4030'); weapon(c, 'maul', -4, -14, 1.2); dot(c, 12, -20, 4, 4, '#aef3ee'); }, stash: (c) => { P(c, [[-18, -40], [18, -40], [18, 3], [-18, 3]]); fill(c, '#40565f'); clipShade(c, -20, -42, 12, 48); c.fillStyle = '#ffd98a'; c.fillRect(8, -20, 4, 6); c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(-14, -36, 28, 34); }, way: (c) => { dot(c, 0, 0, 26, 13, '#2c4f55'); dot(c, 0, -1, 20, 10, '#73c9c2'); P(c, [[0, -9], [4, -1], [0, 7], [-4, -1]]); fill(c, '#efe9dc', 1); P(c, [[-15, -1], [0, -3.5], [15, -1], [0, 1.5]]); fill(c, '#ff6a55', 1); }, exit: (c) => { dot(c, 0, 0, 28, 14, '#0d2226'); P(c, [[-20, 0], [-22, -58, 0, -66], [22, -58, 20, 0], [0, 8]]); const g = c.createLinearGradient(0, -66, 0, 6); g.addColorStop(0, '#aef3ee'); g.addColorStop(1, '#2f8f8a'); c.globalAlpha = .82; fill(c, g); c.globalAlpha = 1; },
};
export function prop(k, v = 0) { const key = `p|${k}|${v}`; if (cache.has(key)) return cache.get(key); const cv = document.createElement('canvas'); cv.width = 90 * RES; cv.height = 126 * RES; const c = cv.getContext('2d'); c.scale(RES, RES); c.translate(45, 108); (PD[k] || PD.rock)(c, v); const s = { cv, w: 90, h: 126, ox: 45, oy: 108 }; cache.set(key, s); return s; }
