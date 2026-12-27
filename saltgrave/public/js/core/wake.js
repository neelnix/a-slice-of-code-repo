// A wake. Three rings of candles in one place, put out for people nobody buried. Light one and whoever you have killed round about gets
// up again, and at the next ring they come too, with more. Stay inside the ring till they are all lying down. They leave their regards,
// and after each ring there is a cloth on the ground with things on it, which nothing but regards will buy. One can be kept back for the next wake.
import { Rng, dist } from './rng.js'; import { makeItem, safeItem } from './items.js'; import { MONSTERS, mobXp } from './data.js'; import { plain } from './ownway.js'; import { charted } from './chart.js'; import { seepSpot, taken, viewed } from './seep.js';
export const FROM = 12, ODDS = .5, RING = 5.4, REACH = 10, RISE = [16, 24, 32], LEASE = 4, LAST = 100, WORTH = [2, 5, 20], AGAIN = 12, LAYS = 3;
const num = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a, R = v => Math.round(v * 100) / 100;
/** Three spots, by their own dice: room to stand, well apart, near where people already are. Never in a place that has a wet patch. */
export function wakeSpots(z) {
  const rng = new Rng(`wake:${z.id}:${z.seed}`); const sure = !!z.def?.chart?.includes('C'), wet = seepSpot(z), apart = sure ? 10 : 12; if ((rng.next() > ODDS || wet) && !sure) return null; const f = z.flood(z.spawn.x, z.spawn.y), busy = taken(z), fits = [];
  for (let i = 0; i < 260; i++) { const x = rng.int(4, z.w - 5) + .5, y = rng.int(4, z.h - 5) + .5; if (z.at(x, y) !== 1 || f[(x | 0) + (y | 0) * z.w] < 14 || dist(x, y, z.bossAt.x, z.bossAt.y) < 13 || busy.some(o => dist(o.x, o.y, x, y) < 3.4) || viewed(z, x, y)) continue; let n = 0; for (let b = -4; b <= 4; b += 2) for (let a = -4; a <= 4; a += 2) if (z.at(x + a, y + b) === 1) n++; if (n >= (sure ? 11 : 15) && !(wet && dist(wet.x, wet.y, x, y) < 9)) fits.push({ x, y, s: n * .5 + Math.min(12, z.mobs.filter(m => dist(m.x, m.y, x, y) < REACH).length) }); }
  fits.sort((a, b) => b.s - a.s); const out = []; for (const p of fits) if (out.length < 3 && out.every(o => dist(o.x, o.y, p.x, p.y) > apart)) out.push({ x: p.x, y: p.y }); return out.length === 3 ? out : null;
}
export const wakeHere = w => { const d = w.zone.def; if (!plain(w) || d.lvl < FROM || !w.zone.bossAt) return null; const l = wakeSpots(w.zone); return l && new Wake(w, l); };
/** What is on the cloth. The same for everybody in one place, and laid again a few times if you pay for it. */
export function lay(seed, n, lvl, cls, sure) {
  const rng = new Rng(`cloth:${seed}:${n}:${cls}`), out = []; for (let i = 0; i < 6; i++) { const r = rng.next(), rar = i === 0 && (r < .4 || sure) ? 3 : i < 4 || r < .4 ? 2 : 1, it = makeItem({ lvl: Math.max(1, Math.min(100, lvl + (rar === 2 ? 2 : 0))), rar, seed: rng.int(1, 2 ** 31 - 2) }); it.id = `w${n}.${i}.${seed}`.slice(0, 24); out.push({ it, p: it.rar === 3 ? rng.int(120, 210) : it.rar === 2 ? rng.int(28, 62) : rng.int(8, 14) }); } return out;
}
export class Wake {
  constructor(w, l) { this.w = w; this.rings = l; this.done = 0; this.at = -1; this.left = this.total = 0; this.mine = 0; this.laid = 0; this.tell = 0; this.got = 0; this.sent = 0; this.lit = -9; this.rose = []; }
  lvl() { return this.w.mobs.get(0)?.lvl || this.w.zone.def.lvl; }
  /** Whoever can get up round this ring: the dead near it, and the ones who got up before. */
  list(i) { const p = this.rings[i], near = []; for (const m of this.w.mobs.values()) if (m.dead && !m.add && !m.def.boss && !m.def.part && !m.straw && MONSTERS[m.type] && dist(m.x, m.y, p.x, p.y) < REACH) near.push([m.type, Math.min(1, m.rar)]); return [...near, ...this.rose].slice(0, RISE[this.count()]); }
  count() { return [0, 1, 2].filter(i => this.done >> i & 1).length; }
  near() {
    if (this.at >= 0 || this.asked) return null; const m = this.w.me, i = this.rings.findIndex(p => dist(p.x, p.y, m.x, m.y) < 1.9); if (i < 0) return null; if (this.done >> i & 1) return { k: 'wake', i, label: 'See what they left' }; const n = this.list(i).length; return { k: 'wake', i, label: n ? `Light the candles. ${n} will get up` : 'Nobody has died here yet' };
  }
  use(i) { if (!(i >= 0 && i < 3) || this.at >= 0) return; if (this.done >> i & 1) { this.w.fx.push({ t: 'wake' }); return; } if (!this.list(i).length) { this.w.say('Candles in a ring. Whoever dies round here, they will get up when these are lit', 'chat'); return; } if (this.w.owner) this.light(i); else { this.asked = this.w.time; this.w.send(['wa', 0, i]); } }
  light(i) { if (this.at >= 0 || this.done >> i & 1) return; const l = this.list(i); if (!l.length) return; this.queue = l.slice(); this.rose = l.slice(0, 20); this.nth = this.count(); this.begin(i, l.length); this.next = .6; this.send(); }
  begin(i, n) { const { w } = this, p = this.rings[i]; this.asked = 0; this.at = i; this.left = this.total = n; this.lit = w.time; this.age = this.away = this.got = this.sent = 0; w.say(this.count() ? 'They are getting up again, and so are the others' : 'They are getting up again. Stay inside the candles', 'bad'); w.fx.push({ t: 'ring', x: p.x, y: p.y, r: RING, el: 'fire', heavy: true }, { t: 'sfx', k: 'toll1' }); }
  send() { this.tell = .5; this.w.send(['wa', 1, this.at, this.left, this.total, this.done, R(this.away), this.up || 0]); }
  heard(p, m) {
    const k = m[1], i = num(m[2], 0, 2) | 0; if (k === 0) { if (this.w.owner) { if (this.done >> i & 1) this.w.send(['wa', 3, 0, this.done]); else this.light(i); } return; } if (!p.ow) return;
    if (k === 1) { this.done |= num(m[5], 0, 7) | 0; if (this.done >> i & 1) return; if (this.at !== i) this.begin(i, 0); this.left = num(m[3], 0, 60) | 0; this.total = num(m[4], 1, 60) | 0; this.away = num(m[6], 0, LEASE); this.quiet = 0; } else if (k === 2) this.end(!!m[3]); else if (k === 3) { this.done |= num(m[3], 0, 7) | 0; this.asked = 0; }
  }
  risen(m) { const p = this.rings[this.at]; return !!p && m.add && !m.def.boss && dist(m.x, m.y, p.x, p.y) < RING + 9; }
  fell(m) { if (this.at < 0 || !this.risen(m)) return; const { w } = this, p = this.rings[this.at]; if (w.owner) this.left = Math.max(0, this.left - 1); if (!w.me.dead && dist(w.me.x, w.me.y, p.x, p.y) < RING + 5) { const n = (WORTH[m.rar] || 2) * (charted(w, 'kind') ? 1.5 : 1); this.got += n; this.mine += n; this.sent++; } }
  end(ok) {
    const { w } = this, i = this.at; if (i < 0) return; const p = this.rings[i]; if (w.owner) w.send(['wa', 2, i, ok ? 1 : 0]); for (const m of w.mobs.values()) if (!m.dead && this.risen(m)) { m.dead = m.gone = true; m.hp = 0; w.fx.push({ t: 'pop', x: m.x, y: m.y, el: 'fire', r: 1 }); } this.at = -1; this.done |= 1 << i; this.out = w.time; this.queue = [];
    if (ok && this.got) { const n = this.count() * 6; this.got = Math.round(this.got); this.mine = Math.round(this.mine); this.mine += n; this.got += n; } w.fx.push({ t: 'ring', x: p.x, y: p.y, r: RING, el: 'fire' }, { t: 'sfx', k: ok ? 'quest' : 'plunk' }); if (this.sent) w.xp(mobXp(this.lvl()) * .35 * this.sent, this.lvl()); this.got = Math.round(this.got); this.mine = Math.round(this.mine); if (!this.got) { w.say(ok ? 'They are lying down again' : 'The candles have gone out'); return; }
    w.say(ok ? `They are lying down again, and leave their regards: ${this.got}` : `The candles have gone out. They leave ${this.got} regards`, ok ? 'good' : undefined); if (!ok) return; const s = w.ch.wake ||= { n: 0, b: 0 }; s.n++; s.b = Math.max(s.b, this.count()); w.fx.push({ t: 'save' }); if (s.n === 1) w.after(1.5, () => w.say('There is a cloth on the ground with things on it', 'chat'));
  }
  step(dt) {
    const { w } = this; if (this.asked && w.time - this.asked > 3) this.asked = 0; if (this.at < 0) { if (!this.seen && this.rings.some(p => dist(w.me.x, w.me.y, p.x, p.y) < 6)) { this.seen = true; if (w.ch.tips && !w.ch.tips.wake) { w.ch.tips.wake = 1; w.say('Somebody has put candles out, in a ring, and not lit them', 'chat'); } } return; }
    const p = this.rings[this.at], inside = o => !o.dead && dist(o.x, o.y, p.x, p.y) < RING + .5; this.age += dt; if (!w.owner) { if ((this.quiet = (this.quiet || 0) + dt) > 4) this.end(false); return; }
    if (!this.queue) { this.queue = []; this.nth ??= this.count(); } this.away = inside(w.me) || w.inZone().some(inside) ? 0 : this.away + dt; if ((this.tell -= dt) <= 0) this.send(); if (this.away > LEASE || this.age > LAST) return this.end(false); let up = 0; for (const m of w.mobs.values()) if (!m.dead && this.risen(m)) { up++; m.awake = true; } this.up = up;
    if (!this.queue.length && !up && this.age > 1.5) return this.end(true); if (this.queue.length && (this.next -= dt) <= 0 && up < 7 + this.nth * 2 + w.inZone().length * 3) { this.next = .28; const [type, rar] = this.queue.shift(), last = !this.queue.length && this.nth === 2, a = Math.random() * 6.283, d = 1.5 + Math.random() * (RING - 2.2), q = w.zone.nearestFree(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, .45), id = w.nextAdd; if (last) w.summon(type, q.x, q.y, this.lvl() + 1, 2, 'Who the Candles Were For|stalwart,savage|2'); else w.summon(type, q.x, q.y, this.lvl(), rar); const m = w.mobs.get(id); if (m) m.awake = true; w.fx.push({ t: 'pop', x: q.x, y: q.y, el: 'fire', r: .8 }); this.left = this.queue.length + up + 1; } else this.left = this.queue.length + up;
  }
  /** The cloth: six things, and whatever you kept back last time. */
  cloth() { const { ch } = this.w; if (!this.goods) { this.goods = lay(this.w.zone.seed, this.laid, this.lvl(), ch.cls, charted(this.w, 'wax')); const h = ch.wake?.h; if (h) this.goods.unshift({ it: h.it, p: h.p, kept: true }); } return this.goods; }
  price(it) { return this.cloth().find(g => g.it.id === it.id)?.p ?? 1e9; }
  buy(it) { const g = this.cloth().find(o => o.it.id === it.id); if (!g || g.p > this.mine) return null; this.mine -= g.p; this.goods.splice(this.goods.indexOf(g), 1); if (g.kept) delete this.w.ch.wake.h; const { id, ...o } = g.it; return { ...o, id: `k${Math.random().toString(36).slice(2, 12)}` }; }
  holdCost(it) { return Math.max(2, Math.round(this.price(it) * .12)); }
  hold(it) { const g = this.cloth().find(o => o.it.id === it.id), c = this.holdCost(it); if (!g || c > this.mine || g.held) return false; this.mine -= c; for (const o of this.goods) delete o.held; g.held = true; g.p = Math.max(6, Math.round(g.p * .82)); (this.w.ch.wake ||= { n: 0, b: 0 }).h = { it: g.it, p: g.p }; g.kept = true; return true; }
  again() { if (this.mine < AGAIN || this.laid >= LAYS) return false; this.mine -= AGAIN; this.laid++; this.goods = null; this.cloth(); return true; }
  /** Going away: what you did not spend is melted down with the candles. */
  leave() { const n = Math.floor(this.mine); this.mine = 0; if (n > 0) { const s = n * (4 + this.lvl()); this.w.ch.salt += s; this.w.say(`The regards you did not spend come to ${s.toLocaleString('en')} salt`); } }
}
export const safeWake = v => { if (!v || typeof v !== 'object') return undefined; const o = { n: num(v.n, 0, 1e6) | 0, b: num(v.b, 0, 3) | 0 }, it = v.h && typeof v.h === 'object' ? safeItem(v.h.it) : null; if (it) o.h = { it, p: num(v.h.p, 6, 999) | 0 }; return o; };
