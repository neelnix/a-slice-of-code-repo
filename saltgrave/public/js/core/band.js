// The bandstand on the pier. Six instruments, six tunes; everybody picks up one thing and a crab plays whatever is left.
// A tune is written once, as steps of a scale, and every part is worked out from it, so all six always fit together.
import { parse } from '../music.js';
import { purse } from './arcade.js';
export const STAND = { x: 11.2, y: 17.2 }, BAND_LINE = 1.9; // where it is; how long a note is on its way down
export const PARTS = [
  { id: 'fiddle', name: 'Fiddle', does: 'Has the tune', hard: 3 }, { id: 'whistle', name: 'Tin whistle', does: 'Goes over the top', hard: 2 }, { id: 'box', name: 'Concertina', does: 'Fills in between', hard: 2 },
  { id: 'bass', name: 'Washtub bass', does: 'Holds it all up', hard: 1 }, { id: 'drum', name: 'Drum', does: 'Keeps them honest', hard: 2 }, { id: 'bells', name: 'Handbells', does: 'Adds the shine', hard: 1 },
];
// key: midi note of step 0. beat: seconds a step. bar: steps in a bar. ca, cb: the chord of each bar, or two for a bar that changes half way.
export const SONGS = [
  { id: 'pier', name: 'The Long Pier Home', how: 'Easy going', need: 0, key: 62, mode: 'major', beat: .25, bar: 6, form: 'AABBAABB', a: '0 - 2 4 - 5 4 - 2 0 - 2 3 - 5 4 - 2 1 - - - . .', b: '7 - 5 4 - 5 4 - 2 3 - 4 2 - 0 1 - 1 0 - - - . .', ca: [0, 0, 3, 4], cb: [0, 0, 4, 0] },
  { id: 'fog', name: 'Waltz for a Foghorn', how: 'Slow, in three', need: 0, key: 60, mode: 'major', beat: .3, bar: 6, waltz: true, form: 'AABBAB', a: '7 - - - 6 - 4 - - - - - 5 - - - 4 - 2 - - - - -', b: '2 - 4 - 6 - 8 - - - 7 - 5 - 4 - 1 - 0 - - - . .', ca: [0, 4, 3, 0], cb: [2, 4, [3, 4], 0] },
  { id: 'crab', name: 'The Crab\'s Wedding', how: 'Quick', need: 4, key: 62, mode: 'major', beat: .17, bar: 8, form: 'AABBAABB', a: '4 - 5 - 7 - 5 - 4 - 2 - 4 - - - 5 - 4 - 2 - 0 - 1 - - - 4 - . .', b: '7 - 7 8 9 - 7 - 8 - 6 - 4 - - - 5 - 5 6 7 - 5 - 4 - 1 - 0 - . .', ca: [0, 0, [3, 0], 4], cb: [0, 4, 3, [4, 0]] },
  { id: 'low', name: 'Eleven Years of Low Tide', how: 'Slow and sorry', need: 8, key: 57, mode: 'minor', beat: .33, bar: 6, form: 'AABBAB', a: '4 - 2 4 - 7 5 - 4 2 - - 3 - 2 3 - 5 4 - - - . .', b: '9 - 7 8 - 6 7 - 4 5 - - 3 - 5 4 - 1 0 - - - . .', ca: [0, 5, 3, 4], cb: [[0, 4], 5, [3, 4], 0] },
  { id: 'loud', name: 'Audrey Cannot Hear You', how: 'A march, loud', need: 14, key: 57, mode: 'dorian', beat: .19, bar: 8, form: 'AABBAABB', a: '0 - 0 - 4 - 4 - 5 - 4 - 2 - - - 3 - 2 - 0 - 2 - 1 - - - - - . .', b: '7 - 7 - 6 - 4 - 5 - 3 - 4 - - - 3 - 5 - 4 - 1 - 0 - - - - - . .', ca: [0, [3, 0], [3, 0], 4], cb: [[0, 4], [3, 0], [3, 4], 0] },
  { id: 'last', name: 'One More Before the Tide', how: 'Very quick', need: 22, key: 59, mode: 'dorian', beat: .18, bar: 6, form: 'AABBAABB', a: '7 - 4 5 - 4 7 - 8 9 - 7 8 - 5 6 - 5 4 - - 7 - .', b: '11 - 9 10 - 8 9 - 7 8 - 6 7 - 5 6 - 4 7 - - - . .', ca: [0, 0, 6, 0], cb: [[0, 6], [0, 6], [3, 4], 0] },
];
const half = (c, two) => Array.isArray(c) ? c[two ? 1 : 0] : c, near = (chord, to) => { let best = null; for (const q of [0, 2, 4]) for (let o = -7; o <= 21; o += 7) { const s = chord + q + o; if (best === null || Math.abs(s - to) < Math.abs(best - to)) best = s; } return best; };
// Every note of every part: t in seconds, step in the scale, n how long in seconds, lane 0 to 2, strong: kept when you ask for it gentle.
const memo = {};
export function chart(i) {
  if (memo[i]) return memo[i]; const S = SONGS[i], B = S.beat, H = S.bar / 2, out = PARTS.map(() => []), A = parse(S.a), Q = parse(S.b), len = A.length, bars = len / S.bar; let high = 9;
  const put = (p, k, step, n, strong, x = {}) => out[p].push({ t: +(k * B).toFixed(4), step, n: +(n * B).toFixed(3), strong, ...x });
  [...S.form].forEach((f, s) => { const at = s * len, m = f === 'A' ? A : Q, ch = f === 'A' ? S.ca : S.cb;
    m.forEach((o, k) => { if (o) put(0, at + k, o.step, o.n, S.waltz ? k % S.bar !== 2 : k % H === 0); });
    for (let b = 0; b < bars; b++) { const k = at + b * S.bar, c0 = half(ch[b], 0), c1 = half(ch[b], 1), end = b === bars - 1, last = end && s === S.form.length - 1;
      const w1 = near(c0, high + (b % 2 ? 1 : -1)), w2 = near(c1, w1 + (b % 2 ? -2 : 2)); high = Math.max(7, Math.min(13, w2)); put(1, k, w1, H, true); if (!last) { put(1, k + H, w2, end ? H : H - (S.bar === 8 ? 2 : 1), true); if (!end) put(1, k + S.bar - (S.bar === 8 ? 2 : 1), (w1 + w2 >> 1) + (w1 === w2 ? 1 : 0), 1, false); }
      const off = S.waltz ? [2, 4] : S.bar === 6 ? [2, 5] : [2, 6]; for (const q of off) if (!(last && q > off[0])) put(2, k + q, q >= H ? c1 : c0, 1, q === off[1]);
      put(3, k, c0 - 14, H, true); if (!last && !(S.waltz && b % 2)) put(3, k + (S.waltz ? 4 : H), c1 === c0 ? c0 - 10 : c1 - 14, H * .8, false); if (end && !last && f === 'B') put(3, k + S.bar - 1, c1 - 13, 1, false);
      const kit = S.waltz ? [[0, 0], [2, 1], [4, 2]] : S.bar === 6 ? [[0, 0], [2, 1], [3, 2], [5, 1]] : [[0, 0], [2, 1], [4, 2], [6, 1]]; for (const [q, l] of end && !last && !S.waltz ? [[0, 0], [H, 2], [H + (S.bar === 8 ? 2 : 1), 2], [S.bar - 1, 0]] : kit) if (!(last && q)) put(4, k + q, l, 1, q === 0 || q === H, { lane: l });
      put(5, k, near(c0, 14), H, true); if (b % 2 === 0 || S.waltz) put(5, k + H, near(c1, 16), H, false); if (end && !last && !(b % 2 === 0 || S.waltz)) put(5, k + H, near(c1, 18), H, false); } });
  const T = S.form.length * len; [0, 9, 0, -14, 0, 14].forEach((s, p) => put(p, T, s === 9 ? 7 : s, S.bar, true, p === 4 ? { lane: 0 } : {})); // and everybody lands on it together
  out.forEach((l, p) => { l.sort((x, y) => x.t - y.t); if (p === 4) return; const span = S.bar * B * 4; for (const o of l) { const g = l.filter(q => (q.t / span | 0) === (o.t / span | 0)).map(q => q.step), lo = Math.min(...g), hi = Math.max(...g); o.lane = hi === lo ? 1 : Math.round((o.step - lo) / (hi - lo) * 2); } if (p === 2) l.forEach((o, i) => { o.lane = [0, 2, 1, 2][i % 4]; }); });
  return memo[i] = { parts: out, len: +(T * B).toFixed(3), S };
}
export const TRUE = .085, NEAR = .18, LEAD = 3.2, TAIL = 2.2; // how close is close; a count in; a breath after
// One player's go at one part.
export class Turn {
  constructor(song, part, easy) { this.song = song; this.part = part; this.easy = easy; this.all = chart(song).parts[part]; this.notes = this.all.filter(o => o.strong || !easy).map(o => ({ ...o, s: 0 })); this.i = 0; this.hit = this.near = this.miss = this.stray = this.run = this.best = 0; }
  // Which way it went, or null if there was nothing there to hit.
  tap(lane, t) { let o = null; for (let i = this.i; i < this.notes.length; i++) { const q = this.notes[i]; if (q.t > t + NEAR) break; if (!q.s && q.lane === lane && t - q.t <= NEAR && (!o || Math.abs(q.t - t) < .04)) o = q; } /* the oldest one still open, unless a later one is dead on */ if (!o) { this.stray++; this.run = 0; return null; } const good = Math.abs(o.t - t) <= TRUE; o.s = good ? 2 : 1; good ? this.hit++ : this.near++; this.run++; this.best = Math.max(this.best, this.run); return o; }
  step(t) { let n = 0; while (this.i < this.notes.length && this.notes[this.i].t < t - NEAR) { const o = this.notes[this.i++]; if (!o.s) { o.s = -1; this.miss++; this.run = 0; n++; } } return n; }
  get sofar() { const n = this.hit + this.near + this.miss; return n ? Math.max(0, (this.hit + this.near * .65 - this.stray * .25) / n) : 1; }
  get score() { return Math.max(0, (this.hit + this.near * .65 - this.stray * .25) / this.notes.length); }
  get stars() { const s = this.score; return Math.min(this.easy ? 2 : 3, s >= .9 ? 3 : s >= .72 ? 2 : s >= .45 ? 1 : 0); }
}
// ---------- what is kept ----------
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, SETS_A_DAY = 3;
export const band = ch => ch.band ||= { s: {}, day: '', n: 0, duo: 0 };
export const starsOf = (ch, song, part) => +(ch.band?.s[SONGS[song].id]?.[part] || 0);
export const allStars = ch => Object.values(ch.band?.s || {}).reduce((n, s) => n + [...s].reduce((a, q) => a + +q, 0), 0);
export const played = ch => PARTS.filter((_, p) => SONGS.some((_, i) => starsOf(ch, i, p))).length;
export const knows = (ch, i) => allStars(ch) >= SONGS[i].need;
// New stars are worth a penny each, and three times a day people put salt in the hat.
export function applaud(ch, song, part, stars, friends = 0, now = today()) {
  const b = band(ch), id = SONGS[song].id, had = starsOf(ch, song, part), knew = SONGS.filter((_, i) => knows(ch, i)).length, up = Math.max(0, stars - had); if (up) b.s[id] = [...(b.s[id] || '000000')].map((q, i) => i === part ? stars : q).join('');
  if (b.day !== now) { b.day = now; b.n = 0; } let salt = 0; if (stars && b.n < SETS_A_DAY) { b.n++; salt = Math.round((10 + ch.lvl * 6) * stars * (friends ? 1.5 : 1)); ch.salt += salt; } if (stars && friends) b.duo = Math.min(9999, b.duo + 1); const p = up + (stars && friends ? 1 : 0); if (p) { const q = purse(ch); q.p = Math.min(999, q.p + p); }
  return { had, up, salt, pennies: p, song: SONGS.filter((_, i) => knows(ch, i)).length > knew ? SONGS[knew].name : null };
}
export function safeBand(v) { if (!v || typeof v !== 'object') return undefined; const s = {}, n = (q, m) => Math.max(0, Math.min(m, Math.floor(+q) || 0)); for (const S of SONGS) if (/^[0-3]{6}$/.test(v.s?.[S.id]) && v.s[S.id] !== '000000') s[S.id] = v.s[S.id]; return { s, day: /^\d{4}-\d\d?-\d\d?$/.test(v.day) ? v.day : '', n: n(v.n, SETS_A_DAY), duo: n(v.duo, 9999) }; }
export const HEARD = [['The gulls left. It may not have been you.', 'Somebody shut a window. Kindly.'], ['Nobody left. That is the main thing.', 'Marn is tapping one foot. She denies it.'], ['Wick has turned the lamp to face you.', 'Odile gave you a discount, in her head.'], ['They want another. They are quite firm about it.', 'Even the cats sat still for the end.']];
// ---------- who is playing, as everybody in the harbour knows it ----------
// w.band: { song, t0 (w.time), who: { id: part }, from }. Parts are chosen beforehand and told to whoever is about.
export function pick(w, part) { w.part = part; w.send(['bl', part]); }
export function strike(w, song) { if (w.band || !SONGS[song] || !knows(w.ch, song) || !(w.part >= 0)) return false; w.send(['bs', song]); begin(w, song, w.id); return true; }
function begin(w, song, from) { const who = {}; if (w.part >= 0) who[w.id] = w.part; for (const p of w.inZone()) if (p.part >= 0 && !Object.values(who).includes(p.part)) who[p.id] = p.part; w.band = { song, t0: w.time + LEAD, who, from, how: {} }; }
export function leave(w) { if (w.part >= 0) pick(w, -1); w.part = -1; if (w.band) { delete w.band.who[w.id]; if (!Object.keys(w.band.who).length) w.band = null; } }
export function heardBand(w, p, m) {
  const k = m[0], n = Math.floor(+m[1]); if (k === 'bl') { p.part = n >= 0 && n < PARTS.length ? n : -1; if (m[2] === undefined && w.part >= 0) w.send(['bl', w.part, 1]); if (p.part < 0 && w.band) { delete w.band.who[p.id]; if (!Object.keys(w.band.who).length) w.band = null; } }
  else if (k === 'bs') { if (w.band || !SONGS[n] || !w.zone.def.town || !(p.part >= 0)) return; if (!(w.part >= 0)) w.say(`${p.name} is playing ${SONGS[n].name}`, 'good'); begin(w, n, p.id); if (!(p.id in w.band.who)) w.band.who[p.id] = p.part; }
  else if (k === 'ba' && w.band && p.id in w.band.who) w.band.how[p.id] = Math.max(0, Math.min(9, n || 0)) / 9;
}
export function stepBand(w) { const b = w.band; if (!b) return; for (const id in b.who) if (id !== w.id && !w.inZone().some(p => p.id === id)) delete b.who[id]; if (w.time > b.t0 + chart(b.song).len + TAIL || !Object.keys(b.who).length) w.band = null; }
