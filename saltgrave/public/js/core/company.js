// A company: friends who sail under one flag. Everybody has one paper with what they did for it, and the sum is the company's.
// It works whether or not you are ever on at the same time. Alone you add a little, together a good deal more.
import { CLASSES } from './data.js'; import { cleanName } from './character.js'; import { partyId } from './calls.js'; import { hash } from './rng.js'; import { safeStroke } from './wet.js';
export const RANKS = ['Raft', 'Dinghy', 'Skiff', 'Smack', 'Lugger', 'Ketch', 'Schooner', 'Brig', 'Frigate', 'Flagship'], NEED = [0, 12, 32, 64, 112, 180, 280, 420, 620, 900], MOST_HANDS = 12;
export const FLAGC = ['#f6f1e2', '#1c2a30', '#d8452f', '#f08a3c', '#ffd65a', '#3f8f5a', '#3a7fb0', '#7a4f9a'], FLAGNAMES = ['White', 'Black', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple'], PATTERNS = ['Plain', 'Halves', 'Top and bottom', 'Stripes', 'Corner to corner', 'Cross', 'Border', 'Quarters'], MOST_STROKES = 14;
const int = (v, hi) => Math.max(0, Math.min(hi, Math.floor(+v) || 0)); export const DEEDS = { b: [5, 'boss beaten together', 'bosses beaten together'], w: [3, 'game won against each other', 'games won against each other'], s: [1, 'boss beaten alone', 'bosses beaten alone'], k: [1 / 25, 'monster felled together', 'monsters felled together'] }, CAP = { b: 2000, w: 2000, s: 2000, k: 200000 };
export const safeName = v => typeof v === 'string' ? v.replace(/[^\p{L}\p{N} '_-]/gu, '').trim().slice(0, 20) : '';
export function safeFlag(v) { if (!v || typeof v !== 'object') return null; const s = Array.isArray(v.s) ? v.s.slice(0, MOST_STROKES).map(q => ({ c: int(q?.c, 7), p: safeStroke(q?.p) })).filter(q => q.p) : []; return { a: int(v.a, 7), b: int(v.b, 7), p: int(v.p, PATTERNS.length - 1), s }; }
/** The way back: numbers only, short. */
export const packFlag = f => ({ a: f.a, b: f.b, p: f.p, s: f.s.map(q => ({ c: q.c, p: q.p.flatMap(a => [Math.round(a[0]), Math.round(a[1])]) })) });
/** Weeks begin on a Monday, the same for everybody. */
export const weekOf = (t = Date.now()) => Math.floor((t / 864e5 + 3) / 7), daysLeft = (t = Date.now()) => 7 - Math.floor((t / 864e5 + 3) % 7);
/** So many points in the week, for all of you together. More hands, more to do, but less for each. */
export const goalOf = n => 12 + 8 * Math.min(MOST_HANDS, Math.max(1, n));
export const weekPoints = (hands, w = weekOf()) => Math.floor(hands.reduce((n, r) => n + (r.w?.n === w ? worthOf(r.w.d) : 0), 0));
const deeds = v => Object.fromEntries(Object.keys(DEEDS).map(k => [k, int(v?.[k], CAP[k])]));
/** A few words for the others: letters, figures and plain marks. */
export const safeNote = v => typeof v === 'string' ? v.replace(/[^\p{L}\p{N}\p{P}\p{Zs}\p{So}+=~^$]/gu, '').replace(/[<>]/g, '').trim().slice(0, 90) : '';
export function safeMate(v) { const p = safeName(v?.p); if (partyId(p) === 'p-') return null; const f = safeFlag(v.f), t = safeNote(v.t); return { ...(Number.isInteger(v.w?.n) && v.w.n > 0 && v.w.n < 1e5 ? { w: { n: v.w.n, d: deeds(v.w.d), t: Math.max(0, Math.min(999, Math.round((+v.w.t || 0) * 10) / 10)) } } : {}), ...(t ? { t, ta: Number.isFinite(v.ta) ? Math.min(v.ta, Date.now() + 6e4) : 0 } : {}), p, n: cleanName(v.n), c: Object.hasOwn(CLASSES, v.c) ? v.c : 'breaker', l: Math.max(1, int(v.l, 99)), d: deeds(v.d), at: Number.isFinite(v.at) ? v.at : 0, ...(f ? { f, fa: Number.isFinite(v.fa) ? Math.min(v.fa, Date.now() + 6e4) : 0 } : {}) }; }
export const worthOf = d => Object.keys(DEEDS).reduce((n, k) => n + (d[k] || 0) * DEEDS[k][0], 0);
/** Everybody in it, whoever did most first. Two spellings of one name are one company, as they are one party. */
export const roll = (rows, name) => rows.filter(r => partyId(r.p) === partyId(name)).sort((a, b) => worthOf(b.d) - worthOf(a.d) || (a.id < b.id ? -1 : 1)).slice(0, MOST_HANDS);
export const pointsOf = hands => Math.floor(hands.reduce((n, r) => n + worthOf(r.d), 0));
export const levelOf = n => NEED.findLastIndex(q => n >= q) + 1;
const PLAIN = [[2, 0], [6, 4], [5, 1], [7, 0], [1, 4], [3, 1], [6, 0], [2, 4]];
/** Until somebody draws one, the name decides. */
export const firstFlag = name => { const h = hash(partyId(name)) >>> 0, [a, b] = PLAIN[h % PLAIN.length]; return { a, b, p: 1 + (h >>> 5) % (PATTERNS.length - 1), s: [] }; };
/** The newest one anybody in it drew. */
export const flagOf = (hands, name) => hands.filter(r => r.f).sort((a, b) => b.fa - a.fa || (a.id < b.id ? -1 : 1))[0]?.f || firstFlag(name);
/** What has been done since the last look: {b, s, k}. `book` is the hero's own count of each kind beaten. */
export function tallyOf(book, was, isBoss, together) { const d = { b: 0, s: 0, k: 0 }; if (was) for (const k in book) { const n = book[k] - (was[k] || 0); if (!(n > 0) || n > 300) continue; if (isBoss(k)) d[together ? 'b' : 's'] += n; else if (together) d.k += n; } return d; }
export const addDeeds = (a, b) => Object.fromEntries(Object.keys(DEEDS).map(k => [k, int((a?.[k] || 0) + (b?.[k] || 0), CAP[k])]));
/** One crate for each rank beyond the best you have ever had one for, whatever flag that was under. */
export const cratesDue = (level, got) => Math.max(0, level - Math.max(1, int(got, RANKS.length)));
/** Where the pole goes: open ground a few steps from where you come in, and as far as may be from anybody standing about. */
export function poleSpot(z) {
  if (z.pole !== undefined) return z.pole; const s = z.spawn, near = [...(z.npcs || []), ...(z.finds || []), ...(z.props || []), ...(z.exit ? [z.exit] : [])]; let best = null, bv = .9; for (let i = 0; i < 48; i++) { const a = i * 2.4, r = 1.7 + i % 6 * .55, x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r; if (!z.free(x, y, .45) || !z.sight(s.x, s.y, x, y)) continue; const v = Math.min(3, ...near.map(o => Math.hypot(o.x - x, o.y - y))) - r * .12; if (v > bv) { bv = v; best = { x, y }; } } return z.pole = best;
}
