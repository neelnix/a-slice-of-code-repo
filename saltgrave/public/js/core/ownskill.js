// A skill of your own: a shape, an element and two twists. The whole recipe is its id (ownb1ad), so anybody who sees one go off knows how it goes.
import { CLASSES, SKILLS } from './data.js'; import { FORKS } from './hands.js';
export const OWN_LVL = 10, OWN_MOST = 3, OWN_THIRD = 300;
/** letter: name, what it does, the picture it borrows, tags, and the numbers. eff is a share of the weapon; spells take it as base damage. */
export const SHAPES = {
  b: ['Bolt', 'flies where you point it, through one and into the next', 'harpoon', ['proj'], { exec: 'proj', eff: 1.32, mana: 5, cd: 0, time: .5, speed: 15, n: 1, pierce: 1, life: .9, size: .3, sprite: 'bolt' }],
  r: ['Ring', 'goes out from you in every direction', 'ghostfire', ['area'], { exec: 'nova', eff: 1.5, mana: 12, cd: 0, time: .66, r: 3.6 }],
  s: ['Spark', 'jumps from one to the next, four times', 'arc', [], { exec: 'chain', eff: 1.4, mana: 9, cd: 0, time: .58, range: 8, chains: 3 }],
  w: ['Weather', 'comes down on a patch of ground for a while', 'rain', ['area'], { exec: 'rain', eff: .37, mana: 14, cd: 0, time: .7, r: 2.6, range: 9, dur: 2.2, every: .28 }],
  k: ['Keg', 'is thrown, waits a moment, and goes off', 'keg', ['area'], { exec: 'keg', eff: 4, mana: 12, cd: 1.4, time: .4, r: 2.6, range: 7, delay: .85 }],
  l: ['Line', 'goes straight through everything in front of you', 'drag', ['area'], { exec: 'drag', eff: 4.6, mana: 12, cd: 2, time: .55, range: 7.5, width: 1.7 }],
  c: ['Cut', 'takes in whatever is right in front of you', 'swing', ['area'], { exec: 'arc', eff: 1.5, mana: 0, cd: 0, time: .52, r: 2.3, arc: 1.25 }],
  f: ['Fence', 'stands across the way and hurts whoever crosses', 'wildfire', ['area'], { exec: 'wall', eff: .26, mana: 15, cd: 0, time: .6, r: .95, range: 8, dur: 4, every: .4 }],
};
export const STUFFS = [['phys', 'Iron'], ['fire', 'Fire'], ['cold', 'Ice'], ['storm', 'Storm']];
const big = (s, k) => { for (const q of ['r', 'size', 'width', 'reach']) if (s[q]) s[q] *= k; if (s.exec === 'drag' || s.exec === 'chain') s.range *= 1.2; };
/** letter: name, what you are told, how it changes the numbers, then stats and flags it brings */
export const TWISTS = {
  b: ['Big', 'A third wider all round', s => { big(s, 1.34); s.eff *= .9; }],
  t: ['Twice', 'Goes again by itself, a moment later', s => { s.eff *= .57; s.mana *= 1.2; }, { echo: 1 }],
  w: ['Three ways', 'Three of them at once', s => { s.eff *= .47; s.mana *= 1.25; if (s.exec === 'proj') { s.n = 3; s.spread = .4; } else s.three = true; }],
  q: ['Quick', 'Half again as fast', s => { s.time *= .66; s.cd *= .66; s.eff *= .74; s.mana *= .8; }],
  h: ['Heavy', 'Slower, and it knocks them back', s => { s.time *= 1.3; s.eff *= 1.42; s.knock = .7; s.mana *= 1.2; }],
  p: ['Pulls', 'Drags them in instead', s => { s.eff *= .92; }, null, { pull: 1 }],
  g: ['Stays', 'Leaves the ground burning behind it', s => { s.eff *= .84; s.mana *= 1.15; }, null, { glow: 1 }],
  d: ['Drinks', 'Gives you back some of what it takes', s => { s.eff *= .86; }, { leech: 2.5 }],
  f: ['Free', 'Costs nothing at all', s => { s.eff *= .82; s.mana = 0; }],
  k: ['Cruel', 'Finds the soft places far more often', s => { s.eff *= .88; }, { crit: 90, critMult: 35 }],
};
const RULE = new RegExp(`^own([${Object.keys(SHAPES).join('')}])([0-3])([as])([${Object.keys(TWISTS).join('')}]{2,3})$`);
export const readOwn = id => { const m = typeof id === 'string' && RULE.exec(id); return m && [...m[4]].every((k, i, l) => !i || l[i - 1] < k) ? { shape: m[1], el: +m[2], how: m[3], twists: [...m[4]] } : null; };
export const ownId = q => `own${q.shape}${q.el}${q.how}${[...q.twists].sort().join('')}`;
/** Weapon or spell: whatever that class is built for. */
export const howOf = cls => CLASSES[cls].skills.some(k => SKILLS[k].tags.includes('spell')) ? 's' : 'a';
/** Puts it among the skills, where only somebody who has the id will find it. */
export function learnOwn(id, name) {
  const q = readOwn(id); if (!q) return null; const had = Object.hasOwn(SKILLS, id) && SKILLS[id]; if (had) { if (name) had.name = name; return had; } const [n, , pic, tags, base] = SHAPES[q.shape], [el, stuff] = STUFFS[q.el], s = { ...base }, st = {}, f = {}; for (const t of q.twists) { const [, , go, a, b] = TWISTS[t]; go(s); for (const k in a) st[k] = (st[k] || 0) + a[k]; Object.assign(f, b); }
  const spell = q.how === 's', melee = q.shape === 'c' && !spell; Object.assign(s, { name: name || `${stuff} ${n.toLowerCase()}`, lvl: OWN_LVL, el, tags: [spell ? 'spell' : 'attack', ...(melee ? ['melee'] : []), ...tags], desc: `${stuff}. It ${SHAPES[q.shape][1]}. ${q.twists.map(t => TWISTS[t][1]).join('. ')}.`, made: { id, pic, st, f, shape: q.shape } }); s.mana = Math.round(s.mana); if (spell) { s.base = s.eff * 9.6; s.grow = 1; delete s.eff; }
  Object.defineProperty(SKILLS, id, { value: s, configurable: true, enumerable: false }); Object.defineProperty(FORKS, id, { value: [], configurable: true, enumerable: false }); return s;
}
/** Read back from a save: [{ k: id, n: name }]. Has to run before anything asks what is on the bar. */
export function safeOwn(v, clean) { const l = [], seen = new Set(); for (const q of Array.isArray(v) ? v : []) { if (l.length >= OWN_MOST || !readOwn(q?.k) || seen.has(q.k)) continue; const n = typeof q.n === 'string' && q.n.trim() ? clean(q.n) : ''; const x = Math.min(99999, Math.max(0, Math.floor(+q.x) || 0)); if (q.k.length > 8 && x < OWN_THIRD) continue; seen.add(q.k); l.push({ k: q.k, ...(n ? { n } : {}), ...(x ? { x } : {}) }); learnOwn(q.k, n || undefined); } return l.length ? l : undefined; }
/** Wherever the old one stands, on the bar or in a saved build, the new one (or nothing) stands instead. */
const swap = (ch, was, to) => { for (const o of [ch, ...Object.values(ch.pegs || {})]) { if (!o?.bar) continue; o.bar = o.bar.map(k => k === was ? to : k); if (o.sockets?.[was]) { if (to) o.sockets[to] = o.sockets[was]; delete o.sockets[was]; } } };
/** Keeps a new one, or changes an old one where it stands: on the bar, with its runes. */
export function keepOwn(ch, id, name, was) {
  if (!readOwn(id)) return false; const l = ch.own ||= [], at = was ? l.findIndex(q => q.k === was) : -1; if (l.some((q, i) => q.k === id && i !== at) || at < 0 && l.length >= OWN_MOST) return false; const x = at < 0 ? 0 : l[at].x || 0; if (id.length > 8 && x < OWN_THIRD) return false; learnOwn(id, name || undefined); const q = { k: id, ...(name ? { n: name } : {}), ...(x ? { x } : {}) };
  if (at < 0) l.push(q); else { l[at] = q; if (was !== id) swap(ch, was, id); } return true;
}
/** What other people have been seen using since the page was opened, newest first. */
export const SEEN = [];
export function sawOwn(id, who) { const i = SEEN.findIndex(q => q.k === id); if (i === 0) return; if (i > 0) SEEN.splice(i, 1); SEEN.unshift({ k: id, who: String(who || 'Somebody').slice(0, 16) }); SEEN.length = Math.min(SEEN.length, 4); }
/** Their recipe as this class would do it, with no more twists than are allowed yet. */
export const likeTheirs = (id, cls, most = 2) => { const q = readOwn(id); return q && { ...q, how: howOf(cls), twists: q.twists.slice(0, most) }; };
/** Another one felled with it. True when that was the one that earned the third twist. */
export function usedOwn(ch, id, by = 1) { const q = ch.own?.find(q => q.k === id); if (!q) return false; const was = q.x || 0; q.x = Math.min(99999, was + by); return was < OWN_THIRD && q.x >= OWN_THIRD; }
export function dropOwn(ch, id) { ch.own = (ch.own || []).filter(q => q.k !== id); if (!ch.own.length) delete ch.own; swap(ch, id, null); if (!ch.bar[0]) ch.bar[0] = CLASSES[ch.cls].skills[0]; }
/** The three-way ones: three goes at once, from three places or in three directions. */
export function threeWays(w, src, sid, sk, ax, ay, n, own, seed) {
  const x = src.x, y = src.y, a = Math.atan2(ay - y, ax - x), d = Math.max(1.5, Math.hypot(ax - x, ay - y)), nova = sk.exec === 'nova'; for (const i of [0, 1, 2]) { const m = { ...n, part: true, mute: i > 0 }; if (nova) { const b = a + i * 2.094, q = { id: src.id, cls: src.cls, x: x + Math.cos(b) * 2.1, y: y + Math.sin(b) * 2.1 }; w.exec(q, sid, q.x + Math.cos(b), q.y + Math.sin(b), m, own, seed + i); } else { const b = a + (i - 1) * (sk.exec === 'arc' ? 1.9 : .5); w.exec(src, sid, x + Math.cos(b) * d, y + Math.sin(b) * d, m, own, seed + i); } }
}
