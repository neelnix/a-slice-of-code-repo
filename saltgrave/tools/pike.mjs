// Bots on the Toll Road: node tools/pike.mjs [level] [roads] [class|none] [way: mix|spike|keg|jar|pan|cheap] [endless]. With "none" the hero stays at the bell and only builds.
import { borrow } from '../public/js/core/lend.js'; import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { KINDS, MACHINES, NIGHTS, priceOf } from '../public/js/core/pike.js'; import { MONSTERS } from '../public/js/core/data.js';
const [lvl = '32', roads = '6', cls = 'none', way = 'mix', more = ''] = process.argv.slice(2);
const PLAN = { mix: ['spike', 'pan', 'cote', 'bell', 'keg', 'jar', 'spike', 'pan', 'jar', 'keg', 'bell', 'spike', 'pan', 'jar', 'keg', 'spike'], spike: Array(16).fill('spike'), keg: ['spike', ...Array(15).fill('keg')], jar: ['spike', ...Array(15).fill('jar')], pan: Array(16).fill('pan'), bell: Array(16).fill('bell'), cote: Array(16).fill('cote') };
for (let r = 0; r < +roads; r++) {
  const ch = await borrow(cls === 'none' ? 'breaker' : cls, 'Bot', +lvl > 45 ? 2 : 1); ch.lvl = Math.max(ch.lvl, +lvl); ch.tips = { pike: 1 }; const w = new World(ch, soloRoom()); w.enter(`pike.${String(lvl).padStart(2, '0')}.${r}`); const q = w.pike; let bot = null; if (cls !== 'none') { const { Bot } = await import('./bot.mjs'); bot = new Bot(cls); bot.ch = ch; bot.w = w; bot.tune(); }
  const plan = PLAN[way], log = []; let t = 0, seen = 0, built = 0; const D = {}; const hurt = q.hurt.bind(q); let using = null; q.hurt = (m, k, el, f) => { D[el] = (D[el] || 0) + Math.min(k, m.hp * w.mobMax(m) / q.unit); hurt(m, k, el, f); };
  while (q.phase !== 'over' && t < 1500 && !(q.phase === 'won' && !more)) {
    if (cls === 'none') { w.me.safe = 9; w.me.x = q.at.x; w.me.y = q.at.y; w.tick(.05); } else if (bot) bot.step(.05); t += .05;
    if (q.n !== seen) { seen = q.n; log.push(q.hp); } if (Math.random() < .1) { const up = q.put.map((m, i) => [m, i]).filter(([m]) => m && m.lv < 3).sort((a, b) => priceOf(a[0].k, a[0].lv) - priceOf(b[0].k, b[0].lv))[0], k = plan[built], cost = built < plan.length && built < q.foot.length ? priceOf(k, 0) : 1e9, upc = up ? priceOf(up[0].k, up[0].lv) : 1e9; if (cost <= upc * 1.25 && cost < 1e9) { if (q.coin >= cost) q.ask('b', built++, k); } else if (upc <= q.coin) q.ask('u', up[1]); }
    if (q.phase === 'won') q.ask('g');
  }
  console.log(`road ${r} feet ${q.foot.length} wave ${q.n} ${q.phase} gate ${q.hp} ${Math.round(t)}s pennies ${q.coin} machines ${q.put.filter(Boolean).map(m => m.lv).join('')} | gate by wave ${log.join(' ')} | ${Object.entries(D).map(([k, v]) => k + ' ' + Math.round(v)).join(' ')} drowned ${ch.deaths}`);
}
