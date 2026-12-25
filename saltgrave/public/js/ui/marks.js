// The doorframe: pencil lines up one side of it, and what each of them has been worth.
import { sfx } from '../audio.js';
import { statText } from '../core/items.js';
import { MOST, ROW, ROWS, marksOf, need, partWay, put, spent, spread, toPut, wipe } from '../core/marks.js';
const COL = ['#c8483a', '#3f6fa8', '#4f8a5a', '#b0762a'], say = v => Math.round(v).toLocaleString('en');
// The frame shows the last thirty or so, as if you were standing in front of it. The one being worked on is dashed.
function door(ch) {
  const n = marksOf(ch), from = Math.max(0, n - 26), l = []; for (let i = from; i < n; i++) { const y = 268 - (i - from) * 8.6, big = (i + 1) % 5 === 0, tilt = (i * 37 % 5 - 2) * .5; l.push(`<path d="M22 ${y}q${big ? 16 : 10} ${tilt} ${big ? 30 : 19} ${tilt * .6}" stroke="${COL[(i / 5 | 0) % 4]}" stroke-width="2.2"/>${big ? `<text x="57" y="${y + 4}">${i + 1}</text>` : ''}`); }
  const y = 268 - (n - from) * 8.6; return `<svg class="door" viewBox="0 0 110 290" role="img" aria-label="${n} marks on the doorframe"><path d="M0 0H110V290H0Z" fill="#dccfae"/><path d="M0 0H14V290H0Z" fill="#8f7a52"/><path d="M14 0H90V290H14Z" fill="#f4ecd6"/><path d="M90 0H96V290H90Z" fill="#c9b88f"/><path d="M96 0H110V290H96Z" fill="#7f93a0"/><g fill="none" stroke="#e2d6b6" stroke-width="1.4"><path d="M34 0q5 90-2 290M70 0q-6 130 3 290"/></g><g fill="none" stroke-linecap="round">${l.join('')}${n < MOST ? `<path d="M22 ${y}h${8 + partWay(ch) * 24}" stroke="#6a5a36" stroke-width="2" stroke-dasharray="3 4"/>` : ''}</g></svg>`;
}
export function marksPage(ui) {
  const ch = ui.ch, n = marksOf(ch), left = toPut(ch), on = ch.marks?.on || ROWS.map(() => 0), full = on.every(v => v >= ROW);
  return ['The doorframe', `<div class="marks">${door(ch)}<div><p>You are as tall as you are going to get. What you learn now goes on the doorframe instead, a pencil line at a time.</p>
    <p class="dim">${n >= MOST ? 'All two hundred. There is no more frame.' : `${n ? `${n} line${n === 1 ? '' : 's'} so far. ` : ''}${say(need(n) * (1 - partWay(ch)))} experience to the next.`}</p>
    <div class="pay"><button class="btn${left ? ' main' : ''}" data-do="markall" ${left && !full ? '' : 'disabled'}>${left ? `Share out ${left}` : 'Nothing to share out'}</button><button class="btn" data-do="markwipe" ${spent(ch) ? '' : 'disabled'}>Rub them all out</button></div></div></div>
    <div class="markrows">${ROWS.map(([, name, k, v], i) => `<div class="markrow"><span><b>${name}</b><small>${statText(k, on[i] ? on[i] * v : v)}${on[i] ? '' : ' for each'}</small></span><i class="tally"><i style="width:${on[i] / ROW * 100}%"></i><u>${on[i]} of ${ROW}</u></i><button class="btn" data-do="markput" data-i="${i}" ${left && on[i] < ROW ? '' : 'disabled'} aria-label="Put one in ${name}">+1</button></div>`).join('')}</div>
    <p class="dim">Rubbing out is free, and you can put them back differently.</p><button class="btn" data-do="totree">Back to the tree</button>`];
}
export function marksDo(ui, k, d) {
  const w = ui.w, ch = ui.ch, ok = k === 'markall' ? spread(ch) : k === 'markwipe' ? wipe(ch) : put(ch, +d.i); if (!ok) return; w.refresh(); w.me.life = Math.min(w.me.life, w.st.maxLife); sfx(k === 'markput' ? 'click' : 'quest'); w.fx.push({ t: 'save' }); const y = ui.body.scrollTop; ui.render(); ui.body.scrollTop = y;
}
