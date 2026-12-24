// The bucket on the pier: what is in it, what it has eaten, and what you might give it next.
import { sfx } from '../audio.js';
import { baseOf, itemName, statText } from '../core/items.js';
import { ITEM_WORDS, letGoItems } from '../core/tubgift.js';
import { EL_NAME, FORMS, FULL_GROWN, NAMES, STEPS, TOP_RANK, MUNCH, dietOf, eaten, feed, flavourOf, fresh, leaning, letGo, raised, rankOf, stageOf, tasteOf, tubDef, tubStats, worthOf } from '../core/tub.js';
import { creature } from '../render/tub.js';
import { itemIcon } from './icons.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), FOOD = ['iron', 'cloth', 'shine'];
const again = ui => { const y = ui.body.scrollTop; ui.render(); ui.body.scrollTop = y; };
const pips = r => `<span class="pips" role="img" aria-label="Size ${r + 1} of ${TOP_RANK + 1}">${Array.from({ length: TOP_RANK + 1 }, (_, i) => `<i class="${i <= r ? 'on' : ''}"></i>`).join('')}</span>`;
export function tubPage(ui) {
  const { ch, w } = ui; ch.tub ||= fresh(); const t = ch.tub, d = tubDef(t), s = stageOf(t), r = rankOf(t), n = eaten(t), next = STEPS.find(q => q > n), was = [...STEPS].reverse().find(q => q <= n) || 0, out = ch.mate.now === 'tub', home = w.zone.def.town, near = home || out;
  const keep = new Set(ui.crabFood().map(i => i.id)), bag = ch.bag.filter(i => !i.lock && !i.h), plain = bag.filter(i => keep.has(i.id)), pick = bag.find(i => i.id === ui.tubPick), [wd, we] = leaning(t), taste = tasteOf(t), got = raised(ch);
  const likes = s === 2 ? '' : n ? `So far it has had mostly <b>${FOOD[wd]}</b>${we ? `, with a taste of <b>${EL_NAME[we].toLowerCase()}</b>` : ''}.` : 'It has not had anything yet.';
  const gives = s === 2 ? Object.entries(tubStats({ tub: t, mate: { now: 'tub' } })).map(([k, v]) => `<li>${esc(statText(k, v))}</li>`).join('') : '';
  if (ui.tubSure && s === 2) return ['Let it go?', `<div class="talk tub"><canvas id="tubcv" width="400" height="260" aria-hidden="true"></canvas><p>${esc(d.name)} goes back to the sea, and leaves you something on the way. There will be a new one in the bucket, as small as this one was.</p><p class="dim">${esc(ITEM_WORDS(r))}</p><div class="row"><button class="btn main" data-do="tubgo">Let ${esc(d.name)} go</button><button class="btn" data-do="tubstay">Not yet</button></div></div>`];
  return [s ? d.name : 'The bucket', `<div class="talk tub"><canvas id="tubcv" width="400" height="260" role="img" aria-label="${esc(d.kind)}"></canvas>
    <h3>${esc(s ? `${d.name}, ${/^(A|The) /.test(d.kind) ? d.kind.replace(/^A/, 'a').replace(/^T/, 't') : `a ${d.kind.toLowerCase()}`.replace(/^a ([aeiou])/, 'an $1')}` : d.kind)} ${s === 2 ? pips(r) : ''}</h3><p>${esc(ui.tubSaid || d.blurb)}</p><p class="dim">${esc(d.does)}${s === 2 ? '' : ` ${likes}`}</p>
    ${next ? `<div class="tubbar"><i style="width:${Math.round((n - was) / (next - was) * 100)}%"></i></div><p class="dim">${s === 2 ? `Bigger and stronger after ${next - n} more.` : s === 1 ? `Grown up after ${next - n} more.` : `Out of the bucket after ${next - n} more.`}</p>` : '<p class="dim">As big as it gets.</p>'}
    ${gives ? `<h3>While it is with you</h3><ul class="tubgives">${gives}</ul>${taste ? '' : '<p class="dim">Feed it a unique and a little of that rubs off as well.</p>'}` : ''}
    <div class="row">${n ? `<button class="btn${out ? '' : ' main'}" data-do="${out ? 'tubhome' : 'tubtake'}" ${home || out ? '' : 'disabled'}>${out ? 'Leave it here' : 'Take it along'}</button>` : ''}<button class="btn" data-do="tubname">Another name</button>${s === 2 ? '<button class="btn" data-do="tubsure">Let it go</button>' : ''}</div>${n ? '<p class="dim">It comes when you go out alone, in place of anybody you have hired.</p>' : ''}
    <h3>Feed it</h3>${near ? `<p class="dim">Weapons are iron and grow teeth. Clothes grow a shell. Rings, amulets and belts make it shine. Fire, cold or storm on a thing goes in too, and rarer things fill it up more.</p>
      ${pick ? `<div class="tubpick r${pick.rar}">${itemIcon(baseOf(pick))}<div><b>${esc(itemName(pick))}</b><span>${FOOD[dietOf(pick)].replace(/^./, c => c.toUpperCase())}${flavourOf(pick) ? ` and ${EL_NAME[flavourOf(pick)].toLowerCase()}` : ''}, worth ${worthOf(pick)}</span></div><button class="btn main" data-do="tubfeed" data-id="${esc(pick.id)}">Feed it this</button></div>` : ''}
      ${plain.length ? `<div class="row"><button class="btn${n || pick ? '' : ' main'}" data-do="tubplain">Feed it ${plain.length} plain ${plain.length > 1 ? 'things' : 'thing'}</button></div>` : ''}
      ${bag.length ? `<div class="grid">${bag.map(i => `<button class="cell r${i.rar}${pick === i ? ' on' : ''}" data-do="tubpick" data-id="${esc(i.id)}" aria-label="${esc(itemName(i))}">${itemIcon(baseOf(i))}</button>`).join('')}</div>` : '<p class="dim">Your bag has nothing in it that it could eat.</p>'}` : '<p class="dim">It is back at the harbour, being hungry.</p>'}
    <h3>What came out of it <span>${got}/12</span></h3><div class="tubbook">${FORMS.map((f, g) => { const v = ch.tubs?.[g] || (t.g === g ? r + 1 : 0); return `<div class="${v ? '' : 'no'}"><canvas width="150" height="130" data-form="${g}" data-got="${v}" aria-hidden="true"></canvas><b>${v ? esc(f.name) : '?'}</b>${v ? pips(v - 1) : `<small>${FOOD[g / 4 | 0]}${g % 4 ? ` and ${EL_NAME[g % 4].toLowerCase()}` : ', nothing fancy'}</small>`}</div>`; }).join('')}</div>${got ? '' : '<p class="dim">Let a grown one go and it stays in here for good.</p>'}</div>`];
}
export function afterTub(ui) {
  for (const cv of ui.body.querySelectorAll('canvas[data-form]')) { const c = cv.getContext('2d'); c.save(); c.translate(75, 116); c.scale(1.55, 1.55); creature(c, { s: 2, g: +cv.dataset.form, r: 0 }, .9); c.restore(); if (!+cv.dataset.got) { c.globalCompositeOperation = 'source-in'; c.fillStyle = '#1f4751'; c.fillRect(0, 0, 150, 130); } }
  const cv = ui.body.querySelector('#tubcv'), c = cv.getContext('2d'), b = tubDef(ui.ch.tub).beast, calm = ui.g.r.calm;
  const draw = () => { if (!cv.isConnected || ui.open !== 'tub') return; const t = performance.now() / 1000, bite = t - (ui.tubAt || -9) < .45; c.clearRect(0, 0, 400, 260); c.fillStyle = '#0006'; c.beginPath(); c.ellipse(200, 224, 74, 20, 0, 0, 7); c.fill(); c.save(); c.translate(200, 222); const k = bite && !calm ? 1 + Math.sin((t - ui.tubAt) * 14) * .06 : 1; c.scale(2.9 * k, 2.9 / k); creature(c, b, calm ? .9 : t, 0, bite); c.restore(); if (!calm) (ui.g.r.lite ? f => setTimeout(f, 60) : requestAnimationFrame)(draw); }; draw();
}
export function tubDo(ui, k, d) {
  const { ch, w } = ui, t = ch.tub; if (!t) return; const home = w.zone.def.town, out = ch.mate.now === 'tub';
  if (k === 'tubpick') { ui.tubPick = ui.tubPick === d.id ? null : d.id; return again(ui); }
  if (k === 'tubsure' || k === 'tubstay') { ui.tubSure = k === 'tubsure'; ui.render(); ui.body.scrollTop = 0; return; }
  if (k === 'tubname') { t.n = (t.n + 1) % NAMES.length; ui.g.persist(); return again(ui); }
  if (k === 'tubtake' || k === 'tubhome') { if (k === 'tubtake' && !home) return; if (ch.mate.now === 'coat') ui.g.coatHome(); ch.mate.now = k === 'tubtake' ? 'tub' : null; if (k === 'tubtake') w.after(.8, () => w.mate?.bark('hired', true)); w.mate = null; sfx(k === 'tubtake' ? 'quest' : 'equip'); w.refresh(); ui.g.persist(); return again(ui); }
  if (k === 'tubgo') { const r = letGo(ch); ui.tubSure = false; if (!r) return again(ui); letGoItems(w, r); w.mate = null; w.refresh(); sfx(r.first ? 'unique' : 'level'); ui.tubSaid = null; w.say(r.first ? `${FORMS[r.g].name}, and that is ${raised(ch)} of 12. ${r.salt} salt, and something on the pier` : `It has gone. ${r.salt} salt, and something on the pier`, 'good'); ui.g.persist(); ui.render(); ui.body.scrollTop = 0; return; }
  if (!home && !out) return; const ids = k === 'tubplain' ? ui.crabFood().map(i => i.id) : [d.id], was = tubDef(t); let ate = 0, grew = false, rank = false; for (const id of ids) { const r = feed(ch, id); if (!r) continue; ate++; grew ||= r.grew; rank ||= r.rank; } if (!ate) return again(ui);
  ui.tubPick = null; ui.tubAt = performance.now() / 1000; sfx('bite'); const now = tubDef(t); if (out) w.mate = null;
  if (grew) { sfx('unique'); ui.tubSaid = null; w.say(stageOf(t) === 2 ? `${now.name} has grown up. It is ${/^(A|The) /.test(now.kind) ? now.kind.replace(/^A/, 'a') : `a ${now.kind.toLowerCase()}`.replace(/^a ([aeiou])/, 'an $1')}` : `It has climbed out of the bucket. It answers to ${now.name}`, 'good'); } else if (rank) { sfx('level'); ui.tubSaid = `${was.name} is bigger than it was this morning.`; } else ui.tubSaid = MUNCH[Math.random() * MUNCH.length | 0];
  w.refresh(); ui.g.persist(); if (grew) { ui.render(); ui.body.scrollTop = 0; } else again(ui);
}
