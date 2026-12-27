// The cloth on the ground after a wake: what is on it, what it costs in regards, and keeping one thing back for next time.
import { AGAIN, LAYS } from '../core/wake.js'; import { sfx } from '../audio.js'; import { BAG } from '../core/character.js';
const on = ui => ui.mode === 'wake' && ui.w.wake;
export const wakeGoods = ui => on(ui) ? ui.w.wake.cloth().map(g => g.it) : [];
export function wakeTop(ui) {
  const q = on(ui); if (!q) return '<section class="shop"><p>The cloth has been taken up.</p></section>';
  return `<section class="shop wkcloth"><p class="flav">Nobody is minding it. Take what you like, if they think well enough of you.</p><h3>You have ${q.mine} regards</h3><div class="grid">${q.cloth().map(g => ui.cell(g.it, 'shop', 0, `<b class="wkp${g.p > q.mine ? ' dear' : ''}">${g.p}</b>${g.kept ? '<i class="wkk">Kept</i>' : ''}`)).join('')}</div><div class="row"><button class="btn" data-do="wakeagain" ${q.mine < AGAIN || q.laid >= LAYS ? 'disabled' : ''}>${q.laid >= LAYS ? 'That is all there is' : `Lay it again, ${AGAIN} regards`}</button></div><p class="dim">Keep one thing back and it is there at your next wake, for less. What you do not spend turns to salt when you go.</p></section>`;
}
export const wakeActs = (ui, it, B) => { const q = on(ui), g = q?.cloth().find(o => o.it.id === it.id); if (!g) return []; return [B('wakebuy', ui.ch.bag.length >= BAG ? 'Your bag is full' : `Take it for ${g.p} regards`, g.p > q.mine || ui.ch.bag.length >= BAG, 'main'), B('wakehold', g.held ? 'Kept for next time' : `Keep it back, ${q.holdCost(it)} regards`, g.held || q.holdCost(it) > q.mine)]; };
export function wakeDo(ui, k) {
  const q = on(ui), it = ui.find(), { w, ch } = ui; if (!q) return ui.render();
  if (k === 'wakeagain') { if (q.again()) { ui.pick = null; sfx('drag'); } } else if (!it) return ui.render(); else if (k === 'wakebuy') { if (ch.bag.length >= BAG) return; const got = q.buy(it); if (got) { ch.bag.push(got); ui.pick = null; w.fx.push({ t: 'sfx', k: got.rar === 3 ? 'unique' : 'pick' }); } } else if (k === 'wakehold' && q.hold(it)) { sfx('pin'); w.say('It will be there next time, for a little less', 'good'); } ui.changed();
}
