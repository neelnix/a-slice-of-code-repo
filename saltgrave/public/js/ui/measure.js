// The two figures on a skill's page that were measured rather than worked out, and what a mastery would do to them. A few milliseconds at a time, while you look.
import { Measure, beside, change, counts, near } from '../core/measure.js'; import { FORKS } from '../core/hands.js'; import { RUNES, SKILLS } from '../core/data.js'; import { runeFits, runeSlots } from '../core/stats.js'; 
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'm' : n >= 1e4 ? (n / 1e3).toFixed(0) + 'k' : String(Math.round(n));
let job = 0;
/** The rows, empty until they are known. */
export const measureRows = sid => counts(sid) ? '<div><dt>A second, on one</dt><dd id="mone">...</dd></div><div><dt>A second, on five</dt><dd id="mfive">...</dd></div>' : '';
export function measureGo(ui, sid, way) {
  const mine = ++job, el = q => ui.body.querySelector(q); if (!el('#mone')) return; const runs = [new Measure(ui.ch, sid)]; const same = way && ui.ch.hand?.[sid]?.v === way; if (way && !same) runs.push(new Measure(ui.ch, sid, way));
  const show = () => { const [a, b] = runs; if (!el('#mone')) return false; if (a.out[0] !== undefined) el('#mone').textContent = fmt(a.out[0]); if (a.done) el('#mfive').textContent = fmt(a.out[1]); if (same && el('#mway')) el('#mway').textContent = `${FORKS[sid][way - 1].name}: this is how you have it.`; if (b?.done && el('#mway')) el('#mway').textContent = `${FORKS[sid][way - 1].name}: ${beside(a.out, b.out).replace(/^./, c => c.toLowerCase())}`; return true; };
  const go = () => { if (mine !== job || ui.open !== 'skills') return; if (!document.hidden) runs.find(r => !r.done)?.step(5); if (!show()) return; if (runs.some(r => !r.done)) setTimeout(go, 24); }; show() && setTimeout(go, runs.every(r => r.done) ? 0 : 260);
}
// ---------- every rune, tried ----------
const slotOf = (ui, sid) => { const n = runeSlots(ui.ch.lvl), s = ui.ch.sockets[sid] || []; if (ui.rs !== undefined && ui.rs < n) return ui.rs; const i = Array.from({ length: n }, (_, q) => s[q]).findIndex(q => !q); return i < 0 ? 0 : i; };
const mark = (ui, sid) => JSON.stringify([sid, slotOf(ui, sid), ui.ch.sockets[sid], ui.ch.lvl]);
/** The button over the list of runes. */
export function runesTry(ui, sid, fits) {
  const s = ui.ch.sockets[sid] || [], left = fits.filter(q => !s.includes(q)); if (!counts(sid) || !runeSlots(ui.ch.lvl) || left.length < 2) return ''; const was = s[slotOf(ui, sid)], on = ui.runeTry?.key === mark(ui, sid);
  return `<div class="rtry"><button class="btn" data-do="tryrunes" ${on ? 'disabled' : ''}>${on ? ui.runeTry.over ? 'All tried' : 'Trying them on your own hero' : 'Try every rune'}</button><p class="dim" id="rtell">${was && RUNES[was] ? `Each one instead of ${RUNES[was].name}` : 'Each one in the empty slot'}, used without a pause, on one enemy and on five.</p></div>`;
}
export const runeSaid = (ui, sid, k) => `<em data-try="${k}">${ui.runeTry?.key === mark(ui, sid) && ui.runeTry.said[k] || ''}</em>`;
let trying = 0;
export function tryRunes(ui, sid) {
  const mine = ++trying, { ch } = ui, key = mark(ui, sid), at = slotOf(ui, sid), s = ch.sockets[sid] || [], list = Object.keys(ch.runes).filter(q => runeFits(q, sid) && !s.includes(q)), T = ui.runeTry = { key, said: {} }, base = new Measure(ch, sid), got = {}; let n = 0, run = null; ui.render();
  const tell = t => { const e = ui.body.querySelector('#rtell'); if (e) e.textContent = t; };
  const go = () => {
    if (mine !== trying || ui.open !== 'skills' || ui.runeTry !== T || key !== mark(ui, sid)) return; if (document.hidden) return void setTimeout(go, 300);
    if (!base.done) base.step(12); else if (n < list.length) { const k = list[n]; if (!run) { const set = [...s]; set[at] = k; run = new Measure({ ...ch, sockets: { ...ch.sockets, [sid]: set } }, sid); tell(`${RUNES[k].name}, ${n + 1} of ${list.length}`); } if (run.step(12)) { got[k] = run.out; T.said[k] = change(base.out, run.out); const e = ui.body.querySelector(`[data-try="${k}"]`); if (e) e.textContent = T.said[k]; run = null; n++; } }
    else { const best = i => list.reduce((a, b) => got[b][i] > got[a][i] ? b : a), a = best(0), b = best(1), good = (k, i) => got[k][i] > base.out[i] && !near(got[k][i], base.out[i]), A = good(a, 0), B = good(b, 1); const btn = ui.body.querySelector('[data-do=tryrunes]'); T.over = true; if (btn) btn.textContent = 'All tried'; return tell(!A && !B ? 'None of them adds much damage here. Pick for what else they do.' : A && B && a === b ? `${RUNES[a].name} adds the most.` : `${A ? `${RUNES[a].name} adds the most on one.` : ''}${B ? ` ${RUNES[b].name} adds the most on five.` : ''}`.trim()); }
    setTimeout(go, 20);
  }; go();
}
// ---------- something you are thinking of wearing ----------
/** The line under an item, and what it is about. sid is null when the weapon would not do your main attack. */
export function wearLine(ui, it, slot, sid) { ui.trying = null; if (!sid || !counts(sid)) return ''; ui.trying = { it, slot, sid }; return `<p class="worntry" id="itried">${SKILLS[sid].name}, tried with it on: <b>...</b></p>`; }
let wearing = 0;
export function wearGo(ui) {
  const mine = ++wearing, T = ui.trying, at = () => ui.body.querySelector('#itried b'); if (!T || !at()) return; const { ch } = ui, a = new Measure(ch, T.sid), b = new Measure({ ...ch, gear: { ...ch.gear, [T.slot]: T.it } }, T.sid);
  const go = () => { if (mine !== wearing || !at()) return; if (!document.hidden && !a.step(6)) return void setTimeout(go, 24); if (!document.hidden && b.step(6)) { const t = change(a.out, b.out); at().textContent = t.replace(/^./, c => c.toLowerCase()); at().className = /up/.test(t) ? /down/.test(t) ? '' : 'up' : /down/.test(t) ? 'dn' : ''; return; } setTimeout(go, 24); };
  if (b.done) go(); else setTimeout(go, 220);
}
