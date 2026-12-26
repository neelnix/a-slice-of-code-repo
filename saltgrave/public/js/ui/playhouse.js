// The Playhouse on the screen: the applause, which scene it is, and its card on the map.
import { SCENES, TURNS, billToday, playId, playOpen, programme, titleOf, wordFor } from '../core/playhouse.js';
const $ = s => document.querySelector(s), set = (e, t) => { if (e.textContent !== t) e.textContent = t; };
export function playHud(g, q) {
  const el = $('#watch'), title = performance.now() < (g.titleTill || 0) && innerWidth <= 900; el.classList.remove('race', 'duel', 'fall', 'sail', 'red', 'bank'); el.hidden = q.phase === 'won' || q.phase === 'curtain' || !!g.ui.open || title; if (el.hidden) return; if (g.boonHtml !== '') { g.boonHtml = ''; $('#boons').innerHTML = ''; }
  const hot = q.hot; $('#watch .meter').hidden = !hot; set($('#watch b'), q.phase === 'boss' ? '\u00a0' : q.phase === 'grace' ? 'The finale' : q.phase === 'scene' ? q.scene.name : `Scene ${q.turn + 1} of ${TURNS}`); set($('#watch small'), q.phase === 'boss' ? '\u00a0' : hot ? q.clap > 74 ? 'They love it. Fill it up!' : q.clap > 45 ? 'Applause' : q.clap > 24 ? 'They are waiting' : 'They have tomatoes' : q.phase === 'grace' ? 'Somebody has been waiting for this' : 'Choose a star');
  if (hot) { $('#lamp-hp').style.transform = `scaleX(${q.clap / 100})`; $('#watch .meter').classList.toggle('low', q.clap < 24); }
}
export function playCard(ch, town) {
  if (!playOpen(ch)) return ''; const p = ch.play, bill = billToday(), l = programme(bill);
  return `<h3>The Drowned Playhouse</h3><p class="dim">Three scenes and a finale, in front of a full house. Fight well and it is not enough: they want variety, things done in the limelight, and a near miss now and then. Please them and they throw roses. Fill the applause and the scenery comes down on whoever you are fighting. Tonight: ${titleOf(bill)}, opening with ${SCENES[l[0]].name} or ${SCENES[l[1]].name}.${p ? ` Nights played: ${p.n}. Best: ${wordFor(p.best).toLowerCase()}, ${p.best} of 5 stars.` : ''}</p><button class="btn" data-do="goplay" ${town ? '' : 'disabled'}>Go on tonight</button>`;
}
export function playDo(ui) { if (!ui.w.zone.def.town) return; ui.close(); ui.g.travel(playId(ui.w.ch)); }
