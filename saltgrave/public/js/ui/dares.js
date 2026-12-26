// The list of dares: what each place is for, a picture of it, and which ones you have never tried.
import { store } from '../save.js'; import { darePicture } from '../render/darepics.js';
export const GROUPS = [
  ['For what you can bring back', 'Things to find, and new ways to look for them.', ['red', 'line', 'quilt', 'jar', 'bank']],
  ['To see how far you get', 'Harder the better you are at it.', ['gates', 'pike', 'walk', 'nine', 'stage', 'mail', 'fall', 'watch', 'dine', 'whale', 'sail', 'last']],
  ['For the fun of it', 'Gear and levels hardly count.', ['shoal', 'beside', 'golf', 'ball', 'derby', 'ring']],
];
// Have you ever done it? What says so differs from place to place.
const TRIED = { beside: () => store.set.second?.n, red: ch => ch.red?.best || ch.red?.n, line: ch => ch.line?.best, pike: ch => ch.pike, walk: ch => ch.walks, nine: ch => ch.house, stage: ch => ch.play, mail: ch => ch.nightmail, quilt: ch => ch.quilt?.best, jar: ch => Object.keys(ch.jars?.done || {}).length, bank: ch => ch.bank?.best, fall: ch => ch.fall?.best || ch.run, watch: ch => ch.watch, dine: ch => ch.dine?.n, whale: ch => ch.whales, sail: ch => ch.sails, last: ch => ch.last, gates: ch => ch.gates?.n, ball: ch => ch.ball?.n, golf: ch => ch.golf?.n, shoal: ch => ch.shoal?.n, derby: ch => ch.derby?.n, ring: ch => ch.duels };
export const tried = (ch, k) => !!TRIED[k](ch);
// Shut means there is nothing here to press yet, even at the harbour.
const shut = (html, town) => town ? !/<button(?![^>]*\bdisabled\b)/.test(html) : !/<button/.test(html);
export function daresPage(ch, town, cards) {
  return GROUPS.map(([name, text, keys]) => { const have = keys.filter(k => cards[k]).map(k => [k, cards[k], shut(cards[k], town)]).sort((a, b) => a[2] - b[2]); return have.length ? `<h3 class="heap">${name}</h3><p class="dim heapsub">${text}</p><div class="dares">${have.map(([k, html, off]) => `<section class="dare${off ? ' off' : ''}"><canvas width="152" height="152" data-dare="${k}" aria-hidden="true"></canvas><div>${!off && !tried(ch, k) ? html.replace('</h3>', ' <i class="fresh">New</i></h3>') : html}</div></section>`).join('')}</div>` : ''; }).join('');
}
export function afterDares(ui) { for (const cv of ui.body.querySelectorAll('canvas[data-dare]')) darePicture(cv, cv.dataset.dare); }
