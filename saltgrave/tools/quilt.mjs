// Bots in the Patchwork: node tools/quilt.mjs [class|all] [places finished] [visits] [patches]. They sew what gains most, walk to the nearest room, and wait for what comes.
import { playthrough } from './bot.mjs'; import { ZONE_ORDER } from '../public/js/core/data.js'; import { CELLS, fits, mid, offers, pays, put, quiltId, quiltOf, sew } from '../public/js/core/quilt.js'; import { dist } from '../public/js/core/rng.js';
const [only = 'all', done = '8', visits = '3', many = '12'] = process.argv.slice(2);
for (const cls of only !== 'all' ? only.split(',') : ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter']) {
  const keep = {}; playthrough(cls, { zones: ZONE_ORDER.slice(1, +done + 1), keep }); const b = keep.bot, w = b.w, ch = b.ch, out = []; let got = 0;
  for (let f = 0; f < +visits; f++) {
    w.enter('quay'); const q = quiltOf(ch); q.p = +many; while (q.p) { let best = null; const now = pays(q.b).sum; offers(ch).forEach((s, i) => { for (let c = 0; c < CELLS; c++) if (fits(q.b, c)) { const v = pays(put(q.b, c, s)).sum - now; if (!best || v > best.v) best = { v, i, c }; } }); sew(ch, best.i, best.c); }
    const d0 = ch.deaths, l0 = ch.lvl, s0 = ch.salt; w.enter(quiltId(ch)); b.tune(); const o = w.quilt; let t = 0, tb = 0, db = 0, left = 0; while (w.quilt === o && t < 1500) { if (o.phase === 'over' && (left += .05) > 20) break; const me = w.me, busy = o.boss || [...w.mobs.values()].some(m => !m.dead && m.awake && dist(m.x, m.y, me.x, me.y) < 9), c = o.cells.filter(c => !o.on.has(c)).sort((a, b) => dist(mid(a).x, mid(a).y, me.x, me.y) - dist(mid(b).x, mid(b).y, me.x, me.y))[0]; if (!busy && c !== undefined && !me.dead && (b.nap = (b.nap || 0) + .05) > 1.5) { const m = mid(c); Object.assign(me, w.zone.nearestFree(m.x - 3, m.y, .4)); b.nap = 0; } if (o.phase === 'boss' && !tb) { tb = t; db = ch.deaths; } if (o.phase === 'over' && !o.t2) { o.t2 = t; o.d2 = ch.deaths; } b.step(.05); t += .05; }
    out.push(`paid ${o.earned}/${o.pay.sum} rooms ${Math.round(tb || t)}s ${(db || ch.deaths) - d0}d${tb ? ` boss ${Math.round((o.t2 || t) - tb)}s ${(o.d2 ?? ch.deaths) - db}d` : ' never'} +${ch.lvl - l0}lv +${ch.salt - s0} salt`);
  }
  console.log(cls.padEnd(12), ch.lvl, out.join(' | '), 'uniques', ch.found.filter(u => /^quilt/.test(u)).length);
}
