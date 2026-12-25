// Advice for people who would rather fight than read: which point to take next.
import { computeStats, runeFits, runeSlots, skillNumbers, usable } from './stats.js'; import { RUNES, SKILLS } from './data.js';
import { TREE, pathTo } from './passives.js';
import { eyesOf } from './glass.js';
import { startOf, passivePoints, socket, takeNode } from './character.js';
import { worth } from './laws.js';
// One number for how strong a character is: what the main attack does, against how much it can take.
export function strength(ch) { const s = computeStats(ch), sid = ch.bar[0] || 'swing', n = skillNumbers(sid, ch, s), life = (s.maxLife + s.maxWard) * (1 + s.armourT / 700) * (1 + s.evasionT / 900) * (1 + (s.rFire + s.rCold + s.rStorm) / 400) * (1 + (s.lifeReg || 0) / s.maxLife * 4), [does, lasts] = worth(s); return (usable(sid, s) ? n.dps * does : 1) ** .62 * (life * lasts) ** .5; }
export function suggestNode(ch) {
  if (passivePoints(ch) < 1) return null; const now = strength(ch), start = startOf(ch); let best = null;
  for (const n of TREE) { if (n.kind === 'small' || n.kind === 'start' || n.kind === 'keystone' || n.kind === 'setting' || ch.tree.includes(n.id)) continue; const path = pathTo(ch.tree, start, n.id, eyesOf(ch)); if (!path?.length || path.length > 9) continue; const v = (strength({ ...ch, tree: [...ch.tree, ...path] }) / now - 1) / path.length; if (!best || v > best.v) best = { v, step: path[0], goal: n.id }; }
  return best;
}
// The whole lot, for somebody who came back to ten of them. Stops early on a slow phone rather than hang it, and says how many it took.
export function takeAll(ch, ms = 900) { const t0 = Date.now(); let n = 0; while (Date.now() - t0 < ms) { const g = suggestNode(ch); if (!g || !takeNode(ch, g.step)) break; n++; } return n; }
// What a skill is worth with these runes in it: how hard it hits, how many it reaches, and a little for what a number does not show.
const HALF = { leech: .012, cull: .004, cdr: .001, pierce: .06, proj: .05 };
export function runeWorth(ch, st, sid, set) {
  const c = { ...ch, sockets: { ...ch.sockets, [sid]: set } }, n = skillNumbers(sid, c, st); const go = SKILLS[sid].tags.includes('travel'); let v = (n.dps || 1) ** (go ? .25 : 1) * Math.max(1, n.area || 1) ** .8; if (n.cd > .5 && n.time) v *= (n.time + 3) / (n.time + n.cd * .5 + 1.5);
  for (const r of set) if (r) { const d = RUNES[r]; for (const k in HALF) v *= 1 + (d.stats[k] || 0) * HALF[k]; if (d.way) v *= 1.06; if (r === 'patience') v *= 1.15; } if (go) v *= 3 / (1 + n.cd); return v * (30 / (30 + n.mana)) ** (ch.bar[0] === sid ? .8 : .4);
}
// Fills empty slots on the skills that are in use, the best rune for each. Nothing already chosen is moved. Returns what went where.
export function fitRunes(ch, dry = false) {
  const st = computeStats(ch), slots = runeSlots(ch.lvl), out = [], at = {};
  for (const sid of new Set(ch.bar)) { if (!sid || !SKILLS[sid]) continue; const set = at[sid] = [...(ch.sockets[sid] || [])];
    for (let i = 0; i < slots; i++) { if (set[i]) continue; let best = null, bv = 0; for (const r in ch.runes) { if (!RUNES[r] || RUNES[r].odd || !ch.runes[r] || set.includes(r) || !runeFits(r, sid)) continue; const v = dry ? 1 : runeWorth(ch, st, sid, Object.assign([...set], { [i]: r })); if (v > bv) { bv = v; best = r; } } if (!best) break; set[i] = best; out.push([sid, best]); if (!dry) socket(ch, sid, i, best); } }
  return out;
}
