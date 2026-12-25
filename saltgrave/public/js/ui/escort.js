// Seeing somebody home, on the screen: the list of shopping, a line for how it goes, its card on the map, its dots.
import { FULL, LANE_SETS, WHO, laneToday, walkId, walkOpen, whoNext } from '../core/escort.js';
import { ZONES } from '../core/data.js';
import { listPic } from '../render/escort.js';
const $ = s => document.querySelector(s), set = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const NOW = { sit: 'Stand by them', find: 'Look where it glints', dark: 'Stand by the lamp post to light it', gulls: 'Mind the gulls', chat: 'A friend of theirs' };
export function walkHud(g, q) {
  const el = $('#watch'), title = performance.now() < (g.titleTill || 0) && innerWidth <= 900; el.classList.remove('race', 'duel', 'fall', 'sail', 'red', 'bank'); el.hidden = q.phase === 'won' || q.phase === 'boss' || !!g.ui.open || title; $('#shopping').hidden = el.hidden; if (el.hidden) return; if (g.boonHtml !== '') { g.boonHtml = ''; $('#boons').innerHTML = ''; } $('#watch .meter').hidden = false; const n = q.have, off = q.carry.size, p = q.at, me = q.w.me, far = Math.hypot(me.x - p.x, me.y - p.y) > 5.6;
  set($('#watch b'), q.phase === 'meet' ? q.who.name : off ? `${off} thing${off > 1 ? 's' : ''} taken. Catch ${off > 1 ? 'them' : 'it'}` : q.phase === 'stop' ? NOW[q.stop.k] : q.phase === 'home' ? 'Nearly there' : far ? `Go back to ${q.who.name}` : `Walking ${q.who.name} home`);
  set($('#watch small'), q.phase === 'meet' ? q.who.does : `${n} of ${FULL} things in the bag`); $('#lamp-hp').style.transform = `scaleX(${(q.vs / q.lane.all).toFixed(3)})`; $('#watch .meter').classList.toggle('low', !n);
  const cv = $('#shopping'), key = `${q.got}.${off}`; if (off || g.shopKey !== key) { g.shopKey = key; listPic(cv, q, g.r.calm ? 0 : q.w.time); }
}
export function walkCard(ch, town) {
  if (!walkOpen(ch)) return ''; const p = ch.walks, who = WHO[whoNext(ch)], by = ZONES[LANE_SETS[laneToday()]].name.replace(/^The /, 'the ');
  return `<h3>See Them Home</h3><p class="dim">${who.name}, ${who.age}, has stayed at the harbour too long, and it has got dark. It is a long lane, by way of ${by}. They only walk while you are near, and there are things in the hedge that want the shopping: catch them and you get it back. ${who.does}${p ? ` Seen home: ${p.n}. Best: ${p.best} of ${FULL} things still in the bag.` : ''}</p><button class="btn" data-do="seehome" ${town ? '' : 'disabled'}>Walk ${who.name} home</button>`;
}
export function walkDo(ui) { if (!ui.w.zone.def.town) return; ui.close(); ui.g.travel(walkId(ui.w.ch)); }
export function walkDots(q, dot, w) { const p = q.at; for (const s of q.stops.slice(q.n)) dot(s, '#ffffff66', 2); dot(q.door, '#ffd98a', 5); if (q.phase === 'stop' && q.stop?.at) q.stop.at.forEach((a, i) => q.mask >> i & 1 || dot(a, '#fff2b8', 2.6)); if (q.stop?.post) dot(q.stop.post, '#fff2b8', 3); for (const m of q.live) { const on = q.carry.has(m.id); dot(m, on ? '#ffd23c' : m.rar === 3 ? '#ffb347' : '#e5414f', on ? 4.4 : m.rar === 3 ? 5 : 2.6); } dot(p, '#10252b', 5.4); dot(p, q.who.col, 4); }
