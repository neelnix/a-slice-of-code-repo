// The snail's house. A runaway snail that did not get away now and then leaves its shell lying there, with the door open, and inside is
// everything it ever ran off with, all the way round to the middle. The shell is closing. Whatever is in your bag when it does is yours.
import { Rng, dist, hash } from './rng.js'; import { rollLoot } from './items.js'; import { Under, climbOut } from './under.js';
export const OPEN = 42, PILES = 26, ODDS_SHELL = .34, MID = 17, TURNS_IN = 2.5, PITCH = 4.3, INNER = 3; const TAU = Math.PI * 2, OUT = INNER + PITCH * TURNS_IN;
/** Where you are after going a share k of the way round, from the door (0) to the middle (1). */
export const coil = k => { const a = (1 - k) * TURNS_IN * TAU + .6, r = INNER + PITCH * TURNS_IN * (1 - k); return { x: MID + Math.cos(a) * r, y: MID + Math.sin(a) * r }; };
/** The same answer for everybody who was there, and the first one you ever catch always has a door. */
export const leavesShell = (w, m) => m.def.treasure && !m.add && !w.zone.def.dive && !w.zone.def.under && !w.zone.def.town && /^([a-z]+(\+\d{1,2})?|high\d{1,2})$/.test(w.zone.id) && w.zone.def.lvl > 2 && (!w.ch.tally?.hoard || new Rng(hash(`shell${w.zone.seed}.${m.id}`)).chance(ODDS_SHELL));
export function leaveShell(w, m) {
  if (!leavesShell(w, m)) return false; const z = w.zone, p = z.nearestFree(m.x, m.y, .6); (z.finds ||= []).push({ id: z.finds.length, k: 'hatch', x: p.x, y: p.y, room: 'shell', shell: true }); w.fx.push({ t: 'sfx', k: 'unique' }, { t: 'ring', x: p.x, y: p.y, r: 2.6, el: 'holy', heavy: true });
  w.after(.8, () => w.say('It has left its shell, and the door is open', 'good')); return true;
}
export function makeHoard(z, def, seed, FLOOR, WALL, VOID, POOL) {
  const rng = new Rng(`hoard:${seed}`); z.def = def; z.seed = seed; Object.assign(z, { mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], exit: null, piles: [] });
  const disc = (p, r) => { for (let y = Math.floor(p.y - r); y <= p.y + r; y++) for (let x = Math.floor(p.x - r); x <= p.x + r; x++) if (x > 0 && y > 0 && x < z.w - 1 && y < z.h - 1 && Math.hypot(x + .5 - p.x, y + .5 - p.y) < r) z.set(x, y, FLOOR); };
  for (let i = 0; i <= 400; i++) disc(coil(i / 400), 1.42); disc({ x: MID, y: MID }, 2.7);
  for (let y = 1; y < z.h - 1; y++) for (let x = 1; x < z.w - 1; x++) if (z.at(x, y) === VOID) { let n = false; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (z.at(x + i, y + j) === FLOOR) n = true; if (n) z.t[x + y * z.w] = WALL; }
  const door = coil(.012), up = coil(0); z.spawn = z.nearestFree(coil(.05).x, coil(.05).y, .3); z.bossAt = { x: MID, y: MID }; z.area = 200;
  for (let i = 0; i < PILES; i++) { const c = coil(.1 + .86 * i / PILES), p = z.nearestFree(c.x + rng.range(-.55, .55), c.y + rng.range(-.55, .55), .35); z.piles.push({ x: p.x, y: p.y, v: i % 6 === 5 ? 2 : rng.chance(.3) ? 1 : 0 }); }
  for (let i = 0; i < 16; i++) { const k = rng.range(.08, .95), c = coil(k), d = Math.hypot(c.x - MID, c.y - MID) || 1, s = rng.chance(.5) ? 1.05 : -1.05, p = { x: c.x + (c.x - MID) / d * s, y: c.y + (c.y - MID) / d * s }; if (z.free(p.x, p.y, .3) && z.piles.every(o => dist(o.x, o.y, p.x, p.y) > .9)) z.smash.push({ id: z.smash.length, k: rng.pick(['jar', 'pod', 'urn']), v: rng.pick([5, 6, 7]), x: p.x, y: p.y }); }
  z.lights.push({ x: MID, y: MID, r: 6 }); for (let i = 0; i < 9; i++) z.lights.push({ ...coil(i / 9), r: 5 }); z.npcs.push({ k: 'ladder', name: 'Out', x: up.x, y: up.y }); void door; void POOL; return z;
}
export class Hoard extends Under {
  constructor(w) { super(w); this.left = OPEN; this.taken = 0; this.said = 0; this.pop = 0; }
  get goal() { return this.left > 0 ? `It is closing. ${Math.ceil(this.left)}` : ''; }
  near() { return this.phase !== 'over' && dist(this.w.me.x, this.w.me.y, MID, MID) < 1.7 ? { k: 'under', label: 'Open the biggest one' } : null; }
  use() { if (this.phase !== 'over') this.win(); }
  heard() {} finish() {}
  win() {
    if (this.phase === 'over') return; this.phase = 'over'; this.done = true; const { w } = this, lvl = this.z.def.lvl + 1, at = { x: MID, y: MID }; for (const rank of [2, 2, 1]) w.drop(rollLoot({ lvl, rank, rarity: w.st.rarity + 20, bonus: 80 }), at.x, at.y); w.drop([{ k: 'salt', n: Math.round(20 + lvl * 8) }], at.x, at.y); w.fx.push({ t: 'sfx', k: 'unique' }, { t: 'ring', ...at, r: 3, el: 'heal', heavy: true }, { t: 'save' });
  }
  step(dt) {
    const { w, z } = this, m = w.me; this.t += dt; if (!this.in) { this.in = true; const t = w.ch.tally ||= {}; t.hoard = (t.hoard || 0) + 1; w.after(1, () => w.say('Everything it ever ran off with. Be quick, it is closing', 'good')); }
    if (this.pop) return; this.left -= dt; for (const p of z.piles) if (!p.got && dist(p.x, p.y, m.x, m.y) < .95) this.grab(p);
    const n = Math.ceil(this.left); if (n <= 10 && n > 0 && n !== this.said) { this.said = n; w.fx.push({ t: 'sfx', k: 'click' }, { t: 'shake', v: .06 + (10 - n) * .025 }); if (n === 10) w.say('Ten seconds', 'bad'); }
    if (this.left <= 0) { this.pop = 1; w.fx.push({ t: 'sfx', k: 'gulp' }); if (m.dead) return; climbOut(w); w.fx.push({ t: 'ring', x: w.me.x, y: w.me.y, r: 2, el: 'heal', heavy: true }); w.after(.6, () => w.say(this.taken === PILES && this.done ? 'And shut. You left it nothing at all' : 'And shut. It will never miss it', 'good')); }
  }
  grab(p) { const w = this.w, lvl = this.z.def.lvl; p.got = true; this.taken++; w.fx.push({ t: 'sfx', k: p.v === 2 ? 'rare' : 'pick' }, { t: 'pop', x: p.x, y: p.y, el: 'holy', r: .7 }); w.drop([{ k: 'salt', n: Math.round((2 + lvl * .9) * (p.v === 1 ? 2 : 1)) }], p.x, p.y); if (p.v === 2) w.drop(rollLoot({ lvl: lvl + 1, rank: 1, rarity: w.st.rarity + 30, bonus: 40 }), p.x, p.y); }
}
