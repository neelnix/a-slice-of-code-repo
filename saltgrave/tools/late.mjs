// What is left to do at the end, at level 60: node tools/late.mjs [class|all]. Soundings going down, the whale, the watch and a voyage.
import { playthrough } from './bot.mjs'; import { ZONE_ORDER } from '../public/js/core/data.js';
const only = process.argv[2], alive = w => [...w.mobs.values()].filter(m => !m.dead).length;
for (const cls of only && only !== 'all' ? only.split(',') : ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter']) {
  const keep = {}; playthrough(cls, { zones: ZONE_ORDER.slice(1), keep }); const b = keep.bot, w = b.w, out = [];
  const go = (id, done, limit = 900) => { w.enter('quay'); w.enter(id); b.tune(); const d0 = b.ch.deaths; let t = 0, fight = 0; while (t < limit && !done()) { b.step(.05); t += .05; const o = w.mobs.get(0); if (o?.awake && !o.dead) fight += .05; } return { d: b.ch.deaths - d0, t: Math.round(t), fight: Math.round(fight), ok: done() }; };
  for (const n of [1, 5, 10, 15, 20, 25, 30, 40]) { const r = go('deep' + n, () => w.bossDead && alive(w) < 25 || b.ch.deaths > 1e9, 700); out.push(`deep${n} ${r.ok ? '' : 'STUCK '}${r.d}d boss ${r.fight}s`); if (!r.ok || r.d > 12) break; }
  { const r = go('whale60', () => w.bossDead); out.push(`whale ${r.ok ? r.t + 's' : 'LOST'} ${r.d}d`); } { const r = go('watch60', () => w.watch?.phase === 'over', 1500); out.push(`watch wave ${w.watch?.wave} ${r.d}d`); } { const r = go('sail60', () => ['home', 'lost'].includes(w.voyage?.phase)); out.push(`sail ${w.voyage?.phase} hull ${w.voyage?.hp.toFixed(2)} ${r.d}d`); }
  console.log(cls.padEnd(12), out.join(' | '));
}
