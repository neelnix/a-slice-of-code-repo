// The page where you pick who comes out with you when nobody is about, and the small jobs of having them: calling, sending home, keeping step.
import { CLASSES } from '../core/data.js'; import { FOLK, MOST, picture, Shipmates, comes, hail, mayCall } from '../core/shipmates.js'; import { playerLook, sprite } from '../render/sprites.js';
import { keepsakes, talkBtn, trust } from './bonds.js'; import { wants } from '../core/bonds.js'; import { store, saveSettings } from '../save.js'; import { sfx } from '../audio.js';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), FIRST = ['breaker', 'tidecaller', 'harpooner'];
export class Scratch {
  constructor(g) { this.g = g; this.s = null; this.busy = false; this.fell = { id: '', n: 0 }; }
  get on() { return !!this.s; }
  get set() { const q = store.set.crew ||= { l: [], on: false }; if (!Array.isArray(q.l)) q.l = []; q.l = [...new Set(q.l)].filter(k => Object.hasOwn(FOLK, k)).slice(0, MOST); return q; }
  async come(quiet) {
    const g = this.g, w = g.world, q = this.set; if (!w || this.busy || this.on || !mayCall(w.ch) || w.room.kind !== 'solo') return false; if (!q.l.length) return false; this.busy = true; let l = []; try { l = await hail(q.l, w.ch); } catch { l = []; } this.busy = false;
    if (g.world !== w || w.room.kind !== 'solo') return false; if (!l.length) { if (!quiet) w.say('Nobody answered. Try again in a moment', 'bad'); return false; } this.s = new Shipmates(w, l); this.s.known(); q.on = true; saveSettings(); w.ch.tips.scratch = 1; if (quiet) this.s.greet = 0; else { sfx('quest'); if (!comes(w)) w.say('They will catch you up at the next place', 'chat'); } return true;
  }
  /** For a match: whoever is here already, or an empty room to put people in. */
  host(w) { if (this.s?.ok) return this.s; if (!w || w.room.kind !== 'solo') return null; this.s = new Shipmates(w, []); this.s.lent = true; return this.s; }
  /** quiet: something else is about to happen, and they come back by themselves next time. */
  go(quiet) { if (!this.s) return; const w = this.s.a; this.s.leave(); this.s = null; if (!quiet) { this.set.on = false; saveSettings(); w.say('Your crew has gone home', 'chat'); } }
  back() { if (this.set.on) this.come(true); }
  frame(dt) { if (!this.s) return; if (this.s.a !== this.g.world || !this.s.ok) { this.s.leave(); this.s = null; return; } this.s.step(dt); if (this.s.lent && !this.s.all.length && !this.s.foes && !this.g.ui.tugging) this.go(true); }
  // Third time down in one place, somebody mentions it.
  down(w) { const f = this.fell; if (f.id !== w.zone.id) this.fell = { id: w.zone.id, n: 1 }; else if (++f.n === 3 && !this.on && w.room.kind === 'solo' && mayCall(w.ch) && comes(w)) w.say('You need not do this alone. Menu, then Call a scratch crew', 'good'); }
}
export function scratchPage(ui) {
  const g = ui.g, c = g.crew, q = c.set, w = ui.w, l = c.on ? c.s.all : null; if (!l && !q.l.length && !c.asked) { q.l = FIRST.filter(k => k !== w.ch.cls); c.asked = true; }
  if (l) return ['Your scratch crew', `<div class="menuwrap crewed"><section>${comes(w) ? '' : '<p class="dim">This one is for you alone. They are waiting outside.</p>'}<ul class="members">${l.map(m => { const p = w.peers.get(m.b.id); return `<li><canvas class="face" data-cls="${m.cls}" width="150" height="150"></canvas><span><b>${esc(m.b.ch.name)}</b> Level ${m.b.ch.lvl} ${CLASSES[m.cls].name}. ${esc(FOLK[m.cls].about)}</span>${talkBtn(w.ch, m.cls)}${p ? `<button class="btn" data-do="look" data-p="${esc(m.b.id)}">Gear</button>` : ''}</li>`; }).join('')}</ul><div class="row"><button class="btn main" data-do="close">Back to it</button><button class="btn" data-do="scratchgo">Send them home</button></div><p class="dim">Creatures are tougher while they are here, as they are with friends. Everything you find is yours. If you go down, stay put: somebody will come.</p></section></div>`];
  const no = !mayCall(w.ch) ? w.ch.one ? 'With one life, you go alone. Those are the terms.' : 'Beat your first boss and people will start returning your calls.' : w.room.kind !== 'solo' ? 'You are with real friends. They are better company.' : '', n = q.l.length;
  return ['A scratch crew', `<div class="menuwrap crewed"><section><p>Nobody about to play with? Up to three of these will come out with you. They fight, keep out of trouble and get you up when you drown.</p>${no ? `<p><strong>${no}</strong></p>` : `<div class="classes">${Object.entries(FOLK).map(([k, v]) => `<button class="class${q.l.includes(k) ? ' on' : ''}" data-do="scratchpick" data-k="${k}" aria-pressed="${q.l.includes(k)}"><canvas class="face" data-cls="${k}" width="150" height="150"></canvas><b>${esc(v.n)}</b><small>${CLASSES[k].name}</small>${trust(w.ch, k)}${wants(w.ch, k) ? '<em>!</em>' : ''}</button>`).join('')}</div><p class="about">${n ? esc(FOLK[q.l.at(-1)].about) : 'Pick one, two or three.'}</p><div class="row"><button class="btn main" data-do="scratchcome" ${n ? '' : 'disabled'}>${n ? `Call ${n === 1 ? esc(FOLK[q.l[0]].n) : `all ${n === 2 ? 'two' : 'three'}`}` : 'Call'}</button>${n ? talkBtn(w.ch, q.l.at(-1)).replace('>Talk<', `>Talk to ${esc(FOLK[q.l.at(-1)].n)}<`).replace('>Wants a word<', `>${esc(FOLK[q.l.at(-1)].n)} wants a word<`) : ''}</div><p class="dim">They are free, and always your level. Creatures are tougher while they are here. They keep out of races, puzzles and anything against the clock.</p>${keepsakes(w.ch)}`}</section></div>`];
}
export function afterScratch(ui) { for (const f of ui.body.querySelectorAll('.face')) { const k = f.dataset.cls, s = sprite('sc-' + k, playerLook(k, CLASSES[k].look, picture(k)), 0, false, null, 1), x = f.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s.cv, 4, -6, 142, 142 * s.h / s.w); } }
export async function scratchDo(ui, k, d) {
  const c = ui.g.crew, q = c.set; if (k === 'scratch') return ui.show('scratch'); if (k === 'scratchpick') { if (!Object.hasOwn(FOLK, d.k)) return; q.l = q.l.includes(d.k) ? q.l.filter(x => x !== d.k) : [...q.l, d.k].slice(-MOST); saveSettings(); return ui.render(); }
  if (k === 'scratchgo') { c.go(); return ui.render(); } if (k === 'scratchcome') { const el = ui.body.querySelector('[data-do=scratchcome]'); if (el) { el.disabled = true; el.textContent = 'Calling…'; } if (await c.come()) ui.close(); else if (ui.open === 'scratch') ui.render(); }
}
