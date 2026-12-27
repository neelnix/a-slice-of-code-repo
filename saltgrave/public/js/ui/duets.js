// Two great skills at once, as it reads: the line over the gold button while there is time, and the list of what yours makes with whose.
import { DUET_KEYS, mine } from '../core/duet.js'; import { CLASSES } from '../core/data.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const either = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} or ${l.at(-1)}`, a = n => `${/^[AEIOU]/.test(n) ? 'an' : 'a'} ${n}`;
export const duetHint = d => `<b>${esc(d.name)}</b><span>with ${esc(d.who)}, if you use yours now</span><i style="transform:scaleX(${Math.max(0, d.left).toFixed(2)})"></i>`;
export function duetList(ui) {
  const { ch } = ui, got = ch.duets?.k || [], l = mine(ch.cls), n = l.filter(q => got.includes(q.key)).length;
  return ui.fold('duets', `what it makes with a friend's, ${n} of 5 done`, `<p class="dim">Use yours within three seconds of a friend using theirs, close by, and the two become one. Yours is lit while there is time. The scratch crew know how as well.</p><ul class="reacts duets">${l.map(q => `<li class="el-${q.el}${got.includes(q.key) ? ' got' : ''}"><b>${q.name}</b> ${q.text}. <small>With ${either(q.with.map(c => a(CLASSES[c].name)))}.</small></li>`).join('')}</ul><p class="dim">${got.length} of ${DUET_KEYS.length} found in all. The first time for each, there is something in it for you both.</p>`);
}
