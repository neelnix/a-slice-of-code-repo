// What the leader of a pack can do besides hit harder. Every one of these shows before it matters, and has an answer:
// kill the shielder first, keep walking from the cold, stand clear of the whirlpool, chase the gilded one.
import { dist } from './rng.js';
import { RARE_MODS } from './data.js';
const R = v => Math.round(v * 100) / 100;
export const SHIELD = 4.6, SHIELDED = .4; // how far it reaches, and what still gets through
// Before level 9 only the plain ones turn up.
export const powersFor = lvl => Object.keys(RARE_MODS).filter(k => lvl >= (RARE_MODS[k].from || 0));
export const howMany = lvl => lvl < 6 ? 1 : lvl < 44 ? 2 : 3;
// Is somebody else keeping this one safe? Worked out the same way on every player's own machine.
export function shieldedBy(w, m) {
  if (!w.guards?.length || m.def.boss || m.duel) return null;
  for (const g of w.guards) if (g !== m && !g.dead && g.awake && !m.mods.includes('shielding') && dist(g.x, g.y, m.x, m.y) < SHIELD) return g;
  return null;
}
// Runs where the monsters live, for a leader that is awake and has somebody to fight.
export function usePowers(brain, m, p, d, dt) {
  const w = brain.w, has = k => m.mods.includes(k), at = (k, every, first = every * .5) => { const c = m.pw ||= {}; c[k] = (c[k] ?? first) - dt * (m.chill > 0 ? .7 : 1); if (c[k] > 0) return false; c[k] = every; return true; }, D = k => Math.round(m.dmg * k);
  if (has('trailing') && m.st === 1 && at('trail', .75)) w.attack(['a', R(m.x), R(m.y), 1.15, 1000, D(.7), m.lvl, 'cold']);
  if (has('flickering') && d > 2 && d < 11 && m.st === 1 && !m.dash && at('flick', 5)) { const a = Math.random() * 6.283, q = w.zone.nearestFree(p.x + Math.cos(a) * 1.9, p.y + Math.sin(a) * 1.9); w.attack(['j', m.id, R(q.x), R(q.y)]); m.st = 3; m.t = .45; }
  if (has('crackling') && d < 8 && at('crack', 5)) { w.attack(['a', R(m.x), R(m.y), 1.5, 700, D(.6), m.lvl, 'storm']); w.after(.7, () => { if (!m.dead && w.owner && m.awake) w.attack(['p', R(m.x), R(m.y), R(Math.random() * 6.28), 8, 6.283, 4.6, D(.6), m.lvl, 'storm']); }); }
  if (has('dragging') && d < 7.5 && at('drag', 8)) w.attack(['w', R(m.x), R(m.y), 5.2, 2100, D(1.4), m.lvl, 'cold']);
}
// One of its own has died near a grieving leader. It takes it badly.
export function grieve(w, dead) {
  for (const m of w.mobs.values()) if (m !== dead && !m.dead && m.awake && m.mods.includes('grieving') && (m.grief || 0) < 6 && dist(m.x, m.y, dead.x, dead.y) < 8) { m.grief = (m.grief || 0) + 1; m.dmg0 = (m.dmg0 || m.dmg) * 1.09; m.rate *= 1.07; m.spd *= 1.05; w.fx.push({ t: 'pop', x: m.x, y: m.y, el: 'fire', r: .8 }); }
}
// It comes apart into three of what it was.
export function split(w, m) { for (let i = 0; i < 3; i++) { const a = i * 2.094 + m.id, q = w.zone.nearestFree(m.x + Math.cos(a) * 1.1, m.y + Math.sin(a) * 1.1); w.summon(m.type, q.x, q.y, Math.max(1, m.lvl - 1)); } }
