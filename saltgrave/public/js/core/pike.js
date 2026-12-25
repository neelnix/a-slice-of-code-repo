// The Toll Road. A winding road out of the sea, a gate at the end of it, and nobody on the gate. Ten nights' worth of walkers in one
// night: they keep to the road and want nothing from you unless you stand in it. You put machines up beside it, out of what they drop.
// Where the road goes is in the zone's name. Whoever runs the monsters keeps the purse, the machines and the gate; the rest ask, and are told.
import { MONSTERS, UNIQUES, ZONES, ZONE_ORDER, mobLife, mobXp } from './data.js';
import { Rng, dist } from './rng.js';
import { makeItem, rollLoot } from './items.js';
import { today } from './jobs.js';
import { waveBoss } from './watch.js';
export const PIKE_AFTER = 6, NIGHTS = 10, GATE = 20, PURSE = 80, SIZE = 38, MADDER = 2.6;
const R = v => Math.round(v * 100) / 100, int = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0)), C = Math.cos, S = Math.sin;
// Damage is in lives of an ordinary walker, so a machine is worth the same at level 20 and at 80.
export const MACHINES = {
  spike: { name: 'Harpoon', cost: 30, text: 'One at a time, a long way off', best: 'Goes through two more behind', range: 5.8, cd: .95, hit: [.36, .55, .78], el: 'phys', col: '#c6d0d3' },
  bell: { name: 'Fog bell', cost: 35, text: 'Slows everybody who hears it', best: 'They stop dead for a moment', range: 3.7, cd: 2.5, hit: [.06, .1, .16], slow: [1.5, 2.1, 2.6], el: 'cold', col: '#8fd8f2' },
  pan: { name: 'Chip pan', cost: 40, text: 'Hot fat over a bunch of them, not over fliers', best: 'Leaves the road burning', range: 3.4, cd: 1.15, r: 1.5, hit: [.19, .33, .54], low: true, el: 'fire', col: '#ff8a4c' },
  cote: { name: 'Gull loft', cost: 25, text: 'Pecks a little, brings back pennies', best: 'Three pennies for everybody who falls near it', range: 4.6, cd: .7, hit: [.08, .14, .22], coin: [1, 2, 3], el: 'phys', col: '#f4f1e6' },
  keg: { name: 'Keg thrower', cost: 55, text: 'Slow, far, and loud. Fliers do not mind it', best: 'Knocks them back down the road', range: 8.4, near: 2.4, cd: 3.1, r: 1.9, hit: [.7, 1.2, 2], low: true, el: 'fire', col: '#c0703a' },
  jar: { name: 'Storm jar', cost: 60, text: 'Jumps from one to the next', best: 'Jumps six times', range: 4.7, cd: 1.5, jump: [3, 4, 6], hit: [.27, .43, .62], el: 'storm', col: '#d6a8ff' },
};
export const KINDS = Object.keys(MACHINES);
export const priceOf = (k, lv) => Math.round(MACHINES[k].cost * [1, 1.2, 2][lv] / 5) * 5, backFor = m => Math.round(Array.from({ length: m.lv }, (_, i) => priceOf(m.k, i)).reduce((a, b) => a + b, 0) * .7);
// Three roads, and each of them the other way about.
export const ROADS = [
  [[1, 6], [31, 6], [31, 14], [7, 14], [7, 22], [31, 22], [31, 31], [18, 31]],
  [[6, 1], [6, 31], [31, 31], [31, 7], [14, 7], [14, 23], [23, 23], [23, 15]],
  [[19, 1], [19, 9], [6, 9], [6, 30], [14, 30], [14, 17], [23, 17], [23, 31], [31, 31], [31, 11]],
];
export const pikeUniques = () => UNIQUES.filter(u => u.pike);
export const pikeOpen = ch => ch.quests.length >= PIKE_AFTER;
export function safePike(v) { if (!v || typeof v !== 'object') return undefined; const o = { n: int(v.n, 9999), best: int(v.best, GATE), w: int(v.w, 99), won: int(v.won, 9999) }; return Object.values(o).some(Boolean) ? o : undefined; }
export const roadToday = (day = today()) => { let h = 7; for (const c of day) h = h * 31 + c.charCodeAt(0) >>> 0; return h % (ROADS.length * 2); };
export const pikeId = (ch, day) => `pike.${String(Math.max(12, Math.min(99, ch.lvl))).padStart(2, '0')}.${roadToday(day)}`;
export function pikeDef(id) {
  const m = /^pike\.(\d\d)\.([0-5])$/.exec(id), lvl = m && +m[1]; if (!m || lvl < 5) return null;
  return { name: 'The Toll Road', pike: true, road: +m[2], lvl, top: lvl + 1, set: 'fallow', gen: 'arena', size: SIZE, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'Nobody is on the gate tonight.', eff: { hp: 3, dmg: .9, spd: 1, packs: 1, rares: 1, bonus: 20 } };
}
// The road as a line you can ask for a point on.
export function roadOf(n, line) {
  const flip = n >= ROADS.length, pts = line || ROADS[n % ROADS.length].map(([x, y]) => flip ? [y + .5, x + .5] : [x + .5, y + .5]), len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + dist(...pts[i - 1], ...pts[i])); const all = len.at(-1);
  const at = s => { s = Math.max(0, Math.min(all, s)); let i = 1; while (i < pts.length - 1 && len[i] < s) i++; const [a, b] = pts[i - 1], [x, y] = pts[i], l = len[i] - len[i - 1], k = (s - len[i - 1]) / l; return { x: a + (x - a) * k, y: b + (y - b) * k, dx: (x - a) / l, dy: (y - b) / l }; };
  const far = (x, y) => { let bs = 0, bd = 1e9; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [p, q] = pts[i], l = len[i] - len[i - 1], k = Math.max(0, Math.min(1, ((x - a) * (p - a) + (y - b) * (q - b)) / l / l)), d = Math.hypot(a + (p - a) * k - x, b + (q - b) * k - y); if (d < bd - .01) { bd = d; bs = len[i - 1] + l * k; } } return { s: bs, d: bd }; };
  return { pts, all, at, far };
}
export function makePike(z, def, seed, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); const rng = new Rng(`pike:${def.road}`), road = z.road = roadOf(def.road), n = SIZE;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const e = Math.min(x, y, n - 1 - x, n - 1 - y); if (e < 1) continue; const d = road.far(x + .5, y + .5).d; z.set(x, y, e < 2 && d > 1.6 ? WALL : FLOOR); }
  // Ponds and heaps of stone in the fields between, clear of the road and of where the machines go.
  for (let i = 0; i < 160 && z.props.length < 9; i++) { const x = rng.range(4, n - 5) | 0, y = rng.range(4, n - 5) | 0; if (road.far(x + 1, y + 1).d < 3.6 || z.props.some(p => dist(p.x, p.y, x, y) < 5)) continue; const k = rng.chance(.6) ? POOL : WALL; for (const [a, b] of [[0, 0], [1, 0], [0, 1], ...(rng.chance(.5) ? [[1, 1]] : [])]) z.set(x + a, y + b, k); z.props.push({ x, y }); } z.props = [];
  const g = road.at(road.all); z.gate = { x: g.x, y: g.y, dx: g.dx, dy: g.dy }; const side = (s, d) => { const p = road.at(s); return { x: p.x - p.dy * d, y: p.y + p.dx * d }; }; z.bellpost = side(road.all - 1.4, 2.5); if (!z.free(z.bellpost.x, z.bellpost.y, .5)) z.bellpost = side(road.all - 1.4, -2.5);
  // Footings: where most of the road goes by, and no two on top of each other.
  const cand = []; for (let y = 3; y < n - 3; y += .5) for (let x = 3; x < n - 3; x += .5) { const f = road.far(x, y); if (f.d < 1.95 || f.d > 2.45 || !z.free(x, y, .7) || dist(x, y, z.bellpost.x, z.bellpost.y) < 2.6 || f.s < 5) continue; let v = 0; for (let s = 0; s < road.all; s += .5) { const p = road.at(s); if (dist(p.x, p.y, x, y) < 4.2) v++; } cand.push({ x, y, v: v + rng.range(0, 5) }); }
  cand.sort((a, b) => b.v - a.v); z.foot = []; for (const q of cand) if (z.foot.length < 16 && z.foot.every(o => dist(o.x, o.y, q.x, q.y) > 4.1)) z.foot.push({ x: R(q.x), y: R(q.y) });
  z.spawn = z.nearestFree(z.bellpost.x - (g.dx || .6), z.bellpost.y - (g.dy || .6)); z.bossAt = { x: g.x, y: g.y }; z.lights.push({ x: z.gate.x, y: z.gate.y, r: 6, k: 'lamp0' }, { ...road.at(1), r: 4, k: 'lamp1' }, ...z.foot.filter((_, i) => i % 3 === 0).map(f => ({ ...f, r: 3.4, k: 'lamp2' }))); z.area = 900; return z;
}
const HOME = {}; for (const z of ZONE_ORDER) for (const t of ZONES[z].mobs || []) HOME[t] = Math.min(HOME[t] ?? 99, ZONES[z].lvl);
export const walkers = lvl => Object.keys(HOME).filter(t => { const m = MONSTERS[t]; return HOME[t] <= Math.max(6, lvl + 2) && !m.treasure && !m.still && !m.part && !m.secret && m.spd > .8; });
// What a night brings. The same for everybody, so it can be told beforehand.
export function nightOf(lvl, n, road, friends = 0) {
  const all = walkers(lvl), rng = new Rng(`night:${road}:${lvl}:${n}`), of = f => { const l = all.filter(f); return rng.pick(l.length ? l : all); }, m = t => MONSTERS[t], more = 1 + friends * .55, out = [], add = (type, k, rar = 0) => out.push({ type, n: Math.max(1, Math.round(k * more)), rar });
  const quick = t => m(t).spd >= 3, slow = t => m(t).hp >= 1.5, small = t => m(t).hp < 1;
  if (n % 5 === 0) { add(of(() => true), 6 + n * .7); out.push({ type: waveBoss(lvl, n) || waveBoss(99, n), n: 1, rar: 3 }); } else if (n % 5 === 1) add(of(() => true), 8 + n * 1.3); else if (n % 5 === 2) { add(of(quick), 9 + n * 1.2); } else if (n % 5 === 3) { add(of(slow), 5 + n * .7); add(of(() => true), 3 + n * .6); } else { add(of(small), 12 + n * 1.6); add(of(() => true), 1 + n / 5, 2); }
  return out;
}
const PH = ['rest', 'fight', 'won', 'over'];
export const paceOf = def => Math.max(1.75, Math.min(3.2, def.spd * .8));
export class Pike {
  constructor(w) { this.w = w; const z = w.zone; this.road = z.road; this.foot = z.foot; this.gate = z.gate; this.at = z.bellpost; this.phase = 'rest'; this.n = 0; this.t = 45; this.hp = GATE; this.coin = PURSE + 20 * this.friends; this.put = z.foot.map(() => null); this.queue = []; this.shots = []; this.open = -1; this.seen = 0; this.got = 0; this.askT = -9; if (!w.ch.tips.pike) w.after(3, () => { if (w.pike !== this) return; w.ch.tips.pike = 1; w.say('Stand by a stone ring beside the road and put something up. They keep to the road', 'chat'); }); }
  get friends() { return this.w.inZone().filter(p => p.fresh).length; }
  get lvl() { return this.w.zone.def.lvl; }
  get live() { return [...this.w.mobs.values()].filter(m => m.add && !m.dead); }
  get left() { return this.w.owner ? this.queue.length + this.live.length : this.seen; }
  get next() { return nightOf(this.lvl, this.n + 1, this.w.zone.def.road, this.friends); }
  // ---------- what you can press ----------
  near() {
    const { me } = this.w; if (this.phase === 'over' || me.dead) return null;
    if (dist(me.x, me.y, this.at.x, this.at.y) < 1.7) return this.phase === 'fight' ? null : { k: 'pike', do: 'go', label: this.phase === 'won' ? `Stay for wave ${this.n + 1}` : `Ring for them now${this.early ? `. ${this.early} pennies` : ''}` };
    const i = this.foot.findIndex(f => dist(me.x, me.y, f.x, f.y) < 1.75); if (i !== this.open) this.open = -1; if (i < 0) return null; const m = this.put[i], q = this.quick(i);
    if (this.open === i) return q ? { k: 'pike', do: 'quick', i, label: q[0] === 'b' ? `${MACHINES[q[2]].name}, ${priceOf(q[2], 0)}` : `Better, ${priceOf(m.k, m.lv)}` } : { k: 'pike', do: 'shut', i, label: 'Not enough pennies', short: true };
    return { k: 'pike', do: 'open', i, label: m ? `${MACHINES[m.k].name}${m.lv > 1 ? ` ${m.lv}` : ''}` : 'Put something up' };
  }
  get early() { return this.phase === 'rest' && this.n ? Math.min(20, Math.ceil(this.t)) : 0; }
  // What a second press does: the one you built last, or the next step up.
  quick(i) { const m = this.put[i]; if (m) return m.lv < 3 && priceOf(m.k, m.lv) <= this.coin ? ['u', i] : null; const l = [this.last, 'spike', 'cote'].filter(Boolean).find(k => priceOf(k, 0) <= this.coin); return l ? ['b', i, l] : null; }
  use(n) { if (n.do === 'open') { this.open = n.i; if (this.w.guest) this.use({ do: 'quick', i: n.i }); this.w.fx.push({ t: 'sfx', k: 'click' }); } else if (n.do === 'shut') this.open = -1; else if (n.do === 'quick') { const q = this.quick(n.i); if (q) this.ask(...q); } else if (n.do === 'go') this.ask('g'); }
  ask(...m) { const w = this.w; m = ['pk', ...m]; if (m[1] === 'b') this.last = m[3]; if (!w.owner) { w.send(m); this.askT = w.time; return; } this.act(m); }
  can(m) { const [, d, i, k] = m, q = this.put[i]; if (this.phase === 'over') return false; if (d === 'g') return this.phase !== 'fight'; if (!Number.isInteger(i) || !this.foot[i]) return false; return d === 'b' ? !q && Object.hasOwn(MACHINES, k) && priceOf(k, 0) <= this.coin : d === 'u' ? !!q && q.lv < 3 && priceOf(q.k, q.lv) <= this.coin : d === 's' && !!q; }
  act(m) {
    if (!this.w.owner || !this.can(m)) return; const [, d, i, k] = m, q = this.put[i]; if (d === 'g') { this.coin += this.early; return this.begin(this.n + 1); }
    if (d === 'b') { this.coin -= priceOf(k, 0); this.set(i, { k, lv: 1 }); } else if (d === 'u') { this.coin -= priceOf(q.k, q.lv); this.set(i, { k: q.k, lv: q.lv + 1 }); } else { this.coin += backFor(q); this.set(i, null); }
  }
  set(i, m) { const was = this.put[i], f = this.foot[i], w = this.w; if (was?.k === m?.k && was?.lv === m?.lv) return; this.put[i] = m && { ...m, cd: .4, turn: was?.turn || 0, up: w.time }; w.fx.push({ t: 'ring', x: f.x, y: f.y, r: 1.2, el: m ? MACHINES[m.k].el : 'phys' }, { t: 'sfx', k: m ? 'clank' : 'pick', x: f.x, y: f.y }); }
  heard(m) { if (m[1] === 'x') { const o = this.w.mobs.get(m[2]); if (o && !this.w.owner) this.through(o); } else if (this.w.owner) this.act(m); }
  // ---------- a night ----------
  begin(n) {
    const w = this.w; if (this.phase === 'over') return; if (this.phase === 'won') w.zone.exit = null; this.phase = 'fight'; this.n = n; this.t = 0; this.clock = 0; const list = nightOf(this.lvl, n, w.zone.def.road, this.friends), boss = list.find(q => q.rar === 3); w.say(boss ? `Wave ${n}: ${MONSTERS[boss.type].name}` : `Wave ${n}`, 'bad'); w.fx.push({ t: 'sfx', k: 'curse' }); if (!w.owner) return; this.queue = [];
    let at = .3; for (const q of [...list].sort((a, b) => (a.rar === 3) - (b.rar === 3))) { const gap = q.rar === 3 ? 0 : Math.max(.42, Math.min(1.3, 1.5 / paceOf(MONSTERS[q.type]))) * (n > 5 ? .85 : 1); for (let i = 0; i < q.n; i++) this.queue.push({ type: q.type, rar: q.rar || (n > 2 && i % 7 === 6 ? 1 : 0), at: at + i * gap }); at += q.n * gap * .6; } this.queue.sort((a, b) => a.at - b.at);
  }
  end() {
    const w = this.w, n = this.n, ch = w.ch; this.coin += 18 + n * 3; this.queue = []; this.t = 22; this.phase = n >= NIGHTS ? 'won' : 'rest'; const p = ch.pike ||= { n: 0, best: 0, w: 0, won: 0 }; p.w = Math.min(99, Math.max(p.w, n)); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' }); w.say(n === NIGHTS ? 'That was the last of them. The gate can be shut' : `Wave ${n} is over`, 'good');
    if (!w.me.dead) { w.xp(mobXp(this.lvl) * (5 + n * 1.4), this.lvl); for (const rank of [1, ...(n % 2 ? [] : [2]), ...(n % 5 ? [] : [3])]) w.drop(rollLoot({ lvl: this.lvl + 1, rank, rarity: w.st.rarity, bonus: 20 + n * 6 }), this.at.x, this.at.y); }
    if (n === NIGHTS) { p.won = Math.min(9999, p.won + 1); p.best = Math.max(p.best, this.hp); if (!w.me.dead) { const out = [...rollLoot({ lvl: this.lvl + 1, rank: 2, rarity: w.st.rarity + this.hp * 6, bonus: 60 }), { k: 'salt', n: 40 * this.hp + this.lvl * 12 }]; if (Math.random() < .25 + this.hp * .02) out.push(this.prize()); w.drop(out, this.at.x, this.at.y); } }
    if (this.phase === 'won') { w.bossDead = true; w.zone.exit = { x: this.gate.x - this.gate.dx * 1.2, y: this.gate.y - this.gate.dy * 1.2 }; }
  }
  prize() { const w = this.w, all = pikeUniques(), left = all.filter(u => !w.ch.found.includes(u.id)), l = left.length ? left : all; return { k: 'item', item: makeItem({ lvl: this.lvl + 1, rar: 3, unique: l[Math.random() * l.length | 0].id }) }; }
  // One of them got to the gate.
  through(m) { if (m.dead) return; const w = this.w; m.dead = m.gone = true; m.hp = 0; w.fx.push({ t: 'pop', x: m.x, y: m.y, el: 'fire', r: 1 }, { t: 'sfx', k: 'ping' }); if (!w.owner) return; w.send(['pk', 'x', m.id]); this.hp = Math.max(0, this.hp - (m.rar === 3 ? 8 : m.rar === 2 ? 3 : 1)); if (!this.hp) this.lost(); }
  lost() { const w = this.w; if (this.phase === 'over') return; const past = this.n > NIGHTS; this.phase = 'over'; this.hp = 0; this.queue = []; for (const m of w.mobs.values()) if (!m.dead) { m.dead = m.gone = true; m.hp = 0; } w.bossDead = true; w.zone.exit = { x: this.gate.x - this.gate.dx * 1.2, y: this.gate.y - this.gate.dy * 1.2 }; w.say(past ? `The gate gave out on wave ${this.n}. You had already won` : `The gate gave out on wave ${this.n} of ${NIGHTS}. What you earned is yours`, 'bad'); w.fx.push({ t: 'sfx', k: 'dead' }, { t: 'save' }); }
  // Told of every death there is, whoever did it. The purse is one purse.
  fell(m) { if (!this.w.owner || this.phase === 'over') return; let c = [2, 4, 9, 30][m.rar]; for (const [i, q] of this.put.entries()) if (q?.k === 'cote' && dist(m.x, m.y, this.foot[i].x, this.foot[i].y) < MACHINES.cote.range) c += MACHINES.cote.coin[q.lv - 1]; this.coin = Math.min(9999, this.coin + c); }
  // Each wave has more life in it than the one before, on every screen.
  born(m) { const n = Math.max(0, this.n - 1); m.base *= 1 + Math.min(n, NIGHTS - 1) * .34 + Math.max(0, n - NIGHTS + 1) * .8; }
  // ---------- walking ----------
  // True while somebody keeps to the road; false when a hero has got in the way, and their own mind takes over for a bit.
  walk(m, dt) {
    if (m.def.part || m.s === undefined && this.road.far(m.x, m.y).d > 9) return false; m.awake = true; m.mad = (m.mad || 0) - dt; if (m.mad > 0) { m.s = undefined; return false; }
    const w = this.w, boss = m.rar === 3, reach = boss ? 5 : MADDER; if (m.mad < -(boss ? 5 : 4)) for (const p of w.targets()) if (dist(p.x, p.y, m.x, m.y) < reach) { m.mad = boss ? 5 : 3.2; m.s = undefined; return false; }
    if (m.s === undefined) { m.s = this.road.far(m.x, m.y).s; m.off ??= ((m.id * 7919 % 100) / 100 - .5) * 1.5; m.act = m.dash = null; }
    const v = paceOf(m.def) * (boss ? .8 : 1) * (m.chill > 0 ? boss ? .8 : .5 : 1), p = this.road.at(m.s + .25), X = p.x - p.dy * m.off, Y = p.y + p.dx * m.off, dx = X - m.x, dy = Y - m.y, d = Math.hypot(dx, dy); if (d < 1.4) m.s += v * dt; const go = Math.min(d, v * 1.7 * dt); if (d > .01) { w.zone.move(m, dx / d * go, dy / d * go, .2); m.f = Math.atan2(dy, dx); m.walk += v * dt; } m.st = 1; m.t = 0; if (this.road.all - m.s < .5) this.through(m); return true;
  }
  // ---------- the machines: everybody sees them work, the owner counts what they do ----------
  wound(f) { const w = this.w; if (!w.me.dead && dist(w.me.x, w.me.y, f.x, f.y) < 1.9) return true; return w.inZone().some(p => p.fresh && !p.dead && dist(p.x, p.y, f.x, f.y) < 1.9); }
  aim(f, M, all) { let best = null, bs = -1; for (const m of all) { const d = dist(m.x, m.y, f.x, f.y); if (d > M.range + m.r || M.near && d < M.near || M.low && m.def.fly) continue; const s = m.s ?? this.road.far(m.x, m.y).s; if (s > bs) { bs = s; best = m; } } return best; }
  hurt(m, k, el, f = 0) { const w = this.w; if (!w.owner || m.dead) return; w.applyHit(m, k * this.unit, f, 'pike'); }
  get unit() { return this.unitV ||= w0(this.w); }
  fire(dt) {
    const w = this.w, all = this.live; for (const [i, q] of this.put.entries()) {
      if (!q) continue; const f = this.foot[i], M = MACHINES[q.k], L = q.lv - 1; q.wound = this.wound(f); q.cd -= dt * (q.wound ? 1.5 : 1); if (q.cd > 0 || !all.length) continue; const t = this.aim(f, M, all); if (!t) { q.cd = .15; continue; } q.cd = M.cd; q.shot = w.time; q.turn = Math.atan2(t.y - f.y, t.x - f.x); const hit = M.hit[L], shot = (to, dur, more) => this.shots.push({ k: q.k, lv: q.lv, x: f.x, y: f.y, X: to.x, Y: to.y, at: w.time, dur, ...more }), sfx = k => w.fx.push({ t: 'sfx', k, x: f.x, y: f.y });
      if (q.k === 'spike') { const d = dist(f.x, f.y, t.x, t.y), dur = d / 16; let to = t, hits = [t]; if (L === 2) { const a = q.turn, on = all.filter(m => m !== t && Math.abs((m.x - f.x) * -S(a) + (m.y - f.y) * C(a)) < .6 + m.r && (m.x - f.x) * C(a) + (m.y - f.y) * S(a) > d).slice(0, 2); hits = [t, ...on]; to = { x: f.x + C(a) * (d + 2.4), y: f.y + S(a) * (d + 2.4) }; } shot(to, dur); sfx('proj'); w.after(dur, () => { for (const m of hits) this.hurt(m, hit, 'phys'); }); }
      else if (q.k === 'bell') { shot(f, .8, { r: M.range }); sfx('toll2'); for (const m of all) if (dist(m.x, m.y, f.x, f.y) < M.range + m.r && w.owner) { this.hurt(m, hit, 'cold'); if (m.dead) continue; m.chill = Math.max(m.chill, M.slow[L]); if (L === 2 && !m.def.boss) m.pin = Math.max(m.pin || 0, .7); } }
      else if (q.k === 'pan') { shot(t, .25, { r: M.r }); sfx('splat'); const x = t.x, y = t.y; w.after(.25, () => { w.fx.push({ t: 'boom', x, y, r: M.r * .8, el: 'fire' }); for (const m of w.near(x, y, M.r)) if (!m.def.fly) this.hurt(m, hit, 'fire', L === 2 ? 4 : 0); }); }
      else if (q.k === 'keg') { const lead = this.road.at(this.road.far(t.x, t.y).s + (t.chill > 0 ? .5 : 1) * paceOf(t.def) * .7), x = lead.x, y = lead.y; shot(lead, .75); sfx('keg'); w.after(.75, () => { w.fx.push({ t: 'boom', x, y, r: M.r, el: 'fire' }, { t: 'shake', v: .12 }); for (const m of w.near(x, y, M.r)) { if (m.def.fly) continue; this.hurt(m, hit, 'fire'); if (L === 2 && !m.dead && !m.def.boss && m.s !== undefined && w.owner) m.s = Math.max(0, m.s - 1.6); } }); }
      else if (q.k === 'jar') { const hits = [t], pts = [[f.x, f.y], [t.x, t.y]]; while (hits.length < M.jump[L]) { const a = hits.at(-1), o = all.filter(m => !hits.includes(m) && dist(m.x, m.y, a.x, a.y) < 3).sort((p, r) => dist(p.x, p.y, a.x, a.y) - dist(r.x, r.y, a.x, a.y))[0]; if (!o) break; hits.push(o); pts.push([o.x, o.y]); } shot(t, .22, { pts }); sfx('chain'); for (const m of hits) this.hurt(m, hit, 'storm'); }
      else { shot(t, .3); if (Math.random() < .25) sfx('flap'); w.after(.3, () => this.hurt(t, hit, 'phys')); }
    }
    this.shots = this.shots.filter(s => w.time - s.at < s.dur + .15);
  }
  // ---------- keeping a party in step ----------
  get state() { return [PH.indexOf(this.phase), this.n, this.hp, this.coin, Math.ceil(this.t), this.left, ...this.put.map(q => q ? KINDS.indexOf(q.k) * 3 + q.lv : 0)]; }
  follow(s) {
    if (!Array.isArray(s) || s.length !== 6 + this.foot.length || !s.every(Number.isFinite) || !PH[s[0]] || this.phase === 'over') return; const n = int(s[1], 99), ph = PH[s[0]]; this.hp = int(s[2], GATE); this.seen = int(s[5], 999); for (let i = 0; i < this.foot.length; i++) { const v = int(s[6 + i], KINDS.length * 3), q = v ? { k: KINDS[Math.ceil(v / 3) - 1], lv: (v - 1) % 3 + 1 } : null; this.set(i, q); }
    if (ph === 'over') { this.n = n; this.lost(); return; } if (ph === 'fight' && (this.phase !== 'fight' || n > this.n)) this.begin(n); else if (ph !== 'fight' && this.phase === 'fight') { this.n = n; this.end(); } else if (n !== this.n) { this.n = n; if (ph === 'won') { this.phase = 'won'; this.w.bossDead = true; this.w.zone.exit = { x: this.gate.x - this.gate.dx * 1.2, y: this.gate.y - this.gate.dy * 1.2 }; } }
    this.coin = int(s[3], 9999); this.t = int(s[4], 99);
  }
  step(dt) {
    const w = this.w; if (this.phase === 'over') return; this.fire(dt); if (this.phase === 'rest') { this.t = Math.max(0, this.t - dt); if (w.owner && !this.t) this.begin(this.n + 1); return; } if (this.phase !== 'fight' || !w.owner) return;
    this.clock = (this.clock || 0) + dt; while (this.queue.length && this.queue[0].at <= this.clock) { const q = this.queue.shift(), p = this.road.at(.2); w.summon(q.type, p.x, p.y, this.lvl + Math.floor(this.n / 3) + (q.rar === 3 ? 1 : 0), q.rar); } if (!this.left) this.end();
  }
}
const w0 = w => mobLife(w.zone.def.lvl) * (w.zone.def.eff?.hp || 1);
