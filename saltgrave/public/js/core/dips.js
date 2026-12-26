// The Blue Hole's board. Kept apart from the dive itself: this needs the characters, and the characters need the dive.
import { DEEPEST, dayNo } from './dive.js';
import { cleanName } from './character.js';
const int = (v, top) => Number.isFinite(+v) ? Math.max(0, Math.min(top, Math.floor(+v))) : 0;
/** A line on the shared board, from anywhere. */
export function safeDip(v) { const o = { k: int(v?.k, 1e6), v: int(v?.v, 1e5), d: int(v?.d, DEEPEST), n: cleanName(v?.n) }; return o.k && o.v ? o : null; }
export const dayTable = (rows, day = dayNo()) => rows.filter(r => r.k === day).sort((a, b) => b.v - a.v || a.d - b.d);
