// Bots at the Playhouse: node tools/playhouse.mjs [level] [class] [nights]
import { borrow } from '../public/js/core/lend.js'; import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { Bot } from './bot.mjs';
const [lvl = '32', cls = 'breaker', n = '4'] = process.argv.slice(2);
for (let i = 0; i < +n; i++) {
  const ch = await borrow(cls, 'Bot', +lvl > 45 ? 2 : 1); ch.lvl = Math.max(ch.lvl, +lvl); ch.tips = { play: 1 }; const w = new World(ch, soloRoom()); w.enter(`play.${String(lvl).padStart(2, '0')}.${i % 8}`); const q = w.drama, bot = new Bot(cls); bot.ch = ch; bot.w = w; bot.tune(); let t = 0, boss = 0, was = 'choose', from = 0; const log = [], said = {}, did = q.did.bind(q); q.did = (v, s) => { const k = s || (v > 0 ? 'other+' : 'other-'); said[k] = Math.round(((said[k] || 0) + v) * 10) / 10; did(v, s); };
  while (q.phase !== 'won' && t < 1200) { bot.step(.05); t += .05; if (q.phase === 'boss') boss += .05; if (q.phase !== was) { if (was === 'scene') log.push(`${q.scene.k} ${Math.round(t - from)}s clap ${Math.round(q.clap)}`); if (q.phase === 'scene') from = t; was = q.phase; } }
  console.log(`${cls} ${lvl} bill ${i % 8} ${q.phase} ${Math.round(t)}s, stars ${q.stars}, average ${Math.round(q.sum / q.secs)}, downs ${q.downs}, boss ${Math.round(boss)}s, drowned ${ch.deaths} | ${log.join(' | ')}`); if (!i) console.log('  ', JSON.stringify(said));
}
