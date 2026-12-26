// The Harbour Games: the line at the top, the slate between contests, and the page about them.
import { EV, EVENTS, GAMES_AFTER, ROUNDS, pinchAt } from '../core/games.js'; import { itemName } from '../core/items.js'; import { musicStops } from '../audio.js'; import { hideKey, hideLine } from './hide.js'; import { leakHud, leakOff } from './leak.js';
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), PLACE = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth'];
export const gamesCard = ch => ch.quests.length >= GAMES_AFTER ? `<h3>The Harbour Games</h3><p class="dim">Hot Kettle, Thin Ice, Musical Barrels and five more. Five of them a go, three minutes, one button. With your party or without.${ch.games ? ` Won ${ch.games.w} of ${ch.games.n}.` : ''}</p><button class="btn" data-do="nowshow" data-k="games">Have a look</button>` : '';
export function gamesPage(ui) {
  const { ch, w } = ui, d = ch.games, town = w.zone.def.town;
  return ['The Harbour Games', `<div class="talk"><p>${d ? `Played ${d.n}, won ${d.w}.` : '"A round raft, five contests, and a bench for whoever falls in. Bring dry socks."'}</p><div class="row"><button class="btn main" data-do="go" data-z="games" ${town ? '' : 'disabled'}>To the raft</button></div><p class="dim">${town ? 'Friends press the same button, or find you on the map. Up to eight can play, and harbour folk make it up to six.' : 'Go back to the quay to play.'} Gear and levels stay on the pier.</p>
    <h3>What might come up</h3><p class="dim">Five of these each time, in any order. First gets 5 points, then 3, 2 and 1.</p><ul class="fixtures">${EV.map(k => `<li><div><b>${EVENTS[k].name}</b><small>${EVENTS[k].how}</small></div><small>${d?.f?.[k] ? `First ${d.f[k] === 1 ? 'once' : `${d.f[k]} times`}` : ''}</small></li>`).join('')}</ul>
    <h3>How to</h3><p class="dim">Walk as you always do. Any attack, or dodge, is a dash: it gets you out of trouble, and knocks whoever you run into the way you were going. If you are out, the same button throws a wet fish at somebody who is not.</p></div>`];
}
let board = null, was = '';
function slate(G, on) {
  if (!board) { board = document.createElement('div'); board.id = 'gamesboard'; board.setAttribute('role', 'status'); $('#watch').after(board); } if (!on) { if (!board.hidden) board.hidden = true; was = ''; return; } board.style.top = `${Math.round($('#watch').getBoundingClientRect().bottom + 8)}px`; const key = G.phase + G.round + JSON.stringify(G.pts); if (key === was) return; was = key; const last = G.phase === 'end';
  board.hidden = false; board.innerHTML = `<h3>${last ? G.hide ? 'Lost Property' : 'That was the games' : `After ${G.round} of ${G.rounds || ROUNDS}`}</h3><ol>${G.table().map(o => { const g = G.gave.find(q => q[0] === o.id)?.[1] || 0; return `<li class="${o.me ? 'me' : ''}"><b>${esc(o.name)}</b><i>${g && !last ? `+${g}` : ''}</i><u>${o.n}</u></li>`; }).join('')}</ol>${last && G.in ? `<p>${G.pay} salt${G.won ? ` and ${esc(itemName(G.won))}` : ''}</p>` : ''}`;
}
/** What is going on, in two short lines. */
export function gamesLine(G, two) { // two: a pair of you on one phone, so nobody is simply you
  if (G.hide) return hideLine(G, two);
  const w = G.w, E = EVENTS[G.ev], n = G.others().length, left = E ? Math.max(0, Math.ceil(E.long - G.gone)) : 0, up = G.up().length;
  if (G.phase === 'wait') return [n ? 'Everybody ready?' : 'The Harbour Games', w.owner ? 'Five contests, first to last' : 'Whoever got here first starts it']; if (G.phase === 'show') return [E.name, E.how];
  if (two && G.phase === 'tally') return [G.gave[0] ? `${G.name(G.gave[0][0])} has it` : E.name, '']; if (G.phase === 'tally') { const g = G.gave.find(q => q[0] === w.id), k = G.gave.filter(q => q[1] > (g?.[1] || 0)).length, top = G.gave[0]; return [!G.in ? E.name : g?.[1] ? `${PLACE[k]}: ${g[1]} point${g[1] > 1 ? 's' : ''}` : 'No points', g?.[1] === 5 || !top ? '' : `${G.name(top[0])} has it`]; }
  if (two && G.phase === 'end') return [`${G.table()[0].name} wins`, '']; if (G.phase === 'end') return [G.in ? `${PLACE[G.place || 0]} place` : 'That was the games', w.owner || !n ? '' : 'Whoever got here first can start five more']; if (!G.in) return [E.name, 'You are in the next five'];
  if (two && G.ev === 'kettle') return [`${G.name(G.data.h)} has the kettle`, `${up} left`]; if (two && (G.ev === 'king' || G.ev === 'chips')) return [E.name, `${left} seconds`]; if (two && G.ev === 'barrels') return [G.data.m || !G.data.n ? 'Keep walking' : 'Get on a barrel', `${up} left`]; if (G.me.out && !two) return [G.me.cd > 0 || up < 2 ? 'Out' : 'Throw a fish', `${up} left. ${E.name}`]; const D = G.data, more = `${up} left`;
  if (G.ev === 'kettle') return D.h === w.id ? ['You have the kettle', 'Run into somebody'] : [`${G.name(D.h)} has the kettle`, more]; if (G.ev === 'barrels') return D.m || !D.n ? ['Keep walking', `${more}. ${D.many || up - 1 || 1} barrel${(D.many || up - 1) === 1 ? '' : 's'} next`] : D.s?.some(q => q[0] === w.id) ? ['Stay there', more] : ['Get on a barrel', more];
  if (G.ev === 'statues') { const q = pinchAt(G.seed + G.round, G.gone).k; return G.me.v >= 1000 && !two ? ['You are there', `${left}`] : [q === 'look' ? 'Do not move' : q === 'turn' ? 'Stop' : 'Go', !two && G.gone - (G.me.seen ?? -9) < 1.5 ? 'He saw you' : `${left}`]; }
  if (G.ev === 'king' || G.ev === 'chips') { const v = Math.floor(G.me.v), ahead = G.all().filter(o => Math.floor(o.v) > v).length; return [`${v}`, `${PLACE[ahead]}. ${left} seconds`]; } return [more, `${E.name}. ${left}`];
}
export function gamesHud(g, G) {
  if (G.leak) return leakHud(g, G);
  const el = $('#watch'), set = (e, t) => { if (e.textContent !== t) e.textContent = t; }, [a, b] = gamesLine(G, g.beside?.on); el.classList.remove('duel', 'fall', 'sail', 'red', 'bank', 'count'); el.classList.add('race'); el.hidden = !!g.ui.open; $('#watch .meter').hidden = true; set($('#watch b'), a); set($('#watch small'), b); if (g.boonHtml !== '') { g.boonHtml = ''; $('#boons').innerHTML = ''; }
  if (G.hide) hideKey(G, document.querySelector('.skill.k4')); musicStops(G.phase === 'play' && G.ev === 'barrels' && !!G.data.n && !G.data.m); slate(G, !g.ui.open && (G.phase === 'tally' || G.phase === 'end'));
}
export const gamesOff = () => { leakOff(); musicStops(false); if (board) board.hidden = true; was = ''; };
