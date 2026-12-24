// The twists, drawn: ropes, bones, a light with somewhere to be, and which way the water is going.
import { RISE, SPOT } from '../core/twist.js';
import { pen } from './arcade.js';
const INK = '#10252b', hash = (x, y) => ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 8) % 997;
export function twistGround(c, iso, w, vis, t, calm) {
  const q = w.twist, z = w.zone, T = calm ? 0 : t, p = pen(c);
  if (q.dir !== undefined) { // streaks along the floor, all one way
    const x0 = Math.floor(w.me.x) - 15, y0 = Math.floor(w.me.y) - 15, X = Math.cos(q.a), Y = Math.sin(q.a), run = T * 2.2; c.lineCap = 'round';
    for (let y = y0; y < y0 + 31; y += 2) for (let x = x0; x < x0 + 31; x += 2) {
      const h = hash(x, y), k = ((h / 997 + run / 3) % 1 + 1) % 1, ax = x + h % 7 / 5 + X * (k - .5) * 2.6, ay = y + h % 5 / 4 + Y * (k - .5) * 2.6; if (!vis(ax, ay) || !z.open(ax, ay)) continue; const fade = calm ? .5 : Math.sin(k * 3.14), a = iso(ax - X * .75, ay - Y * .75), b = iso(ax, ay);
      c.globalAlpha = .75 * fade; p.line('#0e2a30', 4.4, [a, b]); p.line('#c9f4ec', 2.2, [a, b]); if (h % 3 === 0) { const l = iso(ax - X * .32 - Y * .2, ay - Y * .32 + X * .2), r = iso(ax - X * .32 + Y * .2, ay - Y * .32 - X * .2); p.line('#c9f4ec', 2.2, [l, b, r]); }
    }
    c.globalAlpha = 1;
  }
  if (q.lamp) { const [X, Y] = iso(q.lamp.x, q.lamp.y), r = SPOT * 45.25, g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, '#fff0b8b0'); g.addColorStop(.75, '#ffd98070'); g.addColorStop(1, '#ffc85a40'); c.save(); c.translate(X, Y); c.scale(1, .5); c.translate(-X, -Y); c.beginPath(); c.arc(X, Y, r, 0, 7); c.fillStyle = g; c.fill(); c.strokeStyle = '#fff3c4'; c.lineWidth = 3.5; c.stroke(); c.restore(); }
  if (q.has('rope')) { // from each to the next in its pack, sagging
    const packs = new Map(); for (const m of w.mobs.values()) if (!m.dead && m.pk !== undefined && !m.def.boss && vis(m.x, m.y)) { const l = packs.get(m.pk); l ? l.push(m) : packs.set(m.pk, [m]); }
    for (const l of packs.values()) for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i]; if (Math.hypot(a.x - b.x, a.y - b.y) > 9) continue; const [x, y] = iso(a.x, a.y), [X, Y] = iso(b.x, b.y), k = Math.max(0, 1 - (w.time - (a.tug ?? -9)) / .25), sag = (10 - k * 14); for (const [col, wd] of [[INK, 5.4], [k > 0 ? '#fff3c4' : '#c9a26a', 3]]) { c.strokeStyle = col; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 15); c.quadraticCurveTo((x + X) / 2, (y + Y) / 2 - 15 + sag * 1.6, X, Y - 15); c.stroke(); } }
  }
  for (const b of q.bones) { // a heap that starts to rattle, with the time it has left round it
    if (!vis(b.x, b.y)) continue; const k = b.t / RISE, [X0, Y] = iso(b.x, b.y), X = X0 + (k > .6 && !calm ? Math.sin(t * 46) * (k - .5) * 5 : 0); c.strokeStyle = '#0c1a1e99'; c.lineWidth = 5; c.beginPath(); c.ellipse(X0, Y, 21, 10.5, 0, 0, 7); c.stroke(); c.strokeStyle = k > .6 ? '#ff8a70' : '#ffe0a0'; c.lineWidth = 3; c.beginPath(); c.ellipse(X0, Y, 21, 10.5, 0, -1.57, -1.57 + 6.283 * (1 - k)); c.stroke();
    for (const [x, y, a] of [[-7, -1, .4], [7, 0, -.5], [0, 3, .1]]) { const u = Math.cos(a) * 8, v = Math.sin(a) * 5; p.line(INK, 6.4, [[X + x - u, Y + y - v], [X + x + u, Y + y + v]]); p.line('#efe6d2', 3.6, [[X + x - u, Y + y - v], [X + x + u, Y + y + v]]); }
    const hop = k > .75 && !calm ? Math.abs(Math.sin(t * 20)) * 4 : 0; p.oval('#f6efdc', X, Y - 10 - hop, 7.5, 7, 2); p.box('#f6efdc', X - 4, Y - 6 - hop, 8, 5, 1.5, 1.6); p.oval(INK, X - 2.8, Y - 10 - hop, 1.9, 2.2, 0); p.oval(INK, X + 2.8, Y - 10 - hop, 1.9, 2.2, 0);
  }
}
// The shaft the light comes down in, over everything.
export function twistAbove(c, iso, w) {
  const l = w.twist.lamp; if (!l) return; const [X, Y] = iso(l.x, l.y), r = SPOT * 45.25, top = Y - 420, g = c.createLinearGradient(0, top, 0, Y); g.addColorStop(0, '#fff3c400'); g.addColorStop(1, '#fff3c42e'); c.fillStyle = g; c.beginPath(); c.moveTo(X - r * .3, top); c.lineTo(X + r * .3, top); c.lineTo(X + r, Y); c.ellipse(X, Y, r, r * .5, 0, 0, 3.1416); c.closePath(); c.fill();
}
