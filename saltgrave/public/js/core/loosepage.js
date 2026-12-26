// A drawing that was beaten does not always stay in the book. Now and then one gets out and is found at large, in any ordinary place, by whoever is there.
import { MONSTERS } from './data.js'; import { fits } from './grudge.js'; import { rollLoot } from './items.js'; import { dist } from './rng.js'; import { TEMPER, TRICKS, STUFF, BULK, GAITS, INKS9, keyOf, mainInk, readArt, readHow } from './sketch.js';
export const LOOSE_ODDS = .14;
/** What it does at large is what an ordinary creature does that is good at its first trick. */
const LIKE = { slam: 'crab', charge: 'knight', leap: 'knight', rain: 'smith', comb: 'smith', cross: 'smith', nova: 'prism', snuff: 'prism', walls: 'prism', fan: 'wisp', spiral: 'wisp', stars: 'wisp' };
const TAG = /^[^|]*\|\|1\|([0-9a-l]{7})\.([a-z0-9]{1,8})$/;
export const looseTag = b => `${b.n.replace(/[|]/g, '')}||1|${b.how}.${keyOf(b)}`;
/** What a loose page's name says about it, or null. */
export function readLoose(tag) { const m = typeof tag === 'string' && TAG.exec(tag); return m && readHow(m[1]) ? { how: m[1], k: m[2] } : null; }
export function looseDef(how, name, art = null) {
  const h = readHow(how), [, , , quick, r, big] = BULK[h.size], [, more, hard, fast] = TEMPER[h.temper], el = STUFF[h.el][1], base = MONSTERS[LIKE[TRICKS[h.tricks[0]][0]]];
  const d = { ...base, name, body: 'sketch', weapon: undefined, hp: (1.3 + h.size * .5) * (.8 + more * .3), dmg: base.dmg * (.7 + hard * .22), spd: GAITS[h.gait][2] * .8 * quick * fast, r: Math.min(.7, r * .7), big: big * .8, fly: h.gait === 3 || undefined, col: [art ? mainInk(art.l) : INKS9[0], '#22313a', '#f6f1e2'], art: { l: art?.l || null, gait: h.gait, k: art ? `l${art.k}` : `0${h.gait}` } };
  if (!art) delete d.art.l; delete d.el; delete d.res; if (el) { d.el = el; d.res = { [el]: .3 }; } else if (base.ps || base.tele) d.el = 'phys'; return d;
}
const known = (w, k) => { const b = w.ch.sketch?.p.find(b => keyOf(b) === k); return b ? { k, l: readArt(b.s) } : w.arts?.get(k) || null; };
/** Called for every one that joins, on every screen. */
export function dressPage(w, m) { const q = readLoose(m.tag); if (!q) { m.dead = true; return; } const art = known(w, q.k), { base } = m; m.def = looseDef(q.how, m.nm, art); m.base = base; m.page = q.k; if (!art) (w.wants ||= new Map()).set(q.k, { m, t: 0 }); }
export function stepPage(w, dt) {
  if (w.wants) for (const [k, q] of w.wants) { const art = known(w, k); if (art || q.m.dead && ![...w.mobs.values()].some(m => m.page === k && !m.dead)) { if (art) for (const m of w.mobs.values()) if (m.page === k && !m.def.art?.l) m.def = looseDef(readLoose(m.tag).how, m.nm, art); w.wants.delete(k); if (!w.wants.size) w.wants = null; } else if ((q.t -= dt) <= 0) { q.t = 1.6; w.send(['dw', '*', 'k?', k]); } }
  if (w.looseAsked || !w.owner || w.time < w.enteredAt + 2.4 || w.me.dead) return; w.looseAsked = true; const l = w.ch.sketch?.p.filter(b => b.w && keyOf(b) !== w.ch.sketch.pet) || []; if (l.length && w.zone.def.lvl >= 3 && fits(w.zone.def) && !w.foe && Math.random() < LOOSE_ODDS) letOut(w, l[Math.random() * l.length | 0]);
}
/** Lets one out where it can be walked to, and not on top of anybody. */
export function letOut(w, b) {
  const z = w.zone, me = w.me, reach = z.flood(z.spawn.x, z.spawn.y), far = (m, p, n) => dist(m.x, m.y, p.x, p.y) > n, l = z.mobs.filter(m => m.id && far(m, me, 12) && far(m, z.spawn, 12) && far(m, z.bossAt, 9) && reach[(m.x | 0) + (m.y | 0) * z.w] > 0); if (!l.length) return false; l.sort((p, q) => dist(p.x, p.y, me.x, me.y) - dist(q.x, q.y, me.x, me.y));
  const at = l[Math.random() * Math.ceil(l.length * .5) | 0]; w.summon('loosepage', at.x, at.y, Math.max(z.def.lvl, 1), 2, looseTag(b)); w.say(`${b.n} has got out of your sketchbook. It is on your map`, 'bad'); w.fx.push({ t: 'sfx', k: 'curse' }); return true;
}
/** Beaten at large. Everybody who was there is paid; whoever drew it keeps count. */
export function pageCaught(w, m) {
  if (!m.page) return; const { ch } = w, pay = 60 + m.lvl * 14; ch.salt += pay; const mine = ch.sketch?.p.some(b => keyOf(b) === m.page); if (mine) ch.sketch.o = Math.min(1e6, (ch.sketch.o || 0) + 1); const g = rollLoot({ lvl: m.lvl, rank: 1, rarity: w.st.rarity + 50, bonus: 30 }).filter(q => q.k === 'item').slice(0, 1); if (g.length) w.drop(g, m.x, m.y);
  w.say(mine ? `${m.nm} goes back in the book. ${pay} salt` : `${m.nm} was only ink. ${pay} salt`, 'good'); w.fx.push({ t: 'save' }, { t: 'sfx', k: 'drag' });
}
