// Where knots are shown: under the runes of a skill, and in the Logbook.
import { KNOTS, KNOT_IDS, KNOT_LEVEL, canTie, halfTied, knotOn } from '../core/knots.js';
import { RUNES, SKILLS } from '../core/data.js';
import { drawKnot } from '../render/knots.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), pic = (k, on) => `<canvas data-knot="${k}" ${on ? 'data-on="1"' : ''} width="128" height="128" aria-hidden="true"></canvas>`;
const ends = k => KNOTS[k].of.map(r => RUNES[r].name).join(', ');
export function knotLine(ch, sid) {
  if (ch.lvl < KNOT_LEVEL) return ''; const k = knotOn(ch, sid); if (k) return `<div class="knot">${pic(k, true)}<div><b>${esc(KNOTS[k].name)}</b><span>${esc(KNOTS[k].text)}</span></div></div>`;
  const near = halfTied(ch, sid), known = (ch.knots || []).filter(q => canTie(q, sid) && KNOTS[q].of.every(r => ch.runes[r])), say = near.length ? `Two of these want to be tied to something. ${near.length === 1 ? 'There is one third that would do it.' : `There are ${near.length} thirds that would do it.`}` : (ch.knots || []).length ? '' : 'Three runes that belong together tie a knot, and a knot has a power of its own. The Logbook has the riddles.';
  return `${say ? `<p class="knotsay">${say}</p>` : ''}${known.length ? `<div class="knotpick"><span>Tie one you know</span>${known.map(q => `<button class="btn small" data-do="tieknot" data-k="${q}">${esc(KNOTS[q].name)}</button>`).join('')}</div>` : ''}`;
}
export function knotBook(ch) {
  const got = ch.knots || [], own = r => ch.runes[r] ? 1 : 0, row = k => { const o = KNOTS[k], on = got.includes(k), used = on ? Object.keys(ch.sockets || {}).filter(s => SKILLS[s] && knotOn(ch, s) === k) : []; return `<li class="${on ? 'on' : ''}">${pic(k, on)}<div><b>${on ? esc(o.name) : 'Not tied yet'}</b>${on ? `<span>${esc(o.text)}</span><small>${esc(ends(k))}${used.length ? `. On ${esc(used.map(s => SKILLS[s].name).join(' and '))} now` : ''}</small>` : `<span>"${esc(o.hint)}"</span><small>${(n => n === 3 ? 'You have all three runes' : `You have ${n} of the three runes`)(o.of.reduce((n, r) => n + own(r), 0))}</small>`}</div></li>`; };
  return `<h3>Knots <span>${got.length} of ${KNOT_IDS.length}</span></h3><p>Three runes on one skill can tie a knot, in any order. ${ch.lvl < KNOT_LEVEL ? `The third place for a rune opens at level ${KNOT_LEVEL}.` : 'Nobody wrote down which, only this.'}</p><ul class="knots">${[...KNOT_IDS].sort((a, b) => got.includes(b) - got.includes(a) || KNOTS[b].of.reduce((n, r) => n + own(r), 0) - KNOTS[a].of.reduce((n, r) => n + own(r), 0)).map(row).join('')}</ul>`;
}
export const drawKnots = root => { for (const cv of root.querySelectorAll('canvas[data-knot]')) drawKnot(cv, cv.dataset.knot, !!cv.dataset.on); };
