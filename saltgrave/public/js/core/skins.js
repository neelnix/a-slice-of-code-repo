// The Selkie. One body on two feet, another in the sealskin, and every skill of theirs does something else in each. The dodge is
// what changes them, so moving about is also changing about, and the first blow after a change lands harder. Which skin somebody
// is in travels with their look, so friends see it even if they missed the moment.
import { ELEMENTS, SKILLS } from './data.js';
import { skillNumbers } from './stats.js';
import { crush } from './smash.js';
import { VOID, WALL } from './zone.js';
const H = Math.hypot, C = Math.cos, S = Math.sin, hurdle = v => v === WALL || v === VOID;
export const WET = 4, GHOST = 60, SEAL = '~'; // seconds a change keeps its edge, how hard the other skin hits when both act at once (percent), the letter that says so in a look
export const SKINS = { maw, dance, barrel, song, bark, colony, huddle, breaker, ride, bothskins };
export const hasSkin = b => b.bar.includes('pelt');
// What each body is like to be in. Only for whoever has the skin with them.
const FEET = { id: 'feet', stats: { crit: 30, evasionInc: 20 } }, SKIN = { id: 'skin', stats: { dr: 10, move: 8, lifeRegen: 3 } };
export const bodyStats = w => !w.body || !hasSkin(w.body) ? [] : [w.me.seal ? SKIN : FEET];
export const isTwo = sk => !!sk.seal;
const times = (n, k) => ({ ...n, total: n.total * k, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * k])) });
// ---------- changing ----------
export function change(w, src, own, to = !src.seal) {
  if (!!src.seal === to) return; src.seal = to; src.turned = w.time; w.fx.push({ t: 'splat', x: src.x, y: src.y, n: 9, up: 12, el: 'cold' }, { t: 'pop', x: src.x, y: src.y, el: 'cold', r: 1 }); if (!own) return; if (w.near(src.x, src.y, 8).length) w.past?.deed('selkie');
  const m = w.me, st = w.st; w.refresh(); w.fx.push({ t: 'bar' }); m.wet = w.time; if (st.moltHeal && !m.dead) m.life = Math.min(w.st.maxLife, m.life + w.st.maxLife * st.moltHeal / 100);
  if (st.moltWave) { const n = w.num(w.body.bar[0] || 'cutbite'), x = m.x, y = m.y; w.fx.push({ t: 'ring', x, y, r: 3, el: 'cold', heavy: true }); if (n.total) for (const o of w.near(x, y, 3)) w.hit(o, n, { mult: st.moltWave / 100, chill: true, knock: .5, fx: x, fy: y }); }
  if (w.ch.tips && !w.ch.tips.skin) { w.ch.tips.skin = 1; w.say(to ? 'In the skin, every skill does something else. The first blow after a change hits harder' : 'On two feet again. Change often: the first blow after it hits harder', 'good'); }
}
// Whatever was near gets some of it.
export function splash(w, src, own) { const x = src.x, y = src.y; w.fx.push({ t: 'ring', x, y, r: 2.4, el: 'cold', heavy: true }, { t: 'splat', x, y, n: 14, up: 16 }); if (!own) return; const n = w.num(w.body.bar[0] || 'cutbite'); if (n.total) for (const m of w.near(x, y, 2.4)) w.hit(m, n, { mult: .8, chill: true, knock: .5, fx: x, fy: y }); }
// Nobody rides a crab as a seal, and nobody is one without the skin.
export function stepSkin(w) { const m = w.me; if (m.seal && (m.ride || w.derby || !hasSkin(w.body))) change(w, m, true, false); }
export const isWet = w => !!w.st.molt && w.time - (w.me.wet ?? -99) < WET;
// The first blow after a change. Said once, spent once.
export function edge(w, n) { if (!n.total || n.sk.tags.includes('travel') || !isWet(w)) return n; w.me.wet = -99; w.fx.push({ t: 'ring', x: w.me.x, y: w.me.y, r: 1.3, el: 'cold', slow: true }); return times(n, 1 + w.st.molt / 100); }
// ---------- both at once ----------
export const bothNow = w => w.me.buffs.some(b => b.id === 'bothskins');
export function otherSkin(w, act, play) {
  const sk = SKILLS[act.sid], k = Math.max(bothNow(w) ? GHOST : 0, w.st.twoskins || 0); if (!k || !sk.seal || !hasSkin(w.body) || sk.great || sk.tags.includes('travel') || sk.tags.includes('buff')) return;
  const seal = !w.me.seal, n = times(skillNumbers(act.sid, w.body, w.st, seal), k / 100); if (!n.total) return; n.f = { ...n.f, seal, ghost: true };
  w.after(.16, () => { if (!w.me.dead) play(act.sid, act.ax, act.ay, n); });
}
// Somebody pale, doing the other half of it.
const twin = (w, src, a, seal) => w.fields.push({ k: 'twin', x: src.x + C(a) * .35, y: src.y + S(a) * .35, r: 1, t: 0, dur: .42, el: 'cold', who: src, seal, a });
// ---------- moving while hitting ----------
// Along a line, through everything, stopping at rock. 'each' is told what you go by, once.
function rush(w, src, a, len, dur, wide, own, n, still, each, end, surf = false) {
  const z = w.zone; let tx = src.x, ty = src.y; const sx = tx, sy = ty; for (let d = .3; d <= len; d += .3) { const x = sx + C(a) * d, y = sy + S(a) * d; if (hurdle(z.at(x, y))) break; if (z.free(x, y)) { tx = x; ty = y; } }
  const L = H(tx - sx, ty - sy); if (!still) { src.dash = { t: 0, dur: dur * Math.max(.2, L / len) + .02, sx, sy, tx, ty, roll: !surf, surf, done: end }; if (own) w.me.safe = Math.max(w.me.safe, src.dash.dur + .05); } else if (end) w.after(dur, end);
  if (!own) return; const seen = new Set(), N = Math.max(1, Math.ceil(L / .8)); for (let i = 0; i <= N; i++) w.after(i / N * dur * Math.max(.2, L / len), () => { const x = sx + (tx - sx) * i / N, y = sy + (ty - sy) * i / N; crush(w, x, y, wide); for (const m of w.near(x, y, wide)) if (!seen.has(m)) { seen.add(m); each(m, x, y); } });
}
// ---------- the skills ----------
// One bite, and it is a good one.
function maw(w, src, sk, ax, ay, n, own, r) {
  const a = Math.atan2(ay - src.y, ax - src.x), at = m => H(m.x - src.x, m.y - src.y) - (m.r || 0); w.fx.push({ t: 'slash', x: src.x, y: src.y, a, r: r * .8, arc: .4, el: n.el, jaws: true }); if (n.f?.ghost) twin(w, src, a, true); if (!own) return; crush(w, src.x + C(a) * r * .5, src.y + S(a) * r * .5, r * .5);
  const l = w.near(src.x, src.y, r).filter(m => at(m) < .5 || Math.abs(Math.atan2(S(Math.atan2(m.y - src.y, m.x - src.x) - a), C(Math.atan2(m.y - src.y, m.x - src.x) - a))) < .95).sort((p, q) => at(p) - at(q)).slice(0, sk.x === 'worry' ? 3 : 1);
  for (const m of l) { w.hit(m, n, { pull: sk.x === 'worry' ? 0 : .4, fx: src.x, fy: src.y }); if (!w.me.dead) w.me.life = Math.min(w.st.maxLife, w.me.life + w.st.maxLife * .012); }
}
// Three cuts, and a step into each.
function dance(w, src, sk, ax, ay, n, own, r) {
  const a = Math.atan2(ay - src.y, ax - src.x), still = n.f?.ghost; if (still) twin(w, src, a, false);
  for (let i = 0; i < sk.ticks; i++) w.after(i * .13, () => { if (src.dead) return; if (own && !still && !src.dash) w.zone.move(src, C(a) * sk.step, S(a) * sk.step, .3); const x = src.x, y = src.y, b = a + (i % 2 ? .3 : -.3); w.fx.push({ t: 'slash', x, y, a: b, r, arc: sk.arc, el: n.el }, { t: 'sfx', k: 'swing', x, y }); if (!own) return; crush(w, x + C(b) * r * .5, y + S(b) * r * .5, r * .55); for (const m of w.near(x, y, r)) { const q = Math.atan2(m.y - y, m.x - x) - b; if (Math.abs(Math.atan2(S(q), C(q))) < sk.arc || H(m.x - x, m.y - y) < .8) w.hit(m, n, { fx: x, fy: y }); } });
}
// Two hundred kilos, going round and round.
function barrel(w, src, sk, ax, ay, n, own, r) {
  const a = Math.atan2(ay - src.y, ax - src.x), still = n.f?.ghost, sx = src.x, sy = src.y; w.fields.push({ k: 'wake', x: sx, y: sy, r, a, len: sk.range, t: 0, dur: .7, el: n.el }); if (still) twin(w, src, a, true);
  rush(w, src, a, sk.range, .36, r, own, n, still, m => { const side = (m.x - sx) * -S(a) + (m.y - sy) * C(a) >= 0 ? 1 : -1; w.hit(m, n, { knock: .9, fx: m.x + S(a) * side, fy: m.y - C(a) * side }); }, () => { if (sk.x !== 'back' || src.dead || !own || still) return; w.after(.05, () => { if (!src.dead && !src.dash) { w.fields.push({ k: 'wake', x: src.x, y: src.y, r, a: a + Math.PI, len: sk.range, t: 0, dur: .7, el: n.el }); rush(w, src, a + Math.PI, sk.range, .36, r, own, n, false, m => w.hit(m, n, { mult: .7, fx: src.x, fy: src.y })); } }); });
}
// They come to hear it better.
function song(w, src, sk, ax, ay, n, own, r) {
  const x = src.x, y = src.y; w.fields.push({ k: 'verse', x, y, r, t: 0, dur: 1.1, el: 'cold', who: src }); if (n.f?.ghost) twin(w, src, src.face || 0, false);
  w.after(.3, () => { if (!own) return; crush(w, x, y, r); for (const m of w.near(x, y, r)) w.hit(m, n, { pull: 3.4, fx: x, fy: y, pin: true, chill: sk.x === 'hush' }); });
}
// They do not care for that part.
function bark(w, src, sk, ax, ay, n, own, r) {
  const a = Math.atan2(ay - src.y, ax - src.x), x = src.x, y = src.y; if (n.f?.ghost) twin(w, src, a, true); for (const q of [.4, .7, 1]) w.after(q * .16 - .05, () => w.fx.push({ t: 'slash', x, y, a, r: r * q, arc: sk.arc, el: n.el, brass: true })); if (!own) return; crush(w, x + C(a) * r * .5, y + S(a) * r * .5, r * .5);
  for (const m of w.near(x, y, r)) { const q = Math.atan2(m.y - y, m.x - x) - a; if (Math.abs(Math.atan2(S(q), C(q))) < sk.arc || H(m.x - x, m.y - y) < .8) w.hit(m, n, { knock: 1.9, fx: x, fy: y }); }
}
// You whistle, and there they are.
function colony(w, src, sk, ax, ay, n, own, r) {
  const a = Math.atan2(ay - src.y, ax - src.x), L = sk.range, count = sk.count2 + (own ? w.st.pups || 0 : 0); if (n.f?.ghost) twin(w, src, a, false);
  for (let i = 0; i < count; i++) { const off = (i - (count - 1) / 2) * r * 1.5, x = src.x - C(a) * 1.6 - S(a) * off, y = src.y - S(a) * 1.6 + C(a) * off, dur = .75, seen = new Set(); w.after(.05 + (i * 2 % count) * .12, () => { w.fields.push({ k: 'pup', x, y, r, a, len: L, t: 0, dur, el: n.el, big: sk.x === 'old' ? 1.5 : 1 }, { k: 'wake', x, y, r, a, len: L, t: 0, dur: dur + .3, el: n.el }); w.fx.push({ t: 'sfx', k: 'bark', x, y }); if (!own) return;
    for (let j = 0; j <= 10; j++) w.after(j / 10 * dur, () => { const X = x + C(a) * L * j / 10, Y = y + S(a) * L * j / 10; crush(w, X, Y, r); for (const m of w.near(X, Y, r)) if (!seen.has(m) && w.zone.sight(src.x, src.y, m.x, m.y)) { seen.add(m); w.hit(m, n, { knock: .5, fx: X - C(a), fy: Y - S(a) }); } }); }); }
}
// Everybody lies down on top of whatever is bothering you.
function huddle(w, src, sk, ax, ay, n, own, r) {
  if (n.f?.ghost) { twin(w, src, src.face || 0, true); const x = src.x, y = src.y; w.fx.push({ t: 'ring', x, y, r, el: n.el }); if (own) for (const m of w.near(x, y, r)) w.hit(m, n, { mult: 2, fx: x, fy: y }); return; }
  const old = w.fields.find(f => f.k === 'huddle' && f.who === src); if (old) old.t = old.dur; w.fields.push({ k: 'huddle', x: src.x, y: src.y, r, t: 0, dur: sk.dur, el: n.el, who: src, own, n, sk, cd: .15, many: sk.count2 + 2 + (own ? w.st.pups || 0 : 0) }); if (own) w.buff({ id: 'huddle', dur: sk.dur, stats: { dr: sk.x === 'pile' ? 24 : 14 } });
}
// Every ninth one is a big one. It takes a moment to get there.
function breaker(w, src, sk, ax, ay, n, own, r) {
  const a = Math.atan2(ay - src.y, ax - src.x); if (n.f?.ghost) twin(w, src, a, false); w.fields.push({ k: 'comber', x: ax, y: ay, sx: src.x, sy: src.y, r, a, t: 0, dur: sk.delay + .5, land: sk.delay, el: 'cold' });
  const go = (x, y, R, k) => { w.fx.push({ t: 'boom', x, y, r: R, el: 'cold' }, { t: 'splat', x, y, n: 16, up: 20, el: 'cold' }, { t: 'sfx', k: 'wave', x, y }, { t: 'shake', v: .3 }); if (!own) return; crush(w, x, y, R); for (const m of w.near(x, y, R)) w.hit(m, n, { mult: k, knock: .8, chill: true, fx: x - C(a), fy: y - S(a) }); };
  w.after(sk.delay, () => { go(ax, ay, r, 1); if (sk.x === 'tenth') w.after(.55, () => go(ax + C(a) * r * .9, ay + S(a) * r * .9, r * .8, .55)); });
}
// Or you could be on it.
function ride(w, src, sk, ax, ay, n, own, r) {
  const a = Math.atan2(ay - src.y, ax - src.x), still = n.f?.ghost; w.fields.push({ k: 'crest', x: src.x, y: src.y, r, a, len: sk.range, t: 0, dur: .75, el: 'cold' }); if (still) twin(w, src, a, true);
  rush(w, src, a, sk.range, .5, r, own, n, still, (m, x, y) => w.hit(m, n, { knock: 2.6, chill: true, fx: m.x - C(a), fy: m.y - S(a) }), () => { w.fx.push({ t: 'ring', x: src.x, y: src.y, r: r * 1.3, el: 'cold', heavy: true }); if (own && sk.x === 'tenth') for (const m of w.near(src.x, src.y, r * 1.6)) w.hit(m, n, { mult: .55, knock: .6, fx: src.x, fy: src.y }); }, true);
}
// Seven tears in the sea, and for a while nobody has to choose.
function bothskins(w, src, sk, ax, ay, n, own, r) {
  const x = src.x, y = src.y; for (let i = 0; i < 7; i++) w.after(i * .07, () => { const a = i / 7 * 6.283; w.fx.push({ t: 'splat', x: x + C(a) * r * .5, y: y + S(a) * r * .5, n: 5, up: 14, el: 'cold' }); });
  w.after(.5, () => { w.fx.push({ t: 'ring', x, y, r, el: 'cold', heavy: true }, { t: 'boom', x, y, r: r * .6, el: 'cold' }, { t: 'shake', v: .5 }, { t: 'sfx', k: 'wave', x, y }); if (!own) return; crush(w, x, y, r); for (const m of w.near(x, y, r)) w.hit(m, n, { knock: .8, chill: true, fx: x, fy: y }); });
  src.bothT = w.time + sk.buff.dur; if (own) { w.buff(sk.buff); if (sk.x === 'long') w.me.life = Math.min(w.st.maxLife, w.me.life + w.st.maxLife * .25); }
}
// ---------- every tick ----------
export function stepSkins(w, dt) {
  for (const f of w.fields) if (f.k === 'huddle') { f.x = f.who.x; f.y = f.who.y; if (f.who.dead) f.t = f.dur; if (!f.own || (f.cd -= dt) > 0 || f.t > f.dur - .05) continue; f.cd += f.sk.every; for (const m of w.near(f.x, f.y, f.r)) w.hit(m, f.n, { knock: .12, fx: f.x, fy: f.y }); }
}
