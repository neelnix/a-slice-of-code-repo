// Under the floor. Most places have a hatch somewhere, about half the time you look, and under each one is a single room
// somebody made for a reason. Eight rooms, each with its own rule, none longer than two minutes. The room fits in its id,
// under.<kind>.<level>.<the place above>, so a friend can climb down after you. What you do in it is your own, except
// monsters and lamps, which are everybody's.
import { MONSTERS, ZONES, ZONE_ORDER } from './data.js';
import { Rng, dist } from './rng.js';
import { rollLoot, makeItem } from './items.js';
export const ROOMS = {
  count: { name: 'The Counting House', blurb: 'Three chests and a liar.', goal: 'Read the board, then the chests', perfect: 'Three out of three', hint: 'The board says how many labels are true. The rest is arithmetic.' },
  steam: { name: 'The Boiler Walk', blurb: 'Mind the pipes.', goal: 'Reach the chest between the jets', perfect: 'Not one scald', hint: 'They hiss before they blow.' },
  dark: { name: 'The Lamp Store', blurb: 'Five lamps, no matches, company.', goal: 'Light the five lamps', perfect: 'All five without falling', hint: 'Whatever lives there does not like the light.' },
  boards: { name: 'The Rotten Floor', blurb: 'Each board will take you once.', goal: 'Cross without falling through', perfect: 'Across in one go with all five pearls', hint: 'Pale boards go sooner. Plan the way back out of every corner.' },
  shadow: { name: 'The Second You', blurb: 'It does what you did.', goal: 'Pick up the pearls and keep moving', perfect: 'It never touched you', hint: 'It walks where you walked, a moment later. Do not cross your own path.' },
  larder: { name: 'The Larder', blurb: 'Everybody has eaten. Everybody is asleep.', goal: 'Take the ham and wake nobody', perfect: 'Nobody stirred', hint: 'They hear about one step away.' },
  model: { name: 'The Model Room', blurb: 'Somebody built the whole coast, to scale.', goal: 'Be very large', perfect: 'Every last house', hint: 'There is no hint. You are a giant.' },
  dance: { name: 'The Ballroom', blurb: 'The floor calls the steps.', goal: 'Stand on the tile it calls', perfect: 'Not one wrong step', hint: 'Go by the shape. It gets faster.' },
};
export const ROOM_IDS = Object.keys(ROOMS), PEARLS = 5, COINS = 12, STEPS = 8, LAMPS = 5, SLIPS = 3;
const HOLDS = ZONE_ORDER.filter(z => ZONES[z] && !ZONES[z].town && ZONES[z].gen !== 'arena' && ZONES[z].lvl >= 3);
export const roomUnder = zone => { const i = HOLDS.indexOf(zone); return i < 0 ? null : ROOM_IDS[i % ROOM_IDS.length]; };
export const placesOver = k => HOLDS.filter(z => roomUnder(z) === k);
const plain = def => !!def && !def.town && !def.race && !def.jar && !def.watch && !def.whale && !def.sail && !def.ring && !def.fall && !def.deep && !def.under && def.gen !== 'arena';
export function underDef(id, zoneDef) {
  const sh = /^under\.shell\.([1-9]\d?)\.([a-z]+(?:\+\d{1,2})?|high\d{1,2})$/.exec(id); if (sh) { const up = zoneDef(sh[2]); return plain(up) ? { name: 'The Snail\'s House', blurb: 'So that is where it all went.', under: 'shell', hoard: true, up: sh[2], lvl: +sh[1], top: +sh[1], set: 'glass', gen: 'under', size: 34, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', eff: { hp: 1, dmg: 1, spd: 1, packs: 1, rares: 1, bonus: 25 } } : null; }
  const m = /^under\.([a-z]+)\.([1-9]\d?)\.([a-z]+(?:\+\d{1,2})?|high\d{1,2})$/.exec(id); if (!m || !Object.hasOwn(ROOMS, m[1])) return null; const up = zoneDef(m[3]); if (!plain(up)) return null; const src = ZONES[up.base || m[3]], k = m[1], r = ROOMS[k];
  const eff = { hp: 1, dmg: 1, spd: 1, packs: 1, rares: 1, bonus: 25, dark: k === 'dark', ...(k === 'model' ? { hp: .17, dmg: .45, scale: .45, xp: .35 } : {}) };
  return { name: r.name, blurb: r.blurb, under: k, up: m[3], lvl: +m[2], top: +m[2], set: src.set, gen: 'under', size: 34, packs: 0, mobs: src.mobs, boss: null, next: null, prev: 'quay', eff };
}
// ---------- the hatch ----------
export function placeHatch(z, def, seed, tiles) {
  if (!plain(def) || !tiles.length || !z.finds) return; const k = roomUnder(def.base || z.id), rng = new Rng(`hatch:${z.id}:${seed}`); if (!k || !rng.chance(.55)) return;
  const reach = z.flood(z.spawn.x, z.spawn.y), away = (x, y, l, d) => l.every(o => dist(x, y, o.x, o.y) > d), all = [...z.chests, ...z.shrines, ...z.finds, ...(z.scenes || []), ...(z.scenes || []).filter(s => s.gx).map(s => ({ x: s.gx, y: s.gy }))];
  for (const gap of [4.5, 3]) for (let i = 0; i < 150; i++) { const c = rng.pick(tiles), x = c % z.w + .5, y = (c / z.w | 0) + .5; if (reach[c] < 0 || !z.free(x, y, .6) || !z.free(x + 1, y + 1, .4) || !away(x, y, [z.spawn, z.bossAt], 12) || !away(x, y, all, gap)) continue; z.finds.push({ id: z.finds.length, k: 'hatch', x, y, room: k }); return; }
}
export const hatchId = (w, f) => `under.${f.room}.${Math.min(99, Math.max(3, w.zone.def.lvl + 1))}.${w.zone.id}`;
export function goDown(w, f) { const key = w.zone.id + ':' + w.zone.seed, id = hatchId(w, f), p = { x: w.me.x, y: w.me.y }; w.fx.push({ t: 'sfx', k: 'chest' }); w.minions = []; if (f.shell) f.gone = true; w.enter(id); w.hatch = { key, ...p }; }
export function climbOut(w) { const up = w.zone.def.up, h = w.hatch; w.fx.push({ t: 'sfx', k: 'chest' }); w.minions = []; w.enter(up, { resume: true }); if (h && w.zone.id + ':' + w.zone.seed === h.key) Object.assign(w.me, w.zone.nearestFree(h.x, h.y)); }
export function shutHatch(w) { const f = w.zone.finds?.find(f => f.k === 'hatch'); if (f && w.emptied?.has(w.zone.id + ':' + w.zone.seed)) f.done = true; }
// ---------- the rooms ----------
const FIELD = { x: 12, y: 10, w: 9, h: 11 }, ROWS = [25, 22.4, 19.8, 17.2, 14.6, 12, 9.4], BEAT = 2.3, HISS = .55, BLOW = .8, BALL = { x: 11, y: 10, n: 11 };
export const field = FIELD, jets = ROWS, ball = BALL;
export function makeUnder(z, def, seed, FLOOR, WALL, VOID, POOL) {
  const k = def.under, rng = new Rng(`under:${k}:${seed}`), box = (x0, y0, x1, y1, t = FLOOR) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) z.set(x, y, t); };
  z.def = def; z.seed = seed; Object.assign(z, { mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], exit: null }); let at = { x: 17, y: 26 }, prize = { x: 17, y: 8 }; const put = (type, x, y, rar = 0, extra) => { const p = z.nearestFree(x, y, .3); z.mobs.push({ id: z.mobs.length, type, x: p.x, y: p.y, rar, lvl: def.lvl, ...extra }); };
  const disc = r => { for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (Math.hypot(x + .5 - 17, y + .5 - 17) < r) z.set(x, y, FLOOR); };
  if (k === 'count') { box(10, 10, 24, 24); at = { x: 21.5, y: 21.5 }; prize = { x: 16, y: 16 }; }
  if (k === 'boards') { box(11, 21, 22, 26); box(FIELD.x, FIELD.y, FIELD.x + FIELD.w, FIELD.y + FIELD.h); box(12, 5, 21, 10); at = { x: 16.5, y: 24.2 }; prize = { x: 16.5, y: 7 }; { const [b, on] = layBoards(rng); z.boards = b; z.reach = on; } z.pearls = []; const ok = []; for (let i = 0; i < z.boards.length; i++) if (z.boards[i] !== 1 && z.reach[i]) ok.push(i); for (const c of rng.shuffle(ok)) { const p = { x: FIELD.x + c % FIELD.w + .5, y: FIELD.y + (c / FIELD.w | 0) + .5 }; if (z.pearls.length < PEARLS && z.pearls.every(o => dist(o.x, o.y, p.x, p.y) > 2.6)) z.pearls.push(p); } }
  if (k === 'steam') { box(14, 5, 19, 30); at = { x: 16.5, y: 28.4 }; prize = { x: 16.5, y: 6.6 }; z.jets = ROWS.map((y, i) => ({ y, k: i < 2 ? 0 : rng.int(0, 2), off: rng.range(0, BEAT) })); }
  if (k === 'dark') {
    const c = [], S = 9; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { c.push({ x: 3 + x * 10, y: 3 + y * 10 }); box(3 + x * 10, 3 + y * 10, 3 + x * 10 + S, 3 + y * 10 + S); } const seen = new Set([8]), doors = [], open = (a, b) => { const p = c[a], q = c[b]; if (p.y === q.y) box(Math.max(p.x, q.x) - 1, p.y + 3, Math.max(p.x, q.x), p.y + 6); else box(p.x + 3, Math.max(p.y, q.y) - 1, p.x + 6, Math.max(p.y, q.y)); };
    const near = a => [a % 3 ? a - 1 : -1, a % 3 < 2 ? a + 1 : -1, a - 3, a + 3].filter(b => b >= 0 && b < 9); while (seen.size < 9) { const a = rng.pick([...seen]), b = rng.pick(near(a)); if (!seen.has(b)) { seen.add(b); doors.push(a * 9 + b); open(a, b); } } for (let i = 0; i < 2; i++) { const a = rng.int(0, 8); open(a, rng.pick(near(a))); }
    at = { x: 27.5, y: 27.5 }; prize = { x: 27.5, y: 25 }; const rooms = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]); z.lampsAt = rooms.slice(0, LAMPS).map(i => ({ x: c[i].x + 4.5, y: c[i].y + 4.5, lit: false })); rooms.forEach((i, n) => { if (i === 7 && n > 3 || i === 5 && n > 3) return; const type = rng.pick(def.mobs), many = MONSTERS[type].hp > 1.8 ? 2 : 4; for (let j = 0; j < many; j++) put(type, c[i].x + rng.range(1.5, 7.5), c[i].y + rng.range(1.5, 7.5), n === 0 && !j ? 1 : 0, { pk: n }); });
  }
  if (k === 'shadow') { box(10, 10, 24, 24); for (const [x, y] of [[13, 13], [20, 13], [13, 20], [20, 20]]) z.set(x, y, WALL); at = { x: 17, y: 22 }; prize = { x: 17, y: 17 }; z.order = Array.from({ length: 90 }, () => ({ x: rng.int(11, 22) + .5, y: rng.int(11, 22) + .5 })); }
  if (k === 'larder') {
    box(11, 6, 23, 28); at = { x: 17, y: 26.6 }; prize = { x: 17, y: 7.8 }; let l; for (let t = 0; t < 60; t++) { l = []; for (let i = 0; i < 300 && l.length < 15; i++) { const p = { x: rng.range(12, 22), y: rng.range(10.5, 23.5) }; if (l.every(o => dist(o.x, o.y, p.x, p.y) > 2.5)) l.push(p); } if (l.length > 11 && threads(z, l, at, prize, 1.5)) break; } while (!threads(z, l, at, prize, 1.5)) l.pop();
    for (const p of l) put(rng.pick(def.mobs), p.x, p.y, 0, { habit: 'nap', near: 1.12 });
  }
  if (k === 'model') { disc(11.6); at = { x: 17, y: 26.5 }; prize = { x: 17, y: 17 }; z.houses = []; for (let i = 0; i < 400 && z.houses.length < 24; i++) { const a = rng.range(0, 6.283), r = rng.range(1, 9.8), p = { x: 17 + Math.cos(a) * r, y: 17 + Math.sin(a) * r, v: rng.int(0, 5) }; if (dist(p.x, p.y, at.x, at.y) > 3.5 && z.houses.every(o => dist(o.x, o.y, p.x, p.y) > 1.15)) z.houses.push(p); } for (let i = 0; i < 9; i++) { const type = rng.pick(def.mobs), a = i * .698 + 2.2, r = rng.range(3.5, 9); for (let j = 0; j < 6; j++) put(type, 17 + Math.cos(a) * r + rng.range(-1.2, 1.2), 15.5 + Math.sin(a) * r * .8 + rng.range(-1.2, 1.2), 0, { pk: i }); } }
  if (k === 'dance') { box(10, 9, 23, 26); at = { x: 16.5, y: 24.4 }; prize = { x: 16.5, y: 22.4 }; }
  for (let y = 1; y < z.h - 1; y++) for (let x = 1; x < z.w - 1; x++) if (z.at(x, y) === VOID) { let n = false; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (z.at(x + i, y + j) === FLOOR) n = true; if (n) z.t[x + y * z.w] = WALL; }
  z.spawn = at; z.bossAt = prize; z.area = 200; z.lights.push({ x: at.x, y: at.y, r: 5 }); if (k !== 'dark') z.lights.push({ x: prize.x, y: prize.y, r: 6.5 }, { x: 17, y: 17, r: 9 }); if (k === 'steam') for (const y of [10.6, 13.4, 21]) z.lights.push({ x: 16.5, y, r: 5 });
  const up = k === 'count' ? { x: at.x + 1.3, y: at.y + 1.3 } : k === 'dark' ? { x: 29.6, y: 29.6 } : k === 'shadow' ? { x: 22.6, y: 22.6 } : { x: at.x + (k === 'model' ? 0 : 2), y: at.y + (k === 'model' ? 1 : .4) };
  z.npcs.push({ k: 'ladder', name: 'Back up', ...up }); z.set(up.x, up.y, POOL); return z;
}
// Can somebody get from one end to the other without coming this close to any of them?
export function threads(z, l, a, b, gap) { const ok = new Set(), key = (x, y) => x * 100 + y; const q = [[Math.round(a.x * 2), Math.round(a.y * 2)]]; ok.add(key(...q[0])); while (q.length) { const [x, y] = q.pop(); if (Math.hypot(x / 2 - b.x, y / 2 - b.y) < 1) return true; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j; if (ok.has(key(X, Y)) || !z.free(X / 2, Y / 2, .3) || l.some(o => dist(o.x, o.y, X / 2, Y / 2) < gap)) continue; ok.add(key(X, Y)); q.push([X, Y]); } } return false; }
// 0 sound, 1 missing, 2 pale (goes sooner).
function layBoards(rng) { const { w, h } = FIELD; for (;;) { const b = Array.from({ length: w * h }, () => rng.chance(.2) ? 1 : rng.chance(.28) ? 2 : 0), on = b.map(() => false), q = []; for (let x = 0; x < w; x++) if (b[x + (h - 1) * w] !== 1) { on[x + (h - 1) * w] = true; q.push(x + (h - 1) * w); } while (q.length) { const c = q.pop(), x = c % w; for (const n of [x ? c - 1 : -1, x < w - 1 ? c + 1 : -1, c - w, c + w]) if (n >= 0 && n < w * h && !on[n] && b[n] !== 1) { on[n] = true; q.push(n); } } if (on.slice(0, w).filter(Boolean).length > 2 && on.filter(Boolean).length > 62) return [b, on]; } }
export const jetAt = (j, t) => { const u = (t + j.off) % BEAT; return u < BLOW ? 2 : u > BEAT - HISS ? 1 : 0; }; // 2 blowing, 1 about to
export const jetSide = (j, t) => j.k === 0 ? 0 : (Math.floor((t + j.off + HISS) / BEAT) + j.k) % 2 ? -1 : 1; // 0 right across, else the half it takes
// ---------- the liar ----------
const SAYS = ['', 'LEFT', 'MIDDLE', 'NOT RIGHT', 'RIGHT', 'NOT MIDDLE', 'NOT LEFT'];
export const label = (m, i) => m === 1 << i ? 'IN HERE' : m === (7 ^ 1 << i) ? 'NOT HERE' : SAYS[m];
export function riddle(round, rnd = Math.random) { const truth = round < 2 ? 1 : 2; for (;;) { const l = [0, 1, 2].map(() => 1 + rnd() * 6 | 0), fits = [0, 1, 2].filter(p => l.filter(m => m >> p & 1).length === truth); if (fits.length === 1 && new Set(l.map((m, i) => label(m, i))).size > 1) return { truth, l, at: fits[0] }; } }
export const chestAt = i => ({ x: 16 + (i - 1) * 2.4, y: 16 - (i - 1) * 2.4 });
// ---------- playing it ----------
export class Under {
  constructor(w) { this.w = w; this.k = w.zone.def.under; this.z = w.zone; this.phase = 'on'; this.n = 0; this.bad = 0; this.t = 0; const z = this.z; if (this.k === 'count') this.ask = riddle(0); if (this.k === 'boards') this.mend(); if (this.k === 'shadow') { this.trail = []; this.next(); } if (this.k === 'model') this.flat = 0; this.died = false; }
  get goal() {
    const r = ROOMS[this.k]; if (this.phase === 'over') return 'The ladder is where you left it'; if (this.k === 'count') return `${r.goal}. ${this.n} of 3`; if (this.k === 'dark') return `${r.goal}: ${this.z.lampsAt.filter(l => l.lit).length} of ${LAMPS}`; if (this.k === 'shadow') return this.n || this.t ? `Pearls: ${this.n} of ${COINS}` : r.goal; if (this.k === 'boards') return this.n ? `Pearls: ${this.n} of ${PEARLS}. Reach the chest` : r.goal;
    if (this.k === 'model') { const l = [...this.w.mobs.values()].filter(m => !m.dead).length; return `Be very large. ${l} left`; } if (this.k === 'dance') return this.phase === 'on' ? 'Wind the gramophone' : `${r.goal}. ${this.n} of ${STEPS}`; return r.goal;
  }
  mend() { this.floor = this.z.boards.map(b => b === 1 ? -1 : 0); } // 0 whole, -1 gone, more: seconds it has left
  near() {
    const { w, z } = this, { me } = w, over = this.phase === 'over'; if (over) return null; const at = (p, r) => dist(me.x, me.y, p.x, p.y) < r;
    if (this.k === 'count' && !this.q) for (let i = 0; i < 3; i++) if (at(chestAt(i), 1.5)) return { k: 'under', i, label: 'Open this one' };
    if (this.k === 'dark') for (const l of z.lampsAt) if (!l.lit && at(l, 1.6)) return { k: 'under', i: z.lampsAt.indexOf(l), label: 'Light the lamp' };
    if (this.k === 'dance' && this.phase === 'on' && at(z.bossAt, 1.7)) return { k: 'under', label: 'Wind the gramophone' };
    if (['boards', 'steam', 'larder'].includes(this.k) && at(z.bossAt, 1.6)) return { k: 'under', label: this.k === 'larder' ? 'Take the ham' : 'Open the chest' }; return null;
  }
  use(n) {
    const { w, z } = this; if (this.phase === 'over') return;
    if (this.k === 'count') { const right = n.i === this.ask.at; this.q = right ? 1.5 : 2; this.open = n.i; w.fx.push({ t: 'sfx', k: right ? 'rare' : 'crack' }, { t: 'ring', ...chestAt(n.i), r: 1.4, el: right ? 'heal' : 'fire' }); if (right) this.n++; else this.bad++; return; }
    if (this.k === 'dark') { w.send(['ul', n.i]); return this.light(n.i); }
    if (this.k === 'dance') { this.phase = 'dance'; this.call(); w.say('Stand on the shape it calls', 'good'); return; }
    if (this.k === 'larder') { this.woke = [...w.mobs.values()].filter(m => m.awake || m.dead).length; this.bad = this.woke; w.send(['ul', 99]); this.rouse(); w.after(.4, () => w.say('Everybody heard that. The ladder!', 'bad')); }
    this.win();
  }
  light(i) { const l = this.z.lampsAt?.[i]; if (!l || l.lit) return; l.lit = true; this.z.lights.push({ x: l.x, y: l.y, r: 7.5 }); this.w.fx.push({ t: 'sfx', k: 'shrine', x: l.x, y: l.y }, { t: 'ring', x: l.x, y: l.y, r: 4.5, el: 'fire' }); this.lit = this.z.lampsAt.filter(l => l.lit).length; if (this.lit === LAMPS) this.win(); }
  rouse() { if (this.w.owner) for (const m of this.w.mobs.values()) if (!m.dead && !m.awake) this.w.brain.wake(m); }
  heard(i) { if (this.k === 'dark') this.light(i); else if (this.k === 'larder' && i === 99) this.rouse(); }
  // Something in the room got you. A share of your life, and a moment's peace after.
  ouch(share, el = 'phys') { const { w } = this; if (w.time < (this.rest || 0)) return false; this.rest = w.time + .9; this.bad++; w.fx.push({ t: 'shake', v: .3 }); w.hurt(w.st.maxLife * share, el, w.zone.def.lvl, false); return true; }
  back(p) { const m = this.w.me; m.dash = null; m.path = null; m.act = null; m.x = p.x; m.y = p.y; m.safe = Math.max(m.safe, .6); }
  next() { const m = this.w.me, l = this.z.order; for (let i = 0; i < l.length; i++) { const p = l[(this.oi = ((this.oi ?? -1) + 1) % l.length)]; if (this.z.free(p.x, p.y, .4) && dist(p.x, p.y, m.x, m.y) > 5) { this.pearl = p; return; } } this.pearl = l[0]; }
  call() { const r = Math.random; this.tiles = Array.from({ length: BALL.n ** 2 }, () => r() * 4 | 0); this.want = r() * 4 | 0; this.stage = 'call'; this.q = this.len = Math.max(1.35, 3 - this.n * .24); this.w.fx.push({ t: 'sfx', k: 'toll' + (1 + this.want % 3) }); }
  tileOf(p) { const x = Math.floor(p.x) - BALL.x, y = Math.floor(p.y) - BALL.y; return x < 0 || y < 0 || x >= BALL.n || y >= BALL.n ? -1 : this.tiles[x + y * BALL.n]; }
  step(dt) {
    const { w, z } = this, m = w.me; this.t += dt; if (m.dead) { if (!this.died) { this.died = true; this.bad++; if (this.k === 'dance' || this.k === 'shadow') this.finish(); } return; } this.died = false; if (this.phase === 'over') return;
    if (this.k === 'count' && this.q && (this.q -= dt) <= 0) {
      const right = this.open === this.ask.at; this.q = 0; this.open = undefined; if (!right) { w.say(this.n ? 'That one bites. You keep what you won' : 'That one bites', 'bad'); this.bite(); return this.finish(); } if (this.n >= 3) return this.win(); this.ask = riddle(this.n); w.say(this.n === 2 ? 'Read the board again. It has changed' : 'Again. New labels', 'good');
    }
    if (this.k === 'boards') {
      const X = Math.floor(m.x) - FIELD.x, Y = Math.floor(m.y) - FIELD.y, on = X >= 0 && Y >= 0 && X < FIELD.w && Y < FIELD.h, c = X + Y * FIELD.w; for (let i = 0; i < this.floor.length; i++) if (this.floor[i] > 0 && (this.floor[i] -= dt) <= 0) { this.floor[i] = -1; w.fx.push({ t: 'sfx', k: 'crack', x: FIELD.x + i % FIELD.w, y: FIELD.y + (i / FIELD.w | 0) }); }
      if (on && !m.dash) { if (this.floor[c] === -1) { if (w.time < (this.rest || 0)) return this.back(z.spawn); w.fx.push({ t: 'sfx', k: 'curse' }, { t: 'ring', x: m.x, y: m.y, r: 1, el: 'phys' }); this.ouch(.08); this.back(z.spawn); this.mend(); if (this.bad === 1) w.say('Straight through. The boards are back, more or less', 'bad'); return; } if (!this.floor[c]) this.floor[c] = z.boards[c] === 2 ? .34 : .75; }
      for (const p of z.pearls) if (!p.got && dist(p.x, p.y, m.x, m.y) < .8) { p.got = true; this.n++; this.pick(p, PEARLS); }
    }
    if (this.k === 'steam') for (const j of z.jets) if (Math.abs(m.y - j.y) < .42 && jetAt(j, w.time) === 2) { const s = jetSide(j, w.time); if (s && (m.x - 16.5) * s < -.1 || !this.ouch(.13, 'fire')) continue; const a = j.y + 1.25; this.back({ x: m.x, y: a }); w.fx.push({ t: 'ring', x: m.x, y: j.y, r: 1.2, el: 'fire' }); if (this.bad === 1) w.say('Wait for the hiss, then the blow, then go', 'bad'); }
    if (this.k === 'shadow') {
      const last = this.trail.at(-1); if (last || m.moving) this.trail.push({ t: w.time, x: m.x, y: m.y, face: m.face, walk: m.walk, moving: m.moving }); while (this.trail.length > 1 && w.time - this.trail[0].t > 6.5) this.trail.shift();
      for (const e of this.ghosts()) if (dist(e.x, e.y, m.x, m.y) < .5 && !m.dash) { if (!this.ouch(.14, 'cold')) break; this.trail = []; w.fx.push({ t: 'ring', x: m.x, y: m.y, r: 1.6, el: 'cold', heavy: true }, { t: 'sfx', k: 'curse' }); if (this.bad >= SLIPS) { w.say(this.n ? 'Enough. It is better at being you' : 'It is better at being you', 'bad'); return this.finish(); } w.say(this.bad === 1 ? 'It walks where you walked. Keep moving' : 'Once more and it keeps your place', 'bad'); break; }
      if (this.pearl && dist(this.pearl.x, this.pearl.y, m.x, m.y) < .85) { this.n++; this.pick(this.pearl, COINS); if (this.n >= COINS) return this.win(); if (this.n % 4 === 0) w.say(this.n === 4 ? 'There are two of them now' : 'Three', 'bad'); this.next(); }
    }
    if (this.k === 'model') { for (const h of z.houses) if (!h.flat && dist(h.x, h.y, m.x, m.y) < .62 && !m.dash) { h.flat = true; this.flat++; w.fx.push({ t: 'sfx', k: 'crack', x: h.x, y: h.y }, { t: 'shake', v: .12 }); if (Math.random() < .5) w.drop([{ k: 'salt', n: Math.round(1 + z.def.lvl * .6) }], h.x, h.y); } if (this.t > 1 && w.mobs.size && ![...w.mobs.values()].some(o => !o.dead)) { this.bad = z.houses.length - this.flat; if (!this.told && this.bad) { this.told = true; this.wait = 9; w.say(`That is everybody. ${this.bad} house${this.bad > 1 ? 's' : ''} still up`, 'good'); } this.wait = (this.wait || 0) - dt; if (!this.bad || this.wait <= 0) this.win(); } }
    if (this.k === 'dance' && this.phase === 'dance' && (this.q -= dt) <= 0) {
      if (this.stage === 'call') { this.stage = 'drop'; this.q = .75; const ok = this.tileOf(m) === this.want; w.fx.push({ t: 'sfx', k: ok ? 'pick' : 'crack' }); if (!ok) { this.rest = 0; this.ouch(.12); if (this.bad >= SLIPS) { w.say('The gramophone gives up on you', 'bad'); return this.finish(); } } this.n++; } else if (this.n >= STEPS) return this.win(); else this.call();
    }
  }
  // Where the ones behind you are now.
  ghosts() { const l = this.trail, now = this.w.time, out = []; if (!l?.length || this.phase === 'over') return out; for (let i = 0; i < Math.min(3, 1 + (this.n / 4 | 0)); i++) { const t = now - 1.7 - i * 1.5; if (l[0].t > t) break; let a = 0, b = l.length - 1; while (a < b) { const c = a + b + 1 >> 1; if (l[c].t <= t) a = c; else b = c - 1; } out.push(l[a]); } return out; }
  pick(p, of) { const w = this.w; w.fx.push({ t: 'sfx', k: 'pick' }, { t: 'word', x: p.x, y: p.y, v: `${this.n}`, el: 'storm' }); w.drop([{ k: 'salt', n: Math.round(3 + this.z.def.lvl * 2) }], p.x, p.y); }
  bite() { const { w, z } = this; if (!w.owner) return; for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4, p = z.nearestFree(16 + Math.cos(a) * 3, 16 + Math.sin(a) * 3); w.summon(z.def.mobs[i % z.def.mobs.length], p.x, p.y, z.def.lvl, i ? 0 : 1); } }
  get clean() { return this.bad === 0 && (this.k !== 'boards' || this.n === PEARLS); }
  win() { this.done = true; this.finish(); }
  finish() {
    if (this.phase === 'over') return; this.phase = 'over'; const { w, z, k } = this, ch = w.ch, clean = this.done && this.clean, share = this.done ? 1 : (k === 'count' ? this.n / 3 : k === 'shadow' ? this.n / COINS : k === 'dance' ? this.n / STEPS : 0) * .8, lvl = z.def.lvl + 1; if (w.hatch) (w.emptied ||= new Set()).add(w.hatch.key);
    const at = k === 'shadow' || k === 'dance' || k === 'dark' || k === 'model' ? { x: w.me.x, y: w.me.y } : z.bossAt, ranks = clean ? [2, 2, 2, 1] : this.done ? [2, 2] : share > .5 ? [2] : share > .2 ? [1] : []; for (const rank of ranks) w.drop(rollLoot({ lvl, rank, rarity: w.st.rarity, bonus: 40 }), at.x, at.y); if (!this.done) return;
    (ch.tally ||= {}).scene = (ch.tally.scene || 0) + 1; const u = ch.under ||= {}, q = u[k] ||= { n: 0, p: 0 }, first = !q.n; q.n++; if (clean) q.p++; w.fx.push({ t: 'sfx', k: 'unique' }, { t: 'ring', x: at.x, y: at.y, r: 3, el: 'heal', heavy: true }, { t: 'save' }); w.drop([{ k: 'salt', n: Math.round(20 + lvl * (clean ? 12 : 7)) }], at.x, at.y); w.say(clean ? ROOMS[k].perfect : 'That will do', 'good');
    if (first) { w.xp(30 * lvl ** 1.5 + 30, lvl); const n = Object.keys(u).length; w.after(1.6, () => w.say(`${ROOMS[k].name}: ${n} of ${ROOM_IDS.length} rooms under the floor`, 'good')); if (n === ROOM_IDS.length) w.drop([{ k: 'item', item: makeItem({ lvl: Math.max(20, ch.lvl), rar: 3, unique: 'sparekey' }) }], at.x, at.y); }
  }
}
export function safeUnder(v) { const o = {}; for (const k of ROOM_IDS) { const n = Math.min(9999, Math.floor(+v?.[k]?.n) || 0); if (n > 0) o[k] = { n, p: Math.max(0, Math.min(n, Math.floor(+v[k].p) || 0)) }; } return Object.keys(o).length ? o : undefined; }
