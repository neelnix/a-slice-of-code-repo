// The tinker's bench: two uniques that belong together become a third that is found nowhere else, and two of the same become a better one.
import { UNIQUES } from './data.js';
import { uniqueById, newId } from './items.js';
export const RECIPES = UNIQUES.filter(u => u.made);
export const BEST_Q = 125;
export const recipeOf = (a, b) => RECIPES.find(u => a !== b && u.made.includes(a) && u.made.includes(b)) || null;
export const recipesWith = id => RECIPES.filter(u => u.made.includes(id));
export const other = (u, id) => u.made.find(x => x !== id);
const base = (a, b, lvl) => ({ id: newId(), lvl: Math.min(99, Math.max(a.lvl, b.lvl, lvl)), rar: 3, mods: [], ...(Math.max(a.t || 0, b.t || 0) ? { t: Math.max(a.t || 0, b.t || 0) } : {}) });
const q = it => it.q || 100;
// What putting these two together would give, or null. Nothing is used up here.
export function together(a, b) {
  if (a?.sea || b?.sea) return null;
  if (!a || !b || a === b || a.id === b.id || a.rar !== 3 || b.rar !== 3 || a.h || b.h || a.lock || b.lock) return null;
  if (a.u === b.u) { const best = Math.max(q(a), q(b)); return best >= BEST_Q ? null : { ...base(a, b, 1), base: uniqueById[a.u].base, u: a.u, q: Math.min(BEST_Q, best + 6) }; }
  const u = recipeOf(a.u, b.u); return u ? { ...base(a, b, u.lvl), base: u.base, u: u.id, q: Math.min(BEST_Q, Math.round((q(a) + q(b)) / 2) + 5) } : null;
}
// Does it, in the bag. Returns the new item, or null with nothing changed.
export function join(ch, idA, idB) { const a = ch.bag.find(x => x.id === idA), b = ch.bag.find(x => x.id === idB), n = together(a, b); if (!n) return null; ch.bag.splice(ch.bag.indexOf(b), 1); ch.bag[ch.bag.indexOf(a)] = n; return n; }
