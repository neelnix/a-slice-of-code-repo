// Bots at the Long Table: node tools/dine.mjs [class|all] [size 0-2] [runs] [places played first]. How far they get, how long, how many napkins.
import { playthrough } from './bot.mjs'; import { dineId, invite } from '../public/js/core/dine.js';
const only = process.argv[2], size = +(process.argv[3] ?? 1), runs = +process.argv[4] || 2, zones = ['flats', 'wreck', 'chapel', 'crypt', 'foundry', 'throne', 'shelf', 'glass', 'brink', 'drain', 'works', 'above', 'raft', 'post', 'farquay', 'reeds', 'orchard', 'spring', 'pier', 'hotel', 'sands', 'halt', 'fallow', 'house', 'paper', 'dragons', 'blank', 'luggage', 'attic', 'well'].slice(0, +process.argv[5] || 9);
for (const cls of only && only !== 'all' ? [only] : ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter']) for (let i = 0; i < runs; i++) {
  const keep = {}; playthrough(cls, { zones, keep }); const b = keep.bot, w = b.w; b.tune(); const l = invite(b.ch, size, 'day' + i); if (!l) { console.log(cls, 'not enough guests'); continue; } w.enter(dineId(b.ch.lvl, l)); const v = w.last, at = []; let t = 0, n = 0;
  while (t < 1500 && v.phase !== 'won' && w.last === v) { b.step(.05); t += .05; if (v.choice && v.t < 8) v.pick(v.choice.at(-1) === 'napkin' ? 'napkin' : v.choice[0]); if (v.n !== n) { n = v.n; at.push(`${Math.round(t)}s/${v.used}`); } }
  console.log(cls.padEnd(12), 'level', b.ch.lvl, v.phase === 'won' ? 'WON' : `out in course ${v.n + 1} of ${v.list.length} (${v.cast.join(', ')})`, Math.round(t) + 's', 'napkins', v.used, at.join(' '));
}
