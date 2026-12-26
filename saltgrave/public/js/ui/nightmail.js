// The Night Mail on the screen: which wagon you are on, how late she is, what is coming, and her card on the map.
import { ENGINE, LEAD, lateText, mailId, mailOpen, reaches, consist, tableToday } from '../core/nightmail.js';
const $ = s => document.querySelector(s), set = (e, t) => { if (e.textContent !== t) e.textContent = t; };
export function mailHud(g, q) {
  const el = $('#watch'), title = performance.now() < (g.titleTill || 0) && innerWidth <= 900; el.classList.remove('race', 'duel', 'fall', 'sail', 'red', 'bank'); el.hidden = q.phase === 'won' || !!g.ui.open || title; if (el.hidden) return; if (g.boonHtml !== '') { g.boonHtml = ''; $('#boons').innerHTML = ''; }
  const o = q.over, s = q.sack, left = o ? reaches(g.world.me.y) - o.t : -1, hot = left > 0, bag = !hot && s && s.t < LEAD, boss = q.phase === 'boss'; $('#watch .meter').hidden = !hot && !bag;
  set($('#watch b'), boss ? '\u00a0' : hot ? o.k === 'bridge' ? 'Low bridge!' : `Signal on the ${o.side < 0 ? 'left' : 'right'}` : bag ? 'Mail on the post' : q.wagon.name); set($('#watch small'), boss ? '\u00a0' : hot ? o.k === 'bridge' ? 'Into a hole, or between wagons' : `Get over to the ${o.side < 0 ? 'right' : 'left'}` : bag && !q.sacks ? 'Stand in the ring to catch it' : lateText(q.late));
  if (hot || bag) { $('#lamp-hp').style.transform = `scaleX(${Math.max(0, Math.min(1, hot ? left / LEAD : 1 - s.t / LEAD))})`; $('#watch .meter').classList.toggle('low', hot); }
}
export function mailCard(ch, town) {
  if (!mailOpen(ch)) return ''; const p = ch.nightmail, l = consist(tableToday()).slice(1, ENGINE).map(c => c.name.replace(/^The /, 'the '));
  return `<h3>The Night Mail</h3><p class="dim">A train that has not stopped since the flood. Fight up over the roofs from the guard's van to the engine. Pull the pin behind you and that wagon drops away, with whoever is still on it. Duck low bridges, lean out for sacks of mail, and stop her before she gets any later. Tonight she has on ${l.slice(0, -1).join(', ')} and ${l.at(-1)}.${p ? ` Nights: ${p.n}. Best: ${p.best} of 5 stars${p.early ? `, ${lateText(-p.early)}` : ''}. Most sacks caught: ${p.sacks}.` : ''}</p><button class="btn" data-do="gomail" ${town ? '' : 'disabled'}>Get on at the back</button>`;
}
export function mailDo(ui) { if (!ui.w.zone.def.town) return; ui.close(); ui.g.travel(mailId(ui.w.ch)); }
