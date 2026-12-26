// Bots down the Blue Hole: node tools/dive.mjs [level] [class] [dives] [how deep they want to go]
import { borrow } from '../public/js/core/lend.js'; import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { diveId } from '../public/js/core/dive.js'; import { Bot } from './bot.mjs';
const [lvl = '20', cls = 'breaker', n = '6', want = '3'] = process.argv.slice(2);
for (let i = 0; i < +n; i++) {
  const ch = await borrow(cls, 'Bot', +lvl > 45 ? 2 : 1); ch.lvl = Math.max(ch.lvl, +lvl); ch.tips = new Proxy({}, { get: () => 1 }); const w = new World(ch, soloRoom()); w.enter(diveId(ch, 1, 'bot' + i)); const bot = new Bot(cls); bot.ch = ch; bot.w = w; bot.want = +want; bot.tune(); let t = 0, vents = 0; const log = [];
  let q = w.dive, at = 0; while (w.dive && t < 900) { bot.step(.05); t += .05; if (w.dive && w.dive !== q) { log.push(`${q.d}:${Math.round(t - at)}s ${q.took.size}/${q.things.length} air ${Math.round(w.dive.air)}`); q = w.dive; at = t; } if (q.at) vents += .05; }
  const l = ch.dive?.last; console.log(`${cls} ${ch.lvl} ${l ? l.out ? 'UP' : 'HAULED' : 'STUCK'} from ${q.d} after ${Math.round(t)}s, worth ${l?.v} (${l?.l.length} things), ${l?.s} salt, breathing ${Math.round(vents)}s, deaths ${ch.deaths || 0} | ${log.join(' | ')}`);
}
