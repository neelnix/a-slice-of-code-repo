// Bosses remember you. The second time, one opens with an answer to how you fought it; after two wins it has hardened against
// what hurt it most, and gone soft somewhere else; after three it brings the move it keeps for people it knows.
// Each player has their own history. In a party it is whoever runs the monsters that the boss remembers.
import { MONSTERS, ELEMENTS } from './data.js';
import { HIGH_MOVES } from './highmoves.js';
import { rollLoot } from './items.js';
import { dist } from './rng.js';
export const HARD = .8, SOFT = 1.3, FAR = 4.5, PAID = 5;
const CAP = 9999, R = v => Math.round(v * 100) / 100;
export const EL_WORD = { phys: 'plain blows', fire: 'fire', cold: 'cold', storm: 'storm' };
// what it says: after it beat you, after you beat it, once you are old acquaintances
export const LINES = {
  pinch: ['Click. Click. Dinner again.', 'Click! You broke that claw.', 'Click. Old friend. Click.'],
  morrow: ['Back aboard? Bring a towel.', 'You shot at my hat.', 'I kept your place at the rail.'],
  bishop: ['We buried you with such care.', 'I have revised the sermon.', 'You know the hymn. Sing.'],
  gaoler: ['Your cell is still warm.', 'Nobody leaves twice.', 'I have stopped locking your door.'],
  crucible: ['STILL SOFT.', 'RECAST. HARDER.', 'YOU ARE GOOD FOR THE METAL.'],
  fathom: ['Sit. You look drowned.', 'I grew those back, you know.', 'My favourite. Come and be held.'],
  anglermother: ['You came to the light again.', 'You bit me first, last time.', 'Little one. Look how you glow.'],
  saint: ['I still have your reflection.', 'I mended along the cracks.', 'I see you from every side now.'],
  returning: ['Out. And in again. You too.', 'You held me back. Once.', 'The tide knows your name.'],
  halloran: ['I told you it was deep.', 'It was only a plug, friend.', 'Go on. Tell me I was wrong again.'],
  tidewinder: ['You are late.', 'Set back. Wound tighter.', 'Punctual as ever.'],
  moon: ['I watched you sink.', 'I was only half full.', 'You again. I came close to see.'],
  longdark: ['Still here. Still dark.', 'You woke me. I stayed awake.', 'Bring your little lamp closer.'],
  quartermaster: ['One hero. Returned, damaged.', 'You owe me for the crates.', 'I put you down as regular stock.'],
  postmistress: ['Undeliverable. Try again.', 'Your last parcel bit me.', 'I know your address by heart.'],
  farkeeper: ['Your lamp went out first.', 'I trimmed the wick.', 'We keep the same hours, you and I.'],
  bellow: ['You make a good low note.', 'I had a sore throat, that time.', 'Take the harmony. You know it.'],
  beekeeper: ['They made honey of it.', 'The bees talk about you.', 'I set out a second hat.'],
  longwinter: ['You kept well, in the frost.', 'Snow falls back where it fell.', 'It is nearly spring. Hurry.'],
  punch: ['That\'s the way to do it!', 'Oh no you didn\'t!', 'Oh, it\'s YOU! Sausages for two!'],
  nightman: ['Your room was just as you left it.', 'You did not sign out, last time.', 'The usual room? The usual end?'],
  august: ['Stay. The water is lovely.', 'It got dark after you. I liked it.', 'One more swim. Then home. I promise.'],
  ninefourty: ['MIND the DOORS.', 'On the platform again, I see.', 'It is the 9.40. It is always 9.40.'],
  asker: ['Who? No. Do not tell me. You.', 'You came back. Who comes back?', 'I know your feet. Not your name.'],
  halfknown: ['Did you wipe your boots?', 'You were here before. Colder hands.', 'There was a lamp. Was that you?'],
  surveyor: ['You have got shorter.', 'Two paces to the left of last time.', 'I had you down as a hill.'],
  margin: ['Nobody comes to the corner twice.', 'You are not in the drawing.', 'Did they send you to colour me in?'],
  drawing: ['You again. Hold still.', 'I did this bit already.', 'I had you going left.'],
  lostclerk: ['Name? No. I have you written down.', 'You left something here, last time.', 'I kept your place in the queue.'],
  undersheet: ['Do not look.', 'You looked, last time.', 'It is something else now.'],
  gotaway: ['They say you were this big.', 'I hear you tell it differently.', 'Go on. Tell them how it ended.'],
  seawall: ['YOU GOT PAST. ONCE.', 'I HAVE BEEN REPOINTED.', 'I LET ONE THING PAST. ONE.'],
  lastout: ['Did you shut that door after you?', 'You left the light on. Last time.', 'I still have not found it.'],
  thepull: ['Back again. You always come back.', 'They are very loud, your friends.', 'You could just let go, you know.'],
};
export const remembers = def => !!def && !def.town && !def.watch && !def.whale && !def.sail && !def.ring && !def.race && !def.fall && !def.jar;
const int = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || a));
export function safeFoes(v) {
  if (!v || typeof v !== 'object') return undefined; const o = {};
  for (const k in LINES) { const f = Object.hasOwn(v, k) && v[k]; if (!f || typeof f !== 'object') continue; const q = { w: int(f.w, 0, CAP), l: int(f.l, 0, CAP) }; if (!q.w && !q.l) continue; if (f.last === 'l' && q.l) q.last = 'l'; if (q.w) { if (f.far) q.far = 1; if (ELEMENTS.includes(f.el)) q.el = f.el; if (ELEMENTS.includes(f.soft) && f.soft !== f.el) q.soft = f.soft; } o[k] = q; }
  return Object.keys(o).length ? o : undefined;
}
// Somebody who beat it before this existed is remembered too, just not in detail.
export const history = (ch, type) => ch.foes?.[type] || (ch.book?.[type] ? { w: Math.min(CAP, ch.book[type]), l: 0 } : { w: 0, l: 0 });
export const wins = ch => Object.keys(LINES).filter(k => history(ch, k).w > 2).length;
const write = (ch, type) => (ch.foes ||= {})[type] ||= { ...history(ch, type) };
// The least used of the other three, so it never goes soft on what you already do.
export function hardening(used, res = {}) {
  const by = [...ELEMENTS].sort((a, b) => (used[b] || 0) - (used[a] || 0)); if (!(used[by[0]] > 0)) return {}; const rest = by.slice(1).sort((a, b) => (used[a] || 0) - (used[b] || 0) || (res[a] || 0) - (res[b] || 0)); return { el: by[0], soft: rest[0] };
}
const theirs = (w, m) => m.def.boss && !m.add && m.id === 0 && LINES[m.type] && remembers(w.zone.def);
export function noteHit(w, m, n, v) { if (n.bare || !theirs(w, m)) return; const s = w.style ||= { near: 0, far: 0 }; s[dist(m.x, m.y, w.me.x, w.me.y) > FAR ? 'far' : 'near'] += v; for (const e of ELEMENTS) if (n.dmg[e]) s[e] = (s[e] || 0) + v * n.dmg[e] / n.total; }
export function noteLoss(w) { const m = w.mobs.get(0); if (!m || m.dead || !m.awake || !theirs(w, m) || w.ch.one || dist(m.x, m.y, w.me.x, w.me.y) > 14) return; const f = write(w.ch, m.type); f.l = Math.min(CAP, f.l + 1); f.last = 'l'; }
export function noteWin(w, m) {
  if (!theirs(w, m) || w.me.dead) return; const kept = !!w.ch.foes?.[m.type], f = write(w.ch, m.type), before = kept ? f.w : f.w - 1, s = w.style; /* the Logbook has counted this win already */ f.w = Math.min(CAP, before + 1); delete f.last;
  if (s) { if (s.far > s.near) f.far = 1; else delete f.far; Object.assign(f, hardening(s, m.def.res)); }
  if (before) { const n = Math.min(PAID, before); w.drop(rollLoot({ lvl: m.lvl, rank: 2, rarity: w.st.rarity, bonus: 20 + n * 16 }), m.x, m.y); if (before === 2) { w.drop([{ k: 'salt', n: 40 + m.lvl * 14 }], m.x, m.y); w.say(`${m.def.name} knows you well now, and pays for it`, 'good'); } }
  else if (w.ch.tips && !w.ch.tips.foes) { w.ch.tips.foes = 1; w.after(3, () => w.say(`${m.def.name} will remember this. Come back and it fights differently, and drops more`, 'good')); }
}
// The owner's boss has just noticed somebody.
export function recall(w, m) {
  if (!theirs(w, m)) return; const f = history(w.ch, m.type); if (!f.w && !f.l) return;
  const lost = f.last === 'l', line = lost ? 0 : f.w > 2 ? 2 : 1, hard = f.w > 1 && f.el ? ELEMENTS.indexOf(f.el) : -1, soft = hard >= 0 && f.soft ? ELEMENTS.indexOf(f.soft) : -1;
  m.know = { open: lost ? 'gloat' : f.far ? 'close' : 'push', t: lost ? 1.7 : .9 }; if (f.w > 2 && HIGH_MOVES[m.type] && m.cds.high === undefined) m.cds.high = 7;
  const e = ['rm', line, hard, soft, w.ch.name]; m.rmT = w.time; w.send(e); heard(w, e, true);
}
// Said again now and then, for a friend who came in late.
export function remind(w, m) { if (m.know === undefined || !w.recalled || w.time - m.rmT < 6) return; m.rmT = w.time; const q = w.recalled; w.send(['rm', q.line, q.hard, q.soft, w.ch.name, 1]); }
export function heard(w, [, line, hard, soft, name, again], mine) {
  const m = w.mobs.get(0); if (!m || m.dead || !LINES[m.type]) return; const at = v => Number.isInteger(v) && v >= 0 && v < ELEMENTS.length ? v : -1; line = [0, 1, 2].includes(line) ? line : 1; const had = w.recalled; w.recalled = { type: m.type, line, hard: at(hard), soft: at(soft) }; if (again && had) return;
  if (w.time - (w.saidT ?? -99) > 25) { w.saidT = w.time; w.bubbles.set('boss', { text: LINES[m.type][line], t: w.time }); if (!mine && !again) w.say(`It remembers ${String(name || 'your friend').slice(0, 16)}`); }
}
// How much an element does to it, for everybody in the fight.
export const wary = (w, m, e) => { const q = w.recalled; if (!q || m.id !== 0 || m.type !== q.type || m.add) return 1; const i = ELEMENTS.indexOf(e); return i === q.hard ? HARD : i === q.soft ? SOFT : 1; };
export const waryText = w => { const q = w.recalled; return q && q.hard >= 0 ? `Hardened to ${EL_WORD[ELEMENTS[q.hard]]}${q.soft >= 0 ? `, soft to ${EL_WORD[ELEMENTS[q.soft]]}` : ''}` : ''; };
export const foeText = (ch, type) => { const f = ch.foes?.[type]; if (!f) return ''; return `${f.l ? `Beat you ${['', 'once', 'twice'][f.l] || `${f.l} times`}. ` : ''}${f.w ? `Knows you fight ${f.far ? 'from a distance' : 'up close'}${f.el ? `, with ${EL_WORD[f.el]}` : ''}.` : ''}`.trim(); };
// Its first act, once. Gives the usual warnings, and every one leaves room to walk out.
export function opening(b, m, p, d, dt) {
  const k = m.know; if (!k || k.done) return false; k.t -= dt; const w = b.w, ang = Math.atan2(p.y - m.y, p.x - m.x), D = v => Math.round(m.dmg * v), el = m.def.el || 'phys', c = Math.cos, s = Math.sin; m.left = c(ang) - s(ang) < 0;
  if (k.t > 0) { m.st = 0; return true; } k.done = true; if (k.open === 'gloat') return false; // stood there enjoying it: that was your chance
  if (k.open === 'close') { for (const o of [-1, 1]) w.attack(['b', R(m.x + s(ang) * o * 1.9), R(m.y - c(ang) * o * 1.9), R(ang), 11, 1.3, 1000, D(1.1), m.lvl, el]); b.charge(m, ang, Math.min(11, Math.max(3, d - .6)), .95, D(1.4), 'phys'); return true; } // comes to you, with both sides shut: go back or through
  w.attack(['a', R(m.x), R(m.y), 3.4, 1000, D(1.5), m.lvl, el]); w.after(.75, () => { if (!m.dead && w.owner && m.awake) for (let i = 0; i < 12; i++) w.attack(['a', R(m.x + c(i * .5236) * 5), R(m.y + s(i * .5236) * 5), 1.2, 1000, D(1.1), m.lvl, el]); }); m.st = 2; m.t = 1.6; m.act = null; return true; // off me, then the ring round it: step back in
}
