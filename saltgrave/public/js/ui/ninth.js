// The end of the pier, with something of yours on a line. Eight ordinary waves, and then the other one.
import { ENDS, NINTH_FROM, canGive, give, giftsFor, seaLines } from '../core/ninth.js';
import { CURRENCY, UNIQUES } from '../core/data.js';
import { describe, itemName, statText, baseOf } from '../core/items.js';
import { goodIcon } from './goods.js';
import { sfx } from '../audio.js';
import { store } from '../save.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// On the card of a thing at the bench.
export const ninthBtn = (ch, it) => ch.wave > 0 && canGive(it) ? `<button class="btn" data-do="ninth">Give it to the ninth wave</button>` : '';
export const ninthNote = ch => ch.wave === undefined ? '' : `<p class="dim">Bottles with the ninth wave in: <b>${ch.wave}</b>. Pick something and give it to the sea, once. Bosses from level ${NINTH_FROM} have more.</p>`;
export function ninthPage(ui) {
  const n = ui.nine; if (!n) return ['The ninth wave', '<p class="dim">Nothing on the line.</p>']; const it = n.it;
  if (n.at === 'ask') return ['The ninth wave', `<div class="talk ninth"><div class="ninthing r${it.rar}">${goodIcon(it)}<b>${esc(itemName(it))}</b></div><p>Tie it to the line, open the bottle, and count. What the ninth wave does cannot be undone, and nothing about the thing can be changed afterwards.</p><ul class="ends">${ENDS.map(e => `<li class="e-${e.id}"><b>${e.w}%</b><span>${esc(e.name)}<small>${esc(e.text)}</small></span></li>`).join('')}</ul><details class="notes"><summary>What the sea might give this</summary><ul>${giftsFor(it).map(([k, v]) => `<li>${esc(statText(k, v))}</li>`).join('')}</ul></details><div class="row"><button class="btn main" data-do="ninthgo">Let it go</button><button class="btn" data-do="ninthno">Keep hold of it</button></div></div>`];
  if (n.at === 'out') return ['The ninth wave', '<div class="talk ninth"><canvas class="nine" width="720" height="440" role="img" aria-label="The sea at the end of the pier"></canvas><p class="count" aria-live="polite">&nbsp;</p><button class="btn" data-do="ninthskip">Skip</button></div>'];
  const o = n.o, e = ENDS.find(q => q.id === o.end); return ['The ninth wave', `<div class="talk ninth"><h3 class="e-${o.end}">${esc(e.name)}</h3>${o.item ? `<div class="ninthcard r${o.item.rar}"><div class="ninthing back r${o.item.rar} b-${o.end}">${goodIcon(o.item)}<h3>${esc(itemName(o.item))}</h3></div><ul>${[...describe(o.item).imp, ...describe(o.item).mods].map(l => `<li>${esc(l)}</li>`).join('')}${seaLines(o.item).map(l => `<li class="sea">${esc(l)}</li>`).join('')}</ul></div>` : `<p>The line comes up light. There is a small bag on the end of it, tied with somebody's idea of a bow: ${Object.entries(o.pay).map(([k, v]) => `${v} ${esc(CURRENCY[k].name.toLowerCase())}s`).join(' and ')}.</p>`}<div class="row"><button class="btn main" data-do="ninthno">Back to the bench</button></div></div>`];
}
// It is settled and saved before the first wave: shutting the page changes nothing.
export function ninthDo(ui, k) {
  const { ch, g } = ui; if (k === 'ninth') { const it = ui.find(); if (!(ch.wave > 0) || !canGive(it) || ui.pick.where === 'stash' || ui.pick.where === 'shop') return; ui.nine = { at: 'ask', it }; return ui.show('ninth'); }
  if (k === 'ninthno') { ui.nine = null; ui.pick = null; return ui.show('gear', 'bench'); } const n = ui.nine; if (!n) return;
  if (k === 'ninthgo') {
    if (n.at !== 'ask' || !(ch.wave > 0)) return; const slot = Object.keys(ch.gear).find(s => ch.gear[s] === n.it), at = ch.bag.indexOf(n.it); if (!slot && at < 0) return; const o = give(n.it); if (!o) return; ch.wave--;
    if (slot) { if (o.item) ch.gear[slot] = o.item; else delete ch.gear[slot]; } else if (o.item) ch.bag[at] = o.item; else ch.bag.splice(at, 1); if (o.pay) for (const q in o.pay) ch.cur[q] = (ch.cur[q] || 0) + o.pay[q]; if (o.item?.u && UNIQUES.some(u => u.id === o.item.u) && !ch.found.includes(o.item.u)) ch.found.push(o.item.u);
    n.o = o; n.at = store.set.calm || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'out'; n.t0 = performance.now(); n.said = 0; ui.w.refresh(); g.persist(); if (n.at === 'done') told(ui); return ui.render();
  }
  if (k === 'ninthskip' && n.at === 'out') { n.at = 'done'; told(ui); return ui.render(); }
}
const told = ui => { const o = ui.nine.o; sfx({ wet: 'equip', gift: 'unique', swell: 'quest', turned: 'rune', kept: 'wave' }[o.end]); };
const WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'], EACH = [.62, .62, .6, .58, .55, .55, .6, .95, 2.1], AT = EACH.reduce((l, v) => [...l, l.at(-1) + v], [0]), END = AT.at(-1);
export function afterNinth(ui) {
  const cv = ui.body.querySelector('canvas.nine'), n = ui.nine; if (!cv || !n) return; const c = cv.getContext('2d'), line = ui.body.querySelector('.count'), img = new Image(), svg = goodIcon(n.it), col = ['#d8d2c4', '#8fb8ff', '#ffd76a', '#ff9a4d'][n.it.rar]; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" style="color:${col}"`));
  const step = () => {
    if (ui.nine !== n || n.at !== 'out' || !cv.isConnected) return; const t = (performance.now() - n.t0) / 1000; let i = 0; while (i < 8 && t > AT[i + 1]) i++; if (n.said <= i) { n.said = i + 1; line.textContent = WORDS[i] + (i === 8 ? '.' : ''); sfx(i === 8 ? 'wave' : 'whoosh'); }
    if (t > END) { n.at = 'done'; told(ui); return ui.render(); } sea(c, cv.width, cv.height, t, i, Math.min(1, (t - AT[i]) / EACH[i]), img); requestAnimationFrame(step);
  }; step();
}
// One wave after another comes in from the right. The last is as high as the picture.
function sea(c, W, H, t, i, k, img) {
  const big = i === 8, sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, big ? '#0a1822' : '#12303a'); sky.addColorStop(1, big ? '#1f4a55' : '#3f7a80'); c.fillStyle = sky; c.fillRect(0, 0, W, H); c.fillStyle = '#efe6cf'; c.beginPath(); c.arc(W * .8, 74, 30, 0, 7); c.fill(); c.fillStyle = sky; c.beginPath(); c.arc(W * .8 + 12, 66, 26, 0, 7); c.fill();
  const high = big ? 300 : 26 + i * 9, front = W * 1.15 - k * W * (big ? 1.0 : 1.25), base = 300, y = x => { const d = (x - front) / (big ? 230 : 90 + i * 8); return base + Math.sin(x * .02 + t * 2) * 5 - high * Math.exp(-d * d) * (big ? Math.min(1, k * 1.7) : Math.sin(Math.min(1, k * 1.2) * 2.6)); };
  const wave = (off, col, lift) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 12) c.lineTo(x, y(x + off) + lift); c.lineTo(W, H); c.fill(); }; wave(60, big ? '#174650' : '#2b6a72', -12);
  const bx = 318 - (big ? k * 60 : 0), by = y(bx) + 10, tip = [170, 176]; c.lineWidth = 3; c.strokeStyle = '#e7d7ab'; c.beginPath(); c.moveTo(...tip); c.quadraticCurveTo((tip[0] + bx) / 2, Math.max(by, tip[1]) + 20 - i * 3, bx, by - 30); c.stroke(); c.save(); c.translate(bx, by); c.rotate(Math.sin(t * 3) * .16 + (big ? k * 5 : 0)); if (img.complete && img.naturalWidth) c.drawImage(img, -44, -56, 88, 88); c.restore();
  wave(0, big ? '#1d5a66' : '#357f86', 8); c.strokeStyle = '#e9f6f2'; c.lineWidth = big ? 9 : 4; c.lineCap = 'round'; c.beginPath(); for (let x = Math.max(0, front - 120); x <= Math.min(W, front + 90); x += 10) c[x === Math.max(0, front - 120) ? 'moveTo' : 'lineTo'](x, y(x) + 10 + Math.sin(x * .3 + t * 9) * (big ? 5 : 1.5)); c.stroke(); wave(-90, big ? '#123a44' : '#22555d', 62);
  c.fillStyle = '#2a1c14'; c.fillRect(0, 206, 178, 14); c.fillStyle = '#4b3324'; c.fillRect(0, 200, 178, 10); for (const x of [26, 86, 150]) { c.fillStyle = '#2a1c14'; c.fillRect(x, 214, 12, H); } c.strokeStyle = '#2a1c14'; c.lineWidth = 6; c.beginPath(); c.moveTo(150, 202); c.lineTo(...tip); c.stroke();
  if (big && k > .72) { c.fillStyle = `rgba(233,246,242,${Math.min(1, (k - .72) * 4)})`; c.fillRect(0, 0, W, H); }
}
