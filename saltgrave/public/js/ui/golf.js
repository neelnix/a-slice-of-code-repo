// Crazy golf: the glass you drag on, the card at the top, and the page about it.
import { HOLES, MEDALS, MOST, PAR, TRICKS, TRICK, called, medalOf, under } from '../core/golf.js';
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const golfCard = ch => `<h3>Crazy golf</h3><p class="dim">Nine silly holes on the Promenade. Everybody plays at once, with their own ball. Gear and levels count for nothing.${ch.golf?.best ? ` Your best is ${ch.golf.best}, ${under(ch.golf.best - PAR)} par.` : ''}</p><button class="btn" data-do="nowshow" data-k="golf">Have a look</button>`;
export function golfPage(ui) {
  const { ch, w } = ui, d = ch.golf, G = w.golf, town = w.zone.def.town, [nm, how] = TRICKS[TRICK[ch.cls] || 'hop'], won = G?.done;
  const rows = won ? [{ name: ch.name, card: G.card, total: G.total }, ...G.others().map(p => ({ name: p.name, n: p.gf[5], total: p.gf[6] }))].sort((a, b) => (b.card || b.n === 9 ? 1 : 0) - (a.card || a.n === 9 ? 1 : 0) || a.total - b.total) : [];
  return ['Crazy golf', `<div class="talk golfpage">${won ? `<p class="big">${G.total}, ${under(G.total - PAR)} par. ${MEDALS[G.medal]}${G.firstMedal ? ', and it is your first' : ''}.</p><p>${G.record ? 'Your best round so far. ' : ''}${G.pay} salt${G.won.length ? ` and ${G.won.length} thing${G.won.length > 1 ? 's' : ''} for your bag` : ''}.</p>${rows.length > 1 ? `<ul class="fixtures">${rows.map(r => `<li><div><b>${esc(r.name)}</b><small>${r.card || r.n === 9 ? 'In' : `${r.n} of 9 played`}</small></div><b>${r.total}</b></li>`).join('')}</ul>` : ''}` : `<p>${d?.n ? `${d.n} round${d.n === 1 ? '' : 's'}. Your best is ${d.best}, ${under(d.best - PAR)} par: ${MEDALS[medalOf(d.best)]}.${d.aces ? ` ${d.aces} hole${d.aces === 1 ? '' : 's'} in one.` : ''}` : '"Nine holes. The crabs are part of the course. Please do not feed the last hole."'}</p>`}
    <div class="row"><button class="btn main" ${won || town ? `data-do="${won ? 'golfon' : 'go'}" data-z="golf"` : 'disabled'}>${won ? 'Another round' : 'Play nine holes'}</button>${G ? '<button class="btn" data-do="go" data-z="quay">Back to the quay</button>' : ''}</div>
    <table class="ninecard"><tr><th>Hole</th><th>Par</th>${won ? '<th>Now</th>' : ''}<th>Best</th></tr>${HOLES.map((h, i) => `<tr><td>${i + 1}. ${esc(h.name)}</td><td>${h.par}</td>${won ? `<td>${G.card[i]}</td>` : ''}<td>${d?.h?.[i] || '-'}</td></tr>`).join('')}<tr><td>All nine</td><td>${PAR}</td>${won ? `<td>${G.total}</td>` : ''}<td>${d?.best || '-'}</td></tr></table>
    <h3>How to</h3><p class="dim">Pull back from anywhere on the screen and let go, like a catapult. The dots show where it would start. Water costs a stroke, and after ${MOST} somebody picks your ball up. With keys or a pad, point with the stick and hold attack: let go when the strength is right.</p>
    <h3>Your trick: ${nm.toLowerCase()}</h3><p class="dim">${how} Once on every hole. Each class has its own.</p>
    <p class="dim">Gold is ${PAR - 5} or better, silver ${PAR}. ${town ? 'Friends pick it from the hut, or find you on the map.' : ''}</p></div>`];
}
export function golfDo(ui) { ui.close(); ui.w.golf?.act(); }
// Which way on the ground a drag across the glass is.
export const flat = (dx, dy) => Math.atan2(dy / 16 - dx / 32, dx / 32 + dy / 16);
let el = null, from = null;
export function golfPad(g, G) {
  if (!el) {
    el = document.createElement('div'); el.id = 'golf'; el.innerHTML = '<p></p><button class="btn main" type="button"></button>'; $('#stick2').after(el); const q = () => g.world?.golf, reach = () => Math.min(300, Math.max(130, Math.min(innerWidth, innerHeight) * .36));
    el.addEventListener('pointerdown', e => { if (e.target.closest('button') || !q()) return; g.wake?.(); e.preventDefault(); if (q().phase !== 'aim') { q().press(); return; } from = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { el.setPointerCapture(e.pointerId); } catch { /* fine without */ } });
    el.addEventListener('pointermove', e => { if (!from || e.pointerId !== from.id || !q()) return; const dx = from.x - e.clientX, dy = from.y - e.clientY, l = Math.hypot(dx, dy); q().pull = l < 12 ? null : { a: flat(dx, dy), k: Math.min(1, (l - 12) / reach()) }; if (q().pull && q().phase === 'aim') { q().aim = q().pull.a; q().stand(); } });
    const up = e => { if (!from || e.pointerId !== from.id) return; from = null; const p = q()?.pull; if (q()) q().pull = null; if (p && e.type === 'pointerup') q().hit(p.a, p.k); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.querySelector('button').onclick = () => q()?.press();
  } el.hidden = !G; from = null;
}
export function golfHud(g, G) {
  const w = g.world, W = $('#watch'), set = (e, t) => { if (e.textContent !== t) e.textContent = t; }, h = G.q; W.classList.remove('duel', 'fall', 'sail', 'red', 'bank'); W.classList.add('race'); W.hidden = !!g.ui.open; el.hidden = !!g.ui.open || G.phase === 'done'; $('#watch .meter').hidden = true; if (g.boonHtml !== '') { g.boonHtml = ''; $('#boons').innerHTML = ''; }
  const o = G.others(), score = (n, t) => n ? `${t}` : '0', b = G.phase === 'in' ? G.gave ? 'Picked up' : called(G.n, h.par) : G.phase === 'done' ? `${G.total}, ${under(G.total - PAR)}` : G.phase === 'splash' ? G.why === 'eaten' ? 'Swallowed' : 'In the sea' : `${G.i + 1}. ${h.name}`; set($('#watch b'), b);
  set($('#watch small'), G.phase === 'look' ? `Par ${h.par}. ${h.say}` : G.phase === 'splash' ? 'One more stroke, from where you were' : o.length ? [`You ${score(G.card.length, G.total)}`, ...o.slice(0, 3).map(p => `${p.name} ${score(p.gf[5], p.gf[6])} (${Math.min(9, p.gf[5] + 1)})`)].join('   ') : `Par ${h.par}   Stroke ${Math.min(MOST, G.n + (G.phase === 'aim' ? 1 : 0))}   Total ${G.total + (G.phase === 'in' ? 0 : G.n)}`);
  const btn = el.querySelector('button'), gun = G.b.in !== undefined, show = gun || G.canTrick; btn.hidden = !show; if (show) set(btn, gun ? 'Fire' : TRICKS[G.trickKind][0]);
  set(el.querySelector('p'), G.phase === 'aim' && !G.pull && !G.wind && G.i === 0 && G.n === 0 && !(w.ch.golf?.n) ? g.input?.touch ? 'Pull back anywhere, then let go' : 'Pull back with the mouse, then let go' : '');
}
