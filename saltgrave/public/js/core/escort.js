// See Them Home. Somebody has stayed at the harbour too long and it has got dark. It is a long lane, they are slow, and there are things
// in the hedge that want the shopping. They only walk while one of you is near. Nothing can hurt them. It can only take what they carry,
// and if you catch it before it is off down the lane you get it back. And there is somebody behind you.
// The lane and who it is are in the zone's name. Whoever runs the monsters walks the walker; the rest follow what they are told.
import { MONSTERS, UNIQUES, mobLife, mobXp } from './data.js';
import { Rng, dist } from './rng.js';
import { makeItem, rollLoot } from './items.js';
import { today } from './jobs.js';
import { paceOf, roadOf, walkers } from './pike.js';
export const WALK_AFTER = 4, FULL = 12, NEAR = 5.6, SIZE = 60, STOPS = 5, RUN = 11;
const R = v => Math.round(v * 100) / 100, int = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0)), C = Math.cos, S = Math.sin, ALL = (1 << FULL) - 1;
export const THINGS = ['the cabbage', 'the eggs', 'the good tea', 'the string', 'the sausages', 'the birthday card', 'the spare specs', 'the little clock', 'the pears', 'the library book', 'the buttons', 'the cat\'s fish'];
// say: what they come out with. Kept apart from what is done, so that a friend's screen says the same.
export const WHO = [
  { id: 'dray', name: 'Mrs Dray', age: 'ninety-four', spd: 1.75, col: '#c98aa8', look: { coat: '#6a4a72', trim: '#e9d8b0', skin: '#c98e66' }, does: 'Slow. Hits things with her handbag.',
    hi: 'I have only stayed for one song. It was four songs.', off: ['It is not far. It is quite far.', 'I walked this when it was all water.', 'Mind that bit. I never do.', 'I had a dog who liked this lane.', 'You are very quiet. Are you a priest?'], wait: ['Are you coming, dear?', 'I can wait. I am good at it.'],
    sit: 'I shall just sit for a minute.', find: 'My glove! It was on my hand.', dark: 'Now the lamp has gone out.', gulls: 'I have a crust for the gulls.', done: ['There. Onwards.', 'That is better.', 'Right. Where were we?'],
    chat: ['Iris', 'Is that you, Peg? At this hour?', 'I am being walked home, Iris. By a person with a weapon.', 'Ooh. Have a bun, all of you.'], home: 'Here we are. I would ask you in, but you are dripping.', end: 'Same again next week?' },
  { id: 'button', name: 'Button Lowe', age: 'six', spd: 3.1, big: .74, dash: [2.6, 1.9], col: '#ffb347', look: { coat: '#d9803a', trim: '#fff0c8', skin: '#a8704a' }, does: 'Runs ahead. Stops dead to look at things.',
    hi: 'Mum said straight home. She did not say how fast.', off: ['Look! A stick!', 'I can run faster than a crab.', 'Why is it dark?', 'I counted nine puddles. TEN.', 'Do you have a sword at home as well?'], wait: ['Hurry UP.', 'You are slower than Gran.'],
    sit: 'My shoe came off. It does that.', find: 'I dropped my best stone!', dark: 'I did not touch it. It just went out.', gulls: 'HELLO BIRDS. I have crisps.', done: ['Race you!', 'All better.', 'Come ON.'],
    chat: ['Alfie from next door', 'Button! Why are you allowed out?', 'I have got a BODYGUARD.', 'Whoa. Do they want some toffee?'], home: 'This is mine! The one with the light on!', end: 'That was the best walk ever. Do not tell Mum about the gulls.' },
  { id: 'bray', name: 'Mr Bray', age: 'fifty-one', spd: 1.9, toot: 9, col: '#8fd8f2', look: { coat: '#2f4f6a', trim: '#e2b64a', skin: '#8a5a3c' }, does: 'Carries a tuba. It can be heard from the next bay.',
    hi: 'The band has gone on without me. They often do.', off: ['It goes oom. Somebody else does the pah.', 'I practise in the lane. People asked me to.', 'She is called Doris. The tuba.', 'You get used to the dark. And the draught.', 'Was that you, or the hedge?'], wait: ['I will hold this note until you come.', 'Hello? Doris is getting cold.'],
    sit: 'Let me put her down a moment.', find: 'My mouthpiece! I had it at the pier.', dark: 'I blew the lamp out. It was a low G.', gulls: 'The gulls like a tune. Watch.', done: ['Good. From the top.', 'And one, and two.', 'On we go, Doris.'],
    chat: ['Hal, second cornet', 'Bray! We played your part on a bucket.', 'How did it sound?', 'Better. Here, there was pie left over.'], home: 'That is the door. You can hear where I have hit it.', end: 'I would play you out, but the neighbours have met me.' },
];
const KINDS = ['sit', 'find', 'dark', 'gulls'];
// Three lanes, and each of them the other way about. Every one is a place you know, after dark.
const LANES = [
  [[5, 8], [22, 8], [28, 16], [20, 26], [8, 30], [10, 44], [26, 46], [36, 36], [50, 38], [52, 52]],
  [[6, 52], [8, 36], [20, 32], [22, 18], [34, 8], [48, 12], [46, 26], [34, 32], [38, 46], [52, 50]],
  [[30, 5], [14, 10], [8, 24], [22, 28], [38, 22], [52, 28], [50, 42], [36, 40], [22, 46], [10, 52]],
];
export const LANE_SETS = ['fallow', 'wreck', 'crypt', 'post', 'drain', 'brink'];
export const walkUniques = () => UNIQUES.filter(u => u.walk);
export const walkOpen = ch => ch.quests.length >= WALK_AFTER;
export function safeWalks(v) { if (!v || typeof v !== 'object') return undefined; const o = { n: int(v.n, 9999), best: int(v.best, FULL), who: int(v.who, 7), full: int(v.full, 9999) }; return Object.values(o).some(Boolean) ? o : undefined; }
export const laneToday = (day = today()) => { let h = 11; for (const c of day) h = h * 31 + c.charCodeAt(0) >>> 0; return h % LANE_SETS.length; };
export const whoNext = ch => (ch.walks?.n || 0) % WHO.length;
export const walkId = (ch, day) => `lane.${String(Math.max(10, Math.min(99, ch.lvl))).padStart(2, '0')}.${laneToday(day)}${whoNext(ch)}`;
export function walkDef(id) {
  const m = /^lane\.(\d\d)\.([0-5])([0-2])$/.exec(id), lvl = m && +m[1]; if (!m || lvl < 5) return null; const late = Math.max(0, Math.min(1, (lvl - 30) / 30)); // everybody is tougher out late as it is
  return { name: 'The Lane Home', lane: true, way: +m[2], who: +m[3], lvl, top: lvl + 1, set: LANE_SETS[+m[2]], gen: 'arena', size: SIZE, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'It is a nice walk in daylight.', eff: { hp: R(1.45 - late * .85), dmg: R(1.2 - late * .45), spd: 1, packs: 1, rares: 1, bonus: 20 } };
}
export const laneOf = n => { const flip = n >= LANES.length, l = LANES[n % LANES.length].map(([x, y]) => flip ? [y, x] : [x, y]); return roadOf(0, l.map(([x, y]) => [x + .5, y + .5])); };
export function makeLane(z, def, seed, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); const rng = new Rng(`lane:${def.way}:${def.who}`), lane = z.lane = laneOf(def.way), n = SIZE, a1 = rng.range(0, 6), a2 = rng.range(0, 6);
  z.stops = []; const kinds = rng.shuffle([...KINDS]); kinds.splice(2, 0, 'chat'); for (let i = 0; i < STOPS; i++) { const s = lane.all * (i + 1) / (STOPS + .75), p = lane.at(s); z.stops.push({ s, x: p.x, y: p.y, k: kinds[i] }); }
  const end = lane.at(lane.all), wide = [{ ...lane.at(1.5), r: 5 }, ...z.stops.map(p => ({ ...p, r: p.k === 'chat' ? 5.6 : 7.4 })), { ...lane.at(lane.all - 5), r: 8.6 }], open = (x, y) => { const f = lane.far(x, y); let d = f.d - 3.5 - S(f.s * .55 + a1) * .5 - S(f.s * 1.3 + a2) * .35; for (const q of wide) d = Math.min(d, dist(x, y, q.x, q.y) - q.r); return d; };
  for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const d = open(x + .5, y + .5); if (d < 0) z.set(x, y, FLOOR); else if (d < 1.6) z.set(x, y, WALL); }
  // Puddles and stones, well clear of where anybody has to walk.
  const at = []; for (let i = 0; i < 260 && at.length < 15; i++) { const x = rng.range(3, n - 4) | 0, y = rng.range(3, n - 4) | 0; if (open(x + .5, y + .5) > -.6 || lane.far(x + 1, y + 1).d < 2.6 || at.some(p => dist(p.x, p.y, x, y) < 5) || dist(x, y, end.x, end.y) < 5) continue; const k = rng.chance(.6) ? POOL : WALL; for (const [a, b] of [[0, 0], [1, 0], ...(rng.chance(.5) ? [[0, 1]] : [])]) if (z.at(x + a, y + b) === FLOOR && lane.far(x + a + .5, y + b + .5).d > 2) z.set(x + a, y + b, k); at.push({ x, y }); }
  z.spawn = z.nearestFree(...Object.values(lane.at(.6)).slice(0, 2)); z.bossAt = { x: end.x, y: end.y }; const g = lane.at(lane.all); z.door = { x: R(g.x), y: R(g.y), dx: g.dx, dy: g.dy };
  const reach = z.flood(z.spawn.x, z.spawn.y), ok = (x, y, r = .6) => z.free(x, y, r) && z.free(x, y, .3) && reach[(x | 0) + (y | 0) * z.w] >= 0;
  for (const p of z.stops) {
    const u = lane.at(p.s), side = (d, f = 0) => { for (const k of [1, -1]) for (let e = d; e > 1; e -= .4) { const x = u.x - u.dy * e * k + u.dx * f, y = u.y + u.dx * e * k + u.dy * f; if (ok(x, y)) return { x: R(x), y: R(y) }; } return { x: R(u.x), y: R(u.y) }; };
    if (p.k === 'find') { p.at = []; for (let i = 0; i < 400 && p.at.length < 4; i++) { const a = rng.range(0, 6.283), r = rng.range(3, 6.6), x = p.x + C(a) * r, y = p.y + S(a) * r; if (ok(x, y) && p.at.every(o => dist(o.x, o.y, x, y) > 3)) p.at.push({ x: R(x), y: R(y) }); } p.right = rng.range(0, p.at.length) | 0; }
    else if (p.k === 'dark') { p.post = side(4.4, 1); z.lights.push({ ...p.post, r: 1.6, k: 'lamp0' }); } else if (p.k === 'sit') p.seat = side(1.9); else if (p.k === 'chat') { p.pal = side(2.3, 1.5); z.lights.push({ ...p.pal, r: 5, k: 'lamp1' }); }
  }
  z.dim = true; z.lights.push({ x: z.door.x, y: z.door.y, r: 6.5, k: 'lamp0' }); z.area = 900; return z;
}
const PH = ['meet', 'walk', 'stop', 'boss', 'home', 'won'];
export class Walk {
  constructor(w) {
    this.w = w; const z = w.zone; this.lane = z.lane; this.stops = z.stops; this.door = z.door; this.who = WHO[z.def.who]; this.phase = 'meet'; this.s = this.vs = 2.6; this.n = 0; this.t = 0; this.prog = 0; this.mask = 0; this.got = ALL; this.carry = new Map(); this.words = null; this.alone = 0; this.rest = 0; this.bag = 0; this.toots = this.who.toot || 0; this.wave = 0; this.tell = { got: ALL, carry: new Map() };
    this.say(this.who.hi, 7); if (!w.ch.tips.walk) w.after(3, () => { if (w.lane !== this) return; w.ch.tips.walk = 1; w.say(`Stay near ${this.who.name}. If something runs off with the shopping, catch it`, 'chat'); });
  }
  get lvl() { return this.w.zone.def.lvl; }
  get at() { const p = this.lane.at(this.vs); return this.phase === 'won' ? { ...p, x: this.door.x - this.door.dx * 1.1, y: this.door.y - this.door.dy * 1.1 } : p; }
  get stop() { return this.phase === 'stop' ? this.stops[this.n] : null; }
  get live() { return [...this.w.mobs.values()].filter(m => m.add && !m.dead); }
  get have() { let n = 0; for (let i = 0; i < FULL; i++) n += this.got >> i & 1; return n; }
  get left() { return this.phase === 'walk' || this.phase === 'stop' ? 1 - Math.min(1, this.s / this.lane.all) : 0; }
  get folk() { const w = this.w; return [...(w.me.dead ? [] : [w.me]), ...w.inZone().filter(p => p.fresh && !p.dead)]; }
  get friends() { return this.w.inZone().filter(p => p.fresh).length; }
  get moving() { return this.go > 0; }
  say(text, dur = 3.4, by = 'walker') { this.words = { text, t: this.w.time, dur, by }; }
  near() {
    const { me } = this.w, p = this.at; if (me.dead) return null; if (this.phase === 'meet') return dist(me.x, me.y, p.x, p.y) < 2.2 ? { k: 'lane', do: 'go', label: `Walk with ${this.who.name}` } : null;
    const q = this.stop; if (q?.k === 'find') { const i = q.at.findIndex((o, j) => !(this.mask >> j & 1) && dist(me.x, me.y, o.x, o.y) < 1.7); if (i >= 0) return { k: 'lane', do: 'look', i, label: 'Look here' }; } return null;
  }
  use(n) { if (n.do === 'go') this.ask('g'); else if (n.do === 'look') this.ask('l', n.i); }
  ask(...m) { m = ['wh', ...m]; if (this.w.owner) this.act(m); else this.w.send(m); }
  act(m) {
    const w = this.w; if (!w.owner) return; if (m[1] === 'g' && this.phase === 'meet') { this.phase = 'walk'; w.fx.push({ t: 'sfx', k: 'quest' }); this.say(this.who.off[0]); }
    else if (m[1] === 'l') { const q = this.stop, i = m[2]; if (q?.k !== 'find' || !Number.isInteger(i) || !q.at[i] || this.mask >> i & 1) return; this.mask |= 1 << i; if (i === q.right) this.onward(); else this.spawn(2 + (this.n > 2), q.at[i], 1.2); }
  }
  heard(m) { if (m[1] === 'x') { const o = this.w.mobs.get(m[2]); if (o && !this.w.owner) { o.dead = o.gone = true; o.hp = 0; } } else if (m[1] === 't') this.toot(false); else this.act(m); }
  // ---------- what comes out of the hedge ----------
  pool() { const all = walkers(this.lvl), rng = new Rng(`lane:${this.w.zone.id}:${this.n}:${this.wave}`), l = all.filter(t => MONSTERS[t].spd >= 2 && MONSTERS[t].hp < 2.2); return [rng.pick(l), rng.pick(l), rng.pick(all)]; }
  spawn(n, o = this.at, r = 0, types = this.pool()) {
    const w = this.w, z = w.zone; this.wave++; n = Math.round(n * (1 + this.friends * .5)); const p0 = this.at;
    for (let i = 0; i < n && this.live.length < 26; i++) { let x = o.x, y = o.y; for (let k = 0; k < 30; k++) { const a = Math.random() * 6.283, d = r ? r + Math.random() : 6.5 + Math.random() * 3, X = o.x + C(a) * d, Y = o.y + S(a) * d; if (z.free(X, Y, .4) && this.lane.far(X, Y).d < 8 && (r || dist(X, Y, p0.x, p0.y) > 5.5)) { x = X; y = Y; break; } } if (x === o.x && !r) { const b = this.lane.at(this.s + (i % 2 ? 7 : -7)); x = b.x; y = b.y; } w.summon(types[i % types.length], x, y, this.lvl + (this.n > 2 ? 1 : 0), n > 3 && i === n - 1 && this.wave % 3 === 0 ? 2 : i % 6 === 5 ? 1 : 0); }
  }
  // Two in three are after the shopping, and which ones can be told from their number, whoever is running them.
  thief(m) { return !m.shy && !m.def.boss && m.rar < 2 && !m.def.still && (m.type === 'gull' || m.id % 3 !== 0) && !!(this.got || this.carry.has(m.id)); }
  // True when somebody is minding their own business instead of yours.
  mind(m, dt) {
    if (!this.thief(m) || this.phase === 'boss' || this.phase === 'won') return false; const w = this.w, z = w.zone, p = this.at, slow = m.chill > 0 ? .5 : 1; m.awake = true; m.st = 1; m.t = 0; m.act = m.dash = null; const v = Math.min(4, paceOf(m.def) * 1.25) * slow; m.walk += v * dt;
    if (this.carry.has(m.id) && m.hp < .5) { this.got |= 1 << this.carry.get(m.id); this.carry.delete(m.id); m.shy = true; m.way = undefined; return false; } // hit hard enough and it lets go
    if (this.carry.has(m.id)) {
      if (m.way === undefined) { m.s = this.lane.far(m.x, m.y).s; const me = this.folk.reduce((a, q) => { const e = dist(q.x, q.y, m.x, m.y); return !a || e < a.e ? { e, s: this.lane.far(q.x, q.y).s } : a; }, null); m.way = m.s < 8 ? 1 : m.s > this.lane.all - 8 ? -1 : me && me.s > m.s ? -1 : 1; m.ran = 0; }
      m.s += m.way * v * .8 * dt; m.ran += v * .8 * dt; const q = this.lane.at(m.s), o = ((m.id * 37 % 10) / 10 - .5) * 3, X = q.x - q.dy * o, Y = q.y + q.dx * o, dx = X - m.x, dy = Y - m.y, d = Math.hypot(dx, dy); if (d > .01) { const go = Math.min(d, v * 1.6 * dt); z.move(m, dx / d * go, dy / d * go, .2); m.f = Math.atan2(dy, dx); m.left = dx - dy < 0; }
      if (m.ran > RUN || m.s < .5 || m.s > this.lane.all - .5) { this.carry.delete(m.id); m.dead = m.gone = true; m.hp = 0; w.send(['wh', 'x', m.id]); w.fx.push({ t: 'pop', x: m.x, y: m.y, el: 'phys', r: .8 }); } return true;
    }
    const d = dist(m.x, m.y, p.x, p.y); if (d < .95 + m.r) { m.st = 0; m.grab = (m.grab || 0) + dt; m.f = Math.atan2(p.y - m.y, p.x - m.x); if (m.grab > .6) { m.grab = 0; const l = []; for (let i = 0; i < FULL; i++) if (this.got >> i & 1) l.push(i); if (l.length && this.carry.size < 8) { const i = l[Math.random() * l.length | 0]; this.got &= ~(1 << i); this.carry.set(m.id, i); m.way = undefined; } } return true; }
    if (d < 2.6 || z.clear(m.x, m.y, p.x, p.y, .3)) { const dx = p.x - m.x, dy = p.y - m.y; z.move(m, dx / d * v * dt, dy / d * v * dt, .25); m.f = Math.atan2(dy, dx); m.left = dx - dy < 0; } else w.brain.walk(m, { id: 'walker', x: p.x, y: p.y, lamp: true }, d, dt); return true;
  }
  fell(m) { if (!this.w.owner) return; const i = this.carry.get(m.id); if (i !== undefined) { this.carry.delete(m.id); this.got |= 1 << i; } if (m.def.boss && this.phase === 'boss') { this.phase = 'home'; this.t = 0; } }
  // ---------- how the walk goes ----------
  begin() { const q = this.stop, who = this.who; this.t = 0; this.prog = 0; this.mask = 0; this.wave = 0; this.say(q.k === 'chat' ? who.chat[1] : who[q.k], 4, q.k === 'chat' ? 'pal' : 'walker'); this.w.fx.push({ t: 'sfx', k: q.k === 'dark' ? 'curse' : 'rustle' }); }
  onward() { const q = this.stop, w = this.w; if (!q) return; this.n++; this.phase = 'walk'; this.t = 0; this.prog = 0; this.mask = 0; this.passed(q); }
  // Told once on every screen that a stop is behind you.
  passed(q) { const w = this.w, n = this.n; this.say(this.who.done[n % this.who.done.length]); w.fx.push({ t: 'sfx', k: 'shrine' }); if (w.me.dead) return; w.xp(mobXp(this.lvl) * (4 + n), this.lvl); const p = this.at; w.drop(rollLoot({ lvl: this.lvl + 1, rank: q.k === 'chat' ? 2 : 1, rarity: w.st.rarity, bonus: 20 + n * 8 }), p.x + .8, p.y + .8); if (q.k === 'chat') { w.me.life = w.st.maxLife; w.me.mana = w.st.maxMana; w.fx.push({ t: 'ring', x: w.me.x, y: w.me.y, r: 1.6, el: 'heal' }); } }
  toot(mine = true) { const w = this.w, p = this.at; this.tootT = w.time; w.fx.push({ t: 'ring', x: p.x, y: p.y, r: 4.6, el: 'storm' }, { t: 'sfx', k: 'tuba', x: p.x, y: p.y }); if (!w.me.dead && dist(w.me.x, w.me.y, p.x, p.y) < 5) w.me.life = Math.min(w.st.maxLife, w.me.life + w.st.maxLife * .08); if (!mine) return; w.send(['wh', 't']); for (const m of w.near(p.x, p.y, 4.6)) { const d = dist(m.x, m.y, p.x, p.y) || 1, k = m.def.boss ? .4 : 3; w.applyHit(m, mobLife(this.lvl) * .12, 2, 'walk', (m.x - p.x) / d * k, (m.y - p.y) / d * k); } }
  step(dt) {
    const w = this.w; this.vs += Math.max(-3 * dt, Math.min((this.who.spd + 1.5) * dt, this.s - this.vs)); if (Math.abs(this.s - this.vs) > 6) this.vs = this.s; this.go = Math.max(0, (this.go || 0) - dt); if (Math.abs(this.vs - (this.was ?? this.vs)) > .001) { this.go = .12; this.trod = (this.trod || 0) + Math.abs(this.vs - this.was); } this.was = this.vs;
    const b = this.lane.at(Math.max(.6, this.vs - 2.5)); if (this.phase !== 'won') { w.zone.spawn.x = b.x; w.zone.spawn.y = b.y; } this.told(); if (this.phase === 'won' || this.phase === 'meet') return; const p = this.at, z = w.zone, here = this.folk.filter(q => dist(q.x, q.y, p.x, p.y) < NEAR); if (this.phase !== 'boss') this.t += dt;
    if (!w.owner) { if (this.phase === 'stop') this.talk(); return; }
    const close = this.live.filter(m => dist(m.x, m.y, p.x, p.y) < 2); // a hand on the handbag
    if (this.who.id === 'dray' && close.length && (this.bag -= dt) <= 0) { this.bag = 1.5; const m = close[0], d = dist(m.x, m.y, p.x, p.y) || 1; this.bagT = w.time; w.fx.push({ t: 'sfx', k: 'thud', x: p.x, y: p.y }); w.applyHit(m, mobLife(this.lvl) * .4, 0, 'walk', (m.x - p.x) / d * 1.6, (m.y - p.y) / d * 1.6); } if (this.toots && close.length && w.time - (this.tootT ?? -99) > this.toots) this.toot();
    if (this.phase === 'walk') {
      if (!here.length) { this.alone += dt; if (this.alone > 5) { this.alone = -9; this.say(this.who.wait[Math.random() * 2 | 0]); } return; } this.alone = 0; if (close.length) return; // stands still with something at their elbow
      const D = this.who.dash; if (D) { this.rest -= dt; if (this.rest < -D[1]) this.rest = D[0]; if (this.rest < 0) return; } const was = this.s; this.s = Math.min(this.lane.all - 6, this.s + this.who.spd * dt); const from = this.n ? this.stops[this.n - 1].s : 2.6, to = this.n < STOPS ? this.stops[this.n].s : this.lane.all - 6, k = q => from + (to - from) * q;
      for (const [q, more] of [[.3, 0], [.68, 1]]) if (was < k(q) && this.s >= k(q)) { this.spawn(4 + more + this.n); if (more || Math.random() < .6) this.say(this.who.off[1 + (this.n * 2 + more) % 4]); }
      if (this.n < STOPS && this.s >= to) { this.s = to; this.phase = 'stop'; this.begin(); } else if (this.n >= STOPS && this.s >= to) { this.phase = 'boss'; this.t = 0; this.seen = false; for (const [id, i] of this.carry) { this.got |= 1 << i; this.carry.delete(id); } } return;
    }
    if (this.phase === 'stop') { const q = this.stop, t0 = this.t - dt, at = s => t0 < s && this.t >= s, m = 2 + this.n;
      if (q.k === 'sit') { if (at(.8) || at(6) || at(11)) this.spawn(m + 1); if (this.t > 15) this.onward(); }
      else if (q.k === 'dark') { if (at(1.5)) this.spawn(m + 1); if (this.t > 3 && this.t < 26 && this.t % 6 < dt) this.spawn(m); if (this.folk.some(o => dist(o.x, o.y, q.post.x, q.post.y) < 2.4)) this.prog = Math.min(1, this.prog + dt / 9); if (this.prog >= 1) this.onward(); }
      else if (q.k === 'gulls') { if (at(1.2) || at(4.4) || at(7.6)) this.spawn(4 + this.n, undefined, 0, ['gull']); if (this.t > 9 && !this.live.some(o => o.type === 'gull')) this.onward(); }
      else if (q.k === 'chat') { this.talk(); if (this.t > 11) { for (let i = 0, k = 2; i < FULL && k; i++) if (!(this.got >> i & 1) && ![...this.carry.values()].includes(i)) { this.got |= 1 << i; k--; } this.onward(); } }
      return; }
    if (this.phase === 'boss') { if (this.live.some(m => m.def.boss)) this.seen = true; else if (!this.seen && (this.t += dt) > 1.2) { const a = this.lane.at(this.s - 7); this.seen = true; w.summon('behind', a.x, a.y, this.lvl + 1, 3); } else if (this.seen && (this.t += dt) > 3) { this.phase = 'home'; this.t = 0; } return; }
    if (this.phase === 'home') { this.s = Math.min(this.lane.all, this.s + 2.4 * dt); if (this.s >= this.lane.all - .8) this.end(); }
  }
  talk() { const q = this.stop, l = this.who.chat; if (q?.k !== 'chat') return; const i = this.t < 3.6 ? 1 : this.t < 7.2 ? 2 : 3; if (i !== this.line) { this.line = i; this.say(l[i], 3.6, i === 2 ? 'walker' : 'pal'); } }
  // What has been taken, got back and lost, worked out from what changed, so that everybody is told the same.
  told() {
    const w = this.w, was = this.tell; if (was.got === this.got && was.carry.size === this.carry.size && [...this.carry].every(([k, v]) => was.carry.get(k) === v)) return; const now = [...this.carry.values()], then = [...was.carry.values()], p = this.at;
    for (let i = 0; i < FULL; i++) { const had = was.got >> i & 1, has = this.got >> i & 1; if (had && now.includes(i)) { w.say(`Something has ${THINGS[i]}!`, 'bad'); w.fx.push({ t: 'sfx', k: 'snatch' }); } else if (!had && has && then.includes(i) && this.phase !== 'boss') { w.say(`You got ${THINGS[i]} back`, 'good'); w.fx.push({ t: 'sfx', k: 'pick', x: p.x, y: p.y }); } else if (!has && then.includes(i) && !now.includes(i)) { w.say(`There ${/s$/.test(THINGS[i]) && i !== 9 ? 'go' : 'goes'} ${THINGS[i]}`, 'bad'); } }
    if (!this.have && was.got && !this.carry.size) this.say('Oh. That is all of it.'); this.tell = { got: this.got, carry: new Map(this.carry) };
  }
  end() {
    if (this.phase === 'won') return; const w = this.w, ch = w.ch, n = this.have; this.phase = 'won'; this.s = this.vs = this.lane.all; w.bossDead = true; const d = this.door; w.zone.exit = { ...w.zone.nearestFree(d.x - d.dx * 3.4, d.y - d.dy * 3.4) }; this.say(this.who.home, 5); w.after(5.4, () => { if (w.lane === this) this.say(this.who.end, 5); });
    for (const m of this.live) { m.dead = m.gone = true; m.hp = 0; } const r = ch.walks ||= { n: 0, best: 0, who: 0, full: 0 }, first = !r.n; r.n = Math.min(9999, r.n + 1); r.best = Math.max(r.best, n); r.who |= 1 << w.zone.def.who; if (n === FULL) r.full = Math.min(9999, r.full + 1);
    w.say(n === FULL ? `${this.who.name} is home, and so is every bit of the shopping` : n ? `${this.who.name} is home, with ${n} of ${FULL} things` : `${this.who.name} is home. The shopping is not`, 'good'); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' }); if (w.me.dead) return;
    w.xp(mobXp(this.lvl) * (14 + n * 1.5), this.lvl); const out = [{ k: 'salt', n: 30 * n + this.lvl * 10 }]; for (const rank of n >= FULL ? [3, 2, 1] : n >= 8 ? [2, 2] : n >= 4 ? [2, 1] : [1]) out.push(...rollLoot({ lvl: this.lvl + 1, rank, rarity: w.st.rarity + n * 6, bonus: 40 + n * 4 })); if (first || Math.random() < .12 + n * .025) out.push(this.prize()); const p = w.zone.nearestFree(d.x - d.dx * 5, d.y - d.dy * 5); w.drop(out, p.x, p.y);
  }
  prize() { const w = this.w, all = walkUniques(), left = all.filter(u => !w.ch.found.includes(u.id)), l = left.length ? left : all; return { k: 'item', item: makeItem({ lvl: this.lvl + 1, rar: 3, unique: l[Math.random() * l.length | 0].id }) }; }
  // ---------- keeping a party in step ----------
  get state() { return [PH.indexOf(this.phase), this.n, Math.round(this.s * 100), this.got, Math.round(this.t * 10), Math.round(this.prog * 100), this.mask, ...[...this.carry].flat()]; }
  follow(s) {
    if (!Array.isArray(s) || s.length < 7 || s.length > 23 || !(s.length % 2) || !s.every(Number.isFinite) || !PH[s[0]] || this.phase === 'won') return; const ph = PH[s[0]], n = int(s[1], STOPS), was = this.n, wasPh = this.phase, q = this.stops[was];
    this.got = int(s[3], ALL); this.carry = new Map(); for (let i = 7; i < s.length; i += 2) if (Number.isInteger(s[i + 1]) && s[i + 1] >= 0 && s[i + 1] < FULL) this.carry.set(s[i], s[i + 1]); this.s = Math.max(0, Math.min(this.lane.all, s[2] / 100)); if (ph === 'won') { this.n = n; return this.end(); }
    this.n = n; this.phase = ph; if (ph === 'stop' && (wasPh !== 'stop' || n !== was)) this.begin(); else if (n > was && q) this.passed(q); else if (ph === 'walk' && wasPh === 'meet') this.say(this.who.off[0]); this.t = int(s[4], 9999) / 10; this.prog = int(s[5], 100) / 100; this.mask = int(s[6], 15);
  }
}
