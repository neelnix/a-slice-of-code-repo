// Bots beat the story, then go back to the same bosses three more times. What does being remembered cost? node tools/rematch.mjs [runs] [class]
import { playthrough } from './bot.mjs';
const runs = +process.argv[2] || 1, only = process.argv[3], Z = ['flats', 'wreck', 'chapel', 'crypt', 'foundry', 'throne', 'shelf', 'glass', 'brink', 'drain', 'works', 'above', 'raft', 'post', 'farquay', 'reeds', 'orchard', 'spring', 'pier', 'hotel', 'sands', 'halt', 'fallow', 'house', 'paper', 'dragons', 'blank', 'luggage', 'attic', 'well', 'thatnight', 'flit', 'wentin'];
for (const cls of only ? [only] : ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter']) for (const zone of ['throne', 'above', 'spring']) {
  const secs = [[], [], [], []], deaths = [0, 0, 0, 0]; let el = {};
  for (let i = 0; i < runs; i++) { const road = Z.slice(0, Z.indexOf(zone)); const list = [...road, zone, 'quay', zone, 'quay', zone, 'quay', zone].filter(z => z !== 'quay'), keep = {}, rows = playthrough(cls, { zones: list, keep }); rows.slice(road.length).forEach((r, k) => { secs[k].push(r.boss === 'dead' ? r.bossSecs : 999); deaths[k] += r.deaths; }); const f = Object.values(keep.bot.ch.foes || {}).at(-1); el = f; }
  console.log(cls.padEnd(12), zone.padEnd(8), 'boss seconds, 1st to 4th meeting:', secs.map(l => l.sort((a, b) => a - b).join('/') || '-').join('  '), ' deaths', deaths.join(' '), ' it knows', JSON.stringify(el));
}
