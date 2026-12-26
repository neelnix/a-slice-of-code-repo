// The sketchbook: draw something with a finger, say how it moves and what it does, and it gets up off the page and you have to beat it.
// Everything about the fight is in the name of the place. The drawing itself is handed round by whoever has it.
import { MONSTERS } from './data.js'; import { rollLoot } from './items.js'; import { hash } from './rng.js'; import { clamp } from './rng.js'; import { safeName } from './company.js'; import { thin } from './wet.js'; import { SIZE, makeVillain } from './villain.js';
export const SKETCH_AFTER = 1, EDGE = 90, MOST_LINES = 40, MOST_CHARS = 2600, EYE = 8, MOST_EYES = 6, PAGES = 4, LIES = 3.6;
export const INKS9 = ['#22313a', '#f6f1e2', '#d8452f', '#f08a3c', '#ffd65a', '#3f8f5a', '#3a7fb0', '#7a4f9a'], INKNAMES = ['Black', 'White', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple'];
export const BULK = [['Small', 24, 1.1, 1.18, .55, 1, 2], ['Middling', 42, 1.35, 1, .85, 1.6, 2.4], ['Enormous', 66, 1.55, .82, 1.25, 2.5, 3.1]];
export const GAITS = [['Walks', 'On two feet, like anybody', 2.2], ['Hops', 'On a spring', 2.5], ['Scuttles', 'On six, and quickly', 3], ['Floats', 'Nobody knows how', 1.9]];
export const TRICKS = [['slam', 'Stamps'], ['charge', 'Charges'], ['rain', 'Makes it rain'], ['nova', 'Bursts'], ['fan', 'Spits'], ['cross', 'Draws lines'], ['spiral', 'Spins'], ['leap', 'Jumps on you'], ['walls', 'Makes waves'], ['stars', 'Throws stars'], ['snuff', 'Closes in'], ['comb', 'Dots the floor']];
/** name, life, how hard it hits, how quick, how long it rests between things */
export const TEMPER = [['Gentle', 1.1, 1.15, 1, .62], ['Cross', 1.7, 2.1, 1.12, .46], ['Furious', 2.5, 3.4, 1.24, .32]];
export const STUFF = [['Ink', undefined], ['Fire', 'fire'], ['Ice', 'cold'], ['Lightning', 'storm']];
// ---------- the drawing ----------
// A point is two letters out of ninety-one, a line is its colour and its points, and lines are parted by spaces.
const put = v => { const n = 35 + clamp(Math.round(v), 0, EDGE); return String.fromCharCode(n >= 92 ? n + 1 : n); }, get = s => { const n = s.charCodeAt(0); return n >= 35 && n <= 126 && n !== 92 ? (n > 92 ? n - 1 : n) - 35 : -1; };
export const packArt = l => l.map(q => q.c + thin(q.p, 44).map(p => put(p[0]) + put(p[1])).join('')).join(' ').slice(0, MOST_CHARS);
/** The lines of a drawing, or null for anything that is not one. */
export function readArt(s) {
  if (typeof s !== 'string' || !s || s.length > MOST_CHARS) return null; const out = []; let eyes = 0; for (const w of s.split(' ').slice(0, MOST_LINES)) { const c = +w[0]; if (!(c >= 0 && c <= EYE) || w.length < 3 || w.length % 2 === 0) continue; const p = []; for (let i = 1; i < w.length; i += 2) { const x = get(w[i]), y = get(w[i + 1]); if (x < 0 || y < 0) { p.length = 0; break; } p.push([x, y]); } if (!p.length || c === EYE && ++eyes > MOST_EYES) continue; out.push({ c, p: c === EYE ? p.slice(0, 1) : p }); } return out.some(q => q.c !== EYE) ? out : null;
}
const long = p => p.reduce((n, q, i) => n + (i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
/** Enough to get up and walk: more than a dot. */
export const alive = l => !!l && l.filter(q => q.c !== EYE).reduce((n, q) => n + long(q.p), 0) > 60;
/** A line that comes back to where it began is filled in. */
export const shut = p => p.length > 5 && Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 13 && long(p) > 34;
export function boxOf(l) { let a = 99, b = 99, c = 0, d = 0; for (const q of l) for (const [x, y] of q.p) { const r = q.c === EYE ? 5 : 1.5; a = Math.min(a, x - r); b = Math.min(b, y - r); c = Math.max(c, x + r); d = Math.max(d, y + r); } return { x: a, y: b, w: Math.max(4, c - a), h: Math.max(4, d - b) }; }
// One for whoever has not drawn yet: a potato with opinions.
export const FIRST_ART = packArt([{ c: 3, p: Array.from({ length: 26 }, (_, i) => { const a = i / 25 * 6.283; return [45 + Math.cos(a) * (27 + Math.sin(a * 3) * 4), 46 + Math.sin(a) * (31 + Math.cos(a * 2) * 3)]; }) }, { c: 0, p: [[31, 61], [38, 66], [47, 67], [57, 62]] }, { c: 0, p: [[44, 14], [42, 5], [49, 2]] }, { c: EYE, p: [[36, 38]] }, { c: EYE, p: [[55, 36]] }]);
// ---------- what it is like ----------
export const HOW = '10abd00'; const RULE = /^([0-2])([0-3])([a-l])([a-l])([a-l])([0-3])([0-2])$/;
export function readHow(s) { const m = typeof s === 'string' && RULE.exec(s); if (!m) return null; const t = [m[3], m[4], m[5]].map(k => k.charCodeAt(0) - 97); return new Set(t).size === 3 ? { size: +m[1], gait: +m[2], tricks: t, el: +m[6], temper: +m[7] } : null; }
export const packHow = h => `${h.size}${h.gait}${h.tricks.map(t => String.fromCharCode(97 + t)).join('')}${h.el}${h.temper}`;
export function safeBeast(v) { const s = v && typeof v === 'object' && readArt(v.s) && alive(readArt(v.s)); return s && readHow(v.how) ? { n: safeName(v.n) || 'Nameless', how: v.how, s: v.s } : null; }
export const keyOf = b => (hash(b.n + b.how + b.s) >>> 0).toString(36);
export const sketchId = (b, lvl) => `sketch.${b.how}.${clamp(lvl | 0, 1, 60)}.${keyOf(b)}`;
export const mainInk = l => { const n = {}; for (const q of l) if (q.c !== EYE && q.c > 1) n[q.c] = (n[q.c] || 0) + long(q.p) * (shut(q.p) ? 3 : 1); const k = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; return INKS9[k ?? 0]; };
/** The creature, as the rest of the game knows creatures. art: once it is known what it looks like. */
export function beastDef(how, name = 'Something somebody drew', art = null) {
  const h = readHow(how), [, hp, dmg, quick, r, big, range] = BULK[h.size], [, more, hard, fast, rest] = TEMPER[h.temper], ink = art ? mainInk(art) : INKS9[0], el = STUFF[h.el][1];
  return { ...MONSTERS.sketch, name, hp: hp * more, dmg: dmg * hard, spd: GAITS[h.gait][2] * quick * fast, r, big, range, wind: .55, rest, ...(el ? { el, res: { [el]: .3 } } : {}), fly: h.gait === 3 || undefined, col: [ink, '#22313a', '#f6f1e2'], moves: h.tricks.map(t => TRICKS[t][0]), art: art && { l: art, gait: h.gait, k: (hash(packArt(art) + how) >>> 0).toString(36) } };
}
export function sketchDef(id) { const m = /^sketch\.([0-9a-l]{7})\.(\d{1,2})\.([a-z0-9]{1,8})$/.exec(id); if (!m || !readHow(m[1])) return null; const lvl = clamp(+m[2], 1, 60); return { name: 'The Blank Page', sketch: m[1], who: m[3], base: null, seed: 1, lvl, top: lvl, set: 'paper', gen: 'arena', size: SIZE, packs: 0, mobs: [], boss: 'sketch', next: null, prev: 'quay', blurb: 'It was lying flat a moment ago.' }; }
export function makeSketch(z, def, ...rest) { makeVillain(z, { ...def, villain: 'sketch' }, ...rest); z.def = def; z.mobs[0].def = beastDef(def.sketch); return z; }
// ---------- the fight ----------
const PH = ['flat', 'fight', 'over'];
export class Sketch {
  constructor(w) { this.w = w; this.phase = 'flat'; this.t = LIES; this.b = null; this.asked = 0; this.out = this.done = false; w.seen.fill(1); const b = w.sheet; if (b && keyOf(b) === w.zone.def.who) this.give(b); }
  get boss() { return this.w.mobs.get(0); }
  give(b) { this.b = b; const m = this.boss; if (m) { const { base } = m; m.def = beastDef(this.w.zone.def.sketch, b.n, readArt(b.s)); m.base = base; } this.w.fx.push({ t: 'sketch', k: 'known' }); }
  /** Whoever comes along asks to see it, and whoever has it shows them, a piece at a time. */
  heard(p, m) {
    const w = this.w, [op, a, b, c, d] = m; if (op === '?') { if (this.b) { const s = this.b.s, n = Math.ceil(s.length / 700); for (let i = 0; i < n; i++) w.send(['dw', p.id, '!', i, n, s.slice(i * 700, i * 700 + 700), i ? '' : this.b.n]); } return; }
    if (op !== '!' || this.b || !Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 1 || b > 4 || a >= b || typeof c !== 'string') return; const l = this.bits ||= []; l[a] = c.slice(0, 700); if (!a) this.nm = d; if (l.filter(q => q !== undefined).length < b) return; this.bits = null; const got = safeBeast({ n: this.nm, how: w.zone.def.sketch, s: l.join('') }); if (got && keyOf(got) === w.zone.def.who) this.give(got);
  }
  get state() { return [this.phase, Math.round(this.t * 10) / 10]; }
  follow(q) { if (Array.isArray(q) && PH.indexOf(q[0]) > PH.indexOf(this.phase)) this.go(q[0]); }
  go(ph) { const { w } = this; this.phase = ph; if (ph === 'fight') { const b = this.boss; if (b && w.owner) w.brain.wake(b); w.fx.push({ t: 'sfx', k: 'horn' }, { t: 'shake', v: .3 }, { t: 'ring', x: b?.x ?? w.me.x, y: b?.y ?? w.me.y, r: 3, el: 'phys', heavy: true }); } if (ph === 'over') this.end(); }
  step(dt) {
    const { w } = this, b = this.boss; this.t = Math.max(0, this.t - dt); if (!this.b && (this.asked -= dt) <= 0 && w.inZone().length) { this.asked = 1.2; w.send(['dw', '*', '?']); }
    if (this.phase === 'flat') { if (b) b.awake = false; if (this.t <= 0 && w.owner) this.go('fight'); return; } if (this.phase === 'fight' && w.owner && w.me.dead && !w.inZone().some(p => p.fresh && !p.dead)) this.go('over');
  }
  fell() { this.won = true; if (this.phase !== 'over') this.go('over'); }
  /** One life. The others can still finish it. */
  down() { const { w } = this, m = w.me; m.life = 0; m.dead = true; m.act = m.dash = null; m.buffs = []; w.minions = []; this.out = true; w.fx.push({ t: 'sfx', k: 'hurt' }, { t: 'ring', x: m.x, y: m.y, r: 2, el: 'cold', heavy: true }); }
  end() {
    if (this.done) return; this.done = true; const { w } = this, ch = w.ch, b = this.boss, lvl = w.zone.def.lvl, h = readHow(w.zone.def.sketch), day = w.today?.date || ''; this.won ||= !!b?.dead; if (b && !b.dead) b.awake = false; w.zone.exit = { x: w.zone.spawn.x, y: w.zone.spawn.y };
    const q = ch.sketch ||= { p: [], n: 0, w: 0, l: 0, d: '' }, first = q.d !== day; q.n++; if (this.won) q.w++; else q.l++; this.pay = this.won ? Math.round((30 + lvl * 14) * (.7 + h.size * .4) * (1 + h.temper * .8) * (first ? 2.5 : 1)) : 0; ch.salt += this.pay; this.found = this.won && first ? rollLoot({ lvl: lvl + 1, rank: 2, rarity: w.st.rarity + 40 + h.size * 40 + h.temper * 60, bonus: 40 + h.temper * 25 }).filter(q => q.k === 'item').slice(0, 1) : []; if (this.won) { q.d = day; const mine = this.b && q.p.find(b => keyOf(b) === keyOf(this.b)); if (mine) mine.w = true; } for (const g of this.found) if (!w.pickup(g, true)) w.drop([g], w.me.x, w.me.y);
    w.fx.push({ t: 'sfx', k: this.won ? 'unique' : 'peal' }, { t: 'save' }, { t: 'sketch', k: 'over' });
  }
}
export function safeSketch(v) { if (!v || typeof v !== 'object') return undefined; const n = k => clamp(Math.floor(+v[k]) || 0, 0, 1e6), p = (Array.isArray(v.p) ? v.p : []).slice(0, PAGES).map(v => { const b = safeBeast(v); if (b && v.w === true) b.w = true; return b; }).filter(Boolean), o = { p, n: n('n'), w: n('w'), l: n('l'), ...(n('o') ? { o: n('o') } : {}), d: typeof v.d === 'string' ? v.d.slice(0, 12) : '' }; if (v.f && typeof v.f === 'object') { o.f = {}; for (const [k, q] of Object.entries(v.f).slice(-40)) if (/^[\w-]{1,64}$/.test(k) && Array.isArray(q)) o.f[k] = [clamp(q[0] | 0, 0, 999), clamp(q[1] | 0, 0, 999)]; } if (p.some(b => b.w && keyOf(b) === v.pet)) o.pet = v.pet; return p.length || o.n ? o : undefined; }
/** The page that goes about with you, if one does. */
export const tameOf = ch => ch.sketch?.pet && ch.sketch.p.find(b => b.w && keyOf(b) === ch.sketch.pet) || null;
