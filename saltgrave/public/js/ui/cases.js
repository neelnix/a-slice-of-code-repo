// The case book: what was done, what has turned up, and who is on the bench. Cross people off, and say who it was when you know.
import { sfx } from '../audio.js';
import { CURRENCY, RUNES, ZONES } from '../core/data.js';
import { makeItem } from '../core/items.js';
import { CRIMES, NEED, PEOPLE, TRAITS, accuse, caseOf, caseOpen, cluesOf, lawOf, mark, nextCase, reason, words } from '../core/cases.js';
import { portrait } from '../render/folk.js'; import { npcLook, sprite } from '../render/sprites.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), again = ui => { const y = ui.body.scrollTop; ui.render(); ui.body.scrollTop = y; };
export function casePage(ui) {
  const { ch, w } = ui; if (!caseOpen(ch)) return ['The case book', '<div class="talk"><p>"Nothing to see here," says the constable. He looks as if he would like there to be.</p></div>'];
  const l = lawOf(ch), c = caseOf(l.n), [title, text, why] = CRIMES[c.crime], town = w.zone.def.town, found = cluesOf(l), said = ui.caseSaid?.n === l.n ? ui.caseSaid : null, face = (i, z = 104) => `<canvas data-who="${esc(c.who[i])}" width="${z}" height="${z}" aria-hidden="true"></canvas>`;
  const clue = (q, i) => { const got = found.includes(q), T = TRAITS[q.t][q.x], z = l.z[i - 1]; return got ? `<li><b>${esc(T[3])}</b><span>${esc(T[4])}</span></li>` : `<li class="no"><b>Something else</b><span>Whoever has it is in ${esc(ZONES[z].name)}. Beat ${NEED - l.k[i - 1]} more there and it will turn up.</span>${town ? `<button class="btn" data-do="go" data-z="${z}">Go there</button>` : ''}</li>`; };
  const over = l.end ? `<section class="lawend"><div>${face(c.g, 160)}</div><div><h3>${l.end === 1 ? 'It was' : 'It turned out to be'} ${esc(c.who[c.g])}</h3><p>"${esc(why)}"</p>${said?.won ? `<p class="lit">${esc(said.won)}</p>` : l.end === 2 ? '<p class="dim">"I got there in the end," says the constable. He is being nice about it.</p>' : ''}<button class="btn main" data-do="casenext">The next one</button></div></section>` : '';
  const no = said?.why && !l.end ? `<div class="lawno" role="status"><b>It was not ${esc(said.who)}.</b><p>${esc(said.why)}</p><p class="dim">One more wrong name and he works it out himself.</p></div>` : '';
  const row = i => { const off = l.x >> i & 1, sure = ui.casePick === i; return `<li class="${off && !(l.end && i === c.g) ? 'off' : ''}${l.end && i === c.g ? ' it' : ''}">${face(i)}<div><b>${esc(c.who[i])}</b>${c.says.filter(s => s.a === i).map(s => `<p>${esc(words(c, s))}</p>`).join('')}${l.end ? i === c.g ? '' : `<p class="how">${esc(reason(c, i) || '')}</p>` : sure ? `<div class="row"><button class="btn main" data-do="caseyes" data-i="${i}">Yes, it was ${esc(c.who[i])}</button><button class="btn" data-do="caseno">Not yet</button></div>` : `<div class="row"><button class="btn" data-do="casemark" data-i="${i}" aria-pressed="${!!off}">${off ? 'Back on the bench' : 'Not them'}</button><button class="btn" data-do="casepick" data-i="${i}">It was them</button></div>`}</div></li>`; };
  return [`Case ${l.n}`, `<div class="talk law"><h3>${esc(title)}</h3><p>"${esc(text)}"</p>${over}${no}
    <p class="lawrule"><b>Whoever did it lies every time.</b> Everybody else tells the truth, every time.</p>
    <h3>What has turned up <span>${found.length}/3</span></h3><ul class="lawclues">${c.clues.map(clue).join('')}</ul>
    <h3>${l.end ? 'How it could be known' : 'On the bench'}</h3><ul class="lawbench">${c.who.map((_, i) => row(i)).join('')}</ul>
    <p class="dim">${l.ok} case${l.ok === 1 ? '' : 's'} closed${l.run > 1 ? `, the last ${l.run} without a wrong name` : ''}. Case ${l.n} is the same for everybody, so you can argue about it with a friend. Every fifth one closed pays with something that has a name.</p></div>`];
}
export function afterCase(ui) { for (const cv of ui.body.querySelectorAll('canvas[data-who]')) { const name = cv.dataset.who; portrait(cv, sprite('npcface' + name, npcLook({ name, look: PEOPLE[name] }), 0, false, null, 1.6), 1.6); } }
function pay(w, r) {
  const ch = w.ch, k = Object.keys(CURRENCY), out = [], got = []; ch.salt += r.salt; for (let i = 0; i < r.cur; i++) { const c = k[Math.random() * k.length | 0]; ch.cur[c] = (ch.cur[c] || 0) + 1; got.push(CURRENCY[c].name.toLowerCase()); }
  if (r.big) { out.push({ k: 'item', item: makeItem({ lvl: Math.max(8, ch.lvl), rar: 3 }) }); const left = Object.keys(RUNES).filter(q => !ch.runes[q]); if (left.length) out.push({ k: 'rune', id: left[Math.random() * left.length | 0] }); } if (out.length) w.drop(out, w.me.x + .8, w.me.y + .4);
  return `${r.salt} salt, ${got.join(', ')}${out.length ? `, and ${out.length > 1 ? 'two things' : 'something'} on the ground beside you` : ''}.${r.clean ? '' : ' Half, for the wrong name.'}`;
}
export function caseDo(ui, k, d) {
  const { ch, w } = ui, l = lawOf(ch), i = +d.i; if (k === 'casemark') { mark(ch, i); sfx('equip'); ui.casePick = null; ui.g.persist(); return again(ui); } if (k === 'casepick') { ui.casePick = i; return again(ui); } if (k === 'caseno') { ui.casePick = null; return again(ui); }
  if (k === 'caseyes') { const who = caseOf(l.n).who[i], r = accuse(ch, i); ui.casePick = null; if (!r) return again(ui); ui.caseSaid = { n: l.n, who, why: r.why, won: r.ok ? pay(w, r) : '' }; sfx(r.ok ? r.big ? 'unique' : 'quest' : 'splat'); w.refresh(); ui.g.persist(); ui.render(); ui.body.scrollTop = 0; return; }
  if (k === 'casenext') { ui.caseSaid = null; if (nextCase(ch)) { sfx('equip'); ui.g.persist(); } ui.render(); ui.body.scrollTop = 0; }
}
