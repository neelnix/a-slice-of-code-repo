// One-thumb play. You walk; your hero fights whatever you walk up to. The dodge and the big one stay yours.
// Walk away from something and the hands come down at once, because swinging slows the feet.
import { SKILLS } from './data.js'; import { handOf, rankOf } from './cards.js'; import { handsMax } from './graves.js'; import { hooksOf } from './hooks.js'; import { hidden } from './habits.js';
export const AUTO = { '': 'You press everything', swing: 'The plain blow goes by itself', all: 'All but the dodge and the big one', own: 'They walk as well, where you have beaten the boss' }, autoOf = v => v === 'swing' || v === 'all' || v === 'own' ? v : '', handsOf = v => autoOf(v) === 'own' ? 'all' : autoOf(v);
import { gauge } from './steam.js'; import { PINS, fenced, off as near, pinsOf, ropesOf } from './rope.js';
const H = Math.hypot, dist = (a, b) => H(a.x - b.x, a.y - b.y), CLOSE = ['nova', 'spin', 'arc', 'hours', 'hush', 'clout', 'valve', 'knockoff', 'ropesend', 'boom', 'rigging', 'looper', 'bigkite'];
// How far off a skill still lands, and what it is worth.
export function reachOf(w, k) { const n = w.num(k), s = n.sk, a = n.area || 1; return s.exec === 'proj' ? s.speed * s.life * .9 : CLOSE.includes(s.exec) ? s.r * a * .9 : s.exec === 'strafe' ? s.speed * s.life * .8 : s.exec === 'moths' ? 6 : s.great ? s.exec === 'dawn' || s.exec === 'great' ? s.r * .8 : 8 : s.exec === 'slam' ? s.reach + s.r * a * .7 : s.range || 99; }
export const worthOf = (w, k) => { const n = w.num(k); return n.dps * (n.sk.tags.includes('area') ? 2 : 1); };
// Hauling is worth it once enough lines run through something; stringing once there are corners to string.
export function hooked(w, k, t) {
  const e = SKILLS[k].exec, me = w.me; if (e !== 'haul' && e !== 'string') return true; const l = hooksOf(w, me); if (e === 'string') return l.filter(q => dist(q, t) < 5).length >= 3; let n = 0;
  for (const q of l) { const L = dist(q, me) || 1, ux = (q.x - me.x) / L, uy = (q.y - me.y) / L; for (const m of w.mobs.values()) { if (m.dead || dist(m, me) > 9) continue; const f = (m.x - me.x) * ux + (m.y - me.y) * uy, s = Math.abs((m.x - me.x) * uy - (m.y - me.y) * ux); if (f > 0 && f < L && s < .45 + m.r) n++; } } return n >= 4 || n > 0 && l.length >= 7;
}
// Is this the moment for it? Things that stand about are not set twice, songs are not sung over themselves, a poor hand is held.
export function timely(w, k, t) {
  const s = SKILLS[k], e = s.exec, me = w.me, st = w.st; if (e === 'buff') return !me.buffs.some(b => b.id === (w.num(k).sk.buff || s.buff)?.id) && t.awake;
  // Steam is let out near the top, or early to finish something; tea is for when you need it; and nobody shovels at ninety.
  // Pins until there is a ring round somebody, then heave; and a hammock is for when you need one.
  if (e === 'peg') { const sets = ropesOf(w, me), l = pinsOf(w, me); return !fenced(sets, t.x, t.y) || l.length < PINS + (w.st.pegUp || 0) && l.every(p => dist(p, t) < 6) || l.some(p => p.dur - p.t < 2); } if (e === 'heaveho') { const sets = ropesOf(w, me), n = sets.flat().length; return n > 2 && (fenced(sets, t.x, t.y) || sets.flat().some(g => near(g, t.x, t.y) < 1.2)); } if (e === 'hammock') return me.life < st.maxLife * .65;
  if (e === 'valve') { const p = gauge(w).p; return p > 80 || p > 42 && !t.def.boss && t.hp < .3; } if (e === 'brew') return me.life < st.maxLife * .7; if (e === 'coals') return gauge(w).p < 78; if (e === 'radiator') return !w.fields.some(f => f.k === 'radiator' && f.own && dist(f, t) < f.r);
  if (e === 'callit') { const h = handOf(w); return rankOf(h) > 1 || h.length > 4; } if (e === 'summon') { const sk = w.num(k).sk, most = sk.x === 'bosun' ? 1 : sk.count + (st.minions || 0), l = w.minions.filter(o => !o.kind); return l.length < most || l.every(o => o.t < 3); }
  if (e === 'getup') return w.minions.filter(o => o.kind === 1 && !o.extra && o.t > 5).length < handsMax(w.body.lvl, st, w.num('getup').sk.x);
  if (e === 'bell') return w.lamps.filter(q => q.own && q.bell && q.t < q.dur - 2 && dist(q, me) < 6).length < 2; if (e === 'lamp' && !s.every) return w.lamps.filter(q => q.own && !q.sun && !q.bell && !q.left && q.t < q.dur - 2 && dist(q, t) < 7).length < s.max + (st.lamps || 0);
  if (e === 'trap') return w.traps.filter(q => q.own && dist(q, t) < 5).length < 3; return hooked(w, k, t);
}
export const off = w => !!(w.zone.def.town && !w.yard || w.duel && !w.duel.tug || w.derby || w.ball || w.snow || w.me.dead || w.me.dash);
// What to do this moment: { slot, x, y }, { step: angle } to walk up to it, or nothing. push is where the thumb points, l from 0 to 1.
export function oneThumb(w, mode, push = { x: 0, y: 0, l: 0 }) {
  if (!mode || off(w) || w.me.act) return null; const me = w.me, bank = !!w.bank, z = w.zone; let t = null, bd = 1e9;
  for (const m of w.mobs.values()) {
    if (m.dead || hidden(m) || m.duel && !w.duel?.tug || w.time < (m.born || 0) || w.sealed(m)) continue; const d = dist(m, me); if (d > 11 || !m.awake && (bank || d > 6 + m.r)) continue;
    if (push.l > .4 && d > .5 && ((m.x - me.x) * push.x + (m.y - me.y) * push.y) / d < -.2) continue; const v = d - m.r - (m.rar >= 2 ? .8 : 0) - (m.def.boss ? .5 : 0) - (m.calling && w.time - m.calling.t < m.calling.dur ? 3 : 0); if (v < bd && z.sight(me.x, me.y, m.x, m.y)) { bd = v; t = m; }
  }
  if (!t) return null; const d = Math.max(0, dist(t, me) - t.r), bar = w.body.bar, ok = i => bar[i] && !SKILLS[bar[i]].tags.includes('travel') && !((me.cds[bar[i]] || 0) > 0) && d < reachOf(w, bar[i]) && w.num(bar[i]).sk.exec;
  if (mode === 'all') { const l = [1, 2, 3].filter(i => ok(i) && me.mana > w.num(bar[i]).mana + w.st.maxMana * .1 && timely(w, bar[i], t)), rank = i => ['buff', 'bell', 'summon', 'getup', 'valve', 'brew', 'heaveho', 'hammock', 'tandem'].includes(SKILLS[bar[i]].exec) ? 1e15 : worthOf(w, bar[i]); if (l.length) { const i = l.reduce((a, b) => rank(b) > rank(a) ? b : a); return { slot: i, x: t.x, y: t.y }; } }
  if (ok(0)) return { slot: 0, x: t.x, y: t.y };
  // Thumb off the glass and a close-up blow in hand: go to them, but not into anything about to land.
  if (push.l <= .14 && bar[0] && reachOf(w, bar[0]) < 3.2 && d < 4.5 && t.awake && !w.marks.some(k => k.foe && H(k.x - me.x, k.y - me.y) < (k.r || k.len || 2) + 1.2) && z.clear(me.x, me.y, t.x, t.y, .3)) return { step: Math.atan2(t.y - me.y, t.x - me.x) }; return null;
}
// It also sees to the flasks, unless you have bet that you would not.
export function sips(w, mode) { const m = w.me; if (mode !== 'all' || off(w) || w.bet && !w.bet.done) return; if (m.life < w.st.maxLife * .42 && m.flask[0] >= 1 && !(m.heal > 0)) w.drink(0); else if (m.mana < w.st.maxMana * .2 && m.flask[1] >= 1 && !(m.healM > 0) && !w.st.bloodMagic) w.drink(1); }
