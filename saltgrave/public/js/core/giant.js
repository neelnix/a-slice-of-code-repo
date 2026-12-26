// The Big One: every week something you know turns up again, a great deal bigger, and it takes a whole company to wear it down.
// One go lasts two and a half minutes and you have one life. What you take off it stays off, whoever took it, whenever they were here,
// so it is smaller each time somebody comes, until it is only the size it used to be, and then it is gone.
import { MONSTERS } from './data.js'; import { rollLoot } from './items.js'; import { clamp } from './rng.js'; import { ROLES, SIZE, makeVillain } from './villain.js'; import { weekOf } from './company.js';
export const BIG = 2.1, LASTS = 150, THICK = 1e6, MOST = 30, PER = 10, WHERE = Object.keys(ROLES); const PH = ['wait', 'fight', 'over'], int = (q, hi) => clamp(Math.floor(+q) || 0, 0, hi);
/** The same one for everybody all week, and all of them before any comes round again. */
export const giantOf = (week = weekOf()) => WHERE[(week * 11 + 4) % WHERE.length];
export const giantId = (lvl, week) => `giant.${giantOf(week)}.${clamp(lvl | 0, 1, 60)}`;
/** In tons, for so many hands. */
export const weightOf = hands => 50 + 40 * clamp(hands, 1, 12);
// Heroes differ a great deal in what they can do in two minutes. The stronger still take more, only not twenty times as much.
export const USUAL = 14; export const tonsFor = lives => Math.min(MOST, Math.round(PER * (Math.max(0, lives) / USUAL) ** .55 * 10) / 10);
export function giantDef(id) { const m = /^giant\.([a-z]+)\.(\d{1,2})$/.exec(id); if (!m || !Object.hasOwn(ROLES, m[1])) return null; const lvl = clamp(+m[2], 1, 60); return { name: 'The Big One', giant: m[1], base: null, seed: 1, lvl, top: lvl, set: ROLES[m[1]].set, gen: 'arena', size: SIZE, packs: 0, mobs: [], boss: m[1], next: null, prev: 'quay', blurb: `${MONSTERS[m[1]].name}, and a good deal more of it than last time`, eff: null }; }
export function makeGiant(z, def, ...rest) { makeVillain(z, { ...def, villain: def.giant }, ...rest); z.def = def; return z; }
export function safeGiant(v) { if (!v || typeof v !== 'object') return undefined; const o = { n: int(v.n, 99999), b: clamp(Math.round((+v.b || 0) * 10) / 10, 0, MOST), w: int(v.w, 9999) }; return o.n ? o : undefined; }
export class Giant {
  constructor(w) { this.w = w; this.type = w.zone.def.giant; this.phase = 'wait'; this.t = 3.4; this.weight = weightOf(1); this.left0 = this.weight; this.dealt = 0; this.done = false; this.out = false; this.told = 0; w.seen.fill(1); }
  get boss() { return this.w.mobs.get(0); }
  get tons() { return tonsFor(this.dealt); }
  /** What friends in here have had off it on this visit. Before it, their papers say. */
  get theirs() { let n = 0; for (const p of this.w.inZone()) n += clamp(+p.tn || 0, 0, MOST); return n; }
  get left() { return Math.max(0, this.left0 - this.tons - this.theirs); }
  /** From the company's papers, until the fight begins. */
  tell(weight, left) { if (this.phase !== 'wait') return; this.weight = weight; this.left0 = clamp(left, .1, weight); }
  get hand() { return .75 + .45 * (1 - this.left / this.weight); }
  took(m, v) { if (m.id === 0 && this.phase === 'fight' && !this.out) this.dealt += v / m.base * (m.def.hp / 10); }
  get state() { return [this.phase, Math.round(this.t * 10) / 10]; }
  follow(q) { if (!Array.isArray(q) || !PH.includes(q[0])) return; const t = clamp(+q[1] || 0, 0, LASTS); if (q[0] !== this.phase && PH.indexOf(q[0]) > PH.indexOf(this.phase)) this.go(q[0]); if (Math.abs(this.t - t) > 1) this.t = t; }
  go(phase) { const { w } = this; this.phase = phase; if (phase === 'fight') { this.t = LASTS; const b = this.boss; if (b && w.owner) w.brain.wake(b); w.say('Take off what you can', 'bad'); w.fx.push({ t: 'sfx', k: 'horn' }, { t: 'shake', v: .5 }); } if (phase === 'over') this.end(); }
  step(dt) {
    const { w } = this, b = this.boss; this.t = Math.max(0, this.t - dt); if (b) { b.size = 1 + (BIG - 1) * this.left / this.weight; b.grow = b.dead ? 1 : BIG; if (w.owner && !b.dead) b.hp = Math.max(.02, this.left / this.weight); if (this.phase === 'wait' && !b.dead) b.awake = false; }
    if (this.phase === 'wait' && this.t <= 0 && w.owner) this.go('fight'); if (this.phase !== 'fight') return;
    const full = Math.floor(this.tons / 5); if (full > this.told) { this.told = full; w.fx.push({ t: 'sfx', k: 'thud' }, { t: 'shake', v: .35 }); w.say(`${full * 5} tons`, 'good'); }
    if (this.left <= 0) { this.felled = true; if (w.owner && b && !b.dead) { b.hp = 0; w.kill(b, w.id); } return this.go('over'); }
    if (w.owner && (this.t <= 0 || w.me.dead && !w.inZone().some(p => p.fresh && !p.dead))) this.go('over');
  }
  /** Down is out: what you took off it counts, and the others go on. */
  down() { const { w } = this, m = w.me; m.life = 0; m.dead = true; m.act = m.dash = null; m.buffs = []; w.minions = []; this.out = true; w.fx.push({ t: 'sfx', k: 'hurt' }, { t: 'ring', x: m.x, y: m.y, r: 2, el: 'cold', heavy: true }); }
  end() {
    if (this.done) return; this.done = true; const { w } = this, ch = w.ch, b = this.boss, lvl = w.zone.def.lvl, tons = this.tons; if (b && !b.dead) b.awake = false; w.zone.exit = { x: w.zone.spawn.x, y: w.zone.spawn.y }; const g = ch.giant ||= { n: 0, b: 0, w: 0 }; g.n = Math.min(99999, g.n + 1); this.best = tons > g.b && g.b > 0; g.b = Math.max(g.b, tons); if (this.felled) g.w++;
    this.pay = Math.round((20 + lvl * 7) * tons); ch.salt += this.pay; this.found = tons >= 3 ? rollLoot({ lvl: lvl + 1, rank: 2, rarity: w.st.rarity + tons * 4, bonus: 30 + tons * 3 }).filter(q => q.k === 'item').slice(0, tons >= 12 ? 2 : 1) : []; for (const q of this.found) if (!w.pickup(q, true)) w.drop([q], w.me.x, w.me.y);
    w.fx.push({ t: 'sfx', k: this.felled ? 'unique' : 'peal' }, { t: 'save' }, { t: 'giant', k: 'over' });
  }
  fell() {}
}
