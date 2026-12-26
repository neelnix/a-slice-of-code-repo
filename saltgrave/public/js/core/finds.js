// Things to come across off the main path: harbour cats, one hiding in each place of the story,
// stones that sing, a pedlar who sells out of half a boat, and spots marked on torn maps.
// Where they are is part of the zone. What you have found is your own: friends each find theirs.
import { goDown } from './under.js';
import { Rng, hash } from './rng.js';
import { ZONES, ZONE_ORDER, RUNES, CURRENCY } from './data.js';
import { makeItem, rollLoot, itemName } from './items.js';
import { BAG, findUnique } from './character.js';
import { mysteryCost } from './jobs.js';
import { KEEPS, takeKeep, wantKeep } from './pen.js';

// coat, belly, markings (0 none, 1 stripes, 2 patches, 3 socks), eyes
export const CATS = [
  { z: 'flats', name: 'Crumb', col: ['#e8dcc4', '#fffaf0', 0, '#5f8f5a'], line: 'Crumb leans on your leg. Salt everywhere.' },
  { z: 'wreck', name: 'Bosun', col: ['#4b4f55', '#e9edf0', 3, '#e6b84a'], line: 'Bosun inspects your boots and finds them wanting.' },
  { z: 'chapel', name: 'Vesper', col: ['#23272e', '#23272e', 0, '#8fd8f2'], line: 'Vesper hums the ninth verse. You are fairly sure of it.' },
  { z: 'crypt', name: 'Kelpie', col: ['#6f7f56', '#c7cfa4', 1, '#ffd65a'], line: 'Kelpie has something green in her mouth and will not discuss it.' },
  { z: 'foundry', name: 'Clinker', col: ['#c8642f', '#f6d9b0', 1, '#3f7d6a'], line: 'Clinker is as warm as a loaf.' },
  { z: 'throne', name: 'Duchess', col: ['#f3ead2', '#ffffff', 2, '#b06ad8'], line: 'Duchess allows it. Once.' },
  { z: 'shelf', name: 'Drizzle', col: ['#7f93a6', '#dfe9f0', 1, '#e6b84a'], line: 'Drizzle has never once been dry and does not see the problem.' },
  { z: 'glass', name: 'Shard', col: ['#b9d6d8', '#f1fbfb', 0, '#e5705a'], line: 'You can nearly see through Shard. She can see right through you.' },
  { z: 'brink', name: 'Ledge', col: ['#5a4334', '#d8b48a', 2, '#6fcf9a'], line: 'Ledge pushes a cup off the pier and watches it fall.' },
  { z: 'drain', name: 'Plug', col: ['#9a6b45', '#e9cba6', 3, '#7fb2ff'], line: 'Plug sits on the one thing you needed.' },
  { z: 'works', name: 'Cog', col: ['#8a5f2c', '#f3c66b', 1, '#aef3ee'], line: 'Cog purrs at exactly sixty to the minute.' },
  { z: 'above', name: 'Comet', col: ['#2f3a63', '#cfd8ff', 2, '#ffe9a8'], line: 'Comet looks up a lot. So do you, now.' },
  { z: 'raft', name: 'Flotsam', col: ['#a9794f', '#f1dfc3', 2, '#7fc7d9'], line: 'Flotsam has been aboard forty boats and paid on none.' },
  { z: 'post', name: 'Postage', col: ['#efe6cf', '#ffffff', 1, '#c9403a'], line: 'Postage sits on whatever you were about to read.' },
  { z: 'farquay', name: 'Echo', col: ['#59627c', '#c8d2ee', 3, '#ffe9a8'], line: 'Echo looks exactly like a cat you had once. You never had a cat.' },
  { z: 'reeds', name: 'Sedge', col: ['#8a7a4a', '#d9cf9a', 1, '#9fd65a'], line: 'Sedge once caught a frog, and thought better of it.' },
  { z: 'orchard', name: 'Pippin', col: ['#d8703a', '#fbe3c4', 2, '#7dbb5c'], line: 'Pippin only likes the apples that roll.' },
  { z: 'spring', name: 'Button', col: ['#f4f8fb', '#ffffff', 3, '#6fa8ff'], line: 'Button is white all over. It was days before anybody noticed Button.' },
  { z: 'pier', name: 'Tuppence', col: ['#c9a27a', '#f7ead2', 2, '#f0a03c'], line: 'Tuppence has been in the prize machine since Thursday, on purpose.' },
  { z: 'hotel', name: 'Room Service', col: ['#2f3240', '#f4f1e6', 1, '#e8c25a'], line: 'Room Service comes when you ring. Room Service also comes when you do not.' },
  { z: 'sands', name: 'Sandy', col: ['#e6c684', '#fbf1d8', 3, '#5aa7d8'], line: 'Sandy was asleep under the only parasol that worked.' },
  { z: 'halt', name: 'Day Return', col: ['#4a5060', '#f4f1e6', 1, '#e8c25a'], line: 'Day Return was in the waiting room, waiting.' },
  { z: 'fallow', name: 'Conkers', col: ['#a8562c', '#f3e0c4', 2, '#7fb06a'], line: 'Conkers had made a bed in the leaves and did not wish to be raked.' },
  { z: 'house', name: 'Marmalade', col: ['#e08a3c', '#fbe3c0', 3, '#6fae7a'], line: 'Marmalade has lived here all along, and remembers exactly what she looked like.' },
  { z: 'paper', name: 'Crease', col: ['#e9dcc0', '#ffffff', 2, '#3f8f9c'], line: 'Crease was asleep on the exact bit you wanted to look at.' },
  { z: 'dragons', name: 'Gryphon', col: ['#b98f4a', '#f0dfae', 1, '#8fb85a'], line: 'Gryphon has been drawn with too many toes and has never complained.' },
  { z: 'blank', name: 'Smudge', col: ['#8b9098', '#fbfaf4', 3, '#f0b43a'], line: 'Smudge was not on the page yesterday. Somebody walked through wet ink.' },
  { z: 'luggage', name: 'Fragile', col: ['#a8794f', '#f1dfc3', 3, '#e8c25a'], line: 'Fragile was asleep in a hatbox marked FRAGILE. She is not.' },
  { z: 'attic', name: 'Moth', col: ['#7d7484', '#ece6da', 2, '#d9a441'], line: 'Moth has knocked something over up there every night for years. This is what it was.' },
  { z: 'well', name: 'Wishbone', col: ['#3f5f6a', '#d9f0ee', 1, '#f0b878'], line: 'Somebody wished for a cat. They got Wishbone, who has not forgiven them for the well.' },
  { z: 'thatnight', name: 'Midnight', col: ['#2a2a38', '#4a4a5e', 0, '#ffd98a'], line: 'Midnight saw the whole thing from a wall. Midnight has never brought it up.' },
  { z: 'flit', name: 'Kettle', col: ['#9a9ea4', '#e8ecee', 2, '#e0b84e'], line: 'So that is where it was. She was asleep in it.' },
  { z: 'wentin', name: 'Boots', col: ['#3f5a6a', '#f4f8fa', 2, '#7fd4e8'], line: 'Boots is dry all over, except the feet.' },
];
export const catHere = z => CATS.findIndex(c => c.z === (z.def.base || z.id));
export const safeCats = v => [...new Set(Array.isArray(v) ? v : [])].filter(i => Number.isInteger(i) && i >= 0 && i < CATS.length);
export const safeMap = v => typeof v === 'string' && ZONES[v] && !ZONES[v].town && v !== 'maw' ? v : null;
// Where they sit once they live at the harbour.
const HOME = [[13.6, 18.6], [9.4, 12.6], [20.6, 11.6], [16.4, 24.4], [21.4, 18.6], [8.6, 15.6], [13.5, 6.6], [15.9, 14.5], [22.4, 14.4], [10.6, 20.6], [21.4, 9.4], [4.6, 15.6], [7.7, 10.4], [12.6, 16.5], [19.3, 15.7], [12.2, 13.4], [16, 20.4], [17.6, 11.8], [19.4, 20.2], [10.4, 8.6], [22.6, 15.6], [14.8, 10.4], [20, 8], [18.8, 12.2], [13.5, 24.2], [15.9, 7.2], [18, 21.5], [16.8, 18.5], [8.7, 19.7], [24.9, 15.2], [6.8, 13.8], [16.6, 4.2], [16.6, 26.2]];
export const homeCats = ch => ch.cats.filter(i => i !== ch.pet).map(i => ({ k: 'cat', i, home: true, x: HOME[i][0], y: HOME[i][1] }));

const RING = [[2, 0], [0, 2], [-2, 0], [0, -2]];
// Uses its own dice, so the rest of the zone comes out exactly as it did before there were finds.
export function placeFinds(z, def, seed, tiles) {
  z.finds = []; if (def.watch || def.gen === 'arena' || !tiles.length) return; const rng = new Rng(`finds:${z.id}:${seed}`), far = (x, y, o, d) => Math.hypot(x - o.x, y - o.y) >= d, clear = (x, y, d) => far(x, y, z.spawn, 12) && far(x, y, z.bossAt, 10) && [...z.chests, ...z.shrines, ...z.finds, ...(z.treasure ? [z.treasure] : [])].every(o => far(x, y, o, d));
  const spot = (ok, score, n = 60) => { let best = null, bs = -1; for (let i = 0; i < n; i++) { const c = rng.pick(tiles), x = c % z.w + .5, y = ((c / z.w) | 0) + .5; if (!z.free(x, y, .4) || !clear(x, y, 5) || !ok(x, y)) continue; const s = score ? score(x, y) : 1; if (s > bs) { bs = s; best = { x, y }; } if (!score) break; } return best; };
  const reach = z.flood(z.spawn.x, z.spawn.y), on = (x, y) => reach[(x | 0) + (y | 0) * z.w] >= 0;
  const add = (k, p, more) => p && z.finds.push({ id: z.finds.length, k, ...p, ...more });
  if (catHere(z) >= 0) add('cat', spot(on, (x, y) => Math.min(Math.hypot(x - z.spawn.x, y - z.spawn.y), Math.hypot(x - z.bossAt.x, y - z.bossAt.y) * 1.4)), { i: catHere(z) });
  add('dig', spot(on));
  if (def.chart?.includes('S') || rng.chance(def.lvl > 2 ? .34 : 0)) add('stones', spot((x, y) => on(x, y) && [[0, 0], ...RING, [1, 1], [-1, 1], [1, -1], [-1, -1], [3, 0], [0, 3], [3, 1], [1, 3], [2, 2], [3, 3], [4, 1], [1, 4]].every(([i, j]) => z.free(x + i, y + j, .45)), null, def.chart?.includes('S') ? 2500 : 60), { song: Array.from({ length: 4 + (def.lvl > 15 ? 1 : 0) }, () => rng.int(0, 3)) });
  if (def.chart?.includes('P') || rng.chance(def.lvl > 3 ? .24 : 0)) add('pedlar', spot(on, null, 400));
  { const i = KEEPS.findIndex(k => k.z === z.id); if (i >= 0) { let best = null, bs = -1e9; /* never missing: the best of many, a little way off the start */ for (let k = 0; k < 400; k++) { const c = rng.pick(tiles), x = c % z.w + .5, y = (c / z.w | 0) + .5; if (!z.free(x, y, .5) || !on(x, y)) continue; const near = Math.min(9, ...[...z.chests, ...z.shrines, ...z.finds, z.bossAt].map(o => Math.hypot(x - o.x, y - o.y))), v = -Math.abs(Math.hypot(x - z.spawn.x, y - z.spawn.y) - 24) - (near < 4 ? 40 : 0) - (z.free(x + 1, y + 1, .4) ? 0 : 9); if (v > bs) { bs = v; best = { x, y }; } } add('keep', best, { i }); } }
}
export const stoneAt = (f, i) => ({ x: f.x + RING[i][0], y: f.y + RING[i][1] });

// What the button would do here, if anything.
export function findNear(w) {
  const { me, ch } = w, d = (x, y) => Math.hypot(me.x - x, me.y - y);
  for (const f of w.zone.finds || []) {
    if (f.done || d(f.x, f.y) > 4) continue;
    if (f.k === 'cat' && (f.home || !ch.cats.includes(f.i)) && d(f.x, f.y) < 1.5) return { k: 'find', f, label: f.home ? `Pet ${CATS[f.i].name}` : 'Pick up the cat' };
    if (f.k === 'dig' && ch.map === (w.zone.def.base || w.zone.id) && d(f.x, f.y) < 1.5) return { k: 'find', f, label: 'Dig here' };
    if (f.k === 'keep' && wantKeep(ch, f.i) && d(f.x, f.y) < 1.6) return { k: 'find', f, label: KEEPS[f.i].name };
    if (f.k === 'hatch' && d(f.x, f.y) < 1.6) return { k: 'find', f, label: f.shell ? 'Go inside' : 'Climb down' };
    if (f.k === 'pedlar' && d(f.x, f.y) < 1.9) return { k: 'pedlar', f, label: 'See what he has' };
    if (f.k === 'stones') { if (d(f.x, f.y) < .95) return { k: 'find', f, label: f.heard ? 'Hear it again' : 'Listen to the stones' }; if (f.heard && !(f.play > w.time)) for (let i = 0; i < 4; i++) { const s = stoneAt(f, i); if (d(s.x, s.y) < 1.05) return { k: 'find', f, i, label: 'Strike this stone' }; } }
  }
  return null;
}
const STEP = .55;
export function useFind(w, { f, i }) {
  const ch = w.ch, fx = (...a) => w.fx.push(...a); if (f.k === 'hatch') return goDown(w, f);
  if (f.k === 'keep') { if (!takeKeep(ch, f.i)) return; f.done = true; fx({ t: 'pop', x: f.x, y: f.y, el: 'heal', r: .8 }, { t: 'sfx', k: 'quest' }, { t: 'save' }, { t: 'keep', i: f.i }); w.xp(16 * w.zone.def.lvl ** 1.5 + 20, w.zone.def.lvl); w.drop([{ k: 'item', item: makeItem({ lvl: Math.max(w.zone.def.lvl, ch.lvl), rar: 2 }) }, { k: 'salt', n: 30 + ch.lvl * 14 }], f.x, f.y); return; }
  if (f.k === 'cat') {
    fx({ t: 'sfx', k: 'meow' }); if (f.home) { w.say(CATS[f.i].line, 'chat'); if (ch.pet === undefined && !ch.sketch?.pet) { ch.pet = f.i; w.zone.finds = homeCats(ch); fx({ t: 'save' }); w.say(`${CATS[f.i].name} comes along. The Logbook has the others`, 'good'); } return; }
    ch.cats.push(f.i); f.done = true; const n = ch.cats.length; fx({ t: 'pop', x: f.x, y: f.y, el: 'heal', r: .8 }, { t: 'sfx', k: 'quest' }, { t: 'save' }); if (ch.pet === undefined && !ch.sketch?.pet) { ch.pet = f.i; w.say(`${CATS[f.i].name} comes along with you, and fetches salt and glass. ${n} of ${CATS.length} cats`, 'good'); } else w.say(`${CATS[f.i].name} trots off home to the harbour. ${n} of ${CATS.length} cats`, 'good');
    w.xp(18 * w.zone.def.lvl ** 1.5 + 20, w.zone.def.lvl); if (n === 12 || n === CATS.length) w.drop([{ k: 'item', item: makeItem({ lvl: Math.max(20, ch.lvl), rar: 3, unique: 'ninelives' }) }], f.x, f.y); return;
  }
  if (f.k === 'dig') {
    ch.map = null; f.done = true; const lvl = Math.max(w.zone.def.lvl, ch.lvl), at = { x: f.x, y: f.y }; fx({ t: 'ring', x: f.x, y: f.y, r: 1.6, el: 'phys', heavy: true }, { t: 'sfx', k: 'chest' }, { t: 'sfx', k: 'unique' }, { t: 'save' }); w.say('Somebody meant to come back for this', 'good');
    for (const rank of [2, 2, 1]) w.drop(rollLoot({ lvl, rank, rarity: w.st.rarity + 60, bonus: 60 }), at.x, at.y); if (Math.random() < .25) w.drop([{ k: 'item', item: makeItem({ lvl, rar: 3 }) }], at.x, at.y); return;
  }
  if (f.k !== 'stones') return;
  if (i === undefined) { f.heard = true; f.at = 0; f.play = w.time + .3 + f.song.length * STEP; f.song.forEach((s, k) => w.after(.3 + k * STEP, () => ring(w, f, s))); return; }
  ring(w, f, i); if (f.song[f.at] !== i) { f.at = 0; f.heard = false; w.after(.25, () => fx({ t: 'sfx', k: 'curse' })); return w.say('The stones go quiet. Listen again', 'bad'); }
  if (++f.at < f.song.length) return; f.done = true; const lvl = w.zone.def.lvl + 2; w.after(.35, () => { fx({ t: 'ring', x: f.x, y: f.y, r: 3.2, el: 'heal' }, { t: 'sfx', k: 'shrine' }); w.say('The stones remember the rest of it', 'good'); w.xp(22 * lvl ** 1.5 + 30, lvl); for (const rank of [2, 2]) w.drop(rollLoot({ lvl, rank, rarity: w.st.rarity, bonus: 40 }), f.x, f.y); });
}
function ring(w, f, i) { const s = stoneAt(f, i); f.lit = i; f.litT = w.time; w.fx.push({ t: 'sfx', k: 'stone' + i }, { t: 'ring', x: s.x, y: s.y, r: .9, el: ['fire', 'heal', 'cold', 'storm'][i] }); }
// Small things that go on by themselves: a cat that calls when you are close.
export function stepFinds(w) {
  for (const f of w.zone.finds || []) if (f.k === 'hatch' && !f.shell && !w.ch.tips.hatch && Math.hypot(w.me.x - f.x, w.me.y - f.y) < 5) { w.ch.tips.hatch = 1; w.say('A hatch, standing open. One small room, one odd rule', 'good'); } else if (f.k === 'cat' && !f.home && !f.done && !w.ch.cats.includes(f.i)) { const d = Math.hypot(w.me.x - f.x, w.me.y - f.y); if (d < 10 && w.time > (f.next || 0)) { f.next = w.time + 5; f.call = w.time; w.fx.push({ t: 'sfx', k: d < 6 ? 'meow' : 'mew' }); } }
}
// Rare monsters and bosses sometimes carry half a map. One at a time.
export function maybeMap(w, m, sure) {
  const ch = w.ch; if (ch.map || w.watch || !sure && Math.random() > (m.def.boss ? .3 : m.rar === 2 ? .07 : 0)) return false; const at = ch.open.filter(safeMap).slice(-6); if (!at.length) return false;
  ch.map = at[Math.random() * at.length | 0]; w.say(`A torn map. The cross is in ${ZONES[ch.map].name.replace(/^The /, 'the ')}`, 'good'); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' }); return true;
}

// ---------- the pedlar ----------
export function pedlarDeals(w, f) {
  if (f.deals) return f.deals; const ch = w.ch, lvl = Math.max(w.zone.def.lvl, Math.min(ch.lvl, w.zone.def.lvl + 6)), rnd = n => Math.random() * n | 0, all = [];
  const it = makeItem({ lvl, rar: 2 }), un = makeItem({ lvl, rar: 3 }), rune = Object.keys(RUNES).filter(r => !ch.runes[r])[0] ? Object.keys(RUNES).filter(r => !ch.runes[r])[rnd(Object.keys(RUNES).filter(r => !ch.runes[r]).length)] : null, cur = Object.keys(CURRENCY)[rnd(Object.keys(CURRENCY).length)];
  all.push({ k: 'item', item: un, name: itemName(un), text: '"Do not ask who it was."', cost: mysteryCost(ch) * 9 }, { k: 'item', item: it, name: itemName(it), text: '"Hardly drowned at all."', cost: mysteryCost(ch) * 3 });
  if (rune) all.push({ k: 'rune', id: rune, name: `Rune: ${RUNES[rune].name}`, text: `${RUNES[rune].desc} You do not have this one.`, cost: 50 + ch.lvl * 22 }); else all.push({ k: 'cur', id: cur, n: 4, name: `Four of ${CURRENCY[cur].name.toLowerCase()}`, text: CURRENCY[cur].desc, cost: 60 + ch.lvl * 14 });
  if (!ch.map) all.push({ k: 'map', name: 'Half a map', text: '"The other half is just sea."', cost: 40 + ch.lvl * 16 }); return f.deals = all;
}
export function buyDeal(w, f, n) {
  const ch = w.ch, d = pedlarDeals(w, f)[n]; if (!d || d.sold || ch.salt < d.cost) return 'no'; if (d.k === 'item' && ch.bag.length >= BAG) return 'full'; if (d.k === 'map' && ch.map) return 'no';
  ch.salt -= d.cost; d.sold = true; if (d.k === 'item') { ch.bag.push(d.item); findUnique(ch, d.item); } else if (d.k === 'rune') ch.runes[d.id] = Math.min(10, (ch.runes[d.id] || 0) + 1); else if (d.k === 'cur') ch.cur[d.id] = (ch.cur[d.id] || 0) + d.n;
  else { const at = ch.open.filter(safeMap).slice(-6); ch.map = at[Math.random() * at.length | 0]; } return 'ok';
}
