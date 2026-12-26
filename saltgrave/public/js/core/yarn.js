// Spin a yarn: a story anybody can write, in one to three parts. You choose where it goes, who lives there, who is talking, what has to be done and
// who stands in the way, and say it in your own words. Everything the fights need is in the name of the place; the words are handed round by whoever has them.
import { Teller } from './teller.js'; import { MONSTERS, ZONES, ZONE_ORDER } from './data.js'; import { rollLoot } from './items.js'; import { Rng, clamp, dist, hash } from './rng.js'; import { beastDef, keyOf, readArt, readHow, safeBeast } from './sketch.js';
export const YARN_AFTER = 1, PARTS = 3, DRAFTS = 4, MOST = { t: 30, say: 170, nm: 24, cry: 60, th: 22 };
export const ODDS = [['As it was', {}], ['Dark', { dark: true }], ['Crowded', { packs: 1.45 }], ['In a hurry', { spd: 1.2 }], ['Everybody important', { rares: 2.4 }], ['Cursed chests', { cursed: true }]];
/** name, life, damage, what it is worth */
export const SORTS = [['Gentle', .75, .7, .7], ['Proper', 1.05, 1.05, 1], ['Grim', 1.6, 1.4, 1.7]];
export const GOALS = ['Beat somebody', 'Three things and somebody', 'Find three things', 'Reach the far end'];
export const THINGS = ['Letters', 'Keys', 'Jars', 'Boots', 'Boxes', 'Bones'];
export const SPEAKERS = ['', 'Odile', 'Wick', 'Marn', 'Ruda', 'Sister Anse', 'Tam', 'Corrie', 'Ness', 'Winkle', 'Oona', 'Perrin', 'Mrs. Cuttle', 'Constable Tench', 'Mrs Dray', 'Colonel Thrale', 'Doctor Quill', 'Old Fenn', 'Brother Tolliver', 'Widow Prynne', 'Ottoline Grubb'];
export const PLACES = ZONE_ORDER.filter(k => ZONES[k] && !ZONES[k].town && MONSTERS[ZONES[k].boss] && ZONES[k].mobs?.length > 2);
export const FOLK = Object.keys(MONSTERS).filter(k => { const m = MONSTERS[k]; return PLACES.some(z => ZONES[z].mobs.includes(k)) && !m.boss && !m.treasure; });
export const VILLAINS = [...new Set(PLACES.map(z => ZONES[z].boss))];
export const words = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]+/g, ' ').replace(/ {2,}/g, ' ').trim().slice(0, n).trim() : '';
const int = (v, n) => Number.isInteger(v) && v >= 0 && v < n ? v : 0;
function safePart(p, art) {
  if (!p || typeof p !== 'object' || !PLACES.includes(p.z)) return null; const m = [...new Set((Array.isArray(p.m) ? p.m : []).filter(k => FOLK.includes(k)))].slice(0, 3); for (const k of ZONES[p.z].mobs) if (m.length < 3 && FOLK.includes(k) && !m.includes(k)) m.push(k); for (const k of FOLK) if (m.length < 3 && !m.includes(k)) m.push(k);
  const b = p.b === '*' && art ? '*' : VILLAINS.includes(p.b) ? p.b : ZONES[p.z].boss; return { z: p.z, m, o: int(p.o, ODDS.length), g: int(p.g, GOALS.length), b, w: SPEAKERS.includes(p.w) ? p.w : '', hi: words(p.hi, MOST.say), by: words(p.by, MOST.say), nm: words(p.nm, MOST.nm), cry: words(p.cry, MOST.cry), th: words(p.th, MOST.th), k: int(p.k, THINGS.length) };
}
/** A story as it may be kept and passed on, or null when it is not one. */
export function safeYarn(v) {
  if (!v || typeof v !== 'object') return null; const a = v.a ? safeBeast(v.a) : null, p = (Array.isArray(v.p) ? v.p : []).slice(0, PARTS).map(q => safePart(q, a)); if (!p.length || p.some(q => !q)) return null;
  return { t: words(v.t, MOST.t) || 'A story', n: words(v.n, 20) || 'Somebody', s: int(v.s, SORTS.length), p, ...(a && p.some(q => q.b === '*') ? { a: { n: a.n, how: a.how, s: a.s } } : {}) };
}
export const yarnKey = y => (hash(JSON.stringify(y)) >>> 0).toString(36);
export const wantsThings = g => g === 1 || g === 2, wantsBoss = g => g < 2;
// ---------- the place ----------
const RULE = /^yarn\.([1-9]\d?)\.([a-z0-9]{1,8})\.([1-3])([1-3])\.([a-z]+)\.([a-z\d]+)-([a-z\d]+)-([a-z\d]+)\.([0-5])([0-2])([0-3])\.(?:([a-z\d]+)|([0-9a-l]{7})~([a-z0-9]{1,8}))$/;
export function yarnId(y, i, lvl) { const p = y.p[i]; return `yarn.${clamp(lvl | 0, 1, 60)}.${yarnKey(y)}.${i + 1}${y.p.length}.${p.z}.${p.m.join('-')}.${p.o}${y.s}${p.g}.${p.b === '*' ? `${y.a.how}~${keyOf(y.a)}` : p.b}`; }
export function yarnDef(id) {
  const m = RULE.exec(id); if (!m || +m[1] > 60 || +m[3] > +m[4] || !PLACES.includes(m[5]) || ![m[6], m[7], m[8]].every(k => FOLK.includes(k)) || (m[12] ? !VILLAINS.includes(m[12]) : !readHow(m[13]))) return null; const lvl = +m[1], src = ZONES[m[5]], odd = ODDS[+m[9]][1], [, hp, dmg, worth] = SORTS[+m[10]], g = +m[11];
  const eff = { hp, dmg, spd: 1, packs: 1, rares: 1.2, bonus: Math.round(14 * worth), dark: false, bossHp: 1, ...odd };
  return { ...src, base: null, within: undefined, with: undefined, name: src.name, yarn: { k: m[2], i: +m[3] - 1, n: +m[4], g, s: +m[10], worth, how: m[13] || '', art: m[14] || '' }, lvl, top: lvl + 1, packs: 11, mobs: [m[6], m[7], m[8]], boss: m[12] || 'sketch', eff, next: null, prev: 'quay', blurb: 'As somebody told it.' };
}
/** A story is told in shorter walks than the sea took: if the far end is too far, it is brought nearer, and what lies behind it is left out. */
export function nearer(z, spots, d, rng) {
  const at = (x, y) => d[(x | 0) + (y | 0) * z.w], room = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (z.at(x + i, y + j) !== 1) return false; return true; };
  if (at(spots.boss.x, spots.boss.y) > 58) for (const [r, a, b] of [[3, 38, 54], [2, 38, 54], [2, 30, 58], [1, 38, 54], [0, 30, 58]]) { const l = []; for (let y = 3; y < z.h - 3; y++) for (let x = 3; x < z.w - 3; x++) { const v = at(x, y); if (v >= a && v <= b && room(x, y, r)) l.push({ x: x + .5, y: y + .5 }); } if (l.length) { spots.boss = rng.pick(l); break; } }
  let most = Math.max(at(spots.boss.x, spots.boss.y) + 9, 40), n = 0; while (most < 200 && (n = d.reduce((q, v) => q + (v >= 0 && v <= most), 0)) < 620) most += 6; /* corridors are thin: more of them, then */ for (let i = 0; i < d.length; i++) if (d[i] > most) d[i] = -1;
}
/** Where the three things lie: apart from one another, and none of them at the door. */
export function lay(z) {
  const rng = new Rng('yarn' + z.id + z.seed), d = z.flood(z.spawn.x, z.spawn.y), all = []; for (let y = 2; y < z.h - 2; y++) for (let x = 2; x < z.w - 2; x++) if (d[x + y * z.w] > 9 && z.free(x + .5, y + .5, .8) && Math.hypot(x - z.bossAt.x, y - z.bossAt.y) > 4) all.push({ x: x + .5, y: y + .5 }); const out = [];
  for (let n = 0; n < 3 && all.length; n++) { let best = null, far = -1; for (let t = 0; t < 14; t++) { const p = rng.pick(all), v = Math.min(18, ...out.map(o => dist(o.x, o.y, p.x, p.y)), dist(p.x, p.y, z.spawn.x, z.spawn.y)); if (v > far) { far = v; best = p; } } out.push(best); } return out;
}
// ---------- while it is being told ----------
export const PAID = 3, bits = n => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1);
export class Yarn {
  constructor(w) {
    this.w = w; const q = this.q = w.zone.def.yarn; this.y = null; this.got = 0; this.asked = .4; this.over = false; this.heardBoss = false; this.things = wantsThings(q.g) ? lay(w.zone) : []; const y = w.yarns?.get(q.k); if (!wantsBoss(q.g)) { const b = this.boss; if (b) b.dead = b.gone = true; } else if (q.how) this.dress(null); this.teller = new Teller(this); if (y) this.give(y);
  }
  get boss() { return this.w.mobs.get(0); }
  get part() { return this.y?.p[this.q.i] || null; }
  dress(a) { const m = this.boss; if (!m) return; const { base } = m, d = beastDef(this.q.how, this.part?.nm || a?.n || 'Something somebody drew', a ? readArt(a.s) : null); m.def = d; m.base = base; }
  give(y) {
    this.y = y; const { w } = this, p = this.part; (w.yarns ||= new Map()).set(this.q.k, y); w.zone.def.name = y.t; if (y.a && this.q.how) this.dress(y.a); else if (p.nm && this.boss && wantsBoss(this.q.g)) { const m = this.boss, { base } = m; m.def = { ...m.def, name: p.nm }; m.base = base; } w.fx.push({ t: 'yarn', k: 'open' });
  }
  heard(p, m) {
    const w = this.w, [op, k, i, n, s] = m; if (k !== this.q.k && op !== '+') return; if (op === '?') { if (this.y) { const all = JSON.stringify(this.y), c = Math.ceil(all.length / 700); for (let i = 0; i < c; i++) w.send(['yn', p.id, '!', k, i, c, all.slice(i * 700, i * 700 + 700)]); } return; }
    if (op === 'T' || op === 'K' || op === 'L') return this.teller.heard(p, op, i, n, s); if (op === '+') { if (Number.isInteger(k) && k >= 0 && k < this.things.length) this.take(k, p.name); return; }
    if (op !== '!' || this.y || !Number.isInteger(i) || !Number.isInteger(n) || i < 0 || n < 1 || n > 9 || i >= n || typeof s !== 'string') return; const l = this.bits ||= []; l[i] = s.slice(0, 700); if (l.filter(q => q !== undefined).length < n) return; this.bits = null; let y = null; try { y = safeYarn(JSON.parse(l.join(''))); } catch { return; } if (y && yarnKey(y) === this.q.k) this.give(y);
  }
  take(i, who) { if (this.got >> i & 1) return; this.got |= 1 << i; const { w } = this, p = this.things[i], n = 3 - bits(this.got), nm = this.part?.th || THINGS[this.part?.k || 0].toLowerCase(); w.fx.push({ t: 'sfx', k: n ? 'pick' : 'quest' }, { t: 'ring', x: p.x, y: p.y, r: 1.3, el: 'phys' }); w.say(`${who ? `${who}: ` : ''}${who ? nm : nm[0].toUpperCase() + nm.slice(1)}, ${n ? `${3 - n} of 3` : 'all three'}`, 'good'); if (this.ready) w.fx.push({ t: 'yarn', k: 'ready' }); }
  get state() { return [this.got]; }
  follow(q) { if (Array.isArray(q) && Number.isInteger(q[0])) for (let i = 0; i < this.things.length; i++) if (q[0] >> i & 1) this.take(i, ''); }
  get ready() { return (!this.things.length || this.got === 7) && (!wantsBoss(this.q.g) || !!this.boss?.dead); }
  step(dt) {
    const { w } = this; if (!this.y && (this.asked -= dt) <= 0 && w.inZone().length) { this.asked = 1.3; w.send(['yn', '*', '?', this.q.k]); } this.teller.step(dt); if (w.zone.def.yarn !== this.q || w.me.dead || this.teller.me) return; this.things.forEach((p, i) => { if (!(this.got >> i & 1) && dist(p.x, p.y, w.me.x, w.me.y) < 1.15) { this.take(i, ''); w.send(['yn', '*', '+', i]); } });
  }
  fell(m) { const { w } = this; w.drop(rollLoot({ lvl: w.zone.def.lvl + 1, rank: 2, rarity: w.st.rarity + 20 + this.q.worth * 25, bonus: w.zone.def.eff.bonus }), m.x, m.y); if (this.ready) w.fx.push({ t: 'yarn', k: 'ready' }); }
  /** Where the arrow points. */
  goal() { const { w } = this, l = this.things.filter((_, i) => !(this.got >> i & 1)); if (l.length) return l.reduce((a, b) => dist(a.x, a.y, w.me.x, w.me.y) <= dist(b.x, b.y, w.me.x, w.me.y) ? a : b); return this.ready ? w.zone.exit : this.boss || w.zone.bossAt; }
  get line() { const s = this.words; return s[0].toUpperCase() + s.slice(1); }
  get words() { const p = this.part, b = wantsBoss(this.q.g) && !this.boss?.dead, left = 3 - bits(this.got), nm = p?.th || THINGS[p?.k || 0].toLowerCase(), who = this.boss?.def.name; if (this.things.length && left) return `${nm}: ${3 - left} of 3`; if (b) return `Find ${who}`; return this.q.g === 3 && dist(w0(this).x, w0(this).y, this.w.zone.exit.x, this.w.zone.exit.y) > 5 ? 'Get to the other end' : this.q.i + 1 < this.q.n ? 'Turn the page' : 'The last page'; }
  /** The last page has been read. Pays once for each part, and properly only for the first few stories of a day. */
  end() {
    if (this.over || !this.ready || this.q.i + 1 < this.q.n) return null; this.over = true; const { w } = this, ch = w.ch, lvl = w.zone.def.lvl, day = w.today?.date || '', y = ch.yarn ||= { n: 0, w: 0, t: 0, f: 0, d: '', c: 0, r: [] }; if (y.d !== day) { y.d = day; y.c = 0; } const again = y.r.includes(this.q.k), full = !again && y.c < PAID && this.q.g !== 3; y.n = Math.min(1e6, y.n + 1); if (full) y.c++; if (!again) y.r = [...y.r, this.q.k].slice(-60); if (this.mine) y.w = Math.min(1e6, y.w + 1); const T = this.teller; if (T.me) { y.t = Math.min(1e6, (y.t || 0) + 1); y.f = Math.min(1e6, (y.f || 0) + T.sum.f); }
    const pay = Math.round((40 + lvl * 16) * this.q.n * this.q.worth * (full ? 1 : .25) * (T.me ? 1 + Math.min(.8, T.sum.f * .1) : 1)), found = full ? rollLoot({ lvl: lvl + 1, rank: 2, rarity: w.st.rarity + 40 + this.q.n * 30 * this.q.worth, bonus: 40 }).filter(g => g.k === 'item').slice(0, 1) : []; ch.salt += pay; for (const g of found) if (!w.pickup(g, true)) w.drop([g], w.me.x, w.me.y); w.fx.push({ t: 'sfx', k: 'peal' }, { t: 'save' }); return { pay, found, first: !again };
  }
}
const w0 = q => q.w.me;
export function safeYarns(v) { if (!v || typeof v !== 'object') return undefined; const n = k => clamp(Math.floor(+v[k]) || 0, 0, 1e6), o = { n: n('n'), w: n('w'), t: n('t'), f: n('f'), d: typeof v.d === 'string' ? v.d.slice(0, 12) : '', c: clamp(n('c'), 0, 99), r: (Array.isArray(v.r) ? v.r : []).filter(k => /^[a-z0-9]{1,8}$/.test(k)).slice(-60) }; return o.n || o.w || o.r.length ? o : undefined; }
// ---------- the shelf ----------
export const UP = 3;
/** One person's paper: what they have on the shelf, and what they have read (1) or liked (2). */
export function safeShelf(v) { const o = { n: words(v?.n, 20) || 'Somebody', t: (Array.isArray(v?.t) ? v.t : []).slice(0, UP).map(safeYarn).filter(Boolean), r: {} }; if (v?.r && typeof v.r === 'object') for (const [k, q] of Object.entries(v.r).slice(-80)) if (/^[a-z0-9]{1,8}$/.test(k) && (q === 1 || q === 2)) o.r[k] = q; return o; }
/** All of it: every story with who wrote it, how many have read it and how many liked it, best first and new ones not forgotten. */
export function shelf(rows, me) { const out = new Map(); for (const row of rows) for (const y of row.t) { const k = yarnKey(y); if (!out.has(k)) out.set(k, { k, y, by: row.n, id: row.id, mine: row.id === me, read: 0, liked: 0 }); } for (const row of rows) for (const [k, q] of Object.entries(row.r)) { const e = out.get(k); if (e && e.id !== row.id) { e.read++; if (q === 2) e.liked++; } } return [...out.values()].sort((a, b) => (b.liked + 1) / (b.read + 2) - (a.liked + 1) / (a.read + 2) || (a.k < b.k ? -1 : 1)); }
