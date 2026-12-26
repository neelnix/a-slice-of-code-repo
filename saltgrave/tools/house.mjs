// Bots at Number Nine: node tools/house.mjs [level] [class] [dinners]
import { borrow } from '../public/js/core/lend.js'; import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { Bot } from './bot.mjs';
const [lvl = '32', cls = 'breaker', n = '6'] = process.argv.slice(2);
for (let i = 0; i < +n; i++) {
  const ch = await borrow(cls, 'Bot', +lvl > 45 ? 2 : 1); ch.lvl = Math.max(ch.lvl, +lvl); ch.tips = { house: 1 }; const w = new World(ch, soloRoom()); w.enter(`house.${String(lvl).padStart(2, '0')}.${i % 8}`); const q = w.house, bot = new Bot(cls); bot.ch = ch; bot.w = w; bot.tune(); let t = 0, boss = 0, was = 0; const log = [];
  while (q.phase !== 'won' && t < 1200) { bot.step(.05); t += .05; if (q.phase === 'boss') boss += .05; if (q.sat !== was) { was = q.sat; log.push(`${was}@${Math.round(t)}`); } }
  console.log(`${cls} ${lvl} plan ${i % 8} ${q.phase} ${Math.round(t)}s, ${q.n} slides, boss ${Math.round(boss)}s, drowned ${ch.deaths} | ${log.join(' ')}`);
}
