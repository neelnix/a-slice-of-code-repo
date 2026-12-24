// The Patchwork, drawn: four kinds of cloth, the stitches that hold them together, and the scissors.
import { CELLS, ROOM, WIDE, corner, mid } from '../core/quilt.js';
const iso = (x, y) => [(x - y) * 32, (x + y) * 16], INK = '#141a1f', C = Math.cos, S = Math.sin, TAU = Math.PI * 2;
export const QUILTSET = { amb: [22, 24, 52, .36], floor: ['#efe4cc', '#ece0c6', '#f2e8d2'], line: '#d8c8a6', style: 'weave', top: '#d9b07c', l: '#8e2f45', r: '#b5405a', h: 30, pool: ['#1d3d63', '#3b6a96'], void: '#16304f' };
export const weaveFloor = () => {};
// Reels of thread: wood at both ends, and somebody has already used some.
export function reelWall(c, H, v) {
  const band = (s, y, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 32 + y); c.lineTo(32 * s, 16 + y); c.lineTo(32 * s, 16 + y + h); c.lineTo(0, 32 + y + h); c.fill(); }, [a, b] = [['#c8324a', '#8e2036'], ['#e0a93a', '#a8741c'], ['#3f8f86', '#27635f'], ['#7a5fae', '#51407a']][v % 4];
  for (const s of [-1, 1]) { band(s, 0, H, s < 0 ? b : a); c.strokeStyle = s < 0 ? '#0003' : '#ffffff44'; c.lineWidth = 1.3; c.beginPath(); for (let y = 8; y < H - 5; y += 3.4) { c.moveTo(0, 32 + y + 1.6); c.lineTo(32 * s, 16 + y); } c.stroke(); band(s, 0, 5, s < 0 ? '#a47a4a' : '#c99c64'); band(s, H - 5, 5, s < 0 ? '#8f683e' : '#b98b55'); } c.beginPath();
}
// ground, then the two colours of the pattern, and the thread it is sewn with
export const DYE = [['#e9d9c6', '#c8423f', '#f6ecdc'], ['#dfe6e6', '#2f6a94', '#f4f7f2'], ['#e8c25a', '#fff4cf', '#7a4a1c'], ['#b9cfa2', '#3f7a4c', '#f3f6df']];
const T = 64, sheets = {};
function sheet(i) {
  if (sheets[i]) return sheets[i]; const cv = document.createElement('canvas'), c = cv.getContext('2d'), [g, a] = DYE[i]; cv.width = cv.height = T; c.fillStyle = g; c.fillRect(0, 0, T, T); c.fillStyle = a;
  if (i === 0) { c.globalAlpha = .5; c.fillRect(0, 0, T / 2, T); c.fillRect(0, 0, T, T / 2); }
  else if (i === 1) { c.globalAlpha = .85; c.fillRect(0, 0, 14, T); c.fillRect(24, 0, 3, T); c.fillRect(32, 0, 14, T); c.fillRect(56, 0, 3, T); }
  else if (i === 2) for (const [x, y] of [[16, 16], [48, 48]]) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
  else for (const [x, y, q] of [[17, 17, .7], [49, 47, -.7], [47, 14, 2.4], [14, 48, 1.8]]) { c.save(); c.translate(x, y); c.rotate(q); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 9); c.quadraticCurveTo(s * 12, 3, 0, -11); c.fill(); } c.strokeStyle = g; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 7); c.lineTo(0, -8); c.stroke(); c.restore(); }
  return sheets[i] = cv;
}
// One sign for each kind of room, on a square of 32. The page uses the same ones.
export const SIGN = {
  crowd: 'M8 13a4 4 0 1 1 8 0 4 4 0 0 1-8 0zM17 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0zM5 27c0-6 3-9 7-9s7 3 7 9zM20 23c1-4-1-7-3-8 6-3 12 0 12 8z', leader: 'M4 11l6 5 6-10 6 10 6-5-3 14H7z', cupboard: 'M6 4h20v24H6zM9 7v8h5V7zM18 7v8h5V7zM9 18v7h5v-7zM18 18v7h5v-7z',
  lamp: 'M12 3h8l3 7H9zM10 12h12v12H10zM14 15v6h4v-6zM8 26h16v3H8z', kettle: 'M9 14h14l3 13H6zM25 15l6-5 1 3-6 7zM11 11c0-8 10-8 10 0h-3c0-4-4-4-4 0z', mirror: 'M16 2c6 0 9 4 9 9s-3 10-9 10-9-5-9-10 3-9 9-9zM16 5c-4 0-6 3-6 6s2 7 6 7 6-4 6-7-2-6-6-6zM14 21h4v8h-4z',
  purse: 'M11 4h10l-3 6c7 3 10 9 9 14-1 5-21 5-22 0-1-5 2-11 9-14z', pins: 'M5 20c0-6 5-9 11-9s11 3 11 9-5 8-11 8-11-2-11-8zM8 3l2 0 2 8-2 1zM15 1h2v9h-2zM22 3h2l-2 9-2-1z', button: 'M16 3a13 13 0 1 1 0 26 13 13 0 0 1 0-26zM11 11v3h3v-3zM18 11v3h3v-3zM11 18v3h3v-3zM18 18v3h3v-3z',
};
const signs = {}, shape = k => signs[k] ||= new Path2D(SIGN[k]);
// A row of stitches from one spot to another, in the light and the dark of the thread.
function stitch(c, ax, ay, bx, by, col, n = 11) { const [X, Y] = iso(ax, ay), [U, V] = iso(bx, by); for (const [o, w, k] of [[1.6, 3.6, '#0a122055'], [0, 3, col]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (let i = 0; i < n; i++) { const a = (i + .18) / n, b = (i + .72) / n; c.moveTo(X + (U - X) * a, Y + (V - Y) * a + o); c.lineTo(X + (U - X) * b, Y + (V - Y) * b + o); } c.stroke(); } }
export function quiltGround(r, c, w, vis) {
  const q = w.quilt, t = r.calm ? 0 : r.t; c.save(); c.lineCap = 'round';
  for (const i of q.cells) {
    const p = corner(i), m = mid(i); if (!vis(m.x, m.y, 13)) continue; const { cloth, k } = q.patches[i], done = q.done.has(i), on = q.on.has(i), as = q.pay.as[i]; c.save(); c.transform(32, 16, -32, 16, 0, 0); c.scale(1 / 32, 1 / 32); c.fillStyle = c.createPattern(sheet(cloth), 'repeat'); c.globalAlpha = .82; const lap = n => q.patches[n] ? 32 : 0, right = i % WIDE < WIDE - 1 ? lap(i + 1) : 0, down = i + WIDE < CELLS ? lap(i + WIDE) : 0, H = (ROOM - 5) / 2 * 32; c.fillRect(p.x * 32, p.y * 32, ROOM * 32, ROOM * 32); if (right) c.fillRect((p.x + ROOM) * 32, p.y * 32 + H, right / 2, 160); if (down) c.fillRect(p.x * 32 + H, (p.y + ROOM) * 32, 160, down / 2);
    if (i % WIDE && q.patches[i - 1]) c.fillRect(p.x * 32 - 16, p.y * 32 + H, 16, 160); if (i >= WIDE && q.patches[i - WIDE]) c.fillRect(p.x * 32 + H, p.y * 32 - 16, 160, 16); if (!done) { c.globalAlpha = on ? .1 : .3; c.fillStyle = '#1a1f3a'; c.fillRect(p.x * 32, p.y * 32, ROOM * 32, ROOM * 32); }
    // the picture in the middle, sewn on
    c.globalAlpha = 1; c.translate(m.x * 32, m.y * 32); c.rotate(-Math.PI / 4); const z = 5.2, beat = on && !done ? 1 + S(t * 4) * .03 : 1; c.scale(z * beat, z * beat); c.translate(-16, -16); const s = shape(as === k ? k : 'mirror'); c.lineJoin = 'round'; c.fillStyle = done ? '#f0c04a' : '#fbf4e2'; c.globalAlpha = done ? .95 : .85; c.fill(s, 'evenodd'); c.globalAlpha = 1; c.strokeStyle = done ? '#7a4a1c' : '#3a2f3a'; c.lineWidth = .9; c.setLineDash([2.2, 1.3]); c.stroke(s); c.setLineDash([]); c.restore();
    const col = DYE[cloth][2], e = .35, a = ROOM - e; stitch(c, p.x + e, p.y + e, p.x + a, p.y + e, col); stitch(c, p.x + a, p.y + e, p.x + a, p.y + a, col); stitch(c, p.x + a, p.y + a, p.x + e, p.y + a, col); stitch(c, p.x + e, p.y + a, p.x + e, p.y + e, col);
    // big red thread across each join
    for (const [on2, dx, dy] of [[right, 1, 0], [down, 0, 1]]) if (on2) for (let j = 0; j < 5; j++) { const o = H / 32 + .5 + j, x = p.x + (dx ? ROOM + .5 : o), y = p.y + (dy ? ROOM + .5 : o), [X, Y] = iso(x - dx * .75 - dy * .22, y - dy * .75 - dx * .22), [U, V] = iso(x + dx * .75 + dy * .22, y + dy * .75 + dx * .22); c.lineWidth = 6; c.strokeStyle = '#4a1420'; c.beginPath(); c.moveTo(X, Y); c.lineTo(U, V); c.stroke(); c.lineWidth = 3.4; c.strokeStyle = '#e5485a'; c.stroke(); }
  }
  if (q.phase === 'over' && q.door) hole(c, q.door.x, q.door.y, t); hole(c, w.zone.spawn.x, w.zone.spawn.y, t); c.restore();
}
// The way home is a buttonhole.
function hole(c, x, y, t) { const [X, Y] = iso(x, y); c.fillStyle = '#081423'; c.beginPath(); c.ellipse(X, Y, 25, 8, 0, 0, 7); c.fill(); c.strokeStyle = '#f0c04a'; c.lineWidth = 2.6; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; c.beginPath(); c.moveTo(X + C(a) * 25, Y + S(a) * 8); c.lineTo(X + C(a) * 33, Y + S(a) * 13); c.stroke(); } c.strokeStyle = `rgba(143,240,220,${.4 + S(t * 3) * .2})`; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, 19, 5, 0, 0, 7); c.stroke(); }
export function quiltArt({ P, fill, dot, limb, shade }) {
  const line = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; P(c, pts, false); c.stroke(); }, hit = a => a > 0 ? S(Math.min(1, a) * Math.PI) : 0;
  return {
    // It walks on its points. The rivet is its nose, the handles are its eyes, and it is not cross with you in particular.
    shears(c, o, p, a) {
      const [m, d, h] = o.col, k = hit(a), step = S(p * TAU), open = .28 + Math.abs(step) * .1 + k * .42, bob = -Math.abs(C(p * TAU)) * 2 - k * 7; c.translate(0, bob);
      line(c, [[-15, -66], [-34, -54, -29, -34], [-24, -14, -36, -2]], 4.4, INK); line(c, [[-15, -66], [-34, -54, -29, -34], [-24, -14, -36, -2]], 2.2, h);
      for (const s of [1, -1]) { c.save(); c.translate(0, -42); c.rotate(s * open);
        P(c, [[-4.5, -3], [-6.5, 12, -2.5, 38], [0, 42], [4, 34], [6.5, 14, 5, -3]]); fill(c, s > 0 ? d : m); line(c, [[s > 0 ? 2.5 : -2.5, 2], [s > 0 ? 3 : -3, 18, 0, 36]], 1.4, shade(m, .45));
        P(c, [[-4, 2], [-6, -8, -2, -14], [4, -14], [6, -8, 4, 2]]); fill(c, s > 0 ? d : m); c.beginPath(); c.ellipse(s * 5, -25, 12, 13, s * .2, 0, 7); c.lineWidth = 8.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5.6; c.strokeStyle = h; c.stroke(); c.lineWidth = 1.5; c.strokeStyle = shade(h, .4); c.beginPath(); c.ellipse(s * 5, -26, 12, 13, s * .2, 3.5, 5); c.stroke();
        c.fillStyle = '#fbf6e6'; c.beginPath(); c.ellipse(s * 5, -25, 7.6, 8.3, 0, 0, 7); c.fill(); c.lineWidth = 1.3; c.strokeStyle = INK; c.stroke(); c.restore(); }
      for (const s of [1, -1]) { const q = s * open, x = s * 5, y = -25, X = C(q) * x - S(q) * y, Y = -42 + S(q) * x + C(q) * y; c.fillStyle = INK; c.beginPath(); c.arc(X + 2.6, Y + 1.2 + k * 2, 3.4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X + 1.6, Y - .2 + k * 2, 1.1, 0, 7); c.fill(); line(c, [[X + 9 * s, Y - 15 - k * 2], [X - 7 * s, Y - 10 + k * 4]], 2.8, INK); }
      dot(c, 0, -42, 5, 5, '#e0b84c'); line(c, [[-2.4, -43.5], [2.4, -40.5]], 1.5, '#7a5a1c');
    },
  };
}
