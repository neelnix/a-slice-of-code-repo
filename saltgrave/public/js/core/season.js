// Seasons. Somebody new starts with nothing on the first day of one, and carries something with them that nobody else
// does, for as long as the season lasts. A page of things to do, and what it opens is for every character you have.
// When the season is over they are an ordinary character and keep what they found.
import { CLASSES } from './data.js';
import { golds } from './derby.js';
import { looseCount } from './loose.js';
import { GOAL_COUNT, themeOf } from './honour.js';
export const SEASONS = { barnacle: { name: 'The Barnacle Winter', line: 'The cold brought something in with it, and it likes you.', what: 'Barnacles grow on a season character. Every so often you choose one of three. Each is a gift with a price, and they are gone when the winter is.' },
  odds: { name: 'The Long Odds', line: 'A man with a slate has come to the pier. He bets that you cannot.', what: 'Wherever a season character goes, Evens is there first, with three things he says you cannot do before the boss is down. Win, and he chalks up marks that make everything you find better. Lose, and he rubs out half.' } };
// The day it is. Tests and pictures may put it forward.
let clock = () => Date.now(); export const setClock = f => { clock = f || (() => Date.now()); };
const START = Date.UTC(2026, 11, 24), FIRST = Date.UTC(2027, 1, 1); // the first is short, then two months each
export function seasonAt(now = clock()) {
  if (now < START) return null; if (now < FIRST) return { n: 0, from: START, to: FIRST, id: themeOf(0), ...SEASONS[themeOf(0)] };
  const d = new Date(now), m = (d.getUTCFullYear() - 2027) * 12 + d.getUTCMonth() - 1, k = Math.floor(m / 2); return { n: k + 1, from: Date.UTC(2027, 1 + k * 2, 1), to: Date.UTC(2027, 3 + k * 2, 1), id: themeOf(k + 1), ...SEASONS[themeOf(k + 1)] };
}
export const daysLeft = (s, now = clock()) => Math.max(1, Math.ceil((s.to - now) / 864e5));
export const inSeason = (ch, now = clock()) => !!ch.season && ch.season.n === seasonAt(now)?.n;
export const join = (ch, now = clock()) => { const s = seasonAt(now); if (s) ch.season = { n: s.n, barn: {}, itch: 0 }; return ch; };

// ---------- barnacles ----------
// good and bad say what they do; a number in braces grows with every ring. for: only offered to these kinds of weapon.
export const TOP = 3, MOST = 18, col = { shell: '#cfd2c4', gold: '#e6bf4a', red: '#c9503a', blue: '#6fb6d8', green: '#7fae6a', violet: '#a48ad0', pale: '#efe6d2' };
export const BARN = {
  lid: { name: 'Stove lid', col: 'shell', good: 'You take {9}% less damage', bad: 'You walk {7}% slower', st: { dr: 9, move: -7 } },
  mouth: { name: 'Second mouth', col: 'red', good: 'You deal {10}% more damage', bad: 'Skills cost life instead of mana', st: { moreDmg: 10 }, flat: { bloodMagic: 1 } },
  eye: { name: 'Weather eye', col: 'blue', good: '{30}% increased critical chance, and criticals hit {14}% harder', bad: '{10}% less resistance to everything', st: { crit: 30, critMult: 14, resAll: -10 } },
  lodger: { name: 'Cold lodger', col: 'blue', good: 'You get back {0.8}% of your life every second', bad: 'Flasks give you {25}% less', st: { regenPct: .8, flask: -25 } },
  ballast: { name: 'Ballast', col: 'shell', good: '{14}% increased maximum life', bad: 'You act {5}% slower', st: { lifeInc: 14, speed: -5 } },
  hungry: { name: 'The hungry one', col: 'red', good: '{0.9}% of the damage you deal comes back as life', bad: '{8}% less maximum life', st: { leech: .9, lessLife: 8 } },
  gilt: { name: 'Gilt barnacle', col: 'gold', good: '{40}% rarer finds', bad: 'You take {7}% more damage', st: { rarity: 40, dr: -7 } },
  loud: { name: 'The loud one', col: 'violet', good: 'Skills reach {15}% further around, and do {4}% more', bad: 'Skills cost {25}% more mana', st: { areaSize: 15, moreDmg: 4, manaCost: 25 } },
  itch: { name: 'The itch', col: 'green', good: 'You act {6}% faster', bad: 'Skills cost {35}% more mana', st: { speed: 6, manaCost: 35 } },
  oldsalt: { name: 'Old salt', col: 'pale', good: '{10}% more resistance to everything', bad: 'You deal {6}% less damage', st: { resAll: 10, moreDmg: -6 } },
  lamp: { name: 'One with a lamp in it', col: 'gold', good: '{8}% of your damage is done again as fire', bad: '{20}% less resistance to cold', st: { asFire: 8, resCold: -20 } },
  temper: { name: 'The sea\'s temper', col: 'red', good: 'You deal {18}% more damage while below half life', bad: 'Flasks give you {20}% less', st: { lowDmg: 18, flask: -20 } },
  cling: { name: 'The clinging thing', col: 'green', good: 'You take {13}% less damage while you stand still', bad: 'You walk {5}% slower', st: { rooted: 13, move: -5 } },
  fidget: { name: 'Fidget', col: 'green', good: 'You walk {12}% faster', bad: 'You take {5}% more damage', st: { move: 12, dr: -5 } },
  keeper: { name: 'Grudge-keeper', col: 'violet', good: 'You deal {12}% more damage to rare creatures and bosses', bad: '{6}% less maximum life', st: { bossDmg: 12, lessLife: 6 } },
  undertaker: { name: 'The undertaker', col: 'violet', good: 'What you kill bursts for {6}% of its life', bad: 'You act {4}% slower', st: { burst: 6, speed: -4 } },
  spines: { name: 'Spines', col: 'shell', good: 'Whatever hits you takes {12}% of your life as damage', bad: 'You act {4}% slower', st: { thornsLife: 12, speed: -4 } },
  twins: { name: 'Twins', col: 'blue', for: ['ranged'], good: '{1} more projectile', bad: 'You deal {13}% less damage', st: { proj: 1, moreDmg: -13 } },
  echo: { name: 'The echo', col: 'violet', for: ['caster'], good: 'Spells have a {7}% chance to go off twice', bad: 'Skills cost {25}% more mana', st: { repeat: 7, manaCost: 25 } },
  fault: { name: 'The fault line', col: 'red', for: ['melee'], good: 'Your blows split the ground, for {14}% of their damage', bad: '{6}% less maximum life', st: { quake: 14, lessLife: 6 } },
};
export const BARN_IDS = Object.keys(BARN), rings = ch => Object.values(ch.season?.barn || {}).reduce((n, r) => n + r, 0);
export const barnText = (t, r = 1) => t.replace(/\{([\d.]+)\}/g, (_, v) => +(v * r).toFixed(1));
export const need = ch => 45 + rings(ch) * 32;
export const canGrow = (ch, id) => !!BARN[id] && (ch.season?.barn[id] || 0) < TOP && (!BARN[id].for || BARN[id].for.includes(CLASSES[ch.cls].fam));
export function seasonStats(ch, now) {
  if (!inSeason(ch, now)) return {}; if (themeOf(ch.season.n) === 'odds') return ch.season.marks ? { rarity: 4 * ch.season.marks, xpInc: 2 * ch.season.marks } : {}; const s = {}; for (const id in ch.season.barn) { const b = BARN[id], r = ch.season.barn[id]; if (!b) continue; for (const k in b.st) s[k] = (s[k] || 0) + b.st[k] * r; for (const k in b.flat) s[k] = b.flat[k]; } return s;
}
export function offer(ch, rnd = Math.random) { const l = BARN_IDS.filter(id => canGrow(ch, id)), out = []; while (out.length < 3 && l.length) out.push(l.splice(rnd() * l.length | 0, 1)[0]); return out; }
// Something died near you. True when there is something new to choose.
export function grow(ch, n) { const s = ch.season; if (themeOf(s.n) !== 'barnacle') return false; if (rings(ch) >= MOST) { s.itch = 0; return false; } s.itch = Math.min(99999, s.itch + n); if (s.pick || s.itch < need(ch)) return false; s.itch -= need(ch); s.pick = offer(ch); if (!s.pick.length) { delete s.pick; return false; } return true; }
export const seed = m => m.def.boss ? 30 : m.rar === 2 ? 5 : m.rar ? 2 : m.def.part || m.def.treasure ? 0 : 1;
export function take(ch, id) { const s = ch.season; if (!s?.pick?.includes(id) || !canGrow(ch, id)) return false; s.barn[id] = (s.barn[id] || 0) + 1; delete s.pick; return true; }
export const saltFor = ch => 20 + ch.lvl * 14, scrapeCost = ch => 60 + ch.lvl * 40;
export function refuse(ch) { if (!ch.season?.pick) return 0; delete ch.season.pick; ch.salt += saltFor(ch); return saltFor(ch); } // scraped off before it takes hold: there is always somebody who buys them
export function scrape(ch, id) { const s = ch.season; if (!s?.barn[id] || ch.salt < scrapeCost(ch)) return false; ch.salt -= scrapeCost(ch); if (--s.barn[id] < 1) delete s.barn[id]; return true; }

// How it looks from outside: a few to begin with, more as they grow.
export const crusted = ch => !inSeason(ch) ? 0 : themeOf(ch.season.n) === 'odds' ? ch.season.marks ? 10 + Math.min(5, Math.ceil(ch.season.marks / 4)) : 0 : Math.min(8, Math.ceil(rings(ch) / 2));
// ---------- things to do ----------
const t = (ch, k) => ch.tally?.[k] || 0, q = id => ch => ch.quests.includes(id) ? 1 : 0, most = ch => Math.max(0, ...Object.values(ch.season?.barn || {}));
export const PAGES = ['Damp', 'Wet through', 'Under', 'All the way down'];
const OWN = {
  barnacle: [['b3', 'Let three barnacles grow', rings, 3], ['b7', 'Carry seven rings of barnacle', rings, 7], ['ring3', 'Grow a barnacle to three rings', most, 3], ['b14', 'Carry fourteen rings of barnacle', rings, 14]],
  odds: [['w1', 'Win a bet', ch => ch.season?.won || 0, 1], ['m5', 'Have five marks on the slate', ch => ch.season?.top || 0, 5], ['w12', 'Win twelve bets', ch => ch.season?.won || 0, 12], ['m16', 'Have sixteen marks on the slate', ch => ch.season?.top || 0, 16]],
};
// A number in the list is a gap for one of the season's own.
const ALL = [
  ['pinch', 'Kill Old Pinch', q('q1'), 1], ['lv10', 'Reach level 10', ch => ch.lvl, 10], 3, ['job2', 'Finish two bounties', ch => ch.jobN, 2], ['view2', 'Take in two views', ch => ch.sights?.length || 0, 2], ['row20', 'Beat 20 in a row', ch => t(ch, 'streak'), 20],
  ['act1', 'Finish the first act', q('q6'), 1], ['lv24', 'Reach level 24', ch => ch.lvl, 24], 3, ['way', 'Choose a way for a skill', ch => Object.values(ch.hand || {}).filter(h => h.v).length, 1], ['cat3', 'Find three harbour cats', ch => ch.cats.length, 3], ['set5', 'Finish five set pieces', ch => t(ch, 'scene'), 5],
  ['act2', 'Finish the second act', q('q9'), 1], ['lv36', 'Reach level 36', ch => ch.lvl, 36], 3, ['uni8', 'Find eight uniques', ch => ch.found.length, 8], ['loose6', 'See to six loose ends', ch => looseCount(ch), 6], ['watch6', 'Keep the Long Watch for six waves', ch => ch.watch, 6],
  ['act3', 'Finish the third act', q('q12'), 1], ['lv48', 'Reach level 48', ch => ch.lvl, 48], 3, ['deep5', 'Open Sounding 5', ch => ch.deep, 5], ['crab1', 'Win a gold in the Crab Derby', ch => golds(ch.derby), 1], ['kill3k', 'Beat 3,000 creatures', ch => ch.kills, 3000],
];
export const goalsOf = n => GOALS[themeOf(n)], GOALS = Object.fromEntries(Object.keys(OWN).map(k => { const own = [...OWN[k]]; return [k, ALL.map(g => g === 3 ? own.shift() : g).map(([id, text, now, of], i) => ({ id, text, now, of, page: i / 6 | 0 }))]; }));
export const goalsDone = ch => ch.season?.g || [];
// Looked at now and then. What is done stays done, even if the barnacle is scraped off again.
export function checkGoals(ch) { if (!inSeason(ch)) return []; const s = ch.season, have = s.g || [], fresh = goalsOf(s.n).filter(g => !have.includes(g.id) && g.now(ch) >= g.of); if (fresh.length) s.g = [...have, ...fresh.map(g => g.id)]; return fresh; }
// ---------- what that opens, for everybody you have ----------
export const PRIZES = { barnacle: [
  { at: 4, k: 'dye', name: 'Barnacle grey', text: 'A colour for any coat' }, { at: 8, k: 'title', id: 'sb8', name: 'the Encrusted', text: 'A name to go by' }, { at: 12, k: 'hat', id: 'barnacle', name: 'A crown nobody made', text: 'It grew like that' },
  { at: 16, k: 'crust', name: 'Barnacles to keep', text: 'On anybody, only for show' }, { at: 20, k: 'dye', name: 'Winter sea', text: 'Another colour' }, { at: 24, k: 'title', id: 'sb24', name: 'Who Wintered', text: 'A name to go by' },
], odds: [
  { at: 4, k: 'dye', name: 'Slate', text: 'A colour for any coat' }, { at: 8, k: 'title', id: 'so8', name: 'the Unlikely', text: 'A name to go by' }, { at: 12, k: 'hat', id: 'bowler', name: 'His second-best hat', text: 'He says you won it fairly. He does not say it warmly' },
  { at: 16, k: 'crust', v: 2, name: 'Rosettes to keep', text: 'On anybody, only for show' }, { at: 20, k: 'dye', name: 'Paying-out green', text: 'Another colour' }, { at: 24, k: 'title', id: 'so24', name: 'Against All Odds', text: 'A name to go by' },
] };
const int = (v, hi) => Math.max(0, Math.min(hi, Math.floor(+v) || 0));
export function safeSeason(s) {
  if (!s || typeof s !== 'object' || !Number.isInteger(s.n) || s.n < 0 || s.n > 999) return undefined; const o = { n: s.n, barn: {}, itch: int(s.itch, 99999) }; let left = MOST;
  for (const id of BARN_IDS) { const r = s.barn && Object.hasOwn(s.barn, id) ? Math.min(TOP, left, int(s.barn[id], TOP)) : 0; if (r) { o.barn[id] = r; left -= r; } }
  const g = [...new Set(Array.isArray(s.g) ? s.g : [])].filter(id => goalsOf(s.n).some(x => x.id === id)); if (g.length) o.g = g; const p = [...new Set(Array.isArray(s.pick) ? s.pick : [])].filter(id => Object.hasOwn(BARN, id)).slice(0, 3); if (p.length) o.pick = p; if (s.over === 1) o.over = 1; for (const [k, hi] of [['marks', 20], ['top', 20], ['won', 9999]]) if (int(s[k], hi)) o[k] = int(s[k], hi); return o;
}
// The board: one line for each person who wants to be on it.
export const seasonLine = (chars, n) => { const c = chars.filter(c => c.season?.n === n).sort((a, b) => goalsDone(b).length - goalsDone(a).length || b.lvl - a.lvl)[0]; return c ? { n: c.name, c: c.cls, g: goalsDone(c).length, l: c.lvl, d: c.deep } : null; };
export const safeSeasonLine = v => v && typeof v === 'object' && typeof v.n === 'string' && Object.hasOwn(CLASSES, v.c) ? { n: v.n.replace(/[^\p{L}\p{N} '-]/gu, '').slice(0, 16) || 'Nameless', c: v.c, g: int(v.g, GOAL_COUNT), l: Math.max(1, int(v.l, 100)), d: int(v.d, 9999) } : null;
export const byGoals = (a, b) => b.g - a.g || b.l - a.l || b.d - a.d;
