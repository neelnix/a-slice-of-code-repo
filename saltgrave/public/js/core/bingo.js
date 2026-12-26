// The bingo card: sixteen things to do, a new card every Monday, the same for everybody who can do the same things. A line pays, and there are ten of them.
// Every square is something the game already counts. The card only remembers what the count was when it was dealt.
import { Rng, clamp } from './rng.js'; import { MONSTERS } from './data.js'; import { weekOf } from './company.js'; import { makeItem, rollLoot } from './items.js';
export const BINGO_AFTER = 1, SIDE = 4, CELLS = 16; const t = (ch, k) => ch.tally?.[k] || 0, sum = o => Object.values(o || {}).reduce((n, v) => n + (typeof v === 'number' ? v : v?.n || 0), 0), BOSSES = Object.keys(MONSTERS).filter(k => MONSTERS[k].boss);
// key: [short name, what to do, what is counted, how many, quests before it can turn up, where to go]
const D = k => ['show', 'map', 'dares:' + k];
export const SQUARES = {
  games: ['Harbour Games', 'Play the Harbour Games to the end', ch => ch.games?.n, 1, 2, ['show', 'games']], hide: ['Found you', 'Find five people in Lost Property', ch => ch.hide?.f, 5, 2, ['show', 'hide']], leak: ['Seven aboard', 'Get to the end of a crossing in The Leak', ch => ch.leak?.n, 1, 3, ['show', 'leak']],
  wet: ['It is a horse', 'Name three drawings at Wet Chalk', ch => ch.wet?.g, 3, 1, ['show', 'wet']], fuse: ['Steady hands', 'Make an old mine safe', ch => ch.fuse?.w, 1, 1, ['show', 'fuse']], dice: ['Liar', 'Catch three lies at the Anchor', ch => ch.dice?.lie, 3, 2, D('dice')], luck: ['Pot Luck', 'Win a go at Pot Luck', ch => ch.luck?.w, 1, 2, D('luck')],
  tug: ['Heave', 'Win a Tug', ch => ch.tug?.w, 1, 5, D('tug')], ball: ['Two in the net', 'Score two goals at Buoyball', ch => ch.ball?.g, 2, 3, D('ball')], golf: ['Nine holes', 'Go round the Promenade Nine', ch => ch.golf?.n, 1, 15, D('golf')], villain: ['The other side', 'As a boss, put three heroes on the floor', ch => ch.villain?.out, 3, 6, D('villain')],
  derby: ['First crab home', 'Win a race in the Crab Derby', ch => ch.derby?.w, 1, 4, D('derby')], shoal: ['Little fishes', 'Send home 500 of the little fishes', ch => ch.shoal?.all, 500, 3, D('shoal')], dive: ['A long breath', 'Go down the Blue Hole and come up again', ch => ch.dive?.n, 1, 4, D('dive')], walk: ['See them home', 'See somebody home in the dark', ch => ch.walks?.n, 1, 4, D('walk')],
  nine: ['Dinner is served', 'Get everybody to the table at Number Nine', ch => ch.house?.n, 1, 6, D('nine')], stage: ['Curtain up', 'Play a night at the Drowned Playhouse', ch => ch.play?.n, 1, 6, D('stage')], mail: ['Stop that train', 'Bring the Night Mail to a stop', ch => ch.nightmail?.n, 1, 6, D('mail')], quilt: ['Patchwork', 'Walk a Patchwork to the end', ch => ch.quilt?.w, 1, 5, D('quilt')],
  bank: ['Quiet feet', 'Carry something out of the Countinghouse', ch => ch.bank?.n, 1, 7, D('bank')], line: ['Boom', 'Dig up ten things in the Low Field', ch => ch.line?.n, 10, 5, D('line')], red: ['Red Hour', 'Open two clams in the Red Hour', ch => ch.red?.o, 2, 4, D('red')], gates: ['Three Gates', 'Open the Three Gates', ch => ch.gates?.n, 1, 12, D('gates')],
  sale: ['Going, going', 'Carry off a lot from the Dead Man\'s Sale', ch => ch.sale?.l, 1, 2, ['show', 'sale']],
  sketch: ['Own work', 'Beat something that was drawn in the sketchbook', ch => ch.sketch?.w, 1, 1, ['show', 'sketch']],
  quiz: ['Clever', 'Give eight right answers at Quiz Night', ch => ch.quiz?.r, 8, 1, ['show', 'quiz']],
  kills: ['Busy', 'Beat 250 creatures', ch => ch.kills, 250, 1], bosses: ['Three big ones', 'Beat three bosses, any three', ch => BOSSES.reduce((n, k) => n + (ch.book?.[k] || 0), 0), 3, 1], jobs: ['For a living', 'Finish two bounties', ch => ch.jobN, 2, 1], smash: ['Clumsy', 'Break fifty things', ch => t(ch, 'smash'), 50, 1], topple: ['Timber', 'Put two bosses off balance', ch => t(ch, 'topple'), 2, 1],
  grudge: ['Nothing personal', 'Settle a grudge', ch => t(ch, 'grudge'), 1, 3], calls: ['Quiet, please', 'Stop three callers before the note comes out', ch => t(ch, 'calls'), 3, 2], ground: ['Mind the puddle', 'Set off the ground under somebody, five times', ch => t(ch, 'ground'), 5, 2], scene: ['Small works', 'Finish two set pieces: bells, lost boys, sluices, winches, embers', ch => t(ch, 'scene'), 2, 2],
  under: ['Mind the step', 'Finish a room under the floor', ch => sum(ch.under), 1, 3], arcade: ['Ring the bell', 'Ring the bell in the Penny Arcade', ch => ch.arcade?.rung, 1, 2], drown: ['It counts', 'Drown. That is all. Drown once', ch => ch.deaths, 1, 1], ride: ['Giddy up', 'Ride Cartwright for 300 paces', ch => t(ch, 'ride'), 300, 5],
};
export const LINES = [...[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => r * 4 + c)), ...[0, 1, 2, 3].map(c => [0, 1, 2, 3].map(r => r * 4 + c)), [0, 5, 10, 15], [3, 6, 9, 12]];
const now = (ch, k) => Math.floor(+SQUARES[k][2](ch) || 0), fits = (ch, k) => ch.quests.length >= SQUARES[k][4] && !(k === 'drown' && ch.one);
/** The week shuffles all of them, and yours are the first sixteen you can do. */
export const dealt = (ch, week) => { const l = new Rng('bingo' + week).shuffle(Object.keys(SQUARES)).filter(k => fits(ch, k)).slice(0, CELLS); return l.length === CELLS ? l : null; };
export const bingoOpen = ch => ch.quests.length >= BINGO_AFTER && !!(ch.bingo || dealt(ch, 0));
export const got = (ch, i) => { const b = ch.bingo; return b.d >> i & 1 ? SQUARES[b.k[i]][3] : clamp(now(ch, b.k[i]) - b.b[i], 0, SQUARES[b.k[i]][3]); };
export const linesOf = d => LINES.filter(l => l.every(i => d >> i & 1)), squares = d => { let n = 0; for (let i = 0; i < CELLS; i++) n += d >> i & 1; return n; };
export function fresh(ch, week = weekOf()) { const k = dealt(ch, week); if (!k) return null; const o = ch.bingo; return ch.bingo = { w: week, k, b: k.map(q => now(ch, q)), d: 0, l: 0, n: o?.n || 0, f: o?.f || 0 }; }
export const linePay = ch => 80 + ch.lvl * 30;
/** Looked at every few seconds. Says what is new, and pays for the lines. */
export function checkBingo(w, week = weekOf()) {
  const ch = w.ch; if (ch.quests.length < BINGO_AFTER) return null; if (!ch.bingo || ch.bingo.w !== week) { const was = ch.bingo; if (!fresh(ch, week)) return null; if (was) w.say('There is a new bingo card', 'good'); w.fx.push({ t: 'save' }); return null; }
  const b = ch.bingo, had = linesOf(b.d).length, news = []; for (let i = 0; i < CELLS; i++) if (!(b.d >> i & 1) && got(ch, i) >= SQUARES[b.k[i]][3]) { b.d |= 1 << i; news.push(i); } if (!news.length) return null;
  const more = linesOf(b.d).length - had, full = squares(b.d) === CELLS; w.say(news.length > 1 ? `${news.length} squares on the bingo card` : `On the bingo card: ${SQUARES[b.k[news[0]]][0]}`, 'good'); w.fx.push({ t: 'sfx', k: more ? 'unique' : 'pin' }, { t: 'save' });
  if (more > 0) { b.l += more; b.n += more; const pay = linePay(ch) * more; ch.salt += pay; for (let i = 0; i < more; i++) for (const g of rollLoot({ lvl: ch.lvl, rank: 1, rarity: w.st.rarity, bonus: 40 }).slice(0, 2)) if (!w.pickup(g, true) && g.k === 'item') w.drop([g], w.me.x, w.me.y); w.after(.9, () => w.say(`${more > 1 ? `${more} lines` : 'Bingo! A line'}. ${pay.toLocaleString('en')} salt and a little something`, 'good')); }
  if (full) { b.f++; const g = { k: 'item', item: makeItem({ lvl: Math.max(12, ch.lvl), rar: 3 }) }; if (!w.pickup(g, true)) w.drop([g], w.me.x, w.me.y); ch.cur.chaos = (ch.cur.chaos || 0) + 5; w.after(2.4, () => w.say('Every square on the card. That is a unique, and five black pearls', 'good')); } return { news, more, full };
}
export function safeBingo(v) {
  if (!v || typeof v !== 'object' || !Array.isArray(v.k) || v.k.length !== CELLS || new Set(v.k).size !== CELLS || !v.k.every(k => typeof k === 'string' && Object.hasOwn(SQUARES, k)) || !Array.isArray(v.b) || v.b.length !== CELLS) return undefined;
  const int = (q, m = 1e9) => clamp(Math.floor(+q) || 0, 0, m); return { w: int(v.w), k: [...v.k], b: v.b.map(q => int(q)), d: int(v.d, 65535), l: int(v.l, 10), n: int(v.n), f: int(v.f) };
}
