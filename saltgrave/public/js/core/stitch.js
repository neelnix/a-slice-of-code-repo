// Unpick a unique and you lose it, but keep one odd thing it did. That can be sewn onto any rare you would sooner wear,
// a little weaker than it was. You may own as many sewn things as you like; only one of them works at a time.
import { UNIQUES } from './data.js'; import { statText, uniqueById } from './items.js'; import { stampCost } from './patterns.js';
export const SEW_FROM = 30, PART = .8; const FEWER = { ricochet: .5, slack: .5, quake: .65, swell: .7 }; // on the wrong thing these did half as much again as anything else, measured on all twelve classes
/** Either it does it or it does not. */
const WHOLE = ['proj', 'chain', 'pierce', 'fifth', 'undying', 'moonpull', 'toast', 'dashKeg', 'minions', 'spread', 'keepPins', 'stayput', 'unpaid', 'handUp'];
const PARTLY = ['burst', 'thorns', 'wardToDmg', 'lowDmg', 'owed', 'refrain', 'pay', 'tides', 'quake', 'ricochet', 'swell', 'powder', 'critBlast', 'finish', 'repeat', 'wardKill', 'firstBlood', 'rage', 'variety', 'unhurt', 'slack', 'asFire', 'farDmg', 'frostbite', 'company', 'shelter', 'manaKill', 'scorched', 'regenPct', 'twoskins'];
/** These mean nothing to anybody else. */
export const ONLY = { keepPins: 'rigger', stayput: 'longliner', unpaid: 'dredger', handUp: 'sharp', twoskins: 'selkie', spread: 'lamplighter' };
export const ODD = [...WHOLE, ...PARTLY];
const less = k => k === 'wardToDmg'; // so much ward for each point, so fewer is better
/** What is left of it once it is off the thing it came on. */
const partOf = (k, v) => WHOLE.includes(k) ? 1 : less(k) ? Math.round(v / PART) : Math.round(v * (FEWER[k] || PART) * 10) / 10;
const BEST = Object.fromEntries(ODD.map(k => { const l = UNIQUES.map(u => u.stats[k]).filter(v => v > 0).map(v => partOf(k, v)); return [k, less(k) ? Math.min(...l) : Math.max(...l)]; }));
const better = (k, a, b) => !b || (less(k) ? a < b : a > b);
export const oddText = (k, v) => statText(k, v);
/** The odd things a unique could teach: { k, v, news }. */
export function oddOf(ch, it) {
  if (!it || it.rar !== 3 || it.lock || it.h || !ch.bag.includes(it)) return []; const u = uniqueById[it.u]?.stats || {};
  return ODD.filter(k => u[k] > 0 && (!ONLY[k] || ONLY[k] === ch.cls)).map(k => ({ k, v: partOf(k, u[k]) })).filter(q => WHOLE.includes(q.k) || q.v >= 1).map(q => ({ ...q, news: better(q.k, q.v, ch.sews?.[q.k]) }));
}
export function unpick(ch, it, k) { const q = oddOf(ch, it).find(o => o.k === k); if (!q?.news) return null; (ch.sews ||= {})[k] = q.v; ch.bag = ch.bag.filter(x => x !== it); return q; }
export const sewCost = it => stampCost(it) * 2;
/** What could go on this one. */
export const sewable = (ch, it) => ch.lvl < SEW_FROM || !it || it.rar !== 2 || it.sea || it.h ? [] : ODD.filter(k => ch.sews?.[k] && (!ONLY[k] || ONLY[k] === ch.cls) && !(it.sew?.[0] === k && !better(k, ch.sews[k], it.sew[1]))).map(k => ({ k, v: ch.sews[k] }));
/** Gives the new item, or null. Whoever calls it puts it where the old one was. It is locked, so nobody sells it by accident. */
export function sewOn(ch, it, k) { const q = sewable(ch, it).find(o => o.k === k), c = q && sewCost(it); if (!q || ch.salt < c) return null; ch.salt -= c; return { ...it, mods: it.mods.map(m => ({ ...m })), sew: [q.k, q.v], lock: true }; }
/** The one sewn thing that works: { slot, k, v }, or null. `off` says a unique you wear does it already, and better. */
export function sewnOn(gear) { for (const slot in gear) { const s = gear[slot]?.sew; if (s && gear[slot].rar < 3) { const on = Object.values(gear).some(o => o?.rar === 3 && uniqueById[o.u]?.stats[s[0]] > 0); return { slot, k: s[0], v: s[1], off: on }; } } return null; }
export function sewnStats(gear) { const q = sewnOn(gear); return q && !q.off ? { [q.k]: q.v } : {}; }
const fair = (k, v) => ODD.includes(k) && Number.isFinite(v) && v > 0 ? less(k) ? Math.max(BEST[k], Math.min(99, v)) : Math.min(BEST[k], v) : 0;
/** From a save or from somebody else. */
export const safeSew = raw => { if (!Array.isArray(raw)) return null; const v = fair(raw[0], raw[1]); return v ? [raw[0], v] : null; };
export function safeSews(raw) { if (!raw || typeof raw !== 'object') return undefined; const o = {}; for (const k of ODD) if (Object.hasOwn(raw, k)) { const v = fair(k, raw[k]); if (v) o[k] = v; } return Object.keys(o).length ? o : undefined; }
