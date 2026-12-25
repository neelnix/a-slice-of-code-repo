// The world on paper. Tap a place to read about it, and again on the button to go.
import { MONSTERS, QUESTS, ZONES, ZONE_ORDER } from '../core/data.js';
import { WIDE, actOf, chartOf, spotOf } from '../render/chart.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const worldOpen = ch => ch.open.length > 2;
const questOf = id => QUESTS.find(q => q.zone === id), done = (ch, id) => { const q = questOf(id); return !!q && ch.quests.includes(q.id); };
const nextUp = ch => ZONE_ORDER.find(id => ch.open.includes(id) && questOf(id) && !done(ch, id));
let kept = null; const paper = ch => { const key = ch.open.length + '.' + ch.quests.length; if (kept?.key !== key) kept = { key, ...chartOf(ch.open, id => done(ch, id)) }; return kept; };
export function worldPage(ui) {
  const { ch, w } = ui, P = paper(ch), here = ZONES[w.zone.id] ? w.zone.id : null, next = nextUp(ch), town = w.zone.def.town, peers = [...w.peers.values()], at = id => { const [x, y] = spotOf(id); return `left:${(x / WIDE * 100).toFixed(2)}%;top:${(y / P.H * 100).toFixed(2)}%`; };
  const sel = P.shown.includes(ui.placeSel) ? ui.placeSel : ui.placeSel = town && next ? next : here && P.shown.includes(here) ? here : next || 'quay', z = ZONES[sel], boss = MONSTERS[z.boss], who = peers.filter(p => p.zone === sel), met = done(ch, sel), stormy = ch.sky?.b?.includes(z.boss);
  const spots = P.shown.map(id => { const f = peers.filter(p => p.zone === id); return `<button class="placeat${id === sel ? ' on' : ''}${id === next ? ' next' : ''}" style="${at(id)}" data-do="place" data-z="${id}" aria-pressed="${id === sel}" aria-label="${esc(ZONES[id].name)}${id === here ? ', you are here' : ''}${id === next ? ', go here next' : ''}">${id === here ? '<i class="pin me">You</i>' : ''}${f.slice(0, 3).map((p, k) => `<i class="pin" style="margin-left:${(k + (id === here ? 1 : 0)) * 26}px">${esc([...p.name][0] || '?')}</i>`).join('')}${ch.map === id ? '<i class="cross">X</i>' : ''}</button>`; }).join('');
  const line = sel === 'quay' ? 'Home. Everybody is here.' : `Act ${actOf(sel) + 1}. Level ${z.lvl} to ${z.top}.`, state = sel === 'quay' ? '' : met ? `${esc(boss.name)} is beaten${stormy ? ', in a storm too' : ''}.` : ch.open.includes(sel) ? `${esc(boss.name)} is waiting.` : '';
  const go = sel === here ? '<p class="dim">You are here.</p>' : sel === 'quay' ? '<button class="btn main" data-do="recall">Go home</button>' : town ? `<button class="btn main" data-do="go" data-z="${sel}">Go there</button>` : '<p class="dim">You travel from Lantern Quay.</p>';
  return `<div class="worldmap"><div class="worldpaper">${P.svg}${spots}</div></div><section class="placecard"><div><h3>${esc(z.name)}</h3><p><em>${esc(z.blurb || '')}</em></p><p class="dim">${line} ${state}${who.length ? ` ${esc(who.map(p => p.name).join(', '))} ${who.length > 1 ? 'are' : 'is'} there.` : ''}${ch.map === sel ? ' The cross on your torn map is here.' : ''}</p></div>${go}</section>`;
}
// Opened fresh, it unrolls to wherever you are going next.
export function afterWorld(ui) { const el = ui.body.querySelector('.worldmap'); if (!el || ui.unrolled) return; ui.unrolled = true; const [, y] = spotOf(ui.placeSel), box = el.firstElementChild, H = box.clientHeight; ui.body.scrollTop = Math.max(0, box.offsetTop + y / kept.H * H - ui.body.clientHeight * .42); }
export function placeDo(ui, d) { const y = ui.body.scrollTop; ui.placeSel = d.z; ui.render(); ui.body.scrollTop = y; }
