// A wet patch. Here and there a bit of the sea never went: a puddle that moves when there is no wind. Put a hand in and it comes back,
// as far as it can reach, with everybody who used to live in it. Every one you send home holds it open a little longer and lets it
// spread; stand about and it drains away, and takes whoever is left with it. Whoever runs the monsters runs the water.
import { Rng, dist } from './rng.js'; import { makeItem, rollLoot } from './items.js'; import { mobXp } from './data.js'; import { plain } from './ownway.js'; import { charted } from './chart.js';
export const FROM = 7, ODDS = .45, LEAST = 3.4, MOST = 8.6, HOLD = 13, GAIN = .9, LONGEST = 60, BIG = 30, STEPS = [10, 25, 45];
export const SEA = ['crab', 'eel', 'jelly', 'urchin', 'shellback', 'angler', 'siren', 'ray', 'leech', 'swell', 'spoutfish'], FROMLVL = { crab: 1, eel: 1, urchin: 1, jelly: 12, shellback: 14, leech: 16, angler: 18, siren: 24, ray: 28, swell: 30, spoutfish: 34 };
const num = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a, R = v => Math.round(v * 100) / 100;
/** The further it has come the harder it pulls to go back. */
export const gainAt = n => Math.max(.12, GAIN - n * .0125);
export const reach = n => Math.min(MOST, LEAST + n * .17);
/** Everything in a place that somebody may want to put a hand on, so that nothing is laid on top of it. */
// A viewpoint's button reaches further than anybody else's, so nothing else stands inside it.
export const viewed = (z, x, y) => !!z.vista && Math.hypot(z.vista.x - x, z.vista.y - y) < 6.4;
export const taken = z => { const sc = z.scenes || [], at = (x, y) => sc.filter(s => s[x]).map(s => ({ x: s[x], y: s[y] })); return [...z.chests, ...z.shrines, ...(z.finds || []), ...sc, ...at('gx', 'gy'), ...at('bx', 'by'), ...(z.treasure ? [z.treasure] : []), ...(z.exit ? [z.exit] : []), ...(z.vista ? [z.vista] : []), ...(z.npcs || [])]; };
/** Where it is in this place, by its own dice, so that nothing else moves: open floor, away from the way in and from the boss. */
export function seepSpot(z) {
  const rng = new Rng(`seep:${z.id}:${z.seed}`); const sure = !!z.def?.chart?.includes('W'); if (rng.next() > ODDS && !sure) return null; const f = z.flood(z.spawn.x, z.spawn.y), busy = taken(z); let best = null, most = 0;
  for (let i = 0; i < 240; i++) { const x = rng.int(4, z.w - 5) + .5, y = rng.int(4, z.h - 5) + .5; if (z.at(x, y) !== 1 || f[(x | 0) + (y | 0) * z.w] < 16 || dist(x, y, z.bossAt.x, z.bossAt.y) < 15 || busy.some(o => dist(o.x, o.y, x, y) < 3.5) || viewed(z, x, y)) continue; let n = 0; for (let b = -6; b <= 6; b += 2) for (let a = -6; a <= 6; a += 2) if (z.at(x + a, y + b) === 1) n++; if (n > most) { most = n; best = { x, y }; } }
  return most >= (sure ? 11 : 20) ? best : null;
}
export const seepHere = w => { const d = w.zone.def; if (!plain(w) || d.lvl < FROM || !w.zone.bossAt) return null; const p = seepSpot(w.zone); return p && new Seep(w, p); };
export class Seep {
  constructor(w, p) { this.w = w; this.x = p.x; this.y = p.y; this.on = this.done = false; this.n = 0; this.t = 0; this.r = 0; this.age = 0; this.mine = 0; this.tell = 0; this.next = 0; this.big = 0; this.seen = false; }
  near() { const m = this.w.me; return !this.on && !this.done && !this.asked && dist(m.x, m.y, this.x, this.y) < 1.8 ? { k: 'seep', label: 'Let the sea back in' } : null; }
  use() { if (this.on || this.done) return; if (this.w.owner) this.open(); else { this.asked = this.w.time; this.w.send(['sp', 0]); } }
  open() { if (this.on || this.done) return; this.on = true; this.t = HOLD; this.age = 0; this.n = 0; const { w, x, y } = this; w.say('It comes back in, and it has brought everybody', 'bad'); w.fx.push({ t: 'ring', x, y, r: 5, el: 'cold', heavy: true }, { t: 'sfx', k: 'nova', x, y }, { t: 'sfx', k: 'horn' }); if (w.owner) this.send(); }
  send() { this.tell = .4; this.w.send(['sp', 1, R(this.t), this.n, R(this.r), R(this.age), this.big]); }
  heard(p, m) {
    const k = m[1]; if (k === 0) { if (this.w.owner) { if (this.done) this.w.send(['sp', 3]); else this.open(); } return; } if (!p.ow) return;
    if (k === 1) { if (this.done) return; if (!this.on) this.open(); this.t = num(m[2], 0, HOLD); this.n = num(m[3], 0, 999) | 0; this.r = num(m[4], 0, MOST); this.age = num(m[5], 0, LONGEST + 5); this.big = num(m[6], 0, 2) | 0; } else if (k === 2) { this.n = Math.max(this.n, num(m[2], 0, 999) | 0); this.big = Math.max(this.big, num(m[3], 0, 2) | 0); this.close(); } else if (k === 3 && !this.on) { if (this.asked) this.w.say('Somebody has had this one already'); this.done = true; }
  }
  /** One of theirs: somebody it brought, still near it. */
  brought(m) { return m.add && !m.def.boss && SEA.includes(m.type) && dist(m.x, m.y, this.x, this.y) < this.r + 7; }
  fell(m) { if (!this.on || !this.brought(m) || !this.w.owner) return; this.n++; this.t = Math.min(HOLD, this.t + gainAt(this.n) * (this.w.zone.def.chart?.includes('U') ? 1.33 : 1)); if (m.id === this.bigId) this.big = 2; if (STEPS.includes(this.n)) this.send(); }
  close() {
    if (this.done) return; const { w, x, y } = this, was = this.on; this.on = false; this.done = true; this.gone = w.time; if (w.owner) w.send(['sp', 2, this.n, this.big]); if (!was) return; for (const m of w.mobs.values()) if (!m.dead && this.brought(m)) { m.dead = m.gone = true; m.hp = 0; w.fx.push({ t: 'pop', x: m.x, y: m.y, el: 'cold', r: 1 }); }
    w.fx.push({ t: 'ring', x, y, r: this.r, el: 'cold', heavy: true }, { t: 'sfx', k: 'plunk' }); if (this.mine < 3 || w.me.dead) { w.say('It drains away'); return; }
    const lvl = w.mobs.get(0)?.lvl || w.zone.def.lvl, n = STEPS.filter(s => this.n >= s).length, bonus = 40 + (w.zone.def.eff?.bonus || 0); w.say(n === 3 ? 'That was nearly all of it. Look what it left' : n ? 'It drains away, and leaves something behind' : 'It drains away. It was hardly here', n ? 'good' : undefined);
    const p = w.zone.nearestFree(x, y, .4); w.xp(mobXp(lvl) * .3 * Math.min(90, this.n), lvl); w.drop([{ k: 'salt', n: 10 + lvl * 3 * (n + 1) }], p.x, p.y); for (const rank of [[], [1], [2, 1], [2, 2, 1]][n]) w.drop(rollLoot({ lvl, rank, rarity: w.st.rarity, bonus }), p.x, p.y); if (this.big === 2) w.drop(rollLoot({ lvl, rank: 3, rarity: w.st.rarity, bonus }), p.x, p.y); if (this.big === 2 && charted(w, 'wax')) w.drop([{ k: 'item', item: makeItem({ lvl, rar: 3 }) }], p.x, p.y);
    const s = w.ch.seep ||= { n: 0, b: 0 }; s.n++; if (this.n > s.b) { s.b = this.n; if (s.n > 1) w.say(`${this.n} sent home. Your best yet`, 'good'); } if (n) w.fx.push({ t: 'sfx', k: n === 3 ? 'unique' : 'quest' }); w.fx.push({ t: 'save' });
  }
  step(dt) {
    const { w } = this, me = w.me, d = dist(me.x, me.y, this.x, this.y); if (this.asked && w.time - this.asked > 3) this.asked = 0;
    if (!this.on) { if (!this.done && !this.seen && d < 6) { this.seen = true; if (w.ch.tips && !w.ch.tips.seep) { w.ch.tips.seep = 1; w.say('That puddle is moving, and there is no wind', 'chat'); } } return; }
    this.age += dt; this.t -= dt; this.r += (reach(this.n) - this.r) * Math.min(1, dt * 1.6); if (d < this.r + 1.5 && !me.dead) this.mine += dt; if (!w.owner) { if (this.t < -4) this.close(); return; }
    if (this.t <= 0 || this.age > LONGEST) return this.close(); if ((this.tell -= dt) <= 0) this.send(); if ((this.next -= dt) > 0 || this.t < 1.2) return; this.next = .32; let live = 0; for (const m of w.mobs.values()) if (!m.dead && this.brought(m)) live++;
    if (live >= Math.min(17, 7 + w.inZone().length * 3 + (this.n / 12 | 0))) return; const lvl = w.mobs.get(0)?.lvl || w.zone.def.lvl, can = SEA.filter(k => FROMLVL[k] <= lvl); if (this.n >= BIG && !this.big) { this.big = 1; const id = this.bigId = w.nextAdd, q = this.spot(); w.summon(can[can.length - 1], q.x, q.y, lvl + 1, 2, 'What Stayed Down There|swift,savage|3'); const m = w.mobs.get(id); if (m) m.awake = true; w.say('That is not a small one', 'bad'); w.fx.push({ t: 'sfx', k: 'horn' }); return this.send(); }
    const q = this.spot(), i = Math.min(can.length - 1, Math.random() * Math.min(can.length, 3 + this.n / 6) | 0); w.summon(can[(i + (w.zone.seed % can.length)) % can.length], q.x, q.y, Math.max(1, lvl - 1), this.n && this.n % 9 === 0 && Math.random() < .5 ? 1 : 0); w.fx.push({ t: 'pop', x: q.x, y: q.y, el: 'cold', r: .8 });
  }
  /** Somewhere in the water, not on top of anybody. */
  spot() { const { w } = this, who = [w.me, ...w.inZone()]; let q = { x: this.x, y: this.y }; for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * Math.max(1.5, this.r - .4), p = w.zone.nearestFree(this.x + Math.cos(a) * d, this.y + Math.sin(a) * d, .45); if (dist(p.x, p.y, this.x, this.y) > this.r + 1) continue; q = p; if (who.every(o => dist(o.x, o.y, p.x, p.y) > 1.7)) break; } return q; }
}
export const safeSeep = v => v && typeof v === 'object' ? { n: num(v.n, 0, 1e6) | 0, b: num(v.b, 0, 999) | 0 } : undefined;
