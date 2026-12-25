// How long every stop of the tour takes, and how often it goes wrong: node tools/tour.mjs [runs] [stop,stop] . A bot is a middling player.
import { Bot } from './bot.mjs'; import { STOPS, Stop, ready } from '../public/js/core/tour.js'; import { borrow } from '../public/js/core/lend.js'; import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { oneThumb } from '../public/js/core/onethumb.js';
const runs = +(process.argv[2] || 3), only = process.argv[3]?.split(',').map(Number);
for (let i = 0; i < STOPS.length; i++) { if (only && !only.includes(i)) continue; const d = STOPS[i], out = []; for (let r = 0; r < runs; r++) {
  const ch = ready(await borrow(d.cls, '', 2)), b = new Bot(d.cls); b.ch = ch; b.w = new World(ch, soloRoom()); b.tune = () => {}; const s = new Stop(b.w, i), w = b.w; let k = 0;
  for (; s.t < 300 && !s.over && !s.left; k++) { if (w.fall?.clear) { if (w.fall.cards) w.fall.pick(w.fall.cards[0]); else { const h = w.zone.npcs.find(q => q.k === 'hole'); if (h) w.fall.drop(h); } } if (w.derby) { const n = w.derby.me, q = w.derby.guide?.(); if (k % 60 === 0) w.derby.act?.(); if (q) { w.me.mx = q.x; w.me.my = q.y; } w.fx.length = 0; w.tick(.05); } else b.step(.05); s.step(.05); }
  out.push(`${Math.round(s.t)}s${s.over ? '' : ' UNFINISHED ' + s.got}${s.downs ? ` down ${s.downs}` : ''}`); } console.log(i, d.id, d.cls, out.join(', ')); }
process.exit();
