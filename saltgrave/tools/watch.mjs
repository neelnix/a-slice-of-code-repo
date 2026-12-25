// How long do bots last in the Long Watch? node tools/watch.mjs <class> <zones finished first> <runs> [players]
import { Bot, playthrough } from './bot.mjs';
import { MemoryHub, soloRoom } from '../public/js/net/transports.js';
const [cls = 'breaker', done = '4', runs = '3', players = '1'] = process.argv.slice(2), zones = ['flats', 'wreck', 'chapel', 'crypt', 'foundry', 'throne', 'shelf', 'glass', 'brink', 'drain', 'works', 'above', 'raft', 'post', 'farquay', 'reeds', 'orchard', 'spring', 'pier', 'hotel', 'sands', 'halt', 'fallow', 'house', 'paper', 'dragons', 'blank', 'luggage', 'attic', 'well', 'thatnight', 'flit', 'wentin'].slice(0, +done), out = [];
for (let r = 0; r < +runs; r++) {
  const hub = new MemoryHub({}), bots = Array.from({ length: +players }, (_, i) => { const b = new Bot(cls, +players > 1 ? hub.join('r') : soloRoom(), { name: 'B' + i }); return b; });
  for (const b of bots) for (const z of zones) { b.w.enter(z); b.tune(); for (let t = 0; t < 1200 && !(b.w.bossDead && [...b.w.mobs.values()].filter(m => !m.dead).length < 25); t += .05) b.step(.05); }
  for (const b of bots) b.w.enter('quay'); const id = 'watch' + Math.max(8, bots[0].ch.lvl), lvl = bots[0].ch.lvl, d0 = bots.reduce((n, b) => n + b.ch.deaths, 0); let t = 0;
  for (const b of bots) { b.w.enter(id); for (let i = 0; i < 20; i++) for (const o of bots) o.step(.05); }
  while (t < 2400 && bots[0].w.watch?.phase !== 'over') { for (const b of bots) b.step(.05); t += .05; }
  out.push({ lvl, wave: bots[0].w.watch.wave, seen: bots.map(b => b.w.watch?.wave).join('/'), mins: +(t / 60).toFixed(1), deaths: bots.reduce((n, b) => n + b.ch.deaths, 0) - d0, after: bots[0].ch.lvl });
}
console.log(cls, 'after', done, 'zones, players', players, JSON.stringify(out));
