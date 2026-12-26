// Number Nine. A house of twenty-five rooms that will not keep still: in every room there is a crank, and it sends that room, and the
// whole row or column it stands in, one place along. What goes off one end comes back at the other. Five guests are sitting in the wrong
// rooms. Join a guest's room to the dining room by open doors and they walk to their dinner on their own. Five at the table, and the housekeeper comes.
// Which house it is, is in the zone's name. Whoever runs the monsters turns the cranks; the rest follow what they are told.
import { MONSTERS, UNIQUES, mobXp } from './data.js';
import { Rng, dist } from './rng.js';
import { makeItem, rollLoot } from './items.js';
import { today } from './jobs.js';
import { walkers } from './pike.js';
export const HOUSE_AFTER = 6, N = 5, PITCH = 8, EDGE = 3, HALL = 12, HOUSES = 8, SIDE = EDGE * 2 + N * PITCH + 1, COOL = 1.15;
const R = v => Math.round(v * 100) / 100, int = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0)), span = N * PITCH;
// Doors: 1 up (y less), 2 right (x more), 4 down, 8 left.
const STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const ROOMS = [
  ['The library', '#5a7a5a', ['shelf', 'shelf', 'desk']], ['The nursery', '#c98a5a', ['horse', 'bed', 'chest']], ['The pantry', '#a89a72', ['barrel', 'shelf', 'barrel']], ['The music room', '#7a5a8a', ['piano', 'harp', 'chair']], ['The bathroom', '#6fa8b0', ['tub', 'screen', 'basket']], ['The blue bedroom', '#5a7aa8', ['bed', 'clock', 'screen']],
  ['The study', '#8a5a4a', ['desk', 'globe', 'shelf']], ['The conservatory', '#6f9a5a', ['plant', 'plant', 'chair']], ['The laundry', '#8fa0a8', ['basket', 'basket', 'tub']], ['The armoury', '#7a4a52', ['armour', 'armour', 'chest']], ['The cloakroom', '#6a6a8a', ['coats', 'coats', 'basket']], ['The smoking room', '#9a6a3a', ['chair', 'globe', 'clock']],
];
export const GUESTS = [
  { name: 'Colonel Thrale', look: { coat: '#8f3d3a', trim: '#e2b64a', skin: '#d8a27c' }, sit: 'I know this house like the back of my hand. Is that my hand?', off: 'Aha! There was a door there. There was not one before.', lost: 'Halt. The corridor has gone.', at: 'I shall have the end seat. I always have the end seat.' },
  { name: 'Miss Pym', look: { coat: '#3f6f6a', trim: '#f0d9a6', skin: '#8a5a3c' }, sit: 'I have read every book in here. Three of them were menus.', off: 'Is that soup? I can smell soup.', lost: 'Now that is simply rude.', at: 'Good evening. Has anybody seen my shoes?' },
  { name: 'Canon Ede', look: { coat: '#2f3340', trim: '#f4efe0', skin: '#c98e66' }, sit: 'I went to wash my hands on Tuesday.', off: 'A way has been made.', lost: 'And a way has been taken away.', at: 'Shall I say something, or shall we just eat?' },
  { name: 'Great-Aunt Lettice', look: { coat: '#7a5a92', trim: '#e8dcf4', skin: '#d8a27c' }, sit: 'I am not lost. The room is lost. I am in it.', off: 'About time. Mind my feet.', lost: 'I felt that. Do not do that.', at: 'Who is carving? Not Rollo.' },
  { name: 'Young Rollo', look: { coat: '#4f7f4a', trim: '#ffe2a3', skin: '#a96f4b' }, sit: 'Do it again! It goes round and round!', off: 'I will race you!', lost: 'Ha! It moved!', at: 'Is there pudding first?' },
];
export const houseUniques = () => UNIQUES.filter(u => u.house);
export const houseOpen = ch => ch.quests.length >= HOUSE_AFTER;
export function safeHouse(v) { if (!v || typeof v !== 'object') return undefined; const o = { n: int(v.n, 9999), best: int(v.best, 999) }; return o.n ? o : undefined; }
export const houseToday = (day = today()) => { let h = 5; for (const c of day) h = h * 33 + c.charCodeAt(0) >>> 0; return h % HOUSES; };
export const houseId = (ch, day) => `house.${String(Math.max(16, Math.min(99, ch.lvl))).padStart(2, '0')}.${houseToday(day)}`;
export function houseDef(id) {
  const m = /^house\.(\d\d)\.([0-7])$/.exec(id), lvl = m && +m[1]; if (!m || lvl < 10) return null; const late = Math.max(0, Math.min(1, (lvl - 30) / 30));
  return { name: 'Number Nine', house: true, plan: +m[2], lvl, top: lvl + 1, set: 'nine', gen: 'arena', size: SIDE, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'Dinner is at eight. So is the library, some nights.', eff: { hp: R(1.5 - late * .6), dmg: R(1.25 - late * .4), spd: 1, packs: 1, rares: 1, bonus: 25 } };
}
// ---------- the plan of the house: which room is where, and which way its crank points ----------
export const rc = p => [p / N | 0, p % N], at = (r, c) => r * N + c;
export const corner = p => { const [r, c] = rc(p); return { x: EDGE + c * PITCH, y: EDGE + r * PITCH }; }, middle = p => { const q = corner(p); return { x: q.x + 4.5, y: q.y + 4.5 }; };
export const posOf = (x, y) => { const c = Math.floor((x - EDGE) / PITCH), r = Math.floor((y - EDGE) / PITCH); return r < 0 || c < 0 || r >= N || c >= N ? -1 : at(r, c); };
export function planOf(n) {
  for (let go = 0; ; go++) {
    const rng = new Rng(`house:${n}:${go}`), masks = [], T = m => ((m << 1) | (m >> 3)) & 15, spin = m => { for (let k = rng.int(0, 3); k; k--) m = T(m); return m; }; for (let i = 0; i < 24; i++) masks.push(spin(i < 6 ? 5 : i < 14 ? 3 : 7)); rng.shuffle(masks);
    const doors = []; for (let i = 0; i < 25; i++) doors.push(i === HALL ? 15 : masks[i < HALL ? i : i - 1]); const kinds = rng.shuffle([...ROOMS.map((_, i) => i), ...ROOMS.map((_, i) => i)]), kind = doors.map((_, i) => i === HALL ? -1 : kinds[i < HALL ? i : i - 1]);
    const home = rng.shuffle([0, 1, 3, 4, 5, 9, 15, 19, 20, 21, 23, 24]).slice(0, GUESTS.length), board = doors.map((_, i) => i), turns = doors.map(() => rng.int(0, 3)), o = { doors, kind, home, board, turns }, on = joined(o); if (on.size > 4 || on.size < 2 || home.some(h => on.has(h))) continue; return o;
  }
}
// Two rooms side by side are joined when both have a door on that side.
export function neighbour(o, p, d) { const [r, c] = rc(p), a = r + STEP[d][1], b = c + STEP[d][0]; if (a < 0 || b < 0 || a >= N || b >= N) return -1; const q = at(a, b); return o.doors[o.board[p]] >> d & 1 && o.doors[o.board[q]] >> (d + 2) % 4 & 1 ? q : -1; }
// Every place that can be walked to from a place, and the way back from each.
export function joined(o, from = HALL) { const back = new Map([[from, -1]]), l = [from]; for (const p of l) for (let d = 0; d < 4; d++) { const q = neighbour(o, p, d); if (q >= 0 && !back.has(q)) { back.set(q, p); l.push(q); } } return back; }
// The dining room never moves, so its own row only goes up and down and its own column only from side to side.
export function wayOf(o, p) { const [r, c] = rc(p), l = [0, 1, 2, 3].filter(d => d % 2 ? r !== 2 : c !== 2); return p === HALL || !l.length ? -1 : l[o.turns[o.board[p]] % l.length]; }
export const lineOf = (p, d) => { const [r, c] = rc(p); return Array.from({ length: N }, (_, i) => d % 2 ? at(r, i) : at(i, c)); };
export function slide(o, p) {
  const d = wayOf(o, p); if (d < 0) return null; const l = lineOf(p, d), k = d === 1 || d === 2 ? 1 : -1, board = [...o.board], turns = [...o.turns]; l.forEach((q, i) => { board[l[(i + k + N) % N]] = o.board[q]; }); turns[o.board[p]] = (turns[o.board[p]] + 1) % 12; return { ...o, board, turns, d, line: l };
}
// ---------- the place ----------
export const blocks = [[1, 7], [7, 1], [7, 7]], SEATS = [[2.2, 4.5], [3.4, 3.4], [5.6, 3.4], [6.8, 4.5], [4.5, 5.7]], STOOL = [2, 2];
export function lay(z, o, T, open = false) {
  const { FLOOR, WALL, POOL } = T; z.t.fill(0); z.propAt = new Set(); const put = (x, y, v) => z.set(x, y, v), a = EDGE, b = EDGE + span;
  for (let y = a; y <= b; y++) for (let x = a; x <= b; x++) put(x, y, (x - a) % PITCH && (y - a) % PITCH ? FLOOR : WALL); z.lights.length = 0;
  for (let p = 0; p < N * N; p++) { const q = corner(p), hall = p === HALL; for (const [d, x, y] of [[1, 8, 3], [2, 3, 8]]) if (neighbour(o, p, d) >= 0) for (let k = 0; k < 3; k++) put(q.x + x + (d === 2 ? k : 0), q.y + y + (d === 1 ? k : 0), FLOOR); if (open) continue; for (const [x, y] of hall ? [[3, 4], [4, 4], [5, 4]] : blocks) { put(q.x + x, q.y + y, POOL); z.propAt.add(q.x + x + (q.y + y) * z.w); } z.lights.push({ ...middle(p), r: hall ? 7 : 5, k: 'lamp1' }); }
  // For the housekeeper the house makes room: nine rooms are one.
  if (open) { const q = corner(6); for (let y = 1; y < PITCH * 3; y++) for (let x = 1; x < PITCH * 3; x++) put(q.x + x, q.y + y, FLOOR); for (const [x, y] of [[0, 0], [2, 0], [0, 2], [2, 2]]) { const e = middle(at(1 + y, 1 + x)); z.lights.push({ ...e, r: 7, k: 'lamp1' }); } z.lights.push({ ...middle(HALL), r: 9, k: 'lamp1' }); }
}
export function makeHouse(z, def, seed, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); z.T = { FLOOR, WALL, POOL }; z.plan = planOf(def.plan); lay(z, z.plan, z.T); const m = middle(HALL); z.spawn = { x: m.x, y: m.y + 2.2 }; z.bossAt = { x: m.x, y: m.y }; z.area = 900; return z;
}
const PH = ['find', 'grace', 'boss', 'won'], ABC = '0123456789abcdefghijklmnopqrstuvwxyz';
export class House {
  constructor(w) {
    this.w = w; this.o = { ...w.zone.plan }; this.n = 0; this.phase = 'find'; this.t = 0; this.cool = 0; this.been = 1 << HALL; this.dark = 9; this.words = null; this.told = 0; this.seen = false;
    this.guests = this.o.home.map((p, i) => ({ i, st: 0, ...this.stool(p), f: 0 })); w.seen?.fill(1); if (!w.ch.tips.house) w.after(2.6, () => { if (w.house !== this) return; w.ch.tips.house = 1; w.say('Five guests, five wrong rooms. Turn the cranks until a way of open doors leads them here', 'chat'); }); w.after(1, () => { if (w.house === this) this.say(this.guests[3], GUESTS[3].sit); });
  }
  stool(p) { const q = corner(p); return { x: q.x + STOOL[0], y: q.y + STOOL[1] }; }
  seat(i) { const q = corner(HALL); return { x: q.x + SEATS[i][0], y: q.y + SEATS[i][1] }; }
  get lvl() { return this.w.zone.def.lvl; }
  get here() { return posOf(this.w.me.x, this.w.me.y); }
  get sat() { return this.guests.filter(g => g.st === 2).length; }
  get live() { return [...this.w.mobs.values()].filter(m => m.add && !m.dead); }
  get folk() { const w = this.w; return [...(w.me.dead ? [] : [w.me]), ...w.inZone().filter(p => p.fresh && !p.dead)]; }
  name(p) { const k = this.o.kind[this.o.board[p]]; return k === undefined || k < 0 ? 'The dining room' : ROOMS[k][0]; }
  say(g, text) { this.words = { g: g.i, text, t: this.w.time }; }
  near() { const { me } = this.w, p = this.here; if (me.dead || this.phase !== 'find' || p < 0 || p === HALL) return null; const m = middle(p); return dist(me.x, me.y, m.x, m.y) < 1.5 && this.cool <= 0 ? { k: 'house', p, label: wayOf(this.o, p) % 2 ? 'Send this row along' : 'Send this column along' } : null; }
  use(n) { this.ask('c', this.o.board[n.p]); }
  ask(...m) { m = ['nh', ...m]; if (this.w.owner) this.act(m); else this.w.send(m); }
  act(m) { const w = this.w; if (!w.owner || m[1] !== 'c' || this.phase !== 'find' || this.cool > 0) return; const p = this.o.board.indexOf(m[2]); if (p < 0 || p === HALL) return; this.push(p); if (this.n > 3 && Math.random() < .3) { const q = middle(p); w.after(.7, () => { if (w.house === this && this.phase === 'find') this.spawn(2, this.o.board.indexOf(m[2]), q); }); } }
  heard(m) { this.act(m); }
  // The house moves. Everything in the row goes with it, on every screen.
  push(p) {
    const w = this.w, z = w.zone, o = slide(this.o, p); if (!o) return; this.o = o; this.n++; this.cool = COOL; this.dark = 0; const [r, c] = rc(p), flat = o.d % 2, k = (o.d === 1 || o.d === 2 ? 1 : -1) * PITCH, lo = EDGE + (flat ? r : c) * PITCH;
    const go = q => { const a = flat ? q.y : q.x; if (a < lo || a >= lo + PITCH) return false; let v = (flat ? q.x : q.y) + k; if (v >= EDGE + span) v -= span; if (v < EDGE) v += span; if (flat) q.x = v; else q.y = v; return true; };
    lay(z, o, z.T); const mine = go(w.me); for (const g of this.guests) if (g.st < 2) go(g); if (w.owner) for (const m of w.mobs.values()) { if (go(m)) { m.act = m.dash = null; } if (!z.free(m.x, m.y, .25)) Object.assign(m, z.nearestFree(m.x, m.y)); } for (const l of [w.ground, w.fields, w.lamps]) for (const q of l || []) go(q); if (w.shots) w.shots.length = 0;
    if (mine) { w.me.dash = null; w.fx.push({ t: 'jump' }); } this.tidy(); w.fx.push({ t: 'rebuild' }, { t: 'quake', v: 7 }, { t: 'sfx', k: 'shift' }); const on = joined(o); for (const g of this.guests) { if (g.st === 1 && !on.has(posOf(g.x, g.y))) { g.st = 0; this.say(g, GUESTS[g.i].lost); } }
  }
  tidy() { const w = this.w, z = w.zone, me = w.me; if (!z.free(me.x, me.y, .25)) { const q = z.nearestFree(me.x, me.y); me.x = q.x; me.y = q.y; } }
  pool() { const all = walkers(this.lvl), rng = new Rng(`house:${this.w.zone.id}:${this.been}`), l = all.filter(t => MONSTERS[t].hp < 2.4); return [rng.pick(l), rng.pick(l), rng.pick(all)]; }
  spawn(n, p, away = this.w.me) { const w = this.w, z = w.zone, c = corner(p), types = this.pool(); if (p < 0) return; n = Math.round(n * (1 + w.inZone().filter(q => q.fresh).length * .5)); for (let i = 0; i < n && this.live.length < 26; i++) { let best = null; for (let k = 0; k < 24; k++) { const x = c.x + 1.6 + Math.random() * 5.8, y = c.y + 1.6 + Math.random() * 5.8; if (!z.free(x, y, .4)) continue; const d = dist(x, y, away.x, away.y); if (!best || d > best.d) best = { x, y, d }; if (d > 3.4) break; } if (best) w.summon(types[i % types.length], best.x, best.y, this.lvl + (this.sat > 2 ? 1 : 0), n > 3 && i === n - 1 && Math.random() < .25 ? 2 : i % 6 === 5 ? 1 : 0); } }
  fell(m) { if (this.w.owner && m.def.boss && this.phase === 'boss') this.done = true; }
  step(dt) {
    const w = this.w, z = w.zone; this.dark += dt; this.cool -= dt; this.t += dt; if (this.phase === 'won') return; const m = middle(HALL); z.spawn.x = m.x; z.spawn.y = m.y + 2.2;
    if (this.phase === 'find') { const on = joined(this.o); for (const g of this.guests) this.walk(g, on, dt); if (!w.owner) return;
      for (const q of this.folk) { const p = posOf(q.x, q.y); if (p < 0) continue; const id = this.o.board[p], e = middle(p); if (this.been >> id & 1 || Math.abs(q.x - e.x) > 3.4 || Math.abs(q.y - e.y) > 3.4) continue; this.been |= 1 << id; this.spawn(4 + (this.sat > 1) + (this.sat > 3), p, q); }
      if (this.sat === GUESTS.length) { this.phase = 'grace'; this.t = 0; this.say(this.guests[2], 'For what we are about to receive.'); w.fx.push({ t: 'sfx', k: 'peal' }); } return; }
    if (this.phase === 'grace') { if (this.t > 2.6) this.open(); return; }
    if (this.phase === 'boss' && w.owner) { if (!this.seen && this.t > 1.1) { this.seen = true; w.summon('latch', m.x - 3.6, m.y - 3.6, this.lvl + 1, 3); } else if (this.done || this.seen && this.t > 3 && !this.live.some(q => q.def.boss)) this.end(); }
  }
  // Along the open doors to the table, from middle to middle.
  walk(g, on, dt) {
    if (g.st === 2) return; const w = this.w, p = posOf(g.x, g.y); g.go = false; if (!on.has(p)) { g.st = 0; return; } if (!g.st) { g.st = 1; this.say(g, GUESTS[g.i].off); w.fx.push({ t: 'sfx', k: 'ping' }); }
    const next = on.get(p), a = middle(p), to = p === HALL ? this.seat(g.i) : middle(next), off = next >= 0 && (to.x === a.x ? Math.abs(g.x - a.x) > .15 : Math.abs(g.y - a.y) > .15) ? a : to, d = dist(g.x, g.y, off.x, off.y), v = 2.5 * dt; g.go = true; g.f = off.x - g.x - (off.y - g.y); if (d <= v) { g.x = off.x; g.y = off.y; if (p === HALL) this.sitDown(g); } else { g.x += (off.x - g.x) / d * v; g.y += (off.y - g.y) / d * v; }
  }
  sitDown(g) { if (g.st === 2) return; const w = this.w; g.st = 2; g.go = false; Object.assign(g, this.seat(g.i)); this.say(g, GUESTS[g.i].at); w.fx.push({ t: 'sfx', k: 'shrine' }); if (w.me.dead) return; w.say(`${GUESTS[g.i].name} is at the table. ${this.sat} of ${GUESTS.length}`, 'good'); w.xp(mobXp(this.lvl) * (6 + this.sat * 2), this.lvl); w.drop([{ k: 'salt', n: 20 + this.lvl * 2 }, ...rollLoot({ lvl: this.lvl + 1, rank: this.sat > 3 ? 2 : 1, rarity: w.st.rarity, bonus: 20 + this.sat * 8 })], w.me.x + .7, w.me.y + .7); }
  open() { const w = this.w, z = w.zone; this.phase = 'boss'; this.t = 0; this.dark = 0; this.seen = false; lay(z, this.o, z.T, true); if (w.owner) for (const m of this.live) { m.dead = m.gone = true; m.hp = 0; } const c = middle(HALL), me = w.me; if (Math.abs(me.x - c.x) > 11 || Math.abs(me.y - c.y) > 11 || !z.free(me.x, me.y, .3)) { const q = z.nearestFree(c.x, c.y + 4); me.x = q.x; me.y = q.y; me.dash = null; w.fx.push({ t: 'jump' }); } for (const g of w.ground || []) if (Math.abs(g.x - c.x) > 11 || Math.abs(g.y - c.y) > 11) { const a = Math.random() * 6.28; Object.assign(g, z.nearestFree(c.x + Math.cos(a) * 5, c.y + Math.sin(a) * 5)); } w.fx.push({ t: 'rebuild' }, { t: 'quake', v: 12 }, { t: 'sfx', k: 'shift' }); w.say('The house makes room', 'good'); }
  end() {
    if (this.phase === 'won') return; const w = this.w, ch = w.ch, c = middle(HALL); this.phase = 'won'; w.bossDead = true; w.zone.exit = { ...w.zone.nearestFree(c.x, c.y - 4) }; const r = ch.house ||= { n: 0, best: 0 }, first = !r.n; r.n = Math.min(9999, r.n + 1); if (!r.best || this.n < r.best) r.best = Math.max(1, this.n); this.say(this.guests[4], 'She forgot the pudding.');
    for (const m of this.live) { m.dead = m.gone = true; m.hp = 0; } w.say(`Dinner is served. The house moved ${this.n} times`, 'good'); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' }); if (w.me.dead) return; const neat = this.n <= 10 ? 2 : this.n <= 18 ? 1 : 0; w.xp(mobXp(this.lvl) * (22 + neat * 5), this.lvl);
    const out = [{ k: 'salt', n: 180 + this.lvl * 12 + neat * 90 }]; for (const rank of [[2, 2], [3, 2], [3, 2, 2]][neat]) out.push(...rollLoot({ lvl: this.lvl + 1, rank, rarity: w.st.rarity + neat * 30, bonus: 50 + neat * 15 })); if (first || Math.random() < .2 + neat * .12) out.push(this.prize()); const p = w.zone.nearestFree(c.x + 2, c.y + 2); w.drop(out, p.x, p.y);
  }
  prize() { const w = this.w, all = houseUniques(), left = all.filter(u => !w.ch.found.includes(u.id)), l = left.length ? left : all; return { k: 'item', item: makeItem({ lvl: this.lvl + 1, rar: 3, unique: l[Math.random() * l.length | 0].id }) }; }
  // ---------- keeping a party in step ----------
  get state() { return [PH.indexOf(this.phase), this.n, this.o.board.map(b => ABC[b]).join(''), this.o.turns.map(b => ABC[b]).join(''), this.been, Math.round(this.t * 10), this.lastP ?? -1, ...this.guests.flatMap(g => [g.st, Math.round(g.x * 10), Math.round(g.y * 10)])]; }
  follow(s) {
    if (!Array.isArray(s) || s.length !== 7 + GUESTS.length * 3 || !PH[s[0]] || this.phase === 'won') return; const w = this.w, ph = PH[s[0]], read = (v, hi) => typeof v === 'string' && v.length === 25 ? [...v].map(c => ABC.indexOf(c)).filter(n => n >= 0 && n < hi) : [], board = read(s[2], 25), turns = read(s[3], 12); if (new Set(board).size !== 25 || turns.length !== 25 || board[HALL] !== HALL || !s.slice(4).every(Number.isFinite)) return;
    if (this.phase === 'find' && s[1] !== this.n) { let hit = false; if (s[1] === this.n + 1) for (let p = 0; p < 25 && !hit; p++) { const q = slide(this.o, p); if (q && q.board.join() === board.join() && q.turns.join() === turns.join()) { this.push(p); hit = true; } } if (!hit) { this.o = { ...this.o, board, turns }; this.n = int(s[1], 9999); lay(w.zone, this.o, w.zone.T); this.tidy(); this.dark = 0; w.fx.push({ t: 'rebuild' }); } }
    this.been = s[4]; this.guests.forEach((g, i) => { const [st, x, y] = s.slice(7 + i * 3, 10 + i * 3); if (st === 2 && g.st !== 2) this.sitDown(g); else if (st !== 2 && g.st !== 2 && dist(g.x, g.y, x / 10, y / 10) > 1.2) { g.x = x / 10; g.y = y / 10; } });
    if (ph !== 'find' && this.phase === 'find') { this.phase = 'grace'; this.t = 0; } if ((ph === 'boss' || ph === 'won') && this.phase !== 'boss') this.open(); if (ph === 'won') this.end();
  }
}
