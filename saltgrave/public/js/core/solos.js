// Three more things to meet in the later places, each player's own: a lamp that still turns and does not like you, an otter
// with three pots, and stars that fall if you ask them to.
import { dist } from './rng.js';
export const SOLO = new Set(['beam', 'pots', 'stars']), LATE = 16;
export const ARMS = 3, REACH = 7.2, TURN = .85, WIDE = .12; // the lamp: how many beams, how far, how fast, half as wide as this
export const MIX = [[3, .56], [5, .42], [7, .31]], STARS = 7, FALL = .95, GLOW = 2.9;
const one = l => l[Math.random() * l.length | 0];
export const beamAngle = (s, t) => s.a + t * TURN * s.dir;
// ---------- the pots ----------
export const slotPos = (s, i) => ({ x: s.x + (i - 1) * .92, y: s.y - (i - 1) * .92 });
export function potPos(s, j) { const sw = s.swap, k = sw && sw.j.indexOf(j); if (!sw || k < 0) return slotPos(s, s.at[j]); const u = Math.min(1, sw.t / sw.d), e = u * u * (3 - 2 * u), a = slotPos(s, sw.from[k]), b = slotPos(s, sw.from[1 - k]), o = Math.sin(e * Math.PI) * (k ? -.5 : .5); return { x: a.x + (b.x - a.x) * e + o, y: a.y + (b.y - a.y) * e + o }; }
const deal = s => { s.stage = 'show'; s.q = 1.5; s.pearl = Math.random() * 3 | 0; s.swap = null; s.left = MIX[s.n][0]; };
export function soloNear(w, s) {
  const { me } = w, d = dist(me.x, me.y, s.x, s.y); if (s.k === 'beam') return d < 1.5 ? { k: 'scene', s, label: 'Put the lamp out' } : null; if (!s.phase) return d < 1.8 ? { k: 'scene', s, label: s.k === 'pots' ? 'Watch the otter' : 'Pick up the fallen star' } : null;
  if (s.k !== 'pots' || s.stage !== 'pick' || d > 2.4) return null; let b = 0, bd = 9; for (let j = 0; j < 3; j++) { const p = potPos(s, j), q = dist(p.x, p.y, me.x, me.y); if (q < bd) { bd = q; b = j; } } return bd < 1.7 ? { k: 'scene', s, take: b + 1, label: 'Lift this one' } : null;
}
// Returns true when it is over and should pay.
export function soloUse(w, s, pot) {
  if (s.k === 'beam') { w.say(s.hits ? 'The lamp goes out' : 'It never saw you', 'good'); return true; }
  if (!s.phase) { s.phase = 1; s.n = 0; if (s.k === 'pots') { s.at = [0, 1, 2]; deal(s); const m = w.me; for (let i = 0; i < 12 && dist(m.x, m.y, s.x + 1.95, s.y + 1.95) > .1; i++) { const l = dist(m.x, m.y, s.x + 1.95, s.y + 1.95), v = Math.min(.25, l); w.zone.move(m, (s.x + 1.95 - m.x) / l * v, (s.y + 1.95 - m.y) / l * v, .3); } /* back a little, so you can see the pots */ w.say('Watch the pearl', 'good'); } else { s.list = []; s.t = .6; s.got = 0; s.field = w.zone.flood(s.x, s.y); w.say('More are coming. Be there when they land', 'good'); } w.fx.push({ t: 'sfx', k: 'shrine' }); return false; }
  if (s.k !== 'pots' || s.stage !== 'pick' || !(pot > 0)) return false; s.lift = pot - 1; s.stage = 'lift'; s.q = 1.1; s.right = s.lift === s.pearl; w.fx.push({ t: 'sfx', k: s.right ? 'rare' : 'crack' }); return false;
}
export function soloStep(w, s, dt, call) {
  const { me, zone: z } = w;
  if (s.k === 'beam') {
    const d = dist(me.x, me.y, s.x, s.y); if (me.dead || d > REACH || d < 1.3 || w.time < (s.rest || 0)) return false; const at = Math.atan2(me.y - s.y, me.x - s.x), step = 6.2832 / ARMS, off = (((at - beamAngle(s, w.time)) % step) + step) % step;
    if (z.scenes.some(q => q.k === 'sluice' && q.phase === 1) || Math.min(off, step - off) > WIDE + .18 / d || !z.sight(s.x, s.y, me.x, me.y)) return false; s.rest = w.time + 1.1; s.hits = (s.hits || 0) + 1; w.fx.push({ t: 'ring', x: me.x, y: me.y, r: 1.3, el: 'fire', heavy: true }, { t: 'sfx', k: 'curse' }, { t: 'shake', v: .35 }); if (s.hits === 1) w.say('It sees you. Follow a beam in', 'bad');
    me.dash = null; for (let i = 0; i < 30 && dist(me.x, me.y, s.x, s.y) < REACH + .4; i++) z.move(me, Math.cos(at) * .25, Math.sin(at) * .25, .3); if (s.hits < 4) call(s, me.x, me.y); w.hurt(w.st.maxLife * .1, 'fire', z.def.lvl, false); return false;
  }
  if (s.phase !== 1) return false; if (me.dead || dist(me.x, me.y, s.x, s.y) > 16) { s.phase = 0; s.n = 0; s.list = null; s.swap = null; return false; }
  if (s.k === 'pots') {
    if (s.stage === 'pick') return false; if (s.stage === 'mix') { if (s.swap) { s.swap.t += dt; if (s.swap.t < s.swap.d) return false; const [a, b] = s.swap.j; [s.at[a], s.at[b]] = [s.at[b], s.at[a]]; s.swap = null; } if (!s.left--) { s.stage = 'pick'; w.say('Which one?'); return false; } const a = Math.random() * 3 | 0, b = (a + 1 + (Math.random() * 2 | 0)) % 3; s.swap = { j: [a, b], from: [s.at[a], s.at[b]], t: 0, d: MIX[s.n][1] }; w.fx.push({ t: 'sfx', k: 'click' }); return false; }
    if ((s.q -= dt) > 0) return false; if (s.stage === 'show') { s.stage = 'mix'; return false; }
    if (s.right) { s.n++; if (s.n >= MIX.length) { w.say('All three. The otter hands it over, outraged', 'good'); return true; } w.say(one(['Again. Faster', 'The otter narrows its eyes', 'Beginner\'s luck, says the otter\'s face']), 'good'); deal(s); return false; }
    w.say(s.n ? 'Wrong one. You keep what you won' : 'Wrong one. The otter is delighted', s.n ? 'good' : 'bad'); return true;
  }
  if ((s.t -= dt) <= 0 && s.n < STARS) {
    s.t = 1.75; s.n++; const from = s.list.at(-1) || me, ok = []; for (let y = Math.max(0, s.y - 7 | 0); y < Math.min(z.h, s.y + 8); y++) for (let x = Math.max(0, s.x - 7 | 0); x < Math.min(z.w, s.x + 8); x++) { const f = s.field[x + y * z.w], d = dist(x + .5, y + .5, from.x, from.y); if (f >= 0 && f <= 8 && d > 2.5 && d < 5.5 && z.free(x + .5, y + .5, .35) && z.sight(from.x, from.y, x + .5, y + .5)) ok.push([x + .5, y + .5]); }
    const [x, y] = ok.length ? one(ok) : [s.x, s.y]; s.list.push({ x, y, t: 0 });
  }
  for (const q of s.list) { if (q.end) continue; const was = q.t; q.t += dt; if (was < FALL && q.t >= FALL) w.fx.push({ t: 'ring', x: q.x, y: q.y, r: 1, el: 'storm' }, { t: 'sfx', k: 'toll1', x: q.x, y: q.y }); if (q.t >= FALL && dist(q.x, q.y, me.x, me.y) < 1.05) { q.end = 1; s.got++; w.fx.push({ t: 'sfx', k: 'pick' }, { t: 'word', x: q.x, y: q.y, v: `${s.got}`, el: 'storm' }); } else if (q.t > FALL + GLOW) q.end = 2; }
  if (s.n < STARS || s.list.some(q => !q.end)) return false; w.say(s.got === STARS ? 'Every last one' : s.got > 4 ? `${s.got} of ${STARS}. Your pockets are humming` : s.got ? `${s.got} of ${STARS}. The rest went out` : 'They all went out', s.got ? 'good' : 'bad'); return true;
}
export const soloRanks = s => s.k === 'beam' ? s.hits ? [2, 1] : [2, 2, 2] : s.k === 'pots' ? [[0], [1, 1], [2, 1, 1], [2, 2, 2]][s.n] : s.got === STARS ? [2, 2, 2] : s.got > 4 ? [2, 2] : s.got > 2 ? [2, 1] : s.got ? [1] : [0];
