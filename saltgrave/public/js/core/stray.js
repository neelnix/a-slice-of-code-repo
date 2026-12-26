// One harbour cat may come along. It cannot be hurt, will not fight, and brings back salt and reagents.
import { nameHid } from './hid.js'; import { dist } from './rng.js';
import { CATS, homeCats } from './finds.js'; import { keyOf, readArt, readHow, safeBeast, tameOf } from './sketch.js';
export const HABITS = { far: 'Goes a long way for things', salt: 'Salt comes back half again heavier', nose: 'Calls when a chest is close by' };
const WHICH = ['nose', 'far', 'nose', 'salt', 'far', 'salt', 'far', 'nose', 'far', 'salt', 'nose', 'far', 'salt', 'nose', 'salt'];
export const habitOf = i => Number.isInteger(i) ? WHICH[i % WHICH.length] : 'far';
const KEY = /^[0-9a-z]{1,9}$/, drawn = b => ({ n: b.n, k: keyOf(b), l: readArt(b.s), gait: readHow(b.how).gait });
/** One of your own drawings comes along instead of a cat; null sends it back to its page. */
export function tame(w, b) { const q = w.ch.sketch; if (!q) return; if (!b || !b.w || q.pet === keyOf(b)) { delete q.pet; w.say('It goes back to its page', 'good'); } else { q.pet = keyOf(b); w.say(`${b.n} comes along`, 'good'); } w.pet = null; w.fx.push({ t: 'save' }, { t: 'sfx', k: 'drag' }); }
/** Drawings are asked for once, by whoever sees one they do not know. */
export function heardTame(w, p, [op, a, b, c, d, how]) {
  if (op === 'k?') { const t = w.ch.sketch?.p.find(b => keyOf(b) === a); if (!t || w.time - (w.artAt ?? -9) < .4) return; w.artAt = w.time; const n = Math.ceil(t.s.length / 700); for (let i = 0; i < n; i++) w.send(['dw', '*', 'k!', i, n, t.s.slice(i * 700, i * 700 + 700), i ? '' : t.n, i ? '' : t.how]); return; }
  if (op !== 'k!' || (!p.sk || w.arts?.has(p.sk)) && !w.wants || !Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 1 || b > 4 || a >= b || typeof c !== 'string') return; const l = p.bits ||= []; l[a] = c.slice(0, 700); if (!a) l.of = { n: d, how }; if (!l.of || l.filter(q => q !== undefined).length < b) return; p.bits = null; const got = safeBeast({ ...l.of, s: l.join('') }); const k = got && keyOf(got); if (k && (k === p.sk || w.wants?.has(k))) (w.arts ||= new Map()).set(k, drawn(got));
}
export const safePet = (v, cats) => Number.isInteger(v) && cats.includes(v) ? v : undefined;
export function bring(w, i) { const ch = w.ch; if (i === null || !ch.cats.includes(i) || ch.pet === i) delete ch.pet; else { ch.pet = i; if (ch.sketch) delete ch.sketch.pet; } w.pet = null; if (w.zone.id === 'quay') w.zone.finds = homeCats(ch); w.fx.push({ t: 'save' }, { t: 'sfx', k: 'meow' }); if (ch.pet !== undefined) w.say(`${CATS[i].name} comes along`, 'good'); }
export class Stray {
  constructor(i, who) { this.i = i; this.moving = this.left = false; this.walk = 0; this.stuck = 0; this.said = new Set(); this.x = who.x + .6; this.y = who.y + .4; }
  // who: the player it follows. mine: only your own cat fetches.
  step(w, who, dt, mine) {
    const z = w.zone, home = dist(this.x, this.y, who.x, who.y), habit = habitOf(this.i); if (home > 17 || this.stuck > .9) { const p = this.goal && !this.goal.taken && this.stuck > .9 ? this.goal : who; Object.assign(this, z.nearestFree(p.x + .4, p.y + .3)); this.stuck = 0; }
    if (mine && !who.dead) {
      if (!this.goal || this.goal.taken) { let bd = habit === 'far' ? 14 : 8.5; this.goal = null; for (const g of w.ground) { if (g.taken || g.t < .7 || g.k !== 'salt' && g.k !== 'cur' || g.k === 'salt' && g.n < 1) continue; const q = dist(g.x, g.y, who.x, who.y); if (q < bd && z.sight(who.x, who.y, g.x, g.y)) { bd = q; this.goal = g; } } }
      if (habit === 'nose') for (const h of z.chests || []) if (!h.open && !this.said.has(h.id) && dist(h.x, h.y, who.x, who.y) < 13) { this.said.add(h.id); this.call = w.time; this.left = h.x - h.y < this.x - this.y; w.fx.push({ t: 'sfx', k: 'mew' }); break; }
    } else this.goal = null;
    const g = this.goal, d = g ? dist(this.x, this.y, g.x, g.y) : home; if (g && d < .45) { if (habit === 'salt' && g.k === 'salt') g.n = Math.ceil(g.n * 1.5); w.pickup(g); (w.ch.tally ||= {}).fetch = (w.ch.tally.fetch || 0) + 1; this.goal = null; return; }
    const go = g ? d > .3 : this.moving ? d > 1.15 : d > 2.1; this.moving = go; if (!go) { this.stuck = 0; return; }
    const to = g || who, v = Math.min(d, (g ? 7.2 : Math.max(3.4, Math.min(8.5, d * 2.6))) * dt), ox = this.x, oy = this.y; this.side = z.slip(this, (to.x - this.x) / d * v, (to.y - this.y) / d * v, this.side, .16);
    const got = dist(ox, oy, this.x, this.y); this.walk += got; this.stuck = got < v * .3 ? this.stuck + dt : 0; if (got > .001) this.left = (this.x - ox) - (this.y - oy) < 0;
  }
}
export function stepStrays(w, dt) {
  const own = tameOf(w.ch), key = own && keyOf(own), mine = own ? key : w.ch.pet; if (own && !w.arts?.has(key)) (w.arts ||= new Map()).set(key, drawn(own)); if (w.duel || mine === undefined) w.pet = null; else { if (w.pet?.i !== mine) { w.pet = new Stray(mine, w.me); w.pet.art = own && w.arts.get(key); } w.pet.step(w, w.me, dt, true); }
  for (const p of w.inZone()) { if (p.fresh && KEY.test(p.sk || '') && nameHid(p.name)) { p.pet = null; continue; } if (p.fresh && KEY.test(p.sk || '')) { const art = w.arts?.get(p.sk); if (art) { if (p.pet?.i !== p.sk) { p.pet = new Stray(p.sk, p); p.pet.art = art; } p.pet.step(w, p, dt, false); } else { p.pet = null; if ((p.artT = (p.artT || 0) - dt) <= 0 && (p.asks = (p.asks || 0) + 1) < 9) { p.artT = 1.6; w.send(['dw', p.id, 'k?', p.sk]); } } continue; } const i = p.fresh && Number.isInteger(p.ct) && CATS[p.ct] ? p.ct : -1; if (i < 0) p.pet = null; else { if (p.pet?.i !== i) p.pet = new Stray(i, p); p.pet.step(w, p, dt, false); } }
}
