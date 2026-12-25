// Bots hunt Old Lament: node tools/whale.mjs [class] [runs]. Each has played up to where the hunt opens (or further, with a third number for the zone count).
import { Bot, playthrough } from './bot.mjs';
import { WHALE_AFTER } from '../public/js/core/whale.js';
const only = process.argv[2], runs = +process.argv[3] || 2, zones = ['flats', 'wreck', 'chapel', 'crypt', 'foundry', 'throne', 'shelf', 'glass', 'brink', 'drain', 'works', 'above'].slice(0, +process.argv[4] || WHALE_AFTER);
for (const cls of only && only !== 'all' ? [only] : ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter']) for (let i = 0; i < runs; i++) {
  const keep = {}; playthrough(cls, { zones, keep }); const b = keep.bot, w = b.w; b.tune(); w.enter('whale' + b.ch.lvl); const d0 = b.ch.deaths, hurt = w.hurt.bind(w); let took = 0, blows = 0; w.hurt = (v, ...r) => { const was = w.me.life + w.me.ward; hurt(v, ...r); const d = was - w.me.life - w.me.ward; if (d > 0) { took += d / (w.st.maxLife + w.st.maxWard); blows++; } }; let t = 0; const off = [];
  while (t < 900 && !w.bossDead) { b.step(.05); t += .05; const l = w.whale.left; if (4 - l > off.length) off.push(Math.round(t)); }
  console.log(cls.padEnd(12), 'level', b.ch.lvl, w.bossDead ? 'won' : 'LOST', Math.round(t) + 's', 'deaths', b.ch.deaths - d0, 'took', took.toFixed(1) + ' lives in', blows, 'blows, came up', w.whale.n, 'parts off at', off.join(' '), 'head', w.mobs.get(0).hp.toFixed(2));
}
