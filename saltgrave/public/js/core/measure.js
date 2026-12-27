// What a skill really does. The figure worked out from its numbers counts one hit for each go; a harpoon that comes back through them, a trap that goes off twice or a hand of cards does far more.
// So your own hero, in a world of their own, uses it as often as it can be used on things that stand still, and what they lose is written down.
import { Tryout } from './tryout.js'; import { SKILLS } from './data.js'; import { hash } from './rng.js';
export const LONG = [28, 26], CROWD = [[0, 0], [.95, 0], [-.95, 0], [0, .95], [0, -.95]]; const STEP = .05, known = new Map(), NOT = new Set(['buff', 'ante', 'brew', 'hammock', 'tandem', 'song']);
/** Is there anything to measure in it? */
export const counts = sid => { const k = SKILLS[sid]; return !!k && !k.great && !k.tags.includes('travel') && !NOT.has(k.exec); };
/** Two figures that are this close are the same as far as anybody can tell: every go rolls its own dice. */
export const near = (a, b) => Math.abs(a - b) < Math.max(a, b) * .13;
export class Measure {
  constructor(ch, sid, way = 0) {
    this.sid = sid; this.way = way; this.out = []; this.n = 0; const { gear, tree, sockets, bar, hand, lvl, cls, own, second } = ch; this.key = hash(JSON.stringify([sid, way, gear, tree, sockets?.[sid], hand, lvl, cls, own, second, bar?.[0]])) >>> 0; const k = known.get(this.key); if (k) this.out = k; else this.ch = ch;
  }
  get done() { return this.out.length > 1; }
  set() {
    const T = this.T = new Tryout(this.ch, this.sid, this.way), w = T.w; for (const m of [...w.mobs.values()]) if (m.show) w.mobs.delete(m.id); const at = T.home, d = Math.min(3, Math.max(1.5, (T.sk.r || T.sk.reach || 4) * .7)), x = at.x + d * .707, y = at.y - d * .707; this.all = []; this.t = 0; const z = w.zone; z.props = []; for (let b = -11; b <= 11; b++) for (let a = -11; a <= 11; a++) { const X = (at.x | 0) + a, Y = (at.y | 0) + b; if (X > 0 && Y > 0 && X < z.w - 1 && Y < z.h - 1) z.t[X + Y * z.w] = 1; } /* bare floor: nothing for it to stick in */ this.pre = T.sk.sealDesc ? 0 : T.ready; this.left = this.pre;
    for (const [i, j] of this.out.length ? CROWD : CROWD.slice(0, 1)) { const id = w.nextAdd; w.summon('husk', x + i, y + j, w.ch.lvl); const m = w.mobs.get(id); if (!m) continue; m.dmg = m.dmg0 = 0; m.spd = 0; m.base = 1e12; m.hp = 1; this.all.push([m, x + i, y + j]); } this.x = x; this.y = y;
  }
  one() {
    const { w } = this.T, me = w.me; me.life = w.st.maxLife; me.mana = w.st.maxMana; me.dead = false; me.mx = me.my = 0; for (const [m, x, y] of this.all) { m.x = x; m.y = y; }
    if (!me.act) { if (Math.hypot(me.x - this.T.home.x, me.y - this.T.home.y) > .1) { me.x = this.T.home.x; me.y = this.T.home.y; } if (this.left > 0) { if (w.cast(this.T.preSlot, this.x, this.y)) this.left--; } else if (w.cast(this.T.slot, this.x, this.y)) this.left = this.pre; }
    w.tick(STEP); w.fx.length = 0; w.ground.length = 0; this.t += STEP;
  }
  /** A little of it, for no longer than ms. True when it is all known. */
  step(ms = 4) {
    const till = performance.now() + ms; while (!this.done) {
      if (!this.T) this.set(); this.one(); if (this.t >= LONG[this.out.length]) { const w = this.T.w; this.out.push(this.all.reduce((s, [m]) => s + (1 - m.hp) * w.mobMax(m), 0) / LONG[this.out.length]); this.T = null; if (this.done) { this.ch = this.all = null; if (known.size > 300) known.clear(); known.set(this.key, this.out); } }
      if (performance.now() >= till) break;
    } return this.done;
  }
}
/** One more change to it, short enough for a list. */
export function change(a, b) { const say = (x, y) => near(x, y) ? '' : x < 1 ? 'up' : `${y > x ? 'up' : 'down'} ${Math.round(Math.abs(y / x - 1) * 20) * 5}%`, p = say(a[0], b[0]), q = say(a[1], b[1]); return !p && !q ? 'Much the same damage' : p === q ? `Damage ${p}` : `On one ${p || 'the same'}, on five ${q || 'the same'}`; }
/** The same skill two ways, in words: a is how you have it, b is the other. */
export function beside(a, b) {
  const say = (x, y) => near(x, y) ? 'about the same' : x < 1 ? 'more' : y > x * 3 ? `${Math.round(y / x)} times as much` : `${Math.round(Math.abs(y / x - 1) * 20) * 5}% ${y > x ? 'more' : 'less'}`, p = say(a[0], b[0]), q = say(a[1], b[1]);
  return p === q ? `${p[0].toUpperCase()}${p.slice(1)}, on one or on five.` : `On one, ${p}. On five, ${q}.`;
}
