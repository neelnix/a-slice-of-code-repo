// The Blue Hole on the screen: how much air, how heavy the net, what you came up with, and the shelf at home.
import { CURIOS, FATHOMS, LOW, curiosOf, diveId, diveOpen, hasCurio, thing } from '../core/dive.js';
import { drawHaul } from '../render/haul.js';
const $ = s => document.querySelector(s), set = (e, t) => { if (e.textContent !== t) e.textContent = t; }, many = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
export function diveHud(g, q) {
  const el = $('#watch'), title = performance.now() < (g.titleTill || 0) && innerWidth <= 900; el.classList.remove('race', 'duel', 'fall', 'sail', 'red', 'bank'); el.hidden = q.over || !!g.ui.open || title || !!q.boss?.awake; if (el.hidden) return; if (g.boonHtml !== '') { g.boonHtml = ''; $('#boons').innerHTML = ''; }
  const low = q.air < LOW, n = q.net.length, v = q.vents.some(v => v.left > 0); $('#watch .meter').hidden = true; // the bubbles over your head say it
  set($('#watch b'), q.job ? 'Hold still' : q.at ? 'Breathe' : low ? `Air for ${Math.max(0, Math.ceil(q.air / q.burn))} seconds` : n ? `${many(n, 'thing')}, worth ${q.worth}` : `${q.d * FATHOMS} fathoms`);
  set($('#watch small'), low ? v ? 'Find the bubbles, or the rope' : 'Back up the rope' : `${q.t < 14 && !n ? 'The bubbles over you are your air' : `Air for ${Math.ceil(q.air / q.burn)} seconds`}${q.weight > 18 ? '. A heavy net' : q.mate ? '. Calmer together' : ''}`);
}
export function diveDots(q, dot, w) { if (w.zone.free(w.zone.spawn.x, w.zone.spawn.y, .1)) dot(w.zone.spawn, '#f2c14e', 5); for (const v of q.vents) if (v.left > 0 && w.seen[(v.x | 0) + (v.y | 0) * w.zone.w]) dot(v, '#8fe9ff', 4.4); for (const t of q.things) if (!q.took.has(t.i) && w.seen[(t.x | 0) + (t.y | 0) * w.zone.w]) dot(t, '#ffe9a8', 3); if (q.down && w.seen[(w.zone.bossAt.x | 0) + (w.zone.bossAt.y | 0) * w.zone.w]) dot(w.zone.bossAt, '#5b8ec9', 5); }
export function diveCard(ch, town) {
  if (!diveOpen(ch)) return ''; const p = ch.dive, n = curiosOf(ch);
  return `<h3>The Blue Hole</h3><p class="dim">The one place the sea never left. Go down on a rope and fill your net. Bubbles give you more air, and a heavy net uses it faster. Tug the rope to keep everything, or go down another ten fathoms, where the good things are. Run out, and you come up with half. Stay close to a friend and you both use less.${p ? ` Dives: ${p.n}. Deepest: ${p.deep * FATHOMS} fathoms. Best net: ${p.best}. On the shelf: ${n} of ${CURIOS.length}.` : ''}</p><button class="btn" data-do="godive" ${town ? '' : 'disabled'}>Take a breath</button>${p ? ' <button class="btn" data-do="nowshow" data-k="dive">The shelf</button>' : ''}`;
}
export function divePage(ui) {
  const { ch, w } = ui, p = ch.dive, l = ui.dived ? p?.last : null, n = curiosOf(ch), count = new Map(); if (l) for (const k of l.l) count.set(k, (count.get(k) || 0) + 1); const town = w.zone.def.town;
  const top = l ? `<p class="big">${l.out ? `Up from ${l.d * FATHOMS} fathoms, with everything.` : `Hauled up from ${l.d * FATHOMS} fathoms, with half of it.`}</p><p>${l.l.length ? `A net worth ${l.v}. ` : 'An empty net. '}${l.s} salt${l.v >= 85 ? ', and something for your bag' : ''}.</p>${count.size ? `<ul class="dive-haul">${[...count].map(([k, c]) => `<li><canvas width="112" height="104" data-haul="${k}"></canvas><b>${thing(k).name}${c > 1 ? ` x${c}` : ''}</b></li>`).join('')}</ul>` : ''}` : '';
  return ['The Blue Hole', `<div class="talk">${top}<div class="row"><button class="btn main" data-do="godive" ${town && diveOpen(ch) ? '' : 'disabled'}>${p ? 'Down again' : 'Take a breath'}</button></div>
    <h3>The shelf</h3><p class="dim">${n === CURIOS.length ? 'All of it. It took some carrying.' : `${n} of ${CURIOS.length}. One of each is down there somewhere, the odder the deeper. One that you have already is worth salt.`}</p>
    <ul class="dive-shelf">${CURIOS.map(q => { const on = hasCurio(ch, q.i); return `<li class="${on ? 'on' : ''}"><canvas width="112" height="104" data-haul="c${q.i}" ${on ? '' : 'data-dim="1"'}></canvas><div><b>${on ? q.name : 'Not found yet'}</b><small>${on ? q.text : `From ${q.from * FATHOMS} fathoms down`}</small></div></li>`; }).join('')}</ul></div>`];
}
export function afterDive(ui, box = document) { for (const cv of box.querySelectorAll('canvas[data-haul]')) { const c = cv.getContext('2d'); if (!c) continue; c.translate(56, 84); drawHaul(c, cv.dataset.haul, 1.750, 2, 1); if (cv.dataset.dim) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#2a4a5a'; c.fillRect(0, 0, 112, 104); } } }
export function diveDo(ui) { if (!ui.w.zone.def.town) return; ui.dived = false; ui.close(); ui.g.travel(diveId(ui.w.ch)); }
