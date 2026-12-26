// Telling it: six cards where the skills were, ink where the mana was, and words along the top.
import { SLOTS, nameOf } from '../core/keys.js'; import { CARDS, INK, markOf } from '../core/teller.js'; import { hail } from '../core/shipmates.js'; import { yarnId, yarnKey } from '../core/yarn.js'; import { drawQuill } from '../render/teller.js'; import { skillIcon } from './icons.js'; import { sfx } from '../audio.js'; import { say, voiceOf } from '../voice.js'; import { store } from '../save.js'; import { pals } from './evening.js';
const $ = s => document.querySelector(s), STRANGERS = ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter', 'rigger', 'kiter'];
export function tellBar(g) {
  const el = $('#bar'), keys = SLOTS.map(k => nameOf(k, true)), pad = ['RT', 'RB', 'X', 'Y', 'B', 'L3'];
  el.innerHTML = CARDS.map((q, i) => `<button class="skill tellcard k${i}" data-i="${i}" aria-label="${q.n}, ${q.ink} ink. ${q.t}">${skillIcon('tell_' + q.k)}<i class="cd"></i><em>${q.s} ${q.ink}</em><u data-p="${pad[i]}">${keys[i]}</u></button>`).join(''); g.barEls = [...el.children]; g.barEls.forEach((b, i) => g.input.bindSkill(b, i));
}
export function tellCools(g, T) {
  g.barEls.forEach((e, i) => { const q = CARDS[i], out = q.k === 'shine' && T.shines >= 3 || q.k === 'dark' && T.dark > 0; e.querySelector('.cd').style.transform = `scaleY(${out ? 1 : Math.max(0, Math.min(1, 1 - T.ink / q.ink))})`; e.classList.toggle('nomana', out || T.ink < q.ink); });
  $('#v-mana').style.transform = `scaleX(${T.ink / INK})`; const m = $('#t-mana'), t = `Ink ${Math.floor(T.ink)}`; if (m.textContent !== t) m.textContent = t; const l = $('#t-life'), f = `Frights ${T.sum.f}`; if (l.textContent !== f) l.textContent = f;
}
/** Go in as the one who tells it. With friends about they come in after you; with nobody, three strangers do. */
export async function goTell(ui, y) {
  const { g, w, ch } = ui, alone = !pals(ui).length; if (ui.tugging) return; (w.yarns ||= new Map()).set(yarnKey(y), y); ui.tugging = true;
  try {
    let l = null; if (alone) { g.beside.go(true); if (!(g.crew.s?.ok && g.crew.s.all.some(m => !m.foe && !m.hired))) { g.crew.go(true); const s = g.crew.host(w); if (!s) return; l = await hail(STRANGERS.slice().sort(() => Math.random() - .5).slice(0, 3), ch); if (g.world !== w || !s.ok) return; if (!l.length) return w.say('Nobody came. Try again in a moment', 'bad'); } }
    ui.close(); if (w.yarn) w.enter('quay'); w.telling = { k: yarnKey(y), f: 0, d: 0 }; if (l) { g.crew.s.part(); g.crew.s.match([], l, { teller: true }); } w.enter(yarnId(y, 0, Math.max(1, ch.lvl))); g.buildBar(); sfx('drag');
  } finally { ui.tugging = false; }
}
/** What was just said about the story, along the top, with whoever said it. */
export function told(g, f, face) {
  const e = $('#says'), cv = e.querySelector('canvas'), w = g.world, me = w.me; if (store.set.voices !== false && !f.own) say(f.text, voiceOf(f.who), .4);
  if (w.yarn?.teller.who) { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.translate(cv.width * .42, cv.height * .98); c.scale(cv.width / 104, cv.width / 104); drawQuill({ t: 0, calm: true }, c, { x: 0, y: 0 }, {}, false); } else face(cv, f.who);
  e.querySelector('b').textContent = f.who; e.querySelector('span').textContent = f.text; e.onclick = () => { if (g.saying) g.saying.until = 0; }; e.hidden = false; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); g.saying = { n: { get x() { return me.x; }, get y() { return me.y; } }, zone: w.zone, until: performance.now() + 2600 + f.text.length * 45 };
}
export const tellMark = s => `<p><b>${markOf(s.f, s.d)}.</b> ${s.f === 1 ? 'One fright' : `${s.f} frights`}, ${s.d === 1 ? 'one fall' : `${s.d} falls`}. A fright is somebody who nearly went down, and did not.</p>`;
