// The ninth wave: once, and only once, a thing can be given to the sea. It comes back better, or different, or wet, or not at all,
// and nothing can be changed about it afterwards. The wave comes in a bottle, from bosses of the deeper places.
import { baseOf, makeItem, statText } from './items.js';
import { randomSeed, Rng } from './rng.js';
export const NINTH_FROM = 28, BOTTLES = 99, SWELL = 15; // level of the boss, how many you can carry, and how much a swollen thing gains
// Things no ordinary modifier does, by where they are worn.
const SEA = {
  weapon: [['moreDmg', 8], ['critMult', 35], ['speed', 9], ['leech', 2], ['bossDmg', 18]], helm: [['lifeInc', 9], ['cdr', 20], ['manaRegen', 50], ['spellInc', 30], ['resAll', 14]], body: [['dr', 5], ['lifeInc', 11], ['resAll', 16], ['regenPct', 1.5], ['wardInc', 25]],
  gloves: [['speed', 7], ['critMult', 25], ['moreDmg', 6], ['ailment', 30]], boots: [['move', 11], ['cdr', 18], ['dr', 3], ['evasionInc', 30]], belt: [['flask', 40], ['lifeInc', 8], ['lifeKill', 25], ['dr', 3]], amulet: [['minions', 1], ['areaSize', 18], ['moreDmg', 6], ['speed', 6], ['rarity', 35]], ring: [['leech', 1.5], ['moreDmg', 5], ['crit', 35], ['bossDmg', 12], ['resAll', 11]],
};
export const ENDS = [ // what can happen, out of a hundred
  { id: 'wet', w: 26, name: 'Only wet', text: 'It comes back as it was, and wet for good.' }, { id: 'gift', w: 28, name: 'With something from down there', text: 'It comes back with a gift no bench can give.' }, { id: 'swell', w: 22, name: 'Swollen', text: `Everything on it is ${SWELL}% stronger.` }, { id: 'turned', w: 12, name: 'Somebody else\'s', text: 'Another thing for the same place comes back, with a gift on it.' }, { id: 'kept', w: 12, name: 'Kept', text: 'The sea keeps it, and pays in pearls.' },
];
const slotKey = it => baseOf(it).slot;
export const giftsFor = it => SEA[slotKey(it)] || SEA.ring;
export const canGive = it => !!it && !it.sea && !it.h && !it.lock && it.rar > 0;
// What a touched thing gives besides, as a stat and a number.
export const seaGift = it => it?.sea && it.sea.g !== undefined ? giftsFor(it)[it.sea.g] || null : null;
export const swollen = it => it?.sea?.s ? 1 + SWELL / 100 : 1;
export const seaLines = it => { if (!it?.sea) return []; const g = seaGift(it); return [...(g ? [statText(g[0], g[1])] : []), ...(it.sea.s ? [`Swollen: everything on it ${SWELL}% stronger`] : []), 'The ninth wave has had it. It cannot be changed again']; };
export function safeSea(v, it) { if (!v || typeof v !== 'object') return undefined; const o = {}; if (Number.isInteger(v.g) && v.g >= 0 && v.g < giftsFor(it).length) o.g = v.g; else if (v.s === 1) o.s = 1; return o; }
// What becomes of it. Nothing is written down here: whoever calls puts `item` where the old one was, or takes it away if there is none.
export function give(it, seed = randomSeed()) {
  if (!canGive(it)) return null; const rng = new Rng(seed), end = rng.weighted(ENDS).id, gift = o => ({ g: rng.next() * giftsFor(o).length | 0 }), same = { ...it, mods: it.mods.map(m => ({ ...m })) };
  if (end === 'wet') return { end, item: { ...same, sea: {} } }; if (end === 'gift') return { end, item: { ...same, sea: gift(it) } }; if (end === 'swell') return { end, item: { ...same, sea: { s: 1 } } };
  if (end === 'kept') return { end, item: null, pay: it.rar === 3 ? { chaos: 6, making: 6 } : { chaos: it.rar === 2 ? 4 : 2, making: 3 } };
  const slot = slotKey(it); let n = null; for (let i = 0; i < 12 && (!n || n.u && n.u === it.u); i++) n = makeItem({ lvl: Math.min(99, it.lvl + 2), rar: it.rar, slot, seed: rng.next() * 2 ** 31 | 0 }); n.sea = gift(n); return { end, item: n };
}
// A bottle now and then. The first is a sure thing.
export function findWave(ch, m, rnd) { if (!m.def.boss || m.lvl < NINTH_FROM || (ch.wave || 0) >= BOTTLES || ch.wave !== undefined && rnd >= .22) return false; ch.wave = (ch.wave || 0) + 1; return true; }
export const safeWave = v => Number.isFinite(v) ? Math.max(0, Math.min(BOTTLES, Math.floor(v))) : undefined;
