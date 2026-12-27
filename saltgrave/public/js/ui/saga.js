// The Book of You, to read: a page at a time, your own or a friend's. core/saga.js writes it and render/saga.js draws in it.
import { parcelBtn } from './parcel.js'; import { pages, safeSaga, standing, unread } from '../core/saga.js'; import { nameHid } from '../core/hid.js'; import { CLASSES } from '../core/data.js'; import { paintPage, says } from '../render/saga.js'; import { pals } from './evening.js'; import { sfx } from '../audio.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), PART = 14;
const day = m => { const d = new Date(m * 6e4), now = new Date(), n = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return n < 1 ? 'Today' : n === 1 ? 'Yesterday' : n < 7 ? d.toLocaleDateString('en', { weekday: 'long' }) : d.toLocaleDateString('en', { day: 'numeric', month: 'long' }); };
const whose = ui => ui.sgWho || ui.ch, book = ui => pages(whose(ui));
export function sagaCard(ui) { const n = unread(ui.ch); return `<button class="btn" data-do="saga">Your book${n ? `, ${n} new` : ''}</button>`; }
/** Opens at the first page you have not read, or the last one. */
export function openBook(ui, who = null) { ui.sgWho = who; const b = book(ui); let n = 0, at = b.length - 1; if (!who) { const r = ui.ch.saga?.r || 0; for (let i = 0; i < b.length; i++) { n += b[i].items.length; if (n > r) { at = i; break; } } } ui.sgAt = Math.max(0, at); ui.show('saga'); }
/** One page of it, whoever is asking. */
const leaf = (ch, p, i, n, mine) => { let last = ''; const rows = p.items.map(t => { const d = day(t.at), head = d === last ? '' : `<b>${d}</b>`; last = d; return `<div class="sgrow"><div class="sgdate">${head}<span>Level ${t.lvl}</span></div><p>${esc(t.text)}</p></div>`; }).join(''); return `<article class="sgleaf"><p class="sgof">${mine ? 'The harbour register, in the hand of Constable Tench' : `${esc(ch.name)}, ${esc(CLASSES[ch.cls].name)}`}</p><h3>${esc(p.title)}</h3><canvas id="sgart" width="960" height="510" role="img" aria-label="${esc(says(p.top, ch))}"></canvas>${rows}${i === n - 1 ? `<p class="sgnow">${esc(standing(ch))}</p>` : ''}</article>`; };
/** Somebody who is gone, read on the title page. at: which page. turn(by) and shut() are what the buttons do. */
export function wakeBook(el, ch, at, turn, shut) {
  const b = pages(ch), n = b.length, i = Math.max(0, Math.min(n - 1, at)); el.innerHTML = n ? `<h2>${esc(ch.name)}'s book</h2>${leaf(ch, b[i], i, n, false)}<div class="sgturn" role="group" aria-label="Pages"><button class="btn" data-by="-1" ${i ? '' : 'disabled'}>Back a page</button><span>${i + 1} of ${n}</span><button class="btn${i < n - 1 ? ' main' : ''}" data-by="1" ${i < n - 1 ? '' : 'disabled'}>Next page</button></div><button class="btn" id="back">Close the book</button>` : ''; if (!n) return shut();
  paintPage(el.querySelector('#sgart'), b[i].top, ch); for (const q of el.querySelectorAll('[data-by]')) q.onclick = () => { sfx('click'); turn(i + +q.dataset.by); }; el.querySelector('#back').onclick = () => { sfx('click'); shut(); };
}
export const hasBook = ch => !!ch.saga?.l?.length;
export function sagaPage(ui) {
  const ch = whose(ui), b = book(ui), n = b.length, i = ui.sgAt = Math.max(0, Math.min(n - 1, ui.sgAt ?? n - 1)), p = b[i], mine = ch === ui.ch, others = pals(ui).filter(q => q.fresh && !nameHid(q.name)); if (!p) return ['Your book', '<p>Nothing is written in it yet.</p>'];
  return [mine ? 'Your book' : `${esc(ch.name)}'s book`, `${leaf(ch, p, i, n, mine)}
    <div class="sgturn" role="group" aria-label="Pages"><button class="btn" data-do="sagaturn" data-by="-1" ${i ? '' : 'disabled'}>Back a page</button><span>${i + 1} of ${n}</span><button class="btn${i < n - 1 ? ' main' : ''}" data-do="sagaturn" data-by="1" ${i < n - 1 ? '' : 'disabled'}>Next page</button></div>
    ${mine ? parcelBtn('b') : '<button class="btn" data-do="saga">Back to your own</button>'}${others.length ? `<h3>Read a friend's</h3><div class="row">${others.map(q => `<button class="btn" data-do="sagaask" data-id="${esc(q.id)}">${esc(q.name)}</button>`).join('')}</div>` : ''}`];
}
export function afterSaga(ui) { const cv = document.getElementById('sgart'), b = book(ui), p = b[ui.sgAt]; if (!cv || !p) return; paintPage(cv, p.top, whose(ui)); if (!ui.sgWho && ui.ch.saga) { const n = b.slice(0, ui.sgAt + 1).reduce((s, q) => s + q.items.length, 0); if (n > ui.ch.saga.r) ui.ch.saga.r = n; } }
export function sagaDo(ui, k, d) {
  if (k === 'saga') return openBook(ui); if (k === 'sagaturn') { const n = book(ui).length, at = Math.max(0, Math.min(n - 1, ui.sgAt + +d.by)); if (at === ui.sgAt) return; ui.sgAt = at; sfx('click'); ui.render(); ui.body.scrollTop = 0; document.querySelector(`#panel [data-do=sagaturn][data-by="${d.by}"]:not([disabled])`)?.focus({ preventScroll: true }); return; }
  if (k === 'sagaask') { ui.sgAsk = { id: d.id, got: [] }; ui.w.send(['rb', d.id, '?']); ui.g.toast('You ask to see it.'); }
}
/** A friend asks, and the page goes over a few lines at a time. */
export function heardBook(ui, p, m) {
  const { w, ch } = ui; if (nameHid(p.name)) return; if (m[0] === '?') { const now = w.time, had = ui.sgGave ||= new Map(); if (now - (had.get(p.id) ?? -9) < 4 || !ch.saga) return; had.set(p.id, now); const l = ch.saga.l.slice(-PART * 4), parts = Math.ceil(l.length / PART); for (let i = 0; i < parts; i++) w.send(['rb', p.id, '!', i, parts, l.slice(i * PART, i * PART + PART), i ? 0 : [Math.round(ch.played), ch.deaths, ch.quests]]); w.say(`${p.name} is reading your book`); return; }
  const a = ui.sgAsk; if (m[0] !== '!' || !a || a.id !== p.id) return; const [, i, of, l, h] = m; if (!(of > 0 && of <= 4 && i >= 0 && i < of) || !Array.isArray(l)) return; a.got[i] = l; if (h) a.h = h; if (!a.h || a.got.filter(Boolean).length < of) return; ui.sgAsk = null;
  const saga = safeSaga({ l: a.got.flat() }); if (!saga?.l.length || !CLASSES[p.cls]) return; const num = v => Number.isFinite(v) ? Math.max(0, Math.min(1e9, v)) : 0; openBook(ui, { name: p.name, cls: p.cls, lvl: p.lvl | 0, code: String(p.wep || ''), saga, kills: 0, played: num(a.h[0]), deaths: num(a.h[1]), quests: (Array.isArray(a.h[2]) ? a.h[2] : []).filter(q => typeof q === 'string').slice(0, 60) });
}
