// The Tug: four a side, one boat on a rope between them. Stand by the boat and it comes your way. Knock the others down so that they cannot.
// Built on the salt ring: everybody has the same life, and a blow is worth what it is worth beside your own best skill, so gear hardly counts.
// Everyone keeps their own life; whoever owns the place moves the boat, the winches and the clock.
import { Rng, clamp, dist } from './rng.js'; import { Duel } from './duel.js'; import { rollLoot } from './items.js'; import { anyFace } from './face.js';
export const TUG_AFTER = 5, SIZE = [50, 28], CLOCK = 210, NEAR = 2.9, SPEED = [0, .5, .78, .96, 1.08], TURN = 2.2, PULL = .36, HOLDS = 9, REST = 28, RUNGS = 20, BASE = 3.4;
export const WINCH = [{ x: 25, y: 4.6 }, { x: 25, y: 23.4 }], HOME = [{ x: 4.6, y: 14 }, { x: 45.4, y: 14 }], SIDES = ['Gold', 'Red'];
const PH = ['wait', 'count', 'fight', 'end'], R = (v, n = 100) => Math.round(v * n) / n, L = 34, X0 = 8;
// The way the boat goes, from the gold slip (0) to the red one (1).
export const wayAt = s => ({ x: X0 + L * s, y: 14 + Math.sin(s * Math.PI * 2) * 4.2 });
export const headAt = s => Math.atan2(Math.cos(s * Math.PI * 2) * 4.2 * Math.PI * 2, L);
const LONG = (() => { let d = 0, p = wayAt(0); for (let i = 1; i <= 100; i++) { const q = wayAt(i / 100); d += dist(p.x, p.y, q.x, q.y); p = q; } return d; })();
// ---------- the ladder ----------
export const WATERS = [
  { name: 'Low Water', set: 'sands', text: 'Mostly here for the sandwiches.' }, { name: 'Half Tide', set: 'pier', text: 'They have matching hats. It has gone to their heads.' }, { name: 'Spring Tide', set: 'flats', text: 'They warm up. You can hear it from the quay.' },
  { name: 'High Water', set: 'shelf', text: 'They have a trainer. The trainer has a trainer.' }, { name: 'The Top Rope', set: 'throne', text: 'Nobody remembers them losing. They would tell you.' },
];
const CREWS = ['The Bucket Brigade', 'Four Left Feet', 'The Sandwich Club', 'Mrs. Pike and Sons', 'The Matching Hats', 'Pier Pressure', 'The Knot Sorry', 'Buoys in Blue', 'The Early Tide', 'Heave and Ho', 'The Cold Bathers', 'Barge and Barge', 'The Iron Oars', 'The Undertow', 'Salt and Battery', 'The Deep End', 'The Unsinkables', 'Dead Calm', 'The Hawsers', 'The Long Rope'];
const FIRST = ['Nell', 'Barty', 'Oona', 'Clem', 'Dottie', 'Ned', 'Marge', 'Silas', 'Pru', 'Gideon', 'Tess', 'Walt', 'Ivy', 'Amos', 'Peg', 'Rufus', 'Lil', 'Hob', 'Edie', 'Jonah', 'Fern', 'Toby', 'Maud', 'Cyril'], LAST = ['Pike', 'Tar', 'Rudd', 'Cobb', 'Skerry', 'Bilge', 'Haddock', 'Reef', 'Bollard', 'Kedge', 'Spratt', 'Gannet', 'Marlin', 'Thwart', 'Cleat', 'Lugg'];
export const ORDER = ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter', 'rigger', 'kiter'];
export const waterOf = n => WATERS[clamp(Math.floor((n - 1) / 4), 0, WATERS.length - 1)];
/** Who is on a rung: the same four for everybody. */
// What a crew of these four trades has to be scaled by to win every other match, played out by machines. The climb is laid on top.
const FAIR = [.77, .37, .49, .7, .8, .57, .52, .4, .44, .75, .39, .27, .47, .24, .7, .31, .63, .62, .34, .68];
export function rivalsOf(n) {
  const r = new Rng(`tug ${n}`), cls = r.shuffle([...ORDER]).slice(0, 4), a = r.shuffle([...FIRST]), b = r.shuffle([...LAST]), c = [r.int(0, 7), r.int(0, 7)];
  return { name: CREWS[n - 1] || CREWS.at(-1), water: waterOf(n), power: R(FAIR[n - 1] * (.62 + n * .024)), wits: R(clamp(.42 - n * .018, .06, .4)), who: cls.map((k, i) => ({ cls: k, name: `${a[i]} ${b[i]}`, dye: c, face: anyFace(() => r.next()) })) };
}
export const nextRung = ch => clamp((ch.tug?.r || 0) + 1, 1, RUNGS);
export function safeTug(v) { if (!v || typeof v !== 'object') return undefined; const int = (q, hi) => clamp(Math.floor(+q) || 0, 0, hi), o = { n: int(v.n, 99999), w: int(v.w, 99999), r: int(v.r, RUNGS), ko: int(v.ko, 999999), h: int(v.h, 9999999) }; o.w = Math.min(o.w, o.n); return o.n ? o : undefined; }
export function tugDef(id) {
  const m = /^tug\.(\d{1,2}|v)$/.exec(id); if (!m) return null; const v = m[1] === 'v', n = v ? 1 : +m[1]; if (n < 1 || n > RUNGS) return null; const q = rivalsOf(n);
  return { name: v ? 'The Tug' : q.name, ring: true, tug: v ? 0 : n, versus: v, seed: 1, lvl: 1, top: 1, set: q.water.set, gen: 'arena', size: SIZE[0], tall: SIZE[1], packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: v ? 'Your party, in two halves' : q.water.name, eff: null };
}
export function makeTug(z, def, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed: 1, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); const [W, H] = SIZE;
  for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) { const in_ = x >= 2 && x < W - 2 && y >= 3 && y < H - 3, neck = x < 9 || x >= W - 9; z.set(x, y, in_ && (!neck || y >= 8 && y < H - 8) ? FLOOR : POOL); }
  const both = (x, y, w, h, v) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { z.set(x + i, y + j, v); z.set(W - 1 - x - i, H - 1 - y - j, v); } }; // the same from either end
  both(14, 6, 3, 2, WALL); both(12, 20, 2, 2, WALL); both(20, 9, 2, 2, POOL); both(19, 21, 3, 1, WALL);
  z.spawn = { ...HOME[0] }; z.bossAt = { x: 25, y: 14 }; for (const [x, y] of [[4, 10], [4, 18], [46, 10], [46, 18], [25, 3.4], [25, 24.6], [15, 14], [35, 14]]) z.lights.push({ x, y, r: 5, k: 'candles' }); z.area = 700; return z;
}
export class Tug extends Duel {
  constructor(w) { super(w); this.tug = true; this.n = 0; this.at = .5; this.shown = .5; this.men = [[], []]; this.winch = [{ s: -1, t: 0, k: 0 }, { s: -1, t: 0, k: 0 }]; this.on = [0, 0]; this.card = {}; this.lives = new Map(); this.t = 5; this.back = 0; this.calm = 9; this.power = 1; this.expect = 2; this.waited = 0; this.done = false; this.won = null; w.minions = []; w.me.ride = false; w.seen.fill(1); }
  get side() { return this.sideOf(this.w.id); }
  get boat() { return wayAt(this.shown); }
  get down() { return this.phase === 'fight' && this.hp <= 0; }
  sideOf(id) { return this.men[0].includes(id) ? 0 : this.men[1].includes(id) ? 1 : -1; }
  get state() { const f = q => [q.s, R(q.t, 10), R(q.k, 10)]; return [this.phase, this.n, R(this.t, 10), this.winner, R(this.at, 1e4), this.men[0], this.men[1], ...this.winch.map(f), this.on]; }
  // Only the other side can be found and hit.
  rivals() { super.rivals(); const s = this.side; for (const [id, m] of this.w.mobs) if (m.duel && (s < 0 || this.sideOf(m.who) === s)) this.w.mobs.delete(id); }
  row(id) { return this.card[id] ||= { ko: 0, down: 0, h: 0 }; }
  follow(q) {
    if (!Array.isArray(q) || !PH.includes(q[0])) return; const ids = l => Array.isArray(l) ? l.slice(0, 4).map(String) : [], w = q => Array.isArray(q) ? { s: [0, 1].includes(q[0]) ? q[0] : -1, t: clamp(+q[1] || 0, 0, 60), k: clamp(+q[2] || 0, -TURN, TURN) } : { s: -1, t: 0, k: 0 };
    this.men = [ids(q[5]), ids(q[6])]; this.at = clamp(+q[4] || 0, 0, 1); this.turned([w(q[7]), w(q[8])]); this.on = Array.isArray(q[9]) ? q[9].slice(0, 2).map(v => clamp(Math.floor(+v) || 0, 0, 4)) : [0, 0]; this.go(q[0], +q[1] || 0, clamp(+q[2] || 0, 0, CLOCK), String(q[3] ?? ''));
  }
  turned(l) { l.forEach((q, i) => { const o = this.winch[i]; if (q.s >= 0 && q.t > HOLDS - 1.5 && !(o.s >= 0 && o.t > 0 && o.s === q.s)) this.tell(i, q.s); }); this.winch = l; }
  tell(i, s) { const w = this.w, mine = s === this.side; w.fx.push({ t: 'sfx', k: 'toll1' }, { t: 'ring', x: WINCH[i].x, y: WINCH[i].y, r: 2.4, el: 'storm' }); w.say(mine ? 'Your winch. It pulls by itself for a while' : 'They have a winch going', mine ? 'good' : 'bad'); }
  place() { const w = this.w, s = Math.max(0, this.side), i = Math.max(0, this.men[s].indexOf(w.id)), h = HOME[s], at = w.zone.nearestFree(h.x + (s ? -1 : 1) * (i % 2) * 1.6, h.y + (i - 1.5) * 1.5), m = w.me; Object.assign(m, { x: at.x, y: at.y, face: s ? Math.PI : 0, act: null, dash: null }); }
  whole() { const w = this.w, m = w.me; this.hp = 1; this.pool = .3; this.calm = 9; m.cds = {}; m.mana = w.st.maxMana; m.life = w.st.maxLife; }
  go(phase, n, t, winner = '') {
    const w = this.w, fresh = phase !== this.phase || n !== this.n; this.t = t; this.winner = winner; if (!fresh) return; this.phase = phase; this.n = n;
    if (phase === 'count') { this.hpN = n; this.at = this.shown = .5; this.card = {}; this.done = false; this.won = null; this.lives.clear(); this.ref = this.weigh?.now || Math.max(1, ...w.ch.bar.slice(0, 5).filter(Boolean).map(s => w.num(s).dps || 0)); this.whole(); this.place(); w.me.buffs = []; w.minions = []; w.shots = []; w.marks = []; w.fields = []; w.lamps = []; w.traps = []; w.hooks = []; w.refresh(); w.fx.push({ t: 'sfx', k: 'toll1' }); }
    if (phase === 'fight') { this.hpN = n; if (this.hp <= 0) this.whole(); w.say('Heave!', 'good'); w.fx.push({ t: 'sfx', k: 'peal' }); } if (phase === 'wait') this.hp = 0; if (phase === 'end') this.settle();
  }
  // ---------- every moment ----------
  step(dt) {
    const w = this.w, me = w.me, here = this.others(); this.t = Math.max(0, this.t - dt); this.pool = Math.min(.3, this.pool + dt * .3); this.shown += (this.at - this.shown) * Math.min(1, dt * 9); this.rivals(); this.scales(this.phase === 'fight' ? 1 : 4); me.mana = Math.min(w.st.maxMana, me.mana + w.st.maxMana * .05 * dt); me.life = w.st.maxLife; me.dead = false;
    if ((this.sendT -= dt) <= 0) { this.sendT = .1; for (const [id, q] of this.sends) w.send(['dh', id, Math.round(q.v * 1e4) / 1e4, R(q.x), R(q.y), this.n]); this.sends.clear(); }
    for (const p of here) { const v = this.life(p); if (v === null) continue; if (v <= 0 && this.lives.get(p.id) > 0) this.row(p.id).down++; this.lives.set(p.id, v); }
    if (this.phase === 'fight') {
      this.calm += dt; const s = this.side, h = HOME[Math.max(0, s)]; if (this.hp > 0) { if (this.calm > 4) this.hp = Math.min(1, this.hp + dt * .07); if (dist(me.x, me.y, h.x, h.y) < BASE) this.hp = Math.min(1, this.hp + dt * .3); const b = this.boat, d = dist(me.x, me.y, b.x, b.y); if (d < 1.05 && !me.dash) w.zone.move(me, ((me.x - b.x) / (d || 1)) * (1.05 - d), ((me.y - b.y) / (d || 1)) * (1.05 - d), .28); }
      else { me.act = me.dash = null; if (this.lay) { me.x = this.lay.x; me.y = this.lay.y; } if ((this.back -= dt) <= 0) { this.whole(); this.place(); this.lay = null; me.safe = 1.6; w.fx.push({ t: 'ring', x: me.x, y: me.y, r: 1.6, el: 'heal' }); } }
      for (const [id, x, y, up] of this.folk()) if (up && dist(x, y, this.boat.x, this.boat.y) < NEAR) this.row(id).h += dt;
    }
    if (w.owner) this.run(dt, here);
  }
  // Everybody on a side: who, where, and whether they are up.
  folk() { const w = this.w, l = [[w.id, w.me.x, w.me.y, this.hp > 0, this.side]]; for (const p of this.others()) l.push([p.id, p.x, p.y, (this.life(p) ?? 1) > 0, this.sideOf(p.id)]); return l.filter(q => q[4] >= 0); }
  pick(here) {
    const w = this.w, ids = [w.id, ...here.map(p => p.id)].sort(), a = [], b = []; ids.forEach((id, i) => { const s = this.sort ? this.sort(id) : i % 2; (s ? b : a).push(id); }); this.men = [a.slice(0, 4), b.slice(0, 4)];
  }
  again() { if (this.w.owner && this.phase === 'end') { this.pick(this.others()); this.at = this.shown = .5; this.winch = [{ s: -1, t: 0, k: 0 }, { s: -1, t: 0, k: 0 }]; this.go('count', this.n + 1, 4); return true; } return false; }
  run(dt, here) {
    const all = here.length + 1; if (this.phase === 'wait') { this.waited += dt; if (all >= 2 && (all >= this.expect && this.waited > 1 || this.waited > 7)) { this.pick(here); this.at = this.shown = .5; this.go('count', this.n + 1, 4); } return; }
    for (const id of here.map(p => p.id)) if (this.sideOf(id) < 0) { const s = this.sort ? this.sort(id) : this.men[1].length < this.men[0].length ? 1 : 0; if (this.men[s].length < 4) this.men[s] = [...this.men[s], id]; }
    if (this.phase === 'count') { if (this.t <= 0) this.go('fight', this.n, CLOCK); return; } if (this.phase !== 'fight') return;
    const folk = this.folk(), on = [0, 0], b = wayAt(this.at); for (const [, x, y, up, s] of folk) if (up && dist(x, y, b.x, b.y) < NEAR) on[s]++; this.on = on;
    this.winch.forEach((q, i) => { if (q.t > 0) { q.t -= dt; if (q.t <= 0) { q.t = 0; if (q.s >= 0) { q.s = -1; q.t = REST - HOLDS; } } return; } const c = [0, 0]; for (const [, x, y, up, s] of folk) if (up && dist(x, y, WINCH[i].x, WINCH[i].y) < 1.7) c[s]++; if (c[0] && c[1]) return; if (!c[0] && !c[1]) { q.k -= Math.sign(q.k) * Math.min(Math.abs(q.k), dt); return; } q.k += (c[0] ? 1 : -1) * dt; if (Math.abs(q.k) >= TURN) { q.s = q.k > 0 ? 0 : 1; q.t = HOLDS; q.k = 0; this.tell(i, q.s); } });
    let v = SPEED[Math.min(4, on[1])] - SPEED[Math.min(4, on[0])]; if (on[0] && on[1]) v *= .6; for (const q of this.winch) if (q.s >= 0 && q.t > 0) v += q.s ? PULL : -PULL; if (v * (this.at - .5) > 0) v *= 1 - Math.abs(this.at - .5) * 1.1; /* the last stretch is uphill */ this.at = clamp(this.at + v / LONG * dt, 0, 1);
    if (this.at <= 0) this.finish(0); else if (this.at >= 1) this.finish(1); else if (this.t <= 0 && Math.abs(this.at - .5) > .012) this.finish(this.at < .5 ? 0 : 1);
  }
  finish(s) { this.go('end', this.n, 0, String(s)); }
  // ---------- blows ----------
  strike(m, v, px, py, crit, el) { super.strike(m, v * this.power, px, py, crit, el); }
  struck(p, v, px, py, n) {
    if (this.sideOf(p.id) === this.side || n !== this.n || !this.fighting || this.w.me.safe > 0) return; const w = this.w, me = w.me; this.calm = 0; this.hp = Math.max(0, this.hp - clamp(v, 0, .35)); me.hurt = .2; if (px || py) w.zone.move(me, clamp(px, -1.6, 1.6), clamp(py, -1.6, 1.6), .28); if (!w.scratch) w.fx.push({ t: 'sfx', k: 'hurt' });
    if (this.hp > 0) return; const s = this.side, lead = (this.at - .5) * (s ? 2 : -2); this.back = clamp(5 + lead * 5, 3, 10) /* whoever is ahead waits longer */; this.lay = { x: me.x, y: me.y }; me.act = null; w.minions = []; for (const k of ['lamps', 'hooks', 'traps']) w[k] = w[k].filter(o => !o.own); w.fx.push({ t: 'ring', x: me.x, y: me.y, r: 2.2, el: 'cold', heavy: true }); w.say(`${p.name} knocked you down`, 'bad'); this.row(w.id).down++; this.row(p.id).ko++; w.send(['do', p.id]);
  }
  felled(p, by) { this.row(by).ko++; const w = this.w; if (by === w.id) { w.say(`You knocked down ${p.name}`, 'good'); w.fx.push({ t: 'sfx', k: 'crack' }); } this.onDown?.(p.id, by); }
  settle() {
    const w = this.w, s = this.side; if (this.done || s < 0) return; this.done = true; this.won = +this.winner === s; w.fx.push({ t: 'sfx', k: this.won ? 'unique' : 'quest' }, { t: 'shake', v: .3 }); if (w.scratch) return;
    const ch = w.ch, me = this.row(w.id), q = ch.tug ||= { n: 0, w: 0, r: 0, ko: 0, h: 0 }, n = w.zone.def.tug, v = w.zone.def.versus, first = this.won && n > q.r; q.n = Math.min(99999, q.n + 1); q.ko = Math.min(999999, q.ko + me.ko); q.h = Math.min(9999999, q.h + Math.round(me.h)); if (this.won) q.w = Math.min(99999, q.w + 1); if (first) q.r = n;
    const pay = this.pay = Math.round((ch.lvl * 22 + 80) * (this.won ? 2.4 : .8) * (v ? 1 : .8 + n * .04)); ch.salt += pay; this.first = first; w.xp(Math.round(ch.lvl * ch.lvl * (this.won ? 9 : 3) + 40), ch.lvl);
    this.found = []; if (first) { const big = !(n % 4); const l = []; for (let i = 0; i < 30 && l.length < (big ? 5 : 3); i++) l.push(...rollLoot({ lvl: Math.max(2, ch.lvl), rank: 2, rarity: 60 + n * 12, bonus: 60 + n * 8 }).filter(q => q.k === 'item')); for (const g of l.slice(0, big ? 5 : 3)) { this.found.push(g.item); if (!w.pickup(g, true)) w.drop([g], w.me.x, w.me.y); } } w.fx.push({ t: 'tug' }, { t: 'save' });
  }
}
