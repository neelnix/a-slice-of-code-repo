// The pattern book on the workbench: what an item could teach, what could be stamped on it, and what you know.
import { PATTERNS, fitting, learn, lessons, patText, stamp, stampCost } from '../core/patterns.js';
import { itemName } from '../core/items.js';
import { store, saveStash } from '../save.js';
import { sfx } from '../audio.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), fmt = n => Math.round(n).toLocaleString('en');
export function patternCard(ui, it) {
  const { ch } = ui, p = ui.pick, l = lessons(ch, it), can = it.rar < 3 && !it.h && p.where !== 'shop' ? fitting(ch, it) : [], on = can.find(q => q.id === p.pat), c = stampCost(it), was = on && on.over >= 0 ? it.mods[on.over] : null;
  const teach = l.some(q => q.news) ? `<h4>Break it up and learn one</h4><div class="wishes">${l.map(q => `<button data-do="patlearn" data-i="${q.i}" class="${p.sure === 'learn' + q.i ? 'on' : ''}" ${q.news ? '' : 'disabled'}>${p.sure === 'learn' + q.i ? 'Really lose the item?' : `${esc(patText(q.a, q.v))}${q.news ? '' : ' <small>known</small>'}`}</button>`).join('')}</div>` : '';
  const press = can.length ? `<h4>Stamp a pattern on it</h4><div class="wishes">${can.map(q => `<button data-do="patpick" data-k="${q.id}" class="${on === q ? 'on' : ''}" aria-pressed="${on === q}">${esc(patText(q.id, q.v))}</button>`).join('')}</div>${on ? `<button class="btn main" data-do="patstamp" ${ch.salt < c ? 'disabled' : ''}>Stamp it for ${fmt(c)} salt</button><p class="dim">${was ? `It goes in place of ${esc(patText(was.a, was.v))}.` : it.rar ? 'There is room for it.' : 'This makes it a magic item.'}</p>` : ''}` : ''; return teach || press ? `<section class="pats">${teach}${press}</section>` : '';
}
export function patternBook(ui) {
  const p = ui.ch.pats || {}, n = Object.keys(p).length; return `<details class="notes" data-book="1" ${ui.book || !n ? 'open' : ''}><summary>The pattern book, ${n} of ${PATTERNS.length} learnt</summary><p class="dim">Pick a magic or rare item from your bag and break it up: you lose it, and know one of its modifiers for good. Then stamp that on something else. An item takes one stamp, which you can change. A copy goes up to 90% of the best there is.</p>${n ? `<ul class="known">${PATTERNS.filter(k => p[k]).map(k => `<li>${esc(patText(k, p[k]))}</li>`).join('')}</ul>` : ''}</details>`;
}
export function patternDo(ui, k, d) {
  const { ch, w } = ui, it = ui.find(), p = ui.pick; if (!it || !p || p.where === 'shop') return;
  if (k === 'patlearn') { const tag = 'learn' + d.i; if (p.sure !== tag) { p.sure = tag; return ui.render(); } const l = learn(ch, it, +d.i); if (!l) return; ui.pick = null; sfx('crack'); sfx('quest'); w.say(`Learnt: ${patText(l.a, l.v)}`, 'good'); ui.g.persist(); return ui.changed(); }
  if (k === 'patpick') { p.pat = p.pat === d.k ? null : d.k; return ui.render(); }
  if (k === 'patstamp') { const n = stamp(ch, it, p.pat); if (!n) return; const s = Object.keys(ch.gear).find(s => ch.gear[s] === it); if (s) ch.gear[s] = n; else if (p.where === 'stash') { store.stash[store.stash.indexOf(it)] = n; saveStash(); } else ch.bag[ch.bag.indexOf(it)] = n; p.pat = null; ch.stamps = Math.min(9999, (ch.stamps || 0) + 1); sfx('clank'); w.say(`${itemName(n)} is stamped`, 'good'); ui.g.persist(); return ui.changed(); }
}
