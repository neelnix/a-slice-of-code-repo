// The list of dares: what each place is for, a picture of it, and which ones you have never tried.
import { store } from '../save.js'; import { darePicture } from '../render/darepics.js';
export const GROUPS = [
  ['For what you can bring back', 'Things to find, and new ways to look for them.', ['red', 'line', 'quilt', 'jar', 'bank']],
  ['To see how far you get', 'Harder the better you are at it.', ['giant', 'dive', 'gates', 'pike', 'walk', 'nine', 'stage', 'mail', 'fall', 'watch', 'dine', 'whale', 'sail', 'last']],
  ['For the fun of it', 'Gear and levels hardly count.', ['tug', 'villain', 'dice', 'shove', 'chase', 'luck', 'shoal', 'beside', 'golf', 'ball', 'games', 'hide', 'leak', 'wet', 'fuse', 'sale', 'quiz', 'yarn', 'sketch', 'derby', 'ring']],
];
// Have you ever done it? What says so differs from place to place.
const TRIED = { yarn: ch => ch.yarn?.n, giant: ch => ch.giant, villain: ch => ch.villain, tug: ch => ch.tug, dice: ch => ch.dice, shove: ch => ch.shove, luck: ch => ch.luck, beside: () => store.set.second?.n, red: ch => ch.red?.best || ch.red?.n, line: ch => ch.line?.best, pike: ch => ch.pike, dive: ch => ch.dive, walk: ch => ch.walks, nine: ch => ch.house, stage: ch => ch.play, mail: ch => ch.nightmail, quilt: ch => ch.quilt?.best, jar: ch => Object.keys(ch.jars?.done || {}).length, bank: ch => ch.bank?.best, fall: ch => ch.fall?.best || ch.run, watch: ch => ch.watch, dine: ch => ch.dine?.n, whale: ch => ch.whales, sail: ch => ch.sails, last: ch => ch.last, gates: ch => ch.gates?.n, ball: ch => ch.ball?.n, games: ch => ch.games?.n, hide: ch => ch.hide?.n, leak: ch => ch.leak?.n, wet: ch => ch.wet?.n, fuse: ch => ch.fuse?.n, sale: ch => ch.sale?.n, quiz: ch => ch.quiz?.n, sketch: ch => ch.sketch?.n, golf: ch => ch.golf?.n, shoal: ch => ch.shoal?.n, derby: ch => ch.derby?.n, ring: ch => ch.duels || ch.ringed?.n, chase: ch => ch.chased?.n };
export const tried = (ch, k) => !!TRIED[k](ch);
// Shut means there is nothing here to press yet, even at the harbour.
const shut = (html, town) => town ? !/<button(?![^>]*\bdisabled\b)/.test(html) : !/<button/.test(html);
const PEEK = /<h3>(.*?)<\/h3>/;
/** Pictures to choose from. Press one and it opens out where it stands. */
export function daresPage(ch, town, cards, open, ask = () => '') {
  const some = GROUPS.map(([name, text, keys]) => { const have = keys.filter(k => cards[k]).map(k => [k, cards[k], shut(cards[k], town)]).sort((a, b) => a[2] - b[2]); return have.length ? `<h3 class="heap">${name}</h3><p class="dim heapsub">${text}</p><div class="dares">${have.map(([k, html, off]) => `<details class="dare${off ? ' off' : ''}" data-k="${k}" ${k === open ? 'open' : ''}><summary><canvas width="176" height="176" data-dare="${k}" aria-hidden="true"></canvas><span>${PEEK.exec(html)?.[1] || k}</span>${!off && !tried(ch, k) ? '<i class="fresh">New</i>' : ''}</summary><div>${html.replace(PEEK, '')}${off ? '' : ask(k)}</div></details>`).join('')}</div>` : ''; }).join('');
  return some && town ? `<div class="row"><button class="btn" data-do="anydare">Pick one for me</button></div>${some}` : some;
}
/** One you have never tried, if there is one. */
export const anyDare = (ui, rand = Math.random) => { const l = [...ui.body.querySelectorAll('.dare:not(.off)')], k = l.map(d => d.dataset.k).filter(k => k !== ui.dare), fresh = k.filter(k => !tried(ui.ch, k)), of = fresh.length ? fresh : k; return of[rand() * of.length | 0]; };
export function afterDares(ui) {
  for (const cv of ui.body.querySelectorAll('canvas[data-dare]')) darePicture(cv, cv.dataset.dare);
  const all = [...ui.body.querySelectorAll('.dare')], at = all.find(d => d.open); if (at) requestAnimationFrame(() => { if (at.isConnected) { const b = at.getBoundingClientRect(), v = ui.body.getBoundingClientRect(); if (b.bottom > v.bottom || b.top < v.top) at.scrollIntoView({ block: b.height > v.height * .8 ? 'start' : 'center' }); } }); for (const d of all) d.addEventListener('toggle', () => { if (d.open) { ui.dare = d.dataset.k; for (const o of all) if (o !== d) o.open = false; d.scrollIntoView({ block: 'nearest' }); } else if (ui.dare === d.dataset.k) ui.dare = null; });
}
