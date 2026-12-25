// Bots down the side of the Penny Falls: node tools/slot.mjs [class|all] [runs] [places played first]. Where it ends, how long each lot took, how often they drown.
import { playthrough } from './bot.mjs';
const only = process.argv[2], runs = +process.argv[3] || 2, zones = ['flats', 'wreck', 'chapel', 'crypt', 'foundry', 'throne', 'shelf', 'glass', 'brink', 'drain', 'works', 'above', 'raft', 'post', 'farquay', 'reeds', 'orchard', 'spring', 'pier', 'hotel', 'sands', 'halt', 'fallow', 'house', 'paper', 'dragons', 'blank', 'luggage', 'attic', 'well', 'thatnight', 'flit', 'wentin'].slice(0, +process.argv[4] || 9);
for (const cls of only && only !== 'all' ? [only] : ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter']) for (let i = 0; i < runs; i++) {
  const keep = {}; playthrough(cls, { zones, keep }); const b = keep.bot, w = b.w; b.tune(); w.enter('slot' + Math.max(8, b.ch.lvl)); const v = w.last, d0 = b.ch.deaths, at = []; let t = 0, n = -1;
  while (t < 900 && v.phase !== 'won') { b.step(.05); t += .05; if (v.n !== n) { n = v.n; at.push(`${Math.round(t)}s/${b.ch.deaths - d0}`); } }
  console.log(cls.padEnd(12), 'level', b.ch.lvl, v.phase === 'won' ? 'WON' : `stuck in ${v.phase} ${v.n + 1}, ${v.todo} left`, Math.round(t) + 's', 'deaths', b.ch.deaths - d0, 'lots (time/deaths)', at.join(' '));
}
