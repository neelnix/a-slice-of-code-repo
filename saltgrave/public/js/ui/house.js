// Number Nine on the screen: which room you are in, who is at the table, the plan of the house, and its card on the map.
import { GUESTS, HALL, houseId, houseOpen } from '../core/house.js';
import { drawPlan } from '../render/house.js';
const $ = s => document.querySelector(s), set = (e, t) => { if (e.textContent !== t) e.textContent = t; };
export function houseHud(g, q) {
  const el = $('#watch'), title = performance.now() < (g.titleTill || 0) && innerWidth <= 900, cv = $('#plan'); el.classList.remove('race', 'duel', 'fall', 'sail', 'red', 'bank'); el.hidden = q.phase === 'won' || q.phase === 'boss' || !!g.ui.open || title; if (el.hidden) { cv.hidden = true; return; } if (g.boonHtml !== '') { g.boonHtml = ''; $('#boons').innerHTML = ''; } $('#watch .meter').hidden = false;
  set($('#watch b'), q.phase === 'grace' ? 'Dinner' : q.here < 0 ? 'Number Nine' : q.name(q.here)); const n = q.sat; set($('#watch small'), `${n} of ${GUESTS.length} at the table${q.n ? `, ${q.n} slide${q.n === 1 ? '' : 's'}` : ''}`); $('#lamp-hp').style.transform = `scaleX(${n / GUESTS.length})`; $('#watch .meter').classList.remove('low');
  // The plan opens where you need it: beside a crank, and in the dining room while nothing is after you.
  const by = q.phase === 'find' && (!!q.near() || q.here === HALL) && !q.live.some(m => m.awake && Math.hypot(m.x - q.w.me.x, m.y - q.w.me.y) < 5); if (cv.hidden === by) cv.hidden = !by; if (by) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawPlan(c, cv.width, cv.height, q, q.w.me, true); }
}
// The small map in the corner is the plan too, until the walls come down.
export function houseMap(g, cv, W, H, d) { const q = g.world.house; if (q.phase === 'boss' || q.phase === 'won') return false; const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(d, 0, 0, d, 0, 0); c.translate(W * .06, H * .06); drawPlan(c, W * .88, H * .88, q, q.w.me); g.mapZ = null; return true; }
export function houseCard(ch, town) {
  if (!houseOpen(ch)) return ''; const h = ch.house;
  return `<h3>Number Nine</h3><p class="dim">A house of twenty-five rooms that will not keep still. In every room there is a crank, and it sends the whole row or column along by one. Five guests are sitting in the wrong rooms: join them to the dining room by open doors and they walk to the table. Then meet the housekeeper. A different plan every day.${h ? ` Dinners: ${h.n}. Fewest slides: ${h.best}.` : ''}</p><button class="btn" data-do="godine" ${town ? '' : 'disabled'}>Go in to dinner</button>`;
}
export function houseDo(ui) { if (!ui.w.zone.def.town) return; ui.close(); ui.g.travel(houseId(ui.w.ch)); }
