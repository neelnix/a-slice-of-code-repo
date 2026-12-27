import { sewnStats } from './stitch.js'; import { bondStats } from './bonds.js'; import { townStats } from './harbour.js';
import { pastStats } from './past.js';
import { tubStats } from './tub.js';
import { seasonStats } from './season.js'; import { marksStats } from './marks.js';
import { CLASSES, SKILLS, RUNES, RUNE_SLOT_LEVELS, ELEMENTS, weaponDmg } from './data.js';
import { itemStats, weaponInfo, setStats } from './items.js';
import { treeStats } from './glass.js';
import { stars, STAR_RARITY } from './jobs.js';
import { callingStats } from './callings.js';
import { clamp } from './rng.js';
import { FORKS, MASTER, mastered, skillOf, wayOf } from './hands.js';
import { plainly, skillShare } from './outer.js';
import { KNOTS, knotOf } from './knots.js';

// Adds up gear, passives and buffs into one flat table of totals.
export function computeStats(ch, buffs = []) {
  const c = CLASSES[ch.cls], s = {};
  const add = o => { for (const k in o) s[k] = (s[k] || 0) + o[k]; };
  add(c.innate);
  for (const slot in ch.gear) if (ch.gear[slot]) add(itemStats(ch.gear[slot]));
  add(sewnStats(ch.gear)); for (const b of setStats(ch.gear)) add(b);
  for (const st of treeStats(ch)) add(st);
  if (ch.one) add({ rarity: 25, xpInc: 10 }); // see ONE_LIFE in character.js
  for (const p of callingStats(ch)) add(p); add({ rarity: stars(ch) * STAR_RARITY }); if (ch.keep) add(bondStats(ch)); add(townStats(ch)); add(pastStats(ch)); if (ch.tub) add(tubStats(ch)); if (ch.marks) add(marksStats(ch)); if (ch.season) add(seasonStats(ch));
  for (const b of buffs) add(b.stats);
  const g = k => s[k] || 0;
  if (s.plain) s.moreDmg = g('moreDmg') + s.plain * plainly(ch.gear);
  s.str = c.str + g('str') + g('all'); s.dex = c.dex + g('dex') + g('all'); s.int = c.int + g('int') + g('all');
  s.maxLife = Math.round((48 + ch.lvl * 12 + s.str * .6 + g('life')) * (1 + g('lifeInc') / 100) * (1 - Math.min(80, g('lessLife')) / 100) * (s.plain ? 1 + s.plain * plainly(ch.gear) / 100 : 1));
  s.maxMana = Math.round((34 + ch.lvl * 4 + s.int * .6 + g('mana')) * (1 + g('manaInc') / 100));
  s.maxWard = Math.round(g('ward') * (1 + (g('wardInc') + s.int * .25) / 100));
  s.armourT = Math.round(g('armour') * (1 + (g('armourInc') + s.str * .2) / 100));
  s.evasionT = g('noEvade') ? 0 : Math.round((14 + ch.lvl * 2 + g('evasion')) * (1 + (g('evasionInc') + s.dex * .25) / 100));
  for (const e of ['Fire', 'Cold', 'Storm']) s['r' + e] = Math.min(75, g('res' + e) + g('resAll'));
  s.manaReg = s.maxMana * .045 * (1 + g('manaRegen') / 100) + 1.2;
  s.lifeReg = 1 + ch.lvl * .12 + g('lifeRegen') + s.maxLife * g('regenPct') / 100;
  s.moveT = 4.3 * (1 + clamp(g('move'), -50, 90) / 100);
  s.weapon = ch.gear.weapon ? weaponInfo(ch.gear.weapon) : { dmg: weaponDmg(1) * .6, rate: 1, fam: 'none' }; if (ch.gear.weapon) s.weapon.dmg *= Math.max(1, weaponDmg(Math.min(6, ch.lvl * .7)) / weaponDmg(ch.gear.weapon.lvl)); // a starting weapon keeps up for the first few levels, as spells do
  return s;
}
export const runeSlots = lvl => RUNE_SLOT_LEVELS.filter(l => lvl >= l).length;
export function runeFits(rid, sid) {
  const r = RUNES[rid], sk = SKILLS[sid]; if (r.no?.includes(sid) || sk.made?.st.echo && rid === 'echo') return false; if (r.exec) return r.exec.includes(sk.exec) && !sk.great; if (r.only) return r.only.some(k => k === sid || k === sk.exec || sk.tags.includes(k));
  return (!r.needs || sk.tags.includes(r.needs)) && !(r.not || []).some(t => sk.tags.includes(t)) && !(sk.tags.includes('buff') || sk.tags.includes('travel') && !sk.eff ? !['quicken', 'thrift', 'gale'].includes(rid) : false);
}
export function usable(sid, s) {
  const sk = SKILLS[sid];
  if (sk.made || !sk.tags.includes('attack')) return true;
  if (sk.tags.includes('melee')) return s.weapon.fam === 'melee' || s.weapon.fam === 'none';
  if (sk.tags.includes('proj')) return s.weapon.fam === 'ranged';
  return true;
}
// Skills that fire a stream and not a fan: each further projectile makes the stream a quarter thicker.
const THICK = new Set(['rain', 'strafe', 'swing']); export const thicker = n => 1 + .25 * Math.max(0, n - 1);
// Resolves one skill with its runes into the numbers used in play.
export function skillNumbers(sid, ch, s, seal = false) {
  const v = wayOf(ch, sid), sk = skillOf(sid, v, seal), t = { ...s };
  const runes = (ch.sockets?.[sid] || []).slice(0, runeSlots(ch.lvl)).filter(r => r && ch.runes[r] && runeFits(r, sid));
  let more = (1 + (s.moreDmg || 0) / 100) * (1 + (seal ? s.sealMore || 0 : s.feetMore || 0) / 100) * skillShare(s, sk, ch.bar?.[0] === sid); const f = seal ? { seal: 1 } : {};
  if (sk.made) { Object.assign(f, sk.made.f); for (const k in sk.made.st) t[k] = (t[k] || 0) + sk.made.st[k]; }
  for (const r of runes) {
    const def = RUNES[r], rank = ch.runes[r] - 1; if (def.way) f[def.way] = 1;
    for (const k of new Set([...Object.keys(def.stats), ...Object.keys(def.g)])) {
      const v = (def.stats[k] || 0) + (def.g[k] || 0) * rank;
      if (k === 'moreDmg') more *= 1 + v / 100; else t[k] = (t[k] || 0) + v;
    }
  }
  const knot = knotOf(runes); if (knot) for (const [k, x] of Object.entries(KNOTS[knot].st || {})) if (k === 'moreDmg') more *= 1 + x / 100; else t[k] = (t[k] || 0) + x;
  if (v) { const w = FORKS[sid][v - 1]; if (w.way) f[w.way] = 1; for (const k in w.st) if (k === 'moreDmg') more *= 1 + w.st[k] / 100; else t[k] = (t[k] || 0) + w.st[k]; }
  if (mastered(ch, sid)) { if (sk.eff || sk.base) more *= 1 + MASTER / 100; else t.cdr = (t.cdr || 0) + MASTER * 2; }
  const g = k => t[k] || 0, tag = k => sk.tags.includes(k);
  const dmg = { phys: 0, fire: 0, cold: 0, storm: 0 }, eff = sk.eff ?? 1;
  let main = 0;
  if (tag('attack')) main = s.weapon.dmg * eff;
  else if (sk.base) main = sk.base * (weaponDmg(ch.lvl) / weaponDmg(1));
  if (main) {
    dmg[sk.el] += main;
    const share = tag('attack') ? eff : Math.min(1.2, sk.base / 11);
    dmg.phys += g('addPhys') * share; dmg.fire += g('addFire') * share; dmg.cold += g('addCold') * share; dmg.storm += g('addStorm') * share;
    const raw = dmg.phys + dmg.fire + dmg.cold + dmg.storm;
    dmg.fire += raw * g('asFire') / 100; dmg.cold += raw * g('asCold') / 100; dmg.storm += raw * g('asStorm') / 100;
  }
  let inc = g('dmgInc') + (tag('melee') ? g('meleeInc') + s.str * .3 : 0) + (tag('proj') ? g('projInc') : 0) + (tag('spell') ? g('spellInc') + s.int * .3 : 0) + (tag('area') ? g('areaInc') : 0) + (tag('attack') && !tag('melee') ? s.dex * .3 : 0);
  if (g('wardToDmg')) inc += s.maxWard / g('wardToDmg');
  if (g('lifeToDmg')) inc += s.maxLife / g('lifeToDmg');
  const el = { phys: g('physInc'), fire: g('fireInc') + g('eleInc'), cold: g('coldInc') + g('eleInc'), storm: g('stormInc') + g('eleInc') };
  let total = 0;
  for (const e of ELEMENTS) { dmg[e] *= (1 + (inc + el[e]) / 100) * more; total += dmg[e]; }
  const speed = (1 + (g('speed') + (tag('attack') ? g('atkSpeed') : tag('spell') ? g('castSpeed') : 0)) / 100) * (tag('attack') ? s.weapon.rate : 1);
  const crit = g('noCrit') ? 0 : clamp(5.5 * (1 + (g('crit') + (tag('attack') ? 0 : 10)) / 100), 0, 85);
  const critMult = 1.5 + g('critMult') / 100;
  const time = sk.time / Math.max(.35, speed), cd = sk.cd / (1 + g('cdr') / 100);
  const n = (sk.n || 1) + (tag('proj') && (sk.n || THICK.has(sk.exec) || sk.exec === 'lamp') ? g('proj') : 0) + (sk.exec === 'castoff' ? g('hooks') : 0);
  const avg = total * (1 + crit / 100 * (critMult - 1));
  const hits = (sk.ticks || 1) * (sk.every ? sk.dur / sk.every : 1) * (THICK.has(sk.exec) ? thicker(n) : 1);
  let main1 = 'phys'; for (const e of ELEMENTS) if (dmg[e] > dmg[main1]) main1 = e;
  return {
    id: sid, v, sk, f, ...knot && { knot, kn: KNOTS[knot].kn }, dmg, total, avg, inc, crit, critMult, time, cd, el: main1,
    mana: Math.round(sk.mana * (1 + g('manaCost') / 100) * (1 + ch.lvl * .035)),
    n, pierce: (sk.pierce || 0) + g('pierce'), chains: (sk.chains || 0) + g('chain'),
    area: Math.sqrt(1 + g('areaSize') / 100), leech: g('leech'), echo: g('echo'), cull: g('cull'), ailment: 1 + g('ailment') / 100,
    dps: sk.exec === 'moths' ? avg * sk.count * (1 + g('echo')) / Math.max(time, cd) : sk.count ? avg * (sk.exec === 'lamp' ? 1 + g('echo') : 1) * (sk.exec === 'summon' ? (sk.x === 'bosun' ? 1 + g('minions') / 3 : sk.count + g('minions')) * (1 + g('minionMore') / 100) : sk.count) / sk.every2 : avg * hits * (1 + g('echo')) / Math.max(time, cd || 0),
  };
}
// Damage taken after armour or resistance. Returns the final number.
export function mitigate(amount, el, s) {
  let v = amount;
  if (el === 'phys') v *= 1 - Math.min(.8, s.armourT / (s.armourT + 9 * amount + 1));
  else v *= 1 - (s['r' + el[0].toUpperCase() + el.slice(1)] || 0) / 100;
  return v * (1 - clamp(s.dr || 0, -50, 75) / 100);
}
export const evadeChance = (s, mlvl) => clamp(s.evasionT / (s.evasionT + 60 + mlvl * 22), 0, .6);
