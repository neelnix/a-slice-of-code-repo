// The song book: which shanties you know, which you are keeping up, and what they cost you.
import { MOST, NAMES, SHANTIES, costOf, heard, heldBy, learnt, lesson, mine, sing } from '../core/shanty.js';
import { MONSTERS } from '../core/data.js';
import { statText } from '../core/items.js';
import { parse } from '../music.js';
import { bandNote, sfx } from '../audio.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const NOTE = '<svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor"><path d="M12 5l15-3v19a5 4.200 0 1 1-3-4V9l-9 2v14a5 4.200 0 1 1-3-4z"/></svg>';
// The first line of one, on fiddle and tub, softer when it is somebody else's.
export function strike(k, g = 1) { const t = SHANTIES[k]?.tune; if (!t) return; let at = 0; for (const [i, o] of parse(t.a).entries()) if (o) { at = i * t.beat; bandNote('fiddle', t, o, at, o.n * t.beat, g); if (i % 4 === 0) bandNote('bass', t, { step: i % 8 ? -10 : -14 }, at, t.beat * 2.4, g * .8); } }
export const songBadge = ch => learnt(ch).length && !ch.song && !ch.tips.songs ? 1 : 0;
export const songButton = ch => { const n = learnt(ch).length; return n ? `<button class="btn songbtn${songBadge(ch) ? ' main' : ''}" data-do="songs"><i>${NOTE}</i>Shanties${ch.song?.length ? `, ${ch.song.length} going` : ''}</button>` : ''; };
export function songsPage(ui) {
  const { ch, w } = ui, st = w.st, have = learnt(ch), on = mine(w), all = ch.song || [], held = heldBy(on, st), theirs = heard(w).filter(k => !on.includes(k)), next = NAMES.find(k => !have.includes(k)); ch.tips.songs = 1;
  const row = k => { const s = SHANTIES[k], c = costOf(k, st), going = all.includes(k), room = going || held + c <= MOST; return `<button class="glass great song" data-do="singit" data-k="${k}" aria-pressed="${going}" ${room ? '' : 'disabled'}><span><b>${esc(s.name)}</b><em>${esc(s.line)}</em>${Object.entries(s.stats).map(([a, v]) => `<small>${esc(statText(a, v))}</small>`).join('')}</span><i>${going ? `Going<br>${c}%` : room ? `${c}%` : `${c}%<br>No breath`}</i></button>`; };
  return ['Shanties', `<p>Keep one up under your breath and it does its good to you, and to every friend within earshot. Each keeps part of your ${st.bloodMagic ? 'life' : 'mana'} busy for as long as it lasts. The same one from two people counts once, so divide them up.</p>
    <div class="breath"><span><i style="width:${held / MOST * 100}%"></i></span><b>${held}% of ${MOST}% busy</b></div>
    ${theirs.length ? `<p class="lit">You can also hear ${theirs.map(k => esc(SHANTIES[k].name)).join(', ')}.</p>` : ''}
    ${have.map(row).join('')}
    ${next ? `<p class="dim">The next one is ${esc(SHANTIES[next].name)}. ${esc(MONSTERS[lesson(next).boss].name)} knows it. ${NAMES.length - have.length} still to learn.</p>` : '<p class="dim">You know every one there is.</p>'}
    <p class="dim">Nobody sings in the Salt Ring, at football, on a crab or on a rope.</p><button class="btn" data-do="toskills">Back to your skills</button>`];
}
export function songsDo(ui, k, d) {
  const { ch, w } = ui; if (k === 'toskills') return ui.show('skills'); if (k !== 'singit') return ui.show('songs');
  const no = sing(ch, d.k, w.st); if (no) return w.say(no, 'bad'); w.songT = 0; w.refresh(); if (ch.song?.includes(d.k)) { strike(d.k); w.bubbles.set(w.id, { text: SHANTIES[d.k].line, t: w.time }); } else sfx('click'); ui.render();
}
