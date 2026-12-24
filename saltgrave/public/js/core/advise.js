// Advice for people who would rather fight than read: which point to take next.
import { computeStats, skillNumbers, usable } from './stats.js';
import { TREE, pathTo } from './passives.js';
import { eyesOf } from './glass.js';
import { startOf, passivePoints } from './character.js';
import { worth } from './laws.js';
// One number for how strong a character is: what the main attack does, against how much it can take.
export function strength(ch) { const s = computeStats(ch), sid = ch.bar[0] || 'swing', n = skillNumbers(sid, ch, s), life = (s.maxLife + s.maxWard) * (1 + s.armourT / 700) * (1 + s.evasionT / 900) * (1 + (s.rFire + s.rCold + s.rStorm) / 400) * (1 + (s.lifeReg || 0) / s.maxLife * 4), [does, lasts] = worth(s); return (usable(sid, s) ? n.dps * does : 1) ** .62 * (life * lasts) ** .5; }
export function suggestNode(ch) {
  if (passivePoints(ch) < 1) return null; const now = strength(ch), start = startOf(ch); let best = null;
  for (const n of TREE) { if (n.kind === 'small' || n.kind === 'start' || n.kind === 'keystone' || n.kind === 'setting' || ch.tree.includes(n.id)) continue; const path = pathTo(ch.tree, start, n.id, eyesOf(ch)); if (!path?.length || path.length > 9) continue; const v = (strength({ ...ch, tree: [...ch.tree, ...path] }) / now - 1) / path.length; if (!best || v > best.v) best = { v, step: path[0], goal: n.id }; }
  return best;
}
