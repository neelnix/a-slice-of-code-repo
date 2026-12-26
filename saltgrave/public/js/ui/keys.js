// The page where you choose your own keys. core/keys.js does the swapping.
import { GROUPS, JOBS, keyName, keyOf, map, mayUse, nameOf, rebind, setPrint, useMap } from '../core/keys.js'; import { saveSettings, store } from '../save.js'; import { sfx } from '../audio.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), title = k => JOBS.find(j => j[0] === k)?.[1] || ''; let waiting = '', said = '';
/** Ask the browser what is printed on this keyboard. Not all of them will say. */
export function readPrint() { try { navigator.keyboard?.getLayoutMap?.().then(setPrint, () => {}); } catch { /* not in here */ } }
export function keysPage() {
  return ['Keys', `<div class="keyset"><p>Pick a line, then press the key you want for it. If that key is busy, the two trade places.</p><p id="keysaid" class="dim" role="status">${esc(said)}</p>
    ${GROUPS.map(([h, l]) => `<h3>${h}</h3><ul>${l.map(([k, t]) => `<li><button data-do="keypick" data-k="${k}"${waiting === k ? ' class="on"' : ''}><span>${t}</span><b>${waiting === k ? 'Press a key' : esc(nameOf(k))}</b></button></li>`).join('')}</ul>`).join('')}
    <p class="dim">The mouse stays as it is: left for skill 1, right for skill 2. The arrow keys walk too, unless you give them another job. Esc closes a page or opens the menu.</p>${Object.keys(map).length ? '<button class="btn" data-do="keyreset">Put them all back</button>' : ''}</div>`];
}
const keep = ui => { store.set.keymap = { ...map }; saveSettings(); ui.g.buildBar?.(); };
export function keysDo(ui, k, d) {
  if (k === 'keyset') { waiting = said = ''; return ui.show('keys'); } if (k === 'keyreset') { useMap({}); waiting = ''; said = 'All back as they were.'; keep(ui); sfx('click'); return ui.render(); }
  if (k === 'keypick') { waiting = waiting === d.k ? '' : d.k; said = ''; sfx('click'); ui.render(); document.querySelector(`[data-do=keypick][data-k="${d.k}"]`)?.focus({ preventScroll: true }); }
}
/** Before anything else hears it: is this the key somebody is choosing? */
export function keysHear(ui, e) {
  if (!waiting) return false; if (ui.open !== 'keys') { waiting = ''; return false; } if (e.repeat) return true; const k = waiting, c = e.code; e.preventDefault(); e.stopImmediatePropagation(); if (c === 'Escape') { waiting = ''; said = 'Left as it was.'; ui.render(); return true; }
  if (!mayUse(c)) { said = 'That one is taken by your browser or your computer. Try another.'; ui.render(); return true; } const was = keyOf(k), { had } = rebind(k, c); waiting = ''; said = `${title(k)} is on ${keyName(c)} now.${had ? ` ${title(had)} went to ${keyName(was)}.` : ''}`; keep(ui); sfx('equip'); ui.render(); document.querySelector(`[data-do=keypick][data-k="${k}"]`)?.focus({ preventScroll: true }); return true;
}
