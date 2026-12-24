// Heroes on their own, from a standing start: how far they get when nobody touches anything. They wear and learn what a sensible player would have between places.
// node tools/ownway.mjs [class|all] [first place] [how many] [runs]
import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { borrow } from '../public/js/core/lend.js'; import { ownWay } from '../public/js/core/ownway.js'; import { CLASSES, ZONE_ORDER } from '../public/js/core/data.js'; import { Bot } from './bot.mjs';
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : Object.keys(CLASSES), first = process.argv[3] || 'flats', many = +process.argv[4] || 3, runs = +process.argv[5] || 1;
for (const cls of only) for (let r = 0; r < runs; r++) {
  const b = new Bot(cls); let ch = b.ch, w = b.w; if (ZONE_ORDER.indexOf(first) > 21) { ch = await borrow(cls, 'A', 2); w = new World(ch, soloRoom()); } else if (ZONE_ORDER.indexOf(first) > 9) { ch = await borrow(cls, 'A', 1); w = new World(ch, soloRoom()); } b.ch = ch; b.w = w; w.crewT = 1e9; w.ownFree = true; const out = []; w.enter(first);
  for (let i = 0; i < many; i++) { b.tune(); const id = w.zone.id, z = w.zone, d0 = ch.deaths; let t = 0, end = null, opened = 0; while (t < 900 && !end) { const q = ownWay(w, .05); w.tick(.05); w.fx.length = 0; t += .05; if (q?.stop) end = q.stop; else if (q?.use) { if (q.use.k === 'exit') end = 'on'; else { w.interact(q.use); opened++; } } if (w.ch.bag.length > 30) b.tune(); } out.push(`${id} ${Math.round(t)}s ${end || 'STILL THERE'} ${ch.deaths - d0}d ${opened}c`); if (end !== 'on') break; const n = z.def.next; if (!n || n === 'quay') break; w.enter(n); }
  console.log(cls.padEnd(12), out.join(' | '));
}
