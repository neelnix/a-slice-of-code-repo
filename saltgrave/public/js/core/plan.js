// A plan: how somebody built their hero, to be followed by anybody of the same class. The passives are in the order they were taken,
// so following one is levelling up the way they did. It holds no gear and nothing about them but a name.
import { CLASSES, RUNES, SKILLS } from './data.js'; import { TREE, canTake, pathTo, startNode } from './passives.js'; import { runeFits, runeSlots } from './stats.js'; import { eyesOf } from './glass.js'; import { CALLINGS } from './callings.js';
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), MOST = 160, SLOTS = 6;
/** Your hero as they are now, as a plan. */
export const planOf = ch => safePlan({ cls: ch.cls, lvl: ch.lvl, tree: ch.tree, bar: ch.bar, on: Object.fromEntries(ch.bar.filter(Boolean).map(s => [s, (ch.sockets[s] || []).filter(Boolean)])), way: Object.fromEntries(ch.bar.filter(s => ch.hand?.[s]?.v).map(s => [s, ch.hand[s].v])), call: ch.calling?.id });
export function safePlan(v) {
  if (!v || typeof v !== 'object' || !own(CLASSES, v.cls)) return null; const tree = [...new Set(Array.isArray(v.tree) ? v.tree.slice(0, MOST) : [])].filter(i => Number.isInteger(i) && TREE[i] && TREE[i].kind !== 'start'), bar = Array.from({ length: SLOTS }, (_, i) => { const s = Array.isArray(v.bar) ? v.bar[i] : null; return own(SKILLS, s) && !SKILLS[s].made && (!SKILLS[s].great || SKILLS[s].great === v.cls) ? s : null; });
  if (!tree.length && !bar.some(Boolean)) return null; const on = {}, way = {}; for (const s of bar) if (s) { const l = v.on && typeof v.on === 'object' && own(v.on, s) && Array.isArray(v.on[s]) ? [...new Set(v.on[s])].filter(r => own(RUNES, r) && runeFits(r, s)).slice(0, 4) : []; if (l.length) on[s] = l; const w = v.way && typeof v.way === 'object' && own(v.way, s) ? v.way[s] : 0; if (w === 1 || w === 2) way[s] = w; }
  return { cls: v.cls, lvl: Math.max(1, Math.min(99, Number.isFinite(v.lvl) ? Math.round(v.lvl) : 1)), tree, bar, on, way, ...(own(CALLINGS, v.call) && CALLINGS[v.call].cls === v.cls ? { call: v.call } : {}) };
}
/** The one being followed, with whose it is. */
export function safeFollow(v) { const p = safePlan(v), n = typeof v?.n === 'string' ? v.n.replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 16) : ''; return p ? { ...p, n: n || 'Somebody' } : undefined; }
export const planName = p => `Level ${p.lvl} ${CLASSES[p.cls].name}${p.bar[0] ? `, ${SKILLS[p.bar[0]].name}` : ''}`;
export const planGot = (ch, p = ch.plan) => { const has = new Set(ch.tree); return { n: p.tree.filter(i => has.has(i)).length, of: p.tree.length, off: ch.tree.filter(i => !p.tree.includes(i)).length }; };
/** The next passive to take: the first of theirs that can be had now, or else the first step of the way to one that cannot. */
export function planNext(ch, p = ch.plan) {
  if (!p) return null; const has = new Set(ch.tree), left = p.tree.filter(i => !has.has(i)), at = startNode(CLASSES[ch.cls].start), eyes = eyesOf(ch); if (!left.length) return null; const now = left.find(i => canTake(ch.tree, at, i, eyes)); if (now !== undefined) return now;
  let best = null; for (const i of left) { const q = pathTo(ch.tree, at, i, eyes); if (q?.length && (!best || q.length < best.length)) best = q; } return best?.[0] ?? null;
}
/** What their skills and runes would change here, and what is still missing for it. set() is told what to put where. */
export function planFit(ch, p = ch.plan, put = null) {
  const out = { skills: [], runes: [], want: [], later: [] }, slots = runeSlots(ch.lvl); p.bar.forEach((s, i) => { if (!s) return; if (ch.lvl < SKILLS[s].lvl) { out.later.push(s); return; } if (i < 5 && !SKILLS[s].great && ch.bar[i] !== s && !(ch.bar[0] === s && !ch.bar[i])) { out.skills.push([i, s]); put?.skill(i, s); }
    (p.on[s] || []).forEach((r, j) => { if (!ch.runes[r]) { if (!out.want.includes(r)) out.want.push(r); } else if (j < slots && !(ch.sockets[s] || []).slice(0, slots).includes(r)) { out.runes.push([s, j, r]); put?.rune(s, j, r); } }); }); return out;
}
