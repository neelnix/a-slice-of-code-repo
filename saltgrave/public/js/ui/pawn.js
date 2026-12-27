// Pawn slips: what you have, what you are looking out for, and what was pawned where.
import { isLent } from '../core/lend.js'; import { save } from '../save.js';
import { KEPT, PLACE_OF, SHELF, lookOut, needs, placeFor, ready, redeem, slipsOf } from '../core/pawn.js'; import { suits } from '../core/suits.js'; import { ZONES } from '../core/data.js'; import { baseName, describe, makeItem, uniqueById } from '../core/items.js'; import { BAG } from '../core/character.js'; import { uniqueIcon } from './goods.js'; import { sfx } from '../audio.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shown = (ch, id) => { const u = uniqueById[id]; return { ...makeItem({ lvl: Math.max(u.lvl, Math.min(100, ch.lvl)), rar: 3, unique: id, seed: 7 }), q: KEPT }; };
const stubs = (n, of) => `<i class="stubs" role="img" aria-label="${n} of ${of} slips">${Array.from({ length: of }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</i>`;
const friends = ui => isLent(ui.ch) ? [] : [...ui.w.peers.values()].filter(p => p.fresh && !p.sc).slice(0, 4);
let last = null; // working it out takes a moment, so only when what they wear or know has changed
function best(ch) { const k = [ch.name, ch.lvl, ch.bar, ch.tree.length, ch.open.length, Object.values(ch.gear).map(i => i?.id)].join(); if (last?.k !== k) last = { k, l: suits(ch) }; return last.l; }
function card(ui, id, wide, up) {
  const { ch } = ui, u = uniqueById[id], n = slipsOf(ch, id), of = needs(id), want = ch.pawn?.p === id, full = n >= of, z = PLACE_OF[id], d = describe(shown(ch, id)), there = ch.open.includes(z), town = ui.w.zone.def.town;
  return `<details class="slip${want ? ' want' : ''}${full ? ' full' : ''}" name="slip${wide ? id : ''}" ${wide ? 'open' : ''}><summary><i class="sicon">${uniqueIcon(u)}</i><span><b>${esc(u.name)}</b><small>${esc(baseName(shown(ch, id)))}${ch.found.includes(id) ? ', found before' : ''}</small>${up ? `<small class="upby">${Math.round(up * 100)}% stronger than yours</small>` : ''}</span>${stubs(n, of)}</summary>
    <ul>${[...d.imp, ...d.mods].map(l => `<li>${esc(l)}</li>`).join('')}</ul>${u.text ? `<p class="flav">${esc(u.text)}</p>` : ''}
    <div class="row">${full ? `<button class="btn main" data-do="pawnget" data-k="${id}" ${ch.bag.length >= BAG ? 'disabled' : ''}>${ch.bag.length >= BAG ? 'Your bag is full' : 'Hand them over'}</button>` : ''}<button class="btn" data-do="pawnwant" data-k="${id}">${want ? 'Stop looking out for it' : 'Look out for this one'}</button>${n ? friends(ui).map(p => `<button class="btn" data-do="pawngive" data-k="${id}" data-p="${esc(p.id)}">Give one to ${esc(p.name)}</button>`).join('') : ''}${want && town && there ? `<button class="btn" data-do="go" data-z="${placeFor(ch, id)}">Go to ${esc(ZONES[z].name)}</button>` : ''}</div></details>`;
}
export function pawnPage(ui) {
  const { ch } = ui, p = ch.pawn, done = ready(ch), have = Object.keys(p?.s || {}).filter(id => !done.includes(id) && id !== p.p).sort((a, b) => slipsOf(ch, b) / needs(b) - slipsOf(ch, a) / needs(a)), want = p?.p, z = want && ZONES[PLACE_OF[want]], seen = Object.keys(SHELF).filter(k => ch.open.includes(k)), here = ui.w.zone.def.base || ui.w.zone.id;
  const sug = best(ch).filter(s => s.id !== want && !done.includes(s.id) && !have.includes(s.id));
  return ['Pawn slips', `<div class="talk slips"><p>Before the sea went, people who were short left their best thing at the pawnshop. The shop is gone, but the slips are good, and nothing has been worn since: every line comes as high as it goes.</p>
    ${done.length ? `<h3>Ready to collect</h3>${done.map(id => card(ui, id, true)).join('')}` : ''}
    ${friends(ui).filter(p => p.pw).length ? `<h3>Your friends are after</h3>${friends(ui).filter(p => p.pw).map(p => `<div class="fslip"><i class="sicon">${uniqueIcon(uniqueById[p.pw])}</i><span><b>${esc(uniqueById[p.pw].name)}</b><small>${esc(p.name)}. You have ${slipsOf(ch, p.pw) || 'none'}</small></span>${slipsOf(ch, p.pw) ? `<button class="btn small" data-do="pawngive" data-k="${p.pw}" data-p="${esc(p.id)}">Give one</button>` : ''}</div>`).join('')}` : ''}
    <h3>Looking out for</h3>${want && !done.includes(want) ? `${card(ui, want, true)}<p class="dim">In ${esc(z.name)} every slip you find will be for this. In the Soundings, about half.</p>` : `<p class="dim">${want ? 'You have all of those you need.' : 'Nothing yet. Open one below and choose it, and its place will give you no other kind.'}</p>`}
    ${have.length ? `<h3>Slips you have</h3>${have.map(id => card(ui, id)).join('')}` : ''}
    ${sug.length ? `<h3>Would suit you</h3>${sug.map(s => card(ui, s.id, false, s.v)).join('')}<p class="dim">By the numbers alone. What a thing does besides may be worth more.</p>` : ''}
    <h3>What was pawned where</h3>${seen.map(k => `<details class="more" ${k === here && !want ? 'open' : ''}><summary>${esc(ZONES[k].name)}<small class="cnt">${SHELF[k].filter(id => ch.found.includes(id)).length} of ${SHELF[k].length} found</small></summary>${SHELF[k].map(id => card(ui, id)).join('')}</details>`).join('') || '<p class="dim">You will see here what was pawned in each place you get to.</p>'}
    <p class="dim">Bosses often have one on them, and yellow-named creatures sometimes. Only creatures within twelve levels of yours do. The button on the one you are looking out for takes you to its place at your own level.</p></div>`];
}
export function pawnDo(ui, k, id, to) {
  const { ch } = ui; if (k === 'pawngive') { const p = ui.w.peers.get(to); if (ui.w.giveSlip(p, id)) sfx('pick'); else ui.g.toast?.('They are not here any more'); return ui.render(); } if (k === 'pawnwant') { lookOut(ch, id); sfx('pin'); save(ch); return ui.render(); } if (ch.bag.length >= BAG) return; const it = redeem(ch, id); if (!it) return; ui.w.pickup({ k: 'item', item: it }, true); sfx('unique'); save(ch); ui.render();
}
/** On the logbook's page of uniques. */
export function pawnCard(ch) { const n = ready(ch).length, w = ch.pawn?.p; return `<button class="btn slipbtn${n ? ' main' : ''}" data-do="pawn"><b>Pawn slips</b><small>${n ? `${n} ready to collect` : w ? `${esc(uniqueById[w].name)}, ${slipsOf(ch, w)} of ${needs(w)}` : 'Go after one of these in particular'}</small></button>`; }
