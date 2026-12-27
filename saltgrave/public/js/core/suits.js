// Which pawned things would suit a hero. On its own, because the advice it leans on loads the character, and the character loads the slips.
import { strength } from './advise.js'; import { CLASSES, SKILLS, kept } from './data.js'; import { itemReq, makeItem, slotOf } from './items.js'; import { KEPT, PAWNED, PLACE_OF } from './pawn.js'; import { computeStats, usable } from './stats.js';
// a kitereel is no use to anybody but a Kitewright: its best lines are about kites
const OWNER = Object.fromEntries(Object.entries(CLASSES).filter(([, c]) => c.skills.some(s => kept(SKILLS[s]))).map(([k, c]) => [c.weapon, k]));
/** What would make this hero strongest, put on in place of what they wear now, by the numbers alone. Nothing they could not use, nor that would stop a skill working. */
export function suits(ch, most = 3) {
  const now = strength(ch), st = computeStats(ch), bar = ch.bar.filter(s => s && SKILLS[s] && usable(s, st)), out = [];
  for (const u of PAWNED) {
    const { id } = u, z = PLACE_OF[id]; if (!ch.open.includes(z) || u.lvl > ch.lvl || (OWNER[u.base] ?? ch.cls) !== ch.cls || Object.values(ch.gear).some(it => it?.u === id)) continue; const it = { ...makeItem({ lvl: Math.max(u.lvl, Math.min(100, ch.lvl)), rar: 3, unique: id, seed: 7 }), q: KEPT }; if (itemReq(it) > ch.lvl) continue;
    const s = slotOf(it); let v = 0; for (const slot of s === 'ring' ? ['ring1', 'ring2'] : [s]) { const c = { ...ch, gear: { ...ch.gear, [slot]: it } }; if (s === 'weapon') { const t = computeStats(c); if (!bar.every(k => usable(k, t))) continue; } v = Math.max(v, strength(c) / now - 1); } if (v >= .03) out.push({ id, v }); }
  return out.sort((a, b) => b.v - a.v).slice(0, most);
}
