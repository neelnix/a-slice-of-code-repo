// The sewing board: twelve squares, three patches to choose from, and what everything would pay before you decide.
import { CELLS, CLOTHS, HELD, KINDS, LEAST, START, WIDE, fits, laid, offers, pays, put, quiltId, quiltOf, read, ready, sew, unpick } from '../core/quilt.js';
import { SIGN } from '../render/quilt.js';
import { sfx } from '../audio.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const svg = k => `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${SIGN[k]}" fill-rule="evenodd"/></svg>`;
export function quiltPage(ui) {
  const { ch, w } = ui, q = quiltOf(ch), l = offers(ch), n = laid(q.b), now = pays(q.b), home = w.zone.def.town, begun = q.d > 0, pick = l[ui.patch] && !begun ? ui.patch : null, got = pick !== null ? read(l[pick]) : null, look = ui.square !== undefined && read(q.b[ui.square]) ? ui.square : null;
  const cell = c => {
    const p = read(q.b[c]), can = pick !== null && fits(q.b, c), more = can ? pays(put(q.b, c, l[pick])).sum - now.sum : 0;
    if (p) return `<button class="sq cl${p.cloth}${look === c ? ' on' : ''}${q.d >> c & 1 ? ' done' : ''}" data-do="quiltlook" data-c="${c}" aria-label="${esc(p.name)}, ${esc(CLOTHS[p.cloth].name)}, pays ${now.each[c]}">${svg(p.k)}<b>${now.each[c]}</b></button>`;
    return can ? `<button class="sq can" data-do="quiltsew" data-c="${c}" aria-label="Sew it here, ${more >= 0 ? 'plus' : 'minus'} ${Math.abs(more)}">${more >= 0 ? '+' : ''}${more}</button>` : `<span class="sq${c === START && !n ? ' first' : ''}">${c === START && !n ? 'First one here' : ''}</span>`;
  };
  const about = (p, c) => { const as = c === undefined ? p.k : now.as[c], KA = KINDS.find(k => k.k === as); return `<b>${p.name}</b><span>${esc(p.text)}${p.k === 'mirror' && c !== undefined ? ` Just now: ${esc(KA.name)}.` : ''}</span><small>${CLOTHS[p.cloth].name}</small>`; };
  return ['The Patchwork', `<div class="talk quilt"><p>Every patch is a room, and what a room pays depends on what it is sewn next to. The same cloth side by side pays 1 more for each of the two. Sew on ${LEAST} or more, then walk in. Once it is all paid out, something comes to unpick it.</p>
    <div class="board" style="--w:${WIDE}">${Array.from({ length: CELLS }, (_, c) => cell(c)).join('')}</div>
    <p class="sum"><b>${now.sum}</b> in all, ${n} of ${CELLS} squares${q.best ? `. The most yet is ${q.best}` : ''}${n === CELLS ? '. Full, so it ends with twice as much' : ''}</p>
    ${look !== null ? `<div class="patchtext">${about(read(q.b[look]), look)}</div>` : ''}
    <div class="row"><button class="btn main" data-do="go" data-z="${ready(ch) ? quiltId(ch) : ''}" ${ready(ch) && home ? '' : 'disabled'}>${ready(ch) ? begun ? `Go back in. ${n - [...q.b].filter((_, c) => q.d >> c & 1).length} rooms left` : `Walk in, level ${+quiltId(ch).slice(-2)}` : `${LEAST - n} more to go`}</button>${n ? `<button class="btn" data-do="quiltrip">${ui.quiltSure ? `Yes, and get ${Math.min(HELD - q.p, n >> 1)} back` : 'Unpick it all'}</button>` : ''}</div>${home || !ready(ch) ? '' : '<p class="dim">You start from Lantern Quay.</p>'}
    <h3>Patches <span>${q.p} to sew on</span></h3>${begun ? '<p class="dim">You have been inside. Finish it or unpick it before you sew anything else.</p>' : l.length ? `<p class="dim">${got ? 'Now tap a square. The number is what the whole thing would gain.' : 'Pick one of three. The other two go back in the basket.'}</p><div class="offers">${l.map((s, i) => { const p = read(s); return `<button class="offer${pick === i ? ' on' : ''}" data-do="quiltpick" data-i="${i}" aria-pressed="${pick === i}"><i class="sq cl${p.cloth}">${svg(p.k)}</i><span>${about(p)}</span></button>`; }).join('')}</div>` : '<p class="dim">Every boss you beat leaves a patch.</p>'}</div>`];
}
export function quiltDo(ui, k, d) {
  const { ch } = ui, again = () => { const y = ui.body.scrollTop; ui.render(); ui.body.scrollTop = y; }; if (k !== 'quiltrip') ui.quiltSure = false;
  if (k === 'quiltpick') { ui.patch = ui.patch === +d.i ? undefined : +d.i; ui.square = undefined; sfx('click'); again(); if (ui.patch !== undefined) ui.body.querySelector('.board')?.scrollIntoView({ block: 'nearest' }); return; }
  if (k === 'quiltlook') { ui.square = ui.square === +d.c ? undefined : +d.c; return again(); }
  if (k === 'quiltsew') { if (sew(ch, ui.patch, +d.c)) { sfx('rustle'); ui.square = +d.c; ui.patch = undefined; ui.g.persist(); } return again(); }
  if (k === 'quiltrip') { if (!ui.quiltSure) { ui.quiltSure = true; return again(); } ui.quiltSure = false; if (ui.w.zone.def.quilt) return again(); unpick(ch); sfx('rustle'); ui.square = ui.patch = undefined; ui.g.persist(); return again(); }
}
