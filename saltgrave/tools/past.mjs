// Bots against the one who taught them: node tools/past.mjs [class|all] [runs]. How long it takes and how often they drown, at the level it opens.
import { playthrough } from './bot.mjs'; import { PASTS } from '../public/js/core/pasts.js'; import { ZONE_ORDER } from '../public/js/core/data.js';
const only = process.argv[2], runs = +process.argv[3] || 1;
for (const cls of only && only !== 'all' ? only.split(',') : Object.keys(PASTS)) {
  const zones = ZONE_ORDER.slice(1, ZONE_ORDER.indexOf(PASTS[cls].foe.zone) + 1), keep = {}, rows = playthrough(cls, { zones, keep }), b = keep.bot, w = b.w, last = rows.at(-1), out = [];
  for (let i = 0; i < runs; i++) { b.ch.past = { n: 2, on: 1, c: 0 }; w.enter('past-' + cls); b.tune(); const d0 = b.ch.deaths; let t = 0; while (t < 400 && b.ch.past.on === 1) { b.step(.05); if (w.me.dead) { w.respawn(); } t += .05; w.fx.length = 0; } out.push(`${b.ch.past.on === 2 ? Math.round(t) + 's' : 'STUCK'}/${b.ch.deaths - d0}`); }
  console.log(cls.padEnd(12), 'level', b.ch.lvl, 'time/drowned', out.join(' '), ` that place's boss took ${last.bossSecs}s`);
}
