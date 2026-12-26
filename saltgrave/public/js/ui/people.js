// Everybody whose things you can see, and a way not to see them. core/hid.js keeps the list.
import { hid, hide, isHid, nameHid, unhide } from '../core/hid.js'; import { hidChanged } from '../save.js'; import { pals } from './evening.js'; import { sfx } from '../audio.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const hideBtn = (id, n) => `<button class="btn" data-do="hidewho" data-i="${esc(id)}" data-n="${esc(n)}">Hide ${esc(n)}</button>`;
export function peoplePage(ui) {
  const here = pals(ui).filter(p => !nameHid(p.name)), left = [...hid.seen].filter(([id]) => !isHid(id)).sort((a, b) => a[1].localeCompare(b[1])), row = (n, sub, b) => `<li><span><b>${esc(n)}</b>${sub}</span>${b}</li>`;
  return ['People', `<div class="folks"><p>Hide somebody and you see nothing they say, draw, write or leave about. They are not told, and you can still play with them.</p>
    ${hid.list.length ? `<h3>Hidden</h3><ul class="members">${hid.list.map((h, i) => row(h[1], '', `<button class="btn" data-do="showwho" data-i="${i}">Show again</button>`)).join('')}</ul>` : ''}
    <h3>With you now</h3>${here.length ? `<ul class="members">${here.map(p => row(p.name, ` Level ${p.lvl | 0}`, `<button class="btn" data-do="hidewho" data-i="" data-n="${esc(p.name)}">Hide</button>`)).join('')}</ul>` : '<p class="dim">Nobody.</p>'}
    <h3>Left something here</h3>${left.length ? `<ul class="members">${left.map(([id, n]) => row(n, '', `<button class="btn" data-do="hidewho" data-i="${esc(id)}" data-n="${esc(n)}">Hide</button>`)).join('')}</ul>` : '<p class="dim">Nobody yet. Drawings, stories, notes and the like turn up here once you have come across them.</p>'}</div>`];
}
export function peopleDo(ui, k, d) {
  if (k === 'hidewho') { if (!hide(d.i, d.n)) return; if (!d.i) { const same = [...hid.seen].filter(q => q[1].toLowerCase() === d.n.toLowerCase()); if (same.length === 1) hide(...same[0]); } hidChanged(false); sfx('click'); ui.w?.say(`${d.n} is hidden. People, in the settings, undoes it`, ''); return ui.open === 'look' ? ui.show('people') : ui.render(); }
  if (k === 'showwho') { const n = hid.list[+d.i]?.[1]; if (!unhide(+d.i)) return; hidChanged(true); sfx('click'); ui.w?.say(`You can see ${n} again`, 'good'); return ui.render(); }
}
