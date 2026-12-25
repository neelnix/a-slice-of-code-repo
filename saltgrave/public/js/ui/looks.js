// The wardrobe page: colours for the coat, and the look of anything unique you have found.
import { DYES, open as dyeOpen, dye } from '../core/dyes.js';
import { BARE, LOOK_SLOTS, bareable, lookOf, looksFor, setLook } from '../core/looks.js';
import { UNIQUES } from '../core/data.js';
import { baseOf } from '../core/items.js';
import { itemIcon } from './icons.js';
import { mirrorDo, mirrorRows } from './mirror.js';
const NAMES = { weapon: 'Weapon', helm: 'Head', body: 'Coat', gloves: 'Hands', boots: 'Feet', belt: 'Waist', amulet: 'Neck' };
const colours = ch => { const row = (part, title) => `<h3>${title}</h3><div class="dyes"><button data-do="dye" data-p="${part}" data-i="" class="own${ch.dye?.[part] == null ? ' on' : ''}" aria-pressed="${ch.dye?.[part] == null}">As worn</button>${DYES.map(([name, col, how], i) => { const ok = dyeOpen(ch, i); return `<button data-do="dye" data-p="${part}" data-i="${i}" style="--c:${col}" class="${ch.dye?.[part] === i ? 'on' : ''}" ${ok ? '' : 'disabled'} aria-pressed="${ch.dye?.[part] === i}" aria-label="${name}${ok ? '' : `, locked: ${how}`}" title="${name}${ok ? '' : `: ${how}`}"></button>`; }).join('')}</div>`; return row(0, 'Coat') + row(1, 'Trimming'); };
const wear = (ch, at) => {
  const now = lookOf(ch, at), list = looksFor(ch, at), b = (v, name, pic, sub) => `<button data-do="wdput" data-k="${v}" class="${now === v ? 'on' : ''}" aria-pressed="${now === v}">${pic}<span>${name}${sub ? `<small>${sub}</small>` : ''}</span></button>`;
  return `<div class="wdslots">${LOOK_SLOTS.map(s => `<button class="tab${s === at ? ' on' : ''}" data-do="wdslot" data-k="${s}" aria-pressed="${s === at}">${NAMES[s]}${lookOf(ch, s) ? '<i></i>' : ''}</button>`).join('')}</div>
    <div class="wdlist">${b('', 'As worn', '', 'Whatever you have on')}${bareable(at) ? b(BARE, 'Nothing', '', 'Leave it undrawn') : ''}${list.map(u => b(u.id, u.name, itemIcon(baseOf(u)))).join('')}</div>${list.length ? '' : `<p class="dim">Every unique you find leaves its look here, even after you sell it.</p>`}`;
};
export function looksPage(ui) {
  const ch = ui.ch, tab = ui.wdTab || 'face', at = ui.wdSlot || 'weapon', shut = DYES.map((d, i) => [d, i]).filter(([, i]) => !dyeOpen(ch, i));
  return ['How you look', `<div class="tabs"><button class="tab${tab === 'face' ? ' on' : ''}" data-do="wdtab" data-k="face">Face</button><button class="tab${tab === 'wear' ? ' on' : ''}" data-do="wdtab" data-k="wear">Looks</button><button class="tab${tab === 'dye' ? ' on' : ''}" data-do="wdtab" data-k="dye">Colours</button></div>
    <div class="dyewrap"><canvas class="s-me" width="128" height="268" role="img" aria-label="How you look"></canvas><div>${tab === 'face' ? mirrorRows(ch.face, ch.cls) : tab === 'dye' ? colours(ch) : wear(ch, at)}</div></div>${tab === 'face' ? '<p class="dim">Change it as often as you like. Friends see it too. Some helmets cover all of it.</p>' : tab === 'dye' ? shut.length ? `<h3>Still to find</h3><ul class="dyelist">${shut.map(([d]) => `<li><i style="--c:${d[1]}"></i><b>${d[0]}</b> ${d[2]}</li>`).join('')}</ul>` : '<p class="dim">You have every colour there is.</p>' : `<p class="dim">Only the picture changes: what you wear still does what it does. Friends see it too.${ch.looks ? '' : ` You have found ${ch.found.length} of ${UNIQUES.length}.`}</p>${ch.looks ? '<button class="btn" data-do="wdclear">Everything as worn</button>' : ''}`}`];
}
export function looksDo(ui, k, d) {
  const ch = ui.ch; if (k.startsWith('fc')) { const f = mirrorDo(ch.face, ch.cls, k, d); if (f) ch.face = f; else delete ch.face; ui.g.world.fx.push({ t: 'save' }); const at = `[data-do="${k}"]${d.p ? `[data-p="${d.p}"][data-k="${d.k}"]` : ''}`, y = ui.body.scrollTop; ui.render(); ui.body.scrollTop = y; ui.body.querySelector(at)?.focus(); return; } if (k === 'wdtab') ui.wdTab = d.k; else if (k === 'wdslot') ui.wdSlot = d.k; else if (k === 'wdput') { if (!setLook(ch, ui.wdSlot || 'weapon', d.k)) return; ui.g.world.fx.push({ t: 'save' }, { t: 'sfx', k: 'equip' }); } else if (k === 'wdclear') { delete ch.looks; ui.g.world.fx.push({ t: 'save' }); } else if (k === 'dye') { dye(ch, +d.p, d.i === '' ? null : +d.i); ui.g.world.fx.push({ t: 'save' }); }
  return ui.render();
}
