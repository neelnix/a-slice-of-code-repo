// Nineteen late finds that change a rule rather than a number: one for every place you can wear something, and one weapon for
// each class. All of it is worked out by whoever wears it; what friends should see, they work out from the letters in your look.
import { SKILLS, ELEMENTS } from './data.js';
import { WALL, VOID } from './zone.js';
const H = Math.hypot;
export const LAWS = ['slack', 'toast', 'double', 'slate', 'refrain', 'goodmoney', 'tides', 'longway', 'nomiss', 'longbreath', 'bothends', 'nobodyrang', 'fetch', 'unpaid', 'twoskins', 'fifthace', 'watchedpot', 'standingrig', 'nobodyholding'];
export const REST = 1, TIDE = 6, FARE = 20, OWED = 4, STRUCK = .25, BREATHS = 10, TURNS = 2;
// Is another player wearing it? Their look comes from their own game, so it only ever changes a picture.
export const wears = (p, id) => String(p?.wep || '').split('.')[11]?.split('-').includes(id) || false;
const times = (n, k) => ({ ...n, total: n.total * k, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * k])) });
const mine = w => !w.fall && !w.duel;

// ---------- before a skill ----------
// A second of doing nothing, and the next one is free and heavier.
export const rested = w => !!w.st.slack && w.time - (w.lastAny ?? -9) >= REST;
export function before(w, act, n) {
  const st = w.st, travel = n.sk.tags.includes('travel');
  if (n.total && act.rested) { n = times(n, 1 + st.slack / 100); w.fx.push({ t: 'ring', x: w.me.x, y: w.me.y, r: 1.2, el: n.el, slow: true }); }
  if (n.total && st.pay && mine(w) && w.ch.salt >= FARE) { w.ch.salt -= FARE; n = times(n, 1 + st.pay / 100); w.paid = w.time; }
  if (!travel) w.lastAny = w.time + (act.dur || 0) * .5; return n;
}
// ---------- after it ----------
const SING = new Set(['arc', 'slam', 'nova', 'proj', 'chain', 'rain', 'keg', 'wall', 'vortex', 'drag', 'hours', 'heave', 'castoff', 'net', 'chum', 'hush', 'ice', 'spout', 'carillon']);
export const sings = sid => { const sk = SKILLS[sid]; return !!sk && !sk.tags.includes('great') && !sk.tags.includes('travel') && SING.has(sk.exec); };
export function after(w, act, n, play) {
  const st = w.st, m = w.me, sk = n.sk; if (sk.tags.includes('travel') || !n.total) return;
  if (st.refrain && !sk.great) { const was = w.sung; w.sung = act.sid; if (was && was !== act.sid && sings(was) && w.body.bar.includes(was)) { const e = times(w.num(was), st.refrain / 100); w.after(.24, () => { if (!m.dead && w.body.bar.includes(was)) { w.refT = w.time; play(was, act.ax, act.ay, e); } }); } }
  if (st.quake && sk.tags.includes('melee')) quake(w, n, Math.atan2(act.ay - m.y, act.ax - m.x), st.quake / 100);
  if (st.swell && sk.tags.includes('spell')) { const k = Math.min(BREATHS, (m.buffs.find(b => b.id === 'swell')?.n || 0) + 1); w.buff({ id: 'swell', n: k, dur: 6, stats: { moreDmg: st.swell * k } }); }
}
// The blow carries on through the ground, the way you were facing, until there is rock in the way.
function quake(w, n, a, k) {
  const z = w.zone, x0 = w.me.x, y0 = w.me.y, seen = new Set();
  for (let i = 0; i < 6; i++) { const d = 1.6 + i * 1.15, x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d; if ([WALL, VOID].includes(z.at(x, y))) break;
    w.after(.1 + i * .05, () => { w.fx.push({ t: 'splat', x, y, n: 5, up: 7 }, { t: 'pop', x, y, el: n.el, r: .8 }); for (const m of w.near(x, y, .95)) if (!seen.has(m)) { seen.add(m); w.hit(m, n, { mult: k }); } }); }
}
// ---------- shots ----------
// Rock in the way, or no further to go: it looks for somebody else instead of giving up.
export function ricochet(w, s, ox = s.x, oy = s.y) {
  const k = w.st.ricochet; if (!k || !s.own || !s.n || s.hook || s.splash || s.half || s.kind === 'wave' || (s.rico || 0) >= TURNS) return false;
  let best = null, bd = 16; for (const m of w.near(ox, oy, 16)) { const d = H(m.x - ox, m.y - oy); if (d < bd && w.zone.sight(ox, oy, m.x, m.y)) { bd = d; best = m; } } if (!best) return false;
  const a = Math.atan2(best.y - oy, best.x - ox), v = H(s.vx, s.vy); s.rico = (s.rico || 0) + 1; s.x = ox; s.y = oy; s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; s.life = (bd + 2.5) / v; s.pierce = s.n.pierce; s.hitSet.clear(); s.n = times(s.n, k / 100); s.back = true; w.fx.push({ t: 'pop', x: ox, y: oy, el: s.el, r: .5 }); return true;
}
// ---------- what leaves the lantern, the bell and the reel ----------
export function wentOut(w, q) {
  const k = q.own ? w.st.flareup : wears(q.src, 'bothends') && 1; if (!k || q.bell || q.sun || q.gone) return; q.gone = true;
  w.fx.push({ t: 'boom', x: q.x, y: q.y, r: 2.6, el: q.el }, { t: 'sfx', k: 'boom', x: q.x, y: q.y }); if (q.own) for (const m of w.near(q.x, q.y, 2.6)) w.hit(m, q.n, { mult: k / 100, knock: .3, fx: q.x, fy: q.y });
}
export function byItself(w, q, dt) {
  const every = q.own ? w.st.selfring : wears(q.src, 'nobodyrang') && 1.5; if (!every || !q.bell || q.t > q.dur) return; q.alone = (q.alone ?? every) - dt; if (q.alone > 0) return;
  const l = w.near(q.x, q.y, q.r); if (!l.some(m => m.awake)) { q.alone = .15; return; } q.alone = every; q.rung = w.time; w.fx.push({ t: 'ring', x: q.x, y: q.y, r: q.r, el: q.el, slow: true, brass: true }, { t: 'sfx', k: 'answer', x: q.x, y: q.y }); if (q.own) for (const m of l) w.hit(m, q.n, { fx: q.x, fy: q.y });
}
export const fetches = (w, q) => !q.fetched && !q.sk?.great && (q.own ? !!w.st.stayput : wears(q.src, 'fetch'));
// ---------- the one you leave behind ----------
export function leaveBehind(w, src, own) {
  const dur = own ? w.st.double : wears(src, 'double') && 3; if (!dur) return; const id = (own ? w.id : src.id) + 'd'; w.doubles = (w.doubles || []).filter(o => o.id !== id); w.doubles.push({ id, src, own, x: src.x, y: src.y, face: src.face, t: 0, dur, pull: .7 });
}
// ---------- the slate ----------
export function chalked(w, v) { if (!w.st.owed || !mine(w)) return v; const part = v * w.st.owed / 100; w.debt = (w.debt || 0) + part; w.debtT = OWED; return v - part; }
export const strike = w => { if (w.debt > 0) { w.debt *= 1 - STRUCK; if (w.debt < w.st.maxLife * .005) w.debt = 0; } };
// ---------- every tick ----------
export function stepLaws(w, dt) {
  const st = w.st, m = w.me; if (w.doubles?.length) { for (const o of w.doubles) { o.t += dt; if (o.t >= o.dur) w.fx.push({ t: 'pop', x: o.x, y: o.y, el: 'cold', r: .7 }); } w.doubles = w.doubles.filter(o => o.t < o.dur); }
  if (w.debt > 0 && !m.dead) { const v = Math.min(w.debt, w.debt / Math.max(dt, w.debtT) * dt); w.debtT -= dt; w.debt -= v; if (w.debtT <= 0) w.debt = 0; const ward = Math.min(m.ward, v); m.ward -= ward; m.life -= v - ward; if (m.life <= 0) w.fell(); } else w.debt = 0;
  if (st.tides && !m.dead && !w.zone.def.town) { const k = Math.floor(w.time / TIDE) % 2, id = k ? 'low' : 'high'; if (!m.buffs.some(b => b.id === id)) { m.buffs = m.buffs.filter(b => b.id !== 'low' && b.id !== 'high'); w.buff({ id, dur: TIDE - w.time % TIDE + .05, stats: k ? { dr: st.tides } : { moreDmg: st.tides } }); w.fx.push({ t: 'ring', x: m.x, y: m.y, r: k ? 1 : 2, el: k ? 'cold' : 'storm', slow: true }); } }
}
// A blow got through: the breath is lost.
export function broken(w) { const m = w.me; if (m.buffs.some(b => b.id === 'swell')) { m.buffs = m.buffs.filter(b => b.id !== 'swell'); w.refresh(); } }
export const toast = w => { if (!w.st.toast) return; let n = 0; for (const s in w.me.cds) if (w.me.cds[s] > 0 && !SKILLS[s]?.great) { w.me.cds[s] = 0; n++; } if (n) w.fx.push({ t: 'ring', x: w.me.x, y: w.me.y, r: 1.8, el: 'fire', slow: true }); };
export function forget(w) { w.debt = 0; w.doubles = []; w.sung = null; w.lastAny = w.time; }
// ---------- what it is worth ----------
// A rule does not show in the numbers, so this says roughly how much more you do and how much longer you last. Measured, then rounded.
const DOES = { slack: 1.03, toast: 1.05, refrain: 1.3, pay: 1.13, tides: 1.11, quake: 1.3, ricochet: 1.6, returning: 1.45, swell: 1.3, flareup: 1.35, selfring: 1.4, stayput: 1.25, unpaid: 1.2, twoskins: 1.3, handUp: 1.25, nolid: 1.3, keepPins: 1.25, noHand: 1.25 }, LASTS = { toast: 1.1, double: 1.35, owed: 1.35, tides: 1.12 };
export const worth = s => [DOES, LASTS].map(t => Object.entries(t).reduce((v, [k, x]) => s[k] ? v * x : v, 1));
