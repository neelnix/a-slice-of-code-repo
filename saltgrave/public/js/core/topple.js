// Bosses keep their balance, up to a point. Heavy blows, shoves and a fresh chill, shock or burn each take a little of it, and two people take more than twice what one does.
// When it is gone they go down for a few seconds, cannot do a thing, and everything hurts them more (that part is the same as for a leader cut short, core/pack.js).
import { clamp } from './rng.js';
export const FLAT = 3.4, STEADIER = 1.35, SHOVE = .032, STRUCK = .05, BLOWS = 1.6, SETTLE = .009, TEAM = .3, LATELY = 2.5, GAP = .45;
export const balanced = (w, m) => m.def.boss && !m.add && !m.duel && !m.straw && !m.def.still && !w.villain && !(w.pike || w.lane);
/** Owner only, for every blow that lands. */
export function unsettle(w, m, v, f, by, shoved) {
  if (!balanced(w, m) || m.reel > w.time || f === undefined || f === 0 && by === null) return; const now = w.time, who = m.pushers ||= {}; if (by) who[by] = now; let n = 0; for (const k in who) if (now - who[k] < LATELY) n++;
  let g = clamp(v / (w.giant ? m.base * w.mobs.size * 9 : w.mobMax(m)), 0, .2) * BLOWS; if (now - (m.knockT ?? -9) > GAP) { if (shoved) { g += SHOVE; m.knockT = now; } if (f & 2 && !(m.chill > 0) || f & 8 && !(m.shock > 0) || f & 4 && !(m.ign > 0)) { g += STRUCK; m.knockT = now; } }
  m.bal = (m.bal || 0) + g * (1 + TEAM * Math.max(0, n - 1)) / (m.firm || 1); if (m.bal >= 1) { m.bal = 0; m.firm = (m.firm || 1) * STEADIER; w.attack(['ht', m.id]); }
}
export const settle = (m, dt, now) => { if (m.bal > 0) m.bal = Math.max(0, m.bal - SETTLE * dt); if (m.flat) { if (m.reel > now) { m.st = 3; m.t = 1; m.act = m.dash = null; } else { m.flat = false; m.st = m.t = 0; } } };
/** Down it goes, for everybody. */
export function toppled(w, id) {
  const m = w.mobs.get(id); if (!m || m.dead || !m.def.boss) return; m.reel = w.time + FLAT; if (w.owner) { m.flat = true; m.st = 3; m.t = 1; m.act = m.dash = null; } w.fx.push({ t: 'word', x: m.x, y: m.y, v: 'Off balance!' }, { t: 'sfx', k: 'thud' }, { t: 'ring', x: m.x, y: m.y, r: 2.4, el: 'holy', heavy: true }, { t: 'shake', v: .45 });
  const t = w.ch.tally ||= {}; t.topple = (t.topple || 0) + 1; if (w.ch.tips && !w.ch.tips.topple) { w.ch.tips.topple = 1; w.say('Off balance. Everything you do to it now does more', 'good'); }
}
