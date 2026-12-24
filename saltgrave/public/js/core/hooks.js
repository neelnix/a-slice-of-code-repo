// The Longliner's hooks. Thrown, they stay in the floor where they land; hauled, they come back through whatever is in between.
// Everybody plays the same throws and hauls from the same messages, so everybody sees the hooks; only your own do harm on your screen.
import { fan } from './rng.js';
import { WALL, VOID } from './zone.js';
import { crush } from './smash.js';
import { fetches } from './laws.js';
export const HOLD = 18, SPEED = 19, LONG = 10; // hooks in the floor at once, how fast they come home, the longest line that will hold
const H = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const hooksOf = (w, src) => w.hooks.filter(q => q.src === src && !q.back && q.t < q.dur);
export function lay(w, src, x, y, n, own, extra) {
  const v = w.zone.at(x, y); if (v === WALL || v === VOID) return; const mine = hooksOf(w, src), max = (extra ? 60 : HOLD + (own ? (w.st.hooks || 0) * 3 : 6)); if (mine.length >= max) mine[0].t = 1e9;
  w.hooks.push({ x, y, src, own, n, t: 0, dur: 14, cd: .3 + Math.random() * .3, a: Math.atan2(y - src.y, x - src.x), el: n.el });
}
export function castOff(w, src, sk, a, far, n, own, turn = 0) {
  const reach = sk.reach || 6.5, len = clamp(far + 1.6, 3.2, reach);
  const to = fan(n.n, sk.spread + .06 * Math.max(0, n.n - (sk.n || 3)), turn); for (let i = 0; i < n.n; i++) { const b = a + to[i], d = len * (n.n > 2 && i % 2 ? .84 : 1); w.shots.push({ x: src.x, y: src.y, vx: Math.cos(b) * sk.speed, vy: Math.sin(b) * sk.speed, life: d / sk.speed, r: sk.size, pierce: 99, el: n.el, kind: 'hook', own, n, hook: src, hitSet: new Set() }); }
}
// All of them, home. The same enemy feels each further hook a little less.
export function haul(w, src, sk, n, own, list = hooksOf(w, src)) {
  const tally = new Map(); w.haulN = (w.haulN || 0) + 1; if (own && w.near(src.x, src.y, 9).length) w.past?.deed('longliner', list.length); list.sort((p, q) => H(p.x - src.x, p.y - src.y) - H(q.x - src.x, q.y - src.y)).forEach((q, i) => Object.assign(q, { back: true, from: [q.x, q.y], wait: Math.min(.22, i * .012), n, tally, sk, own, far: H(q.x - src.x, q.y - src.y), hit: new Set(), left: 0 })); return list.length;
}
// Lines between the hooks: round the outside, or every hook to every other.
export function string(w, src, sk, n, own) {
  const l = hooksOf(w, src).filter(q => H(q.x - src.x, q.y - src.y) < 16); if (l.length < 2) return; const cx = l.reduce((s, q) => s + q.x, 0) / l.length, cy = l.reduce((s, q) => s + q.y, 0) / l.length, lines = [], tie = (p, q) => { if (p !== q && H(p.x - q.x, p.y - q.y) < LONG) lines.push([p, q]); };
  if (sk.x === 'cradle') l.slice(-12).forEach((p, i, s) => s.slice(i + 1).forEach(q => tie(p, q))); else { const s = [...l].sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx)); s.forEach((p, i) => (s.length > 2 || !i) && tie(p, s[(i + 1) % s.length])); }
  for (const q of l) { q.t = Math.min(q.t, 14 - sk.dur - 1); q.pluck = w.time; } const f = { k: 'string', x: cx, y: cy, r: 2, t: 0, dur: sk.dur, el: n.el, lines }; w.fields.push(f); if (!own) return;
  const more = 1 + (w.st.strungMore || 0) / 100, live = ([p, q]) => !p.back && !q.back && p.t < p.dur && q.t < q.dur;
  for (let i = 1; i * sk.every <= sk.dur; i++) w.after(i * sk.every, () => { const seen = new Set(); for (const s of lines) { if (!live(s)) continue; const [p, q] = s, len = H(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / len, uy = (q.y - p.y) / len; for (const m of w.near((p.x + q.x) / 2, (p.y + q.y) / 2, len / 2 + .4)) { if (seen.has(m)) continue; const dx = m.x - p.x, dy = m.y - p.y, f = dx * ux + dy * uy, off = Math.abs(dy * ux - dx * uy); if (f > -.3 && f < len + .3 && off < .42 * n.area + m.r) { seen.add(m); w.hit(m, n, { mult: more, chill: true }); } } } });
}
export function net(w, src, sk, ax, ay, n, own, r) {
  w.marks.push({ k: 'net', x: ax, y: ay, sx: src.x, sy: src.y, r, t: 0, dur: sk.delay, el: n.el }); w.after(sk.delay, () => {
    w.fx.push({ t: 'ring', x: ax, y: ay, r, el: n.el, heavy: true }, { t: 'sfx', k: 'trap', x: ax, y: ay }); for (let i = 0; i < sk.hooks; i++) { const a = i / sk.hooks * 6.283, p = w.zone.nearestFree(ax + Math.cos(a) * r * .95, ay + Math.sin(a) * r * .95); lay(w, src, p.x, p.y, n, own); }
    if (own) { crush(w, ax, ay, r); for (const m of w.near(ax, ay, r)) w.hit(m, n, { mult: 1 + (w.st.strungMore || 0) / 100, chill: true, pin: sk.x === 'pin', pull: .9, fx: ax, fy: ay }); } });
}
// The great one: ring after ring of them round you, and then every one comes home at once.
export function longline(w, src, sk, n, own, r) {
  const list = []; w.fx.push({ t: 'ring', x: src.x, y: src.y, r, el: n.el, slow: true });
  for (let i = 0; i < sk.ticks; i++) w.after(.1 + i * .24, () => { if (src.dead) return; const R = 1.3 + (r - 1.3) * (i + 1) / sk.ticks, X = src.x, Y = src.y, at = []; w.fx.push({ t: 'sfx', k: 'castoff', x: X, y: Y }); for (let j = 0; j < sk.per; j++) { const a = (j + i * .5) / sk.per * 6.283, x = X + Math.cos(a) * R, y = Y + Math.sin(a) * R; if (!w.zone.sight(X, Y, x, y)) continue; const had = w.hooks.length; lay(w, src, x, y, n, own, true); if (w.hooks.length > had) { list.push(w.hooks.at(-1)); at.push([x, y]); w.fx.push({ t: 'pop', x, y, el: n.el, r: .5 }); } } if (own) { const inner = R - (r - 1.3) / sk.ticks; for (const m of w.near(X, Y, R + .3)) if (H(m.x - X, m.y - Y) > inner - .4 - m.r) w.hit(m, n, { mult: .8 }); } });
  const go = () => { if (src.dead) return; const l = list.filter(q => !q.back && q.t < q.dur); w.fx.push({ t: 'sfx', k: 'haul', x: src.x, y: src.y }, { t: 'shake', v: .35 }); haul(w, src, { ...sk, great: true }, n, own, l); }; w.after(.1 + sk.ticks * .24 + .35, go);
}
// Where reeling in would take you: the furthest hook that way, or only a short hop.
export function reelTo(w, a, m = w.me) { let best = null, bd = 1.4; for (const q of hooksOf(w, m)) { const d = H(q.x - m.x, q.y - m.y), off = Math.abs(Math.atan2(Math.sin(Math.atan2(q.y - m.y, q.x - m.x) - a), Math.cos(Math.atan2(q.y - m.y, q.x - m.x) - a))); if (off < .75 && d > bd && d < 12 && w.zone.sight(m.x, m.y, q.x, q.y)) { bd = d; best = q; } } return best; }
export function stepHooks(w, dt) {
  if (!w.hooks.length) return; const st = w.st;
  for (const q of w.hooks) {
    if (!q.back) { q.t += dt; if (q.own && st.snag && (q.cd -= dt) <= 0) { q.cd = .6; for (const m of w.near(q.x, q.y, .7)) w.hit(m, q.n, { mult: .1 * (1 + st.snag / 100), chill: true }); } continue; }
    if ((q.wait -= dt) > 0) continue; const s = q.src, d = H(s.x - q.x, s.y - q.y), step = Math.min(d, SPEED * dt), ox = q.x, oy = q.y; if (d > .01) { q.x += (s.x - q.x) / d * step; q.y += (s.y - q.y) / d * step; q.a = Math.atan2(oy - q.y, ox - q.x); }
    if (q.own) { crush(w, q.x, q.y, .4); for (const m of w.near((ox + q.x) / 2, (oy + q.y) / 2, .42 + step / 2)) { if (q.hit.has(m.id)) continue; q.hit.add(m.id); const k = q.tally.get(m.id) || 0; q.tally.set(m.id, k + 1);
      let mult = q.sk.x === 'first' ? k ? .55 * .7 ** (k - 1) : 2.7 : Math.max(.3, .86 ** k); if (q.sk.great) mult = Math.max(.12, .7 ** k); mult *= 1 + (st.haulMore || 0) / 100; if (st.farHaul && q.far > 5) mult *= 1 + st.farHaul / 100;
      w.hit(m, q.n, { mult, fx: s.x, fy: s.y }); if (!k && st.haulHeal && q.tally.size <= 8) w.me.life = Math.min(st.maxLife, w.me.life + st.maxLife * st.haulHeal / 100); } }
    if (d - step < .45 || (q.left += dt) > 2 || s.dead) q.done = true;
  }
  for (const q of w.hooks.slice()) if (q.done && q.from && !q.src.dead && fetches(w, q)) { const had = w.hooks.length; lay(w, q.src, ...q.from, q.n, q.own); if (w.hooks.length > had) w.hooks.at(-1).fetched = true; }
  w.hooks = w.hooks.filter(q => !q.done && q.t < q.dur && !(q.src !== w.me && q.src.zone !== undefined && q.src.zone !== w.zone.id));
}
