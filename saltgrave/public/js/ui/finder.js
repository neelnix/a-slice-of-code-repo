// The page where you type a word and it takes you there.
import { everything, lookUp } from '../core/finder.js'; import { whoIsHere } from '../core/walk.js'; import { NAMES } from './evening.js'; import { store } from '../save.js'; import { inSeason } from '../core/season.js';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), TRY = ['ward', 'sell', 'friends', 'golf', 'hat', 'potion', 'race', 'draw'];
export function findPage(ui) { return ['Find', `<div class="finder"><input id="findq" type="search" maxlength="40" value="${esc(ui.sought || '')}" placeholder="A person, a place, a game, a word" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="What are you looking for?"><div id="findout" aria-live="polite"></div></div>`]; }
export function afterFind(ui) {
  const w = ui.w, folk = w.zone.id === 'quay' ? ui.folk = Object.values(whoIsHere(w.zone)).flat() : ui.folk || [], list = everything({ ch: ui.ch, st: w.st, games: NAMES, folk, stash: inSeason(ui.ch) ? [] : store.stash }), box = document.getElementById('findq'), out = document.getElementById('findout'); if (!box) return;
  const show = () => { ui.sought = box.value; const l = lookUp(list, box.value); out.innerHTML = l.length ? `<ul class="nows finds2">${l.map(e => row(ui, e)).join('')}</ul>` : box.value.trim() ? '<p>Nothing by that name. Try fewer words, or part of one.</p>' : `<p class="dim">Try one of these.</p><div class="row">${TRY.map(t => `<button class="btn" data-do="findtry" data-k="${t}">${t}</button>`).join('')}</div>`; };
  box.oninput = show; box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { box.blur(); out.querySelector('button:not([disabled])')?.focus(); } if (e.key === 'Escape') ui.close(); }; show(); if (matchMedia('(hover: hover)').matches) box.focus();
}
function row(ui, e) {
  const home = ui.w.zone.id === 'quay', a = e.a, here = a?.do === 'go' && ui.w.zone.id === a.z, ok = a && (!e.home || home) && !here && !(a.do === 'go' && !ui.w.zone.def.town), word = here ? 'You are here' : a?.do === 'go' ? 'Go' : a?.do?.startsWith('walk') ? 'Take me' : 'Show me';
  return `<li><div><small>${e.c}</small><b>${esc(e.n)}</b><span>${esc(e.t || '')}</span></div>${a ? `<button class="btn" ${Object.entries(a).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')} ${ok ? '' : 'disabled'}>${ok || here ? word : 'At the harbour'}</button>` : ''}</li>`;
}
export function findDo(ui, k, d) { if (k === 'findtry') { const b = document.getElementById('findq'); if (b) { b.value = d.k; b.oninput(); } return; } ui.show('find'); }
