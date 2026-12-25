// Buoyball: who you can play, and what with.
import { BALLS, BALL_AFTER, FIXTURES, GOALS, LADS, ballOpen, fixtureOpen } from '../core/ball.js';
import { ballPicture } from '../render/ball.js';
import { sfx } from '../audio.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const ballCard = ch => ch.quests.length >= BALL_AFTER ? `<h3>Buoyball</h3><p class="dim">Three a side on the sand, first to ${GOALS}. With your party or without. Gear and levels count for nothing.${ch.ball ? ` Won ${ch.ball.w} of ${ch.ball.n}.` : ''}</p><button class="btn" data-do="nowshow" data-k="ball">Pick a match</button>` : '';
export function ballPage(ui) {
  const { ch, w } = ui, d = ch.ball, town = w.zone.def.town, n = w.party?.length ?? [...w.peers.values()].filter(p => p.fresh).length, dis = town ? '' : 'disabled';
  return ['Buoyball', `<div class="talk"><p>${d ? `${d.n} match${d.n === 1 ? '' : 'es'}, ${d.w} won, ${d.g} goal${d.g === 1 ? '' : 's'} of your own.` : '"Three on each side. Kick it in the net. Do not annoy the crab."'}</p>
    <ul class="fixtures">${FIXTURES.map((F, i) => { const ok = fixtureOpen(d, i + 1), won = d?.m[i + 1] || 0; return `<li><div><b>${esc(F.name)}</b><small>${esc(F.text)}</small><small>${F.who.map(k => esc(LADS[k].name)).join(', ')}${won ? `. Beaten ${won === 1 ? 'once' : `${won} times`}` : ''}</small></div><button class="btn${ok && !won ? ' main' : ''}" data-do="go" data-z="ball.${i + 1}" ${ok ? dis : 'disabled'}>${ok ? 'Play' : 'Beat the ones above'}</button></li>`; }).join('')}</ul>
    <h3>Against each other</h3><p class="dim">Your party in two teams, gold and red. Harbour folk fill in${n ? '' : ', so it works with one of you too'}.</p><div class="row">${['On the sand', 'With the tide', 'On the pier'].map((t, i) => `<button class="btn" data-do="go" data-z="ball.${i + 1}v" ${dis}>${t}</button>`).join('')}</div>
    <p class="dim">${town ? 'Friends pick the same match, or find you on the map.' : 'Go back to the quay to play.'}</p>
    <h3>How to</h3><p class="dim">With the ball, tap your attack for a pass to whoever you are facing, or hold it for a shot. On a phone, a flick across the screen is a shot too. Without it, attack or dodge slides in and takes the ball off somebody. Dodge with the ball at your feet and a slide goes under you. Shout, and a friend will try to find you.</p>
    <h3>What to kick</h3><div class="shells">${BALLS.map(([nm, need], i) => { const o = ballOpen(d, i), on = (d?.c || 0) === i; return `<button class="shell${on ? ' on' : ''}" data-do="ballpick" data-i="${i}" ${o && d ? '' : 'disabled'} aria-pressed="${on}"><canvas width="64" height="64" data-ball="${i}" class="${o ? '' : 'shut'}"></canvas>${o ? nm : `${need} win${need > 1 ? 's' : ''}`}</button>`; }).join('')}</div></div>`];
}
export function afterBall(ui) { for (const cv of ui.body.querySelectorAll('canvas[data-ball]')) ballPicture(cv.getContext('2d'), +cv.dataset.ball, 32, 32, 2.1); }
export function ballDo(ui, d) { const { ch } = ui, i = +d.i; if (!ch.ball || !ballOpen(ch.ball, i)) return; if (i) ch.ball.c = i; else delete ch.ball.c; sfx('click'); ui.g.persist(); ui.render(); }
