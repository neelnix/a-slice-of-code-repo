// The Cellars. Everybody at the harbour has one under the pier, and nobody keeps anything sensible in it. You lay yours out
// on a grid, nine cells by thirteen: walls, water, spikes, things that spit, floors that go, company, and one jar. Before
// anybody else may try it you have to get to the jar yourself. The whole cellar fits in its id,
// cellar.<level>.<place>.<three creatures>.<name>.<cells>, so friends in a party can simply follow you in.
import { MONSTERS, ZONES, ZONE_ORDER } from './data.js';
import { Rng, dist, hash } from './rng.js';
import { rollLoot, makeItem } from './items.js';
import { today } from './jobs.js';
export const CW = 9, CH = 13, DOOR = 4 + 12 * CW, X0 = 8, Y0 = 4, PURSE = 60, FROM = 2, PAID = 5; // quests before the trapdoor opens, and cellars a day that pay well
export const PIECES = {
  '.': { name: 'Floor', cost: 0 }, '#': { name: 'Wall', cost: 0 }, '~': { name: 'Water', cost: 0, text: 'Seen across and shot across, never walked on.' },
  '^': { name: 'Spikes', cost: 1, text: 'Up, then down. Neighbours take turns.' }, 'v': { name: 'Spitter', cost: 2, text: 'Spits in a straight line. Put it down again to turn it.' }, 'b': { name: 'Rotten boards', cost: 1, text: 'They hold for half a second, once.' },
  '1': { name: 'Creatures', cost: 4, max: 9, text: 'Three of them, or two if they are large.' }, '2': { name: 'Creatures', cost: 4, max: 9 }, '3': { name: 'Creatures', cost: 4, max: 9 }, 'R': { name: 'One rare one', cost: 8, max: 2, text: 'The first kind, but with opinions.' },
  'k': { name: 'Key', cost: 0, max: 3, text: 'The jar stays shut until all of them are found.' }, 'F': { name: 'Another jar', cost: 2, max: 12, text: 'It is not a jar.' }, 'J': { name: 'The jar', cost: 0, max: 1, text: 'What they are here for.' },
};
export const TURNS = ['v', '<', 'A', '>'], AIM = { v: [0, 1], '<': [-1, 0], A: [0, -1], '>': [1, 0] };
const SYM = '.#~^v<>Ab123RJFk', costOf = s => (PIECES[TURNS.includes(s) ? 'v' : s] || PIECES['.']).cost;
export const WORDS = [['Damp', 'Sensible', 'Load-Bearing', 'Second Best', 'Quiet', 'Regrettable', 'Entirely Safe', 'Borrowed', 'Unfinished', 'Long', 'Polite', 'Wrong'], ['Pantry', 'Passage', 'Cupboard', 'Tea Room', 'Staircase', 'Rehearsal', 'Shortcut', 'Museum', 'Laundry', 'Waiting Room', 'Practice', 'Surprise']];
export const PLACES = ZONE_ORDER.filter(z => ZONES[z] && !ZONES[z].town && ZONES[z].gen !== 'arena');
export const COMPANY = [...new Set(PLACES.flatMap(z => ZONES[z].mobs))].filter(k => MONSTERS[k] && !MONSTERS[k].boss);
export const nameOf = d => `The ${WORDS[0][d.nm[0]]} ${WORDS[1][d.nm[1]]}`;
const B36 = '0123456789ab';
// ---------- to text and back ----------
export function pack(d) { let s = '', i = 0; const g = d.g; while (i < g.length) { let n = 1; while (g[i + n] === g[i]) n++; s += String.fromCharCode(97 + SYM.indexOf(g[i])) + (n > 1 ? n : ''); i += n; } return `${d.z}.${d.m.join('.')}.${B36[d.nm[0]]}${B36[d.nm[1]]}.${s}`; }
export function unpack(code) {
  const m = typeof code === 'string' && code.length < 420 && /^([a-z]{2,12})\.([a-zA-Z]{2,16})\.([a-zA-Z]{2,16})\.([a-zA-Z]{2,16})\.([0-9ab])([0-9ab])\.([a-p0-9]{2,260})$/.exec(code); if (!m || !PLACES.includes(m[1])) return null; const l = [m[2], m[3], m[4]]; if (l.some(k => !COMPANY.includes(k))) return null;
  let g = ''; for (const [, c, n] of m[7].matchAll(/([a-p])(\d*)/g)) { const k = n ? +n : 1; if (k > CW * CH) return null; g += SYM[c.charCodeAt(0) - 97].repeat(k); if (g.length > CW * CH) return null; } return g.length === CW * CH ? { z: m[1], m: l, nm: [B36.indexOf(m[5]), B36.indexOf(m[6])], g } : null;
}
export const keyOf = code => (hash(code) >>> 0).toString(36);
export const blank = (z = 'flats') => ({ z, m: Array.from({ length: 3 }, (_, i) => ZONES[z].mobs.filter(k => COMPANY.includes(k))[i] || ZONES[z].mobs[0]), nm: [0, 0], g: '#########' + ('#.......#').repeat(11) + '####.####' }); // the jar goes in by hand
export const spent = g => [...g].reduce((n, s) => n + costOf(s), 0);
const solid = s => s === '#' || s === '~' || TURNS.includes(s);
const paths = g => { const d = Array(g.length).fill(-1), q = [DOOR]; d[DOOR] = 0; for (const c of q) { const x = c % CW; for (const n of [x ? c - 1 : -1, x < CW - 1 ? c + 1 : -1, c - CW, c + CW]) if (n >= 0 && n < g.length && d[n] < 0 && !solid(g[n])) { d[n] = d[c] + 1; q.push(n); } } return d; };
// What is wrong with it, in words, or nothing.
export function wrong(g) {
  const n = s => [...g].filter(c => c === s).length; if (g[DOOR] !== '.' || solid(g[DOOR - CW])) return 'Leave the way in clear'; if (!n('J')) return 'It needs a jar'; for (const [s, p] of Object.entries(PIECES)) if (p.max && n(s) > p.max) return `Too many: ${p.name.toLowerCase()}`;
  if (spent(g) > PURSE) return `That is ${spent(g) - PURSE} more than the cellar holds`; const d = paths(g), J = g.indexOf('J'); if (d[J] < 0) return 'Nobody can walk to the jar'; if (d[J] < 7) return 'The jar is too close to the way in'; for (let i = 0; i < g.length; i++) if (g[i] === 'k' && d[i] < 0) return 'Nobody can walk to one of the keys'; return '';
}
// Putting one piece down. A spitter on a spitter turns it; the jar is always the only one.
export function paint(g, i, s) { if (i === DOOR || i < 0 || i >= g.length) return g; if (s === 'v' && TURNS.includes(g[i])) s = TURNS[(TURNS.indexOf(g[i]) + 1) % 4]; const a = [...(s === 'J' ? g.replace('J', '.') : g)]; a[i] = s; return a.join(''); }
// ---------- the harbour's own ----------
const rows = (z, m, nm, who, say, l) => ({ who, say, d: { z, m, nm, g: l.join('') } });
export const FOLK = [
  rows('sands', ['castle', 'crab', 'chipgull'], [6, 2], 'Tam, aged seven', 'one is REAL', ['#########', '#F..F..F#', '#.......#', '#..F.F..#', '#F..J..F#', '#..F.F..#', '#.......#', '#^^^^^^^#', '#.......#', '#^^^^^^^#', '#.......#', '#.......#', '####.####']),
  rows('wreck', ['parcel', 'crab', 'rat'], [1, 0], 'Odile', 'Stock-taking. Mind the stock.', ['#########', '#...J...#', '#.2...2.#', '#.......#', '####.####', '#.......#', '#.1...1.#', '#...k...#', '##.###.##', '#.......#', '#...3...#', '#.......#', '####.####']),
  rows('works', ['cog', 'boiler', 'winder'], [2, 4], 'Marn', 'It all holds something up. Mostly.', ['#########', '#J......#', '#~~~~~~b#', '#~bbbbbb#', '#~b~~~~~#', '#~bbbbb~#', '#~~~~~b~#', '#.......#', '#b~~~~~~#', '#bbbbbb~#', '#~~~~~b~#', '#.......#', '####.####']),
  rows('chapel', ['acolyte', 'wisp', 'husk'], [4, 5], 'Sister Anse', 'Three keys. One for each time I nearly left.', ['#########', '#k.^.^.k#', '#.#####.#', '#.#.J.#.#', '#.#...#.#', '#^##.##^#', '#.......#', '#^##.##^#', '#..#1#..#', '##.#.#.##', '#..^.^..#', '#k#...#.#', '####.####']),
  rows('farquay', ['moth', 'unlit', 'stayed'], [11, 10], 'Wick', 'Good for the knees.', ['#########', '#...J...#', '#.......#', '>.......#', '#.......<', '>..^.^..#', '#.......<', '#^.^.^.^#', '>.......#', '#.......<', '#.^.^.^.#', '#.......#', '####.####']),
  rows('crypt', ['deckhand', 'netter', 'knight'], [10, 9], 'Ruda', 'I interviewed them all myself.', ['#########', '#J.....R#', '######..#', '#.......#', '#..######', '#..2....#', '#####...#', '#....1..#', '#...#####', '#.......#', '#.......#', '#.......#', '####.####']),
  rows('hotel', ['teapot', 'bellhop', 'sheet'], [5, 3], 'Dot', 'Table for one. Do not take the pot by the window.', ['#########', '#F.b.b.J#', '#.#b#b#.#', '#.#.^.#.#', '#.#^.^#.#', '#.b.k.b.#', '#.#^.^#.#', '#.#.^.#.#', '#..bbb..#', '>.......<', '#^#^#^#^#', '#.......#', '####.####']),
  rows('pier', ['candy', 'horse', 'grabber'], [9, 7], 'Winkle', 'Do please touch the exhibits.', ['#########', '#J^.v.^k#', '###.^.###', '#F..1..F#', '#.#####.#', '#.b...b.#', '#.#.A.#.#', '#.#...#.#', '#.###.#.#', '#..^..^.#', '#k#.b.#.<', '#...b...#', '####.####']),
];
// ---------- the place ----------
export function cellarDef(id) {
  const m = /^cellar\.([1-9]\d?)\.(.+)$/.exec(id), d = m && unpack(m[2]); if (!d || wrong(d.g)) return null; const lvl = +m[1], src = ZONES[d.z];
  return { name: nameOf(d), blurb: 'The jar is at the other end.', under: 'cellar', cellar: d, code: m[2], up: 'quay', lvl, top: lvl, set: src.set, gen: 'under', size: 34, packs: 0, mobs: d.m, boss: null, next: null, prev: 'quay', eff: { hp: .8, dmg: .85, spd: 1, packs: 1, rares: 1, bonus: 0, dark: false, xp: .4 } };
}
export const cellarId = (code, lvl) => `cellar.${Math.max(3, Math.min(99, lvl))}.${code}`;
const mid = i => ({ x: X0 + i % CW * 2 + 1, y: Y0 + (i / CW | 0) * 2 + 1 });
export const cellAt = (x, y) => { const a = Math.floor((x - X0) / 2), b = Math.floor((y - Y0) / 2); return a < 0 || b < 0 || a >= CW || b >= CH ? -1 : a + b * CW; };
export function makeCellar(z, def, FLOOR, WALL, VOID, POOL) {
  const { g } = def.cellar, rng = new Rng('cellar:' + def.code); z.def = def; z.seed = 1; Object.assign(z, { mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], exit: null, area: 200 });
  for (let i = 0; i < g.length; i++) { const s = g[i], x = X0 + i % CW * 2, y = Y0 + (i / CW | 0) * 2, t = s === '#' || TURNS.includes(s) ? WALL : s === '~' ? POOL : FLOOR; for (let j = 0; j < 4; j++) z.set(x + (j & 1), y + (j >> 1), t); }
  for (let y = 1; y < z.h - 1; y++) for (let x = 1; x < z.w - 1; x++) if (z.at(x, y) === VOID) { let n = false; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if ([FLOOR, POOL].includes(z.at(x + i, y + j))) n = true; if (n) z.t[x + y * z.w] = WALL; }
  let pk = 0; for (let i = 0; i < g.length; i++) if ('123R'.includes(g[i])) { const R = g[i] === 'R', type = def.cellar.m[R ? 0 : g[i] - 1], n = R ? 1 : MONSTERS[type].hp > 1.8 ? 2 : 3, c = mid(i); for (let j = 0; j < n; j++) { const p = z.nearestFree(c.x + (n > 1 ? rng.range(-.7, .7) : 0), c.y + (n > 1 ? rng.range(-.7, .7) : 0), .3); z.mobs.push({ id: z.mobs.length + 1, type, x: p.x, y: p.y, rar: R ? 2 : 0, lvl: def.lvl, pk }); } pk++; }
  const at = mid(DOOR); z.spawn = { x: at.x, y: at.y - .1 }; z.bossAt = mid(g.indexOf('J')); z.lights.push({ ...z.spawn, r: 6 }, { ...z.bossAt, r: 6 }); for (let y = 1; y < CH; y += 3) for (const x of [1, 4, 7]) z.lights.push({ ...mid(x + y * CW), r: 6 }); z.npcs.push({ k: 'ladder', name: 'Back up', x: at.x + .7, y: at.y - .7 }); return z;
}
// ---------- the traps ----------
export const SPIKE = 2.4, SPIT = 1.8, HOLD = .55, GONE = 3.6;
export const spikeAt = (i, t) => { const u = (t + (i % CW + (i / CW | 0)) % 2 * SPIKE / 2) % SPIKE; return u < 1 ? 2 : u > SPIKE - .45 ? 1 : 0; }; // 2 up, 1 about to be
// ---------- where somebody walked ----------
const p2 = v => Math.max(0, Math.min(1295, Math.round(v * 10))).toString(36).padStart(2, '0'), STEP = .2, LONG = 90;
export const trailAt = (g, t, step = STEP) => { const n = Math.floor(g.length / 4), i = Math.floor(t / step); if (!n || i >= n - 1) return n ? { x: parseInt(g.slice(-4, -2), 36) / 10, y: parseInt(g.slice(-2), 36) / 10, moving: false, over: true } : null; const at = j => [parseInt(g.slice(j * 4, j * 4 + 2), 36) / 10, parseInt(g.slice(j * 4 + 2, j * 4 + 4), 36) / 10], a = at(i), b = at(i + 1), k = t / step - i, dx = b[0] - a[0], dy = b[1] - a[1]; return { x: a[0] + dx * k, y: a[1] + dy * k, moving: Math.hypot(dx, dy) > .05, dx, dy }; };
export const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
// ---------- playing it ----------
export class Cellar {
  constructor(w) { this.w = w; this.k = 'cellar'; const d = w.zone.def; this.g = d.cellar.g; this.code = d.code; this.phase = 'on'; this.t = 0; this.run = null; this.keys = new Set(); this.need = [...this.g].filter(c => c === 'k').length; this.boards = new Map(); this.bit = new Set(); this.trace = ''; this.spit = []; for (let i = 0; i < this.g.length; i++) if (TURNS.includes(this.g[i])) this.spit.push({ i, at: mid(i), a: AIM[this.g[i]], off: i * .37 % SPIT, n: 0 }); for (const s of this.spit) s.n = Math.floor(s.off / SPIT); this.safe = { ...w.zone.spawn }; this.of = w.cellarOf?.code === this.code ? w.cellarOf : null; }
  get goal() { const s = this.run === null ? '' : clock(this.phase === 'over' ? this.time : this.run) + '. '; return this.phase === 'over' ? `${s}The way back up is by the door` : this.keys.size < this.need ? `${s}Keys: ${this.keys.size} of ${this.need}` : `${s}Get to the jar`; }
  near() { if (this.phase === 'over') return null; const m = this.w.me; for (let i = 0; i < this.g.length; i++) if (this.g[i] === 'J' || this.g[i] === 'F' && !this.bit.has(i)) { const p = mid(i); if (dist(m.x, m.y, p.x, p.y) < 1.5) return this.keys.size < this.need ? { k: 'under', i, label: `Shut. ${this.need - this.keys.size} more key${this.need - this.keys.size > 1 ? 's' : ''}` } : { k: 'under', i, label: 'Open the jar' }; } return null; }
  use(n) { if (this.phase === 'over' || this.keys.size < this.need) { this.w.fx.push({ t: 'sfx', k: 'crack' }); return; } if (this.g[n.i] === 'F') { const p = mid(n.i), { w } = this; this.bit.add(n.i); w.fx.push({ t: 'boom', x: p.x, y: p.y, r: 1.8, el: 'fire' }, { t: 'sfx', k: 'boom' }); this.ouch(.24, 'fire'); if (this.bit.size === 1) w.say('That was not a jar', 'bad'); return; } this.finish(); }
  heard() {}
  ouch(share, el = 'phys') { const { w } = this; if (w.time < (this.rest || 0) || w.me.dash || w.me.safe > 0) return false; this.rest = w.time + .8; w.fx.push({ t: 'shake', v: .25 }); w.hurt(w.st.maxLife * share, el, w.zone.def.lvl, false); return true; }
  step(dt) {
    const { w } = this, m = w.me; if (this.again) { this.again = false; w.cellarTry = (w.cellarTry || 0) + 1; if (!w.inZone().length) { const id = w.zone.id; w.minions = []; w.enter(id); w.me.safe = 1; return; } this.t = 0; this.run = null; this.trace = ''; this.keys.clear(); this.boards.clear(); this.bit.clear(); for (const s of this.spit) s.n = Math.floor(s.off / SPIT); Object.assign(m, w.zone.spawn); m.safe = 1; }
    this.t += dt; const c = cellAt(m.x, m.y), s = c < 0 ? '#' : this.g[c]; if (this.phase === 'on') { if (this.run === null) { if (c >= 0 && c !== DOOR) this.run = 0; } else this.run += dt; if (this.run !== null && this.run < LONG && this.trace.length / 4 <= this.run / STEP) this.trace += p2(m.x) + p2(m.y); }
    if (s === '^' && spikeAt(c, this.t) === 2) this.ouch(.2);
    for (const [i, b] of this.boards) if (b.t < this.t) { if (b.gone) this.boards.delete(i); else { b.gone = true; b.t = this.t + GONE; w.fx.push({ t: 'sfx', k: 'crack', ...mid(i) }); } }
    if (s === 'b' && !m.dash) { const b = this.boards.get(c); if (!b) this.boards.set(c, { t: this.t + HOLD, gone: false }); else if (b.gone) { w.fx.push({ t: 'ring', x: m.x, y: m.y, r: 1, el: 'phys' }, { t: 'sfx', k: 'curse' }); this.rest = 0; m.act = m.path = null; m.safe = 0; this.ouch(.14); Object.assign(m, w.zone.nearestFree(this.safe.x, this.safe.y)); m.safe = Math.max(m.safe, .5); } } else if ('.kJ123R'.includes(s)) this.safe = { x: m.x, y: m.y };
    if (s === 'k' && !this.keys.has(c) && dist(m.x, m.y, mid(c).x, mid(c).y) < .9) { this.keys.add(c); w.fx.push({ t: 'sfx', k: 'pick' }, { t: 'word', ...mid(c), v: `${this.keys.size} of ${this.need}`, el: 'storm' }); if (this.keys.size === this.need) w.say('That is all of them. The jar will open now', 'good'); }
    if (this.phase === 'on') for (const q of this.spit) { const n = Math.floor((this.t + q.off) / SPIT); if (n === q.n) continue; q.n = n; if (dist(m.x, m.y, q.at.x, q.at.y) > 15) continue; const [a, b] = q.a; w.shots.push({ x: q.at.x + a * 1.15, y: q.at.y + b * 1.15, vx: a * 6.5, vy: b * 6.5, life: 4, r: .24, foe: true, dmg: Math.round(w.st.maxLife * .17), lvl: w.zone.def.lvl, el: 'phys', kind: 'orb' }); w.fx.push({ t: 'sfx', k: 'foe', x: q.at.x, y: q.at.y }); }
  }
  // Nobody drowns in somebody's cellar. You wake up on the step.
  fell() { const { w } = this, m = w.me; if (this.again) return; this.again = true; m.life = w.st.maxLife; m.ward = w.st.maxWard; m.mana = w.st.maxMana; m.flask = [3, 3]; m.act = m.dash = m.path = null; m.safe = 1; m.buffs = []; w.shots = w.shots.filter(s => !s.foe); w.fx.push({ t: 'sfx', k: 'curse' }, { t: 'cellarfell', code: this.code }); w.say(['You wake up on the step', 'The step again', 'The step knows you by now'][Math.min(2, w.cellarTry || 0)], 'bad'); }
  ghost() { const g = this.of?.g; return g && this.run !== null && this.phase === 'on' ? trailAt(g, this.run) : null; }
  finish() {
    const { w } = this, ch = w.ch, z = w.zone, at = z.bossAt, lvl = z.def.lvl + 1; this.phase = 'over'; this.time = Math.round((this.run || 0) * 10) / 10; w.shots = w.shots.filter(s => !s.foe); const q = ch.cellar ||= { d: '', n: 0, out: 0, folk: 0, got: {} }, key = keyOf(this.code), mine = !!this.of?.mine, was = q.got[key], day = w.today?.date || today();
    w.fx.push({ t: 'sfx', k: 'unique' }, { t: 'ring', x: at.x, y: at.y, r: 3, el: 'heal', heavy: true }, { t: 'cellarout', code: this.code, time: this.time, g: this.trace, mine, who: this.of?.id }, { t: 'save' });
    if (!mine) { q.out = Math.min(9999, q.out + 1); if (q.d !== day) { q.d = day; q.n = 0; } const fresh = was === undefined, full = fresh && q.n < PAID; if (full) q.n++; for (const r of full ? [2, 2, 1] : []) w.drop(rollLoot({ lvl, rank: r, rarity: w.st.rarity, bonus: 40 }), at.x, at.y); w.drop([{ k: 'salt', n: Math.round((20 + lvl * 9) * (full ? 1 : .25)) }], at.x, at.y); const par = this.of?.t; w.say(`Out in ${clock(this.time)}${par ? this.time < par ? `. ${this.of.who} took ${clock(par)}` : `. ${this.of.who} did it in ${clock(par)}` : ''}`, 'good'); }
    q.got[key] = Math.min(was ?? 1e4, this.time); const l = Object.keys(q.got); if (l.length > 80) delete q.got[l.find(k => k !== key)];
    const f = FOLK.findIndex(o => pack(o.d) === this.code); if (f >= 0 && !(q.folk >> f & 1)) { q.folk |= 1 << f; const n = folkDone(ch); w.after(1.5, () => w.say(`The harbour's cellars: ${n} of ${FOLK.length}`, 'good')); if (n === FOLK.length) w.drop([{ k: 'item', item: makeItem({ lvl: Math.max(20, ch.lvl), rar: 3 }) }], at.x, at.y); }
  }
}
export const folkDone = ch => FOLK.reduce((n, _, i) => n + ((ch.cellar?.folk || 0) >> i & 1), 0);
export const cellarsOpen = ch => (ch.quests?.length || 0) >= FROM;
export const TRAP = { k: 'cellars', name: 'The cellars', x: 10.2, y: 12.7 };
export function safeCellar(v) { if (!v || typeof v !== 'object') return undefined; const i = (n, m) => Math.max(0, Math.min(m, Math.floor(+n) || 0)), got = {}; if (v.got && typeof v.got === 'object') for (const k of Object.keys(v.got).slice(0, 80)) if (/^[a-z0-9]{1,8}$/.test(k) && +v.got[k] >= 0) got[k] = Math.min(1e4, +v.got[k]); return { d: /^\d{4}-\d{1,2}-\d{1,2}$/.test(v.d) ? v.d : '', n: i(v.n, 99), out: i(v.out, 9999), folk: i(v.folk, (1 << FOLK.length) - 1), got, ...(v.own ? { own: 1 } : {}) }; }
// ---------- one paper per person: their open cellar, and whose they have been in ----------
const okName = n => String(n || '').replace(/[^\p{L}\p{N} '_-]/gu, '').trim().slice(0, 16), okId = v => typeof v === 'string' && /^[\w-]{1,64}$/.test(v);
export function safeRow(v) {
  const o = { r: {} }; if (!v || typeof v !== 'object') return o; if (v.r && typeof v.r === 'object') for (const k of Object.keys(v.r).slice(0, 80)) { const e = v.r[k]; if (okId(k) && Array.isArray(e) && /^[a-z0-9]{1,8}$/.test(e[2])) o.r[k] = [Math.max(0, Math.min(999, e[0] | 0)), +e[1] > 0 ? Math.min(1e4, +e[1]) : 0, e[2]]; }
  const d = unpack(v.c), n = okName(v.n); if (d && !wrong(d.g) && n) Object.assign(o, { c: v.c, d, n, t: +v.t > 0 ? Math.min(1e4, +v.t) : 0, g: typeof v.g === 'string' && /^[0-9a-z]{0,1900}$/.test(v.g) ? v.g : '', at: Number.isFinite(v.at) ? v.at : 0 }); return o;
}
// Everybody else's open cellars with how they have gone, newest first, and how mine is doing.
export function overview(rows, me) {
  const tally = (id, c) => { const h = keyOf(c); let tries = 0, outs = 0, best = 0, by = ''; for (const r of rows) { const e = r.id !== id && r.r[id]; if (!e || e[2] !== h) continue; tries += e[0]; if (e[1]) { outs++; if (!best || e[1] < best) { best = e[1]; by = r.n || ''; } } } return { tries, outs, best, by }; };
  const all = rows.filter(r => r.c).map(r => ({ ...r, ...tally(r.id, r.c) })).sort((a, b) => b.at - a.at); return { others: all.filter(r => r.id !== me), mine: all.find(r => r.id === me) || null };
}
