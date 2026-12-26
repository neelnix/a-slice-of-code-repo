// The Old Mine: one of you has a mine in front of you, the others have the book that says how to make it safe. Neither can see what the other sees, so you talk.
// The book is new every time: it comes out of the seed, so everybody who has the seed has the same one, and nobody can learn it by heart.
import { Rng, clamp } from './rng.js';
export const FUSE_AFTER = 1, SLIPS = 3, LOSES = 20, FUSE_SEATS = 8, WIRES = ['red', 'blue', 'yellow', 'white', 'green'], LAMPS = ['red', 'blue', 'yellow', 'green'], SIZE = 5, SIGNS = 20, KINDS_OF = ['wires', 'signs', 'lamps', 'knock', 'words', 'maze'];
/** What is on a mine of each size: how many parts, and how long. */
export const MINES = [[2, 210, 'A small one'], [3, 240, 'A bigger one'], [3, 195, 'One with a temper'], [4, 270, 'One with extras'], [4, 215, 'A grumbler'], [5, 285, 'A proper one'], [5, 230, 'One that is late'], [6, 300, 'The whole catalogue'], [6, 240, 'The Admiral'], [7, 260, 'Old Impossible']];
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'], num = Number.isFinite, count = (l, c) => l.filter(x => x === c).length;
// ---------- wires: the first line that fits, counts ----------
const FITS = { none: (l, c) => !count(l, c), many: (l, c) => count(l, c) > 1, one: (l, c) => count(l, c) === 1, last: (l, c) => l.at(-1) === c, first: (l, c) => l[0] === c, pair: l => l.some((c, i) => c === l[i + 1]), five: l => l.length >= 5 };
const WHEN = { none: c => `there is no ${c} wire`, many: c => `there is more than one ${c} wire`, one: c => `there is exactly one ${c} wire`, last: c => `the last wire is ${c}`, first: c => `the first wire is ${c}`, pair: () => 'two alike sit next to each other', five: () => 'there are five wires or more' };
const cutOf = (l, r) => r.cut === 'last' ? l.length - 1 : r.cut === 'lastof' ? l.lastIndexOf(r.c) : r.cut === 'firstof' ? l.indexOf(r.c) : r.cut;
export const wireRule = r => `${r.when ? `If ${WHEN[r.when](r.c)}, cut` : 'Otherwise cut'} the ${r.cut === 'last' ? 'last wire' : r.cut === 'lastof' ? `last ${r.c} one` : r.cut === 'firstof' ? `first ${r.c} one` : `${ORD[r.cut]} wire`}`;
// ---------- the plate with a word on it ----------
export const SAYINGS = ['SEA', 'SEE', 'C', 'I SEE', 'ICY', 'TIDE', 'TIED', 'KNOT', 'NOT', 'NOUGHT', 'BUOY', 'BOY', 'OH BOY', 'AYE', 'EYE', 'I', 'AYE AYE', 'MUSSEL', 'MUSCLE', 'SAIL', 'SALE', 'NOTHING', 'EMPTY', 'BLANK'];
/** Which way you can go from every square: bit 1 is right, bit 2 is down. */
function maze(r) { const n = SIZE * SIZE, seen = new Set([0]), open = Array(n).fill(0), go = [0]; while (go.length) { const a = go.at(-1), x = a % SIZE, y = a / SIZE | 0, l = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([p, q]) => p >= 0 && q >= 0 && p < SIZE && q < SIZE && !seen.has(q * SIZE + p)); if (!l.length) { go.pop(); continue; } const [p, q] = r.pick(l), b = q * SIZE + p; open[Math.min(a, b)] |= Math.abs(a - b) === 1 ? 1 : 2; seen.add(b); go.push(b); } return open; }
export const STEPS = { right: 1, left: -1, down: SIZE, up: -SIZE };
export function mayGo(open, at, d) { const x = at % SIZE, to = at + STEPS[d]; if (d === 'right') return x < SIZE - 1 && !!(open[at] & 1); if (d === 'left') return x > 0 && !!(open[to] & 1); if (d === 'down') return to < SIZE * SIZE && !!(open[at] & 2); return to >= 0 && !!(open[to] & 2); }
/** The whole book. The same seed prints the same one. */
export function bookOf(seed) {
  const r = new Rng('book' + seed), wires = [], used = new Set();
  while (wires.length < 5) { const when = r.pick(['none', 'many', 'one', 'last', 'first', 'pair', 'five']), c = when === 'pair' || when === 'five' ? '' : r.pick(WIRES), k = when + c; if (used.has(k) || !c && wires.length < 2) continue; used.add(k); wires.push({ when, c, cut: c && when !== 'none' && r.chance(.5) ? r.pick(['lastof', 'firstof']) : r.chance(.3) ? 'last' : r.int(0, 3) }); } wires.push({ when: null, c: '', cut: r.pick([0, 1, 2, 'last']) });
  let signs; const four = (a, b) => a.filter(x => b.includes(x)).length < 4; do signs = Array.from({ length: 5 }, () => r.shuffle(Array.from({ length: SIGNS }, (_, i) => i)).slice(0, 6)); while (!signs.every((a, i) => signs.every((b, j) => i === j || four(a, b))));
  const lamps = Array.from({ length: SLIPS }, () => { let l; do l = r.shuffle([...LAMPS]); while (l.every((c, i) => c === LAMPS[i])); return l; });
  const knock = [], had = new Set(); while (knock.length < 8) { const s = Array.from({ length: r.int(4, 5) }, () => r.chance(.5) ? '-' : '.').join(''); if (had.has(s) || !s.includes('-') || !s.includes('.')) continue; had.add(s); knock.push(s); } const marks = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8]);
  const words = r.shuffle([...SAYINGS]).slice(0, 8).map(w => ({ w, l: r.shuffle([...SAYINGS]).slice(0, 7) }));
  const spots = r.shuffle(Array.from({ length: SIZE * SIZE }, (_, i) => i)), mazes = Array.from({ length: 4 }, (_, i) => ({ marks: [spots[i * 2], spots[i * 2 + 1]].sort((a, b) => a - b), open: maze(r) }));
  return { wires, signs, lamps, knock: knock.map((s, i) => ({ s, n: marks[i] })), words, mazes };
}
function partOf(k, r, book) {
  if (k === 'wires') return { k, w: Array.from({ length: r.int(4, 6) }, () => r.pick(WIRES)), cut: [] };
  if (k === 'signs') { const col = r.pick(book.signs); return { k, s: r.shuffle(r.shuffle([...col]).slice(0, 4)), hit: [] }; }
  if (k === 'lamps') return { k, s: Array.from({ length: r.int(3, 4) }, () => r.pick(LAMPS)), at: 1, in: 0 };
  if (k === 'knock') return { k, i: r.int(0, 7), n: 1 };
  if (k === 'words') { const l = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 2), one = i => { const e = book.words[i], in_ = r.pick(e.l.slice(0, 5)), out = r.shuffle(SAYINGS.filter(w => w !== in_)).slice(0, 5); return { w: e.w, b: r.shuffle([in_, ...out]) }; }; return { k, q: l.map(one), at: 0 }; }
  const i = r.int(0, 3), m = book.mazes[i]; let a, b; do { a = r.int(0, SIZE * SIZE - 1); b = r.int(0, SIZE * SIZE - 1); } while (Math.abs(a % SIZE - b % SIZE) + Math.abs((a / SIZE | 0) - (b / SIZE | 0)) < 4); return { k: 'maze', i, marks: m.marks, at: a, to: b };
}
export class Mine {
  constructor(seed, size = 1) { this.seed = seed; this.size = clamp(size | 0, 1, MINES.length); const [n, secs] = MINES[this.size - 1], r = new Rng('mine' + seed); this.book = bookOf(seed); this.left = this.secs = secs; this.slips = 0; this.over = null; const l = r.shuffle([...KINDS_OF]); if (this.size === 1) { const i = l.indexOf('wires'); if (i > 1) [l[0], l[i]] = [l[i], l[0]]; } while (l.length < n) l.push(r.pick(KINDS_OF.slice(0, 5))); this.parts = l.slice(0, n).map(k => ({ ...partOf(k, r, this.book), done: false })); }
  get done() { return this.parts.filter(p => p.done).length; }
  step(dt) { if (this.over) return null; this.left = Math.max(0, this.left - dt); if (this.left <= 0) return this.over = 'bang'; return null; }
  slip() { this.slips++; this.left = Math.max(1, this.left - LOSES); if (this.slips >= SLIPS) { this.over = 'bang'; return 'bang'; } return 'slip'; }
  good(p) { p.done = true; if (this.parts.every(q => q.done)) { this.over = 'safe'; return 'safe'; } return 'done'; }
  /** What the book would have you do next to this part. The harbour's own check, and what the tests read. */
  right(p) {
    const b = this.book; if (p.k === 'wires') { const r = b.wires.find(r => !r.when || FITS[r.when](p.w, r.c)); return cutOf(p.w, r); } if (p.k === 'signs') { const col = b.signs.find(c => p.s.every(s => c.includes(s))); return [...p.s].sort((x, y) => col.indexOf(x) - col.indexOf(y))[p.hit.length]; }
    if (p.k === 'lamps') return b.lamps[Math.min(this.slips, SLIPS - 1)][LAMPS.indexOf(p.s[p.in])]; if (p.k === 'knock') return b.knock[p.i].n; if (p.k === 'words') { const q = p.q[p.at], e = b.words.find(e => e.w === q.w); return e.l.find(w => q.b.includes(w)); }
    const open = b.mazes[p.i].open, from = new Map([[p.at, null]]), l = [p.at]; for (const a of l) for (const d in STEPS) if (mayGo(open, a, d) && !from.has(a + STEPS[d])) { from.set(a + STEPS[d], [a, d]); l.push(a + STEPS[d]); } let a = p.to, d = null; while (from.get(a)) [a, d] = from.get(a); return d;
  }
  /** A hand on part i. Says what came of it: 'ok' to go on, 'done', 'slip', 'safe', 'bang', or null if it was nothing. */
  touch(i, v) {
    const p = this.parts[i]; if (this.over || !p || p.done) return null; const want = this.right(p);
    if (p.k === 'wires') { if (!Number.isInteger(v) || v < 0 || v >= p.w.length || p.cut.includes(v)) return null; p.cut.push(v); return v === want ? this.good(p) : this.slip(); }
    if (p.k === 'signs') { if (!p.s.includes(v) || p.hit.includes(v)) return null; if (v !== want) { p.hit = []; return this.slip(); } p.hit.push(v); return p.hit.length === 4 ? this.good(p) : 'ok'; }
    if (p.k === 'lamps') { if (!LAMPS.includes(v)) return null; if (v !== want) { p.in = 0; return this.slip(); } if (++p.in < p.at) return 'ok'; p.in = 0; if (p.at++ < p.s.length) return 'ok'; p.at = p.s.length; return this.good(p); }
    if (p.k === 'knock') { if (v === '+' || v === '-') { p.n = clamp(p.n + (v === '+' ? 1 : -1), 1, 8); return 'turn'; } return v !== 'set' ? null : p.n === want ? this.good(p) : this.slip(); }
    if (p.k === 'words') { if (!p.q[p.at].b.includes(v)) return null; if (v !== want) return this.slip(); return ++p.at < p.q.length ? 'ok' : (p.at--, this.good(p)); }
    if (!STEPS[v]) return null; const x = p.at % SIZE, y = p.at / SIZE | 0; if (v === 'right' && x === SIZE - 1 || v === 'left' && !x || v === 'up' && !y || v === 'down' && y === SIZE - 1) return null; if (!mayGo(this.book.mazes[p.i].open, p.at, v)) return this.slip(); p.at += STEPS[v]; return p.at === p.to ? this.good(p) : 'ok';
  }
  /** What the readers may know: how long, how many slips, how much is done. Not what the mine looks like, that is for you to say. */
  pack() { return [Math.round(this.left * 10) / 10, this.slips, this.done, this.over || 0]; }
  take(s) { if (!Array.isArray(s) || !num(s[0]) || !num(s[1])) return null; const was = this.slips, had = this.told || 0, o = this.over; if (Math.abs(this.left - s[0]) > .6) this.left = clamp(s[0], 0, this.secs); this.slips = clamp(s[1] | 0, 0, SLIPS); this.told = clamp(s[2] | 0, 0, this.parts.length); this.over = s[3] === 'safe' || s[3] === 'bang' ? s[3] : null; return this.over !== o && this.over ? this.over : this.slips > was ? 'slip' : this.told > had ? 'done' : ''; }
}
export function safeFuse(v) { if (!v || typeof v !== 'object') return undefined; const int = (q, m = 999999) => clamp(Math.floor(+q) || 0, 0, m), o = { n: int(v.n), w: int(v.w), l: int(v.l, MINES.length), r: int(v.r), p: int(v.p) }; o.w = Math.min(o.w, o.n); return o.n ? o : undefined; }
/** The first time you make one of a size safe is worth most. */
export function settleMine(ch, g, reader, lvl = ch.lvl) { const q = ch.fuse ||= { n: 0, w: 0, l: 0, r: 0, p: 0 }, safe = g.over === 'safe', fresh = safe && g.size > q.l; q.n++; if (safe) { q.w++; if (reader) q.r++; if (!g.slips) q.p++; if (fresh) q.l = g.size; } const pay = Math.round((30 + lvl * 9) * (safe ? (1 + g.size * .35) * (fresh ? 2 : 1) * (g.slips ? 1 : 1.25) : .4)); ch.salt += pay; return { pay, fresh }; }
