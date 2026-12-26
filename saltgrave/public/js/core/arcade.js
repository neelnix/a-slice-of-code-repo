// The Penny Arcade, up a stair off the harbour. Pennies only: they are found, never bought, and nothing in here makes anybody stronger.
// The machines are plain sums with a step(dt), so they can be tested without a picture. ui/arcade.js draws them.
import { ZONES, ZONE_ORDER } from './data.js';
import { Rng } from './rng.js';
const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; // as in jobs.js, which cannot be asked from here
export const ARCADE = { name: 'The Penny Arcade', town: true, arcade: true, lvl: 1, set: 'arcade', next: null, prev: 'quay', blurb: 'No salt. Pennies only.' };
export const DOOR = { x: 20.4, y: 31 };
export const BAGFUL = 8, MAXP = 999, MAXT = 9999, OPENS = 'q2';
export const MACHINES = { falls: { name: 'The Penny Falls', pay: 1, how: 'Drop a penny, wait for the shelf. What falls off the front is yours.' }, claw: { name: 'The Claw', pay: 2, how: 'Hold to go across, let go. Hold to go back, let go. Then hope.' }, bell: { name: 'Try Your Strength', pay: 1, how: 'Hit it when the mark is in the middle.' }, crabs: { name: 'Crab Tap', pay: 1, how: 'Tap the crabs. Do not tap the cat.' } };
const SMALL = ['crab', 'gull', 'husk', 'bloat', 'eel', 'jelly', 'urchin', 'angler', 'snowman'];
export const TOYS = [...SMALL, ...ZONE_ORDER.slice(1).map(z => ZONES[z].boss)];
export const HATS = [
  { id: 'paper', name: 'A paper crown', cost: 25, text: 'It was in a cracker. So was the joke.' }, { id: 'straw', name: 'A straw boater', cost: 50, text: 'For days that are not going to be like that.' }, { id: 'pillbox', name: 'A bellhop\'s cap', cost: 80, text: 'People will hand you their bags.' },
  { id: 'jester', name: 'Mr. Punch\'s other hat', cost: 120, text: 'He has two. He had two.' }, { id: 'crab', name: 'A crab', cost: 170, text: 'It was asleep. It has decided to stay.' }, { id: 'rays', name: 'A piece of August', cost: 240, text: 'Warm. Slightly smug.' }, { id: 'claw', name: 'The Claw\'s own hook', cost: 0, only: true, text: 'It still tries to pick people up.' }, { id: 'bobble', name: 'Tuesday\'s wool', cost: 0, only: true, text: 'Warm, and a little bit disapproving.' }, { id: 'muffs', name: 'Wick\'s earmuffs', cost: 0, only: true, text: 'For your own safety. You threw something at everybody.' },
  { id: 'barnacle', name: 'A crown nobody made', cost: 0, only: true, text: 'It grew like that.' }, { id: 'bowler', name: 'His second-best hat', cost: 0, only: true, text: 'There is a ticket in the band.' }, { id: 'nightcap', name: 'A nightcap', cost: 0, only: true, text: 'Knitted by Mrs. Cuttle, for a head she had only been told about.' },
];
export const hatOf = i => HATS[i - 1]?.id || null; // 0 is no hat
const int = (v, hi) => Math.max(0, Math.min(hi, Math.floor(+v) || 0)), ids = (l, has) => [...new Set(Array.isArray(l) ? l : [])].filter(has);
export function safeArcade(a) {
  if (!a || typeof a !== 'object') return undefined; const o = { p: int(a.p, MAXP), t: int(a.t, MAXT), day: typeof a.day === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(a.day) ? a.day : '', toys: ids(a.toys, k => TOYS.includes(k)), hats: ids(a.hats, k => HATS.some(h => h.id === k)), best: int(a.best, 999), rung: int(a.rung, 9999) }; if (a.asked) o.asked = 1; if (int(a.deep, 9999)) o.deep = int(a.deep, 9999);
  const h = int(a.hat, HATS.length); if (h && o.hats.includes(hatOf(h))) o.hat = h; return o;
}
export const purse = ch => ch.arcade ||= { p: 0, t: 0, day: '', toys: [], hats: [], best: 0, rung: 0 };
export const isOpen = ch => ch.quests.includes(OPENS);
// a paper bag with a few pennies in it, once a day, from the desk
export const bagWaits = (ch, d = today()) => purse(ch).day !== d;
export function takeBag(ch, d = today()) { const a = purse(ch); if (a.day === d) return 0; a.day = d; a.p = Math.min(MAXP, a.p + BAGFUL); return BAGFUL; }
export function pay(ch, m) { const a = purse(ch), n = MACHINES[m].pay; if (a.p < n) return false; a.p -= n; return true; }
export const tickets = (ch, n) => { const a = purse(ch); a.t = Math.min(MAXT, a.t + Math.max(0, Math.round(n))); };
export const toysFor = ch => TOYS.filter(k => SMALL.includes(k) || ch.book?.[k]); // nobody you have not met yet
export function wonToy(ch, k) { const a = purse(ch); if (!TOYS.includes(k)) return false; if (a.toys.includes(k)) { tickets(ch, 6); return false; } a.toys.push(k); return true; }
export function buyHat(ch, id) { const a = purse(ch), h = HATS.find(q => q.id === id); if (!h || h.only || a.hats.includes(id) || a.t < h.cost) return false; a.t -= h.cost; a.hats.push(id); a.hat = HATS.indexOf(h) + 1; return true; }
export function wear(ch, id) { const a = purse(ch); if (!id) { delete a.hat; return true; } if (!a.hats.includes(id)) return false; a.hat = HATS.findIndex(h => h.id === id) + 1; return true; }
export const hatCode = ch => ch.arcade?.hat ? String(ch.arcade.hat) : '';
// Old pennies turn up on what you beat. rnd is a number from 0 to 1.
export const PENNY = { mob: .035, boss: 1 };
export function findPenny(ch, boss, rnd) { if (!isOpen(ch) || rnd >= (boss ? PENNY.boss : PENNY.mob)) return 0; const n = boss ? 5 : 1; purse(ch).p = Math.min(MAXP, purse(ch).p + n); return n; }

// ---------- the penny falls ----------
// Two layers of discs seen from above. y runs from the back wall to the edge you want them to go over. Nothing here has any weight, it only gets in the way.
export const BED = 100, WALL = 16, EDGE = 100, REACH = [30, 52], PR = 5.2;
export class Falls {
  constructor(seed = Date.now()) {
    this.rng = new Rng(seed); this.t = 0; this.c = []; this.put = 0; this.won = []; this.fly = [];
    for (let i = 0; i < 74; i++) this.c.push({ x: this.rng.range(PR, BED - PR), y: this.rng.range(WALL + PR, EDGE - PR), up: 0, k: 'p', r: PR, a: this.rng.range(0, 6) }); for (let i = 0; i < 4; i++) this.special(this.rng.range(58, 88));
    for (const o of this.c) if (o.y < this.plate()) o.up = 1; for (let i = 0; i < 900; i++) this.step(1 / 30); this.won = []; this.fly = [];
  }
  special(y) { const k = this.rng.chance(.72) ? 't' : 'g'; this.c.push({ x: this.rng.range(14, BED - 14), y, up: y < this.plate() ? 1 : 0, k, r: k === 't' ? 6.6 : 5.6, a: this.rng.range(0, 6) }); }
  plate(t = this.t) { return (REACH[0] + REACH[1]) / 2 - Math.cos(t * 1.5) * (REACH[1] - REACH[0]) / 2; }
  drop(x) { if (this.fly.length > 5) return false; this.fly.push({ x: Math.max(PR, Math.min(BED - PR, x + this.rng.range(-1.6, 1.6))), t: .45 }); if (++this.put % 7 === 0) this.special(WALL + 8); return true; }
  step(dt) {
    const was = this.plate(); this.t += dt; const at = this.plate(), move = at - was;
    for (const f of this.fly) if ((f.t -= dt) <= 0) this.c.push({ x: f.x, y: WALL + PR + this.rng.range(0, 5), up: 1, k: 'p', r: PR, a: this.rng.range(0, 6), new: 1 }); this.fly = this.fly.filter(f => f.t > 0);
    for (const o of this.c) { if (o.up) { o.y += move; if (o.y > at) o.up = 0; } o.new = 0; }
    for (let n = 0; n < 5; n++) {
      for (let i = 0; i < this.c.length; i++) { const a = this.c[i]; for (let j = i + 1; j < this.c.length; j++) { const b = this.c[j]; if (a.up !== b.up) continue; const dx = b.x - a.x, dy = b.y - a.y, r = (a.r + b.r) * .97, d2 = dx * dx + dy * dy; if (d2 >= r * r) continue; const d = Math.sqrt(d2) || .01, k = (r - d) / d / 2; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }
      for (const o of this.c) { const back = o.up ? WALL : at; if (o.y < back + o.r) o.y = back + o.r; if (o.up && o.y > at) o.up = 0; if (o.y < 80) o.x = Math.max(o.r, Math.min(BED - o.r, o.x)); }
    }
    const out = []; this.c = this.c.filter(o => { if (o.y > EDGE) { out.push(o); return false; } return o.x > -o.r * .3 && o.x < BED + o.r * .3; }); if (out.length) this.won.push(...out); return out;
  }
}
export function takeFalls(ch, list) { const a = purse(ch), got = { p: 0, t: 0, g: 0 }; for (const o of list) got[o.k]++; a.p = Math.min(MAXP, a.p + got.p); tickets(ch, got.t * 8 + got.g * 15); return got; }

// ---------- the claw ----------
export const HOLDS = .05, SLIPS = .1; // this near the middle and it stays held; further than that and it is anybody's guess
export class Claw {
  constructor(have = [], seed = Date.now(), from = TOYS) { this.rng = new Rng(seed); this.x = this.z = 0; this.s = 'ready'; this.t = 0; this.toys = []; const pool = from.slice().sort(() => this.rng.next() - .5).sort((a, b) => have.includes(a) - have.includes(b)); for (let i = 0; i < 9; i++) this.add(pool[i % pool.length]); }
  add(k) { for (let i = 0; i < 80; i++) { const x = this.rng.range(.26, .95), z = this.rng.range(.08, .94); if (i > 60 || this.toys.every(o => Math.hypot(o.x - x, (o.z - z) * .8) > .17)) { this.toys.push({ k, x, z, a: this.rng.range(-.35, .35) }); return; } } }
  press() { if (this.s === 'ready') this.s = 'across'; else if (this.s === 'turn') this.s = 'back'; else return false; return true; }
  release() { if (this.s === 'across') this.s = 'turn'; else if (this.s === 'back') this.drop(); }
  drop() { this.s = 'down'; this.t = 0; }
  step(dt) {
    this.t += dt; const s = this.s; if (s === 'across') { this.x = Math.min(1, this.x + dt * .42); if (this.x >= 1) this.s = 'turn'; } else if (s === 'back') { this.z = Math.min(1, this.z + dt * .42); if (this.z >= 1) this.drop(); }
    else if (s === 'down' && this.t > .9) { this.s = 'up'; this.t = 0; let near = null, d = SLIPS; for (const o of this.toys) { const q = Math.hypot(o.x - this.x, o.z - this.z); if (q < d) { d = q; near = o; } } this.held = near; this.slip = near && d > HOLDS ? 1.1 + this.rng.range(0, 1.1) * (1 - (d - HOLDS) / (SLIPS - HOLDS)) + .1 : 99; this.home = 0; this.from = [this.x, this.z]; }
    else if (s === 'up' && this.t > .9) { this.s = 'carry'; this.t = 0; }
    else if (s === 'carry') { const k = Math.min(1, this.t / 1.5); this.x = this.from[0] * (1 - k); this.z = this.from[1] * (1 - k); if (k >= 1) { this.s = 'over'; this.t = 0; const o = this.held; this.held = null; if (o) { this.toys.splice(this.toys.indexOf(o), 1); return { won: o.k }; } return { lost: true }; } }
    else if (s === 'over' && this.t > .5) { this.s = 'ready'; this.x = this.z = 0; }
    if (this.held && (s === 'up' || s === 'carry')) { this.home += dt; const o = this.held; o.x = this.x; o.z = this.z; if (this.home > this.slip) { this.held = null; o.x = Math.max(.2, o.x); return { slipped: o.k }; } } return null;
  }
}

// ---------- try your strength ----------
export const RING = .86;
export class Bell {
  constructor() { this.t = 0; this.s = 'aim'; this.h = 0; }
  get mark() { const p = this.t * .92 % 2; return p < 1 ? p : 2 - p; } // back and forth, 0 to 1
  hit() { if (this.s !== 'aim') return false; this.h = 1 - Math.abs(this.mark - .5) * 2; this.s = 'fly'; this.at = this.t; return true; }
  step(dt) { this.t += dt; if (this.s === 'fly' && this.t - this.at > .75) { this.s = 'told'; return { h: this.h, rang: this.h >= RING, tickets: this.h >= RING ? 7 : Math.floor(this.h * 4) }; } return null; }
  again() { this.s = 'aim'; }
}

// ---------- crab tap ----------
export const ROUND = 25, HOLES = 9;
export class Crabs {
  constructor(seed = Date.now()) { this.rng = new Rng(seed); this.t = 0; this.next = .7; this.up = Array(HOLES).fill(null); this.score = 0; this.hits = 0; this.over = false; this.last = -1; }
  step(dt) {
    if (this.over) return null; this.t += dt; const k = Math.min(1, this.t / ROUND); for (let i = 0; i < HOLES; i++) { const o = this.up[i]; if (o && (o.t += dt) > o.stay + (o.hit ? .25 : 0)) this.up[i] = null; }
    if ((this.next -= dt) <= 0 && this.t < ROUND - .6) { this.next = this.rng.range(.62, .86) * (1 - k * .52); const free = this.up.map((o, i) => i).filter(i => !this.up[i] && i !== this.last); if (free.length) { const i = this.last = this.rng.pick(free), r = this.rng.next(); this.up[i] = { k: r < .17 ? 'cat' : r < .25 ? 'gold' : 'crab', t: 0, stay: (r < .25 && r >= .17 ? .75 : 1.15) * (1 - k * .36) }; } }
    if (this.t >= ROUND) { this.over = true; return { score: this.score, tickets: Math.ceil(this.score / 4) }; } return null;
  }
  tap(i) { const o = this.up[i]; if (this.over || !o || o.hit) return null; o.hit = true; o.stay = o.t + .12; const n = { crab: 1, gold: 3, cat: -3 }[o.k]; this.score = Math.max(0, this.score + n); if (n > 0) this.hits++; return { k: o.k, n }; }
}

// ---------- the hall ----------
export const SIDE = { k: 'stairs', name: 'Down the side', to: 'slot', x: 6.6, y: 2.6 }; // it is only there once you have asked
export function makeArcade(z, ch, FLOOR, WALLT, POOL) {
  z.tide = true; z.def = ARCADE; z.seed = 0; const W = 18, H = 13; for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) z.set(x, y, x === 0 || y === 0 ? WALLT : x < W && y < H ? FLOOR : 0);
  z.spawn = { x: 9, y: 10.6 }; z.exit = null; z.props = []; z.lights = []; const a = purse(ch);
  z.npcs = [['falls', 4.5, 1.8], ['claw', 9, 1.8], ['bell', 13.5, 1.8], ['crabs', 1.8, 6]].map(([m, x, y]) => ({ k: 'machine', m, name: MACHINES[m].name, x, y }));
  z.npcs.push({ k: 'counter', name: 'Prizes', x: 14.6, y: 7.2, n: a.toys.length }, { k: 'folk', who: 6, name: 'Winkle, who keeps the machines', x: 16.4, y: 7.6, look: { coat: '#7a4a8a', trim: '#ffd65a', skin: '#c98e66' } }, { k: 'stairs', name: 'Back to the pier', to: 'quay', x: 9, y: 12.2 });
  if (a.asked) z.npcs.push(SIDE);
  for (const n of z.npcs) if (n.k !== 'stairs') { z.set(n.x, n.y, POOL); if (n.k === 'machine') z.lights.push({ x: n.x + (n.y > 3 ? 1.4 : 0), y: n.y + (n.y > 3 ? 0 : 1.4), r: 4.2, k: 'glow2' }); } for (const x of [3, 4, 8, 9, 13]) z.set(x, 1, POOL); for (const [x, y] of [[13, 7], [15, 7]]) z.set(x, y, POOL);
  z.lights.push({ x: 9, y: 7, r: 6, k: 'lamp0' }, { x: 15, y: 8, r: 5, k: 'lamp0' }); z.props.push({ k: 'bulbs', x: 2, y: 11, v: 1 }, { k: 'ticket', x: 6.4, y: 5.2, v: 2 }, { k: 'ticket', x: 11.5, y: 9.2, v: 1 }, { k: 'luggage', x: 16.4, y: 10.8, v: 1 }); z.set(2, 11, POOL); z.set(16, 10, POOL);
  z.area = 190; return z;
}
