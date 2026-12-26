// Quick ground. Dry weed burns and passes it on, a puddle carries lightning or freezes over, and oil goes up all at once.
// Where the patches lie comes from the zone's seed. Whoever owns the zone says when one is set off; it never hurts a hero.
import { Rng, dist } from './rng.js';
export const QUICK = {
  weed: { name: 'Dry weed', desc: 'Set fire to something standing in dry weed and the weed burns too, and hands it on to the next patch.' },
  puddle: { name: 'Puddles', desc: 'Lightning on something in a puddle strikes everything in the puddle. Cold freezes it over and holds them there.' },
  oil: { name: 'Spilt oil', desc: 'Fire on something standing in oil goes up all at once.' },
};
export const Q_STATES = ['', 'fire', 'live', 'ice', 'ash'], HOLD = { fire: 3.4, live: .9, ice: 4, ash: Infinity }, NEXT = .55, BITE = .45;
const OIL = ['foundry', 'works', 'pier', 'halt', 'post', 'drain'], DRY = ['flats', 'wreck', 'orchard', 'reeds', 'sands', 'fallow', 'farquay', 'raft', 'attic', 'paper', 'house', 'brink'], WEED = 0, SCRAPS = 1;
const plain = d => !d.town && !d.race && !d.watch && !d.whale && !d.fall && !d.ring && !d.jar && !d.ball && !d.derby && d.gen !== 'arena';
export function placeQuick(z, def, seed) {
  z.quick = []; if (!plain(def) || !z.mobs?.length) return; const rng = new Rng(`quick:${z.id}:${seed}`), packs = new Map(), busy = [z.spawn, z.exit, ...z.chests, ...z.shrines, ...(z.finds || []), ...(z.scenes || [])].filter(Boolean);
  for (const m of z.mobs) if (m.pk !== undefined && !packs.has(m.pk)) packs.set(m.pk, m);
  const lies = (x, y, r) => z.free(x, y, .5) && [[r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => z.free(x + a * .8, y + b * .8, .1)) && (!z.bossAt || dist(x, y, z.bossAt.x, z.bossAt.y) > 6) && busy.every(o => dist(x, y, o.x, o.y) > r + .9) && z.quick.every(q => dist(x, y, q.x, q.y) > (q.r + r) * .72), put = (k, x, y, r, v) => { if (!lies(x, y, r)) return false; z.quick.push({ id: z.quick.length, k, x, y, r, v, s: '', at: 0 }); return true; };
  for (const m of packs.values()) {
    if (z.quick.length > 44) break; const a = rng.next(), b = rng.next(); if (a > .46) continue; const k = OIL.includes(def.set) ? b < .6 ? 'oil' : 'puddle' : DRY.includes(def.set) ? b < .66 ? 'weed' : 'puddle' : 'puddle', v = ['paper', 'attic', 'house'].includes(def.set) ? SCRAPS : WEED;
    if (k === 'weed') { let x = m.x, y = m.y, t = rng.next() * 6.28; for (let i = 0, n = rng.int(3, 5); i < n; i++) { const r = rng.range(.95, 1.3); put(k, x, y, r, v); t += rng.range(-.9, .9); x += Math.cos(t) * r * 1.6; y += Math.sin(t) * r * 1.6; } }
    else for (let i = 0; i < 4; i++) if (put(k, m.x + rng.range(-.9, .9), m.y + rng.range(-.9, .9), rng.range(1.5, 2) - i * .2, 0)) break;
  }
}
const inside = (w, q, but) => { const l = []; for (const o of w.mobs.values()) if (o !== but && !o.dead && !o.duel && !w.sealed(o) && dist(o.x, o.y, q.x, q.y) < q.r + .15) l.push(o); return l; };
const lie = (w, q, s) => { q.s = s; q.at = w.time; }, over = (w, q) => q.s && w.time - q.at > HOLD[q.s];
/** Owner only: something at x, y was just burnt (4), chilled (2) or shocked (8). Whatever it stands in may answer. */
export function stir(w, m, v, f, by) {
  if (!(f & 14) || !(v > 0)) return null; for (const q of w.zone.quick || []) { if (dist(m.x, m.y, q.x, q.y) > q.r + .1) continue; const s = answer(q, f); if (!s) continue; setOff(w, q, s, v, by, m); return s; } return null;
}
/** What a patch does about it. Nothing at all, mostly. */
export const answer = (q, f) => q.k !== 'puddle' ? f & 4 && !q.s ? 'fire' : null : f & 8 && !q.s ? 'live' : f & 2 && !q.s ? 'ice' : null;
function setOff(w, q, s, v, by, m) {
  lie(w, q, s); q.v0 = v; q.by = by; q.bite = w.time + BITE; w.send(['gk', q.id, Q_STATES.indexOf(s), by]); shown(w, q, s, by); const hurt = (o, d) => { if (!o.awake) w.brain.wake(o); o.quiet = 0; o.hp -= d / w.mobMax(o); if (o.hp <= 0) w.kill(o, by); };
  if (s === 'live') for (const o of inside(w, q, m)) { o.shock = 3; hurt(o, v * .5); } else if (s === 'ice') for (const o of inside(w, q)) { o.chill = 2.2; if (!o.def.boss) o.pin = Math.max(o.pin || 0, .9); if (!o.awake) w.brain.wake(o); } else if (q.k === 'oil') for (const o of inside(w, q, m)) hurt(o, v * .7);
}
/** Everybody: patches go back to what they were. Owner: fire bites, and looks for more to burn. */
export function stepQuick(w) {
  const l = w.zone.quick; if (!l?.length) return; for (const q of l) {
    if (!q.s) continue; if (over(w, q)) { lie(w, q, q.s === 'fire' ? 'ash' : ''); continue; } if (!w.owner || q.s !== 'fire' || !(q.v0 > 0)) continue;
    if (q.k === 'weed' && !q.gave && w.time - q.at > NEXT) { q.gave = true; for (const o of l) if (o.k === 'weed' && !o.s && dist(o.x, o.y, q.x, q.y) < (o.r + q.r) * 1.12) setOff(w, o, 'fire', q.v0, q.by); }
    if (w.time > q.bite) { q.bite = w.time + BITE; for (const o of inside(w, q)) { if (!o.awake) w.brain.wake(o); o.quiet = 0; o.hp -= q.v0 * .1 / w.mobMax(o); if (o.hp <= 0) w.kill(o, q.by); } }
  }
}
const SAY = { fire: ['Up it goes', 'fire'], live: ['Live water', 'storm'], ice: ['Frozen over', 'cold'] };
function shown(w, q, s, by) {
  w.fx.push({ t: 'sfx', k: s === 'live' ? 'arc' : s === 'ice' ? 'shatter' : 'boom', x: q.x, y: q.y }, { t: 'ring', x: q.x, y: q.y, r: q.r, el: SAY[s][1], slow: s !== 'live' }); if (q.k === 'oil') w.fx.push({ t: 'boom', x: q.x, y: q.y, r: q.r, el: 'fire' });
  if (by !== w.id) return; const c = w.ch; (c.tally ||= {}).ground = (c.tally.ground || 0) + 1; if (c.tips && !c.tips.quick) { c.tips.quick = 1; w.say({ weed: 'Dry weed burns, and passes it on', puddle: s === 'ice' ? 'Cold freezes a puddle and whoever is in it' : 'Lightning strikes everything in the same puddle', oil: 'Oil goes up all at once. Hit them while they stand in it' }[q.k], 'good'); }
}
export function heardQuick(w, id, k, by) { const q = w.zone.quick?.[id], s = Q_STATES[k]; if (!q || !SAY[s] || q.s === 'ash') return; lie(w, q, s); q.v0 = 0; shown(w, q, s, by); }
