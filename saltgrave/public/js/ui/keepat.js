// The page for rolling a thing until what you want turns up.
import { piecePic } from '../render/stones.js';
import { affixPool, affixTop, baseName, describe, itemName, statText } from '../core/items.js';
import { SLOTS } from '../core/character.js';
import { CURRENCY, RARITIES } from '../core/data.js';
import { SWAPS, WANT, canKeepAt, goes, keepAt, nextRoll, odds, spentText, swap, wantable } from '../core/keepat.js';
import { sfx } from '../audio.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const rollBtn = it => canKeepAt(it) ? '<button class="btn" data-do="rollopen">Keep at it</button>' : '';
const find = ui => { const id = ui.rollId, ch = ui.ch, s = SLOTS.find(s => ch.gear[s]?.id === id); return s ? [ch.gear[s], n => { ch.gear[s] = n; }] : (i => i < 0 ? [null] : [ch.bag[i], n => { ch.bag[i] = n; }])(ch.bag.findIndex(x => x.id === id)); };
const oneIn = p => p <= 0 ? 'less than 1 in 4,000' : p > .9 ? 'nearly every time' : `about 1 in ${Math.max(2, Math.round(1 / p)).toLocaleString('en')}`;
export function rollPage(ui) {
  const { ch } = ui, [it] = find(ui); if (!it || !canKeepAt(it)) return ['Keep at it', '<p>Pick something at the bench first.</p><button class="btn main" data-do="rollback">Back to the bench</button>'];
  const want = ui.rollWant ||= [], pool = affixPool(it), good = !!ui.rollGood, n = goes(it, ch.cur), key = [it.id, it.rar, it.lvl, good, ...want].join(); if (want.length && ui.rollKey !== key) { ui.rollKey = key; ui.rollOdds = odds(it, want, good); }
  const chip = a => { const on = want.includes(a.id); return `<button data-do="rollpick" data-k="${a.id}" class="${on ? 'on' : ''}" aria-pressed="${on}" ${on || wantable(it, [...want, a.id]) ? '' : 'disabled'}>${esc(statText(a.stat, a.dec ? Math.round(affixTop(a, it) * 10) / 10 : Math.round(affixTop(a, it))))}</button>`; }, p = want.length ? ui.rollOdds : 0, r = ui.rollSaid;
  const how = nextRoll(it, ch.cur), what = how && how.map(k => k === 'lye' ? 'some lye' : `a ${CURRENCY[k].name.toLowerCase()}`).join(' and ');
  return ['Keep at it', `<div class="rollit r${it.rar}"><h3>${esc(itemName(it))}</h3><p class="dim">${RARITIES[it.rar]} ${esc(baseName(it)).toLowerCase()}, item level ${it.lvl}</p><ul>${describe(it).mods.map((l, i) => `<li class="${want.includes(it.mods[i]?.a) ? 'on' : ''}">${esc(l)}</li>`).join('') || '<li class="dim">Nothing on it yet</li>'}</ul></div>
    ${r ? `<p class="rollsaid ${r.hit ? 'yes' : 'no'}" role="status">${esc(r.text)}</p>` : ''}
    <h3>What must it have? <span>${want.length} of ${it.rar === 1 ? 2 : WANT}</span></h3><p class="dim">The best each can be on this one. ${it.rar === 1 ? 'A magic item holds one from each list.' : ''}</p>
    ${[['p', 'First list'], ['s', 'Second list']].map(([k, t]) => `<h4>${t}</h4><div class="wishes">${pool.filter(a => a.k === k).map(chip).join('')}</div>`).join('')}
    <label class="opt rollgood"><input type="checkbox" data-do="rollgood" ${good ? 'checked' : ''}> <span>Only good ones<small>Within a fifth of the best</small></span></label>
    <div class="rollbar"><p>${want.length ? `It comes up <b>${oneIn(p)}</b>. ` : ''}${n ? `You have enough for ${n.toLocaleString('en')} go${n === 1 ? '' : 'es'}, the next with ${what}.` : `Nothing to roll it with. It takes ${it.rar === 1 ? 'churning shells' : it.rar === 0 ? 'a white pearl' : 'black pearls, or lye and white pearls'}.`}</p>
    <div class="row"><button class="btn main" data-do="rollgo" data-n="1000" ${want.length && n ? '' : 'disabled'}>Until it turns up</button><button class="btn" data-do="rollgo" data-n="10" ${want.length && n ? '' : 'disabled'}>Ten goes at most</button></div></div>
    <p class="dim">What it has now goes with the first roll. If it runs out before it turns up, you keep whatever came last.</p><button class="btn" data-do="rollback">Back to the bench</button>
    <h3>Change what you have</h3><div class="swaps">${SWAPS.map(([a, k, b], i) => { const c = ch.cur[a] || 0; return `<div><span class="cur c-${a}"><i>${piecePic(a)}</i><b>${k}</b></span><span>${esc(CURRENCY[a].name)}<small>You have ${c.toLocaleString('en')}</small></span><span class="to">for one</span><span class="cur c-${b}"><i>${piecePic(b)}</i></span><span>${esc(CURRENCY[b].name)}<small>You have ${(ch.cur[b] || 0).toLocaleString('en')}</small></span><button class="btn" data-do="rollswap" data-i="${i}" ${c < k ? 'disabled' : ''}>One</button><button class="btn" data-do="rollswap" data-i="${i}" data-all="1" ${c < k * 2 ? 'disabled' : ''}>All</button></div>`; }).join('')}</div>`];
}
export function rollDo(ui, k, d) {
  const { ch } = ui, stay = () => { const y = ui.body.scrollTop; ui.render(); ui.body.scrollTop = y; };
  if (k === 'rollopen') { const it = ui.find(); if (!canKeepAt(it)) return; if (ui.rollId !== it.id) ui.rollWant = []; ui.rollId = it.id; ui.rollSaid = null; (ch.tips ||= {}).keepat = 1; return ui.show('roll'); }
  if (k === 'rollback') { const id = ui.rollId; ui.show('gear', 'bench'); const s = SLOTS.some(s => ch.gear[s]?.id === id); if (s || ch.bag.some(x => x.id === id)) { ui.pick = { where: s ? 'gear' : 'bag', id }; ui.render(); } return; }
  const [it, put] = find(ui);
  if (k === 'rollswap') { const n = swap(ch.cur, +d.i, !!d.all); if (!n) return; sfx('pickup'); ui.g.persist(); return stay(); }
  if (!it) return; const want = ui.rollWant ||= [];
  if (k === 'rollpick') { const i = want.indexOf(d.k); if (i >= 0) want.splice(i, 1); else if (wantable(it, [...want, d.k])) want.push(d.k); sfx('click'); return stay(); }
  if (k === 'rollgood') { ui.rollGood = !ui.rollGood; return stay(); }
  if (k === 'rollgo') {
    const r = keepAt(it, ch.cur, want, !!ui.rollGood, +d.n || 10); if (!r?.tries) return; ch.cur = r.cur; put(r.it); const s = `${spentText(r.used)}`;
    ui.rollSaid = { hit: r.hit, text: r.hit ? `There it is${r.tries === 1 ? ', first go' : `, after ${r.tries.toLocaleString('en')}`}. It took ${s}.` : `Not in ${r.tries.toLocaleString('en')} go${r.tries === 1 ? '' : 'es'}. That was ${s}.` };
    sfx(r.hit ? 'rare' : 'equip'); ui.w.refresh(); ui.g.hud(true); ui.g.persist(); ui.render(); ui.body.scrollTop = 0;
  }
}
