// How a party of three gets on over a bad connection. node tools/lag.mjs <zone> <level> <seconds> <runs>
import { MemoryHub } from '../public/js/net/transports.js'; import { Bot } from './bot.mjs';
const [, , zone = 'crypt', lvl = '14', secs = '120', runs = '3'] = process.argv, alive = w => [...w.mobs.values()].filter(m => !m.dead).length, med = l => [...l].sort((a, b) => a - b)[l.length >> 1] ?? 0;
for (const [lag, wobble, loss] of [[0, 0, 0], [.15, .1, .02], [.35, .2, .05], [.7, .5, .1], [1.5, 1, .1]]) {
  const kills = [], mine = [], deaths = [], apart = [], far = [], owners = [], left = []; let boss = 0;
  for (let r = 0; r < +runs; r++) {
    const hub = new MemoryHub({ lag, wobble, loss }), bots = ['breaker', 'harpooner', 'tidecaller'].map((c, i) => new Bot(c, hub.join('r'), { name: 'P' + i, lvl: +lvl })), run = (s, f) => { for (let i = 0; i < s * 20; i++) { for (const b of bots) b.step(.05); f?.(i); } };
    run(2); bots[0].w.enter(zone); run(2); bots[1].w.enter(zone); bots[2].w.enter(zone); const was = bots.map(b => b.ch.deaths || 0), n0 = alive(bots[0].w); let two = 0;
    run(+secs, i => { if (i % 10 || i < 100) return; if (bots.filter(b => b.w.owner).length !== 1) two++; const o = bots.find(b => b.w.owner); if (!o) return; for (const b of bots) if (b !== o) for (const m of b.w.mobs.values()) { const q = o.w.mobs.get(m.id); if (!m.dead && q && !q.dead && q.st !== undefined && Math.hypot(q.x - o.w.me.x, q.y - o.w.me.y) < 8) far.push(Math.hypot(m.x - q.x, m.y - q.y)); } });
    for (let i = 0; i < 20 * (3 + lag * 3); i++) for (const b of bots) { b.w.me.mx = b.w.me.my = 0; b.w.me.safe = 9; b.w.tick(.05); }
    const n = bots.map(b => alive(b.w)); apart.push(Math.max(...n) - Math.min(...n)); kills.push(n0 - Math.min(...n)); mine.push(bots[1].ch.kills); left.push(n[0]); deaths.push(bots.reduce((t, b, i) => t + (b.ch.deaths || 0) - was[i], 0)); owners.push(two); if (bots[0].w.bossDead) boss++;
  }
  far.sort((a, b) => a - b); console.log(`delay ${lag}s +${wobble} lost ${loss * 100}%`.padEnd(28), 'killed', kills.join(' '), '| boss', `${boss}/${runs}`, '| deaths', deaths.join(' '), '| lists differ by', apart.join(' '), '| monsters off by', far.length ? `${med(far).toFixed(2)}, worst tenth ${far[far.length * .9 | 0].toFixed(2)}` : '-', '| no single owner', owners.join(' '));
}
