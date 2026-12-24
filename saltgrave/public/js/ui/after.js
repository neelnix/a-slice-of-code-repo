// The page where you say what you are after.
import { DRAWERS, MOST, WISHES, inDrawer, need, starAll, starred, suggest } from '../core/after.js';
import { slotOf } from '../core/items.js';
import { STASH } from '../core/character.js';
import { store } from '../save.js';
export const STAR = '<svg class="star" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .6 7.6 4.2l3.9.4-2.9 2.6.8 3.8L6 9.1 2.6 11l.8-3.8L.5 4.6l3.9-.4z"/></svg>';
export function afterPage(ui) {
  const { ch } = ui, a = ch.after, on = k => a?.w.includes(k), has = [...ch.bag, ...store.stash].filter(it => starred(ch, it)).length;
  return ['What you are after', `<p>Pick what you want on your gear. Finds that have it get a star and a chime, are picked up whatever your loot filter says, and are never sold with the rest.</p>
    <div class="row"><button class="btn${a ? '' : ' main'}" data-do="aftersuggest">Suggest for my build</button>${a ? '<button class="btn" data-do="afternone">Clear</button>' : ''}</div>
    <h3>Modifiers <span>${a?.w.length || 0} of ${MOST}</span></h3><div class="wishes">${WISHES.map(([id, name]) => `<button data-do="afterpick" data-k="${id}" class="${on(id) ? 'on' : ''}" aria-pressed="${!!on(id)}" ${!on(id) && (a?.w.length || 0) >= MOST ? 'disabled' : ''}>${name}</button>`).join('')}</div>
    <h3>How many of them must a find have?</h3><div class="wishes few">${[1, 2, 3, 4].map(n => `<button data-do="aftern" data-n="${n}" class="${a?.w.length && need(a) === n ? 'on' : ''}" aria-pressed="${!!a?.w.length && need(a) === n}" ${(a?.w.length || 0) < n ? 'disabled' : ''}>${n === 1 ? 'Any one' : n}</button>`).join('')}</div>
    <h3>And</h3><div class="wishes"><button data-do="afteruniq" class="${a?.u ? 'on' : ''}" aria-pressed="${!!a?.u}">Uniques I have never found</button></div>${a ? `<p class="dim">${has ? `${has} ${has === 1 ? 'thing' : 'things'} in your bag and locker ${has === 1 ? 'has' : 'have'} a star.` : 'Nothing in your bag or locker has a star yet.'}</p>` : ''}`];
}
export function afterDo(ui, k, d) {
  const { ch, w } = ui, a = ch.after ? { ...ch.after, w: [...ch.after.w] } : { w: [], n: 2 };
  if (k === 'afterpick') { const i = a.w.indexOf(d.k); if (i >= 0) a.w.splice(i, 1); else if (a.w.length < MOST) a.w.push(d.k); } else if (k === 'aftern') a.n = +d.n; else if (k === 'afteruniq') { if (a.u) delete a.u; else a.u = 1; }
  const next = k === 'afternone' ? null : k === 'aftersuggest' ? suggest(ch, w.st, w.num(ch.bar[0] || 'swing').sk) : a; if (next && (next.w.length || next.u)) ch.after = next; else delete ch.after;
  starAll(ch, w.ground); const y = ui.body.scrollTop; ui.changed(); ui.body.scrollTop = y; ui.g.persist();
}
export function locker(ui) {
  const { ch } = ui, all = store.stash, d = ui.drawer || 'all', l = all.filter(it => inDrawer(ch, d, it, slotOf(it))), put = ch.bag.filter(it => !it.h && !it.lock && starred(ch, it)).length;
  const bar = all.length > 8 || d !== 'all' ? `<div class="wishes drawers">${DRAWERS.filter(([k]) => k !== 'star' || ch.after).map(([k, t]) => `<button data-do="drawer" data-k="${k}" class="${d === k ? 'on' : ''}" aria-pressed="${d === k}">${t} <small>${all.filter(it => inDrawer(ch, k, it, slotOf(it))).length}</small></button>`).join('')}</div>` : '';
  return `<section class="shop"><h3>Locker, shared by your characters (${all.length}/${STASH})</h3>${bar}${l.length ? `<div class="grid">${l.map(x => ui.cell(x, 'stash')).join('')}</div>` : `<p class="dim">${all.length ? 'Nothing like that in here.' : 'Empty. Pick an item from your bag to store it.'}</p>`}<div class="row">${all.length > 1 ? '<button class="btn" data-do="sortstash">Sort</button>' : ''}${put ? `<button class="btn" data-do="storestars" ${all.length >= STASH ? 'disabled' : ''}>Store ${put} starred</button>` : ''}<button class="btn" data-do="wants">What you are after</button></div></section>`;
}
