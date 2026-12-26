// The Quay Gazette: the sheet itself, and the folded one that turns up in the corner when there is a new number.
import { edition, paperDue, press, unread } from '../core/gazette.js';
import { CLASSES, MONSTERS } from '../core/data.js'; import { lookCode } from '../core/items.js'; import { engrave } from '../render/gazette.js'; import { lookOf, playerLook, sprite } from '../render/sprites.js'; import { sfx } from '../audio.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function gazettePage(ui) {
  const { ch, w } = ui; if (!ch.paper) press(ch); if (!ch.paper.read) { ch.paper.read = 1; w.fx.push({ t: 'save' }); } const e = edition(ch), [, m, d] = e.date.split('-').map(Number), town = w.zone.id === 'quay';
  const act = n => { const [k, a, t] = n.act; return k === 'walk' ? `<button class="btn" data-do="walkkind" data-k="${a}" ${town ? '' : 'disabled'}>Take me</button>` : `<button class="btn" data-do="nowshow" data-k="${a}" data-m="${t || ''}">Show me</button>`; };
  return ['Today\'s paper', `<article class="broadsheet"><header><small>No. ${Math.max(1, e.no)}</small><strong class="masthead">The Quay Gazette</strong><small>${d} ${MONTHS[m - 1]}</small></header>
    <p class="skyline">${esc(e.sky)}</p><h4 class="headline">${esc(e.lead.head)}</h4><p class="standfirst">${esc(e.lead.sub)}</p>
    <figure><canvas width="520" height="360" data-cut="${esc(e.lead.boss || 'me')}"></canvas><figcaption>${e.lead.boss ? esc(`${MONSTERS[e.lead.boss].name}, before`) : esc(`${ch.name}, drawn from memory`)}</figcaption></figure><p class="lede">${esc(e.lead.body)}</p>
    ${e.also.length ? `<div class="briefs">${e.also.map(a => `<p><b>${esc(a.head)}.</b> ${esc(a.text)}</p>`).join('')}</div>` : ''}
    ${e.news.length ? `<h5>New at the quay</h5>${e.news.map(n => `<div class="notice"><div><b>${esc(n.head)}</b><p>${esc(n.text)}</p></div>${act(n)}</div>`).join('')}` : ''}
    <h5>On today</h5><ul>${e.on.map(t => `<li>${esc(t)}</li>`).join('')}</ul>${e.letter ? `<h5>To the editor</h5><p class="lettered"><b>${esc(e.letter[0])}</b> ${esc(e.letter[1])} <i>${esc(e.letter[2])}</i></p>` : ''}
    <h5>Small notices</h5><div class="smallads">${e.ads.map(a => `<p>${esc(a)}</p>`).join('')}</div></article>`];
}
export function afterGazette(ui) {
  const { ch } = ui; for (const cv of ui.body.querySelectorAll('canvas[data-cut]')) { const k = cv.dataset.cut, code = lookCode(ch), s = k === 'me' ? sprite(`gz|${ch.cls}|${code}`, playerLook(ch.cls, CLASSES[ch.cls].look, code), 2, false, null, 1) : sprite(`gz|${k}`, lookOf(k, MONSTERS[k]), 0, false, null, 1); engrave(cv, s, k === 'me'); }
}
let el = null, at = 0;
export function paperHud(g, w) {
  const now = performance.now(); if (now - at < 700) return; at = now; const ch = w.ch, here = w.zone.id === 'quay' && !g.tour?.on; if (here && paperDue(ch)) { press(ch); w.fx.push({ t: 'save' }); }
  const on = here && unread(ch) && !g.ui.open; if (!el) { if (!on) return; el = document.createElement('button'); el.id = 'gazette'; el.type = 'button'; el.innerHTML = '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M4 9 34 4l10 4v26l-10 3-30-5z" fill="#efe6cf" stroke="#1b2230" stroke-width="2.4" stroke-linejoin="round"/><path d="M34 4v33" stroke="#1b2230" stroke-width="1.8"/><path d="M8 13.5 30 10" stroke="#1b2230" stroke-width="4"/><path d="M8 19.500l9-1M8 23.500l9-.600M8 27.500l9 .200" stroke="#6b6350" stroke-width="1.8"/><path d="M20.500 17.500 30 16.200v12.500l-9.500-1z" fill="#9a8f76"/></svg><span>Today\'s Gazette</span>'; el.onclick = () => { sfx('riffle'); g.ui.show('paper'); el.hidden = true; }; document.getElementById('hud').append(el); }
  if (on && el.hidden !== false) sfx('riffle', .4); el.hidden = !on; if (on) { const l = Math.max(...['party', 'beside'].map(id => { const q = document.getElementById(id); return q?.offsetHeight ? q.offsetTop + q.offsetHeight : 0; })); el.style.top = l ? `${l + 8}px` : ''; }
}
