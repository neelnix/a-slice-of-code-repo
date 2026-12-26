// Bots on the Night Mail: node tools/nightmail.mjs [level] [class] [nights] [rush]
import { borrow } from '../public/js/core/lend.js'; import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { lateText } from '../public/js/core/nightmail.js'; import { Bot } from './bot.mjs';
const [lvl = '32', cls = 'breaker', n = '4', rush = ''] = process.argv.slice(2);
for (let i = 0; i < +n; i++) {
  const ch = await borrow(cls, 'Bot', +lvl > 45 ? 2 : 1); ch.lvl = Math.max(ch.lvl, +lvl); ch.tips = { mail: 1 }; const w = new World(ch, soloRoom()); w.enter(`mail.${String(lvl).padStart(2, '0')}.${i % 8}`); const q = w.train, bot = new Bot(cls); bot.ch = ch; bot.w = w; bot.rush = !!rush; bot.tune(); let t = 0, boss = 0, cut = 0; const log = [];
  while (q.phase !== 'won' && t < 900) { bot.step(.05); t += .05; if (q.phase === 'boss') boss += .05; if (q.cut !== cut) { cut = q.cut; log.push(`${q.cars[cut - 1].k}@${Math.round(t)}`); } }
  console.log(`${cls} ${lvl} table ${i % 8} ${q.phase} ${Math.round(t)}s, ${lateText(q.phase === 'won' ? q.shown : q.late)}, stars ${ch.nightmail?.best || 0}, sacks ${q.sacks}, clean ${q.clean}, bonked ${q.hits}, boss ${Math.round(boss)}s, drowned ${ch.deaths} | ${log.join(' ')}`);
}
