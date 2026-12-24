// The pool of light round a lantern of your own, drawn only for those it does something for.
import { LIT } from '../core/lamplit.js';
export function lampPools(r, c, w) {
  if (!w.st.lit && !w.st.nearLamp) return; const l = w.lamps.filter(q => q.own && !q.bell && !q.sun); if (!l.length) return; const me = w.me;
  for (const q of l) { const k = Math.min(1, q.t * 5, Math.max(0, (q.dur - q.t) * 2)); if (k <= 0) continue; const inside = Math.hypot(q.x - me.x, q.y - me.y) < LIT, f = r.calm ? 1 : .94 + Math.sin(r.t * 7 + q.x * 3) * .06; c.globalAlpha = (inside ? .2 : .12) * k * f; c.fillStyle = '#ffc766'; r.oval(c, q.x, q.y, LIT); c.fill(); if (!r.lite) { c.globalAlpha *= .8; r.oval(c, q.x, q.y, LIT * .55); c.fill(); } c.globalAlpha = (inside ? .7 : .34) * k; c.strokeStyle = '#ffd98c'; c.lineWidth = inside ? 2 : 1.4; r.oval(c, q.x, q.y, LIT); c.stroke(); }
  c.globalAlpha = 1;
}
