import { safeSew } from './stitch.js'; import { safeSea, seaGift, swollen } from './ninth.js';
import { faceCode } from './face.js';
import { dyeCode } from './dyes.js';
import { dressed } from './looks.js';
import { crusted } from './season.js'; import { crustOf } from './honour.js';
import { hatCode } from './arcade.js';
import { Rng, clamp, randomSeed } from './rng.js';
import { heirStats } from './heirloom.js';
import { AFFIXES, BASES, CLASSES, UNIQUES, STATS, CURRENCY, RUNES, weaponDmg, SETS, MAX_LEVEL } from './data.js';

const FIXED = ['proj', 'chain', 'pierce', 'wardToDmg', 'dashKeg', 'minions', 'returning', 'fifth', 'lamps', 'bells', 'quick', 'spread', 'moonpull', 'undying', 'rage', 'toast', 'double', 'swell', 'selfring', 'stayput']; // never scaled by a unique's quality
const baseById = Object.fromEntries(BASES.map(b => [b.id, b]));
export const uniqueById = Object.fromEntries(UNIQUES.map(u => [u.id, u]));
export const baseOf = it => baseById[it.base];
export const slotOf = it => baseById[it.base].slot;
const band = lvl => lvl < 7 ? 0 : lvl < 15 ? 1 : lvl < 26 ? 2 : 3;
let counter = 0;
export const newId = () => Date.now().toString(36) + (counter++).toString(36) + Math.floor(Math.random() * 1296).toString(36);

export function affixPool(it) {
  const b = baseOf(it);
  return AFFIXES.filter(a => a.on.includes(b.slot) && (!a.fam || b.slot !== 'weapon' || a.fam.includes(b.fam)));
}
// The most a modifier can be on this item.
export const affixTop = (a, it) => (a.lo + (a.hi - a.lo) * (clamp(it.lvl / 50, .02, 1.15) + clamp((it.lvl - 58) * .006, 0, .3))) * (a.wm && slotOf(it) === 'weapon' ? a.wm : 1);
function rollAffix(a, it, rng) {
  const v = affixTop(a, it) * rng.range(.6, 1);
  return { a: a.id, v: a.dec ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v)) };
}
function addAffix(it, rng) {
  const limit = it.rar === 1 ? 1 : 3;
  const have = new Set(it.mods.map(m => m.a));
  const count = k => it.mods.filter(m => AFFIXES.find(a => a.id === m.a).k === k).length;
  const open = { p: count('p') < limit, s: count('s') < limit };
  const pool = affixPool(it).filter(a => !have.has(a.id) && open[a.k]);
  if (!pool.length) return false;
  it.mods.push(rollAffix(rng.weighted(pool), it, rng));
  return true;
}
const RN = [['Storm', 'Grave', 'Salt', 'Wrack', 'Gale', 'Kraken', 'Bone', 'Tide', 'Doom', 'Hollow', 'Brine', 'Siren'],
  ['bite', 'song', 'ward', 'grasp', 'veil', 'scar', 'call', 'mark', 'shell', 'knot', 'wake', 'oath']];
function rename(it, rng) {
  if (it.rar === 2) it.nm = rng.pick(RN[0]) + rng.pick(RN[1]);
  else delete it.nm;
}
function rollMods(it, rng) {
  it.mods = [];
  const n = it.rar === 1 ? rng.int(1, 2) : it.rar === 2 ? rng.weighted([{ n: 4, w: 60 }, { n: 5, w: 30 }, { n: 6, w: 12 }]).n : 0;
  for (let i = 0; i < n; i++) addAffix(it, rng);
  rename(it, rng);
}
export function makeItem({ lvl, rar = 0, slot, base, unique, seed = randomSeed() }) {
  const rng = new Rng(seed);
  if (rar === 3 && !unique) { const all = UNIQUES.filter(u => !u.only && u.lvl <= Math.max(3, lvl) && (!slot || baseById[u.base].slot === slot)); if (all.length) unique = rng.pick(all).id; else rar = 2; }
  if (unique) {
    const u = uniqueById[unique];
    return { id: newId(), base: u.base, lvl: Math.max(lvl, u.lvl), rar: 3, u: unique, q: Math.round(rng.range(80, 110)), mods: [] };
  }
  const pool = base ? [baseById[base]] : slot ? BASES.filter(b => b.slot === slot) : null;
  let b;
  if (pool) b = rng.pick(pool);
  else { // choose a slot first so weapons (six bases) do not flood the ground
    const s = rng.weighted([{ s: 'weapon', w: 20 }, { s: 'helm', w: 11 }, { s: 'body', w: 12 }, { s: 'gloves', w: 11 }, { s: 'boots', w: 11 }, { s: 'belt', w: 9 }, { s: 'amulet', w: 9 }, { s: 'ring', w: 17 }]).s;
    b = rng.pick(BASES.filter(x => x.slot === s));
  }
  const it = { id: newId(), base: b.id, lvl, rar, mods: [] };
  rollMods(it, rng);
  return it;
}
// What a class is built round. About half the plain weapons anybody finds are their own kind; without this only one in fourteen was,
// and a Harpooner finished the story throwing cards.
const ARMS = { breaker: ['cleaver', 'maul'], harpooner: ['launcher', 'pistol'], tidecaller: ['staff', 'wand'] }, OWN_KIND = .45;
export const armsOf = cls => ARMS[cls] || [CLASSES[cls].weapon];
export function forHands(it, cls, rnd = Math.random) { const own = armsOf(cls); if (it.u || it.h || baseOf(it).slot !== 'weapon' || own.includes(it.base) || rnd() >= OWN_KIND) return it; return makeItem({ lvl: it.lvl, rar: it.rar, base: own[rnd() * own.length | 0] }); }
export const itemName = it => plainName(it) + (it.t ? ` +${it.t}` : '');
// Only what sort of thing it is, for when there is little room.
export const kindName = it => baseOf(it).names[band(it.lvl)];
function plainName(it) {
  const b = baseOf(it), base = b.names[band(it.lvl)]; if (it.h) return it.h.n;
  if (it.rar === 3) return uniqueById[it.u].name;
  if (it.rar === 2) return it.nm;
  if (it.rar === 1) {
    const p = it.mods.map(m => AFFIXES.find(a => a.id === m.a));
    const pre = p.find(a => a.k === 'p'), suf = p.find(a => a.k === 's');
    return `${pre ? pre.n + ' ' : ''}${pre ? base[0].toLowerCase() + base.slice(1) : base}${suf ? ' ' + suf.n : ''}`;
  }
  return base;
}
export const baseName = it => baseOf(it).names[band(it.lvl)];

// Everything an item gives, as { stat: value }. Weapons also report their base damage separately.
export function itemStats(it) {
  const b = baseOf(it), out = {};
  const add = (k, v) => { out[k] = (out[k] || 0) + v; };
  if (b.imp) for (const k in b.imp) add(k, Math.round((b.imp[k] + (b.impGrow || 0) * it.lvl) * temper(it)));
  if (b.def) add(b.def, defenceOf(it));
  if (it.rar === 3) {
    const u = uniqueById[it.u].stats, q = (it.q || 100) / 100;
    for (const k in u) add(k, FIXED.includes(k) ? u[k] : Math.round(u[k] * q * (u[k] > 0 ? temper(it) : 1) * 10) / 10);
  } else for (const m of it.mods) { const a = AFFIXES.find(x => x.id === m.a); if (a) add(a.stat, Math.round(m.v * temper(it) * 10) / 10); }
  { const g = seaGift(it); if (g) add(g[0], g[1]); }
  if (it.h) { const m = heirStats(it); for (const k in m) add(k, m[k]); }
  return out;
}
// Which pieces of a set are worn, and what that gives.
export function setPieces(gear, id) { return new Set(Object.values(gear).filter(it => it && it.rar === 3 && uniqueById[it.u]?.set === id).map(it => it.u)); }
export function setStats(gear) { const out = []; for (const id in SETS) { const n = setPieces(gear, id).size; for (const k of [2, 3]) if (n >= k) out.push(SETS[id][k]); } return out; }
export function setInfo(it, gear) { const id = uniqueById[it.u]?.set; if (!id) return null; const on = setPieces(gear, id), n = on.size; return { name: SETS[id].name, pieces: UNIQUES.filter(u => u.set === id).map(u => ({ name: u.name, on: on.has(u.id) })), bonus: [2, 3].map(k => ({ n: k, on: n >= k, text: Object.entries(SETS[id][k]).map(([a, v]) => statText(a, v)) })) }; }
export const defenceOf = it => { const b = baseOf(it); return b.def ? Math.round((b.def === 'ward' ? 4 + it.lvl * 1.3 : 9 + it.lvl * 4) * b.k * temper(it)) : 0; };
// Tempering: salt makes everything on an item a little stronger, ten times over.
export const TEMPER = 10, TEMPER_STEP = 3;
export const temper = it => (1 + (it.t || 0) * TEMPER_STEP / 100) * swollen(it);
export const temperCost = it => Math.round(40 * it.lvl * 1.55 ** (it.t || 0) * [.6, .8, 1, 1.5][it.rar] / 10) * 10;
export const weaponInfo = it => { const b = baseOf(it); return { dmg: weaponDmg(it.lvl) * b.dmg * (it.rar === 3 ? 1.15 : 1) * temper(it), rate: b.rate, fam: b.fam }; };
export const statText = (k, v) => (STATS[k] || `${k} #`).replace('#', String(Math.abs(v) >= 10 ? Math.round(v) : Math.round(v * 10) / 10)).replace('+-', '-').replace(/^-([\d.]+)% increased/, '$1% reduced').replace(/^-([\d.]+)% more/, '$1% less').replace(/^-([\d.]+)% less/, '$1% more');
export function describe(it) {
  const b = baseOf(it), imp = [], mods = [];
  if (b.slot === 'weapon') { const w = weaponInfo(it); imp.push(`${Math.round(w.dmg * .8)}–${Math.round(w.dmg * 1.2)} damage`, `${Math.round(w.rate * 100)}% base speed`); }
  if (b.def) imp.push(statText(b.def, defenceOf(it)));
  if (b.imp) for (const k in b.imp) imp.push(statText(k, Math.round((b.imp[k] + (b.impGrow || 0) * it.lvl) * temper(it))));
  if (it.rar === 3) { const u = uniqueById[it.u].stats, q = (it.q || 100) / 100; for (const k in u) mods.push(statText(k, FIXED.includes(k) ? u[k] : u[k] * q * (u[k] > 0 ? temper(it) : 1))); }
  else for (const m of it.mods) { const a = AFFIXES.find(x => x.id === m.a); if (a) mods.push(statText(a.stat, m.v * temper(it))); }
  return { imp, mods, flavour: it.rar === 3 ? uniqueById[it.u].text : null };
}
// An item that arrived from another player: rebuilt field by field, or refused.
export function safeItem(raw) {
  if (!raw || typeof raw !== 'object' || !BASES.some(b => b.id === raw.base)) return null;
  const n = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : a, it = { id: Math.random().toString(36).slice(2, 11), base: raw.base, lvl: Math.round(n(raw.lvl, 1, 200)), rar: Math.round(n(raw.rar, 0, 3)), mods: [] };
  if (it.rar === 3) { if (!uniqueById[raw.u] || uniqueById[raw.u].base !== raw.base) return null; it.u = raw.u; if (raw.q !== undefined) it.q = n(raw.q, 50, 150); }
  if (raw.t) it.t = Math.round(n(raw.t, 0, 10)); { const s = safeSea(raw.sea, it); if (s) it.sea = s; } if (raw.sew && it.rar < 3) { const s = safeSew(raw.sew); if (s) it.sew = s; }
  for (const m of Array.isArray(raw.mods) ? raw.mods.slice(0, 6) : []) { const a = AFFIXES.find(x => x.id === m?.a); if (a && typeof m.v === 'number' && isFinite(m.v)) it.mods.push({ ...Object.fromEntries(Object.entries(m).filter(([, v]) => typeof v === 'number')), a: a.id, v: Math.min(m.v, a.hi * (a.wm || 1) * 1.5) }); }
  if (it.rar === 2) it.nm = typeof raw.nm === 'string' && raw.nm ? raw.nm.slice(0, 24) : 'Nameless find'; return it;
}
export const sellValue = it => Math.round((2 + it.lvl * .8) * [1, 2, 5, 14][it.rar]);
export const itemReq = it => it.h ? 1 : Math.min(MAX_LEVEL, Math.max(1, Math.floor(it.lvl * .85))); // what the deep Soundings drop is level 73 and up, and nobody is ever more than 60

// ---------- crafting ----------
export function craft(it, cur, seed = randomSeed()) {
  const c = CURRENCY[cur];
  if (!c || it.sea || !c.from.includes(it.rar)) return null;
  const rng = new Rng(seed), n = { ...it, mods: it.mods.map(m => ({ ...m })) };
  if (cur === 'turning') { n.rar = 1; rollMods(n, rng); }
  else if (cur === 'making') { n.rar = 2; rollMods(n, rng); }
  else if (cur === 'churn' || cur === 'chaos') rollMods(n, rng);
  else if (cur === 'lye') { n.rar = 0; n.mods = []; delete n.nm; }
  else if (cur === 'growth' && !addAffix(n, rng)) return null;
  return n;
}

// ---------- drops ----------
// Loot is personal: each player rolls their own from the same kill.
export function rollLoot({ lvl, rank, rarity = 0, bossLoot, seed = randomSeed(), bonus = 0 }) {
  const rng = new Rng(seed), out = [];
  const mult = (1 + rarity / 100) * (1 + bonus / 100);
  const rolls = [1, 2, 4, 7][rank], chance = [.13, .42, .75, 1][rank];
  for (let i = 0; i < rolls; i++) {
    if (rng.chance(chance)) {
      const boost = mult * [1, 1.6, 2.6, 4][rank], r = rng.next();
      const pU = .0035 * boost, pR = .055 * boost, pM = .3 * boost;
      if (r < pU) {
        const u = UNIQUES.filter(x => x.lvl <= lvl + 1 && !x.only);
        if (u.length) { out.push({ k: 'item', item: makeItem({ lvl, unique: rng.pick(u).id, seed: rng.int(1, 4e9) }) }); continue; }
      }
      out.push({ k: 'item', item: makeItem({ lvl, rar: r < pU + pR ? 2 : r < pU + pR + pM ? 1 : 0, seed: rng.int(1, 4e9) }) });
    }
    if (rng.chance([.05, .18, .4, .8][rank] * (1 + bonus / 100))) {
      const id = rng.weighted(Object.keys(CURRENCY).map(k => ({ k, w: CURRENCY[k].w }))).k;
      out.push({ k: 'cur', id, n: 1 });
    }
  }
  if (rng.chance([.3, .7, 1, 1][rank])) out.push({ k: 'salt', n: Math.round((2 + lvl * 1.4) * rng.range(.7, 1.4) * [1, 2, 5, 14][rank]) });
  if (rng.chance([.008, .05, .22, 1][rank])) out.push({ k: 'rune', id: rng.pick(Object.keys(RUNES)) });
  if (bossLoot && rng.chance(.3)) out.push({ k: 'item', item: makeItem({ lvl, unique: bossLoot, seed: rng.int(1, 4e9) }) });
  return out;
}

// What other people see of your gear, in a few letters: weapon.rarity.body.tier.helm.tier.gloves.boots.belt.amulet.weapon tier.uniques
export const gradeOf = it => tierOf(it);
const tierOf = it => { const b = baseOf(it), i = b.names.indexOf(baseName(it)); return Math.max(0, i); }, kindOf = it => it ? it.base.slice(-1) + tierOf(it) : '';
export const gearCode = g => [g.weapon?.base || '', g.weapon?.rar || 0, g.body?.base || '', g.body ? tierOf(g.body) : 0, g.helm?.base || '', g.helm ? tierOf(g.helm) : 0, kindOf(g.gloves), kindOf(g.boots), g.belt ? tierOf(g.belt) : '', g.amulet ? 1 : '', g.weapon ? tierOf(g.weapon) : '',
  ['weapon', 'helm', 'body', 'gloves', 'boots', 'belt', 'amulet'].map(k => g[k]?.u).filter(Boolean).join('-')].join('.');
export const lookCode = ch => { const h = hatCode(ch), d = dyeCode(ch), b = crusted(ch) || crustOf(ch), f = faceCode(ch); return gearCode(dressed(ch)) + (h || b || f ? `${d || '.'}.${h}` : d) + (b || f ? '.' + (b || '') : '') + (f ? '.' + f : ''); }; // a hat from the arcade goes on last, over whatever you wear
// Where a unique is to be found, for the Logbook.
const PLACE = { dive: 'the Blue Hole', lament: 'The Lament', last: 'The Second Chance', under: 'The Whole Lot', red: 'The Red Hour', line: 'The Low Field', quilt: 'The Patchwork', bank: 'The Countinghouse' };
export const whereFrom = u => u.made ? 'made at the bench' : u.cat ? 'a gift from twelve cats' : u.id === 'sparekey' ? 'under eight floors' : u.high ? 'High Water' : u.from || (u.only ? PLACE[u.id.replace(/\d+$/, '')] || 'the Long Dark' : `from level ${u.lvl}`);
