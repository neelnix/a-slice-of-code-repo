// A bot plays the real page while somebody takes pictures, so what a player sees can be looked over quickly.
// node tools/film.mjs <out folder> [class] [ph|pc] [places, by comma] [seconds between pictures] [speed]. Needs PORT=8147 node server/relay.mjs running.
import { createRequire } from 'node:module'; import { readFileSync, mkdirSync } from 'node:fs'; const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [out, cls = 'breaker', size = 'ph', places = 'flats,wreck', every = '12', speed = '3'] = process.argv.slice(2), here = new URL('.', import.meta.url); mkdirSync(out, { recursive: true });
const b = await chromium.launch(), p = await (await b.newContext(size === 'ph' ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 1200, height: 700 } })).newPage(), said = new Set();
p.on('pageerror', e => console.log('BROKE', e.message, e.stack?.split('\n')[1])); p.on('console', m => m.type() === 'error' && !said.has(m.text()) && said.add(m.text()) && console.log(m.text().slice(0, 200)));
await p.route('**/__bot.mjs', r => r.fulfill({ contentType: 'text/javascript', body: 'const process = { env: {} };\n' + readFileSync(new URL('bot.mjs', here), 'utf8').replaceAll("'../public/", "'/").replace('w.fx.length = 0;', '') }));
await p.goto(`http://localhost:${process.env.PORT || 8147}/`); await p.waitForSelector('#charname'); await p.fill('#charname', 'Asha'); await p.click(`.classes [data-cls=${cls}]`); await p.click('#make .btn.main'); await p.waitForFunction(() => window.saltgrave?.world); await p.waitForTimeout(600);
let n = 0; const shot = async tag => { const f = `${String(n++).padStart(3, '0')}.png`; await p.screenshot({ path: `${out}/${f}` }); console.log(f, tag, await p.evaluate(() => { const w = saltgrave.world; return `${w.zone.id} lvl ${w.ch.lvl} life ${Math.round(w.me.life)} deaths ${w.ch.deaths} fps ${window.FPS?.() ?? ''}`; })); };
await shot('start'); if (await p.isVisible('#show')) await p.click('#show .skip'); await p.waitForTimeout(400); await shot('harbour');
await p.evaluate(async speed => {
  const { Bot } = await import('/__bot.mjs'), w = saltgrave.world, tick = w.tick.bind(w), bot = Object.create(Bot.prototype); Object.assign(bot, { calling: undefined, ch: w.ch, w, think: 0, reaction: .25, log: [], stuck: 0 }); window.BOT = bot; bot.tune(); let inside = false;
  w.tick = dt => { if (inside || !window.PLAY) return tick(dt); inside = true; for (let i = 0; i < speed; i++) bot.step(Math.min(dt, .05)); inside = false; };
}, +speed);
for (const z of places.split(',')) {
  await p.evaluate(z => { saltgrave.world.enter(z); BOT.tune(); window.PLAY = true; }, z); const t0 = Date.now();
  while (Date.now() - t0 < 240000) { await p.waitForTimeout(+every * 1000 / +speed); await shot(''); if (await p.evaluate(() => { const w = saltgrave.world; return w.bossDead && [...w.mobs.values()].filter(m => !m.dead).length < 25; })) break; }
  await shot('done'); await p.evaluate(() => { window.PLAY = false; });
}
await b.close();
