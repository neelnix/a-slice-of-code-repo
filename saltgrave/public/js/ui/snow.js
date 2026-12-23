// Dressing the salt-man.
import { ARMS, FACES, HELD, NAMES, NOSES, TOPS, heldOn } from '../core/snow.js';
import { manAt } from '../render/snow.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ROWS = [['Face', FACES], ['Nose', NOSES], ['Hat', TOPS], ['Arms', ARMS], ['Name', NAMES]];
export function manPage(ui) {
  const m = ui.w.snow?.s.man; if (!m) return ['A salt-man', '<p class="dim">There is only a heap of salt.</p>']; const h = heldOn(m, ui.w.today?.date);
  return [NAMES[m[7]], `<div class="saltman"><canvas data-man width="440" height="440" role="img" aria-label="${esc(NAMES[m[7]])}, a salt-man"></canvas><div class="rows">${ROWS.map(([n, l], i) => `<div class="pickrow"><span>${n}</span><button class="btn" data-do="snowset" data-i="${i}" data-v="${m[3 + i] - 1}" aria-label="${n}, the one before">&lsaquo;</button><b>${esc(l[m[3 + i]])}</b><button class="btn" data-do="snowset" data-i="${i}" data-v="${m[3 + i] + 1}" aria-label="${n}, the next one">&rsaquo;</button></div>`).join('')}</div></div><p class="dim">${h ? `Today they have ${esc(HELD[h])}. Nobody saw where from.` : ''} Friends see them too. They stay until Lantern Week is over.</p><div class="row"><button class="btn main" data-do="close">Very good</button><button class="btn" data-do="snowdown">${ui.sure === 'snow' ? 'Yes, knock it down' : 'Knock it down and start again'}</button></div>`];
}
export function drawMan(root, ui) { const cv = root.querySelector('[data-man]'), m = ui.w.snow?.s.man; if (!cv || !m) return; const c = cv.getContext('2d'); c.clearRect(0, 0, 440, 440); c.save(); c.translate(220, 385); c.scale(4.1, 4.1); manAt(c, 0, 0, m, heldOn(m, ui.w.today?.date)); c.restore(); }
export function snowDo(ui, k, d) { const s = ui.w.snow; if (!s) return; if (k === 'snowset') { s.dress(+d.i, +d.v); ui.sure = null; ui.g.persist(); const y = ui.body.scrollTop; ui.render(); ui.body.scrollTop = y; return; } if (k === 'snowdown') { if (ui.sure !== 'snow') { ui.sure = 'snow'; return ui.render(); } ui.sure = null; s.knockDown(); ui.close(); } }
