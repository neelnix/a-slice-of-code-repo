// The wardrobe: wear the look of anything unique you have ever found over whatever you really have on, or leave a piece
// undrawn. Only the picture changes. What friends see travels in the same few letters as before.
import { CLASSES, UNIQUES } from './data.js';
import { baseOf, makeItem, slotOf } from './items.js';
export const LOOK_SLOTS = ['weapon', 'helm', 'body', 'gloves', 'boots', 'belt', 'amulet'], BARE = '-';
const byId = Object.fromEntries(UNIQUES.map(u => [u.id, u])), made = new Map();
const piece = id => { if (!made.has(id)) made.set(id, makeItem({ lvl: byId[id].lvl, unique: id, seed: 1 })); return made.get(id); };
const fits = (ch, slot, id) => Object.hasOwn(byId, id) && ch.found.includes(id) && slotOf(piece(id)) === slot && (slot !== 'weapon' || baseOf(piece(id)).fam === CLASSES[ch.cls].fam);
export const bareable = slot => slot !== 'weapon' && slot !== 'body';
export const looksFor = (ch, slot) => UNIQUES.filter(u => fits(ch, slot, u.id));
export const lookOf = (ch, slot) => ch.looks?.[slot] ?? '';
export function safeLooks(ch, raw) {
  if (!raw || typeof raw !== 'object') return undefined; const out = {};
  for (const s of LOOK_SLOTS) { const v = Object.hasOwn(raw, s) ? raw[s] : ''; if (v === BARE ? bareable(s) : typeof v === 'string' && fits(ch, s, v)) out[s] = v; }
  return Object.keys(out).length ? out : undefined;
}
// A new object every time, so whoever draws you can tell by looking that something changed.
export function setLook(ch, slot, v) { if (!LOOK_SLOTS.includes(slot)) return false; const next = safeLooks(ch, { ...ch.looks, [slot]: v }); if (v && next?.[slot] !== v) return false; if (next) ch.looks = next; else delete ch.looks; return true; }
export function dressed(ch) {
  if (!ch.looks) return ch.gear; const g = { ...ch.gear };
  for (const s of LOOK_SLOTS) { const v = ch.looks[s]; if (v === BARE) delete g[s]; else if (v && Object.hasOwn(byId, v)) g[s] = piece(v); } return g;
}
