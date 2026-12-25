// Bots seeing people home: node tools/lane.mjs [level] [class] [walks]
import { borrow } from '../public/js/core/lend.js'; import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { WHO } from '../public/js/core/escort.js'; import { Bot } from './bot.mjs';
const [lvl = '32', cls = 'breaker', n = '6'] = process.argv.slice(2);
for (let i = 0; i < +n; i++) {
  const ch = await borrow(cls, 'Bot', +lvl > 45 ? 2 : 1); ch.lvl = Math.max(ch.lvl, +lvl); ch.tips = { walk: 1 }; const w = new World(ch, soloRoom()); w.enter(`lane.${String(lvl).padStart(2, '0')}.${i % 6}${i % 3}`); const q = w.lane, bot = new Bot(cls); bot.ch = ch; bot.w = w; bot.tune(); let t = 0, boss = 0, was = '', log = [];
  while (q.phase !== 'won' && t < 900) { bot.step(.05); t += .05; if (q.phase === 'boss') boss += .05; const k = q.phase + q.n; if (k !== was) { was = k; log.push(`${q.phase === 'stop' ? q.stop.k : q.phase}@${Math.round(t)}:${q.have}`); } }
  console.log(`${cls} ${lvl} lane ${i % 6} ${WHO[i % 3].id} ${q.phase} ${Math.round(t)}s, kept ${q.have}, boss ${Math.round(boss)}s, drowned ${ch.deaths} | ${log.join(' ')}`);
}
