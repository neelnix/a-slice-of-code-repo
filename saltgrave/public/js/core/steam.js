// The Boilermaker. There is a boiler on their back and it is lit. Everything they do builds pressure, from nothing to a hundred;
// past seventy it is in the red, where they are quicker and hit harder. Opening the valve lets all of it out at whoever is in front,
// and the more there was the worse it is. At a hundred it lets itself out, all round, and takes a piece out of whoever is wearing it.
// Only the one wearing it knows the exact number. Friends get it in tenths, with every skill, where a storm arc says how far it jumps.
import { ELEMENTS, SKILLS } from './data.js';
import { crush } from './smash.js';
import { Rng, dist } from './rng.js';
import { endOld } from './rng.js';
const H = Math.hypot, C = Math.cos, S = Math.sin, TAU = Math.PI * 2;
export const RED = 70, HEAD = 85, TOP = 100, OVER = 200, BLOWN = 11, DAMP = 2.2, SCALD = .1, HOLD = 3.5, COOL = 14, FEEL = { id: 'inred', stats: { speed: 12, move: 5 } };
export const STEAM = { clout, valve, coals, brew, radiator, train, knockoff, fullsteam };
const times = (n, k) => ({ ...n, total: n.total * k, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * k])) });
const turn = (a, b) => Math.abs(Math.atan2(S(a - b), C(a - b)));
export const lit = w => w.body.cls === 'fitter';
export const gauge = w => w.me.steam ||= { p: 0, at: -9, wet: -9 };
export const inRed = w => gauge(w).p >= RED, full = w => w.me.buffs.some(b => b.id === 'fullsteam');
const busy = w => w.near(w.me.x, w.me.y, 13).length > 0, most = w => w.st.nolid ? OVER : TOP;
// What a valve is worth at this much: less than half with nothing behind it, two and a third times at a hundred, and a bit over for a full head.
export const worth = p => (.45 + p / 100 * 1.6) * (p >= HEAD ? 1.18 : 1);
// How the skill pages tell it: from, to, its name, what it does, and the reading to quote a valve at.
export const STAGES = [[0, 30, 'Lukewarm', 'Give it a minute.', 10], [30, RED, 'Working', 'Ordinary steam.', 50], [RED, HEAD, 'In the red', 'Quicker, and 15% more damage.', 75], [HEAD, 1e9, 'A full head', 'The same, and the valve stuns.', 95]];
// ---------- the gauge ----------
export function stoke(w, v) {
  const g = gauge(w), m = w.me; if (m.dead || v > 0 && w.time < g.wet) return; g.p = Math.max(0, g.p + (v > 0 ? v * (1 + (w.st.stoke || 0) / 100) : v)); if (v > 0) g.at = w.time;
  if (full(w)) { g.p = Math.min(TOP - 1, Math.max(92, g.p)); return; } if (g.p >= most(w)) { if (w.st.nolid) g.p = OVER; else bursts(w); }
}
// Said once each, the first time it happens, to somebody who is still finding out.
const once = (w, k, text, tone) => { const t = w.ch.tips; if (!t || t[k]) return; t[k] = 1; w.say(text, tone); };
// It was always going to.
function bursts(w) {
  const g = gauge(w), m = w.me, st = w.st; g.p = 0; g.wet = w.time + DAMP; const n = w.num('valve'); if (st.burstHeal) m.life = Math.min(st.maxLife, m.life + st.maxLife * st.burstHeal / 100); else m.life = Math.max(1, m.life - st.maxLife * SCALD);
  once(w, 'burst', st.burstHeal ? 'The boiler let itself out, all round you' : 'The boiler let itself out, and took a tenth of your life with it. Open the valve sooner', st.burstHeal ? 'good' : 'bad'); w.bursts = (w.bursts || 0) + 1; w.play('valve', m.x + C(m.face || 0), m.y + S(m.face || 0), { ...times(n, 2.1 * (1 + (st.burstMore || 0) / 100)), chains: BLOWN });
}
// A blow is about to be struck. In the red it is a harder one, and every one of them is another shovelful.
export function stoked(w, act, n) {
  const sk = n.sk; if (!sk.tags.includes('steam')) return n; const g = gauge(w), st = w.st, was = g.p, on = busy(w), free = full(w); let k = was >= RED ? 1.15 * (1 + (st.redMore || 0) / 100) : 1;
  if (sk.exec === 'valve') { k = worth(was) * (1 + (st.ventMore || 0) / 100) * (was >= RED ? 1 + (st.redMore || 0) / 100 : 1); if (!free) g.p = was * Math.min(80, st.keepSteam || 0) / 100; if (was >= RED && st.ventHeal) w.me.life = Math.min(st.maxLife, w.me.life + st.maxLife * st.ventHeal / 100); if (was >= RED && on) w.past?.deed('fitter'); if (was >= HEAD && on) once(w, 'fullhead', 'A full head of steam, and nobody in it can move. That is the time to do it', 'good'); w.me.vented = { p: was, t: w.time }; }
  else if (sk.exec === 'brew') { if (!free) g.p = Math.max(0, was - sk.spend); }
  else if (sk.exec === 'knockoff') { if (on) { g.p = Math.max(was, HEAD + 3); g.at = w.time; } }
  else if (sk.coal && on) stoke(w, sk.coal);
  return { ...times(n, k), chains: Math.min(10, Math.round(was / 10)) };
}
export function stepSteam(w, dt) {
  const m = w.me; if (lit(w)) {
    const g = gauge(w), st = w.st; if (m.dead || w.zone.def.town) g.p = 0; if (g.p > 0 && w.time - g.at > HOLD && !full(w)) g.p = Math.max(0, g.p - COOL * dt);
    if (g.p > TOP && !m.dead) m.life = Math.max(1, m.life - st.maxLife * .03 * dt);
    const red = g.p >= RED, has = m.buffs.some(b => b.id === FEEL.id); if (red && !has) { w.buff({ ...FEEL, dur: 1e6 }); if (!m.dead) { w.fx.push({ t: 'sfx', k: 'inred' }); once(w, 'inred', 'In the red. You are quicker and hit harder, but open the valve before the needle gets to the end', 'good'); } } else if (!red && has) { m.buffs = m.buffs.filter(b => b.id !== FEEL.id); w.refresh(); }
  }
  for (const f of w.fields) {
    if (f.k === 'cloud') { if (f.own && (f.cd -= dt) <= 0 && f.t < f.dur - .2) { f.cd += .4; for (const q of w.near(f.x, f.y, f.r)) w.hit(q, f.n, { mult: 1 }); } }
    else if (f.k === 'radiator') { if (!f.own) continue; if (H(m.x - f.x, m.y - f.y) < f.r + .4 && busy(w)) { const g = gauge(w); g.at = w.time; if (g.p < 78 && w.time > g.wet) g.p = Math.min(78, g.p + 13 * dt); } if ((f.cd -= dt) <= 0 && f.t < f.dur - .1) { f.cd += f.sk.every; f.beat = f.t; for (const q of w.near(f.x, f.y, f.r)) w.hit(q, f.n, f.sk.x === 'hold' ? { pull: .5, fx: f.x, fy: f.y } : {}); } }
    else if (f.k === 'train') { const go = f.t - f.sk.delay; if (go < 0) continue; const to = Math.min(f.len, go * f.sk.v), x = f.sx + C(f.a) * to, y = f.sy + S(f.a) * to; f.x = x; f.y = y; if (!f.own || go > f.len / f.sk.v + .1) continue; crush(w, x, y, f.r); for (const q of w.near(x, y, f.r)) if (!f.had.has(q)) { f.had.add(q); w.hit(q, f.n, { knock: .9, pin: true, fx: x - C(f.a) * 1.5, fy: y - S(f.a) * 1.5 }); } }
  }
}
// The dodge leaves some of it behind for whoever was about to catch you.
export function backfire(w, src, sk, own) {
  const p = own ? gauge(w).p : (src.hot || 0) * 10, k = .55 + Math.min(p, sk.spend) / sk.spend * .75; if (own && !full(w)) gauge(w).p = Math.max(0, p - sk.spend); const n = own ? times(w.num('backfire'), k) : null;
  w.fields.push({ k: 'cloud', x: src.x, y: src.y, r: sk.r * (own ? n.area : 1), t: 0, dur: sk.dur, el: 'fire', own, n, cd: .05 }); w.fx.push({ t: 'ring', x: src.x, y: src.y, r: sk.r, el: 'fire', slow: true });
}
// ---------- the skills ----------
const known = (src, n) => { src.hot = Math.min(10, n.chains | 0); };
function clout(w, src, sk, ax, ay, n, own, r) {
  known(src, n); const x = src.x, y = src.y, a = Math.atan2(ay - y, ax - x); w.fx.push({ t: 'slash', x, y, a, r, arc: sk.arc, el: src.hot >= 7 ? 'fire' : n.el }); if (!own) return; crush(w, x + C(a) * r * .5, y + S(a) * r * .5, r * .55);
  for (const m of w.near(x, y, r)) if (turn(Math.atan2(m.y - y, m.x - x), a) < sk.arc || H(m.x - x, m.y - y) < .8) w.hit(m, n, { knock: sk.knock || 0, fx: x, fy: y });
}
// Four breaths of it, a tenth of a second apart, and it goes where you are facing. Or everywhere at once, if nobody opened it.
function valve(w, src, sk, ax, ay, n, own, r) {
  const k = n.chains | 0, a = Math.atan2(ay - src.y, ax - src.x); src.hot = 0;
  if (k === BLOWN) { const x = src.x, y = src.y, R = 3.6 * n.area; w.fields.push({ k: 'blown', x, y, r: R, t: 0, dur: 1, el: 'fire' }); w.fx.push({ t: 'boom', x, y, r: R, el: 'fire' }, { t: 'ring', x, y, r: R, el: 'fire', heavy: true }, { t: 'shake', v: .7 }, { t: 'sfx', k: 'blown', x, y }); if (own) { crush(w, x, y, R); for (const m of w.near(x, y, R)) w.hit(m, n, { knock: 1.3, fx: x, fy: y }); } return; }
  const ways = sk.x === 'both' ? [a, a + Math.PI] : [a]; for (const b of ways) w.fields.push({ k: 'jet', x: src.x, y: src.y, who: src, a: b, r, arc: sk.arc, t: 0, dur: .8, el: 'fire', hot: k }); if (k > 7) w.fx.push({ t: 'shake', v: .12 + k * .02 });
  if (own) for (let i = 0; i < 4; i++) w.after(i * .1, () => { if (w.me.dead) return; const x = src.x, y = src.y; if (!i) crush(w, x + C(a) * r * .5, y + S(a) * r * .5, r * .5); for (const m of w.near(x, y, r)) { const d = H(m.x - x, m.y - y); if ((d < .8 || ways.some(b => turn(Math.atan2(m.y - y, m.x - x), b) < sk.arc)) && w.zone.sight(x, y, m.x, m.y)) w.hit(m, n, { mult: .25, knock: i === 3 ? .5 : 0, pin: k > 7 && !i, fx: x, fy: y }); } });
}
// Straight out of the firebox and over the shoulder. Where each lump lands is the same on everybody's screen.
function coals(w, src, sk, ax, ay, n, own, r, seed) {
  known(src, n); const rng = new Rng(seed), a = Math.atan2(ay - src.y, ax - src.x), far = Math.max(1.6, Math.min(sk.range, H(ax - src.x, ay - src.y))), N = sk.n, l = []; for (let i = 0; i < N; i++) { const b = a + (N > 1 ? (i / (N - 1) - .5) * sk.spread : 0), d = far * (N > 1 ? .72 + rng.next() * .5 : 1); l.push({ x: src.x + C(b) * d, y: src.y + S(b) * d, late: .3 + i * .045 }); }
  w.fields.push({ k: 'coals', x: ax, y: ay, sx: src.x, sy: src.y, r, t: 0, dur: sk.dur + .5, el: 'fire', list: l }); for (const q of l) w.after(q.late, () => { w.fx.push({ t: 'ring', x: q.x, y: q.y, r, el: 'fire' }, { t: 'sfx', k: 'coal', x: q.x, y: q.y }); if (!own) return; crush(w, q.x, q.y, r); for (const m of w.near(q.x, q.y, r)) w.hit(m, n, { fx: q.x, fy: q.y }); for (let i = 1; i <= sk.dur / .5; i++) w.after(i * .5, () => { for (const m of w.near(q.x, q.y, r * .85)) w.hit(m, n, { mult: .11 }); }); });
}
// It is always the right moment. The hotter the boiler, the better the tea.
function brew(w, src, sk, ax, ay, n, own) {
  known(src, n); const k = .5 + src.hot / 10; w.fields.push({ k: 'pot', x: src.x, y: src.y, r: 1, t: 0, dur: 1.5, who: src, el: 'fire' }); w.fx.push({ t: 'ring', x: src.x, y: src.y, r: 3.2, el: 'heal', slow: true }); const m = w.me; if (!own && H(m.x - src.x, m.y - src.y) > sk.r || m.dead) return;
  m.life = Math.min(w.st.maxLife, m.life + w.st.maxLife * (own ? sk.sip : sk.sip * .6) * k); w.buff({ id: 'brew', dur: sk.dur, stats: sk.x === 'strong' ? { dmgInc: 40, atkSpeed: 10 } : { regenPct: 1.5, dr: 8 } });
}
function radiator(w, src, sk, ax, ay, n, own, r) { known(src, n); endOld(w.fields, 'radiator', src); const q = w.zone.nearestFree(ax, ay); w.fields.push({ k: 'radiator', x: q.x, y: q.y, r, t: 0, dur: sk.dur, el: 'fire', who: src, own, n, sk, cd: .35, beat: -9 }); w.fx.push({ t: 'ring', x: q.x, y: q.y, r: 1.2, el: 'phys', heavy: true }, { t: 'shake', v: .1 }); }
// The rails were taken up years ago. Nobody told the train.
function train(w, src, sk, ax, ay, n, own, r) {
  known(src, n); const a = Math.atan2(ay - src.y, ax - src.x), bx = src.x - C(a) * 4.5, by = src.y - S(a) * 4.5; for (let i = 0; i < sk.cars; i++) w.fields.push({ k: 'train', x: bx, y: by, sx: bx - C(a) * i * 2.1, sy: by - S(a) * i * 2.1, a, r, len: sk.range + 4.5 + i * 2.1, t: 0, dur: sk.delay + (sk.range + 4.5 + i * 2.1) / sk.v + .3, el: 'fire', own, n: own && i ? times(n, .5) : n, sk, had: new Set(), car: i }); w.after(sk.delay, () => w.fx.push({ t: 'shake', v: .3 }, { t: 'sfx', k: 'chuff', x: src.x, y: src.y }));
}
// Down tools. Everybody means everybody.
function knockoff(w, src, sk, ax, ay, n, own, r) { src.hot = 9; const x = src.x, y = src.y; w.fields.push({ k: 'hoot', x, y, r, t: 0, dur: .8, el: 'fire', who: src }); w.fx.push({ t: 'ring', x, y, r, el: 'fire', heavy: true, slow: true }, { t: 'shake', v: .3 }); if (!own) return; crush(w, x, y, r); for (const m of w.near(x, y, r)) w.hit(m, n, { pin: true, fx: x, fy: y }); }
function fullsteam(w, src, sk, ax, ay, n, own, r) {
  src.hot = 10; const x = src.x, y = src.y; w.fields.push({ k: 'blown', x, y, r, t: 0, dur: 1.1, el: 'fire' }); w.fx.push({ t: 'boom', x, y, r: r * .7, el: 'fire' }, { t: 'ring', x, y, r, el: 'fire', heavy: true }, { t: 'shake', v: .6 }); if (!own) return; crush(w, x, y, r); for (const m of w.near(x, y, r)) w.hit(m, n, { knock: .8, fx: x, fy: y });
  w.buff(sk.buff); const g = gauge(w); g.wet = -9; g.p = TOP - 1; g.at = w.time; w.me.cds.valve = 0;
}
