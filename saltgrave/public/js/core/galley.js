// The Long Table: a galley off the pier. Creatures leave things worth eating, any three go in the pot, and a good
// meal goes out with you for twenty minutes. Nobody tells you the recipes. Friends in the room can share what you cook,
// and everyone who has fought, eaten or been picked up beside you gets a mug on the wall.
import { CLASSES } from './data.js';
export const GALLEY = { name: 'The Long Table', town: true, galley: true, lvl: 1, set: 'galley', next: null, prev: 'quay', blurb: 'Sit anywhere.' };
export const HATCH = { x: 16.7, y: 21 }; // where it comes out on the pier
export const FOODS = {
  claw: { name: 'Crab claw', from: ['flats', 'shelf'] }, egg: { name: 'Gull egg', from: ['flats', 'wreck'] }, beef: { name: 'Salt beef', from: ['wreck', 'raft'] },
  wine: { name: 'Chapel wine', from: ['chapel', 'crypt'] }, kelp: { name: 'Kelp', from: ['crypt', 'shelf', 'drain'] }, pepper: { name: 'Foundry pepper', from: ['foundry', 'works'] },
  salt: { name: 'Pink salt', from: ['chapel', 'glass', 'foundry'] }, roe: { name: 'Jelly roe', from: ['throne', 'glass', 'brink'] }, butter: { name: 'Engine butter', from: ['works', 'drain', 'throne'] },
  cheese: { name: 'Moon cheese', from: ['above', 'farquay'] }, biscuit: { name: 'Ship\'s biscuit', from: ['raft', 'post', 'brink'] }, shroom: { name: 'Frogcap', from: ['reeds', 'spring', 'post'] }, honey: { name: 'Smoke honey', from: ['orchard', 'farquay', 'spring'] },
  cone: { name: 'Ninety-nine', from: ['sands', 'pier'] }, rock: { name: 'Stick of rock', from: ['pier', 'hotel'] },
  plum: { name: 'Plum', from: ['house', 'fallow'] }, chestnut: { name: 'Chestnut', from: ['fallow', 'halt'] },
  lemon: { name: 'Lemon', from: ['paper', 'dragons'] }, ink: { name: 'Squid ink', from: ['blank', 'dragons'] }, humbug: { name: 'Pocket humbug', from: ['luggage', 'attic'] }, cress: { name: 'Watercress', from: ['well', 'spring'] }, cocoa: { name: 'Tin of cocoa', from: ['thatnight', 'flit'] }, samphire: { name: 'Samphire', from: ['wentin', 'flit'] },
};
export const FOOD_IDS = Object.keys(FOODS);
const D = (id, name, of, stats, text, hint) => ({ id, name, of: of.split(' ').sort(), stats, text, hint });
export const DISHES = [
  D('cakes', 'Crab cakes', 'claw claw egg', { life: 30, lifeInc: 12 }, 'Mostly crab. The rest is courage.', 'Two of the same claw, and something to hold it together'),
  D('gunner', 'Gunner\'s breakfast', 'egg egg beef', { speed: 10 }, 'Eaten standing up, by people about to be deaf.', 'Two eggs and whatever the ship had left'),
  D('stew', 'Widow\'s stew', 'beef kelp wine', { dr: 8, lifeRegen: 4 }, 'She makes it for one and there is always enough.', 'Something from the wreck, the crypt and the altar'),
  D('devil', 'Devilled crab', 'claw egg pepper', { asFire: 12 }, 'It bit back once. Now you do.', 'Crab, egg, and a trip to the foundry'),
  D('soup', 'Kelp soup, again', 'kelp kelp kelp', { resAll: 14, regenPct: .6 }, 'It is good for you. That is the best that can be said.', 'The gaoler serves only this'),
  D('mulled', 'Mulled wine', 'pepper wine wine', { resCold: 25, manaRegen: 40, manaInc: 15 }, 'The Bishop would not approve. The Bishop is not here.', 'More wine than sense, and some heat'),
  D('cured', 'Cured beef', 'beef beef salt', { armourInc: 40, dr: 4 }, 'You could also wear it.', 'Twice the beef, and what keeps it'),
  D('caviar', 'The Bishop\'s caviar', 'roe salt wine', { rarity: 30 }, 'Tastes of other people\'s money.', 'Eggs that were never a gull\'s, with everything a chapel has'),
  D('omelette', 'Storm omelette', 'butter egg roe', { crit: 25, critMult: 30 }, 'Fold once. Stand back.', 'Two kinds of egg and something from an engine'),
  D('hardtack', 'Hardtack surprise', 'biscuit biscuit butter', { thornsLife: 8, lifeInc: 10 }, 'The surprise is that you still have teeth.', 'Two biscuits, greased'),
  D('toast', 'Moon on toast', 'biscuit butter cheese', { xpInc: 20 }, 'You feel you have learned something.', 'She is best on a ship\'s biscuit'),
  D('fondue', 'Low-tide fondue', 'cheese cheese wine', { cdr: 15, manaKill: 6 }, 'Whoever drops their bread sings.', 'Two pieces of the Moon, melted in something holy'),
  D('chowder', 'Everybody chowder', 'claw kelp roe', { areaSize: 14, areaInc: 25 }, 'One tide, one onion, everybody you can find.', 'All of the Weeping Shelf in one pot, nearly'),
  D('ham', 'Honeyed beef', 'beef honey pepper', { moreDmg: 10 }, 'Corrie had three plates and then fought a wave.', 'Sweet, hot, and off the wreck'),
  D('fry', 'Frogcap fry', 'butter shroom shroom', { move: 12, evasionInc: 35 }, 'Jumps in the pan. Then jumps in you.', 'Two hats from the reeds, fried'),
  D('cake', 'Harbour cake', 'butter egg honey', { all: 25, xpInc: 8 }, 'Tam has had some. Tam has had most of it.', 'What you would bake for a birthday, given an engine'),
  D('tea', 'Orchard tea', 'honey shroom wine', { leech: 1, flask: 40 }, 'The Beekeeper says two minutes. She means four.', 'Three things steeped: bees, frogs and priests'),
  D('pie', 'Stargazer pie', 'cheese egg roe', { bossDmg: 22 }, 'It looks up at you. It looks up at everything.', 'The sky, a gull and a jelly under one crust'),
  D('sundae', 'The thirty-first', 'cone cone honey', { resFire: 25, move: 10, lifeInc: 10 }, 'You have to eat it before it is over.', 'Two of something that melts, and something that never goes off'),
  D('hightea', 'High tea at the Grand', 'biscuit butter rock', { cdr: 12, all: 22 }, 'Little finger out. Watch the trunk.', 'What they serve on a pier, a raft and an engine, cut into triangles'),
  D('crumble', 'Ida\'s plum crumble', 'biscuit butter plum', { lifeInc: 16, regenPct: .8 }, 'It says "plenty" where it ought to say how much.', 'A fruit with a stone in it, something off a raft, and something slippery'),
  D('hotnuts', 'Hot chestnuts', 'chestnut chestnut pepper', { resCold: 25, asFire: 10, speed: 5 }, 'Mind. They are hot. You will not mind. Nobody ever does.', 'Two from under the leaves, and something with fire in it'),
  D('blackrice', 'Black supper', 'claw ink pepper', { crit: 30, critMult: 25, all: 8 }, 'Do not smile at anybody until you have had some water.', 'Something with pincers, something with fire in it, and something off a pen'),
  D('lemontart', 'Lemon tart', 'butter egg lemon', { speed: 7, manaRegen: 35, resStorm: 20 }, 'She drew a picture of it first. It came out exactly the same.', 'What a cake starts with, and something sharp from the edge of the map'),
  D('humbugs', 'Humbug brittle', 'butter honey humbug', { move: 8, speed: 5, xpInc: 12 }, 'There is a bit of coat in it. Nobody minds.', 'What the bees left, something off an engine, and what was in the lining'),
  D('cressoup', 'Cress sandwiches', 'biscuit butter cress', { regenPct: 1, resAll: 12, dr: 4 }, 'Cut in triangles, by somebody who was thinking about something else.', 'Something hard, something to spread, and something green from where it is wet'),
  D('panofcocoa', 'Cocoa, in a pan', 'butter honey cocoa', { resCold: 30, regenPct: 1.2, life: 60 }, 'It has a skin on it. That is how you know that somebody made it for you.', 'Two things for a cold night, and the tin from the back of the cupboard'),
  D('sixoclock', 'Supper at six', 'egg biscuit samphire', { all: 20, resAll: 12, move: 6 }, 'It was only ever this. It was always going to be this.', 'An egg, something to put it on, and something green that has been under the sea'),
];
export const dishById = Object.fromEntries(DISHES.map(d => [d.id, d]));
const PLAIN = { id: 'plain', name: 'Something in a bowl', of: [], stats: { life: 25, lifeRegen: 2 }, text: 'It is hot. It is finished. Nobody asks.' };
export const mealOf = id => id === 'plain' ? PLAIN : Object.hasOwn(dishById, id) ? dishById[id] : null;
export const MEAL = 1200, HELD = 99, MUGS = 12, SHARE = .1, FULL = 3;
const int = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || a)), key = a => [...a].sort().join(' ');
// ---------- what is saved ----------
export function safeLarder(v) { const o = {}; for (const k of FOOD_IDS) if (v?.[k] > 0) o[k] = int(v[k], 1, HELD); return Object.keys(o).length ? o : undefined; }
export const safeMenu = v => { const l = DISHES.map(d => d.id).filter(k => Array.isArray(v) && v.includes(k)); return l.length ? l : undefined; };
export const safeMeal = m => m && mealOf(m.id) && m.left > 0 ? { id: m.id, left: Math.min(MEAL, +m.left), g: int(m.g, 0, FULL) } : undefined;
export function safeMugs(v) { const l = []; for (const m of Array.isArray(v) ? v : []) { if (!m || typeof m !== 'object' || !Object.hasOwn(CLASSES, m.c) || l.length >= MUGS) continue; const n = String(m.n || '').replace(/[^\p{L}\p{N} '_-]/gu, '').trim().slice(0, 16); if (!n || l.some(o => o.n === n && o.c === m.c)) continue; l.push({ n, c: m.c, b: int(m.b, 0, 9999), m: int(m.m, 0, 9999), u: int(m.u, 0, 9999) }); } return l.length ? l : undefined; }
// ---------- finding things ----------
export const foodsIn = set => FOOD_IDS.filter(k => FOODS[k].from.includes(set));
const wild = d => !d.town && !d.race && !d.fall && !d.ring && !d.whale && !d.sail && !d.last && !d.watch;
export function forage(w, m, rnd = Math.random) {
  const ch = w.ch; if (m.add || w.me.dead || !wild(w.zone.def) || !ch.quests.length) return; const first = !ch.larder && !ch.menu; if (rnd() > (m.def.boss ? 1 : first ? .2 : [.035, .09, .28][m.rar] ?? 0)) return;
  const l = foodsIn(w.zone.def.set); if (!l.length) return; w.drop([{ k: 'food', id: l[Math.floor(rnd() * l.length)] }], m.x, m.y);
}
export function gainFood(w, id) { if (!FOODS[id]) return; const ch = w.ch, l = ch.larder ||= {}; l[id] = Math.min(HELD, (l[id] || 0) + 1); w.fx.push({ t: 'got', text: FOODS[id].name, food: true }); if (!ch.tips.food) { ch.tips.food = 1; w.say('That looks cookable. Try the galley, on the pier', 'good'); } }
export const held = ch => FOOD_IDS.reduce((n, k) => n + (ch.larder?.[k] || 0), 0);
export const canCook = (ch, pot) => pot.length === 3 && FOOD_IDS.every(k => pot.filter(p => p === k).length <= (ch.larder?.[k] || 0));
// ---------- cooking ----------
export const dishFor = pot => DISHES.find(d => key(d.of) === key(pot)) || null;
// How many of the three belong together in some dish you have not found. Said out loud when a pot comes to nothing.
export function nearly(ch, pot) { let best = 0; for (const d of DISHES) if (!ch.menu?.includes(d.id)) { const left = [...d.of]; let n = 0; for (const p of pot) { const i = left.indexOf(p); if (i >= 0) { left.splice(i, 1); n++; } } best = Math.max(best, n); } return best; }
export function cook(w, pot) {
  const ch = w.ch; if (!canCook(ch, pot)) return null; for (const k of pot) if (!--ch.larder[k]) delete ch.larder[k]; if (!Object.keys(ch.larder).length) delete ch.larder;
  const d = dishFor(pot), fresh = !!d && !ch.menu?.includes(d.id), close = d ? 0 : nearly(ch, pot); if (!ch.menu) ch.menu = []; if (fresh) ch.menu.push(d.id); eat(w, (d || PLAIN).id, w.zone.def.galley ? guests(w).length : 0); if (w.zone.def.galley) { w.send(['ml', (d || PLAIN).id]); for (const p of guests(w)) mug(ch, p, 'm'); }
  w.fx.push({ t: 'save' }); return { d: d || PLAIN, fresh, close };
}
const guests = w => w.inZone().filter(p => p.fresh);
export function eat(w, id, n = 0) { if (!mealOf(id)) return; w.ch.meal = { id, left: MEAL, g: Math.min(FULL, n) }; w.refresh(); w.fx.push({ t: 'sfx', k: 'drink' }, { t: 'ring', x: w.me.x, y: w.me.y, r: 1.6, el: 'heal' }); }
export function heardMeal(w, p, id) { if (!w.zone.def.galley || !mealOf(id)) return; w.served = { id, name: p.name, from: p.id, t: w.time }; w.say(`${p.name} has made ${mealOf(id).name.toLowerCase()}, and there is some for you`, 'good'); w.fx.push({ t: 'sfx', k: 'ping' }); }
export function takeShare(w) { const s = w.served; if (!s) return; w.served = null; const p = w.peers.get(s.from); eat(w, s.id, guests(w).length); if (p) mug(w.ch, p, 'm'); w.fx.push({ t: 'save' }); }
const works = d => !d.fall && !d.race && !d.ring;
export const mealStats = w => { const m = w.ch.meal; if (!m || !w.zone || !works(w.zone.def)) return []; const k = 1 + m.g * SHARE; return [{ stats: Object.fromEntries(Object.entries(mealOf(m.id).stats).map(([s, v]) => [s, Math.round(v * k * 10) / 10])) }]; };
export function stepMeal(w, dt) { const m = w.ch.meal; if (!m || w.zone.def.town || !works(w.zone.def) || w.me.dead) return; m.left -= dt; if (m.left > 0) return; delete w.ch.meal; w.refresh(); w.say(`${mealOf(m.id).name} has worn off`); }
// ---------- mugs ----------
export function mug(ch, p, what) { if (!p?.name || p.sc || !CLASSES[p.cls]) return; const l = ch.mugs ||= []; let m = l.find(o => o.n === p.name && o.c === p.cls); if (!m) { m = { n: p.name, c: p.cls, b: 0, m: 0, u: 0 }; if (l.length >= MUGS) l.splice(l.reduce((a, o, i) => o.b + o.m + o.u < l[a].b + l[a].m + l[a].u ? i : a, 0), 1); l.push(m); } m[what] = Math.min(9999, m[what] + 1); }
export const shared = ch => (ch.mugs || []).reduce((n, m) => n + m.m, 0);
// ---------- the room ----------
export const SEATED = [
  { q: 'q3', who: 'Wick', look: { coat: '#33475f', trim: '#ffe2a3', skin: '#8a5a3c' }, say: ['Sit. It is only getting colder.', 'I do the washing up. That is the arrangement.', 'Three things in the pot. Never four. We do not talk about four.'] },
  { q: 'q6', who: 'Odile', look: { coat: '#a8572f', trim: '#f0d9a6', skin: '#b97f58' }, say: ['If it is pink, it is salt. If it moves, it is fresh.', 'Somebody has written all of this down. Nobody can read it.', 'I sell better food than this. I do not eat it, though.'] },
  { q: 'q12', who: 'Pell', look: { coat: '#3f7d6a', trim: '#e9d7a0', skin: '#d8a27c' }, say: ['First boat back, last to the table.', 'My nan put an egg in everything. She was mostly right.', 'Is that the same soup?'] },
  { q: 'q15', who: 'Corrie', look: { coat: '#b5503c', trim: '#f3ead2', skin: '#a96f4b' }, say: ['Eleven months of biscuit. Pass me anything else.', 'You can put butter on a biscuit. You can put cheese on that.'] },
  { q: 'q18', who: 'Ness', look: { coat: '#6a9a4f', trim: '#ffe2c4', skin: '#e0a884' }, say: ['Frogcaps want butter. Everybody knows that.', 'Honey, wine and patience. I forget the third thing. It was not patience.'] },
  { q: 'q21', who: 'Dot', look: { coat: '#c98a5c', trim: '#f5efdf', skin: '#e3b28e' }, say: ['Somebody else made the tea. I do not know what to do with my hands.', 'Two ice creams and the honey, dear. Quick, before it goes.'] },
  { q: 'q24', who: 'Perrin', look: { coat: '#2c3a5c', trim: '#e8c25a', skin: '#c98e66' }, say: ['I have not sat facing this way before.', 'Plums, biscuit, butter. It says so on the card. The rest of the card is a drawing of a spoon.', 'Is this seat taken? It is a habit. I know it is not.'] },
  { q: 'q27', who: 'Wren', look: { coat: '#3f6f8c', trim: '#f6f0de', skin: '#e3b48e' }, say: ['I have drawn this table. I never got to sit at it.', 'It is only ink. Yes, in the food as well. Try it.', 'Butter, an egg, a lemon. I could draw you how, but it is quicker to do it.'] },
  { q: 'q30', who: 'Mr Tagg', look: { coat: '#4a5a4a', trim: '#e8c98a', skin: '#d9a982' }, say: ['Somebody has left this chair. No? You are quite sure? Then I shall sit in it.', 'One spoon. Bent. I have written it down, and then I have crossed it out again.', 'Cress on a biscuit, with butter. I found the recipe in a coat. I found the coat on a hook.'] },
  { q: 'q33', who: 'Joan', look: { coat: '#e8ecee', trim: '#5f8fb0', skin: '#b87a52' }, say: ['I will not stop. Well. I will stop for a minute.', 'Is that my milk? It is. It has gone into something very nice.', 'There is a puddle under that empty chair. Nobody has said anything, so I shan\'t.'] },
];
export const seated = ch => SEATED.filter(s => ch.quests.includes(s.q));
export function makeGalley(z, ch, FLOOR, WALL, POOL) {
  z.tide = true; z.def = GALLEY; z.seed = 0; const W = 20, H = 15; for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) z.set(x, y, x === 0 || y === 0 ? WALL : x < W && y < H ? FLOOR : 0);
  z.spawn = { x: 10, y: 12.6 }; z.exit = null; z.props = []; z.lights = [{ x: 4.4, y: 2.8, r: 5.5, k: 'glow2' }, { x: 7.5, y: 7.5, r: 4.6, k: 'lamp0' }, { x: 13, y: 7.5, r: 4.6, k: 'lamp0' }, { x: 16.5, y: 2.6, r: 4, k: 'lamp0' }, { x: 10, y: 13, r: 4, k: 'lamp0' }];
  for (let x = 5; x < 16; x++) { z.props.push({ k: 'longtable', x: x + .5, y: 7.5, v: (x === 5 ? 1 : x === 15 ? 2 : 0) + 4 * (x % 4) }); z.set(x, 7, POOL); if (x % 2 && x < 15) for (const y of [6.35, 8.65]) z.props.push({ k: 'stool', x: x + 1, y, v: 0 }); }
  z.props.push({ k: 'crate', x: 1.6, y: 6.5, v: 0 }, { k: 'crate', x: 1.6, y: 8.2, v: 2 }, { k: 'barrel', x: 1.6, y: 10, v: 0 }); for (const p of z.props) if (p.k === 'crate' || p.k === 'barrel') z.set(p.x, p.y, POOL);
  z.npcs = [{ k: 'stove', name: 'The pot', x: 4.5, y: 1.7 }, { k: 'mugs', name: ch.mugs?.length ? `Mugs on the wall, ${ch.mugs.length}` : 'Hooks for mugs', x: 15.5, y: 1.4, l: (ch.mugs || []).map(m => m.c) }, { k: 'stairs', name: 'Back to the pier', to: 'quay', x: 10, y: 14.3 }];
  for (const [x, y] of [[4, 1], [5, 1], [14, 1], [15, 1], [16, 1]]) z.set(x, y, POOL);
  seated(ch).forEach((s, i) => { const [x, y] = [[8, 5.9], [12, 5.9], [14, 9.1], [6, 9.1], [10, 5.9], [16, 5.9], [12, 9.1], [8, 9.1], [16, 9.1], [18, 5.9]][i]; z.npcs.push({ k: 'eater', name: s.who, x, y, look: s.look, who: 20 + SEATED.indexOf(s), i: SEATED.indexOf(s) }); z.set(x, y, POOL); });
  z.area = 200; return z;
}
export const chat = (i, n) => { const s = SEATED[i]; return s ? `${s.who}: ${s.say[n % s.say.length]}` : ''; };
