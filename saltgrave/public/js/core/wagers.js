// Evens, who takes bets. In his season he waits where you come in, with three things he says you cannot do before the boss
// of the place is down. Take one. Win, and he chalks up marks that make everything you find better. Lose, and he rubs out half.
import { inSeason, seasonAt } from './season.js';
import { ZONE_ORDER } from './data.js';
import { rollLoot, makeItem } from './items.js';
export const MARKS = 20, PER = { rarity: 4, xpInc: 2 };
export const BOOKIE = { k: 'bookie', name: 'Evens, takes bets', look: { coat: '#4a5a3c', trim: '#e8c25a', skin: '#b97f58', head: 'bowler' } };
// worth: how many marks. st: what it does to you while it is on. Everything else is watched for by its name.
export const BETS = {
  dry: { name: 'Dry', text: 'Touch neither flask', worth: 2 }, flat: { name: 'Flat feet', text: 'Never once dodge', worth: 2 },
  ants: { name: 'Ants', text: 'Do not stand still for three seconds while something is after you', worth: 1 }, two: { name: 'Two tricks', text: 'Use two skills and your dodge, and nothing else', worth: 1 },
  touch: { name: 'Hands off', text: 'Be hit fewer than 25 times', worth: 2, of: 25 }, chin: { name: 'Chin up', text: 'Never drop below a third of your life', worth: 2 },
  clock: { name: 'His dinner', text: 'Be done in six minutes. He has a pie in', worth: 2, of: 360 }, nobody: { name: 'Nobody left', text: 'Leave no more than eight standing when the boss falls', worth: 1, of: 8 },
  boots: { name: 'Lead boots', text: 'Walk a quarter slower', worth: 1, st: { move: -25 } }, skin: { name: 'Thin skin', text: 'Take a third more damage', worth: 2, st: { dr: -33 } },
  blunt: { name: 'Blunt', text: 'Deal a third less damage', worth: 2, st: { moreDmg: -33 } }, sip: { name: 'Half a bottle', text: 'Flasks give you a third of what they did', worth: 1, st: { flask: -67 } },
  shot: { name: 'The long shot', text: 'Take a third more damage, deal a third less, and touch neither flask', worth: 3, st: { dr: -33, moreDmg: -33 } },
};
export const BET_IDS = Object.keys(BETS);
export const SAY = { hello: ['Evens. No, that is the name.', 'You look like somebody who can be told they cannot do something.', 'I have three. Nobody has ever done any of them. That is a lie, but it is the spirit of the thing.', 'I will be honest with you. I would not take any of these.'], win: ['Well. I will be drowned.', 'I had a very good feeling about that one, too.', 'Take your marks. I am not upset. This is my face.', 'Do that again and I shall have to get a second slate.'], lose: ['There it goes. No hard feelings. A few, mine.', 'So close. Not very close. But close.', 'I will just rub these out, then.', 'Same again in the next place?'], away: ['Walked away, did you? That counts.'] };
export const playing = ch => inSeason(ch) && seasonAt()?.id === 'odds';
export const takesBets = def => !!def && !!def.boss && !def.town && !def.race && !def.ring && (ZONE_ORDER.includes(def.id) || !!def.deep || !!def.high || !!def.base);
const pick = l => l[Math.random() * l.length | 0], speak = (w, k) => w.say(`Evens: ${pick(SAY[k])}`, 'chat');
export const marksOf = ch => ch.season?.marks || 0;
export function threeBets(ch, rnd = Math.random) { const l = BET_IDS.filter(k => k !== 'flat' || ch.cls !== 'selkie'), out = []; while (out.length < 3) { const k = l.splice(rnd() * l.length | 0, 1)[0]; if (out.length < 2 || out.some(q => BETS[q].worth > 1) || BETS[k].worth > 1) out.push(k); else l.push(k); } return out; }
// Coming into a place: whatever was riding on the last one is lost, and he is there ahead of you, nobody knows how.
export function arrive(w, back) {
  if (w.bet && !w.bet.done) lose(w, 'away'); w.bet = null; w.bets = null; w.refresh(); const z = w.zone, d = z.def; if (!playing(w.ch) || back || w.bossDead || !takesBets({ ...d, id: z.id }) || w.mobs.get(0)?.dead) return;
  w.bets = threeBets(w.ch); const at = z.nearestFree(w.me.x + 2.4, w.me.y - .8); z.npcs.push({ ...BOOKIE, x: at.x, y: at.y }); if (!w.ch.tips.bookie) { w.ch.tips.bookie = 1; w.after(2, () => w.say('Somebody with a slate is standing about here, looking pleased', 'chat')); }
}
export function accept(w, id) { if (!w.bets?.includes(id) || w.bet || w.bossDead) return false; w.bet = { id, n: 0, at: w.time, used: [], still: 0 }; w.bets = null; w.refresh(); w.fx.push({ t: 'sfx', k: 'equip' }); w.say(`Evens: You are on. ${BETS[id].text}`, 'chat'); return true; }
const settle = (w, won, k) => { const b = w.bet, s = w.ch.season; if (!b || b.done || !s) return; b.done = true; w.refresh(); const v = BETS[b.id].worth;
  if (won) { s.won = (s.won || 0) + 1; s.marks = Math.min(MARKS, marksOf(w.ch) + v); s.top = Math.max(s.top || 0, s.marks); } else s.marks = marksOf(w.ch) >> 1; if (!s.marks) delete s.marks; w.refresh(); w.fx.push({ t: 'bet', won, id: b.id }, { t: 'save' }); speak(w, k); };
export const lose = (w, k = 'lose') => settle(w, false, k);
export function win(w, m) {
  const b = w.bet; if (!b || b.done) return; const v = BETS[b.id].worth, lvl = m.lvl + 1; settle(w, true, 'win'); const n = w.ch.season.won;
  for (let i = 0; i < v; i++) w.drop(rollLoot({ lvl, rank: 2, rarity: w.st.rarity, bonus: 30 * v }), m.x, m.y); w.drop([{ k: 'salt', n: v * (25 + lvl * 9) }], m.x, m.y); if (n % 5 === 0) { w.drop([{ k: 'item', item: makeItem({ lvl, rar: 3 }) }], m.x, m.y); w.say('Every fifth bet he pays with something he did not want to part with', 'good'); }
}
// What the game tells him about. Only somebody still in it is watched.
export const on = (w, id) => !!w.bet && !w.bet.done && !w.me.dead && w.bet.id === id;
export const drank = w => { if (on(w, 'dry') || on(w, 'shot')) lose(w); };
export function used(w, sid, travel) { if (travel) { if (on(w, 'flat')) lose(w); return; } if (on(w, 'two') && !w.bet.used.includes(sid)) { w.bet.used.push(sid); if (w.bet.used.length > 2) lose(w); } }
export function struck(w) { if (on(w, 'touch') && ++w.bet.n >= BETS.touch.of) lose(w); else if (on(w, 'chin') && w.me.life < w.st.maxLife / 3) lose(w); }
export function watchBet(w, dt) {
  if (on(w, 'clock') && w.time - w.bet.at > BETS.clock.of) lose(w);
  if (on(w, 'ants')) { const b = w.bet, me = w.me, moved = Math.hypot(me.x - (b.x ?? me.x), me.y - (b.y ?? me.y)); b.x = me.x; b.y = me.y; b.still = moved > .004 || !w.near(me.x, me.y, 9).some(m => m.awake) ? 0 : b.still + dt; if (b.still > 3) lose(w); }
}
export function bossDown(w, m) { if (!w.bet || w.bet.done || w.me.dead) return; if (w.bet.id === 'nobody' && left(w) > BETS.nobody.of) return lose(w); win(w, m); }
export const left = w => [...w.mobs.values()].filter(m => !m.dead && !m.add && !m.def.boss && !m.def.part && !m.def.treasure).length;
export const betStats = w => w.bet && !w.bet.done && BETS[w.bet.id].st ? [{ stats: BETS[w.bet.id].st }] : [];
// The line under the map while a bet is on.
export function betLine(w) { const b = w.bet; if (!b || b.done) return ''; const q = BETS[b.id], t = Math.max(0, Math.ceil(q.of - (w.time - b.at))); return `${q.name}: ${{ touch: `hit ${b.n} of ${q.of}`, clock: `${t / 60 | 0}:${String(t % 60).padStart(2, '0')} left`, nobody: `${left(w)} left standing`, two: `${b.used.length} of 2 used`, dry: 'no flasks', flat: 'no dodging', ants: 'keep moving', chin: 'stay above a third', shot: 'no flasks', boots: 'slow feet', skin: 'more harm', blunt: 'less harm done', sip: 'small sips' }[b.id]}`; }
