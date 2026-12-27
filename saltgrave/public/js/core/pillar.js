// Somebody in the salt. They stood still too long and it set round them. You can see who it is, what they can do and what they are holding,
// all before you break them out. Rub more salt in first and they come out worse, holding something better. Three times and no more.
import { Rng, dist } from './rng.js'; import { armsOf, affixPool, affixTop, makeItem } from './items.js'; import { AFFIXES, MONSTERS, RARE_MODS, mobXp } from './data.js'; import { plain } from './ownway.js'; import { seepSpot, taken, viewed } from './seep.js'; import { wakeSpots } from './wake.js';
export const FROM = 5, ODDS = .5, RUBS = 3, NEAR = 26, TOUGH = [1.8, 2.4, 3.1, 3.9], FIERCE = [1.1, 1.25, 1.45, 1.65]; // for every handful of salt, and less of it in the first places
const WHO = ['Aunt Sal', 'Tobias Crust', 'the Late Mr Finch', 'Perrin', 'Old Marrow', 'Little Bess', 'the Cooper', 'Nan Tuckett', 'the Second Mate', 'Hollis', 'the Man from the Ministry', 'Dora Pike', 'the Undertaker', 'Uncle Cod', 'Miss Amberley', 'the Piano Tuner'], SLOT = ['weapon', 'weapon', 'helm', 'body', 'gloves', 'boots', 'belt', 'ring', 'amulet'];
/** What each further handful costs. */
export const price = (lvl, n) => Math.round(lvl * [12, 30, 70][n] / 5) * 5;
/** Where they stand: by their own dice, on open floor, away from everything else. One, or now and then a row of three who were waiting for something. */
export function pillarSpots(z) {
  const rng = new Rng(`salted:${z.id}:${z.seed}`); if (rng.next() > ODDS) return null; const three = rng.next() < .16, f = z.flood(z.spawn.x, z.spawn.y), busy = [...taken(z), ...[seepSpot(z)].filter(Boolean), ...(wakeSpots(z) || [])];
  for (let i = 0; i < 500; i++) { const x = rng.int(3, z.w - 4) + .5, y = rng.int(3, z.h - 4) + .5, l = three ? [[-1.7, 0], [0, 0], [1.7, 0]] : [[0, 0]]; if (f[(x | 0) + (y | 0) * z.w] < 16 || dist(x, y, z.bossAt.x, z.bossAt.y) < 11 || busy.some(o => dist(o.x, o.y, x, y) < 4.2) || viewed(z, x, y) || (z.scenes || []).some(o => dist(o.x, o.y, x, y) < 7)) continue; let ok = true; const W = three ? 3 : 1; for (let b = -1; b <= 1 && ok; b++) for (let a = -W; a <= W && ok; a++) ok = z.at(x + a, y + b) === 1; if (ok) return l.map(([a, b]) => who(rng, z, x + a, y + b)); } return null;
}
function who(rng, z, x, y) { const lvl = z.def.lvl || 1, all = Object.keys(RARE_MODS).filter(k => !['gilded', 'shielding', 'grieving'].includes(k) && (RARE_MODS[k].from || 0) <= lvl), mods = []; while (mods.length < 4 && all.length) mods.push(...all.splice(rng.int(0, all.length - 1), 1)); return { x, y, type: rng.pick(z.def.mobs.filter(t => MONSTERS[t] && !MONSTERS[t].boss)), nm: rng.pick(WHO), mods, seed: rng.int(1, 1e9), n: 0, open: false, done: false, id: -1 }; }
export const pillarHere = w => { const d = w.zone.def; if (!plain(w) || d.lvl < FROM || !w.zone.bossAt || !d.mobs?.length) return null; const l = pillarSpots(w.zone); return l && l.every(p => p.type) ? new Pillar(w, l) : null; };
/** What this one is holding for somebody of this class: a yellow thing, of which the first so many lines are as good as they get. */
export function held(p, lvl, cls) {
  const rng = new Rng(`held:${p.seed}:${cls}`), slot = rng.pick(SLOT), o = { lvl: Math.max(1, Math.min(100, lvl + 1)), rar: 2, seed: rng.int(1, 2 ** 31 - 2), ...(slot === 'weapon' ? { base: rng.pick(armsOf(cls)) } : { slot }) }, it = makeItem(o); it.id = `salt${p.seed}`; const pool = affixPool(it);
  const l = it.mods.map(m => [m, AFFIXES.find(a => a.id === m.a)]).sort((a, b) => a[0].v / affixTop(a[1], it) - b[0].v / affixTop(b[1], it)); it.mods = l.map(q => q[0]); for (const [i, [m, a]] of l.entries()) if (pool.includes(a)) { const k = i < p.n + 1 ? 1 : i < p.n + 2 ? .8 : 0, v = affixTop(a, it) * k; m.v = Math.max(m.v, a.dec ? Math.round(v * 10) / 10 : Math.round(v)); } return it;
}
const num = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, v | 0)) : a;
export class Pillar {
  constructor(w, l) { this.w = w; this.l = l; this.tell = 2; this.asked = 0; }
  get lvl() { return this.w.mobs.get(0)?.lvl || this.w.zone.def.lvl; }
  lvlOf(p) { return this.lvl + 1 + p.n; }
  traits(p) { return p.mods.slice(0, p.n + 1); }
  holds(p) { return held(p, this.lvl, this.w.ch.cls); }
  near() { const { me } = this.w, i = this.l.findIndex(p => !p.open && dist(p.x, p.y, me.x, me.y) < 1.8); return i < 0 ? null : { k: 'pillar', i, label: 'Look who is in the salt' }; }
  use(i) { if (this.l[i] && !this.l[i].open) this.w.fx.push({ t: 'pillar', i }); }
  rub(i) { const p = this.l[i], { w } = this; if (!p || p.open || p.n >= RUBS) return false; const c = price(this.lvl, p.n); if (w.ch.salt < c) return false; w.ch.salt -= c; p.n++; w.send(['ps', 1, i, p.n]); this.dust(p, 'crack'); w.fx.push({ t: 'save' }); return true; }
  dust(p, k) { this.w.fx.push({ t: 'pop', x: p.x, y: p.y, el: 'phys', r: 1.2 }, { t: 'sfx', k, x: p.x, y: p.y }); }
  /** Break it. Whoever owns the place lets them out; anybody else asks. */
  free(i) { const p = this.l[i], { w } = this; if (!p || p.open) return; if (!w.owner) { if (w.time - this.asked > 1) { this.asked = w.time; w.send(['ps', 0, i, p.n]); } return; } const id = w.nextAdd; w.summon(p.type, p.x, p.y, this.lvlOf(p), 2, `${cap(p.nm)}|${this.traits(p).join()}|1`); const m = w.mobs.get(id); if (m) m.awake = true; w.send(['ps', 2, i, id, p.n]); this.out(p, id); }
  out(p, id) { const { w } = this; p.open = true; p.id = id; p.at = w.time; { const m = w.mobs.get(id); if (m && !m.salted) { m.salted = true; const k = Math.min(1, .3 + this.lvl / 28); m.base *= 1 + (TOUGH[p.n] - 1) * k; m.dmg *= 1 + (FIERCE[p.n] - 1) * k; } } w.fx.push({ t: 'ring', x: p.x, y: p.y, r: 2.6, el: 'phys', heavy: true }, { t: 'boom', x: p.x, y: p.y, r: 1.8, el: 'phys' }, { t: 'shake', v: .5 }, { t: 'sfx', k: 'slam', x: p.x, y: p.y }); if (dist(p.x, p.y, w.me.x, w.me.y) < NEAR) w.say(`${cap(p.nm)} is out, and not grateful`, 'bad'); }
  heard(q, m) {
    const { w } = this, i = m[2], p = Number.isInteger(i) ? this.l[i] : null; if (m[1] === 3) { if (!q.ow || !Array.isArray(m[2])) return; this.l.forEach((p, j) => { const v = num(m[2][j], 0, 7); p.n = Math.max(p.n, Math.min(RUBS, v & 3)); if (v & 4 && !p.open) { p.open = true; p.at = -9; } }); return; }
    if (!p) return; if (m[1] === 0) { if (!w.owner) return; if (p.open) return this.state(); p.n = Math.max(p.n, num(m[3], 0, RUBS)); this.free(i); } else if (m[1] === 1) { const n = num(m[3], 0, RUBS); if (n > p.n && !p.open) { p.n = n; this.dust(p, 'crack'); w.fx.push({ t: 'pillared', i }); } } else if (m[1] === 2 && q.ow && !p.open) { p.n = num(m[4], 0, RUBS); this.out(p, num(m[3], 0, 1e9)); w.fx.push({ t: 'pillared', i }); }
  }
  state() { this.tell = 4; this.w.send(['ps', 3, this.l.map(p => p.n + (p.open ? 4 : 0))]); }
  fell(m) {
    const { w } = this, p = this.l.find(p => p.open && !p.done && p.id === m.id); if (!p) return; p.done = true; if (dist(m.x, m.y, w.me.x, w.me.y) > NEAR) return; const s = w.ch.pil ||= { n: 0, b: 0 }; s.n++; s.b = Math.max(s.b, p.n);
    w.xp(mobXp(this.lvlOf(p)) * (5 + p.n * 3), this.lvlOf(p)); const { id, ...it } = this.holds(p); w.drop([{ k: 'item', sure: true, item: { ...it, id: `k${id}${Math.random().toString(36).slice(2, 8)}` } }], m.x, m.y); w.say(`${cap(p.nm)} lets go of it`, 'good'); w.fx.push({ t: 'save' });
  }
  step(dt) { const { w } = this; if (w.owner && w.peers.size && (this.tell -= dt) <= 0) this.state(); if (!this.seen && this.l.some(p => !p.open && dist(p.x, p.y, w.me.x, w.me.y) < 6)) { this.seen = true; if (w.ch.tips && !w.ch.tips.pillar) { w.ch.tips.pillar = 1; w.say('There is somebody in that salt, and they are holding something', 'chat'); } } }
}
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const safePil = v => { if (!v || typeof v !== 'object') return undefined; const n = num(v.n, 0, 1e6); return n ? { n, b: num(v.b, 0, RUBS) } : undefined; };
