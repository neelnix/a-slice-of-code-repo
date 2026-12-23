// Nobody here can hear, so measure: plays every sound and every tune into a buffer and reports how loud it is,
// how long it lasts and how much of it a phone's small speaker can play at all. node tools/listen.mjs [sounds|music]
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../public/', import.meta.url).pathname;
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0]); if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html>'); } if (!f.startsWith(root) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', 'text/javascript'); r.end(fs.readFileSync(f)); });
await new Promise(d => srv.listen(0, '127.0.0.1', d)); const b = await chromium.launch(), p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
export const measured = await p.evaluate(async () => {
  const A = await import('/js/audio.js'), { Music, TUNES, LEVEL } = await import('/js/music.js'), R = 48000;
  // Loudness the way ears weigh it (the two filters broadcasters use), over the loudest 400 ms.
  const weigh = async (buf, phone) => { const c = new OfflineAudioContext(1, buf.length, R), s = c.createBufferSource(); s.buffer = buf; const a = c.createIIRFilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]), h = c.createIIRFilter([1, -2, 1], [1, -1.99004745483398, .99007225036621]); let n = s.connect(a).connect(h); if (phone) for (let i = 0; i < 2; i++) { const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 450; f.Q.value = .7; n = n.connect(f); } n.connect(c.destination); s.start(); return (await c.startRendering()).getChannelData(0); };
  const loud = (d, w = .4) => { const n = Math.round(R * w), hop = Math.round(R * .02); let best = 0; for (let i = 0; i < Math.max(1, d.length - n); i += hop) { let e = 0; for (let j = i; j < Math.min(d.length, i + n); j++) e += d[j] * d[j]; best = Math.max(best, e / n); } return -.691 + 10 * Math.log10(best + 1e-12); };
  const look = async buf => { const d = buf.getChannelData(0); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); let end = 0; for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > pk * .03) end = i; const r = v => Math.round(v * 10) / 10; return { peak: Math.round(pk * 100) / 100, ms: Math.round(end / R * 1000), ear: r(loud(await weigh(buf))), phone: r(loud(await weigh(buf, true))) }; };
  const sounds = {}, music = {}; const names = A.SOUNDS, raw = {}, mix = {}, boss = {};
  for (const k of names) { const c = new OfflineAudioContext(1, R * 4, R), play = A.bench(c); play(k); sounds[k] = await look(await c.startRendering()); const c2 = new OfflineAudioContext(1, R * 4, R); A.bench(c2, true)(k); raw[k] = await look(await c2.startRendering()); }
  for (const k of Object.keys(TUNES)) for (const heat of [0, 1]) { const c = new OfflineAudioContext(1, R * 24, R), m = new Music(c, c.destination); m.want = m.heat = heat; m.play(k); m.step(24); const buf = await c.startRendering(), d = buf.getChannelData(0); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); const w = await weigh(buf), q = await weigh(buf, true), r = v => Math.round(v * 10) / 10; (music[k] ||= { had: LEVEL[k] ?? 1 })[heat ? 'fight' : 'calm'] = { peak: Math.round(pk * 100) / 100, ear: r(loud(w, 6)), phone: r(loud(q, 6)) }; }
  for (const k of ['quay', 'flats', 'crypt', 'brink', 'glass']) for (const mad of [false, true]) { const c = new OfflineAudioContext(1, R * 12, R); A.bench(c); A.benchBoss(k, mad, 11); const buf = await c.startRendering(), d = buf.getChannelData(0); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); boss[k + (mad ? ' hurt' : '')] = { peak: Math.round(pk * 100) / 100, ear: Math.round(loud(await weigh(buf), 6) * 10) / 10, phone: Math.round(loud(await weigh(buf, true), 6) * 10) / 10 }; }
  // A busy fight through the real chain: does it clip?
  for (const busy of [1, 3]) {
    const secs = 12, c = new OfflineAudioContext(1, R * secs, R), m = c.createGain(), comp = c.createDynamicsCompressor(); m.gain.value = .5; m.connect(comp).connect(c.destination); let r = 11; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
    const later = at => new Proxy(c, { get: (t, q) => q === 'currentTime' ? at : typeof t[q] === 'function' ? t[q].bind(t) : t[q] });
    for (const [k, per] of [['hit', 5], ['arc', 2], ['foe', 2], ['die-shell', 1], ['die-man', .7], ['go-shell', 1], ['crit', 1], ['boom', .6], ['slam', .4], ['hurt', .7], ['pick', .5]]) for (let i = 0; i < per * secs * busy; i++) A.bench(later(rnd() * (secs - 1)), false, m)(k);
    const mu = new Music(c, m); mu.volume(.6); mu.want = mu.heat = 1; mu.play('flats'); mu.step(secs); const d = (await c.startRendering()).getChannelData(0); let pk = 0, over = 0; for (const v of d) { pk = Math.max(pk, Math.abs(v)); if (Math.abs(v) > 1) over++; } mix['x' + busy] = { peak: Math.round(pk * 100) / 100, clippedMs: Math.round(over / R * 1e5) / 100 };
  }
  return { sounds, raw, music, boss, mix };
});
await b.close(); srv.close();
// Where each should sit: the news loudest, the things you hear ten times a second underneath, warnings above those.
const AIM = { level: -25, unique: -25, quest: -26, peal: -26, dead: -27, shrine: -27, rare: -28, hurt: -30, boom: -30, big: -29, slam: -30, nova: -31, 'die-boss': -27, crit: -32, hit: -36, foe: -37, click: -38, pick: -35, equip: -34, keg: -36, meow: -32, mew: -36, whalesong: -31, wave: -28, curse: -31, recall: -33, whirl: -33, 'go-boss': -31, ping: -28 };
const aim = k => AIM[k] ?? (/^die-/.test(k) ? -33 : /^go-/.test(k) ? -35 : /^(toll|stone|answer|bell)/.test(k) ? -28 : -34), HEAD = 11; // a thud may be this much louder on headphones than on a phone
if (process.argv[2] === 'tune') {
  const db = v => Math.round(10 ** (v / 20) * 100) / 100, put = (file, name, o) => { const f = path.join(root, file), s = fs.readFileSync(f, 'utf8'), at = s.indexOf(`const ${name} = {`), end = s.indexOf('};', at) + 2; if (at < 0) throw Error(name); fs.writeFileSync(f, s.slice(0, at) + `const ${name} = { ${Object.entries(o).map(([k, v]) => `${/-/.test(k) ? `'${k}'` : k}: ${v}`).join(', ')} };` + s.slice(end)); };
  put('js/audio.js', 'TRIM', Object.fromEntries(Object.entries(measured.raw).map(([k, v]) => [k, db(Math.max(-14, Math.min(20, aim(k) - v.phone, aim(k) + HEAD - v.ear)))])));
  if (process.argv[3] === 'music') put('js/music.js', 'LEVEL', Object.fromEntries(Object.entries(measured.music).map(([k, v]) => [k, db(Math.max(-5, Math.min(5, 20 * Math.log10(v.had) + (-26 - v.calm.ear) * .5 + (-33 - v.calm.phone) * .5)))])));
  console.log('written: run again to check'); process.exit();
}
const off = Object.entries(measured.sounds).filter(([k, v]) => v.phone > aim(k) + 2.5 || v.phone < aim(k) - 9 || v.ear > aim(k) + HEAD + 2);
if (process.argv[2] !== 'music') { console.log('sound        peak   ms    ear  phone'); for (const [k, v] of Object.entries(measured.sounds).sort((a, b) => b[1].phone - a[1].phone)) console.log(k.padEnd(11), String(v.peak).padStart(5), String(v.ms).padStart(5), String(v.ear).padStart(6), String(v.phone).padStart(6)); }
if (process.argv[2] !== 'sounds') { console.log('\ntune        calm: peak ear phone   fight: peak ear phone'); for (const [k, v] of Object.entries(measured.music)) console.log(k.padEnd(11), v.calm.peak, v.calm.ear, v.calm.phone, '  ', v.fight.peak, v.fight.ear, v.fight.phone); }
if (process.argv[2] !== 'sounds') { console.log('\nboss music'); for (const [k, v] of Object.entries(measured.boss)) console.log(k.padEnd(11), v.peak, v.ear, v.phone); }
console.log('\nbusy fight', JSON.stringify(measured.mix), '\nout of place:', off.map(([k, v]) => `${k} ${v.ear}/${v.phone} wants ${aim(k)}`).join(', ') || 'nothing');
