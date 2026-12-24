// What you are after: a few modifiers you want. Finds that have them get a star and a chime, come past the loot filter,
// and are never sold with the rest.
import { AFFIXES } from './data.js';
// One line per wish. Some stand for several modifiers that do one job.
export const WISHES = [
  ['life', 'Life', ['life']], ['mana', 'Mana', ['mana', 'manaRegen']], ['mend', 'Regeneration and leech', ['lifeRegen', 'leech', 'lifeKill']], ['ward', 'Ward', ['ward']], ['arm', 'Armour', ['armour']], ['eva', 'Evasion', ['evasion']],
  ['rfire', 'Fire resistance', ['resFire', 'resAll']], ['rcold', 'Cold resistance', ['resCold', 'resAll']], ['rstorm', 'Storm resistance', ['resStorm', 'resAll']],
  ['phys', 'Physical damage', ['physInc', 'addPhys']], ['spell', 'Spell damage', ['spellInc', 'eleInc']], ['fire', 'Fire damage', ['fireInc', 'addFire', 'eleInc']], ['cold', 'Cold damage', ['coldInc', 'addCold', 'eleInc']], ['storm', 'Storm damage', ['stormInc', 'addStorm', 'eleInc']],
  ['aspd', 'Attack speed', ['atkSpeed']], ['cspd', 'Cast speed', ['castSpeed']], ['crit', 'Critical hits', ['crit', 'critMult']], ['area', 'Area', ['areaSize']], ['cdr', 'Skills back sooner', ['cdr']],
  ['str', 'Strength', ['str']], ['dex', 'Dexterity', ['dex']], ['int', 'Intellect', ['int']], ['move', 'Move speed', ['move']], ['rar', 'Rarer finds', ['rarity']], ['flask', 'Flasks', ['flask']],
];
export const MOST = 8, AFTER_FROM = 8;
const byId = Object.fromEntries(WISHES.map(([id, name, stats]) => [id, { id, name, stats }])), statOf = Object.fromEntries(AFFIXES.map(a => [a.id, a.stat]));
export const wishName = id => byId[id]?.name;
export function safeAfter(v) {
  if (!v || typeof v !== 'object') return undefined; const w = [...new Set(Array.isArray(v.w) ? v.w : [])].filter(k => typeof k === 'string' && Object.hasOwn(byId, k)).slice(0, MOST), u = v.u === true || v.u === 1; if (!w.length && !u) return undefined;
  return { w, n: Math.max(1, Math.min(4, Math.floor(+v.n) || 2)), ...(u ? { u: 1 } : {}) };
}
// Which of an item's modifiers you asked for, and how many different wishes they answer.
export const wished = (after, mod) => !!after && after.w.some(k => byId[k].stats.includes(statOf[mod.a]));
export const answers = (after, it) => after ? after.w.filter(k => it.mods?.some(m => byId[k].stats.includes(statOf[m.a]))).length : 0;
export const need = after => Math.max(1, Math.min(after.n, after.w.length));
export function starred(ch, it) {
  const a = ch.after; if (!a || !it) return false; if (it.rar === 3) return !!a.u && !ch.found?.includes(it.u); return a.w.length > 0 && answers(a, it) >= need(a);
}
export const starAll = (ch, ground) => { for (const g of ground) if (g.k === 'item') g.star = starred(ch, g.item); };
// A sensible start: life, whatever resistance is short, and what your main skill lives on.
export function suggest(ch, st, main) {
  const w = ['life'], res = [['rfire', st.rFire], ['rcold', st.rCold], ['rstorm', st.rStorm]].filter(r => r[1] < 74).sort((a, b) => a[1] - b[1]).slice(0, 2).map(r => r[0]), el = main?.el, spell = !!main?.tags?.includes('spell');
  w.push(...res); if (['fire', 'cold', 'storm'].includes(el)) w.push(el); else if (!spell) w.push('phys'); if (spell) w.push('spell', 'cspd'); else w.push('aspd'); w.push('crit'); return { w: [...new Set(w)].slice(0, MOST), n: 2, u: 1 };
}
// ---------- the locker: finding things in a pile of a hundred and twenty ----------
export const DRAWERS = [['all', 'All'], ['weapon', 'Weapons'], ['armour', 'Armour'], ['jewel', 'Jewellery'], ['uniq', 'Uniques'], ['star', 'Starred']];
const ARMOUR = ['helm', 'body', 'gloves', 'boots', 'belt'], JEWEL = ['ring', 'amulet'];
export const inDrawer = (ch, k, it, slot) => k === 'weapon' ? slot === 'weapon' : k === 'armour' ? ARMOUR.includes(slot) : k === 'jewel' ? JEWEL.includes(slot) : k === 'uniq' ? it.rar === 3 : k === 'star' ? starred(ch, it) : true;
// What "Sell the rest" would sell: nothing locked, starred, unique, inherited or better than what you wear.
export const theRest = (ch, better) => ch.after ? ch.bag.filter(it => !it.lock && !it.h && it.rar < 3 && !better.has(it.id) && !starred(ch, it)) : [];
