// Whatever drowns you takes a name from it. It keeps the experience it knocked out of you, gets stronger each time,
// and waits where it did it, or turns up somewhere else. One at a time: it is personal.
import { MONSTERS, RARE_MODS, RARE_NAMES, aName } from './data.js';
import { powersFor } from './powers.js';
import { rollLoot, makeItem } from './items.js';
import { zoneDef } from './zone.js';
import { dist, randomSeed } from './rng.js';
const pick = l => l[Math.random() * l.length | 0], FED = ['', ', twice fed', ', three times fed', ', fat on you'], TOP = 4;
export const grudgeName = g => g.name + FED[Math.min(TOP, g.n) - 1];
export const fits = def => !!def && !def.town && !def.yarn && !def.watch && !def.whale && !def.sail && !def.ring && !def.race && !def.fall && !def.jar && !def.under && def.gen !== 'arena';
export function safeGrudge(g) {
  if (!g || typeof g !== 'object' || !MONSTERS[g.type] || MONSTERS[g.type].boss || typeof g.z !== 'string' || !fits(zoneDef(g.z))) return undefined; const int = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || a));
  return { type: g.type, name: String(g.name || 'Gravemaw').replace(/[^\p{L} '-]/gu, '').slice(0, 18) || 'Gravemaw', n: int(g.n, 1, TOP), z: g.z, lvl: int(g.lvl, 1, 200), xp: int(g.xp, 0, 1e9), mods: (Array.isArray(g.mods) ? g.mods : []).filter(k => RARE_MODS[k]).slice(0, 4) };
}
// Called as you go down. Returns the line for the screen, if somebody has earned one.
export function takeGrudge(w) {
  const ch = w.ch, def = w.zone.def, boss = w.mobs.get(0); if (ch.one || !fits(def) || boss?.def.boss && !boss.dead && boss.awake && dist(boss.x, boss.y, w.me.x, w.me.y) < 13) return '';
  const near = m => m && !m.dead && !m.def.crew && !m.def.boss && !m.def.part && !m.def.treasure && !m.duel, bit = w.bit && w.time - w.bit.t < 2.5 ? w.mobs.get(w.bit.id) : null; let m = near(bit) ? bit : null, bd = 14;
  if (!m) for (const o of w.mobs.values()) if (near(o) && o.awake) { const d = dist(o.x, o.y, w.me.x, w.me.y); if (d < bd) { bd = d; m = o; } } if (!m) return '';
  const g = ch.grudge, lost = ch.lost || 0, id = w.zone.id;
  if (g && (m.id === w.foe || m.type === g.type && g.z === id)) { if (g.n < TOP) { g.n++; const more = powersFor(g.lvl).filter(k => !g.mods.includes(k) && k !== 'splitting'); if (more.length && g.mods.length < 3) g.mods.push(pick(more)); } g.xp += lost; if (m.id === w.foe) m.base *= 1.15; return `${grudgeName(g)}. It is enjoying this.`; }
  if (g && g.lvl > m.lvl - 6) return '';
  const list = powersFor(m.lvl).filter(k => k !== 'splitting' && k !== 'gilded'); ch.grudge = { type: m.type, name: pick(RARE_NAMES[0]) + pick(RARE_NAMES[1]), n: 1, z: id, lvl: m.lvl, xp: lost, mods: [pick(list)] }; w.foe = null; w.foeT = w.time + 2;
  return `${aName(m.def.name)} did this. It calls itself ${ch.grudge.name} now, and it will remember you.`;
}
// Whoever runs the monsters puts their own grudge into the place.
export function stepGrudge(w) {
  const g = w.ch.grudge, z = w.zone; if (!g || w.foe || !w.owner || !fits(z.def) || w.me.dead || w.time < (w.foeT ?? w.enteredAt + 1.6)) return; w.foeT = w.time + 2;
  let came = false; if (g.z !== z.id) { if (w.foeAsked) return; w.foeAsked = true; if (z.def.lvl < 4 || Math.random() > .22) return; came = true; g.z = z.id; g.lvl = Math.max(z.def.lvl, Math.min(z.def.top + 1, w.ch.lvl + 1)); w.fx.push({ t: 'save' }); }
  const reach = z.flood(z.spawn.x, z.spawn.y), spots = z.mobs.filter(m => m.id && dist(m.x, m.y, w.me.x, w.me.y) > 14 && dist(m.x, m.y, z.spawn.x, z.spawn.y) > 14 && dist(m.x, m.y, z.bossAt.x, z.bossAt.y) > 9 && reach[(m.x | 0) + (m.y | 0) * z.w] > 0); if (!spots.length) return; spots.sort((a, b) => dist(a.x, a.y, w.me.x, w.me.y) - dist(b.x, b.y, w.me.x, w.me.y));
  const at = spots[Math.random() * Math.ceil(spots.length * .6) | 0]; w.foe = w.nextAdd; w.summon(g.type, at.x, at.y, g.lvl, 2, `${grudgeName(g)}|${g.mods.join(',')}|${g.n}`); w.say(came ? `${g.name} has followed you here` : `${g.name} is here somewhere, and remembers you`, 'bad'); w.fx.push({ t: 'sfx', k: 'curse' });
}
export function readTag(tag) { if (typeof tag !== 'string') return null; const [nm, mods, n] = tag.split('|'); return { nm: String(nm).replace(/[^\p{L} ,'-]/gu, '').slice(0, 40), mods: String(mods || '').split(',').filter(k => RARE_MODS[k]).slice(0, 4), n: Math.max(1, Math.min(TOP, n | 0)) }; }
export function settle(w, m) {
  const ch = w.ch, mine = m.id === w.foe, g = mine && ch.grudge, st = w.st, ranks = g ? [[2, 1], [2, 2], [2, 2, 1], [2, 2, 2]][g.n - 1] : [2]; for (const rank of ranks) w.drop(rollLoot({ lvl: m.lvl, rank, rarity: st.rarity, bonus: 30 }), m.x, m.y);
  if (!g) return; w.foe = null; delete ch.grudge; (ch.tally ||= {}).grudge = (ch.tally.grudge || 0) + 1; w.drop([{ k: 'salt', n: Math.round(20 + m.lvl * 9 * g.n) }], m.x, m.y); if (Math.random() < .07 * g.n) w.drop([{ k: 'item', item: makeItem({ lvl: m.lvl, rar: 3, seed: randomSeed() }) }], m.x, m.y);
  w.fx.push({ t: 'word', x: m.x, y: m.y, v: 'Settled!', el: 'fire', both: true }, { t: 'sfx', k: 'level' }, { t: 'save' }); if (g.xp) w.xp(g.xp, ch.lvl); w.say(`${g.name} is settled${g.xp ? `, and you have back the ${g.xp.toLocaleString('en')} experience it took` : ''}`, 'good');
}
