// The passive tree. Laid out as rings; each third of the circle leans toward one attribute.
import { Rng } from './rng.js';
import { growBranches } from './outer.js';

const SMALL = [
  [{ str: 10 }, { life: 14 }, { meleeInc: 10 }, { armourInc: 14 }, { physInc: 9 }, { lifeInc: 4 }, { areaInc: 10 }, { lifeRegen: 2 }],
  [{ dex: 10 }, { projInc: 10 }, { evasionInc: 14 }, { atkSpeed: 4 }, { crit: 14 }, { physInc: 9 }, { move: 3 }, { life: 12 }],
  [{ int: 10 }, { spellInc: 10 }, { wardInc: 14 }, { castSpeed: 4 }, { eleInc: 9 }, { mana: 16 }, { manaRegen: 14 }, { ward: 9 }],
];
const NOTABLE = [
  [['Thick hide', { lifeInc: 10, life: 25 }], ['Rammer', { meleeInc: 28, areaSize: 8 }], ['Dead weight', { armourInc: 40, dr: 3 }], ['Red deck', { leech: 1, physInc: 20 }], ['Long swing', { areaSize: 16, areaInc: 16 }], ['Unsinkable', { lifeRegen: 9, resAll: 6 }], ['Shipbreaker', { physInc: 36, atkSpeed: 4 }], ['Second wind', { flask: 30, lifeKill: 8 }], ['Brawler\'s pace', { atkSpeed: 10, move: 4 }]],
  [['Steady hands', { projInc: 28, crit: 15 }], ['Slick as eels', { evasionInc: 40, move: 4 }], ['Quick loader', { atkSpeed: 12 }], ['Between the ribs', { crit: 50, critMult: 15 }], ['Barbed heads', { physInc: 26, ailment: 20 }], ['Through and through', { pierce: 1, projInc: 14 }], ['Picker', { rarity: 18, lifeKill: 6 }], ['Runner', { move: 9, evasionInc: 15 }], ['Killer instinct', { critMult: 38 }]],
  [['Deep reading', { spellInc: 28, mana: 25 }], ['Pearl skin', { wardInc: 34, ward: 18 }], ['Fast chant', { castSpeed: 12 }], ['Cold blood', { coldInc: 34, ailment: 15 }], ['Storm caller', { stormInc: 34, crit: 20 }], ['Kiln heart', { fireInc: 34, areaInc: 12 }], ['Clear spring', { manaRegen: 50, mana: 30 }], ['Prism', { eleInc: 24, resAll: 8 }], ['Ebb and flow', { cdr: 14, manaKill: 5 }]],
];
export const KEYSTONES = [
  ['Blood tithe', { bloodMagic: 1, lifeInc: 12, moreDmg: 8 }, 'Your skills are paid for in life.'],
  ['Anvil', { noEvade: 1, armourInc: 60, dr: 8 }, 'You will be hit. It will not matter.'],
  ['Last stand', { lowDmg: 40, dr: -5 }, 'Dangerous when cornered.'],
  ['Glass eye', { critMult: 80, crit: 60, lessLife: 18 }, 'See everything. Survive less.'],
  ['Full sail', { move: 12, atkSpeed: 14, armourInc: -40 }, 'Nothing holds you down, or together.'],
  ['Heavy shot', { moreDmg: 24, speed: -20 }, 'Fewer, worse.'],
  ['Even keel', { noCrit: 1, moreDmg: 24 }, 'No luck needed.'],
  ['Hollow vessel', { wardInc: 90, lessLife: 35 }, 'Pour yourself out and be filled.'],
  ['Pearl engine', { wardToDmg: 5, wardInc: 15, manaCost: 20 }, 'What protects you also burns.'],
];
export function buildTree() {
  const rng = new Rng('saltgrave-tree-1');
  const nodes = [], rings = [];
  const counts = [3, 9, 15, 21, 27, 33, 27], radius = [70, 150, 235, 325, 415, 505, 600];
  const used = [0, 1, 2].map(() => 0);
  counts.forEach((n, r) => {
    const ring = [];
    for (let i = 0; i < n; i++) {
      // sector centres sit at 90, 210 and 330 degrees
      const ang = ((i + (r % 2 ? .5 : 0)) / n) * Math.PI * 2 + Math.PI / 2 - (r === 0 ? 0 : Math.PI / n * 0);
      const sector = Math.floor((((ang - Math.PI / 2) / (Math.PI * 2) * 3 + .5) % 3 + 3) % 3);
      const node = { id: nodes.length, r, ang, x: Math.cos(ang) * radius[r], y: Math.sin(ang) * radius[r], sector, kind: 'small', stats: {}, name: '', links: [] };
      if (r === 0) { node.kind = 'start'; node.cls = sector; node.name = ['Breaker', 'Harpooner', 'Tidecaller'][sector]; }
      nodes.push(node); ring.push(node);
    }
    rings.push(ring);
  });
  const link = (a, b) => { if (a !== b && !a.links.includes(b.id)) { a.links.push(b.id); b.links.push(a.id); } };
  for (let r = 1; r < rings.length; r++) for (const n of rings[r]) {
    const near = [...rings[r - 1]].sort((a, b) => Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y));
    link(n, near[0]);
  }
  for (let r = 1; r < rings.length - 1; r++) rings[r].forEach((n, i) => { if (rng.chance(r < 3 ? .8 : .62)) link(n, rings[r][(i + 1) % rings[r].length]); });
  // notables on rings 2, 4, 5; keystones on the rim
  for (const [r, step, off] of [[2, 3, 1], [4, 3, 1], [5, 4, 2]]) rings[r].forEach((n, i) => {
    if (i % step === off && used[n.sector] < NOTABLE[n.sector].length) { const [name, stats] = NOTABLE[n.sector][used[n.sector]++]; Object.assign(n, { kind: 'notable', name, stats }); }
  });
  rings[6].forEach((n, i) => {
    if (i % 3 === 1) { const [name, stats, text] = KEYSTONES[n.sector * 3 + Math.floor((i % 9) / 3)] ; Object.assign(n, { kind: 'keystone', name, stats, text }); }
  });
  for (const n of nodes) if (n.kind === 'small') {
    n.stats = rng.pick(SMALL[n.sector]);
    n.name = 'Small passive';
  }
  // The lamplighter starts in the middle. Added last, so every older node keeps its number.
  const mid = { id: nodes.length, r: 0, ang: 0, x: 0, y: 0, sector: 3, kind: 'start', cls: 3, stats: {}, name: 'Lamplighter', links: [] }; nodes.push(mid); for (const i of [1, 4, 7]) link(mid, rings[1][i]);
  // So does the bellringer, on the way from the Breaker's side to the Tidecaller's.
  const a = Math.PI / 6, bell = { id: nodes.length, r: 0, ang: a, x: Math.cos(a) * 198, y: Math.sin(a) * 198, sector: 4, kind: 'start', cls: 4, stats: {}, name: 'Bellringer', links: [] }; nodes.push(bell);
  const by = [...rings[1], ...rings[2]].sort((p, q) => Math.hypot(p.x - bell.x, p.y - bell.y) - Math.hypot(q.x - bell.x, q.y - bell.y)); for (const n of by.slice(0, 3)) link(bell, n);
  // And the longliner, between the Breaker and the Harpooner.
  const b = Math.PI * 5 / 6, line = { id: nodes.length, r: 0, ang: b, x: Math.cos(b) * 198, y: Math.sin(b) * 198, sector: 5, kind: 'start', cls: 5, stats: {}, name: 'Longliner', links: [] }; nodes.push(line);
  for (const n of [...rings[1], ...rings[2]].sort((p, q) => Math.hypot(p.x - line.x, p.y - line.y) - Math.hypot(q.x - line.x, q.y - line.y)).slice(0, 3)) link(line, n);
  // Eight settings for sea glass, added after everybody: three between the middle rings where there is room, and one beside each great node that asks something of you.
  const free = (x, y) => Math.min(...nodes.map(n => Math.hypot(n.x - x, n.y - y))), put = (x, y) => { const n = { id: nodes.length, r: 0, ang: Math.atan2(y, x), x, y, sector: 6, kind: 'setting', stats: {}, name: 'A setting', links: [] }, near = nodes.filter(q => q.kind === 'small').sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y)).slice(0, 2); nodes.push(n); for (const q of near) link(n, q); };
  for (let i = 0; i < 3; i++) { let best = null; for (let u = -8; u <= 8; u++) for (let v = -2; v <= 2; v++) { const a = Math.PI / 6 + i * Math.PI * 2 / 3 + u * .03, r = 372 + v * 6, x = Math.cos(a) * r, y = Math.sin(a) * r, room = free(x, y); if (!best || room > best.room + .01) best = { x, y, room }; } put(best.x, best.y); }
  for (const name of ['Last stand', 'Glass eye', 'Heavy shot', 'Hollow vessel', 'Pearl engine']) { const k = nodes.find(n => n.name === name); let best = null; for (let a = 0; a < 6.28; a += .1) for (const d of [70, 82, 94]) { const x = k.x + Math.cos(a) * d, y = k.y + Math.sin(a) * d, room = Math.min(66, free(x, y)) - Math.max(0, Math.hypot(x, y) - 612); if (!best || room > best.room + .01) best = { x, y, room }; } put(best.x, best.y); }
  // And after those the dredger, straight up, between the Harpooner and the Tidecaller.
  const up = { id: nodes.length, r: 0, ang: -Math.PI / 2, x: 0, y: -198, sector: 7, kind: 'start', cls: 6, stats: {}, name: 'Dredger', links: [] }; nodes.push(up);
  for (const n of [...rings[1], ...rings[2]].sort((p, q) => Math.hypot(p.x - up.x, p.y - up.y) - Math.hypot(q.x - up.x, q.y - up.y)).slice(0, 3)) link(up, n);
  // The selkie, straight down from the Breaker, where the land runs out.
  const low = { id: nodes.length, r: 0, ang: Math.PI / 2, x: 0, y: 150, sector: 7, kind: 'start', cls: 7, stats: {}, name: 'Selkie', links: [] }; nodes.push(low);
  for (const n of [...rings[1], ...rings[2]].sort((p, q) => Math.hypot(p.x - low.x, p.y - low.y) - Math.hypot(q.x - low.x, q.y - low.y)).slice(0, 3)) link(low, n);
  growBranches(nodes, link);
  // The cardsharp came last and took the only empty chair, between the Harpooner and the Longliner.
  const seat = { id: nodes.length, r: 0, ang: Math.atan2(32, -175), x: -175, y: 32, sector: 5, kind: 'start', cls: 8, stats: {}, name: 'Cardsharp', links: [] }; nodes.push(seat);
  for (const n of [...rings[1], ...rings[2]].sort((p, q) => Math.hypot(p.x - seat.x, p.y - seat.y) - Math.hypot(q.x - seat.x, q.y - seat.y)).slice(0, 3)) link(seat, n);
  growBranches(nodes, link, true);
  // And then the boilermaker, right in the middle, because it is warm there.
  const hob = { id: nodes.length, r: 0, ang: -Math.PI / 2, x: 0, y: -75, sector: 3, kind: 'start', cls: 9, stats: {}, name: 'Boilermaker', links: [] }; nodes.push(hob);
  for (const n of rings[1].slice().sort((p, q) => Math.hypot(p.x - hob.x, p.y - hob.y) - Math.hypot(q.x - hob.x, q.y - hob.y)).slice(0, 3)) link(hob, n);
  growBranches(nodes, link, 2);
  // And the rigger, off to one side, tied on.
  const cleat = { id: nodes.length, r: 0, ang: 2.59, x: -65, y: 40, sector: 1, kind: 'start', cls: 10, stats: {}, name: 'Rigger', links: [] }; nodes.push(cleat);
  for (const n of rings[1].slice().sort((p, q) => Math.hypot(p.x - cleat.x, p.y - cleat.y) - Math.hypot(q.x - cleat.x, q.y - cleat.y)).slice(0, 3)) link(cleat, n);
  growBranches(nodes, link, 3);
  // The kitewright, across from them, where there was room to run.
  const mast = { id: nodes.length, r: 0, ang: Math.atan2(43, 68), x: 68, y: 43, sector: 0, kind: 'start', cls: 11, stats: {}, name: 'Kitewright', links: [] }; nodes.push(mast);
  for (const n of rings[1].slice().sort((p, q) => Math.hypot(p.x - mast.x, p.y - mast.y) - Math.hypot(q.x - mast.x, q.y - mast.y)).slice(0, 3)) link(mast, n);
  growBranches(nodes, link, 4);
  return nodes;
}
export const TREE = buildTree();
export const SETTINGS = TREE.filter(n => n.kind === 'setting').map(n => n.id);
// Everything this near a node, the node itself and the starting places left out.
const spans = new Map();
export function within(at, r) { const k = at + ':' + Math.round(r); let s = spans.get(k); if (!s) spans.set(k, s = new Set(TREE.filter(n => n.id !== at && n.kind !== 'start' && Math.hypot(n.x - TREE[at].x, n.y - TREE[at].y) <= r).map(n => n.id))); return s; }
export const startNode = cls => TREE.find(n => n.kind === 'start' && n.cls === cls).id;
const joined = (set, start) => {
  const seen = new Set([start]), q = [start];
  while (q.length) for (const l of TREE[q.pop()].links) if (set.has(l) && !seen.has(l)) { seen.add(l); q.push(l); }
  return seen;
};
// eyes = the fish eyes that are set, [{ at, r }]: what lies in reach of one needs no way to it, as long as its own setting is held.
// Those hold themselves up and nothing else: the way on still has to start from somewhere joined.
function held(set, start, eyes) {
  const j = joined(set, start), free = new Set(); if (!eyes?.length) return { j, free }; const used = new Set();
  for (let more = true; more;) { more = false; for (const e of eyes) if (!used.has(e.at) && set.has(e.at) && (j.has(e.at) || free.has(e.at))) { used.add(e.at); for (const n of within(e.at, e.r)) free.add(n); more = true; } } return { j, free };
}
export function canTake(taken, start, id, eyes) {
  if (taken.includes(id) || !TREE[id] || TREE[id].kind === 'start') return false; if (!eyes?.length) return TREE[id].links.some(l => l === start || taken.includes(l));
  const { j, free } = held(new Set(taken), start, eyes); return free.has(id) || TREE[id].links.some(l => j.has(l));
}
// What is left of the tree once everything with nothing to hold on to has dropped off.
export function rooted(taken, start, eyes) { const { j, free } = held(new Set(taken), start, eyes); return taken.filter(x => j.has(x) || free.has(x)); }
export function canRefund(taken, start, id, eyes) {
  if (!taken.includes(id)) return false; const rest = taken.filter(x => x !== id); return rooted(rest, start, eyes).length === rest.length;
}
// Shortest set of nodes to buy to reach id, so one tap can fill a whole path.
export function pathTo(taken, start, id, eyes) {
  const has = new Set([start, ...taken]); if (has.has(id)) return []; const { j, free } = held(new Set(taken), start, eyes); if (free.has(id)) return [id];
  const prev = new Map([...j].map(x => [x, null])), q = [...j];
  while (q.length) {
    const n = q.shift();
    if (n === id) { const out = []; for (let x = id; !j.has(x); x = prev.get(x)) out.unshift(x); return out.filter(x => !has.has(x)); }
    for (const l of TREE[n].links) if (!prev.has(l) && TREE[l].kind !== 'start') { prev.set(l, n); q.push(l); }
  }
  return null;
}
