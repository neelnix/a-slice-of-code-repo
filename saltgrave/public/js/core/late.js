// The six that come later, one to a class, in the middle of the story. Everybody plays the same cast from the same message,
// so everybody sees it; as with every skill, only your own does harm on your screen.
import { endOld } from './rng.js'; import { thicker } from './stats.js';
import { hooksOf } from './hooks.js';
import { crush } from './smash.js';
import { FORTY } from './forty.js';
import { GRAVES } from './graves.js';
import { SKINS } from './skins.js';
import { CARDS } from './cards.js';
import { STEAM } from './steam.js'; import { ROPE } from './rope.js'; import { KITE } from './kite.js';
const H = Math.hypot, alive = (w, o) => !o.dead;
const nearest = (w, x, y, r, ok = () => true) => { let b = null, bd = r; for (const m of w.near(x, y, r)) { const d = H(m.x - x, m.y - y); if (d < bd && ok(m)) { bd = d; b = m; } } return b; };
const light = m => !m.def.boss && !m.def.part && !m.def.crew && !m.duel && m.rar !== 2;
// Up in the air for show. Where it stands is settled by the blow that sent it.
export const lift = (w, m, dur, h, from) => { m.air = { at: w.time, dur, h, x: from?.x ?? m.x, y: from?.y ?? m.y, over: !!from }; };
export const LATE = { heave, strafe, spout, moths, hush, chum, ...FORTY, ...GRAVES, ...SKINS, ...CARDS, ...STEAM, ...ROPE, ...KITE };
export const lateCast = (w, e, ...a) => LATE[e] && (LATE[e](w, ...a), true);
// Pick up whatever is nearest and throw it at the rest. Too heavy, or nobody about, and it is a lump of the floor.
function heave(w, src, sk, ax, ay, n, own, r) {
  const x = src.x, y = src.y, a = Math.atan2(ay - y, ax - x), far = H(ax - x, ay - y), who = nearest(w, x, y, 2.3, light), dur = sk.delay;
  if (who) { lift(w, who, dur, 74, who); if (own) w.hit(who, n, { mult: .5, pull: 99, pin: true, fx: ax, fy: ay }); } else w.marks.push({ k: 'lump', x: ax, y: ay, sx: x, sy: y, r, t: 0, dur, el: n.el });
  const land = (X, Y, R, mult) => { w.fx.push({ t: 'ring', x: X, y: Y, r: R, el: n.el, heavy: true }, { t: 'shake', v: .22 }, { t: 'sfx', k: 'slam', x: X, y: Y }); if (own) { crush(w, X, Y, R); for (const m of w.near(X, Y, R)) w.hit(m, n, { mult, knock: .5, fx: X + .01, fy: Y }); } };
  w.after(dur, () => { land(ax, ay, r, who ? 1.25 : 1); if (sk.x === 'bounce') { const d = Math.min(2.6, far * .6 + .8), X = ax + Math.cos(a) * d, Y = ay + Math.sin(a) * d; if (!w.zone.sight(ax, ay, X, Y)) return; if (who && !who.dead) lift(w, who, .3, 34); else w.marks.push({ k: 'lump', x: X, y: Y, sx: ax, sy: ay, r: r * .8, t: 0, dur: .3, el: n.el }); w.after(.3, () => land(X, Y, r * .85, .75)); } });
}
// Shot after shot at whatever is nearest, while the feet do as they like.
function strafe(w, src, sk, ax, ay, n, own) {
  const a0 = Math.atan2(ay - src.y, ax - src.x), many = Math.round(sk.ticks * thicker(n.n)), each = n.time / many; let last = null;
  for (let i = 0; i < many; i++) w.after(i * each, () => {
    if (src.dead) return; const reach = sk.speed * sk.life, see = m => !m.duel && w.zone.sight(src.x, src.y, m.x, m.y); let who = nearest(w, src.x, src.y, reach, m => see(m) && m.awake && m !== last) || nearest(w, src.x, src.y, reach, see); if (!who) for (const m of w.near(src.x, src.y, reach)) if (m.duel) who = m;
    last = sk.x === 'both' ? who : null; const a = who ? Math.atan2(who.y - src.y, who.x - src.x) : a0 + (i % 3 - 1) * .12; src.face = a; if (src === w.me) src.left = Math.cos(a) - Math.sin(a) < 0;
    w.shots.push({ x: src.x, y: src.y, vx: Math.cos(a) * sk.speed, vy: Math.sin(a) * sk.speed, life: sk.life, r: sk.size, pierce: n.pierce, el: n.el, kind: 'harpoon', own, n, knock: sk.knock || 0, hitSet: new Set() }); if (i) w.fx.push({ t: 'sfx', k: 'proj', el: n.el, x: src.x, y: src.y });
  });
}
// A waterspout that goes looking for people. Small things go up it, once each.
function spout(w, src, sk, ax, ay, n, own, r) {
  const list = sk.x === 'three' ? [0, 1, 2] : [0]; for (const i of list) { const a = i * 2.09 + .5, at = list.length > 1 ? { x: ax + Math.cos(a) * 1.4, y: ay + Math.sin(a) * 1.4 } : { x: ax, y: ay }; if (!w.zone.sight(src.x, src.y, at.x, at.y)) { at.x = src.x; at.y = src.y; } w.fields.push({ k: 'spout', x: at.x, y: at.y, r, t: 0, dur: sk.dur, el: n.el, who: src, sk, n, own, cd: .2, had: new Set(), a, home: sk.x === 'near' }); } w.fx.push({ t: 'ring', x: ax, y: ay, r, el: n.el, slow: true });
}
// Moths that burn. They go round you until something comes near enough to be worth it.
function moths(w, src, sk, ax, ay, n, own) {
  const lamps = w.lamps.filter(q => q.src === src && !q.sun && !q.bell).length, count = sk.count + lamps * 2; endOld(w.fields, 'moths', src);
  w.fields.push({ k: 'moths', x: src.x, y: src.y, r: 1.5, t: 0, dur: sk.dur, el: n.el, who: src, sk, n, own, cd: .35, list: Array.from({ length: count }, (_, i) => ({ a: i / count * 6.283, h: 18 + i * 7 % 30, x: src.x, y: src.y, d: 0, to: null })) });
}
// Quiet. Nothing in the ring moves. Every ring of a bell meanwhile is put by, and it all sounds at the end.
function hush(w, src, sk, ax, ay, n, own, r) {
  const f = { k: 'hush', x: src.x, y: src.y, r, t: 0, dur: sk.dur, el: n.el, who: src, sk, n, own, rung: 0 }; w.fields.push(f); w.fx.push({ t: 'ring', x: f.x, y: f.y, r, el: 'cold', slow: true }); if (own) for (const m of w.near(f.x, f.y, r)) w.hit(m, n, { mult: .12, pin: true });
  w.after(sk.dur, () => { if (src.dead) return; const R = r * (1 + f.rung * .05); w.fx.push({ t: 'ring', x: f.x, y: f.y, r: R, el: n.el, slow: true, brass: true, heavy: true }, { t: 'sfx', k: 'peal', x: f.x, y: f.y }, { t: 'shake', v: .25 + f.rung * .05 }, ...(f.rung ? [{ t: 'word', x: f.x, y: f.y, v: `${f.rung} put by`, el: n.el, both: f.rung > 3 }] : [])); if (own) { crush(w, f.x, f.y, R); for (const m of w.near(f.x, f.y, R)) w.hit(m, n, { mult: 1 + f.rung * .3, knock: .5, fx: f.x, fy: f.y }); } });
}
export const ringsBy = (w, src) => { const f = w.fields.find(f => f.k === 'hush' && f.who === src && f.t > .05); if (f && f.rung < 6) f.rung++; };
// A bucket over the side. Everybody comes to look. So does something else.
function chum(w, src, sk, ax, ay, n, own, r) {
  w.marks.push({ k: 'chum', x: ax, y: ay, sx: src.x, sy: src.y, r, t: 0, dur: sk.delay, el: n.el }); if (own) w.after(.3, () => { for (const m of w.near(ax, ay, r * 1.5)) w.hit(m, n, { mult: .1, pull: 1.6, fx: ax, fy: ay }); });
  const bite = mult => { const hooks = hooksOf(w, src).filter(q => H(q.x - ax, q.y - ay) < r + .5), k = 1 + Math.min(8, hooks.length) * .1; w.fields.push({ k: 'fish', x: ax, y: ay, r, t: 0, dur: .95, el: n.el, big: r }); w.fx.push({ t: 'ring', x: ax, y: ay, r, el: 'cold', heavy: true }, { t: 'shake', v: .4 }, { t: 'sfx', k: 'bite', x: ax, y: ay });
    for (const m of w.near(ax, ay, r)) if (light(m)) lift(w, m, .5, 46); if (own) { crush(w, ax, ay, r); for (const m of w.near(ax, ay, r)) { w.hit(m, n, { mult: mult * k, chill: true, fx: ax, fy: ay }); if (light(m) && !m.dead && m.hp < .22) w.hit(m, n, { mult: mult * 2 }); } } };
  w.after(sk.delay, () => bite(1)); if (sk.x === 'twice') w.after(sk.delay + .75, () => bite(1));
}
// What moves by itself between blows.
export function stepLate(w, dt) {
  for (const f of w.fields) {
    if (f.k === 'spout') {
      const s = f.who, near = f.home ? null : f.to && !f.to.dead && f.near > w.time ? f.to : nearest(w, f.x, f.y, 9, m => !f.had.has(m.id) && w.zone.sight(f.x, f.y, m.x, m.y)) || nearest(w, f.x, f.y, 9, m => w.zone.sight(f.x, f.y, m.x, m.y)); if (near !== f.to) { f.to = near; f.near = w.time + 1.6; } let to = near; if (f.home) { f.a += dt * 1.9; to = { x: s.x + Math.cos(f.a) * 2.4, y: s.y + Math.sin(f.a) * 2.4 }; }
      if (to) { const d = H(to.x - f.x, to.y - f.y), v = Math.min(d, (f.home ? 7 : 3.1) * dt); if (d > .15) { const x = f.x + (to.x - f.x) / d * v, y = f.y + (to.y - f.y) / d * v; if (f.home || w.zone.sight(f.x, f.y, x, y)) { f.x = x; f.y = y; } } }
      if ((f.cd -= dt) <= 0 && f.t < f.dur - .1) { f.cd += f.sk.every; for (const m of w.near(f.x, f.y, f.r)) { const first = !f.had.has(m.id) && light(m); if (first) { f.had.add(m.id); lift(w, m, 1.1, 60); } if (f.own) w.hit(m, f.n, { chill: true, pin: first, pull: .3, fx: f.x, fy: f.y }); } if (f.own) crush(w, f.x, f.y, f.r); }
    } else if (f.k === 'moths') {
      const s = f.who; f.x = s.x; f.y = s.y; f.cd -= dt; if (s.dead) f.t = f.dur;
      for (const q of f.list) { if (q.to) { q.d += dt / .3; const m = q.to; if (!m.dead) { q.tx = m.x; q.ty = m.y; } if (q.d >= 1) { q.gone = true; w.fx.push({ t: 'boom', x: q.tx, y: q.ty, r: f.sk.r, el: f.el }); if (f.own) for (const o of w.near(q.tx, q.ty, f.sk.r * f.n.area)) w.hit(o, f.n, { mult: o === m ? 1 : .5 }); } } else { q.a += dt * 2.3; q.x = s.x + Math.cos(q.a) * 1.35; q.y = s.y + Math.sin(q.a) * 1.35; } }
      f.list = f.list.filter(q => !q.gone); if (f.cd <= 0) { f.cd = f.sk.every2; const q = f.list.find(q => !q.to), m = q && nearest(w, s.x, s.y, f.sk.range, m => w.zone.sight(s.x, s.y, m.x, m.y) && !f.list.some(o => o.to === m && m.hp < .2)); if (m) { q.to = m; q.sx = q.x; q.sy = q.y; q.tx = m.x; q.ty = m.y; } } if (!f.list.length) f.t = f.dur;
    } else if (f.k === 'hush' && f.sk.x === 'walk') { f.x = f.who.x; f.y = f.who.y; }
  }
}
