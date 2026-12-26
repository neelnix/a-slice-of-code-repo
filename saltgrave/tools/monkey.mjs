// Taps things at random and looks for errors: node tools/monkey.mjs <seconds> <seed> [save.json]. Needs the relay on PORT 8145.
// With PAIR=2 (or 3) that many of them play in one party and keep finding each other. CLS picks a class, ZONE a place to start in, PAGE a page to keep opening, SEEN=1 lists what was tapped.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), secs = +process.argv[2] || 60, file = process.argv[4]; let seed = +process.argv[3] || 1; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const b = await chromium.launch(), pair = +process.env.PAIR || 1, errs = new Map(), seen = new Map(); let n = 0;
async function play(who) {
const phone = (seed + who) % 2 === 1, p = await (await b.newContext(phone ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 1100, height: 680 } })).newPage(), log = [];
const bad = m => { if (!errs.has(m)) errs.set(m, log.slice(-6).join(' > ')); }; p.on('pageerror', e => bad(e.message + ' @ ' + (e.stack.split('\n')[1] || '').trim())); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) bad('console: ' + m.text().slice(0, 200)); });
await p.goto('http://localhost:8145/'); await p.waitForSelector('#charname'); if (process.env.CLS) await p.click('[data-cls=' + process.env.CLS + ']'); await p.fill('#charname', 'Monkey' + who); await p.click('.beginbar .btn.main'); await p.waitForFunction(() => window.saltgrave.world);
if (file) await p.evaluate(async raw => { const ch = (await import('/js/core/character.js')).loadCharacter(raw), w = saltgrave.world; for (const k in w.ch) if (!['id', 'name'].includes(k)) delete w.ch[k]; Object.assign(w.ch, ch, { name: 'Monkey' + saltgrave.world.ch.name.slice(6), id: w.ch.id }); w.refresh(); saltgrave.buildBar(); w.enter('quay'); }, JSON.parse(fs.readFileSync(file, 'utf8')));
await p.evaluate(() => { const w = saltgrave.world, c = w.ch; c.salt += 5e5; for (const k of Object.keys(c.cur)) c.cur[k] += 20; });
if (process.env.ZONE) await p.evaluate(z => { const w = saltgrave.world; if (w.ch.quests.length < 12) w.ch.quests = Array.from({ length: 12 }, (_, i) => 'q' + (i + 1)); w.ch.hold = { oak: 30, iron: 30, cloth: 20 }; saltgrave.ui.close(); setTimeout(() => saltgrave.world.enter(z), 1500 + Math.random() * 500); }, process.env.ZONE);
if (pair > 1) await p.evaluate(() => saltgrave.joinParty('apes'));
if (process.env.PAGE) setInterval(() => p.evaluate(k => { const u = saltgrave.ui; if (saltgrave.world && Math.random() < .6) { u.close(); u.show(k); } }, process.env.PAGE).catch(() => {}), 2500).unref(); // keeps going back to one page
const end = Date.now() + secs * 1000;
while (Date.now() < end) {
  const r = await p.evaluate(([x, y, z]) => { const g = saltgrave, w = g.world; if (!w) return 'no world'; const vis = e => { const q = e.getBoundingClientRect(); return q.width > 2 && q.height > 2 && getComputedStyle(e).visibility !== 'hidden' && !e.disabled; };
    if (w.me.dead && !g.ui.open) { const l = [...document.querySelectorAll('#dead button')].filter(vis); if (l.length) { l[x * l.length | 0].click(); return 'dead'; } }
    if (g.ui.open && x < .9) { const l = [...document.querySelectorAll('[data-do],.tabs button,summary,input,select')].filter(vis).filter(e => !/^(leave|quit|delete|wipe|copycode|share|companyoff)$/.test(e.dataset.do || '')); if (l.length) { const e = l[y * l.length | 0]; const page = g.ui.open; if (e.tagName === 'SELECT') { e.selectedIndex = z * e.options.length | 0; e.dispatchEvent(new Event('change', { bubbles: true })); } else e.click(); return page + ':' + (e.dataset.do || e.tagName) + ':' + (e.dataset.k || e.dataset.z || e.dataset.i || ''); } }
    const pal = [...w.peers.values()].find(q => q.fresh && !q.dead); if (pal && x < .12) { if (pal.zone !== w.zone.id && pal.zone) { w.enter(pal.zone); return 'follow'; } Object.assign(w.me, w.zone.nearestFree(pal.x + 1, pal.y)); g.use(); return 'join pal'; }
    if (y < .22) { const a = z * 6.28; for (const q of w.zone.npcs) if (z < .8) { const k = w.zone.npcs[(z / .8) * w.zone.npcs.length | 0]; Object.assign(w.me, w.zone.nearestFree(k.x + .5, k.y + .5)); g.use(); return 'use ' + k.k; } g.use(); return 'use'; }
    if (y < .5) { const l = [...document.querySelectorAll('[data-open]')].filter(vis); if (l.length) { const e = l[z * l.length | 0]; e.click(); return 'open ' + e.dataset.open; } }
    if (y < .6) { const f = (w.zone.finds || []).filter(f => !f.done); const o = f[z * f.length | 0]; if (o) { Object.assign(w.me, w.zone.nearestFree(o.x + .4, o.y + .4)); g.use(); return 'find ' + o.k; } }
    for (let i = 0; i < 6; i++) w.cast(z * 6 | 0, w.me.x + x * 4 - 2, w.me.y + y * 4 - 2); w.me.mx = x * 2 - 1; w.me.my = z * 2 - 1; return 'fight'; }, [R(), R(), R()]).catch(e => { bad('evaluate: ' + e.message.split('\n')[0]); return 'x'; });
  log.push(r); const k = r.split(':').slice(0, 2).join(':'); seen.set(k, (seen.get(k) || 0) + 1); n++; if (n % 5 === 0) await p.waitForTimeout(20);
  if (await p.evaluate(() => !document.querySelector('#hud') && !document.querySelector('#charname')).catch(() => true)) { bad('page lost'); break; }
  if (await p.$('#charname').then(e => e?.isVisible()).catch(() => false)) { await p.reload(); await p.waitForTimeout(500); const c = await p.$('[data-play],[data-do=play]'); if (c) await c.click(); else break; }
}
const state = await p.evaluate(() => { const w = saltgrave.world; return w && { zone: w.zone.id, lvl: w.ch.lvl, salt: w.ch.salt, nan: JSON.stringify(w.ch).includes('null,null,null,null,null,null') || [w.me.x, w.me.life, w.ch.salt, w.ch.xp].some(v => !Number.isFinite(v)) }; }).catch(() => null);
if (process.env.PAIR && state) Object.assign(state, await p.evaluate(() => ({ peers: saltgrave.world.peers.size, own: saltgrave.world.owner })));
console.log('taps', n, 'different', seen.size, state); }
await Promise.all(Array.from({ length: pair }, (_, i) => play(i)));
for (const [m, l] of errs) console.log('ERROR', m, '\n   after', l); if (process.env.SEEN) console.log([...seen].sort((a, c) => c[1] - a[1]).map(s => s.join(' ')).join(', ')); await b.close(); process.exit(errs.size ? 1 : 0);
