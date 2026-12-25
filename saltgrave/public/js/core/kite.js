// The Kitewright. There is a kite on the end of a string and it is always up. It hangs behind you when you walk, and when you turn it
// has to come round, and the faster it is going when it meets somebody the harder it hits them. The rest is ways of getting it there.
// Everybody works out everybody's kite for themselves, from where its owner has been. How long the string is and how many are on it
// goes out with every skill, where a storm arc says how far it jumps.
import { ELEMENTS } from './data.js';
import { crush } from './smash.js';
import { dist } from './rng.js';
const H = Math.hypot, C = Math.cos, S = Math.sin, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const LINE = 4.2, BODY = .95, SLOW = 2.6, FAST = 9, AGAIN = .36, SHARE = .5, BIG = 1.9, LULL = -2.356;
export const KITE = { swoop, looper, kitekey, tandem, blowy, letgo, bigkite };
const times = (n, k) => ({ ...n, total: n.total * k, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * k])) });
const turn = (a, b) => Math.atan2(S(a - b), C(a - b)), ease = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
export const kiter = b => b.cls === 'kiter', mine = w => w.body.cls === 'kiter';
export const flown = (w, act, n) => n.sk.tags.includes('kite') ? { ...n, chains: Math.min(9, w.st.tailUp || 0) + 10 * Math.min(9, Math.round((w.st.stringInc || 0) / 10)) } : n;
const known = (k, n) => { if (n.chains !== undefined) { k.tail = n.chains % 10; k.len = 1 + Math.floor(n.chains / 10) / 10; } };
export const isBig = (w, k) => w.time < k.bigT, sizeOf = (w, k) => BODY * (isBig(w, k) ? BIG : 1), tails = (w, k) => (w.time < k.trainT ? k.trainN : 0) + (k.tail || 0);
// How hard it hits for how fast it is going: nothing at a drift, half a swoop at a run, a good deal more than one on the end of a whip.
export const force = v => v < SLOW ? 0 : .3 + clamp((v - SLOW) / FAST, 0, 1.5);
export function kiteOf(w, b) {
  let k = b.kite; if (!k || k.zone !== w.zone || H(k.ox - b.x, k.oy - b.y) > 7.5) { const a = LULL; k = b.kite = { zone: w.zone, ox: b.x, oy: b.y, a, w: 0, r: LINE * .6, x: b.x + C(a) * LINE * .6, y: b.y + S(a) * LINE * .6, v: 0, vx: 0, vy: 0, go: 0, still: 0, tail: k?.tail || 0, len: k?.len || 1, bigT: k?.bigT ?? -1, trainT: k?.trainT ?? -1, trainN: k?.trainN || 0, way: [], had: new Map(), sw: null, lp: null, free: [], flick: 1 }; } return k;
}
// Where the small ones behind it are: where it was a moment ago, and stacked up when there is no wind in it.
export function behind(k, i) { const at = k.now - .11 * (i + 1); let q = k.way[0] || k; for (const p of k.way) if (p.t <= at) q = p; else break; const s = (1 - Math.min(1, k.v / 6)) * .5 * (i + 1); return { x: q.x - s, y: q.y - s }; }
const reach = (w, x, y, r) => w.near(x, y, r).filter(m => w.zone.sight(w.me.x, w.me.y, m.x, m.y));
function meet(w, k, x, y, r, share, slot, only) {
  let n = null; for (const m of reach(w, x, y, r)) { if (only && !only(m)) continue; const id = m.id + ':' + slot; if (w.time - (k.had.get(id) ?? -9) < AGAIN) continue; k.had.set(id, w.time); n ||= times(w.num('swoop'), share); w.hit(m, n, { knock: isBig(w, k) ? .5 : .12, fx: only ? k.x : x, fy: only ? k.y : y }); if (w.st.liftHeal && !w.me.dead) w.me.life = Math.min(w.st.maxLife, w.me.life + w.st.maxLife * w.st.liftHeal / 100); w.past?.deed('kiter'); if (w.time - (k.sfx ?? -9) > .16) { k.sfx = w.time; w.fx.push({ t: 'sfx', k: 'flap', x, y }); } }
  if (n && !only) crush(w, x, y, r); if (k.had.size > 60) for (const [id, t] of k.had) if (w.time - t > 1) k.had.delete(id);
}
function fly(w, b, own, dt) {
  const k = kiteOf(w, b), st = own ? w.st : null; if (own) { k.tail = Math.min(9, st.tailUp || 0); k.len = 1 + (st.stringInc || 0) / 100; } const X = k.x, Y = k.y, vx = (b.x - k.ox) / dt, vy = (b.y - k.oy) / dt, pace = H(vx, vy); k.ox = b.x; k.oy = b.y; k.now = w.time; if (pace > .8) { k.go = Math.atan2(-vy, -vx); k.still = 0; } else k.still += dt;
  const long = LINE * k.len * (isBig(w, k) ? 1.15 : 1), alone = own && st.noHand && k.still > .3 && !w.zone.def.town && w.near(b.x, b.y, long + 2).some(m => m.awake);
  if (k.sw) stepSwoop(w, b, k, own, dt); else if (k.lp) stepLoop(w, b, k, own, dt);
  else if (alone) { k.w += (5.4 * k.flick - k.w) * Math.min(1, dt * 5); k.a += k.w * dt; k.r += (long * (.58 + .42 * S(w.time * 2.1)) - k.r) * Math.min(1, dt * 7); }
  else {
    const on = k.still < .12, want = on ? k.go : LULL + S(w.time * .9) * .3, d = turn(want, k.a), K = on ? 8 * clamp(pace / 4.5, .5, 1.5) : 2.4, D = on ? .75 : 1.5;
    // Turned right round, it does not know which way to come. It goes the way it went last time, the other way about.
    if (on && Math.abs(d) > 2.9 && Math.abs(k.w) < .9) { k.flick = -k.flick; k.w = 2.2 * k.flick; }
    k.w = clamp(k.w + (K * S(d) - D * k.w) * dt, -8, 8); k.a += k.w * dt; const r = long * (on ? .8 + .2 * Math.min(1, Math.abs(k.w) / 3) : .6); k.r += (r - k.r) * Math.min(1, dt * (k.r > r ? 6 : 3.5));
  }
  if (!k.sw) { k.x = b.x + C(k.a) * k.r; k.y = b.y + S(k.a) * k.r; }
  const v = H(k.x - X, k.y - Y) / dt, was = k.v; k.v += (v - k.v) * Math.min(1, dt * 14); k.vx += ((k.x - X) / dt - k.vx) * Math.min(1, dt * 14); k.vy += ((k.y - Y) / dt - k.vy) * Math.min(1, dt * 14); k.way.push({ x: k.x, y: k.y, t: w.time }); while (k.way.length > 2 && k.way[1].t < w.time - 1.3) k.way.shift();
  if (own && mine(w) && !w.zone.def.town && !b.dead) {
    if (k.v > 11 && was <= 11 && !k.sw) w.fx.push({ t: 'sfx', k: 'whoosh', x: k.x, y: k.y }); const more = SHARE * (1 + (st.kiteMore || 0) / 100) * (isBig(w, k) ? 1.6 : 1), f = force(v), r = sizeOf(w, k);
    if (f && !k.sw && !k.lp) for (const u of v * dt > r ? [.5, 1] : [1]) meet(w, k, X + (k.x - X) * u, Y + (k.y - Y) * u, r, more * f, 0);
    // Whoever has got inside the swing of it gets the string, which is not nothing.
    if (f && !k.sw && !k.lp && Math.abs(k.w) > 1.6) meet(w, k, b.x, b.y, k.r, more * f * .5, 's', m => !k.had.has(m.id + ':0') || w.time - k.had.get(m.id + ':0') > AGAIN ? H(m.x - b.x, m.y - b.y) < .6 + m.r || stringOff(b, k, m.x, m.y) < .45 + m.r : false);
    if (f) for (let i = 0; i < Math.min(6, tails(w, k)); i++) { const q = behind(k, i); meet(w, k, q.x, q.y, .7, more * f * .5, i + 1); }
  }
  for (const s of k.free) stepFree(w, b, k, s, own, dt); k.free = k.free.filter(s => s.t < s.dur);
}
const busy = b => b.kite && (b.kite.sw || b.kite.lp || b.kite.free.length);
export function stepKite(w, dt) { if (dt <= 0) return; if (mine(w) || busy(w.me)) fly(w, w.me, true, dt); for (const p of w.inZone()) if (kiter(p) || busy(p)) fly(w, p, false, dt); }
// ---------- a swoop ----------
// From wherever it is, through where you point, and out of the other side.
function send(w, src, k, x, y, n, own, o) {
  if (k.sw) land(w, k, own); k.lp = null; const a = Math.atan2(y - k.y, x - k.x), far = H(x - k.x, y - k.y), over = o.over ?? 1.5; k.sw = { x0: k.x, y0: k.y, x, y, ex: x + C(a) * over, ey: y + S(a) * over, side: (k.flick = -k.flick) * Math.min(1.5, far * .22), a, t: 0, T: o.T || .26, r: o.r, n, had: new Set(), done: false, back: o.back, quiet: o.quiet };
}
function strike(w, k, s, x, y, r, own) { if (!own || s.quiet) return; const more = 1 + .2 * Math.min(5, tails(w, k)) + (w.st.swoopMore || 0) / 100; for (const m of reach(w, x, y, r)) if (!s.had.has(m)) { s.had.add(m); w.hit(m, s.n, { mult: more, knock: .15, fx: k.x, fy: k.y }); } }
function land(w, k, own) { const s = k.sw; if (s.done) return; s.done = true; const r = s.r * (isBig(w, k) ? 1.5 : 1); if (own && !s.quiet) crush(w, s.x, s.y, r); strike(w, k, s, s.x, s.y, r, own); if (!s.quiet) w.fx.push({ t: 'ring', x: s.x, y: s.y, r: r * .8, el: s.n?.el || 'phys' }); s.then?.(); }
function stepSwoop(w, b, k, own, dt) {
  const s = k.sw, was = s.t; s.t += dt; const u = Math.min(1, s.t / s.T), cut = .74; if (u < cut) { const q = u / cut, e = q * (.55 + .45 * q), o = S(q * Math.PI) * s.side; k.x = s.x0 + (s.x - s.x0) * e - S(s.a) * o; k.y = s.y0 + (s.y - s.y0) * e + C(s.a) * o; } else { const q = (u - cut) / (1 - cut); k.x = s.x + (s.ex - s.x) * q; k.y = s.y + (s.ey - s.y) * q; }
  if (u >= cut && was / s.T < cut) land(w, k, own); else strike(w, k, s, k.x, k.y, BODY * (isBig(w, k) ? 1.5 : .8), own);
  if (u >= 1) { if (s.back) { const n = s.n, r = s.r; k.sw = null; send(w, b, k, b.x + C(s.a + Math.PI) * 1.2, b.y + S(s.a + Math.PI) * 1.2, n, own, { T: .3, r, over: .8 }); return; } k.sw = null; k.a = Math.atan2(k.y - b.y, k.x - b.x); k.r = dist(k.x, k.y, b.x, b.y); k.w = clamp((C(k.a) * S(s.a) - S(k.a) * C(s.a)) * 5, -5, 5); }
}
function swoop(w, src, sk, ax, ay, n, own, r) { const k = kiteOf(w, src); known(k, n); send(w, src, k, ax, ay, n, own, { T: Math.min(sk.drop || .27, (n.time || .5) * .9), r, back: sk.x === 'back' }); }
// ---------- round and round ----------
function looper(w, src, sk, ax, ay, n, own, r) { const k = kiteOf(w, src); known(k, n); if (k.sw) land(w, k, own); k.sw = null; k.lp = { t: 0, T: sk.lap, laps: sk.laps || 1, r, n, lap: -1, had: new Set(), dir: k.flick }; k.a = Math.atan2(k.y - src.y, k.x - src.x); }
function stepLoop(w, b, k, own, dt) {
  const l = k.lp, w0 = TAU / l.T; l.t += dt; k.w = w0 * l.dir; const a0 = k.a; k.a += k.w * dt; k.r += (l.r - k.r) * Math.min(1, dt * 12); const lap = Math.floor(l.t / l.T); if (lap !== l.lap && lap < l.laps) { l.lap = lap; l.had.clear(); w.fx.push({ t: 'sfx', k: 'whoosh', x: b.x, y: b.y }); }
  // The string is as sharp as the kite is.
  if (own) { const mid = a0 + k.w * dt / 2, half = w0 * dt / 2 + .22; for (const m of reach(w, b.x, b.y, l.r + .5)) if (!l.had.has(m) && (H(m.x - b.x, m.y - b.y) < .7 || Math.abs(turn(Math.atan2(m.y - b.y, m.x - b.x), mid)) < half)) { l.had.add(m); w.hit(m, l.n, { mult: 1 + .15 * Math.min(5, tails(w, k)), knock: .3, fx: b.x, fy: b.y }); } crush(w, b.x + C(k.a) * l.r * .7, b.y + S(k.a) * l.r * .7, l.r * .4); }
  if (l.t >= l.T * l.laps) { k.lp = null; k.w = clamp(k.w * .45, -6, 6); }
}
// ---------- a key on the string ----------
export function stringOff(b, k, x, y) { const dx = k.x - b.x, dy = k.y - b.y, l = dx * dx + dy * dy || 1, u = clamp(((x - b.x) * dx + (y - b.y) * dy) / l, 0, 1); return H(x - b.x - dx * u, y - b.y - dy * u); }
function kitekey(w, src, sk, ax, ay, n, own, r) {
  const k = kiteOf(w, src), quick = Math.min(1, k.v / 14); known(k, n); send(w, src, k, ax, ay, n, own, { T: .22, r, over: .2, quiet: true });
  k.sw.then = () => { const pts = [[src.x, src.y]]; for (let i = 1; i < 5; i++) pts.push([src.x + (ax - src.x) * i / 5 + (Math.random() - .5) * .5, src.y + (ay - src.y) * i / 5 + (Math.random() - .5) * .5]); pts.push([ax, ay]); w.fx.push({ t: 'bolt', pts, el: 'storm' }, { t: 'ring', x: ax, y: ay, r, el: 'storm', heavy: true }, { t: 'sfx', k: 'zing', x: ax, y: ay }, { t: 'shake', v: .16 }); if (!own) return;
    crush(w, ax, ay, r); const had = new Set(), m0 = 1 + .5 * quick; for (const m of reach(w, ax, ay, r)) { had.add(m); w.hit(m, n, { mult: m0 }); } for (const m of reach(w, (src.x + ax) / 2, (src.y + ay) / 2, dist(src.x, src.y, ax, ay) / 2 + 1)) if (!had.has(m) && stringOff(src, { x: ax, y: ay }, m.x, m.y) < .75 + m.r * .5) { had.add(m); w.hit(m, n, { mult: sk.x === 'wire' ? m0 : m0 * .6 }); }
    if (sk.x === 'jump') { let at = { x: ax, y: ay }; for (let i = 0; i < 4; i++) { const m = reach(w, at.x, at.y, 5).filter(q => !had.has(q)).sort((p, q) => dist(p.x, p.y, at.x, at.y) - dist(q.x, q.y, at.x, at.y))[0]; if (!m) break; had.add(m); w.fx.push({ t: 'bolt', pts: [[at.x, at.y], [m.x, m.y]], el: 'storm' }); w.hit(m, n, { mult: .8 }); at = m; } } };
}
// ---------- more of them ----------
function tandem(w, src, sk, ax, ay, n) { const k = kiteOf(w, src); known(k, n); k.trainT = w.time + sk.dur; k.trainN = sk.n; w.fx.push({ t: 'ring', x: k.x, y: k.y, r: 1.4, el: 'phys', slow: true }); }
// It is getting up a bit.
function blowy(w, src, sk, ax, ay, n, own, r) {
  const k = kiteOf(w, src), a = Math.atan2(ay - src.y, ax - src.x), x = src.x, y = src.y, len = sk.len, into = sk.x === 'in', had = new Set(); known(k, n); send(w, src, k, x + C(a) * len * .8, y + S(a) * len * .8, n, own, { T: .4, r: 1, over: .4, quiet: true }); w.fields.push({ k: 'gustfront', x: x + C(a) * len / 2, y: y + S(a) * len / 2, sx: x, sy: y, a, r, len, into, t: 0, dur: .75, el: n.el, who: src }); if (!own) return;
  for (let i = 0; i < 6; i++) w.after(.06 + i * .07, () => { if (w.zone !== k.zone) return; const d = len * (i + .5) / 6; crush(w, x + C(a) * d, y + S(a) * d, r); for (const m of reach(w, x + C(a) * d, y + S(a) * d, r + len / 12)) { const dx = m.x - x, dy = m.y - y; if (had.has(m) || dx * C(a) + dy * S(a) < -.3 || Math.abs(dx * -S(a) + dy * C(a)) > r + m.r) continue; had.add(m); w.hit(m, n, into ? { pull: 1.6, fx: x, fy: y } : { knock: 1.7, fx: m.x - C(a), fy: m.y - S(a) }); } });
}
// Let go of the string and it goes off by itself for a while. You have another one up before anybody notices.
function letgo(w, src, sk, ax, ay, n, own, r) { const k = kiteOf(w, src); known(k, n); for (let i = 0; i < (sk.many || 1); i++) k.free.push({ x: k.x, y: k.y, a: Math.atan2(ay - k.y, ax - k.x) + i * 1.2, t: 0, dur: sk.dur, r, n, sk, tx: ax, ty: ay, tgt: null, had: new Map(), v: 14, way: [] }); w.fx.push({ t: 'ring', x: k.x, y: k.y, r: 1.2, el: 'phys' }); }
function stepFree(w, b, k, s, own, dt) {
  s.t += dt; if (!s.tgt || s.tgt.dead || s.hit) { s.hit = false; const l = w.near(s.x, s.y, 9).filter(m => m.awake || dist(m.x, m.y, s.tx, s.ty) < 2.5); l.sort((p, q) => (s.had.get(p.id) ?? -9) - (s.had.get(q.id) ?? -9) || dist(p.x, p.y, s.x, s.y) - dist(q.x, q.y, s.x, s.y)); s.tgt = l[0] || null; if (l.length === 1) s.wide = .32; }
  const gx = s.tgt ? s.tgt.x : s.tx, gy = s.tgt ? s.tgt.y : s.ty, d = turn(Math.atan2(gy - s.y, gx - s.x), s.a); s.wide = (s.wide || 0) - dt; if (s.wide <= 0) s.a += clamp(d, -11 * dt, 11 * dt); s.x += C(s.a) * s.v * dt; s.y += S(s.a) * s.v * dt; s.way.push({ x: s.x, y: s.y, t: w.time }); if (s.way.length > 30) s.way.shift();
  if (s.tgt && dist(s.x, s.y, s.tgt.x, s.tgt.y) < .5 + s.v * dt) { s.hit = true; s.had.set(s.tgt.id, w.time); if (own) { for (const m of w.near(s.x, s.y, s.r)) if (w.time - (s['c' + m.id] ?? -9) > .3) { s['c' + m.id] = w.time; w.hit(m, s.n, { knock: .1, fx: s.x, fy: s.y }); } crush(w, s.x, s.y, s.r); } w.fx.push({ t: 'sfx', k: 'flap', x: s.x, y: s.y }); }
}
// The one you are not supposed to take out by yourself.
function bigkite(w, src, sk, ax, ay, n, own, r) { const k = kiteOf(w, src); known(k, n); if (k.sw) { land(w, k, own); k.sw = null; } k.bigT = w.time + sk.buff.dur; w.fx.push({ t: 'ring', x: src.x, y: src.y, r, el: 'phys', heavy: true }, { t: 'shake', v: .5 }); k.lp = { t: 0, T: .7, laps: 1, r: r * .8, n: { ...n, total: 0 }, lap: -1, had: new Set(), dir: k.flick }; if (!own) return; k.lp.had = { has: () => true, add() {}, clear() {} }; crush(w, src.x, src.y, r); for (const m of w.near(src.x, src.y, r)) w.hit(m, n, { knock: 1, fx: src.x, fy: src.y }); w.buff(sk.buff); }
// Up, and over, and down somewhere else. The kite comes after you as fast as it can.
export function offYouGo(w, src, sk) { const k = kiteOf(w, src); k.sw = k.lp = null; k.w = 7.5 * (k.flick = -k.flick); }
