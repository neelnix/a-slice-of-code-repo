// The weather you go out in, chosen at the harbour and yours alone: friends beside you may have picked another.
// Rough and worse make you hit softer and hurt more, lightning comes looking, and everything pays better for it.
import { MONSTERS, QUESTS, mobDmg } from './data.js';
import { makeItem, rollLoot } from './items.js';
import { dist } from './rng.js';
export const SKIES = [
  { name: 'Fair', text: 'The places as they are.' },
  { name: 'Rough', text: 'You take 60% more harm and deal 20% less, and lightning comes looking for you now and then. 25% more experience, 35% rarer finds, and bosses leave more.', take: 1.6, st: { moreDmg: -20, xpInc: 25, rarity: 35 }, every: [11, 16], n: 1 },
  { name: 'Storm', text: 'Everything hurts more than twice as much, you deal 45% less, and the lightning does not stop. 50% more experience, 80% rarer finds, and the first time you beat each boss in a storm it leaves a sure unique.', take: 2.05, st: { moreDmg: -45, xpInc: 50, rarity: 80 }, every: [5, 8], n: 3 },
];
export const SKY_AFTER = 1, STORM_BOSSES = QUESTS.map(q => q.boss);
export const safeSky = v => { if (!v || typeof v !== 'object') return undefined; const n = Math.floor(+v.n) || 0, b = [...new Set(Array.isArray(v.b) ? v.b : [])].filter(k => STORM_BOSSES.includes(k)); return n > 0 || b.length ? { n: Math.max(0, Math.min(2, n)), b } : undefined; };
export const skySet = ch => ch.sky?.n || 0, stormed = ch => ch.sky?.b?.length || 0;
export function setSky(ch, n) { if (!SKIES[n] || ch.quests.length < SKY_AFTER) return false; (ch.sky ||= { n: 0, b: [] }).n = n; if (!n && !ch.sky.b.length) delete ch.sky; return true; }
// Not at home, not where everybody has to be equal, not indoors, and not around a lamp somebody is guarding.
export const underSky = d => !!d && !d.town && !d.race && !d.ring && !d.fall && !d.jar && !d.under && !d.watch;
export const skyOf = w => underSky(w.zone?.def) ? skySet(w.ch) : 0;
export const skyStats = w => { const n = skyOf(w); return n ? [{ stats: SKIES[n].st }] : []; };
export const skyTake = w => SKIES[skyOf(w)].take || 1;
const near = (w, r) => { const l = []; for (const m of w.mobs.values()) if (!m.dead && m.awake && dist(m.x, m.y, w.me.x, w.me.y) < r) l.push(m); return l; };
export function stepSky(w, dt) {
  const n = skyOf(w); if (!n || w.me.dead) return; const s = SKIES[n], [a, b] = s.every; if (w.skyZone !== w.zone) { w.skyZone = w.zone; w.boltT = 6 + Math.random() * 5; w.say(n === 1 ? 'Rough weather. The lightning knows you are out' : 'A storm, and you in it', 'bad'); }
  if ((w.boltT -= dt) > 0) return; const foes = near(w, 11); w.boltT = foes.length ? a + Math.random() * (b - a) : 1.5; if (!foes.length || w.me.safe > 0) return;
  const lvl = Math.max(1, w.zone.def.lvl); for (let i = 0; i < s.n; i++) { const m = foes[Math.random() * foes.length | 0], A = Math.random() * 6.283, at = i ? { x: m.x + Math.cos(A) * 1.4, y: m.y + Math.sin(A) * 1.4 } : { x: w.me.x + Math.cos(A) * .5, y: w.me.y + Math.sin(A) * .5 }; w.after(i * .22, () => strike(w, at.x, at.y, lvl, n)); }
}
// It is not on anybody's side. Whatever stands in the ring gets it.
function strike(w, x, y, lvl, n) {
  const z = w.zone; w.onAttack(['a', x, y, 1.6, 1150, Math.round(mobDmg(lvl) * (n > 1 ? .95 : .85)), lvl, 'storm', '@sky']);
  w.after(1.15, () => { if (w.zone !== z) return; w.fx.push({ t: 'bolt', pts: [[x - 7.5, y - 7.5], [x - 4.2, y - 5], [x - 2.6, y - 2.2], [x, y]], el: 'storm' }, { t: 'sky', v: 1 }); for (const m of w.mobs.values()) if (!m.dead && m.awake && dist(m.x, m.y, x, y) < 1.6 + m.r) { const v = w.mobMax(m) * (m.def.boss ? .015 : m.rar === 2 || m.def.crew ? .05 : .3); w.hit(m, { dmg: { phys: 0, fire: 0, cold: 0, storm: v }, total: v, crit: 0, critMult: 1, el: 'storm', ailment: 0, bare: true }); } });
}
export function skyBoss(w, m) {
  const n = skyOf(w), ch = w.ch; if (!n || w.me.dead) return; for (let i = 0; i < n; i++) w.drop(rollLoot({ lvl: m.lvl + 1, rank: 2, rarity: w.st.rarity, bonus: 40 }), m.x, m.y); if (n < 2 || !STORM_BOSSES.includes(m.type) || w.zone.def.lvl < 1) return;
  const b = (ch.sky.b ||= []); if (b.includes(m.type)) return; b.push(m.type); w.drop([{ k: 'item', item: makeItem({ lvl: m.lvl + 1, rar: 3 }) }], m.x, m.y); w.after(2.4, () => w.say(`${MONSTERS[m.type].name}, in a storm. ${b.length} of ${STORM_BOSSES.length}`, 'good')); w.fx.push({ t: 'sfx', k: 'unique' });
}
