// What kind of day it is at the harbour. Worked out from the date alone, so it is the same for everybody with the same calendar.
import { Rng } from './rng.js';
import { today } from './jobs.js';
export const DAYS = {
  salt: { name: 'Salt wind', text: 'Twice as much salt to pick up', salt: 2 }, gulls: { name: 'Gulls inland', text: 'Something is out there: 25% rarer finds', stats: { rarity: 25 } }, clear: { name: 'A clear morning', text: '15% more experience', stats: { xpInc: 15 } },
  market: { name: 'Market day', text: 'Odile has more on the table, and better', market: true }, warm: { name: 'Warm wind', text: 'Life and mana come back faster', stats: { lifeRegen: 4, manaRegen: 30 } }, still: { name: 'Still air', text: 'Sound carries: skills reach 10% further around', stats: { areaSize: 10 } },
  low: { name: 'Dead low tide', text: 'Firm ground: you move 8% faster', stats: { move: 8 } }, bells: { name: 'Bells on the wind', text: 'You act 5% faster and take heart: 6% more life', stats: { speed: 5, lifeInc: 6 } },
  lantern: { name: 'Lantern Week', text: 'A parcel on the pier for you every day, and 20% rarer finds', stats: { rarity: 20 }, festival: true },
};
const KEYS = Object.keys(DAYS).filter(k => !DAYS[k].festival);
export const festival = d => d.getMonth() === 11 && d.getDate() >= 23 || d.getMonth() === 0 && d.getDate() <= 2;
// Never the same kind twice running: each run of eight days is one shuffled pack.
export function dayKind(d = new Date()) { if (festival(d)) return 'lantern'; const n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), pack = p => new Rng('almanac' + p).shuffle(KEYS.slice()), p = Math.floor(n / KEYS.length), mine = pack(p); if (mine[0] === pack(p - 1).at(-1)) mine.push(mine.shift()); return mine[n % KEYS.length]; }
export const dayOf = (d = new Date()) => { const k = dayKind(d); return { k, ...DAYS[k], date: today(d) }; };
// Lantern Week: one parcel a day for each character. The seventh in a year holds something with a name.
export const giftReady = (ch, day) => !!day?.festival && ch.gift?.d !== day.date;
export function openGift(ch, day) { if (!giftReady(ch, day)) return null; const y = festYear(day.date), n = ch.gift?.y === y ? ch.gift.n + 1 : 1; ch.gift = { d: day.date, y, n }; return n; }
export const festYear = date => { const [y, m] = date.split('-').map(Number); return m === 1 ? y - 1 : y; };
export const safeGift = g => g && typeof g === 'object' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(g.d) && Number.isInteger(g.y) && Number.isInteger(g.n) && g.n > 0 ? { d: g.d, y: g.y, n: Math.min(11, g.n) } : undefined;
