// The Other Side: tonight you are the boss, and they are coming in through the door, three at a time, with a plan.
// Whoever opened the place is the boss and runs it. Everybody else in it is a hero: a scratch crew when you are alone, your friends when you are not.
import { MONSTERS, ZONES } from './data.js'; import { rollLoot } from './items.js'; import { Rng, clamp, dist } from './rng.js';
export const SIZE = 34, REVIVE = .3, REST = 3.2, PARTIES = ['The Bright Sparks', 'Three for Dinner', 'The Second Opinion', 'A Plan and a Half', 'The Door Kickers', 'The Good Boots', 'Everybody Duck', 'The Long Weekend', 'Hot Soup', 'The Fine Print', 'The Loud Whispers', 'Fourth Time Lucky', 'The Spare Keys', 'A Bit of Rope', 'The Late Shift', 'The Last Resort'];
const PH = ['wait', 'count', 'fight', 'choose', 'end'], R = (v, n = 100) => Math.round(v * n) / n;
/** What each move is called when it is yours to use, what it does, and the picture it borrows. */
export const DOES = {
  slam: ['Slam', 'Everything close to you, hard', 'slam'], charge: ['Charge', 'Straight through whoever you aim at', 'reelin'], rain: ['Rain', 'It comes down on every one of them', 'rain'], nova: ['Ring', 'Bolts in every direction', 'ghostfire'], fan: ['Fan', 'A spread of bolts where you aim', 'broadside'],
  kegs: ['Kegs', 'Six, round where you aim', 'keg'], cross: ['Cross', 'Long lines out from where you stand', 'opengrave'], summon: ['Call', 'Your small friends come and help', 'drowned'], spiral: ['Spiral', 'Bolts that turn as they go', 'maelstrom'], walls: ['Walls', 'Rows of water, then the rows between', 'spout'],
  pull: ['Pull', 'Drags them in, then closes', 'haul'], hands: ['Hands', 'Two long hands sweep round you', 'swinger'], stars: ['Stars', 'Lines of them, running away from you', 'moths'], flood: ['Flood', 'Everywhere but a few dry places', 'tide'], arms: ['Arms', 'Four arms, then the other four', 'castoff'],
  sort: ['Sorting', 'Every other square, then the rest', 'cardhouse'], snuff: ['Snuff', 'Rings closing in on you, with a gap', 'hush'], leap: ['Leap', 'Up, and down on top of them', 'leap'], comb: ['Comb', 'Seven cells, the middle first', 'colony'], antlers: ['Antlers', 'A branching blow, a long way out', 'brace'],
};
// Bosses you can be, in the order you meet them. Only the moves above: the rest are secrets of the trade.
export const ROLES = Object.fromEntries(Object.values(ZONES).filter(z => z.boss && MONSTERS[z.boss]?.moves).map(z => [z.boss, z]).filter(([k]) => MONSTERS[k].moves.filter(q => DOES[q]).length >= 3).map(([k, z]) => [k, { set: z.set, sky: z.sky, moves: MONSTERS[k].moves.filter(q => DOES[q]).slice(0, 4) }]));
export const mayBe = ch => Object.keys(ROLES).filter(k => (ch.foes?.[k]?.w || ch.book?.[k] || 0) > 0);
export const GIFTS = {
  hide: { n: 'Thicker hide', t: 'Everything they do hurts 16% less', max: 4 }, hand: { n: 'Heavier hand', t: 'Everything you do hurts 18% more', max: 4 }, temper: { n: 'Short temper', t: 'Your moves come back 20% sooner', max: 3 }, stride: { n: 'Long stride', t: 'You walk 18% faster', max: 3 },
  arms: { n: 'Longer arms', t: 'Your swing reaches a good deal further', max: 2 }, supper: { n: 'A proper supper', t: 'Get half of what is gone back now, and more after every party', max: 3 }, grudge: { n: 'A long memory', t: 'Each one you put down gives you 6% back', max: 2 }, twice: { n: 'And another thing', t: 'Your swing lands a second time', max: 1 }, last: { n: 'The second half', t: 'Below half, your moves come back twice as fast', max: 1 },
};
export function sumOf(got) { const n = k => got.filter(q => q === k).length; return { hide: 1.19 ** n('hide'), hand: 1 + .18 * n('hand'), quick: 1 + .25 * n('temper'), pace: 1 + .18 * n('stride'), reach: .8 * n('arms'), feed: .3 + .1 * n('supper'), grudge: .06 * n('grudge'), twice: n('twice') > 0, last: n('last') ? 2 : 1 }; }
/** Three to choose from: a borrowed move among them as long as there is a finger free for it. */
export function offerOf(type, n, got, seed) {
  const r = new Rng(`villain ${type} ${n} ${seed}`), own = movesOf(type, got), l = r.shuffle(Object.keys(GIFTS).filter(k => got.filter(q => q === k).length < GIFTS[k].max)), out = l.slice(0, 3), new_ = r.shuffle(Object.keys(DOES).filter(k => !own.includes(k) && k !== 'summon')); if (own.length < 5 && new_.length && n % 2) out[2] = `learn:${new_[0]}`; return out;
}
export const movesOf = (type, got) => [...ROLES[type].moves, ...got.filter(k => k.startsWith('learn:')).map(k => k.slice(6)).filter(k => DOES[k])].slice(0, 5);
/** Which three, and what they call themselves. */
export function partyOf(type, n, seed, not = '') { const all = ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter', 'rigger', 'kiter'].filter(k => k !== not), r = new Rng(`party ${type} ${n} ${seed}`), names = new Rng(`names ${seed}`).shuffle([...PARTIES]); return { name: names[(n - 1) % names.length], who: r.shuffle(all).slice(0, 3) }; }
// How much harder each party is than the last: they hit harder, and they take more.
export const wits = n => Math.max(.12, .5 - n * .03); // how often one of the crew does not see it coming
export const tougher = n => 1 + .2 * (n - 1) + .035 * (n - 1) ** 2, sturdier = n => 1 + .08 * (n - 1);
export function villainDef(id) {
  const m = /^villain\.([a-z]+)\.(\d{1,2})$/.exec(id); if (!m || !Object.hasOwn(ROLES, m[1])) return null; const q = MONSTERS[m[1]], lvl = clamp(+m[2], 1, 60);
  return { name: q.name, villain: m[1], base: null, seed: 1, lvl, top: lvl, set: ROLES[m[1]].set, gen: 'arena', size: SIZE, packs: 0, mobs: [], boss: m[1], next: null, prev: 'quay', blurb: 'At home, and not expecting anybody', eff: null };
}
/** A round room with a way in at the bottom, something to hide behind, and whatever is lying about where they live. */
export function makeVillain(z, def, things, FLOOR, WALL, VOID) {
  Object.assign(z, { def, seed: 1, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); const M = SIZE / 2, r = new Rng(`room ${def.villain}`);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) { const dx = x + .5 - M, dy = y + .5 - M, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy); z.set(x, y, d < 11.8 + Math.sin(a * 5 + def.villain.length) * .7 || x > M && y > M && Math.abs(dx - dy) < 3 && d < 15.5 ? FLOOR : d < 13.4 ? WALL : VOID); }
  const turn = r.range(0, 1.2), n = 4 + r.int(0, 1); for (let i = 0; i < n; i++) { const a = turn + i / n * 6.283, x = Math.round(M + Math.cos(a) * 6.4), y = Math.round(M + Math.sin(a) * 6.4); if (x > M + 2 && y > M + 2 && Math.abs(x - y) < 3) continue; z.set(x, y, WALL); if (i % 2) z.set(x - 1, y, WALL); else z.set(x, y - 1, WALL); }
  z.spawn = { x: M + 9.2, y: M + 9.2 }; z.bossAt = { x: M - 3, y: M - 3 }; for (let i = 0; i < 90 && z.props.length < 16; i++) { const a = r.range(0, 6.283), d = r.range(8.6, 11), x = (M + Math.cos(a) * d | 0) + .5, y = (M + Math.sin(a) * d | 0) + .5, [k] = r.pick(things); if (!z.free(x, y, .4) || Math.abs(x - y) < 4 && x > M || z.props.some(p => dist(p.x, p.y, x, y) < 2)) continue; z.props.push({ k, x, y, v: r.int(0, 3), solid: 0 }); }
  for (let i = 0; i < 6; i++) { const a = .5 + i / 6 * 6.283; z.lights.push({ x: M + Math.cos(a) * 9.4, y: M + Math.sin(a) * 9.4, r: 5, k: 'candles' }); } z.mobs.push({ id: 0, type: def.villain, x: z.bossAt.x, y: z.bossAt.y, lvl: def.lvl, rar: 3, mods: [] }); z.area = 420; return z;
}
export const villainId = (type, lvl) => `villain.${type}.${clamp(lvl, 1, 60)}`;
export function safeVillain(v) { if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined; const int = (q, hi) => clamp(Math.floor(+q) || 0, 0, hi), o = { n: int(v.n, 99999), out: int(v.out, 999999), won: int(v.won, 99999), best: {} }; for (const k of Object.keys(ROLES)) if (v.best && int(v.best[k], 999)) o.best[k] = int(v.best[k], 999); return o.n || o.won ? o : undefined; }
export const mostOf = ch => Math.max(0, ...Object.values(ch.villain?.best || {}));
// What a boss of each kind must be scaled by for the first party to be a fair fight, played out by machines (tools/villain.mjs).
export const FAIR = { pinch: [9, 0.842], crucible: [4.55, 3.98], returning: [2.17, 2.15], quartermaster: [3.75, 1.24], beekeeper: [3.34, 4.07], august: [2.93, 2.76], surveyor: [2.49, 1.75], undersheet: [3.04, 3.59], thepull: [1.63, 2.58], morrow: [6.9, 4.85], fathom: [4.27, 2.51], halloran: [2.9, 3.99], postmistress: [3.44, 3.65], longwinter: [3.16, 2.19], ninefourty: [2.85, 3.91], margin: [2.77, 2.73], gotaway: [2.06, 2.19], longdark: [2.45, 2.08], bishop: [4.93, 2.58], anglermother: [4.15, 1.82], tidewinder: [3.76, 3.38], farkeeper: [3.28, 2.62], punch: [3.49, 2.22], asker: [3.26, 1.71], drawing: [2.56, 3.01], seawall: [2.61, 1.07], gaoler: [4.48, 2.72], saint: [3.38, 4.23], moon: [3.13, 2.49], bellow: [3.2, 3.64], nightman: [3.19, 3.87], halfknown: [2.71, 1.97], lostclerk: [2.74, 1.69], lastout: [2.68, 3.04] };
// Weighed at level 20. Heroes and bosses do not grow at the same pace, so the ends of the road are evened out: level, hide, hand.
const PACE = [[6, 2.8, 2.6], [10, 1.75, 1.05], [14, 1.25, .95], [20, 1, 1], [35, .85, 1], [60, .67, 1]];
const pace = lvl => { const i = Math.max(1, PACE.findIndex(q => q[0] >= lvl)), a = PACE[i - 1], b = PACE[i], k = clamp((lvl - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2].map(j => a[j] + (b[j] - a[j]) * k); };
const fair = (t, lvl = 20) => { const f = FAIR[t] || [600 / MONSTERS[t].hp, 1.5], q = pace(lvl); return [f[0] * q[0], f[1] * q[1]]; };
const AT = { a: [4, 5], b: [6, 7], w: [4, 5], z: [2, 3], p: [6, 7] }, WORTH = { slam: 1.8, stars: 3, rain: 2.5, pull: 4, spiral: 3, flood: 4, sort: 4, snuff: 3.2, antlers: 3.2, comb: 4, kegs: 2, cross: 2.5, arms: 2, leap: 2, nova: 1.3, fan: 1.8, charge: .75, hands: 3, walls: 3 };
export class Villain {
  constructor(w) { this.w = w; this.type = w.zone.def.villain; this.phase = 'wait'; this.n = 0; this.t = 0; this.driver = ''; this.thick = fair(this.type, this.w.zone.def.lvl)[0]; this.out = 0; this.got = []; this.offer = null; this.want = null; this.waited = 0; this.expect = 1; this.done = false; this.seed = Math.random() * 1e6 | 0; this.empty = 0; this.allDown = 0; this.lastDown = new Set(); this.sum = sumOf([]); w.minions = []; w.me.ride = false; w.seen.fill(1); }
  get mine() { return this.driver === this.w.id; }
  get boss() { return this.w.mobs.get(0); }
  get driving() { return this.mine && this.w.owner && this.phase !== 'end'; }
  get state() { return [this.phase, this.n, R(this.t, 10), this.driver, R(this.thick, 1000), this.out]; }
  get moves() { return movesOf(this.type, this.got); }
  get hand() { return fair(this.type, this.w.zone.def.lvl)[1] * this.sum.hand / sturdier(Math.max(1, this.n)); }
  get door() { const z = this.w.zone; return z.spawn; }
  follow(q) { if (!Array.isArray(q) || !PH.includes(q[0])) return; this.driver = String(q[3] ?? ''); this.thick = clamp(+q[4] || 1, .05, 400); this.out = clamp(+q[5] || 0, 0, 9999); this.go(q[0], clamp(+q[1] || 0, 0, 999), clamp(+q[2] || 0, 0, 60)); }
  go(phase, n, t) {
    const w = this.w, fresh = phase !== this.phase || n !== this.n; this.t = t; if (!fresh) return; this.phase = phase; this.n = n; const mine = this.mine || !this.driver && w.owner;
    if (phase === 'count') { if (!mine) this.ready(); w.marks = []; w.shots = []; w.fields = []; w.fx.push({ t: 'sfx', k: 'toll1' }); }
    if (phase === 'fight') { const b = this.boss; if (b) { b.awake = true; b.st = 1; } w.fx.push({ t: 'sfx', k: 'peal' }); if (!w.scratch) w.say(mine ? 'Here they come' : 'There it is. All together', mine ? 'bad' : 'good'); }
    if (phase === 'end') this.settle(); if (!w.scratch) w.fx.push({ t: 'villain', k: phase });
  }
  /** A hero again, whole, at the door. */
  ready() { const w = this.w, m = w.me, ids = [w.id, ...w.inZone().map(p => p.id)].filter(id => id !== this.driver).sort(), i = ids.indexOf(w.id), at = w.zone.nearestFree(this.door.x + (i - 1) * 1.3, this.door.y + (i % 2) * .9); Object.assign(m, { x: at.x, y: at.y, dead: false, act: null, dash: null, life: w.st.maxLife, mana: w.st.maxMana, flask: [3, 3], safe: 1, heal: 0 }); m.buffs = []; w.minions = []; w.fx.push({ t: 'alive' }); }
  heroes() { return this.w.inZone().filter(p => p.fresh); }
  // ---------- every moment ----------
  step(dt) {
    const w = this.w, me = w.me, b = this.boss; if (!b) return; if (this.phase === 'count') this.t = Math.max(0, this.t - dt);
    if (w.owner) { if (!this.driver) { this.driver = w.id; b.awake = true; b.st = 1; b.cds = {}; } if (this.driver !== w.id) { if (this.phase !== 'end') { this.gone = true; this.go('end', this.n, 0); } return; } this.run(dt, b); }
    if (this.mine && !b.dead) { Object.assign(me, { x: b.x, y: b.y, act: null, dash: null, dead: false, safe: 1, life: Math.max(1, b.hp * w.st.maxLife), mana: w.st.maxMana }); w.minions = []; me.buffs = []; if (w.shield) w.shield = 0; }
  }
  run(dt, b) {
    const w = this.w, l = this.heroes(), up = l.filter(p => !p.dead); this.thick = fair(this.type, this.w.zone.def.lvl)[0] * this.sum.hide / tougher(Math.max(1, this.n)); if (this.phase === 'end') return;
    if (this.phase === 'wait') { this.waited += dt; if (l.length && this.waited > .8 && (l.length >= this.expect || this.waited > 7)) this.go('count', this.n + 1, REST); return; }
    if (this.phase === 'count') { if (this.t <= 0) this.go('fight', this.n, 0); return; } if (this.phase !== 'fight') return;
    for (const p of l) if (p.dead && !this.lastDown.has(p.id)) { this.lastDown.add(p.id); this.out++; if (this.sum.grudge) b.hp = Math.min(1, b.hp + this.sum.grudge); } else if (!p.dead) this.lastDown.delete(p.id);
    this.empty = l.length ? 0 : this.empty + dt; if (this.empty > 3) { this.waited = 0; this.empty = 0; this.go('wait', this.n - 1, 0); return; } this.allDown = l.length && !up.length ? this.allDown + dt : 0;
    if (this.allDown > .9) { this.allDown = 0; this.lastDown.clear(); b.hp = Math.min(1, b.hp + (1 - b.hp) * this.sum.feed); for (const m of w.mobs.values()) if (m.add) m.dead = m.gone = true; this.offer = offerOf(this.type, this.n, this.got, this.seed); this.go('choose', this.n, 0); if (!this.offer.length) { this.offer = null; this.waited = 0; this.go('wait', this.n, 0); } /* nothing left to give you */ }
  }
  /** What you take from it. After that, the next lot. */
  take(k) { if (this.phase !== 'choose' || !this.offer?.includes(k)) return false; const b = this.boss; this.got.push(k); this.sum = sumOf(this.got); if (k === 'supper') b.hp = Math.min(1, b.hp + (1 - b.hp) * .5); this.offer = null; this.waited = 0; this.go('wait', this.n, 0); return true; }
  // ---------- at the controls ----------
  use(slot, ax, ay) { if (!this.driving || this.phase !== 'fight' || slot > this.moves.length) return false; const b = this.boss, k = this.moves[slot - 1]; if (slot && b.cds[k] > .25) return false; this.want = { slot, x: ax, y: ay, at: this.w.time }; return true; }
  /** Where a finger that is not aiming would have wanted it: the nearest of them. */
  aim() { let q = null, bd = 13; const b = this.boss; for (const p of this.heroes()) if (!p.dead) { const d = dist(p.x, p.y, b.x, b.y); if (d < bd) { bd = d; q = p; } } return q; }
  drive(brain, m, dt) {
    const w = this.w, me = w.me, S = this.sum, z = w.zone, half = m.hp < .5; if (this.phase === 'fight') for (const k in m.cds) m.cds[k] -= dt * S.quick * (half ? S.last : 1);
    if (m.dash) { const s = m.dash, q = Math.min(dt, s.t); s.t -= dt; if (s.over) { m.x += s.vx * q; m.y += s.vy * q; } else z.move(m, s.vx * dt, s.vy * dt, Math.min(.42, m.r)); if (s.t <= 0) { m.dash = null; m.st = 3; m.t = .2; } return; }
    if (m.st === 2) { m.t -= dt; if (m.t <= 0) { const act = m.act; m.act = null; m.st = 3; m.t = .16; act?.(); } return; } if (m.st === 3 && (m.t -= dt) <= 0) m.st = 1;
    const q = this.want; if (q && m.st === 1) { this.want = null; if (w.time - q.at < .45 && this.launch(brain, m, q)) return; }
    const l = Math.hypot(me.mx, me.my); if (l > .12) { const s = m.def.spd * 1.5 * S.pace * (m.chill > 0 ? .7 : 1) * Math.min(1, l) * dt * (m.st === 3 ? .5 : 1); z.move(m, me.mx / l * s, me.my / l * s, Math.min(.42, m.r)); m.left = me.mx - me.my < 0; m.walk = (m.walk || 0) + s; }
  }
  /** In your hands they come quicker, and each is worth its wait. */
  sharpen(v) { const [ms, dmg] = AT[v[0]] || []; if (!dmg) return; if (v[0] === 'p') v[ms] = R(v[ms] * 1.3); else v[ms] = Math.max(420, Math.round(v[ms] * .72)); v[dmg] = Math.round(v[dmg] * (WORTH[this.cur] || 1)); }
  launch(brain, m, { slot, x, y }) {
    const w = this.w, near = this.aim(), p = dist(x, y, m.x, m.y) < .3 ? near || { x: m.x + 3, y: m.y } : { x, y }, ang = Math.atan2(p.y - m.y, p.x - m.x), el = m.def.el || 'phys'; w.src = m.type;
    try {
      if (!slot) { const go = k => w.attack(['m', m.id, 340, R(m.def.range + .7 + this.sum.reach), Math.round(m.dmg * k), m.lvl, el]); m.left = Math.cos(ang) - Math.sin(ang) < 0; m.st = 2; m.t = .34; go(1); if (this.sum.twice) w.after(.3, () => { if (!m.dead && w.owner) go(.7); }); return true; }
      const k = this.moves[slot - 1]; if (!k || m.cds[k] > 0) return false; this.cur = k; brain.use(m, k, p, ang, 1.6, m.hp < .5); (this.full ||= {})[k] = m.cds[k]; m.t = k === 'charge' ? m.t / 1.6 : Math.min(m.t, m.act ? .4 : .55); /* you need not stand and watch */ return true;
    } finally { w.src = null; }
  }
  // ---------- how it ends ----------
  fell(m) { const w = this.w; if (m.id !== 0) return; w.fx.push({ t: 'shake', v: .5 }, { t: 'sfx', k: 'crack' }); if (w.owner) this.go('end', this.n, 0); }
  /** A hero is down. Nothing is lost by it, and nothing is kept. */
  down() { const w = this.w, m = w.me; m.life = 0; m.dead = true; m.act = m.dash = null; m.buffs = []; w.minions = []; if (w.scratch) return; w.fx.push({ t: 'sfx', k: 'hurt' }, { t: 'ring', x: m.x, y: m.y, r: 2, el: 'cold', heavy: true }); w.say('Down. The others may still manage it', 'bad'); }
  settle() {
    const w = this.w, ch = w.ch; if (this.done || w.scratch) return; this.done = true; const q = ch.villain ||= { n: 0, out: 0, won: 0, best: {} }, seen = Math.max(0, this.n - 1); this.found = [];
    if (this.mine) { q.n = Math.min(99999, q.n + 1); q.out = Math.min(999999, q.out + this.out); const was = q.best[this.type] || 0; this.first = seen > was; if (this.first) q.best[this.type] = Math.min(999, seen); this.pay = Math.round((ch.lvl * 16 + 60) * (.6 + seen * .9)); w.xp(Math.round(ch.lvl * ch.lvl * (1.5 + seen * 2.5) + 30), ch.lvl);
      for (let i = was; i < Math.min(seen, was + 4); i++) { const g = rollLoot({ lvl: Math.max(2, ch.lvl), rank: 2, rarity: 80 + i * 30, bonus: 80 + i * 15 }).find(q => q.k === 'item'); if (g) { this.found.push(g.item); if (!w.pickup(g, true)) w.drop([g], w.me.x, w.me.y); } } }
    else { if (w.me.dead) { w.me.dead = false; w.me.life = Math.max(1, Math.round(w.st.maxLife / 2)); w.me.act = null; } const won = !!this.boss?.dead; if (won) q.won = Math.min(99999, q.won + 1); this.pay = Math.round((ch.lvl * 16 + 60) * (won ? 2.2 : .7)); w.xp(Math.round(ch.lvl * ch.lvl * (won ? 7 : 2) + 30), ch.lvl); }
    ch.salt += this.pay; w.fx.push({ t: 'villain', k: 'over' }, { t: 'save' });
  }
}
