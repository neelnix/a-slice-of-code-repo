// Agreeing with friends what to play, and the board of who has won tonight. It sits on top of the dares.
import { Evening, WINS, winList } from '../core/evening.js'; import { GROUPS } from './dares.js'; import { won as counted } from './company.js'; import { sfx } from '../audio.js';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), now = () => performance.now() / 1000, KNOWN = new Set(GROUPS.flatMap(g => g[2]));
export const NAMES = { yarn: 'Spin a Yarn', giant: 'the Big One', red: 'the Red Hour', line: 'the Low Field', quilt: 'the Patchwork', jar: 'ships in bottles', bank: 'the Countinghouse', dive: 'the Blue Hole', gates: 'the Three Gates', pike: 'the Toll Road', walk: 'See Them Home', nine: 'Number Nine', stage: 'the Drowned Playhouse', mail: 'the Night Mail', fall: 'the Plumb Line', watch: 'the Long Watch', dine: 'the Long Table', whale: 'the Lament', sail: 'the Whole Lot', last: 'the Second Chance', tug: 'the Tug', villain: 'one of us is the boss', dice: 'dice at the Anchor', shove: 'Shove Off', chase: 'a race', luck: 'Pot Luck', shoal: 'the Little Fishes’ Night', beside: 'two at one screen', golf: 'crazy golf', ball: 'Buoyball', games: 'the Harbour Games', hide: 'Lost Property', leak: 'the Leak', wet: 'Wet Chalk', fuse: 'the Old Mine', sale: 'the Dead Man\'s Sale', quiz: 'Quiz Night', sketch: 'the sketchbook', derby: 'the Crab Derby', ring: 'the Salt Ring' };
/** Friends who are really somewhere else, on their own screen. */
export const pals = ui => ui.g.crew.on || ui.g.beside.on || !ui.w || ui.w.room.kind === 'solo' ? [] : [...ui.w.peers.values()].filter(p => p.name && !p.sc);
const E = ui => { if (ui.evening?.w !== ui.w) { ui.evening = new Evening(); ui.evening.w = ui.w; } return ui.evening; }, tell = (ui, to, ...m) => ui.w.send(['ev', to, ...m]), first = l => l.length === 1 ? esc(l[0].name) : 'your party';
export const crownOf = ui => { const l = pals(ui); return l.length ? E(ui).crown(ui.w.id, l.map(p => p.id)) : null; };
/** One button on each picture. */
export const askButton = (ui, k) => { const l = pals(ui); if (!l.length || k === 'beside') return ''; const s = E(ui).said; return s?.k === k && s.till > now() ? `<p class="evsaid" role="status">${s.yes.size ? `${[...s.yes.values()].map(esc).join(', ')} ${s.yes.size > 1 ? 'are' : 'is'} coming.` : `Asked ${first(l)}. No answer yet.`}</p>` : `<button class="btn evask" data-do="evask" data-k="${k}">Ask ${first(l)} to play this</button>`; };
export function eveningBoard(ui) {
  const l = pals(ui); if (!l.length) return ''; const e = E(ui), b = e.board(ui.w.id, l.map(p => p.id)), crown = e.crown(ui.w.id, l.map(p => p.id)), name = id => id === ui.w.id ? 'You' : esc(ui.w.peers.get(id)?.name || 'Somebody');
  return `<section class="evening"><h3>This evening</h3>${b[0].n ? `<ol>${b.map(r => `<li class="${r.id === crown ? 'crowned' : ''}"><b>${name(r.id)}</b><u>${r.n}</u><span>${r.n ? winList(r.of) : 'Nothing yet'}</span></li>`).join('')}</ol><p class="dim">${crown ? `${name(crown)} ${crown === ui.w.id ? 'wear' : 'wears'} the paper crown until somebody passes ${crown === ui.w.id ? 'you' : 'them'}.` : 'Level. Nobody gets the crown until somebody is ahead.'}</p>` : `<p>Nobody has won anything yet. Choose something below and ask ${first(l)}. Whoever is ahead wears a paper crown.</p>`}</section>`;
}
function slip(ui) { const el = document.getElementById('evslip'); if (!el) return; const a = ui.evening?.w === ui.w && !ui.open ? E(ui).asking(now(), pals(ui).map(p => p.id)) : null, h = a ? `<p><b>${esc(a.name)}</b> says: ${esc(NAMES[a.k])}?</p><div><button class="btn main" data-ev="yes">Come</button><button class="btn" data-ev="no">Not now</button></div>` : ''; if (el.last === h) return; el.last = h; el.innerHTML = h; el.hidden = !h; if (!el.wired) { el.wired = true; el.addEventListener('click', e => { const b = e.target.closest('[data-ev]'); if (b) answer(ui, b.dataset.ev === 'yes'); }); } }
function answer(ui, yes) {
  const e = E(ui), a = e.ask; e.ask = null; slip(ui); if (!a) return; tell(ui, a.id, yes ? 'y' : 'n', a.k); sfx('click'); if (!yes) return;
  if (!ui.w.zone.def.town) return ui.w.say('It starts from Lantern Quay. Go home and look on the map', 'good'); ui.show('map', `dares:${a.k}`);
}
/** Every frame, but it only looks twice a second. */
export function tickEvening(ui) {
  const n = now(); if (!ui.w || n - (ui.evTick || 0) < .5) return; ui.evTick = n; const l = pals(ui); if (!l.length && !ui.evening) return; const e = E(ui), here = l.map(p => p.id);
  const together = k => k === 'dice' ? !!ui.diceGame?.tid : k === 'wet' ? !!ui.wetGame?.tid : ui.w.inZone().some(p => !p.sc), won = e.look(ui.ch, together); if (here.length && (won.length || e.mine.length && n - e.told > 12)) { e.told = n; tell(ui, '*', 'b', e.mine); }
  if (won.length) { counted(ui, won.length); passed(ui, e, here); } slip(ui);
}
function passed(ui, e, here) { const c = e.crown(ui.w.id, here); if (c && c !== e.worn) { ui.w.say(c === ui.w.id ? 'You are ahead this evening. The paper crown is yours' : `${ui.w.peers.get(c)?.name || 'Somebody'} has the paper crown`, 'good'); sfx('quest'); } e.worn = c; if (ui.open === 'map') ui.render(); }
export function heardEvening(ui, p, m) {
  const [op, k] = m, e = E(ui); if (op === 'b') { if (e.heard(p.id, k)) passed(ui, e, pals(ui).map(p => p.id)); return; } if (!KNOWN.has(k)) return; const who = String(p.name).slice(0, 16);
  if (op === 'a') { e.asked(p.id, who, k, now()); ui.w.say(`${who} says: ${NAMES[k]}?`, 'good'); sfx('ping'); return slip(ui); }
  if ((op === 'y' || op === 'n') && e.said?.k === k) { if (op === 'y') { e.said.yes.set(p.id, who); sfx('quest'); } ui.w.say(op === 'y' ? `${who} is coming` : `${who} says not now`, op === 'y' ? 'good' : undefined); if (ui.open === 'map') ui.render(); }
}
export function evDo(ui, k, a) { if (k === 'evask' && KNOWN.has(a.k) && pals(ui).length) { E(ui).said = { k: a.k, yes: new Map(), till: now() + 60 }; ui.dare = a.k; tell(ui, '*', 'a', a.k); sfx('click'); ui.render(); } }
export { NAMES as EVENING_NAMES, WINS };
