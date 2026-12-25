// What the house gives you when enough of its guests have signed the book. Kept apart so that inn.js need not know about items.
import { RUNES } from './data.js';
import { makeItem } from './items.js';
import { MILES } from './inn.js';
export function innPresents(w, r) {
  const ch = w.ch, lvl = Math.max(8, ch.lvl), out = [], named = n => { for (let i = 0; i < n; i++) out.push({ k: 'item', item: makeItem({ lvl, rar: 3 }) }); }, rune = () => { const left = Object.keys(RUNES).filter(k => !ch.runes[k]), l = left.length ? left : Object.keys(RUNES); out.push({ k: 'rune', id: l[Math.random() * l.length | 0] }); };
  for (const m of r.miles) { if (m === 0 || m === 4) rune(); if (m === 1 || m === 3) named(1); if (m === 5 || m === 7) named(2); if (m === 6) named(3); if (m === 8) { named(3); rune(); } }
  if (out.length) w.drop(out, w.me.x + .8, w.me.y + .4); return r.miles.map(m => MILES[m][1] + (m === 2 ? ', in the wardrobe' : m === 8 ? '' : ', on the pier'));
}
