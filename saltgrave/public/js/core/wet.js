// Wet Chalk: one draws, the others say what it is supposed to be. Everybody draws once. Whoever opened the slate keeps the time and the score, and tells the others.
import { Rng, clamp } from './rng.js'; import { DOODLES, KIN, NAMES, cloud, doodle, unlike } from './doodles.js';
export const SEATS4 = 4, SEATS8 = 8, PICK = 14, DRAW = 60, SHOW = 6.5, CHOICES = 12, LOCK = 4, WET_AFTER = 1, INKS = 6, MOST = 90; const WORDS = Object.keys(DOODLES), num = Number.isFinite, R = v => Math.round(v * 10) / 10, PH = ['pick', 'draw', 'show', 'over'];
export const isWord = k => typeof k === 'string' && Object.hasOwn(DOODLES, k), nameOf = k => NAMES[k] || '';
/** What the answer hides among: a few of its own kind, and the rest from anywhere. */
export function choices(word, seed) { const r = new Rng('pick' + seed + word), kin = r.shuffle(KIN.find(l => l.includes(word)).filter(k => k !== word)).slice(0, 5), rest = r.shuffle(WORDS.filter(k => k !== word && !kin.includes(k))).slice(0, CHOICES - 1 - kin.length); return r.shuffle([word, ...kin, ...rest]); }
export const offerOf = (seed, turn, used = []) => new Rng(`offer${seed}.${turn}`).shuffle(WORDS.filter(k => !used.includes(k))).slice(0, 3);
/** The sooner the better, and something for whoever drew it. */
export const worth = left => 1 + Math.ceil(clamp(left / DRAW, 0, 1) * 4), DRAWN = 2;
export function safeWet(v) { if (!v || typeof v !== 'object') return undefined; const int = q => clamp(Math.floor(+q) || 0, 0, 999999), o = { n: int(v.n), w: int(v.w), g: int(v.g), d: int(v.d), q: int(v.q) }; o.w = Math.min(o.w, o.n); return o.n ? o : undefined; }
/** Points between 0 and 100 come in as anything at all. */
export const safeStroke = l => Array.isArray(l) && l.length >= 2 && l.length <= 400 && l.length % 2 === 0 && l.every(num) ? Array.from({ length: l.length / 2 }, (_, i) => [clamp(l[i * 2], 0, 100), clamp(l[i * 2 + 1], 0, 100)]) : null;
/** A stroke with no more points than it needs, for sending. */
export function thin(s, most = MOST) { if (s.length < 3) return s; let out = s, gap = .8; do { const l = [s[0]]; for (const p of s.slice(1, -1)) if (Math.hypot(p[0] - l.at(-1)[0], p[1] - l.at(-1)[1]) > gap) l.push(p); l.push(s.at(-1)); out = l; gap *= 1.4; } while (out.length > most); return out; }

export class Slate {
  /** seats: { id, name, cls, ai } with whoever keeps the time first. */
  constructor(seats, seed = 1) { this.seats = seats.map(s => ({ pts: 0, right: 0, sharp: .5, ...s })); this.seed = seed; this.turn = -1; this.used = []; this.said = []; this.next(); }
  get who() { return this.seats[this.turn]; }
  next() { this.turn++; this.clean(); if (this.turn >= this.seats.length) { this.turn = this.seats.length - 1; this.phase = 'over'; this.t = 0; return; } this.phase = 'pick'; this.t = this.who.ai ? 2.2 : PICK; this.offer = offerOf(this.seed, this.turn, this.used); }
  clean() { this.word = null; this.strokes = []; this.got = {}; this.off = {}; this.lock = {}; this.mind = {}; this.list = []; this.hand = null; }
  pick(k) { if (this.phase !== 'pick' || !this.offer.includes(k)) return false; this.word = k; this.used.push(k); this.phase = 'draw'; this.t = DRAW; this.list = choices(k, this.seed); this.strokes = []; const s = this.who; if (s.ai) this.scrawl(); return true; }
  /** The harbour folk draw at a walking pace, and do not lift their hand more than they must. */
  scrawl() { const d = doodle(this.word, this.seed + this.turn, .3 + (1 - this.who.sharp) * 1.1), len = l => l.reduce((n, p, i) => i ? n + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0, 0), all = d.reduce((n, s) => n + len(s) + 14, 0), v = Math.max(11, all / (DRAW * .62)); let at = 1; this.hand = d.map((s, i) => { const o = { s, from: at, v, c: i % 5 === 4 ? 1 : 0 }; at += (len(s) + 14) / v; return o; }); }
  /** Everything on the slate just now. */
  get ink() { if (!this.hand) return this.strokes; const t = DRAW - this.t, out = []; if (this.phase !== 'draw') return this.hand.map(h => ({ c: h.c, p: h.s })); for (const h of this.hand) { if (h.from > t) break; let go = (t - h.from) * h.v; const p = [h.s[0]]; for (let i = 1; i < h.s.length; i++) { const d = Math.hypot(h.s[i][0] - h.s[i - 1][0], h.s[i][1] - h.s[i - 1][1]); if (d > go) { const u = go / (d || 1); p.push([h.s[i - 1][0] + (h.s[i][0] - h.s[i - 1][0]) * u, h.s[i - 1][1] + (h.s[i][1] - h.s[i - 1][1]) * u]); break; } go -= d; p.push(h.s[i]); } out.push({ c: h.c, p }); } return out; }
  /** Somebody puts a finger down: stroke number i is these points now. */
  put(i, c, p) { if (this.phase !== 'draw' || !Number.isInteger(i) || i < 0 || i > 150 || !p?.length) return false; if (i > this.strokes.length) i = this.strokes.length; this.strokes[i] = { c: clamp(c | 0, 0, INKS - 1), p }; return true; }
  undo() { this.strokes.pop(); } wipe() { this.strokes = []; }
  /** What you may still say: nothing if it is yours, if you have it, or if you have only just been wrong. */
  can(id) { return this.phase === 'draw' && this.who.id !== id && !this.got[id] && !(this.t > this.lock[id]); }
  guess(id, k) {
    const s = this.seats.find(s => s.id === id); if (!s || !this.can(id) || !this.list.includes(k) || this.off[id]?.includes(k)) return null; const ok = k === this.word; this.said.push({ id, k, ok }); if (this.said.length > 40) this.said.shift();
    if (ok) { this.got[id] = worth(this.t); s.pts += this.got[id]; s.right++; this.who.pts += DRAWN; this.who.known = (this.who.known || 0) + 1; if (this.seats.every(q => q === this.who || this.got[q.id])) this.done(); } else { (this.off[id] ||= []).push(k); this.lock[id] = this.t - LOCK; } return ok ? 'yes' : 'no';
  }
  done() { if (this.phase !== 'draw') return; this.phase = 'show'; this.t = SHOW; }
  /** Only whoever keeps the time calls this. It says what happened. */
  step(dt) {
    this.t -= dt; if (this.phase === 'pick' && this.t <= 0) { this.pick(this.offer[0]); return 'picked'; } if (this.phase === 'draw') { if (this.t <= 0) { this.done(); return 'done'; } const e = this.look(dt); return this.phase === 'show' ? 'done' : e; } if (this.phase === 'show' && this.t <= 0) { this.next(); return this.phase === 'over' ? 'over' : 'next'; } return null;
  }
  /** The harbour folk look at what is there, really, and say the thing it is most like. */
  look(dt) {
    this.eye = (this.eye || 0) - dt; if (this.eye > 0) return null; this.eye = .7; const ink = this.ink, c = cloud(ink.map(s => s.p)); if (!c) return null; let see = null, out = null;
    for (const s of this.seats) { if (!s.ai || s === this.who || !this.can(s.id)) continue; const m = this.mind[s.id] ||= { wait: 2.5 + (1 - s.sharp) * 5 + Math.random() * 3, slant: Object.fromEntries(this.list.map(k => [k, (Math.random() - .5) * .05 * (1.7 - s.sharp)])) }; m.wait -= .7; if (m.wait > 0) continue; see ||= Object.fromEntries(this.list.map(k => [k, unlike(c, k)])); const l = this.list.filter(k => !this.off[s.id]?.includes(k)).map(k => [see[k] + m.slant[k], k]).sort((a, b) => a[0] - b[0]), sure = l.length > 1 ? (l[1][0] - l[0][0]) / (l[0][0] + .02) : 9, late = 1 - this.t / DRAW; if (sure + late * .7 < (.28 + Math.random() * .55) * (.45 + s.sharp * .8)) { m.wait = 1 + Math.random() * 1.5; continue; } m.wait = 3 + Math.random() * 4; this.guess(s.id, l[0][1]); out = 'said'; if (this.phase !== 'draw') break; } return out;
  }
  table() { return [...this.seats].sort((a, b) => b.pts - a.pts); }
  // ---------- for the others ----------
  pack() { return [PH.indexOf(this.phase), R(this.t), this.turn, this.word, this.seed, this.seats.map(s => [s.pts, s.ai ? 1 : 0, s.right]), this.got, this.off, Object.fromEntries(Object.entries(this.lock).map(([k, v]) => [k, R(v)])), this.phase === 'pick' ? this.offer : 0, this.strokes.length]; }
  take(s) {
    const obj = o => o && typeof o === 'object' && !Array.isArray(o); if (!Array.isArray(s) || !PH[s[0]] || !num(s[1]) || !Number.isInteger(s[2]) || s[2] < 0 || s[2] >= this.seats.length || !(s[3] === null || isWord(s[3])) || !num(s[4]) || !Array.isArray(s[5]) || s[5].length !== this.seats.length || !obj(s[6]) || !obj(s[7]) || !obj(s[8])) return null;
    const was = this.phase, turn = this.turn, had = { ...this.got }, wrong = this.off; this.seed = s[4]; if (s[2] !== this.turn) { this.turn = s[2]; this.clean(); } s[5].forEach((q, i) => { if (Array.isArray(q)) Object.assign(this.seats[i], { pts: clamp(+q[0] || 0, 0, 999), ai: !!q[1], right: clamp(+q[2] || 0, 0, 99) }); }); this.phase = PH[s[0]]; if (Math.abs(this.t - s[1]) > .4 || this.phase !== was) this.t = s[1];
    if (s[3] && s[3] !== this.word) { this.word = s[3]; this.list = choices(this.word, this.seed); if (this.who.ai) this.scrawl(); } const ids = new Set(this.seats.map(q => q.id)), keep = (o, f) => Object.fromEntries(Object.entries(o).filter(([k, v]) => ids.has(k) && f(v))); this.got = keep(s[6], num); this.off = keep(s[7], v => Array.isArray(v) && v.length < CHOICES && v.every(isWord)); this.lock = keep(s[8], num); if (Array.isArray(s[9])) this.offer = s[9].filter(isWord).slice(0, 3);
    const same = this.turn === turn, news = [...Object.keys(this.got).filter(k => !same || !had[k]).map(id => ({ id, ok: true })), ...Object.entries(this.off).flatMap(([id, l]) => l.slice(same ? wrong[id]?.length || 0 : 0).map(k => ({ id, k, ok: false })))]; this.said.push(...news); this.said = this.said.slice(-40); return { fresh: this.phase !== was || !same, news, ink: num(s[10]) ? s[10] : 0 };
  }
}
export function finish(ch, mine, first, lvl = ch.lvl) { const q = ch.wet ||= { n: 0, w: 0, g: 0, d: 0, q: 0 }; q.n++; if (first) q.w++; q.g += mine.right; q.d += mine.known || 0; const pay = Math.round((40 + lvl * 10) * (first ? 2 : 1) + mine.pts * (4 + lvl)); ch.salt += pay; return pay; }
