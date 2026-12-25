// The picture of a thing you own, for every page that shows one, and the moment you find something for the first time.
import { goodOf, teach } from '../render/goods.js'; import { UNIQUE_ART } from '../render/goods2.js'; import { piecePic, runePic } from '../render/stones.js'; import { describe, gradeOf } from '../core/items.js'; import { UNIQUES } from '../core/data.js';
teach(UNIQUE_ART);
export const goodIcon = it => goodOf(it, gradeOf), uniqueIcon = u => goodOf({ u: u.id, base: u.base }, () => 2);
const SHOTS = new Map();
// The same picture for a canvas. Null until it has loaded, which takes a frame or two the first time.
export const goodImage = it => shot(it.u || it.base + gradeOf(it), () => goodIcon(it)), runeImage = id => shot('r' + id, () => runePic(id)), pieceImage = id => shot('c' + id, () => piecePic(id));
function shot(key, draw) { let o = SHOTS.get(key); if (!o) { o = new Image(); o.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(draw().replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"')); SHOTS.set(key, o); if (SHOTS.size > 160) SHOTS.delete(SHOTS.keys().next().value); } return o.complete && o.naturalWidth ? o : null; }
const esc = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q])); let gone = 0;
export function showFind(el, it) { const u = UNIQUES.find(q => q.id === it.u); if (!el || !u) return; const says = describe(it).flavour; el.innerHTML = `<div>${goodIcon(it)}</div><p><small>First time found</small><b>${esc(u.name)}</b>${says ? `<span>${esc(says)}</span>` : ''}</p>`; el.hidden = false; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); clearTimeout(gone); gone = setTimeout(() => { el.hidden = true; }, 4600); }
