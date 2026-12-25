// Keep at it: say which modifiers you want on a thing, and the bench goes on rolling it until they turn up or the reagents run out.
// The rolls are the same ones you would make by hand, one after another, at the same price. It only saves the tapping.
import { CURRENCY } from './data.js';
import { affixPool, affixTop, craft } from './items.js';
export const GOOD = .8, WANT = 3, SWAPS = [['turning', 10, 'making'], ['churn', 10, 'chaos'], ['lye', 10, 'chaos'], ['chaos', 5, 'growth']];
export const canKeepAt = it => !!it && !it.h && !it.sea && it.rar < 3;
// What each go costs from here: the cheapest thing to hand first, and a strip and a pearl once the black ones are gone.
export const nextRoll = (it, cur) => it.rar === 0 ? cur.making > 0 ? ['making'] : null : it.rar === 1 ? cur.churn > 0 ? ['churn'] : null : cur.chaos > 0 ? ['chaos'] : cur.lye > 0 && cur.making > 0 ? ['lye', 'making'] : null;
export function goes(it, cur) { const c = k => Math.max(0, cur[k] || 0); if (it.rar === 1) return c('churn'); const m = c('making'); return it.rar === 0 ? m > 0 ? 1 + c('chaos') + Math.min(c('lye'), m - 1) : 0 : c('chaos') + Math.min(c('lye'), m); }
export const wantable = (it, want) => { const pool = affixPool(it), most = it.rar === 1 ? 1 : 3, l = [...new Set(want)].map(id => pool.find(a => a.id === id)).filter(Boolean); return l.length > 0 && l.length <= WANT && ['p', 's'].every(k => l.filter(a => a.k === k).length <= most); };
export const hasAll = (it, want, good) => want.every(id => { const m = it.mods.find(m => m.a === id); return m && (!good || m.v >= Math.floor(affixTop(affixPool(it).find(a => a.id === id), it) * GOOD)); });
const roll = (it, how) => how.reduce((q, k) => q && craft(q, k), it);
// How likely one go is, by trying it a few thousand times on a copy.
export function odds(it, want, good, n = 4000) { const how = it.rar === 1 ? ['churn'] : it.rar === 2 ? ['chaos'] : ['making']; let hit = 0, i = 0; for (; i < n * 5 && (i < n || hit < 60); i++) if (hasAll(roll(it, how), want, good)) hit++; return hit / i; } // rare things get more tries, so the number holds still
export function keepAt(it, cur, want, good, most = 1000) {
  const left = { ...cur }, used = {}; let now = it, tries = 0; if (!canKeepAt(it) || !wantable(it, want)) return null;
  while (tries < most) { const how = nextRoll(now, left); if (!how) break; const n = roll(now, how); if (!n) break; for (const k of how) { left[k]--; used[k] = (used[k] || 0) + 1; } now = n; tries++; if (hasAll(now, want, good)) return { it: now, cur: left, used, tries, hit: true }; }
  return { it: now, cur: left, used, tries, hit: false };
}
export function swap(cur, i, all) { const s = SWAPS[i]; if (!s) return 0; const [from, n, to] = s, k = Math.floor((cur[from] || 0) / n); if (!k) return 0; const got = all ? k : 1; cur[from] -= got * n; cur[to] = (cur[to] || 0) + got; return got; }
export const spentText = used => Object.entries(used).map(([k, n]) => `${n} ${CURRENCY[k].name.toLowerCase()}${n > 1 && k !== 'lye' && k !== 'turning' ? 's' : ''}`).join(' and ');
