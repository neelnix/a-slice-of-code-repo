// Bots against all six of the Second Chance: node tools/last.mjs [class|all] [runs] [places played first]. Where it ends, how long, how often they drown.
import { playthrough } from './bot.mjs'; import { CREW_IDS } from '../public/js/core/crew.js';
const only = process.argv[2], runs = +process.argv[3] || 2, zones = ['flats', 'wreck', 'chapel', 'crypt', 'foundry', 'throne', 'shelf', 'glass', 'brink', 'drain', 'works', 'above', 'raft', 'post', 'farquay', 'reeds', 'orchard', 'spring', 'pier', 'hotel', 'sands', 'halt', 'fallow', 'house', 'paper', 'dragons', 'blank', 'luggage', 'attic', 'well', 'thatnight', 'flit', 'wentin'].slice(0, +process.argv[4] || 9);
for (const cls of only && only !== 'all' ? [only] : ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter']) for (let i = 0; i < runs; i++) {
  const keep = {}; playthrough(cls, { zones, keep }); const b = keep.bot, w = b.w; b.tune(); b.ch.crew = Object.fromEntries(CREW_IDS.map(k => [k, 3])); delete b.ch.last; w.enter('last' + Math.max(12, b.ch.lvl)); const v = w.last, d0 = b.ch.deaths, at = []; let t = 0, n = 0, dead = 0;
  while (t < 600 && v.phase !== 'won') { b.step(.05); t += .05; if (v.n !== n) { n = v.n; at.push(`${Math.round(t)}s/${b.ch.deaths - d0}`); } }
  console.log(cls.padEnd(12), 'level', b.ch.lvl, v.phase === 'won' ? 'WON' : `stuck in round ${v.n + 1}`, Math.round(t) + 's', 'deaths', b.ch.deaths - d0, 'rounds (time/deaths)', at.join(' '));
}
