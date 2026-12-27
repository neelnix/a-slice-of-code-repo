// The workbench again: a unique can be unpicked for one odd thing it does, and that sewn onto a rare.
import { ODD, ONLY, SEW_FROM, oddOf, oddText, sewCost, sewOn, sewable, sewnOn, unpick } from '../core/stitch.js'; import { itemName } from '../core/items.js'; import { SLOT_NAMES } from '../core/data.js'; import { store, saveStash } from '../save.js'; import { sfx } from '../audio.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), fmt = n => Math.round(n).toLocaleString('en');
export function sewCard(ui, it) {
  const { ch } = ui, p = ui.pick; if (p.where === 'shop') return ''; const l = oddOf(ch, it), can = sewable(ch, it), on = can.find(q => q.k === p.sew), c = on ? sewCost(it) : 0;
  const teach = l.some(q => q.news) ? `<h4>Unpick it and keep one thing it does</h4><div class="wishes">${l.map(q => `<button data-do="sewlearn" data-k="${q.k}" class="${p.sure === 'sew' + q.k ? 'on' : ''}" ${q.news ? '' : 'disabled'}>${p.sure === 'sew' + q.k ? 'Really lose the item?' : `${esc(oddText(q.k, q.v))}${q.news ? '' : ' <small>known</small>'}`}</button>`).join('')}</div><p class="dim">You lose the item. What you keep can be sewn onto any rare${ch.lvl < SEW_FROM ? `, from level ${SEW_FROM}` : ''}.</p>` : '';
  const sew = can.length ? `<h4>Sew on something odd</h4><div class="wishes">${can.map(q => `<button data-do="sewpick" data-k="${q.k}" class="${on === q ? 'on' : ''}" aria-pressed="${on === q}">${esc(oddText(q.k, q.v))}</button>`).join('')}</div>${on ? `<button class="btn main" data-do="sewgo" ${ch.salt < c ? 'disabled' : ''}>Sew it on for ${fmt(c)} salt</button><p class="dim">${it.sew ? `It goes in place of ${esc(oddText(...it.sew))}. ` : ''}Only one sewn thing works at a time.</p>` : ''}` : ''; return teach || sew ? `<section class="pats">${teach}${sew}</section>` : '';
}
/** On the item itself: whether the sewn line is doing anything. */
export function sewNote(ch, it, p) {
  if (!it.sew || p.where !== 'gear') return ''; const q = sewnOn(ch.gear); if (!q) return ''; if (ch.gear[q.slot] !== it) return `<p class="dim">Only one sewn thing works at a time, and the one on your ${esc((SLOT_NAMES[q.slot] || q.slot).toLowerCase())} is doing it.</p>`; return q.off ? '<p class="dim">A unique you are wearing does this already, so the sewn line is resting.</p>' : '';
}
export function sewBook(ui) {
  const { ch } = ui, s = ch.sews || {}, l = ODD.filter(k => !ONLY[k] || ONLY[k] === ch.cls), n = l.filter(k => s[k]).length;
  return `<details class="notes"><summary>Odd things to sew on, ${n} of ${l.length} known</summary><p class="dim">Pick a unique from your bag and unpick it: you lose it, and keep one odd thing it did, a little weaker. From level ${SEW_FROM} you can sew that onto any rare. Only one sewn thing works at a time.</p>${n ? `<ul class="known">${l.filter(k => s[k]).map(k => `<li>${esc(oddText(k, s[k]))}</li>`).join('')}</ul>` : ''}</details>`;
}
export function sewDo(ui, k, d) {
  const { ch, w } = ui, it = ui.find(), p = ui.pick; if (!it || !p || p.where === 'shop') return;
  if (k === 'sewlearn') { const tag = 'sew' + d.k; if (p.sure !== tag) { p.sure = tag; return ui.render(); } const q = unpick(ch, it, d.k); if (!q) return; ui.pick = null; sfx('crack'); sfx('unique'); w.say(`You can sew this on now: ${oddText(q.k, q.v)}`, 'good'); ui.g.persist(); return ui.changed(); }
  if (k === 'sewpick') { p.sew = p.sew === d.k ? null : d.k; return ui.render(); }
  const n = sewOn(ch, it, p.sew); if (!n) return; const s = Object.keys(ch.gear).find(s => ch.gear[s] === it); if (s) ch.gear[s] = n; else if (p.where === 'stash') { store.stash[store.stash.indexOf(it)] = n; saveStash(); } else ch.bag[ch.bag.indexOf(it)] = n; p.sew = null; sfx('quest'); w.say(`${itemName(n)} does something odd now`, 'good'); ui.g.persist(); return ui.changed();
}
