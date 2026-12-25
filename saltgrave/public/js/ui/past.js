// Talking to whoever knew you before.
import { PASTS } from '../core/pasts.js';
import { TALK, ended, sitters, talks } from '../core/bench.js';
import { NOTE, choose, pastGoal, pastOf, pastWaits, takeUp, tell } from '../core/past.js';
import { ZONES } from '../core/data.js';
import { statText, itemName } from '../core/items.js';
import { npcLook, playerLook, sprite } from '../render/sprites.js';
import { sfx } from '../audio.js';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const perk = e => Object.entries(e.stats).map(([k, v]) => NOTE[k] ? NOTE[k].replace('#', v) : statText(k, v)).join('. ');
const ps = l => l.map(t => `<p>${t}</p>`).join('');
// Everything they have said to each other on the bench while you were near.
function overheard(ch) { const all = talks(ended(ch)), l = all.filter(k => ch.heard?.includes(k)); return `<h3>The long bench <span>${l.length} of ${all.length} overheard</span></h3><p class="dim">${all.length > 1 ? 'Two of them sit there every day, and never the same two running.' : `${PASTS[ch.cls].foe.name} sits there now.`} ${all.length < 36 ? 'Finish the story of another class, with any of your characters, and there will be somebody new to talk to.' : ''}</p>${l.map(k => { const s = sitters(k); return `<section class="heard">${TALK[k].map(t => `<p><b>${s[t[0] === 'a' ? 0 : 1].name}</b> ${t.slice(3)}</p>`).join('')}</section>`; }).join('')}`; }
export function pastPage(ui) {
  const ch = ui.ch, P = PASTS[ch.cls], p = pastOf(ch), w = pastWaits(ch), who = P.who, parts = [P.deed, P.ghost, P.foe], face = foe => `<section class="hand"><canvas class="face" data-past="${foe ? 1 : 0}" width="150" height="150"></canvas><div>`, end = '</div></section>', names = [P.deed.title, P.ghost.title, P.foe.name];
  const steps = `<ol class="pasts">${names.map((n, i) => `<li class="${p.n > i ? 'did' : p.n === i ? 'now' : ''}"><b>${p.n >= i ? n : 'Not yet'}</b></li>`).join('')}</ol>`;
  if (ui.endPick || p.n === 2 && p.on === 2) return [P.foe.name, `<div class="talk past">${face(true)}<p>${P.foe.lose}</p><p class="dim">There is one thing you have to say, and you get to choose what.</p>${end}<div class="ends2">${P.ends.map((e, i) => `<button class="glass great" data-do="pastend" data-k="${i}" ${p.pick === i ? 'aria-pressed="true"' : ''}><span><b>"${e.do}"</b><small>${e.perk}: ${perk(e)}</small></span></button>`).join('')}</div><p class="dim">Yours for good. ${who.name} will let you think again.</p></div>`];
  if (p.n > 2) { const e = P.ends[p.pick]; return [who.name, `<div class="talk past">${steps}${face(true)}<p class="found">"${e.do}"</p><p>${e.ends}</p>${end}<p><b>${e.perk}.</b> ${perk(e)}</p><button class="btn" data-do="pastagain">Think again</button>${overheard(ch)}</div>`]; }
  const d = parts[p.n], g = pastGoal(ch);
  if (p.on === 2) return [who.name, `<div class="talk past">${steps}${face()}${ps(d.done)}${end}<button class="btn main" data-do="pasttell">Go on</button></div>`];
  if (p.on) return [who.name, `<div class="talk past">${steps}${face()}${ps(d.ask.slice(-1))}${end}<p class="found">${g.text}</p>${d.how ? `<p class="dim">${d.how}.</p><div class="meter lamp"><i style="transform:scaleX(${Math.min(1, p.c / d.n).toFixed(3)})"></i></div>` : ui.w.zone.def.town ? `<button class="btn main" data-do="go" data-z="${d.zone}">Go to ${ZONES[d.zone].name}</button>` : ''}</div>`];
  return [who.name, `<div class="talk past">${steps}${face()}${w ? `<p>"${p.n ? 'There is more. I would rather you were ready for it.' : 'I am sure I know you.'}"</p><p class="dim">${w.lvl ? `Come back at level ${w.lvl}.` : `Come back once you have been to ${ZONES[w.z].name}.`}</p>` : ps(d.ask)}${end}${w ? '' : `<button class="btn main" data-do="pasttake">${['Show them', 'Go and look', 'Go and see them'][p.n]}</button>`}</div>`];
}
// What a friend said at the end of theirs, with you standing there.
export function pastHeard(ui) { const h = ui.heardEnd, P = h && PASTS[h.cls], e = P?.ends[h.i]; if (!e) return ['Nobody', '<p class="dim">They have gone.</p>']; return [P.foe.name, `<div class="talk past"><section class="hand"><canvas class="face" data-past="1" width="150" height="150"></canvas><div><p class="dim">${esc(h.name)} says:</p><p class="found">"${e.do}"</p><p>${e.ends}</p></div></section></div>`]; }
export function pastFace(ui, cls = ui.ch.cls) { const cv = ui.body.querySelector('[data-past]'); if (!cv || !PASTS[cls]) return; const P = PASTS[cls], f = +cv.dataset.past, s = f ? sprite('npcpastfoepf' + cls, playerLook(cls, P.foe.look, P.foe.code), 0, false, null, 1) : sprite('npcpastpast' + ui.ch.cls, npcLook({ k: 'past', name: P.who.name, look: P.who.look }), 0, false, null, 1), x = cv.getContext('2d'), k = 3.4; x.imageSmoothingQuality = 'high'; x.drawImage(s.cv, 75 - s.ox * k, 232 - s.oy * k, s.w * k, s.h * k); }
export function pastDo(ui, k, d) {
  const ch = ui.ch, P = PASTS[ch.cls]; if (k === 'pasttake') { if (takeUp(ch)) { sfx('quest'); ui.g.toast(P[['deed', 'ghost', 'foe'][ch.past.n]].how ? `${pastGoal(ch).text}. ${P.deed.how}` : pastGoal(ch).text, 'good'); ui.changed(); } return ui.render(); }
  if (k === 'pasttell') { const r = tell(ch); if (r) { if (r.item) ui.w.drop([{ k: 'item', item: r.item }], ui.w.me.x, ui.w.me.y); sfx('level'); ui.g.toast(`${r.salt} salt${r.cur ? ' and 3 white pearls' : ''}${r.item ? ` and ${itemName(r.item)}` : ''}`, 'good'); ui.changed(); } return ui.render(); }
  if (k === 'pastagain') { ui.endPick = true; return ui.render(); }
  if (k === 'pastend') { const first = ch.past?.n !== 3; ui.endPick = false; if (choose(ch, +d.k)) { sfx(first ? 'unique' : 'quest'); if (first) ui.w.past?.aloud(+d.k); ui.w.refresh(); ui.changed(); } return ui.render(); }
}
