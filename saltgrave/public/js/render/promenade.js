// The Promenade's own things: a helter skelter in red and cream, and an arch of bulbs over the way in.
import { DOWN, TOWER, TURNS, UP, sliding } from '../core/helter.js';
import { L, O, P } from './scenery.js';
const S = Math.sin, C = Math.cos, TAU = 6.283, H = 214, INK = '#1b2230', iso = (x, y) => [(x - y) * 32, (x + y) * 16], R = h => 50 - h / H * 24, START = 2.2;
// a place on the slide, u from 0 at the top: how far across, how high, and whether it is on the near side
const on = u => { const h = H * .86 * (1 - u) + 6, a = START + u * TURNS * TAU, r = R(h) + 13; return { x: C(a) * r, y: -h + S(a) * r * .5, near: S(a) > -.12, a }; };
function band(c, near) {
  const N = 150; for (const [w, col, dy] of [[17, INK, 1], [13, '#c8402f', 0], [8, '#f0c14f', -1.5]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; let open = false; c.beginPath(); for (let i = 0; i <= N; i++) { const q = on(i / N); if (q.near === near) { c[open ? 'lineTo' : 'moveTo'](q.x, q.y + dy); open = true; } else open = false; } c.stroke(); }
}
let kept = null;
function art() {
  if (kept) return kept; const make = f => { const cv = document.createElement('canvas'); cv.width = 400; cv.height = 712; const c = cv.getContext('2d'); c.scale(2, 2); c.translate(100, 306); f(c); return cv; };
  const back = make(c => { O(c, 0, 4, 66, 30, '#0b1a22aa', 0); for (const x of [-44, -16, 16, 44]) L(c, [[x, 0], [x, 26 - Math.abs(x) * .2]], 8, '#5a412c', 2); O(c, 0, 0, 64, 30, '#6b4d34', 2.4); O(c, 0, -4, 60, 27, '#8a6a4a', 0); band(c, false); });
  const front = make(c => {
    P(c, [[-R(0), 0], [-R(H), -H], [R(H), -H], [R(0), 0], [R(0) * .7, 18, 0, 25], [-R(0) * .7, 18, -R(0), 0]], '#f3e6cc', 2.4); c.save(); c.beginPath(); c.moveTo(-R(0), 0); c.lineTo(-R(H), -H); c.lineTo(R(H), -H); c.lineTo(R(0), 0); c.quadraticCurveTo(R(0) * .7, 18, 0, 25); c.quadraticCurveTo(-R(0) * .7, 18, -R(0), 0); c.clip();
    for (let i = 0; i < 5; i++) { const a = -1.35 + i * .62, b = a + .31, q = v => [S(v) * R(0), C(v) * 25], t = v => [S(v) * R(H), -H + C(v) * 13]; P(c, [q(a), t(a), t(b), q(b)], '#c8402f', 0); } c.fillStyle = '#1b223033'; P(c, [[R(0) * .35, 40], [R(H) * .35, -H], [R(H) + 9, -H], [R(0) + 9, 40]], '#1b223030', 0); c.restore();
    for (const h of [70, 128, 178]) { O(c, -8 + (h % 3) * 5, -h, 6.5, 9, '#33465c', 1.8); O(c, -8 + (h % 3) * 5, -h, 4, 6.4, '#ffd98a', 0); }
    P(c, [[-12, 23], [-12, -14], [-9, -26, 1, -27], [11, -27, 14, -14], [14, 23]], '#3a2630', 2); P(c, [[-7, 23], [-7, -13], [-5, -21, 1, -21], [8, -21, 9, -13], [9, 23]], '#ffb95a', 0);
    O(c, 0, -H, R(H) + 9, 14, '#8a6a4a', 2.2); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = C(a) * (R(H) + 6), y = -H + S(a) * 11; L(c, [[x, y], [x, y - 17]], 2.4, '#f3e6cc', 1); } P(c, [[-R(H) + 4, -H - 2], [-R(H) + 4, -H - 26], [R(H) - 4, -H - 26], [R(H) - 4, -H - 2], [0, -H + 7, -R(H) + 4, -H - 2]], '#f3e6cc', 2); P(c, [[-R(H) - 5, -H - 24], [0, -H - 66], [R(H) + 5, -H - 24], [0, -H - 12, -R(H) - 5, -H - 24]], '#c8402f', 2.4); P(c, [[-9, -H - 19], [0, -H - 64], [9, -H - 19]], '#f3e6cc', 0); L(c, [[0, -H - 64], [0, -H - 88]], 2.6, '#c79a4c', 1.4); P(c, [[1, -H - 88], [22, -H - 82], [1, -H - 74]], '#f0c14f', 1.6); band(c, true);
  }); return kept = { back, front };
}
export function promParts() { return [{ s: TOWER.x + TOWER.y + .6, o: { what: 'tower' } }, { s: 12.7 + 28.6, o: { what: 'post', x: 12.7, y: 28.6 } }, { s: 17.3 + 28.6, o: { what: 'arch', x: 17.3, y: 28.6 } }]; }
/** rider(who, x, y, left): draws somebody sitting there. */
export function drawProm(r, c, o, w, rider) {
  if (o.what === 'tower') {
    const [X, Y] = iso(TOWER.x, TOWER.y), a = art(), who = [w.me, ...w.inZone()].map(p => ({ p, u: sliding(w.time - (p.helt ?? -99)) })).filter(q => q.u >= 0).map(q => ({ ...q, at: on(q.u) })), sit = near => { for (const q of who) if (q.at.near === near) { P(c, [[X + q.at.x - 13, Y + q.at.y - 1], [X + q.at.x + 13, Y + q.at.y - 1], [X + q.at.x + 9, Y + q.at.y + 5], [X + q.at.x - 9, Y + q.at.y + 5]], '#3f8f6a', 1.6); rider(q.p, X + q.at.x, Y + q.at.y + 1, S(q.at.a) > 0); } };
    c.drawImage(a.back, X - 100, Y - 306, 200, 356); sit(false); c.drawImage(a.front, X - 100, Y - 306, 200, 356); sit(true); const t = r.calm ? 0 : Math.floor(r.t * 2.4); for (let i = 0; i < 11; i++) { const q = i / 10 * Math.PI, x = X + C(q) * (R(H) + 7), y = Y - H - 22 + S(q) * 10; O(c, x, y, 3, 3, (i + t) % 3 ? '#ffe2a0' : '#fff8e0', .8); } return;
  }
  const [X, Y] = iso(o.x, o.y), post = (x, y) => { L(c, [[x, y], [x, y - 104]], 9, '#8a5a3c', 2.4); L(c, [[x - 2, y - 8], [x - 2, y - 98]], 2, '#b98a5c', 0); O(c, x, y, 9, 4.6, '#5a412c', 1.8); O(c, x, y - 110, 6.5, 6.5, '#f0c14f', 1.8); }; if (o.what === 'post') return post(X, Y);
  const [A, B] = iso(12.7, 28.6), slope = (Y - B) / (X - A), at = x => B + (x - A) * slope; post(X, Y); P(c, [[A - 4, at(A - 4) - 74], [(A + X) / 2, at((A + X) / 2) - 118], [X + 4, at(X + 4) - 74], [X + 4, at(X + 4) - 98], [(A + X) / 2, at((A + X) / 2) - 146], [A - 4, at(A - 4) - 98]], '#c8402f', 2.4); c.save(); c.translate((A + X) / 2, at((A + X) / 2)); c.transform(1, slope, 0, 1, 0, 0); c.textAlign = 'center'; c.font = '800 19px Grenze, serif'; c.fillStyle = '#fff2d0'; const s = 'PROMENADE'; for (let i = 0; i < 9; i++) { const k = i - 4; c.fillText(s[i], k * 14.6, -125 + Math.abs(k) * 9.1); } c.restore();
  const t = r.calm ? 0 : Math.floor(r.t * 2.4); for (let i = 0; i <= 16; i++) { const x = A + (X - A) * i / 16, k = 1 - Math.abs(i - 8) / 8; O(c, x, at(x) - 100 - k * 48, 3, 3, (i + t) % 4 ? '#ffd98a' : '#fff8e0', .9); }
}
export function promGlow(g, t) { g(TOWER.x, TOWER.y, 70, '#ffb95a', .42, 20); g(TOWER.x, TOWER.y, 90, '#ffe2a0', .35, H + 20); g(15, 28.6, 120, '#ffd98a', .34 + S(t * 2) * .02, 104); }
export { DOWN, UP };
