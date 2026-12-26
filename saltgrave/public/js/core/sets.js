// Three pegs by the galley door, each with a whole way of fighting on it: what you wear, your skills and runes, the way you
// do them, and your passive tree. Changing over is free, at the harbour. Things on a peg are kept from being sold.
import { SKILLS, RUNES, SLOTS } from './data.js';
import { itemReq, slotOf } from './items.js'; import { swapHands } from './spare.js';
import { canTake, TREE } from './passives.js';
import { eyesOf } from './glass.js';
import { runeFits, runeSlots } from './stats.js';
export const PEGS = 3, PEG_AFTER = 8;
const copy = v => JSON.parse(JSON.stringify(v));
export function hangUp(ch, i) {
  if (!(i >= 0 && i < PEGS)) return false; const l = ch.pegs ||= [null, null, null], gear = {}; for (const s of SLOTS) if (ch.gear[s]) { gear[s] = ch.gear[s].id; if (!ch.gear[s].h) ch.gear[s].lock = true; }
  const hand = {}; for (const s of ch.bar) if (s && ch.hand?.[s]?.v) hand[s] = ch.hand[s].v; const sockets = {}; for (const s of ch.bar) if (s && ch.sockets[s]) sockets[s] = copy(ch.sockets[s]);
  l[i] = { gear, bar: ch.bar.slice(0, 5), sockets, hand, tree: [...ch.tree], lvl: ch.lvl }; return true;
}
// Are you wearing this one, as it was hung up?
export function wearing(ch, i) { const p = ch.pegs?.[i]; return !!p && SLOTS.every(s => !p.gear[s] || ch.gear[s]?.id === p.gear[s]) && p.bar.every((s, j) => (s || null) === (ch.bar[j] || null)) && p.tree.length <= ch.tree.length && p.tree.every(t => ch.tree.includes(t)) && Object.keys(p.hand).every(s => ch.hand?.[s]?.v === p.hand[s]) && Object.keys(p.sockets).every(s => JSON.stringify(p.sockets[s]) === JSON.stringify(ch.sockets[s] || [])); }
export const gone = (ch, i) => { const p = ch.pegs?.[i], have = new Set([...ch.bag, ...Object.values(ch.gear), ...ch.spare ? [ch.spare] : []].map(x => x.id)); return p ? Object.values(p.gear).filter(id => !have.has(id)).length : 0; };
export function putOn(ch, i, start) {
  const p = ch.pegs?.[i]; if (!p) return null; if (p.gear.weapon && ch.spare?.id === p.gear.weapon) swapHands(ch); const all = new Map([...Object.values(ch.gear), ...ch.bag].map(x => [x.id, x])), gear = {}, used = new Set(); let missing = 0;
  for (const s of SLOTS) { const it = p.gear[s] && all.get(p.gear[s]); if (it && !used.has(it.id) && itemReq(it) <= ch.lvl && slotOf(it) === s.replace(/\d$/, '')) { gear[s] = it; used.add(it.id); } else if (p.gear[s]) missing++; }
  for (const s of SLOTS) if (!gear[s]) { const it = ch.gear[s]; if (it && !used.has(it.id)) { gear[s] = it; used.add(it.id); } } // nothing on the peg for it: leave what is there
  for (const s of ['ring1', 'ring2']) if (!gear[s]) { const it = [ch.gear.ring1, ch.gear.ring2].find(r => r && !used.has(r.id)); if (it) { gear[s] = it; used.add(it.id); } }
  ch.gear = gear; ch.bag = [...all.values()].filter(x => !used.has(x.id));
  ch.bar = [...p.bar.map(s => s && SKILLS[s] && ch.lvl >= SKILLS[s].lvl ? s : null), ch.bar[5] ?? null]; if (!ch.bar.some(Boolean)) ch.bar[0] = 'swing'; for (const s in p.sockets) ch.sockets[s] = p.sockets[s].slice(0, runeSlots(ch.lvl)).map(r => r && ch.runes[r] && runeFits(r, s) ? r : null); for (const s in p.hand) if (ch.hand?.[s]) ch.hand[s].v = p.hand[s];
  const room = ch.lvl - 1 + ch.extra, want = [...p.tree], tree = []; for (let more = true; more;) { more = false; for (const t of want) if (tree.length < room && canTake(tree, start, t, eyesOf(ch))) { tree.push(t); more = true; } } ch.tree = tree; return { missing, points: room - tree.length };
}
export const pegName = p => { const l = p.bar.slice(0, 4).filter(Boolean).slice(0, 2).map(s => SKILLS[s].name); return l.join(' and ') || 'Bare hands'; };
export function safePegs(v) {
  if (!Array.isArray(v) || !v.some(Boolean)) return undefined; const has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  const l = Array.from({ length: PEGS }, (_, i) => { const p = v[i]; if (!p || typeof p !== 'object') return null; return {
    gear: Object.fromEntries(SLOTS.filter(s => /^[\w-]{1,24}$/.test(obj(p.gear)[s] || '')).map(s => [s, p.gear[s]])), bar: Array.from({ length: 5 }, (_, j) => has(SKILLS, p.bar?.[j]) && !SKILLS[p.bar[j]].great ? p.bar[j] : null),
    sockets: Object.fromEntries(Object.entries(obj(p.sockets)).filter(([k, r]) => has(SKILLS, k) && Array.isArray(r)).slice(0, 6).map(([k, r]) => [k, r.slice(0, 6).map(x => has(RUNES, x) ? x : null)])), hand: Object.fromEntries(Object.entries(obj(p.hand)).filter(([k, x]) => has(SKILLS, k) && (x === 1 || x === 2)).slice(0, 6)),
    tree: [...new Set(Array.isArray(p.tree) ? p.tree : [])].filter(t => Number.isInteger(t) && TREE[t]).slice(0, 200), lvl: Math.max(1, Math.min(99, p.lvl | 0)) }; });
  return l.some(Boolean) ? l : undefined;
}
