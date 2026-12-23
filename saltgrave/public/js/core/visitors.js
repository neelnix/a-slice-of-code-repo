// Somebody passing through. Who it is depends on the kind of day, and each of them has one swap to offer, once a day.
import { CURRENCY, RUNES, xpNeed } from './data.js';
import { makeItem } from './items.js';
import { DAYS } from './almanac.js';
const c = (coat, trim, skin) => ({ coat, trim, skin });
export const VISITORS = {
  salt: { name: 'Marrable, salt buyer', look: c('#d8d2c0', '#6d7f86', '#a9714c'), give: { turning: 4 }, get: { salt: 26 }, say: ['It blows in for free and people still will not pick it up.', 'I weigh everything. You are heavier than last time. Pockets?', 'There was a sea in all of this once. I try not to think about that at breakfast.'] },
  gulls: { name: 'Ansel, counts gulls', look: c('#5a6b48', '#e8dcc4', '#8a5a3c'), give: { churn: 4 }, get: { chaos: 2 }, say: ['Four hundred and six. No. Four hundred and five. That one was a hat.', 'They come inland when there is something out there they do not care for.', 'One of them knows your name. I would not answer it.'] },
  clear: { name: 'Doctor Quill, retired', look: c('#3d4f8f', '#f3ead2', '#7a4b33'), give: { salt: 20 }, get: { xp: 8 }, say: ['You can see all the way to where the edge used to be. Bring a chair.', 'I taught forty years. Nobody ever asked the one question I had an answer to.', 'Hold still. Elbow in. There. That is most of it, honestly.'] },
  market: { name: 'Hesper, the other trader', look: c('#a8432f', '#ffd77a', '#c98e66'), give: { salt: 60 }, get: { item: 2 }, say: ['Do not tell Odile what I charge. Tell her I was crying.', 'It fell off a boat. All of it. The boat is over there, if you want the boat.', 'No returns. I am only here when there is a market, and I will not remember you.'] },
  warm: { name: 'Old Fenn, resting', look: c('#b8842b', '#f0e2c0', '#8f5f41'), give: { lye: 3 }, get: { growth: 1 }, say: ['Wake me if the sea comes back. Actually, do not.', 'Best thing for a bruise is a warm plank. Second best is not getting hit.', 'I was going somewhere. It will still be there.'] },
  still: { name: 'Sister Wren, tunes things', look: c('#5d4a7a', '#e8dcf4', '#d8a27c'), give: { salt: 70 }, get: { rune: 1 }, say: ['Shh. There. Did you hear it? No. Exactly.', 'On a day like this a bell carries for nine miles. So does whatever you say about people.', 'Most things are only a little out of tune. You turn them until they stop arguing.'] },
  low: { name: 'Dory, digs things up', look: c('#6f5136', '#d9c08a', '#b97f58'), give: { making: 1 }, get: { churn: 3, turning: 3 }, say: ['If you dig on a low tide you find what it was hiding. Mostly shoes.', 'I found a door once. I knocked. I was brought up properly.', 'Never fill in a hole. Somebody else might want it.'] },
  bells: { name: 'Brother Tolliver', look: c('#3a4048', '#d7ad62', '#9c6644'), give: { chaos: 3 }, get: { growth: 2 }, say: ['That is Saint Osmund\'s. It is under two hundred feet of nothing now. Still on time.', 'I used to ring them. Then they started without me.', 'Take heart. That is not advice, it is what the big one says. Take. Heart.'] },
  lantern: { name: 'Mim, makes the lanterns', look: c('#c9553a', '#fff1c9', '#a96f4b'), give: { turning: 3 }, get: { making: 2 }, say: ['One for every boat that has not come back yet. I am running out of paper. That is good news and bad news.', 'The blue ones are the hardest. The blue ones are for people who said they would write.', 'There is a parcel for you by the locker. I did not look. It rattles.'] },
};
export const visitorOf = day => day && VISITORS[day.k] ? { k: 'visitor', who: day.k, name: VISITORS[day.k].name, look: VISITORS[day.k].look, x: 18.1, y: 16.2 } : null;
const price = (n, lvl) => n * (lvl + 6);
export const giveText = (o, lvl) => Object.entries(o).map(([k, n]) => k === 'salt' ? `${price(n, lvl).toLocaleString('en')} salt` : k === 'xp' ? 'a lesson worth some experience' : k === 'item' ? 'something good off the back of the cart' : k === 'rune' ? 'a rune' : `${n} × ${CURRENCY[k].name.toLowerCase()}`).join(' and ');
export const swapped = (ch, day) => ch.met?.d === day.date;
export const canSwap = (ch, day) => { const v = VISITORS[day?.k]; return !!v && !swapped(ch, day) && Object.entries(v.give).every(([k, n]) => k === 'salt' ? ch.salt >= price(n, ch.lvl) : (ch.cur[k] || 0) >= n); };
export function meet(ch, day) { if (!VISITORS[day?.k]) return false; const m = ch.met ||= { d: '', k: [] }; if (m.k.includes(day.k)) return false; m.k.push(day.k); return true; }
// Does the swap and says what should land at your feet, with experience apart.
export function swap(ch, day) {
  if (!canSwap(ch, day)) return null; const v = VISITORS[day.k], out = [], lvl = ch.lvl; meet(ch, day); ch.met.d = day.date; let xp = 0;
  for (const [k, n] of Object.entries(v.give)) if (k === 'salt') ch.salt -= price(n, lvl); else ch.cur[k] -= n;
  for (const [k, n] of Object.entries(v.get)) if (k === 'salt') out.push({ k: 'salt', n: price(n, lvl) }); else if (k === 'xp') xp = Math.round(xpNeed(lvl) * n / 100); else if (k === 'item') out.push({ k: 'item', item: makeItem({ lvl: lvl + 2, rar: n }) }); else if (k === 'rune') { const all = Object.keys(RUNES), left = all.filter(r => !ch.runes[r]), from = left.length ? left : all; out.push({ k: 'rune', id: from[Math.random() * from.length | 0] }); } else out.push({ k: 'cur', id: k, n });
  return { out, xp };
}
export const safeMet = m => { const k = [...new Set(Array.isArray(m?.k) ? m.k : [])].filter(q => typeof q === 'string' && Object.hasOwn(DAYS, q)); return k.length ? { d: /^\d{4}-\d{1,2}-\d{1,2}$/.test(m.d) ? m.d : '', k } : undefined; };
