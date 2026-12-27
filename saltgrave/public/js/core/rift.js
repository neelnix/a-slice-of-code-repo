// The Crack. A split in the floor that does nothing until you stand on it, and then it runs. Keep up. Where it stops it opens, and what was
// under there climbs out; see to them all before it closes and it runs on, three times. Every stop pays, and the last one pays properly.
import { MONSTERS, mobXp } from './data.js';
import { rollLoot } from './items.js';
import { plain } from './ownway.js';
import { pillarSpots } from './pillar.js';
import { Rng, dist } from './rng.js';
import { seepSpot, taken, viewed } from './seep.js';
import { wakeSpots } from './wake.js';
export const FROM = 9, ODDS = .6, STOPS = 3, PACE = 4.3, HOLD = 15, MORE = 1.3, OUT = [6, 9, 12], NEAR = 13;
const num = (v, a, b) => { v = +v; return v >= a ? Math.min(b, v) : a; }, R = v => Math.round(v * 10) / 10;
/** Which way it goes: four spots, and the line between each and the next. The same for everybody, and it moves nothing else about. */
export function riftPath(z) {
  const rng = new Rng(`rift:${z.id}:${z.seed}`); if (rng.next() > ODDS || wakeSpots(z)) return null; const wet = seepSpot(z), f = z.flood(z.spawn.x, z.spawn.y), busy = [...taken(z), ...(pillarSpots(z) || [])], W = z.w, boss = z.bossAt;
  const room = (x, y) => { let n = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (z.at(x + a, y + b) === 1) n++; return n; }, fits = (x, y) => dist(x, y, boss.x, boss.y) > 12 && !busy.some(o => dist(o.x, o.y, x, y) < 3) && !viewed(z, x, y) && !(z.scenes || []).some(o => dist(o.x, o.y, x, y) < 5.5) && !(wet && dist(wet.x, wet.y, x, y) < 9) && room(x, y) > 30;
  for (let t = 0; t < 26; t++) {
    const x = rng.int(3, z.w - 4) + .5, y = rng.int(3, z.h - 4) + .5; if (!z.free(x, y, .3) || f[(x | 0) + (y | 0) * W] < 12 || !fits(x, y)) continue; const pits = [{ x, y }], ways = [];
    while (pits.length <= STOPS) { const l = onward(z, pits, rng, fits); if (!l) break; ways.push(l); pits.push(l[l.length - 1]); } if (pits.length > STOPS) return { pits, ways: ways.map(l => jag(z, l, rng)) };
  } return null;
}
// Everywhere a dozen steps off by the shortest way round, and one of them that is not back where it has been.
function onward(z, pits, rng, fits) {
  const W = z.w, p = pits[pits.length - 1], s = (p.x | 0) + (p.y | 0) * W, from = new Map([[s, -1]]), at = c => ({ x: c % W + .5, y: (c / W | 0) + .5 }); let edge = [s]; const ends = [];
  for (let d = 1; d <= 17; d++) { const next = []; for (const c of edge) for (const o of [1, -1, W, -W]) { const n = c + o; if (from.has(n)) continue; const q = at(n); if (!z.free(q.x, q.y, .45)) continue; from.set(n, c); next.push(n); if (d >= 11 && pits.every(b => dist(b.x, b.y, q.x, q.y) > 8.5)) ends.push(n); } edge = next; }
  for (let i = 0; i < 24 && ends.length; i++) { const e = rng.pick(ends), q = at(e); if (!fits(q.x, q.y)) continue; const l = []; for (let c = e; c >= 0; c = from.get(c)) l.push(at(c)); return l.reverse(); } return null;
}
// Straight lines through the corners of tiles are not what a crack looks like.
function jag(z, l, rng) { const o = [l[0]]; for (let i = 2; i < l.length - 1; i += 2) { const a = rng.next() * 6.283, d = .25 + rng.next() * .4, x = l[i].x + Math.cos(a) * d, y = l[i].y + Math.sin(a) * d; o.push(z.free(x, y, .2) ? { x, y } : l[i]); } o.push(l[l.length - 1]); let s = 0; o[0] = { ...o[0], s: 0 }; for (let i = 1; i < o.length; i++) { s += dist(o[i].x, o[i].y, o[i - 1].x, o[i - 1].y); o[i] = { ...o[i], s }; } return o; }
export const riftHere = w => { const d = w.zone.def; if (!plain(w) || d.lvl < FROM || !w.zone.bossAt || !d.mobs?.length) return null; const p = riftPath(w.zone); return p && new Rift(w, p); };
export class Rift {
  // st: 0 waiting to be stood on, 1 running, 2 open, 3 over. at: how many stops it has made.
  constructor(w, { pits, ways }) { this.w = w; this.pits = pits; this.ways = ways; this.st = 0; this.at = 0; this.gone = 0; this.t = 0; this.left = this.up = 0; this.won = 0; this.tell = 0; this.asked = 0; this.queue = []; this.since = -9; }
  get lvl() { return this.w.mobs.get(0)?.lvl || this.w.zone.def.lvl; }
  get pit() { return this.pits[this.at]; }
  /** Where the front of it is now. */
  head() { if (this.st !== 1) return this.pit; const l = this.ways[this.at]; for (let i = 1; i < l.length; i++) if (l[i].s >= this.gone) { const a = l[i - 1], b = l[i], k = (this.gone - a.s) / (b.s - a.s || 1); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; } return l[l.length - 1]; }
  theirs(m) { return m.add && !m.def.boss && dist(m.x, m.y, this.pit.x, this.pit.y) < NEAR; }
  run() { const { w } = this; this.st = 1; this.gone = 0; this.since = w.time; w.fx.push({ t: 'ring', x: this.pit.x, y: this.pit.y, r: 2, el: 'storm' }, { t: 'shake', v: .4 }, { t: 'sfx', k: 'crack', x: this.pit.x, y: this.pit.y }); if (this.close(16)) w.say(this.at ? 'It is off again' : 'It runs. Keep up with it', 'bad'); }
  open() { const { w } = this; this.st = 2; this.at++; this.t = HOLD; this.since = w.time; const n = OUT[this.at - 1] + Math.min(6, w.inZone().length * 2); this.left = n; this.up = 0; this.next = .35; this.queue = w.owner ? Array.from({ length: n }, (_, i) => i === n - 1 && this.at === STOPS ? 2 : i % 5 === 4 ? 1 : 0) : []; w.fx.push({ t: 'ring', x: this.pit.x, y: this.pit.y, r: 3.4, el: 'storm', heavy: true }, { t: 'shake', v: .7 }, { t: 'sfx', k: 'slam', x: this.pit.x, y: this.pit.y }); if (this.close(16)) w.say(this.at < STOPS ? 'It has stopped, and it is opening' : 'It has stopped for good. This is what it was running from', 'bad'); }
  close(r) { const { me } = this.w, h = this.head(); return dist(me.x, me.y, h.x, h.y) < r; }
  /** They are all seen to: it pays, and goes on, or that was the last. */
  shut(ok) {
    const { w } = this, p = this.pit, n = this.at; if (this.st !== 2) return; if (w.owner) w.send(['cr', 2, n, ok ? 1 : 0]); if (!ok) { this.st = 3; this.since = w.time; w.fx.push({ t: 'sfx', k: 'thud', x: p.x, y: p.y }, { t: 'shake', v: .3 }); if (this.close(20)) w.say('It has closed'); return; }
    this.won = n; if (this.close(NEAR) && !w.me.dead) this.pay(n, p); if (n < STOPS) this.run(); else { this.st = 3; this.since = w.time; w.fx.push({ t: 'ring', x: p.x, y: p.y, r: 4, el: 'storm' }, { t: 'sfx', k: 'quest' }); }
  }
  pay(n, p) {
    const { w } = this, s = w.ch.rift ||= { n: 0, b: 0 }, L = this.lvl, last = n === STOPS, first = last && !s.n; s.b = Math.max(s.b, n); if (last) s.n++; w.xp(mobXp(L) * (2 + n * 2), L); const l = [{ k: 'salt', n: Math.round((12 + L * 5) * (n + (last ? 2 : 0))) }];
    const want = [0, 2, 3, 6][n], it = []; while (it.length < want) it.push(...rollLoot({ lvl: L + (last ? 2 : 0), rank: last ? 3 : 1 + (n > 1), rarity: w.st.rarity, bonus: 25 * n + (last ? 70 : 0) + (first ? 120 : 0) }).filter(o => o.k === 'item')); it.sort((a, b) => b.item.rar - a.item.rar); l.push(...it.slice(0, want)); w.drop(l, p.x, p.y); w.say(last ? 'That was the bottom of it, and it is all yours' : `Nothing left in this one. ${n} of ${STOPS}`, 'good'); w.fx.push({ t: 'save' });
  }
  begin() { const { w } = this; if (this.st) return; if (w.owner) { this.run(); this.send(); } else if (w.time - this.asked > 1) { this.asked = w.time; w.send(['cr', 0]); } }
  send() { this.tell = .5; this.w.send(['cr', 1, this.st, this.at, R(this.st === 1 ? this.gone : this.t), this.left]); }
  heard(p, m) {
    if (m[1] === 0) { if (this.w.owner) { if (this.st) this.send(); else this.begin(); } return; } if (!p.ow || this.w.owner) return; const st = num(m[2], 0, 3) | 0, at = num(m[3], 0, STOPS) | 0; this.quiet = 0;
    if (m[1] === 2) { if (this.st === 2 && this.at === st) this.shut(!!m[3]); return; } if (m[1] !== 1 || this.st === 3 || at < this.at || st === 1 && at >= STOPS || st === 2 && !at) return;
    if (st === 3) { this.st = 3; this.at = at; } else if (st === 1) { if (this.st !== 1 || this.at !== at) { this.at = at; this.run(); } this.gone = num(m[4], 0, 40); } else if (st === 2) { if (this.st !== 2 || this.at !== at) { this.at = at - 1; this.open(); } this.t = num(m[4], 0, HOLD); this.left = num(m[5], 0, 40) | 0; }
  }
  fell(m) { if (this.st === 2 && this.w.owner && this.theirs(m)) this.t = Math.min(HOLD, this.t + MORE); }
  step(dt) {
    const { w } = this, { me } = w; if (this.st === 3) return; if (!this.st) { if (!me.dead && dist(me.x, me.y, this.pit.x, this.pit.y) < 1.3) this.begin(); else if (!this.seen && this.close(6)) { this.seen = true; if (w.ch.tips && !w.ch.tips.rift) { w.ch.tips.rift = 1; w.say('There is a crack in the floor, and it is waiting for somebody to stand on it', 'chat'); } } return; }
    if (this.st === 1) { this.gone += PACE * dt; const h = this.head(); if ((this.puff = (this.puff || 0) - dt) < 0) { this.puff = .3; w.fx.push({ t: 'pop', x: h.x, y: h.y, el: 'phys', r: .7 }, { t: 'sfx', k: 'drag', x: h.x, y: h.y }); } }
    if (!w.owner) { if ((this.quiet = (this.quiet || 0) + dt) > 4) { this.st = 3; this.since = w.time; } if (this.st === 2) this.t = Math.max(0, this.t - dt); return; } if ((this.tell -= dt) <= 0) this.send(); const l = this.st === 1 && this.ways[this.at]; if (l) { if (this.gone >= l[l.length - 1].s) { this.open(); this.send(); } return; }
    let up = 0; for (const m of w.mobs.values()) if (!m.dead && this.theirs(m)) { up++; m.awake = true; } this.up = up; if (this.queue.length && (this.next -= dt) <= 0 && up < 9 + w.inZone().length * 3) { this.next = .22; this.climb(this.queue.shift()); up++; } this.left = this.queue.length + up; if (!this.left && w.time - this.since > .8) return this.shut(true), this.st < 3 && this.send(); if ((this.t -= dt) <= 0) this.shut(false);
  }
  climb(rar) { const { w } = this, p = this.pit, a = Math.random() * 6.283, d = .4 + Math.random() * 1.3, q = w.zone.nearestFree(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, .4), id = w.nextAdd, l = w.zone.def.mobs.filter(t => MONSTERS[t] && !MONSTERS[t].boss); if (!l.length) return; w.summon(l[Math.random() * l.length | 0], q.x, q.y, this.lvl + (rar === 2 ? 1 : 0), rar, rar === 2 ? 'What It Ran From|stalwart,savage|2' : undefined); const m = w.mobs.get(id); if (m) m.awake = true; w.fx.push({ t: 'pop', x: q.x, y: q.y, el: 'storm', r: .7 }); }
}
export const safeRift = v => { if (!v || typeof v !== 'object') return undefined; const o = { n: num(v.n, 0, 1e6) | 0, b: num(v.b, 0, STOPS) | 0 }; return o.b ? o : undefined; };
