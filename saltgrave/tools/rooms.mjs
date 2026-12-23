// The three rooms with monsters in them, played by bots on the way through the story: node tools/rooms.mjs <class> [zones]
import { Bot, playthrough } from './bot.mjs';
import { ZONES, ZONE_ORDER } from '../public/js/core/data.js';
const cls = process.argv[2] || 'breaker', all = ZONE_ORDER.filter(z => ZONES[z].mobs?.length && z !== 'maw').slice(0, +process.argv[3] || 9), keep = {};
for (let i = 2; i <= all.length; i += 2) {
  playthrough(cls, { zones: all.slice(0, i), keep }); const b = keep.bot, w = b.w, z = all[i - 1];
  for (const k of ['model', 'dark']) { const d0 = b.ch.deaths; w.enter(`under.${k}.${ZONES[z].top}.${z}`); b.tune(); w.me.life = w.st.maxLife; let t = 0, low = 1; const left = () => [...w.mobs.values()].filter(m => !m.dead); while (t < 240 && left().length) { if (k === 'dark') { const m = left().sort((a, c) => Math.hypot(a.x - w.me.x, a.y - w.me.y) - Math.hypot(c.x - w.me.x, c.y - w.me.y))[0]; b.dest = m; } b.step(.05); t += .05; low = Math.min(low, w.me.life / w.st.maxLife); } console.log(cls, z.padEnd(8), k.padEnd(6), 'level', b.ch.lvl, 'secs', Math.round(t), 'deaths', b.ch.deaths - d0, 'lowest life', low.toFixed(2), 'left', left().length); }
}
