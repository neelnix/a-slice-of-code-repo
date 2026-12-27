// The small card after a boss: who did how much of it, and one line each. It goes by itself, or at a tap.
import { SHOW } from '../core/whodid.js'; let gone = 0;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const whoHtml = (rows, me) => rows.map(r => `<div class="${r.id === me ? 'you' : ''}"><b>${esc(r.name)}</b><em>${r.pct}%</em><i><u style="width:${r.pct}%"></u></i><small>${esc(r.say)}</small></div>`).join('');
/** Not until the name of the boss has gone from the screen. */
export const whoDid = (rows, me) => { clearTimeout(gone); gone = setTimeout(put, 2500, rows, me); };
function put(rows, me) { const el = document.getElementById('whodid'); el.innerHTML = whoHtml(rows, me); el.hidden = false; const off = () => { el.hidden = true; clearTimeout(gone); }; el.onclick = off; clearTimeout(gone); gone = setTimeout(off, SHOW * 1000); }
