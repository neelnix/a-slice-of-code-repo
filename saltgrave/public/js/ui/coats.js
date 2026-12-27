// The coat rack: whose coat comes along, and whether yours may go out with other people.
import { CLASSES } from '../core/data.js';
import { lookCode } from '../core/items.js';
import { LEVEL, coatDef, coatRow, hangBack, leftToday, take } from '../core/coats.js';
import { dayOf } from '../core/almanac.js';
import { playerLook, sprite } from '../render/sprites.js';
import { sfx } from '../audio.js';
import { coats, hangCoat, readCoats, store } from '../save.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Everything on the rack just now, yours first.
export function onRack(ch, date = dayOf().date) {
  const own = store.chars.filter(c => c.id !== ch.id && c.lvl >= LEVEL).sort((a, b) => b.lvl - a.lvl).map(c => ({ ...coatRow(c, lookCode(c)), by: 'own', id: c.id, gone: !!c.fallen }));
  const lent = coats.rows.filter(r => r.v && r.id !== coats.me).sort((a, b) => b.v.l - a.v.l).slice(0, 40).map(r => ({ ...r.v, by: 'friend', id: r.id })); return { own, lent, left: leftToday(date, ch.lvl) };
}
export const colOf = c => playerLook(...coatDef(c).look).col[0]; // as dyed
const same = (a, b) => !!a && a.by === b.by && a.id === b.id;
export function coatPage(ui) {
  (ui.ch.tips ||= {}).coat = 1; const { ch, w } = ui, home = w.zone.def.town, r = onRack(ch), l = ui.coatList = [...r.own, ...r.lent, r.left], now = ch.mate.now === 'coat' ? ch.coat : null, mine = coats.rows.find(q => q.id === coats.me)?.v;
  const card = c => { const i = l.indexOf(c), on = same(now, c), d = coatDef(c), who = c.by === 'own' ? c.gone ? 'Yours. The sea has the rest.' : 'Yours' : c.by === 'friend' ? 'Lent by a friend' : 'Left behind today'; return `<section class="hand${on ? ' on' : ''}"><canvas class="face" data-coat="${i}" width="150" height="150"></canvas><div><h3>${esc(d.name)} <span>${c.by === 'left' ? '' : `Level ${c.l} `}${esc(d.job)}</span></h3><p>${esc(d.does)}</p><p class="dim">${who}</p><button class="btn${on ? '' : ' main'}" data-do="${on ? 'coatback' : 'coattake'}" data-i="${i}" ${home ? '' : 'disabled'}>${on ? 'Hang it up' : 'Take it along'}</button></div></section>`; };
  return ['The coat rack', `<div class="talk crew"><p>A coat remembers how whoever wore it fought. Take one, and it gets up and comes with you when you go out alone. It waits here when you have friends along.</p>${home ? '' : '<p class="dim">Go to the harbour to change coats.</p>'}
    <h3>Yours</h3>${r.own.length ? `${r.own.map(card).join('')}<p class="dim">Whoever owns the coat learns a little from every trip.</p>` : `<p class="dim">Your other characters hang theirs here from level ${LEVEL}.</p>`}
    ${r.lent.length ? `<h3>Lent by friends</h3>${r.lent.map(card).join('')}` : ''}<h3>Left behind</h3>${card(r.left)}
    <h3>Lend yours</h3><p>${mine ? `The coat of ${esc(mine.n)}, level ${mine.l} ${esc(CLASSES[mine.c].name)}, is on the rack.` : 'Hang up a copy of your coat, and anybody you share this game with can take it out. They see your name, level and clothes.'} You are paid in salt when it helps somebody.</p>${coats.denied ? '<p class="dim">It would not stay on the hook. Try again in a while.</p>' : ''}
    <div class="row"><button class="btn main" data-do="coatlend" ${coats.state === 'on' && ch.lvl >= LEVEL && !ui.coatBusy ? '' : 'disabled'}>${mine ? 'Hang up this one, as it is now' : 'Hang up your coat'}</button>${mine ? `<button class="btn" data-do="coatoff" ${ui.coatBusy ? 'disabled' : ''}>Take it down</button>` : ''}</div>${coats.state === 'off' || coats.state === 'fail' || coats.state === 'old' ? '<p class="dim">Other people\'s coats cannot be reached from here just now.</p>' : ch.lvl < LEVEL ? `<p class="dim">From level ${LEVEL}.</p>` : ''}</div>`];
}
export function afterCoats(ui) {
  for (const cv of ui.body.querySelectorAll('canvas[data-coat]')) { const c = ui.coatList[+cv.dataset.coat], d = c && coatDef(c); if (!d) continue; const s = sprite('coat:' + d.name + c.o + c.k[0], playerLook(...d.look), 0, false, null, 1), x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s.cv, -28, -44, 206, 206 * s.h / s.w); }
  const was = coats.state + JSON.stringify(coats.rows); readCoats().then(() => { if (ui.open === 'coats' && coats.state + JSON.stringify(coats.rows) !== was) again(ui); });
}
const again = ui => { const y = ui.body.scrollTop; ui.render(); ui.body.scrollTop = y; };
/** Put one on that came as a text. Nobody is paid for it, because nobody can be. */
export function wear(ui, c) { const { ch, w } = ui; if (!w.zone.def.town) return false; ui.g.coatHome(); if (!take(ch, { ...c, by: 'left', id: '' })) return false; w.mate = null; w.after(.8, () => w.mate?.bark('hired', true)); sfx('quest'); ui.g.persist(); return true; }
export async function coatDo(ui, k, d) {
  const { ch, w } = ui; if (k === 'coattake' || k === 'coatback') { if (!w.zone.def.town) return; ui.g.coatHome(); if (k === 'coattake') { const c = ui.coatList?.[+d.i]; if (!c || !take(ch, c)) return; w.after(.8, () => w.mate?.bark('hired', true)); sfx('quest'); } else { hangBack(ch); sfx('equip'); } w.mate = null; ui.g.persist(); return again(ui); }
  if (ui.coatBusy) return; ui.coatBusy = true; again(ui); const did = await hangCoat(k === 'coatlend' ? coatRow(ch, lookCode(ch)) : null); ui.coatBusy = false; if (did) { sfx(k === 'coatlend' ? 'quest' : 'equip'); w.say(k === 'coatlend' ? 'Your coat is on the rack' : 'You have your coat back', 'good'); } if (ui.open === 'coats') again(ui);
}
