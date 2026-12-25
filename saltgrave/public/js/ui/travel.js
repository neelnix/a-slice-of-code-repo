// Where to go, act by act. The acts you have finished fold away, so what is next is never a long scroll down.
import { ZONES, ZONE_ORDER, QUESTS } from '../core/data.js';
const NO = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const ACTS = [ZONE_ORDER.slice(1, 7)]; for (let i = 7; i < ZONE_ORDER.length; i += 3) ACTS.push(ZONE_ORDER.slice(i, i + 3));
const done = (ch, id) => { const q = QUESTS.find(q => q.zone === id); return !q || ch.quests.includes(q.id); };
export const actNow = ch => { const i = ACTS.findIndex(a => a.some(id => ch.open.includes(id) && !done(ch, id))); return i < 0 ? Math.max(0, ACTS.findLastIndex(a => ch.open.includes(a[0]))) : i; };
// row draws one place. folds remembers what you opened or shut by hand; busy is any place that has a reason to be seen.
export function travelList(ch, row, folds, busy = []) {
  const seen = id => ch.open.includes(id) || ch.open.includes(ZONE_ORDER[ZONE_ORDER.indexOf(id) - 1]), acts = ACTS.map((a, i) => [i, a.filter(seen)]).filter(([, a]) => a.length);
  if (acts.length < 2) return `<div class="zones">${['quay', ...acts.flatMap(([, a]) => a)].map(row).join('')}</div>`;
  const now = actNow(ch); // the quay has a button of its own when you are away from it
  return `${acts.reverse().map(([i, a]) => { const n = a.filter(id => done(ch, id)).length, all = n === ACTS[i].length, open = folds[i] ?? (i === now || a.some(id => busy.includes(id)));
    return `<details class="act" data-act="${i}"${open ? ' open' : ''}><summary><span class="strip">${a.map(id => `<i class="z-${ZONES[id].set}"></i>`).join('')}</span><b>Act ${NO[i]}</b><small>Level ${ZONES[a[0]].lvl} to ${ZONES[a.at(-1)].top}${all ? '' : `, ${n} of ${ACTS[i].length} done`}</small></summary><div class="zones">${a.map(row).join('')}</div></details>`; }).join('')}`;
}
export const watchFolds = (body, folds) => { for (const d of body.querySelectorAll('.act')) d.addEventListener('toggle', () => { folds[d.dataset.act] = d.open; }); };
