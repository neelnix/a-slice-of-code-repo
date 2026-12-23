// Playing in the band: choosing, playing, and what people thought. The tunes and the sums are in core/band.js.
import { BAND_LINE, HEARD, LEAD, PARTS, SONGS, Turn, allStars, applaud, chart, knows, leave, pick, starsOf, strike } from '../core/band.js';
import { CLASSES } from '../core/data.js';
import { playerLook, sprite } from '../render/sprites.js';
import { lookCode } from '../core/items.js';
import { pen } from '../render/arcade.js';
import { LANES, crab, instrument, struck } from '../render/band.js';
import { bandLag, bandNote, bandOn, sfx } from '../audio.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => performance.now() / 1000;
const stars = (n, of = 3) => `<span class="st" role="img" aria-label="${n} of ${of} stars">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
// Everything anybody near the stand hears, whether they play or not. Runs from the game's own loop.
export class Pit {
  constructor() { this.b = null; }
  get T() { return this.b ? now() - this.b.p0 : -9; }
  tick(w, turn) {
    const b = w?.band || null; if (b !== this.b) { this.b = b; bandOn(!!b); if (b) { b.p0 = now() + b.t0 - w.time; this.i = PARTS.map(() => 0); this.c = 0; } } if (!b) return; const T = this.T; if (T > chart(b.song).len + 2.2) { w.band = null; return; } const S = SONGS[b.song], C = chart(b.song), ahead = .22, u = S.waltz ? S.beat * 2 : S.beat * S.bar / 2, n = u > .78 ? 3 : 4;
    while (this.c < n && T + ahead > (this.c - n) * u) { const t = (this.c - n) * u - T; if (t > -.05) bandNote('sticks', S, null, Math.max(0, t), .05, .5); this.c++; }
    const who = Object.fromEntries(Object.entries(b.who).map(([id, p]) => [p, id])); C.parts.forEach((l, p) => { while (this.i[p] < l.length && l[this.i[p]].t < T + ahead) { const o = l[this.i[p]++], t = o.t - T; if (t < -.06) continue; const id = who[p]; if (id === w.id && turn && !(turn.easy && !o.strong)) continue; bandNote(PARTS[p].id, S, o, Math.max(0, t), o.n, id === w.id ? .8 : id ? .35 + .6 * (b.how[id] ?? .8) : .55); } });
  }
}
export class Band {
  constructor(ui) { this.ui = ui; this.pit = ui.g.pit; this.easy = false; this.t = 0; this.flash = [0, 0, 0]; this.bits = []; }
  get w() { return this.ui.g.world; }
  get playing() { return this.ui.open === 'band' && !!this.turn; }
  who(i) { if (this.w.part === i) return 'You'; const p = this.w.inZone().find(p => p.part === i); return p ? p.name : ''; }
  html() {
    const w = this.w, ch = this.ui.ch; if (this.turn) return `<div class="band"><canvas id="bandcv" role="img" aria-label="Three lanes of notes. Press left, down or right as each one lands."></canvas></div>`;
    if (!(w.part >= 0)) { const like = [this.last ?? 3, 3, 5, 0, 1, 2, 4].find(i => !this.who(i)); if (like !== undefined) pick(w, like); } const part = w.part;
    const r = this.res, end = r ? `<div class="bres">${stars(r.stars)}<h3>${esc(SONGS[r.song].name)}</h3><p>${esc(r.said)}</p><p class="dim">${r.hit} spot on, ${r.near} near enough, ${r.miss} missed. ${r.best} in a row at best.${r.salt ? ` ${r.salt} salt in the hat.` : ''}${r.pennies ? ` ${r.pennies} ${r.pennies === 1 ? 'penny' : 'pennies'} for the arcade.` : ''}</p>${r.opened ? `<p class="new">You could manage ${esc(r.opened)} now.</p>` : ''}</div>` : '';
    return `<div class="band">${end}<p class="dim">${r ? '' : 'Pick something up. A crab plays whatever is left. '}Friends who are here can take the others.</p><div class="insts">${PARTS.map((p, i) => { const o = this.who(i), me = part === i; return `<button data-do="bandpick" data-i="${i}" class="${me ? 'on' : ''}" aria-pressed="${me}" ${o && !me ? 'disabled' : ''}><canvas data-inst="${i}" width="112" height="96"></canvas><b>${p.name}</b><small>${o ? esc(o) : p.does}</small></button>`; }).join('')}</div>
      <label class="gentle"><input type="checkbox" data-do="bandeasy" ${this.easy ? 'checked' : ''}> Fewer notes, for two stars at most</label><h3>Tunes <span>${allStars(ch)} stars</span></h3><ul class="tunes">${SONGS.map((s, i) => knows(ch, i) ? `<li><div><b>${esc(s.name)}</b><small>${s.how}</small></div>${part >= 0 ? stars(starsOf(ch, i, part)) : ''}<button class="btn small main" data-do="bandplay" data-i="${i}" ${part >= 0 ? '' : 'disabled'}>Play</button></li>` : `<li class="no"><div><b>${esc(s.name)}</b><small>${s.need - allStars(ch)} more star${s.need - allStars(ch) === 1 ? '' : 's'}, on any instrument</small></div></li>`).join('')}</ul></div>`;
  }
  mount() {
    const root = this.ui.body; for (const cv of root.querySelectorAll('[data-inst]')) { const c = cv.getContext('2d'); instrument(pen(c), +cv.dataset.inst, 54, +cv.dataset.inst === 3 ? 56 : 48, 2.3, .5); }
    const cv = this.cv = root.querySelector('#bandcv'); if (cv) { const d = this.d = Math.min(2, devicePixelRatio || 1); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; cv.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('pointerdown', e => { e.preventDefault(); this.ui.g.wake(); const { x, L } = this.lay(); this.tap(clamp(Math.floor((e.offsetX - x) / L), 0, 2)); }); }
    if (!this.on) { this.on = true; this.at = performance.now(); this.seen = this.sig(); requestAnimationFrame(t => this.frame(t)); }
  }
  sig() { return this.w ? [this.w.part, ...this.w.inZone().map(p => p.id + (p.part ?? -1))].join() : ''; }
  play(i) { this.ui.g.wake(); if (!strike(this.w, i)) this.ui.g.toast('Wait for this one to finish'); }
  lay() { const W = this.cv.clientWidth, H = this.cv.clientHeight, L = Math.min(118, W / 3), top = Math.round(H * (H > 460 ? .34 : .3)); return { W, H, L, x: (W - L * 3) / 2, top, y: H - Math.min(74, H * .16) }; }
  tap(l) {
    const T = this.pit.T - bandLag(), t = this.turn; if (!this.playing) return; this.flash[l] = 1; if (T < -NEARLY) return; const o = t.tap(l, T); if (!o) { sfx('click'); return; } this.played = this.pit.T; bandNote(PARTS[t.part].id, SONGS[t.song], o, 0, o.n, 1); const { x, L, y } = this.lay(); this.bits.push({ x: x + (l + .5) * L, y, l, good: o.s === 2, t: 0 }); if (this.bits.length > 12) this.bits.shift();
  }
  finish() { const t = this.turn, w = this.w, friends = Object.keys(this.b.who).filter(id => id !== w.id).length, ch = this.ui.ch, r = applaud(ch, t.song, t.part, t.stars, friends); this.res = { song: t.song, stars: t.stars, hit: t.hit, near: t.near, miss: t.miss, best: t.best, salt: r.salt, pennies: r.pennies, opened: r.song, said: HEARD[t.stars][Math.random() * 2 | 0] }; this.turn = null; this.last = t.part; w.band = null; if (t.stars) sfx(t.stars > 2 ? 'unique' : 'quest'); this.ui.g.persist(); this.ui.render(); }
  frame(ms) {
    const w = this.w; if (this.ui.open !== 'band' || !w?.zone.def.town) { this.on = false; this.turn = null; this.res = null; if (w) leave(w); return; } const dt = Math.min(.05, (ms - this.at) / 1000); this.at = ms; this.t += dt; const b = w.band;
    if (b && w.id in b.who && this.b !== b && b.p0) { this.b = b; this.turn = new Turn(b.song, w.part, this.easy); this.told = 0; this.played = -9; this.bits = []; this.ui.render(); } // off we go
    if (this.turn) { const T = this.pit.T; this.turn.step(T - bandLag()); if (T > chart(this.turn.song).len + 1 || !b) this.finish(); else { if (T > this.told) { this.told = T + 2; w.send(['ba', Math.round(this.turn.sofar * 9)]); } this.draw(T, dt); } }
    else if (this.seen !== this.sig()) { this.seen = this.sig(); this.ui.render(); } requestAnimationFrame(t => this.frame(t));
  }
  draw(T, dt) {
    const cv = this.cv; if (!cv?.isConnected) return; if (cv.width !== Math.round(cv.clientWidth * this.d) && Math.abs(cv.width - cv.clientWidth * this.d) > 1) { cv.width = cv.clientWidth * this.d; cv.height = cv.clientHeight * this.d; } const c = cv.getContext('2d'), t = this.turn, { W, H, L, x, top, y } = this.lay(), p = pen(c), S = SONGS[t.song], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, V = T - bandLag(); c.setTransform(this.d, 0, 0, this.d, 0, 0); c.lineJoin = 'round';
    // the evening, the stand, and the band on it
    const g = c.createLinearGradient(0, 0, 0, top); g.addColorStop(0, '#1b2440'); g.addColorStop(1, '#7a4a58'); c.fillStyle = g; c.fillRect(0, 0, W, top); for (let i = 0; i < 26; i++) { c.fillStyle = '#fff6d8'; c.globalAlpha = .25 + i * 7 % 10 / 20; c.fillRect(i * 137 % W, i * 53 % (top * .55), 1.6, 1.6); } c.globalAlpha = 1; const u = V / (S.waltz ? S.beat * 2 : S.beat * S.bar / 2);
    c.beginPath(); c.moveTo(0, 14); for (let i = 0; i <= 12; i++) c.lineTo(W * i / 12, 14 + (i % 2 ? 9 : 0)); c.strokeStyle = '#10252b'; c.lineWidth = 1.6; c.stroke(); for (let i = 0; i <= 12; i++) p.oval(!calm && (i + Math.floor(Math.max(0, u))) % 2 ? '#fff1c9' : '#ffb86a', W * i / 12, 17 + (i % 2 ? 9 : 0), 3.6, 3.6, 1.2);
    c.fillStyle = '#8f6039'; c.fillRect(0, top - 18, W, 18); c.fillStyle = '#5a3a28'; c.fillRect(0, top - 5, W, 5); const by = this.w.band ? Object.fromEntries(Object.entries(this.w.band.who).map(([id, q]) => [q, id])) : {}, gap = Math.min(92, W / 6), x0 = (W - gap * 5) / 2;
    PARTS.forEach((q, i) => { const id = by[i], X = x0 + gap * i, mine = i === t.part, o = mine ? this.played : struck(t.song, i, V), k = mine ? clamp(1 - (T - o) * 4.5, 0, 1) : o, Y = top - 9 - (calm ? 0 : k * 5), z = Math.min(1.25, top / 150); if (mine) { p.glow(X, top - 34, 46, '#ffe2a377'); }
      if (id) { const f = id === this.w.id ? null : this.w.peers.get(id), cls = f ? f.cls : this.ui.ch.cls, code = f ? f.wep : lookCode({ ...this.ui.ch, gear: { ...this.ui.ch.gear, weapon: null } }), s = sprite('band' + cls + code, playerLook(cls, CLASSES[cls].look, code), 0, false, null, 1); c.globalAlpha = f && (this.w.band.how[id] ?? 1) < .45 ? .6 : 1; c.drawImage(s.cv, X - s.ox * z, Y - s.oy * z, s.w * z, s.h * z); c.globalAlpha = 1; if (W > 560 || mine || !Object.keys(by).length) p.text(mine ? 'You' : f.name.slice(0, 9), X, Y - 60 * z, 13, mine ? '#ffe2a3' : '#dff3f0'); } else crab(c, X, Y, z * .95);
      instrument(p, i, X, Y - (id ? 19 : 17) * z, z * .85, k); });
    // the three lanes
    c.fillStyle = '#0c1c22'; c.fillRect(0, top, W, H - top); for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#12282f' : '#152e36'; c.fillRect(x + i * L, top, L, H - top); if (this.flash[i] > 0) { c.globalAlpha = this.flash[i] * .3; c.fillStyle = LANES[i]; c.fillRect(x + i * L, top, L, H - top); c.globalAlpha = 1; this.flash[i] -= dt * 5; } }
    const U = S.waltz ? S.beat * 2 : S.beat * S.bar / 2; for (let n = Math.ceil(V / U); n * U < V + BAND_LINE; n++) { const Y = y - (n * U - V) / BAND_LINE * (y - top); c.fillStyle = n % (S.waltz ? 3 : 2) ? '#ffffff0a' : '#ffffff1c'; c.fillRect(x, Y - 1, L * 3, 2); }
    const R = Math.min(23, L * .24), shape = (i, X, Y, r, fill, w = 2.4) => { if (i === 0) p.poly(fill, [[X - r, Y], [X + r * .72, Y - r], [X + r * .72, Y + r]], w); else if (i === 1) p.oval(fill, X, Y, r * .95, r * .95, w); else p.poly(fill, [[X + r, Y], [X - r * .72, Y - r], [X - r * .72, Y + r]], w); };
    for (let i = 0; i < 3; i++) { const X = x + (i + .5) * L; c.beginPath(); c.arc(X, y, R * 1.5, 0, 7); c.fillStyle = '#0a161b'; c.fill(); c.strokeStyle = LANES[i]; c.lineWidth = 3; c.stroke(); c.globalAlpha = .35; shape(i, X, y, R * .8, LANES[i], 0); c.globalAlpha = 1; }
    for (let i = t.notes.length - 1; i >= t.i; i--) { const o = t.notes[i]; if (o.t > V + BAND_LINE || o.s > 0) continue; const Y = y - (o.t - V) / BAND_LINE * (y - top), X = x + (o.lane + .5) * L; if (Y < top + 4) continue; c.globalAlpha = clamp((Y - top) / 26, 0, 1) * (V > o.t + .06 ? .45 : 1); if (o.n > .55 && !calm) { p.line(LANES[o.lane] + '66', R * .5, [[X, Y], [X, Math.max(top + 6, Y - Math.min(1.1, o.n - .2) / BAND_LINE * (y - top) * .6)]]); } shape(o.lane, X, Y, R, LANES[o.lane]); c.globalAlpha = 1; }
    this.bits = this.bits.filter(q => (q.t += dt) < .45); for (const q of this.bits) { const k = q.t / .45; c.globalAlpha = 1 - k; c.strokeStyle = LANES[q.l]; c.lineWidth = q.good ? 5 : 2.5; c.beginPath(); c.arc(q.x, q.y, R * (1.5 + (calm ? .2 : k * (q.good ? 1.5 : .8))), 0, 7); c.stroke(); if (q.good) p.text('spot on', q.x, q.y - R * 2.2 - k * 12, 15, '#fff6d8'); c.globalAlpha = 1; }
    if (V < 0) { p.text(S.name, W / 2, top * .27, Math.min(30, W / 14), '#ffe2a3', TITLE); p.text(this.ui.g.input?.touch ? 'Tap each one as it lands' : 'Left, down and right, as each one lands', W / 2, top * .27 + 26, 16, '#dff3f0'); } else if (t.run > 7) p.text(`${t.run} in a row`, W / 2, top * .27, 19, '#ffe2a3');
    c.fillStyle = '#ffffff22'; c.fillRect(0, H - 5, W, 5); c.fillStyle = '#ffe2a3'; c.fillRect(0, H - 5, W * clamp(V / chart(t.song).len, 0, 1), 5);
  }
}
const NEARLY = .5, TITLE = '700 1px Grenze, Georgia, serif';
export function bandDo(ui, k, d) { const b = ui.band; if (k === 'bandpick') { b.res = null; ui.g.wake(); pick(ui.g.world, +d.i); bandNote(PARTS[+d.i].id, SONGS[0], { step: [4, 9, 0, -14, 0, 14][+d.i], lane: 0 }, 0, .5, .9); b.seen = b.sig(); ui.changed(); } else if (k === 'bandeasy') { b.easy = !b.easy; ui.changed(); } else if (k === 'bandplay') b.play(+d.i); }
