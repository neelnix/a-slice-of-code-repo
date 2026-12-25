// The pattern book: break up a find to learn one of its modifiers, then stamp it on something else.
// A copy is never quite as good as the best there is, an item takes one stamp, and the stamp can be changed.
import { AFFIXES } from './data.js';
import { affixPool, affixTop, slotOf, statText } from './items.js';
export const COPY = .9, PATTERN_FROM = 10;
const byId = Object.fromEntries(AFFIXES.map(a => [a.id, a])), fit = (a, v) => a.dec ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v));
const wide = (a, it) => a.wm && slotOf(it) === 'weapon' ? a.wm : 1; // some count double on a weapon, so the book keeps the plain number
export const patText = (id, v) => statText(byId[id].stat, v), PATTERNS = AFFIXES.map(a => a.id);
export function safePats(v) {
  if (!v || typeof v !== 'object') return undefined; const out = {}; for (const a of AFFIXES) if (Object.hasOwn(v, a.id) && Number.isFinite(v[a.id]) && v[a.id] > 0) out[a.id] = fit(a, Math.min(v[a.id], a.hi * 1.15)); return Object.keys(out).length ? out : undefined;
}
// What breaking an item could teach: [place in its list, modifier, the number, whether that is news].
export function lessons(ch, it) {
  if (!it || it.h || it.lock || it.rar < 1 || it.rar > 2 || !ch.bag.includes(it)) return [];
  return it.mods.map((m, i) => { const a = byId[m.a]; if (!a || m.s) return null; const v = fit(a, m.v / wide(a, it)); return { i, a: m.a, v, news: v > (ch.pats?.[m.a] || 0) }; }).filter(Boolean);
}
export function learn(ch, it, i) {
  const l = lessons(ch, it).find(l => l.i === i); if (!l?.news) return null; (ch.pats ||= {})[l.a] = l.v; ch.bag = ch.bag.filter(x => x !== it); return l;
}
export const stampCost = it => Math.round(it.lvl * [45, 60, 110][it.rar] / 10) * 10 + 50;
const worth = (m, it) => m.v / affixTop(byId[m.a], it);
// How a pattern would go on an item: { v, over } where over is the place it takes, or null when it cannot.
export function stamping(ch, it, id) {
  const a = byId[id], known = ch.pats?.[id]; if (!a || !known || !it || it.h || it.sea || it.rar > 2 || !affixPool(it).includes(a)) return null;
  const v = fit(a, Math.min(known * wide(a, it), affixTop(a, it) * COPY)), at = it.mods.findIndex(m => m.s), same = it.mods.findIndex(m => m.a === id);
  if (same >= 0) { if (it.mods[same].v >= v || at >= 0 && at !== same) return null; return { v, over: same }; } if (at >= 0) { const old = byId[it.mods[at].a]; if (old?.k === a.k) return { v, over: at }; }
  const room = it.rar === 2 ? 3 : 1, kind = it.mods.map((m, i) => ({ m, i })).filter(q => byId[q.m.a]?.k === a.k && q.i !== at); if (kind.length < room) return { v, over: at };
  if (at >= 0) return null; kind.sort((p, q) => worth(p.m, it) - worth(q.m, it)); return { v, over: kind[0].i };
}
export const fitting = (ch, it) => Object.keys(ch.pats || {}).map(id => ({ id, ...stamping(ch, it, id) })).filter(q => q.v);
// Gives the new item, or null. Whoever calls it puts it where the old one was.
export function stamp(ch, it, id) {
  const q = stamping(ch, it, id), c = q && stampCost(it); if (!q || ch.salt < c) return null; ch.salt -= c; const n = { ...it, mods: it.mods.map(m => ({ ...m })) }, m = { a: id, v: q.v, s: 1 }; if (n.rar === 0) n.rar = 1; if (q.over >= 0) n.mods[q.over] = m; else n.mods.push(m); return n;
}
