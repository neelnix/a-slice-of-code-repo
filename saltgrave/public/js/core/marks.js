// Marks on the doorframe. At level sixty you have stopped getting taller, but nobody has stopped measuring: everything you
// learn from then on goes towards the next pencil line. Each line is one small point to put where you like, two hundred of
// them in all, twenty-five to a row, and they can be rubbed out and drawn again whenever you please.
export const MOST = 200, ROW = 25;
export const ROWS = [
  ['taller', 'Taller', 'lifeInc', .6], ['stronger', 'Stronger', 'dmgInc', 1.6], ['quicker', 'Quicker', 'speed', .3], ['legs', 'Longer legs', 'move', .24],
  ['skin', 'Thicker skin', 'dr', .16], ['eyes', 'Sharper eyes', 'crit', 1.6], ['louder', 'Louder', 'areaSize', .5], ['luck', 'Luckier', 'rarity', 1.6],
];
// The first few come one or two to a place, the last ones a few places to each.
export const need = n => Math.round(45000 * (1 + n * .02));
const at = ch => ch.marks ||= { n: 0, xp: 0, on: ROWS.map(() => 0) }, int = (v, hi) => Math.max(0, Math.min(hi, Math.floor(+v) || 0));
export const marksOf = ch => ch.marks?.n || 0, spent = ch => ch.marks ? ch.marks.on.reduce((a, b) => a + b, 0) : 0, toPut = ch => marksOf(ch) - spent(ch);
export const partWay = ch => marksOf(ch) >= MOST ? 1 : (ch.marks?.xp || 0) / need(marksOf(ch));
export function measure(ch, amount) { // how many new lines it came to
  if (!(amount > 0)) return 0; const m = at(ch), was = m.n; if (m.n >= MOST) return 0; m.xp += Math.round(amount);
  while (m.n < MOST && m.xp >= need(m.n)) { m.xp -= need(m.n); m.n++; } if (m.n >= MOST) m.xp = 0; return m.n - was;
}
export function put(ch, i, n = 1) { if (!ch.marks || !ROWS[i]) return 0; const k = Math.min(n, toPut(ch), ROW - ch.marks.on[i]); if (k > 0) ch.marks.on[i] += k; return Math.max(0, k); }
export function wipe(ch) { if (!spent(ch)) return false; ch.marks.on = ROWS.map(() => 0); return true; }
// One each in turn, the shortest row first.
export function spread(ch) { let k = 0; while (toPut(ch) > 0) { const on = ch.marks.on, i = on.indexOf(Math.min(...on)); if (!put(ch, i)) break; k++; } return k; }
export const marksStats = ch => { const o = {}; ch.marks?.on.forEach((v, i) => { if (v) o[ROWS[i][2]] = Math.round(v * ROWS[i][3] * 100) / 100; }); return o; };
// From a save or a code: never more on the rows than there are lines on the door.
export function safeMarks(v) {
  if (!v || typeof v !== 'object') return null; const n = int(v.n, MOST), m = { n, xp: n >= MOST ? 0 : int(v.xp, need(n) - 1), on: ROWS.map((_, i) => int(Array.isArray(v.on) ? v.on[i] : 0, ROW)) };
  if (m.on.reduce((a, b) => a + b, 0) > n) m.on = ROWS.map(() => 0); return m.n || m.xp ? m : null;
}
