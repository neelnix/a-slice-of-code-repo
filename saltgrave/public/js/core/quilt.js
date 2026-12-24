// The Patchwork: a place you sew yourself. Bosses leave patches of cloth. Each patch is a room, and what a room pays depends on
// what it is sewn next to. Lay five or more on a board of twelve and you can walk into it, once, with whoever you like.
// The board is the name of the place (quilt.<twelve signs>.<level>), so everybody who goes there sees the same one.
import { UNIQUES, mobDmg, mobXp } from './data.js';
import { Rng, dist, randomSeed } from './rng.js';
import { makeItem, rollLoot } from './items.js';
export const QUILT_AFTER = 5, WIDE = 4, TALL = 3, CELLS = WIDE * TALL, START = 4, LEAST = 5, HELD = 12, PITCH = 12, ROOM = 11, GIFT = 3;
const SIGNS = '0123456789abcdefghijklmnopqrstuvwxyz', NONE = '-', BLANK = NONE.repeat(CELLS), PH = ['walk', 'wait', 'boss', 'over'], int = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0)), R = v => Math.round(v * 100) / 100, C = Math.cos, S = Math.sin;
export const CLOTHS = [{ name: 'Red check', mobs: ['husk', 'deckhand', 'knight', 'netter', 'acolyte'] }, { name: 'Blue stripe', mobs: ['crab', 'eel', 'urchin', 'shellback', 'jelly'] }, { name: 'Yellow spot', mobs: ['smith', 'cog', 'boiler', 'winder', 'candy'] }, { name: 'Green leaf', mobs: ['frog', 'wasp', 'hedge', 'hare', 'moth'] }];
// What is in a room and what it pays. `many` is how many creatures, before company.
export const KINDS = [
  { k: 'crowd', name: 'A crowd', many: 9, text: 'Pays 2. A lot of them, close together.' },
  { k: 'leader', name: 'Somebody', many: 5, text: 'Pays 3. Somebody with a name, and friends. Always a rare thing in their pocket.' },
  { k: 'cupboard', name: 'Cupboard', many: 4, text: 'Pays 1, and 1 more for each Crowd or Somebody it touches.' },
  { k: 'lamp', name: 'Lamp', many: 5, text: 'Pays 1. Every room it touches pays 1 more, and what lives there is stronger.' },
  { k: 'kettle', name: 'Kettle', many: 0, text: 'Pays 1 for each different cloth it touches. Nobody in it: it fills your flasks and mends you.' },
  { k: 'mirror', name: 'Looking glass', many: 5, text: 'Is whatever the best room it touches is, and pays the way that would pay here.' },
  { k: 'purse', name: 'Purse', many: 5, text: 'Pays 1 for each other patch in its row, and salt with it.' },
  { k: 'pins', name: 'Pincushion', many: 5, text: 'Pays 4, but every room it touches pays 1 less. Mind the pins.' },
  { k: 'button', name: 'Button', many: 5, text: 'Pays 1 for each Button on the whole board, and something for the tinker\'s bench.' },
];
const KI = Object.fromEntries(KINDS.map((q, i) => [q.k, i]));
export const sign = (kind, cloth) => SIGNS[kind * 4 + cloth], read = s => { const i = SIGNS.indexOf(s); return i < 0 ? null : { kind: i >> 2, cloth: i & 3, ...KINDS[i >> 2] }; };
export const beside = c => [c % WIDE ? c - 1 : -1, c % WIDE < WIDE - 1 ? c + 1 : -1, c - WIDE, c + WIDE].filter(n => n >= 0 && n < CELLS);
export const laid = b => [...b].filter(s => s !== NONE).length;
export const fits = (b, c) => b[c] === NONE && (laid(b) ? beside(c).some(n => b[n] !== NONE) : c === START);
export const put = (b, c, s) => b.slice(0, c) + s + b.slice(c + 1);
// ---------- what it all pays ----------
export function pays(b) {
  const p = [...b].map(read), kind = p.map(q => q?.k), at = (c, k) => {
    const near = beside(c).filter(n => p[n]); let v = 0;
    if (k === 'crowd') v = 2; else if (k === 'leader') v = 3; else if (k === 'lamp') v = 1; else if (k === 'pins') v = 4;
    else if (k === 'cupboard') v = 1 + near.filter(n => kind[n] === 'crowd' || kind[n] === 'leader').length;
    else if (k === 'kettle') v = new Set(near.map(n => p[n].cloth)).size;
    else if (k === 'purse') v = p.filter((q, n) => q && n !== c && (n / WIDE | 0) === (c / WIDE | 0)).length;
    else if (k === 'button') v = Math.max(1, kind.filter(q => q === 'button').length);
    for (const n of near) { if (p[n].cloth === p[c].cloth) v++; if (kind[n] === 'lamp') v++; if (kind[n] === 'pins') v--; } return Math.max(0, v);
  };
  const v = p.map((q, c) => q && q.k !== 'mirror' ? at(c, q.k) : 0), as = [...kind];
  p.forEach((q, c) => { if (q?.k !== 'mirror') return; let best = null; for (const n of beside(c)) if (p[n] && p[n].k !== 'mirror' && (!best || v[n] > best.v)) best = { v: v[n], k: kind[n] }; as[c] = best?.k || 'crowd'; v[c] = at(c, as[c]); });
  return { each: v, as, sum: v.reduce((a, n) => a + n, 0) };
}
// ---------- what you carry ----------
const blank = () => ({ b: BLANK, p: GIFT, n: 0, d: 0, w: 0, best: 0 });
export const quiltOpen = ch => ch.quests.length >= QUILT_AFTER, quiltOf = ch => ch.quilt ||= blank();
export function safeQuilt(v) {
  if (!v || typeof v !== 'object') return undefined; const o = { b: BLANK, p: int(v.p, HELD), n: int(v.n, 1e6), d: int(v.d, 4095), w: int(v.w, 99999), best: int(v.best, 99) };
  if (typeof v.b === 'string' && v.b.length === CELLS) for (let more = true; more;) { more = false; for (let c = 0; c < CELLS; c++) if (read(v.b[c]) && fits(o.b, c)) { o.b = put(o.b, c, v.b[c]); more = true; } }
  for (let c = 0; c < CELLS; c++) if (o.b[c] === NONE) o.d &= ~(1 << c); return o;
}
// The three you may choose from. The same three until you have chosen, however often you look.
export function offers(ch) { const q = quiltOf(ch); if (!q.p) return []; const rng = new Rng(`patch:${ch.id}:${q.n}`), kinds = q.n < GIFT ? [KI.crowd, KI.leader, KI.cupboard, KI.lamp, KI.kettle, KI.purse] : KINDS.map((_, i) => i); return rng.shuffle([...kinds]).slice(0, 3).map(k => sign(k, rng.int(0, 3))); }
export function sew(ch, i, c) { const q = quiltOf(ch), s = offers(ch)[i]; if (!s || q.d || !fits(q.b, c)) return false; q.b = put(q.b, c, s); q.p--; q.n++; return true; }
// Unpick the whole thing: you get half of it back to choose again.
export function unpick(ch) { const q = quiltOf(ch), n = laid(q.b); if (!n) return 0; const back = Math.min(HELD - q.p, Math.floor(n / 2)); q.b = BLANK; q.d = 0; q.p += back; return back; }
export const ready = ch => laid(quiltOf(ch).b) >= LEAST;
export function findPatch(w, m) {
  const ch = w.ch; if (!quiltOpen(ch) || w.quilt || !m.def.boss) return false; const q = quiltOf(ch); if (q.p >= HELD) return false; q.p++;
  w.say(q.w || q.n > 2 ? `A patch of cloth. ${q.p === 1 ? 'It is' : `You have ${q.p}`} waiting to be sewn on` : 'A patch of cloth. Sew it on: Map, Dares, the Patchwork', 'good'); w.fx.push({ t: 'sfx', k: 'rustle' }, { t: 'save' }); return true;
}
export const quiltId = ch => `quilt.${quiltOf(ch).b}.${Math.max(16, Math.min(99, ch.lvl))}`;
export function quiltDef(id) {
  const m = /^quilt\.([0-9a-z-]{12})\.(\d\d)$/.exec(id), lvl = m && +m[2]; if (!m || lvl < 16 || laid(m[1]) < LEAST || safeQuilt({ b: m[1] }).b !== m[1]) return null;
  return { name: 'The Patchwork', quilt: true, code: m[1], lvl, top: lvl + 1, set: 'quilt', gen: 'arena', size: WIDE * PITCH + 6, tall: TALL * PITCH + 6, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'You made this.', eff: { hp: 1.5, dmg: 1.6, spd: 1, packs: 1, rares: 1, bonus: 30 } };
}
export const quiltUniques = () => UNIQUES.filter(u => u.quilt);
// ---------- the place ----------
export const corner = c => ({ x: 4 + (c % WIDE) * PITCH, y: 4 + (c / WIDE | 0) * PITCH }), mid = c => { const p = corner(c); return { x: p.x + ROOM / 2, y: p.y + ROOM / 2 }; };
export const cellAt = (x, y) => { const X = x - 4, Y = y - 4, a = Math.floor(X / PITCH), b = Math.floor(Y / PITCH); return a < 0 || b < 0 || a >= WIDE || b >= TALL || X - a * PITCH > ROOM || Y - b * PITCH > ROOM ? -1 : a + b * WIDE; };
export function makeQuilt(z, def, seed, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); const rng = new Rng(`quilt:${def.code}`), b = def.code, H = (ROOM - 5) / 2;
  for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) z.set(x, y, POOL);
  for (let c = 0; c < CELLS; c++) { if (b[c] === NONE) continue; const p = corner(c); for (let y = 0; y < ROOM; y++) for (let x = 0; x < ROOM; x++) z.set(p.x + x, p.y + y, FLOOR);
    if (c % WIDE < WIDE - 1 && b[c + 1] !== NONE) for (let k = 0; k < 5; k++) z.set(p.x + ROOM, p.y + H + k, FLOOR); if (c + WIDE < CELLS && b[c + WIDE] !== NONE) for (let k = 0; k < 5; k++) z.set(p.x + H + k, p.y + ROOM, FLOOR); z.lights.push({ ...mid(c), r: 6, k: 'quilt' }); }
  // Reels of thread, to stand behind. Never in the way through, and never on the picture in the middle.
  for (let c = 0; c < CELLS; c++) if (b[c] !== NONE && read(b[c]).k !== 'kettle') { const p = corner(c); for (const [x, y] of rng.shuffle([[1, 1], [9, 1], [1, 9], [9, 9]]).slice(0, rng.int(1, 3))) z.set(p.x + x, p.y + y, WALL); }
  const s = corner(START); for (let k = 0; k < 3; k++) for (let x = 1; x < 4; x++) z.set(s.x - x, s.y + 4 + k, FLOOR); z.spawn = { x: s.x - 1.5, y: s.y + ROOM / 2 }; z.bossAt = mid(START); z.area = 1000; return z;
}
const bits = s => { let n = 0; for (const i of s) n |= 1 << i; return n; };
export class Quilt {
  constructor(w) {
    this.w = w; this.b = w.zone.def.code; this.patches = [...this.b].map(read); this.pay = pays(this.b); this.cells = [...this.b].map((s, i) => s === NONE ? -1 : i).filter(i => i >= 0); this.on = new Set(); this.done = new Set(); this.live = {}; this.since = {}; this.phase = 'walk'; this.t = 0; this.last = START; this.pinT = 1; this.told = false; this.boss = null; this.here = -1; this.at = {};
    if (this.mine) for (const c of this.cells) if (w.ch.quilt.d >> c & 1) { this.on.add(c); this.done.add(c); }
  }
  get mine() { return this.w.ch.quilt?.b === this.b; }
  get folk() { return 1 + this.w.inZone().filter(p => p.fresh).length; }
  get left() { return this.cells.length - this.done.size; }
  get earned() { return this.cells.reduce((n, c) => n + (this.done.has(c) ? this.pay.each[c] : 0), 0); }
  // ---------- what you can press ----------
  near() { const { me } = this.w, z = this.w.zone; if (this.phase === 'over' && dist(me.x, me.y, this.door.x, this.door.y) < 1.9 || dist(me.x, me.y, z.spawn.x, z.spawn.y) < 1.4 && !this.boss) return { k: 'quilt', label: 'Back to the harbour' }; return null; }
  use() { this.w.enter('quay'); }
  // ---------- rooms ----------
  // Somebody has walked into it. Whoever runs the place fills it.
  begin(c) {
    if (this.on.has(c)) return; this.on.add(c); this.at[c] = this.w.time; const w = this.w, m = mid(c); w.fx.push({ t: 'sfx', k: 'rustle', x: m.x, y: m.y }); if (!w.owner) return; this.since[c] = w.time;
    const k = this.pay.as[c], q = KINDS[KI[k]], rnd = Math.random, lamps = beside(c).filter(n => this.pay.as[n] === 'lamp' && this.patches[n].k !== 'mirror').length, lvl = Math.min(99, w.zone.def.lvl + lamps * 2 + (this.pay.each[c] / 4 | 0)), kinds = new Rng(`${this.b}:${c}`).shuffle([...CLOTHS[this.patches[c].cloth].mobs]).slice(0, 2 + (k === 'crowd')); if (!q.many) return this.finish(c);
    const n = q.many + (this.folk - 1) * (q.many > 5 ? 3 : 2), ids = this.live[c] = [], who = w.targets(); for (let i = 0; i < n; i++) { let p = null; for (let j = 0; j < 30 && !p; j++) { const x = m.x + (rnd() - .5) * 9.4, y = m.y + (rnd() - .5) * 9.4; if (w.zone.free(x, y, .45) && who.every(t => dist(t.x, t.y, x, y) > 3.4)) p = { x, y }; } p ||= w.zone.nearestFree(m.x, m.y, .45); const lead = k === 'leader' && !i; ids.push(w.nextAdd); w.summon(kinds[i % kinds.length], p.x, p.y, lvl, lead ? 2 : rnd() < .12 ? 1 : 0); }
  }
  // Everybody who is there gets paid, each their own.
  finish(c, quiet) {
    if (this.done.has(c)) return; this.on.add(c); this.done.add(c); const w = this.w, m = mid(c), v = this.pay.each[c], k = this.pay.as[c]; this.last = c; if (this.mine && !quiet) { w.ch.quilt.d |= 1 << c; w.fx.push({ t: 'save' }); } if (quiet) return; this.at[c] = w.time;
    w.fx.push({ t: 'sfx', k: v > 4 ? 'quest' : 'chest', x: m.x, y: m.y }, { t: 'ring', x: m.x, y: m.y, r: 3, el: 'heal' }, { t: 'word', x: m.x, y: m.y, v: `Pays ${v}`, el: 'fire' });
    if (k === 'kettle' && !w.me.dead) { w.me.life = w.st.maxLife; w.me.mana = w.st.maxMana; w.me.flask = w.me.flask.map(() => 3); w.say('The kettle has just boiled. Flasks full', 'good'); } w.drop(this.inside(c), m.x, m.y); w.xp(mobXp(w.zone.def.lvl) * (2 + v * .6), w.zone.def.lvl);
  }
  inside(c, rnd = Math.random) {
    const w = this.w, v = this.pay.each[c], k = this.pay.as[c], lvl = w.zone.def.lvl, rarity = w.st.rarity, out = [{ k: 'salt', n: Math.round((8 + lvl * 1.6) * (1 + v) * (k === 'purse' ? 3 : .6)) }], x = v * .4, n = Math.floor(x) + (rnd() < x % 1 ? 1 : 0); for (let i = 0; i < n; i++) out.push(...rollLoot({ lvl, rank: 1, rarity, bonus: 30 }));
    if (k === 'leader') out.push({ k: 'item', item: makeItem({ lvl, rar: 2 }) }); if (k === 'cupboard') for (let i = 0; i < Math.ceil(v / 2); i++) out.push({ k: 'item', item: makeItem({ lvl, rar: rnd() < .3 ? 2 : 1 }) }); if (k === 'button') out.push({ k: 'cur', id: 'making', n: Math.ceil(v / 3) }, { k: 'cur', id: rnd() < .5 ? 'chaos' : 'turning', n: Math.ceil(v / 2) }); if (k === 'pins') out.push(...rollLoot({ lvl, rank: 2, rarity, bonus: 30 })); return out;
  }
  // ---------- the end of the thread ----------
  go(phase) { if (PH.indexOf(phase) <= PH.indexOf(this.phase)) return; this.phase = phase; const w = this.w; if (phase === 'wait') { this.t = 3.2; w.say('That is all of it. Something is pulling at the thread', 'bad'); w.fx.push({ t: 'sfx', k: 'curse' }, { t: 'shake', v: .5 }); } if (phase === 'over') this.door = mid(this.last); }
  fell(m) {
    if (!m.def.unpick) return; const w = this.w, ch = w.ch, lvl = w.zone.def.lvl, all = quiltUniques(), left = all.filter(u => !ch.found.includes(u.id)), l = left.length ? left : all, sum = this.earned, full = this.cells.length === CELLS; this.boss = null; this.go('over'); this.door = w.zone.nearestFree(m.x, m.y + 1); if (w.me.dead && !w.inZone().length) return;
    const q = quiltOf(ch), first = !q.w; q.w++; const best = sum > q.best && q.best; q.best = Math.max(q.best, sum); if (this.mine) { q.b = BLANK; q.d = 0; } w.xp(mobXp(lvl) * 26, lvl);
    const out = [...rollLoot({ lvl: lvl + 1, rank: 3, rarity: w.st.rarity, bonus: 40 + sum }), { k: 'cur', id: 'making', n: 1 + (sum / 15 | 0) }]; if (full) out.push(...rollLoot({ lvl: lvl + 1, rank: 3, rarity: w.st.rarity, bonus: 60 })); if (l.length && (Math.random() < .05 + sum / 240 || first && sum > 20)) out.push({ k: 'item', item: makeItem({ lvl: lvl + 1, rar: 3, unique: l[Math.random() * l.length | 0].id, seed: randomSeed() }) });
    w.drop(out, m.x, m.y); w.say(best ? `It comes apart in your hands. It paid ${sum}, the most yet` : `It comes apart in your hands. It paid ${sum}`, 'good'); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' });
  }
  call() { const m = mid(this.last), p = this.w.zone.nearestFree(m.x, m.y, .7); this.w.summon('unpicker', p.x, p.y, this.w.zone.def.lvl + 1, 3); }
  get state() { return [bits(this.on), bits(this.done), PH.indexOf(this.phase), this.last, R(this.t)]; }
  follow(s) {
    if (!Array.isArray(s) || s.length < 5 || !s.every(Number.isInteger) && !s.every(Number.isFinite) || !PH[s[2]] || !this.cells.includes(s[3])) return; const quiet = !this.told; this.told = true; for (const c of this.cells) { if (s[1] >> c & 1) this.finish(c, quiet); else if (s[0] >> c & 1) this.begin(c); } this.last = s[3]; if (PH[s[2]] !== 'over' || quiet) this.go(PH[s[2]]); this.t = Math.max(0, Math.min(9, s[4]));
  }
  // ---------- time ----------
  step(dt) {
    const w = this.w, me = w.me, z = w.zone; this.here = cellAt(me.x, me.y); this.boss = null; for (const m of w.mobs.values()) { if (m.def.unpick && !m.dead) this.boss = m; if (m.add && m.dead && !m.def.boss && w.time - (m.deadT || 0) > 20) w.mobs.delete(m.id); } if (this.phase === 'wait') this.t = Math.max(0, this.t - dt); if (!w.owner) return; this.told = true;
    for (const p of w.targets()) { const c = cellAt(p.x, p.y); if (c < 0 || this.on.has(c) || !this.patches[c]) continue; const m = mid(c); if (Math.max(Math.abs(p.x - m.x), Math.abs(p.y - m.y)) < ROOM / 2 - 1) this.begin(c); }
    const up = [...w.mobs.values()].filter(m => m.add && !m.dead && !m.def.boss); for (const c of this.on) { if (this.done.has(c)) continue; this.since[c] ??= w.time; if (w.time - this.since[c] < 1) continue; const ids = this.live[c]; if (ids ? !up.some(m => ids.includes(m.id)) : !up.length) this.finish(c); }
    // A pincushion pricks whoever stands in it until it is empty.
    if ((this.pinT -= dt) <= 0) { this.pinT = 1.15; for (const p of w.targets()) { const c = cellAt(p.x, p.y); if (c >= 0 && this.on.has(c) && !this.done.has(c) && this.pay.as[c] === 'pins') this.prick(p); } }
    if (this.phase === 'walk' && !this.left) this.go('wait'); else if (this.phase === 'wait' && !this.t) { this.go('boss'); this.call(); } else if (this.phase === 'boss') { if (this.boss) this.gone = 0; else if ((this.gone = (this.gone || 0) + dt) > 3) { this.gone = 0; this.call(); } }
  }
  prick(p) { const w = this.w, lvl = w.zone.def.lvl, d = Math.round(mobDmg(lvl) * .6), a = Math.random() * 6.283; for (let i = -1; i < 2; i++) w.attack(['a', R(p.x + C(a) * i * 1.7), R(p.y + S(a) * i * 1.7), .85, 950 + Math.abs(i) * 160, d, lvl, 'phys']); }
}
// ---------- what the Unpicker does ----------
export const QUILT_MOVES = {
  // The two blades, through where you stand. When it is cross, twice.
  snip(m, { p, ang, mad, B, after }) { const cut = (a, ms) => { for (const s of [-1, 1]) { const q = a + s * .34; B(p.x - C(q) * 7, p.y - S(q) * 7, q, 14, 1.1, ms, 1.5); } }; cut(ang, 900); if (mad) after(.75, () => cut(ang + Math.PI / 2, 850)); return mad ? 2 : 1.4; },
  // A running stitch: every other stitch, then the ones between.
  tack(m, { p, ang, mad, A, after }) { const rows = mad ? [-2.4, 0, 2.4] : [0], go = odd => { for (const o of rows) for (let i = -4; i <= 4; i++) if ((i & 1) === odd) A(p.x + C(ang) * i * 1.75 - S(ang) * o, p.y + S(ang) * i * 1.75 + C(ang) * o, 1.05, 800 + Math.abs(i) * 40, 1.25); }; go(0); after(.85, () => go(1)); return 2.1; },
  // Long rips across the cloth, one lane in two, and then the lanes you ran to.
  rip(m, { p, mad, rng, B, after }) { const a = rng() < .5 ? 0 : Math.PI / 2, nx = -S(a), ny = C(a), lane = odd => { for (let i = -3; i <= 3; i++) if ((Math.abs(i) & 1) === odd) B(p.x - C(a) * 8 + nx * i * 1.9, p.y - S(a) * 8 + ny * i * 1.9, a, 16, 1.5, 1050, 1.45); }; lane(0); after(1.15, () => lane(1)); if (mad) after(2.3, () => lane(0)); return mad ? 3.7 : 2.6; },
  // A box of pins, dropped.
  spill(m, { p, mad, rng, A }) { for (let i = 0; i < (mad ? 16 : 11); i++) { const a = rng() * 6.283, d = Math.sqrt(rng()) * 5; A(p.x + C(a) * d, p.y + S(a) * d, .9, 750 + i * 85, 1.1); } return 1.5; },
};
export const QUILT_COOL = { snip: 5, tack: 7, rip: 11, spill: 9 };
