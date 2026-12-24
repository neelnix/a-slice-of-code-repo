// What a creature leaves behind when it goes: apart from tub.js, because making things needs more of the game than raising one does.
import { makeItem } from './items.js';
import { TOP_RANK } from './tub.js';
export const ITEM_WORDS = r => `${r === TOP_RANK ? `Salt, ${2 + r * 2} rare things and a unique` : `Salt and ${2 + r * 2} rare things`}. The bigger it is, the more it finds.`;
export function letGoItems(w, r) { const ch = w.ch, lvl = Math.max(1, ch.lvl), l = Array.from({ length: r.made }, () => ({ k: 'item', item: makeItem({ lvl, rar: 2 }) })); if (r.unique) l.push({ k: 'item', item: makeItem({ lvl, rar: 3 }) }); ch.salt += r.salt; const n = w.zone.npcs?.find(n => n.k === 'tub') || w.me; w.drop(l, w.me.x + (n.x - w.me.x) * .3, w.me.y + (n.y - w.me.y) * .3); }
