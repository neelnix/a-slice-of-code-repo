// How hard is a zone for one to four players? node tools/party.mjs <zone> <level> [runs] [sizes, as in 1,4]
import { Bot } from './bot.mjs'; import { MemoryHub } from '../public/js/net/transports.js'; import { gainXp, equip } from '../public/js/core/character.js'; import { makeItem, slotOf } from '../public/js/core/items.js'; import { CLASSES, xpNeed, BASES } from '../public/js/core/data.js';
const [zone = "throne", lvl = 20, runs = 2] = process.argv.slice(2), order = ['breaker', 'tidecaller', 'harpooner', 'lamplighter'];
for (const size of (process.argv[5] || "1,2,3,4").split(",").map(Number)) {
  let mins = 0, deaths = 0, boss = 0, all = 0;
  for (let r = 0; r < +runs; r++) {
    const hub = new MemoryHub({ loss: .02 }), bots = Array.from({ length: size }, (_, i) => new Bot(order[(i + r) % 4], hub.join('p'), { name: 'B' + i }));
    for (const b of bots) { const ch = b.ch; while (ch.lvl < +lvl) gainXp(ch, xpNeed(ch.lvl)); const fam = CLASSES[ch.cls].fam; for (let k = 0; k < 40; k++) { const it = makeItem({ lvl: +lvl, rar: k % 3 ? 1 : 2 }); if (slotOf(it) !== 'weapon' || BASES.find(q => q.id === it.base).fam === fam) ch.bag.push(it); } for (const q of ['brute', 'gale']) ch.runes[q] = 1; ch.salt = 0; b.tune(); b.w.st = b.w.st; }
    let t = 0; const step = () => { for (const b of bots) b.step(.05); t += .05; }; while (t < 1.5) step(); bots[0].w.enter(zone); while (t < 2.5) step(); for (const b of bots.slice(1)) b.w.enter(zone); while (t < 4) step(); const d0 = bots.reduce((n, b) => n + b.ch.deaths, 0), t0 = t; let bt = 0;
    while (t < 1500 && !bots[0].w.bossDead) { step(); const m = bots[0].w.mobs.get(0); if (m?.awake && !m.dead) bt += .05; }
    mins += (t - t0) / 60; boss += bt; deaths += bots.reduce((n, b) => n + b.ch.deaths, 0) - d0; all += bots[0].w.bossDead ? 1 : 0;
  }
  console.log(`${zone} level ${lvl}, ${size} player${size > 1 ? 's' : ' '}: ${(mins / runs).toFixed(1)} min, boss awake ${(boss / runs).toFixed(0)} s, deaths each ${(deaths / runs / size).toFixed(1)}, cleared ${all}/${runs}`);
}
