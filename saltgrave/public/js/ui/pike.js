// The Toll Road on the screen: how the night is going, the row of machines when you stand at a stone ring, its card on the map, its dots.
import { GATE, KINDS, MACHINES, NIGHTS, backFor, pikeId, pikeOpen, priceOf } from '../core/pike.js';
import { MONSTERS } from '../core/data.js';
import { machinePic } from '../render/pike.js';
import { sfx } from '../audio.js';
const $ = s => document.querySelector(s), set = (e, t) => { if (e.textContent !== t) e.textContent = t; };
export const comers = l => l.map(q => `${MONSTERS[q.type].name}${q.n > 1 ? ` ×${q.n}` : ''}${MONSTERS[q.type].fly ? ' (flying)' : ''}`).join(', ');
export function pikeHud(g, q) {
  const el = $('#watch'), busy = !!g.ui.open, title = performance.now() < (g.titleTill || 0) && innerWidth <= 900; el.classList.remove('race', 'duel', 'fall', 'sail', 'red', 'bank'); el.hidden = q.phase === 'over' || busy || title; strip(g, q, busy || q.phase === 'over'); if (el.hidden) return; if (g.boonHtml !== '') { g.boonHtml = ''; $('#boons').innerHTML = ''; } $('#watch .meter').hidden = false;
  set($('#watch b'), q.phase === 'fight' ? `Wave ${q.n}${q.n <= NIGHTS ? ` of ${NIGHTS}` : ''}, ${q.left} left` : q.phase === 'won' ? 'You held the road' : q.t ? `Next in ${Math.ceil(q.t)}` : 'Here they come');
  set($('#watch small'), q.phase === 'fight' ? `${q.coin} pennies. The gate stands ${q.hp} more` : `${q.coin} pennies. ${q.phase === 'won' ? 'Ring to stay, or go home. ' : ''}Next: ${comers(q.next)}`); $('#lamp-hp').style.transform = `scaleX(${(q.hp / GATE).toFixed(3)})`; $('#watch .meter').classList.toggle('low', q.hp <= 6);
}
let was = '';
function strip(g, q, off) {
  const el = $('#pike'), i = q.open, m = q.put[i], show = !off && i >= 0 && !q.w.me.dead, key = show ? [i, m?.k, m?.lv, q.coin >= 0 && (m ? `${q.coin >= priceOf(m.k, m.lv)}` : KINDS.map(k => +(q.coin >= priceOf(k, 0))).join(''))].join() : ''; if (key === was && el.hidden !== show) return; was = key; el.hidden = !show; document.body.classList.toggle('building', show); if (!show) return;
  const card = (d, k, lv, name, text, cost, ok, plus) => `<button class="btn" data-pike="${d}" ${ok ? '' : 'disabled'}>${k ? `<canvas width="96" height="96" data-k="${k}" data-lv="${lv}" aria-hidden="true"></canvas>` : ''}<b>${name}</b><small>${text}</small><i>${plus ? '+' : ''}${cost}</i></button>`;
  el.className = m ? 'two' : ''; el.innerHTML = m ? (m.lv < 3 ? card('u', m.k, m.lv + 1, `${MACHINES[m.k].name} ${m.lv + 1}`, m.lv === 2 ? MACHINES[m.k].best : 'Hits about two thirds harder', priceOf(m.k, m.lv), priceOf(m.k, m.lv) <= q.coin) : `<p>${MACHINES[m.k].name}, as good as it gets. Stand by it and it works half as fast again.</p>`) + card('s', '', 0, 'Take it down', 'Most of the pennies back', backFor(m), true, true) : KINDS.map(k => card(k, k, 1, MACHINES[k].name, MACHINES[k].text, priceOf(k, 0), priceOf(k, 0) <= q.coin)).join('');
  for (const cv of el.querySelectorAll('canvas')) machinePic(cv, cv.dataset.k, +cv.dataset.lv);
}
export function pikePress(g, e) { const b = e.target.closest('[data-pike]'), q = g.world?.pike; if (!b || b.disabled || !q || q.open < 0) return; const d = b.dataset.pike, i = q.open; if (d === 'u' || d === 's') q.ask(d, i); else q.ask('b', i, d); sfx('click'); if (d !== 'u') q.open = d === 's' ? i : -1; }
export function pikeCard(ch, town) { if (!pikeOpen(ch)) return ''; const p = ch.pike; return `<h3>The Toll Road</h3><p class="dim">${p ? 'They are coming up the road again.' : 'They come up out of the sea along a winding road, and nobody is on the gate. Put machines beside it: harpoons, a fog bell, a chip pan. Stand by one and it works faster.'} The road is another one every day, and friends can come.${p ? ` ${p.won ? `Held ${p.won} time${p.won > 1 ? 's' : ''}, at best with ${p.best} of ${GATE} left on the gate.` : `Furthest: wave ${p.w} of ${NIGHTS}.`}` : ''}</p><button class="btn" data-do="pike" ${town ? '' : 'disabled'}>Go and mind the gate</button>`; }
export function pikeDo(ui) { if (!ui.w.zone.def.town) return; ui.close(); ui.g.travel(pikeId(ui.w.ch)); }
export function pikeDots(q, dot, w) { for (const [i, f] of q.foot.entries()) dot(f, q.put[i] ? MACHINES[q.put[i].k].col : '#00000088', q.put[i] ? 3.4 : 2.2); dot(q.gate, '#ffd98a', 5); for (const m of q.live) dot(m, m.rar === 3 ? '#ffb347' : '#e5414f', m.rar === 3 ? 5 : 2.6); }
