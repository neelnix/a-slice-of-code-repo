// The passive tree. Laid out as rings; each third of the circle leans toward one attribute.
import { Rng } from './rng.js';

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
  ['Heavy shot', { moreDmg: 28, atkSpeed: -16 }, 'Fewer, worse.'],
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
  return nodes;
}
export const TREE = buildTree();
export const startNode = cls => TREE.find(n => n.kind === 'start' && n.cls === cls).id;
const joined = (set, start) => {
  const seen = new Set([start]), q = [start];
  while (q.length) for (const l of TREE[q.pop()].links) if (set.has(l) && !seen.has(l)) { seen.add(l); q.push(l); }
  return seen;
};
export function canTake(taken, start, id) {
  if (taken.includes(id) || !TREE[id] || TREE[id].kind === 'start') return false;
  return TREE[id].links.some(l => l === start || taken.includes(l));
}
export function canRefund(taken, start, id) {
  if (!taken.includes(id)) return false;
  const rest = new Set(taken.filter(x => x !== id));
  return joined(rest, start).size === rest.size + 1;
}
// Shortest set of nodes to buy to reach id, so one tap can fill a whole path.
export function pathTo(taken, start, id) {
  const own = new Set([start, ...taken]);
  if (own.has(id)) return [];
  const prev = new Map([...own].map(x => [x, null])), q = [...own];
  while (q.length) {
    const n = q.shift();
    if (n === id) { const out = []; for (let x = id; !own.has(x); x = prev.get(x)) out.unshift(x); return out; }
    for (const l of TREE[n].links) if (!prev.has(l) && TREE[l].kind !== 'start') { prev.set(l, n); q.push(l); }
  }
  return null;
}
