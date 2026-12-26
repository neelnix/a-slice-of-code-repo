// The Powder Line. A field full of things somebody buried, a plunger, and a few charges. Lay them one after another, each
// within reach of the last, and push. Whatever is near a charge comes up: graves, crates, jars, and stones with a rule on them,
// which then holds for the whole field. So the work is in deciding what to leave in the ground.
// Where everything lies is part of the zone. Whoever runs the monsters keeps the line; the rest ask, and are told.
import { MONSTERS, UNIQUES, ZONES, ZONE_ORDER, mobDmg, mobXp } from './data.js';
import { Rng, dist } from './rng.js';
import { makeItem, rollLoot } from './items.js';
import { today } from './jobs.js';
export const LINE_AFTER = 5, CHARGES = 7, REACH = 5.4, BLAST = 2.6, GAP = 2.9, KEGS = 9, MID = 25;
const R = v => Math.round(v * 100) / 100, int = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0)), C = Math.cos, S = Math.sin;
export const KINDS = { grave: 'A grave', big: 'Somebody important', crate: 'A crate', jar: 'A jar', stone: 'A stone', keel: 'A whole ship' };
// Each stone gives with one hand and takes with the other, for the whole field.
export const LAWS = {
  stubborn: { bad: 'They have half as much life again', good: 'A second find in every crate' },
  cruel: { bad: 'They hit a third harder', good: 'Crates hold much rarer things' },
  crowded: { bad: 'Two more in every grave', good: 'Half as much experience again' },
  hasty: { bad: 'They are a quarter faster', good: 'Jars hold twice as much' },
  proud: { bad: 'Every grave has a leader', good: 'One crate in five hides a unique' },
  short: { bad: 'The fuse burns five times as fast', good: 'Salt in every crate' },
};
export const lineUniques = () => UNIQUES.filter(u => u.line);
export const lineOpen = ch => ch.quests.length >= LINE_AFTER;
export function safeLine(v) { if (!v || typeof v !== 'object') return undefined; const o = { k: int(v.k, KEGS), best: int(v.best, 99), n: int(v.n, 99999), b: int(v.b, 9999) }; if (!Object.values(o).some(Boolean) && !v.d) return undefined; if (typeof v.d === 'string' && /^\d{4}-\d\d?-\d\d?$/.test(v.d)) o.d = v.d; return o; }
// One keg a day is left at the harbour; the rest you find on bosses.
export const kegs = (ch, day = today()) => (ch.line?.k || 0) + (ch.line?.d === day ? 0 : 1);
export function spendKeg(ch, day = today()) { const l = ch.line ||= { k: 0, best: 0, n: 0, b: 0 }; if (l.d !== day) l.d = day; else if (l.k > 0) l.k--; else return false; return true; }
export function findKeg(w, m) {
  const ch = w.ch; if (!lineOpen(ch) || w.powder || !m.def.boss || (ch.line?.k || 0) >= KEGS || Math.random() > .3) return false; const l = ch.line ||= { k: 0, best: 0, n: 0, b: 0 }; l.k++;
  w.say(`A keg of powder. You have ${kegs(ch)}. There is a field for those on the map, under Dares`, 'good'); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' }); return true;
}
export function lineId(ch, rnd = Math.random) { const l = ZONE_ORDER.slice(1, Math.max(2, ch.quests.length + 1)).filter(z => ZONES[z].boss).slice(-8), z = l[rnd() * l.length | 0]; return `line.${z}.${String(Math.min(99, Math.max(ZONES[z].lvl, ch.lvl))).padStart(2, '0')}`; }
export function lineDef(id) {
  const m = /^line\.([a-z]+)\.(\d\d)$/.exec(id), was = m && ZONES[m[1]], lvl = m && +m[2]; if (!was || !was.boss || ZONE_ORDER.indexOf(m[1]) < 1 || lvl < was.lvl) return null;
  return { name: 'The Low Field', line: true, base: m[1], lvl, top: lvl + 1, set: was.set, gen: 'arena', size: 50, packs: 0, mobs: was.mobs, boss: null, keel: was.boss, next: null, prev: 'quay', blurb: 'Everything anybody ever wanted forgotten.', eff: { hp: 1.4, dmg: 1.45, spd: 1, packs: 1, rares: 1, bonus: 30 } };
}
export function makeLine(z, def, seed, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); const rng = new Rng(`line:${z.id}:${seed}`), a1 = rng.range(0, 6.28), a2 = rng.range(0, 6.28);
  const edge = a => 16.4 + S(a * 3 + a1) * 1.5 + S(a * 5 + a2) * 1; for (let y = 1; y < z.h - 1; y++) for (let x = 1; x < z.w - 1; x++) { const d = Math.hypot(x + .5 - MID, y + .5 - MID), e = edge(Math.atan2(y + .5 - MID, x + .5 - MID)); if (d < e) z.set(x, y, FLOOR); else if (d < e + 1.7) z.set(x, y, WALL); }
  z.plunger = { x: MID + .5, y: MID + 12.5 }; z.spawn = { x: MID + .5, y: MID + 14 }; z.bossAt = { x: MID, y: MID }; z.lights.push({ ...z.plunger, r: 6, k: 'lamp0' });
  for (let i = 0; i < 5; i++) { const a = rng.range(0, 6.28), d = rng.range(5, 13), x = Math.round(MID + C(a) * d), y = Math.round(MID + S(a) * d); if (dist(x, y, z.plunger.x, z.plunger.y) < 5) continue; const k = i < 3 ? POOL : WALL; for (const [p, q] of rng.pick([[[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [0, 1], [1, 1], [0, 2]]])) z.set(x + p, y + q, k); }
  // You arrive on dry, open ground, whatever the edge of the field was doing there.
  for (let y = Math.floor(z.plunger.y) - 3; y < z.spawn.y + 2; y++) for (let x = MID - 2; x < MID + 3; x++) if (y < z.h - 1) z.set(x, y, FLOOR); for (let x = MID - 3; x < MID + 4; x++) for (let y = Math.floor(z.plunger.y); y < Math.min(z.h, z.spawn.y + 3); y++) if (z.at(x, y) !== FLOOR) z.set(x, y, WALL);
  const reach = z.flood(z.spawn.x, z.spawn.y); z.buried = []; const clear = (x, y, d) => reach[(x | 0) + (y | 0) * z.w] >= 0 && z.free(x, y, .8) && dist(x, y, z.plunger.x, z.plunger.y) > 3.6 && z.buried.every(o => dist(o.x, o.y, x, y) > d), add = (k, x, y, more) => z.buried.push({ i: z.buried.length, k, x: R(x), y: R(y), ...more });
  // The ship lies as far off as there is, then clumps of two and three with room between.
  let far = null; for (let i = 0; i < 300; i++) { const x = rng.range(6, 44), y = rng.range(6, 24); if (!clear(x, y, 3) || !z.free(x, y, 1.4)) continue; const d = dist(x, y, z.plunger.x, z.plunger.y); if (d < 27 && (!far || d > far.d)) far = { x, y, d }; } if (far) add('keel', far.x, far.y);
  const laws = rng.shuffle(Object.keys(LAWS)).slice(0, 5), todo = rng.shuffle([...Array(10).fill('grave'), ...Array(3).fill('big'), ...Array(10).fill('crate'), ...Array(5).fill('jar'), ...laws.map(l => 'stone.' + l)]);
  for (let i = 0; i < 1500 && todo.length; i++) { const x = rng.range(7, 43), y = rng.range(7, 43); if (!clear(x, y, 3.3)) continue; const n = Math.min(todo.length, rng.chance(.3) ? 1 : rng.chance(.6) ? 2 : 3), turn = rng.range(0, 6.28); for (let j = 0; j < n; j++) { const p = j ? { x: x + C(turn + j * 2.2) * rng.range(1.5, 1.9), y: y + S(turn + j * 2.2) * rng.range(1.5, 1.9) } : { x, y }; if (!clear(p.x, p.y, 1.35)) continue; const [k, law] = todo.pop().split('.'); add(k, p.x, p.y, law ? { law } : {}); } }
  z.area = 800; return z;
}
const PH = ['lay', 'burn', 'over'];
export class Powder {
  constructor(w) { this.w = w; this.phase = 'lay'; this.pts = []; this.fired = 0; this.t = 0; this.dug = new Set(); this.laws = []; this.mineT = -9; this.quiet = 0; this.all = w.zone.buried; this.at = w.zone.plunger; if (!w.ch.tips.stones) w.after(5, () => { if (w.powder !== this || this.phase !== 'lay') return; w.ch.tips.stones = 1; w.say('Stand by a stone to read it. Dig it up, and what it says is true for the whole field', 'chat'); }); }
  get folk() { return 1 + this.w.inZone().filter(p => p.fresh).length; }
  get left() { return CHARGES - this.pts.length; }
  get tip() { const p = this.pts.at(-1); return p ? { x: p[0], y: p[1] } : this.at; }
  has(l) { return this.laws.includes(l); }
  near4(x, y) { return this.all.filter(b => dist(b.x, b.y, x, y) <= BLAST); }
  // Everything the line would bring up as it lies now.
  get lined() { return this.all.filter(b => this.pts.some(p => dist(b.x, b.y, p[0], p[1]) <= BLAST)); }
  ok(x, y) { return this.phase === 'lay' && this.pts.length < CHARGES && dist(x, y, this.tip.x, this.tip.y) <= REACH && dist(x, y, this.tip.x, this.tip.y) > 1.2 && dist(x, y, this.at.x, this.at.y) > 2.2; }
  // ---------- what you can press ----------
  near() {
    const { me } = this.w; if (this.phase !== 'lay') return null; const n = this.pts.length;
    if (dist(me.x, me.y, this.at.x, this.at.y) < 1.9) return { k: 'powder', do: 'p', label: n ? `Push it down. ${n} charge${n > 1 ? 's' : ''}` : 'The plunger. Lay a charge first', short: !n };
    if (n && dist(me.x, me.y, this.tip.x, this.tip.y) <= 1.2) return { k: 'powder', do: 'b', label: 'Take this one back' };
    if (this.ok(me.x, me.y)) return { k: 'powder', do: 'l', label: `Lay a charge. ${this.left} left` }; return null;
  }
  use(n) {
    const w = this.w, { me } = w; if (this.phase !== 'lay') return; if (n.do === 'p' && !this.pts.length) return w.say('Walk out a little way and lay one', 'bad'); const m = ['pl', n.do, ...(n.do === 'l' ? [R(me.x), R(me.y)] : n.do === 'b' ? [this.pts.length] : [])]; if (!w.owner) { w.send(m); this.mineT = w.time; if (n.do === 'p') return; } this.act(m);
  }
  act(m) {
    const w = this.w; if (this.phase !== 'lay') return;
    if (m[1] === 'l' && Number.isFinite(m[2] + m[3]) && this.ok(m[2], m[3])) { this.pts.push([m[2], m[3]]); w.fx.push({ t: 'sfx', k: 'pick', x: m[2], y: m[3] }); if (this.pts.length === CHARGES) w.say('That was the last charge. Back to the plunger', 'good'); }
    else if (m[1] === 'b' && m[2] === this.pts.length && this.pts.length) { const p = this.pts.pop(); w.fx.push({ t: 'sfx', k: 'pick', x: p[0], y: p[1] }); }
    else if (m[1] === 'p' && this.pts.length && w.owner) this.go('burn');
  }
  heard(m) { if (this.w.owner) this.act(m); }
  go(phase) {
    if (PH.indexOf(phase) <= PH.indexOf(this.phase)) return; this.phase = phase; const w = this.w; this.t = phase === 'burn' ? 1.9 : 0;
    if (phase === 'burn') { w.say('The fuse is lit. Stand clear of the charges', 'bad'); w.fx.push({ t: 'sfx', k: 'curse' }, { t: 'sfx', k: 'chest', x: this.at.x, y: this.at.y }); }
    if (phase === 'over') this.end();
  }
  // Charge i goes off, on every screen.
  blow(i, late) {
    const w = this.w, p = this.pts[i], z = w.zone; this.fired = i + 1; if (!p) return; const up = this.near4(...p).filter(b => !this.dug.has(b.i)); if (!late) w.fx.push({ t: 'boom', x: p[0], y: p[1], r: BLAST, el: 'fire' }, { t: 'ring', x: p[0], y: p[1], r: BLAST + .6, el: 'fire', heavy: true }, { t: 'shake', v: .5 }, { t: 'sfx', k: 'slam', x: p[0], y: p[1] });
    for (const b of up) { this.dug.add(b.i); b.upT = w.time; if (b.k === 'stone') { this.laws.push(b.law); const L = LAWS[b.law], e = z.def.eff; if (b.law === 'stubborn') e.hp *= 1.5; if (b.law === 'cruel') e.dmg *= 1.33; if (b.law === 'hasty') e.spd *= 1.25; if (!late) w.say(`${L.bad}. ${L.good}`, 'chat'); } }
    for (const b of up) { if (b.k === 'crate' || b.k === 'keel') z.chests.push({ id: z.chests.length, x: b.x, y: b.y, open: false, big: b.k === 'keel', line: true }); if (b.k === 'jar' && !late && !w.me.dead) w.drop(this.jar(), b.x, b.y); }
    if (w.owner) this.raise(up);
  }
  raise(up) {
    const w = this.w, z = w.zone, lvl = z.def.lvl, L = z.def.mobs, n = this.folk, one = (b, rar, type = L[Math.random() * L.length | 0]) => { const a = Math.random() * 6.283, d = Math.random() * 1.6; w.summon(type, b.x + C(a) * d, b.y + S(a) * d, lvl, rar); };
    for (const b of up) if (b.k === 'grave' || b.k === 'big') { const type = L[Math.random() * L.length | 0], many = (b.k === 'big' ? 3 : 5) + (this.has('crowded') ? 2 : 0) + (n - 1); for (let i = 0; i < many; i++) one(b, Math.random() < .12 ? 1 : 0, type); if (b.k === 'big' || this.has('proud')) one(b, b.k === 'big' ? 2 : 1); } else if (b.k === 'keel') w.summon(z.def.keel, b.x, b.y, lvl + 1, 3);
  }
  jar() { const l = [{ k: 'cur', id: 'making', n: 1 }, { k: 'cur', id: 'chaos', n: 1 }, { k: 'cur', id: 'turning', n: 2 }].sort(() => Math.random() - .5).slice(0, 2); return this.has('hasty') ? l.map(q => ({ ...q, n: q.n * 2 })) : l; }
  // Over and above what is in any chest.
  opened(c) {
    const w = this.w, lvl = w.zone.def.lvl + 1, out = [], more = rank => out.push(...rollLoot({ lvl, rank, rarity: w.st.rarity + (this.has('cruel') ? 90 : 0), bonus: 40 })); more(1); if (this.has('stubborn')) more(1); if (this.has('short')) out.push({ k: 'salt', n: 30 + lvl * 9 });
    if (c.big) { more(2); more(2); } if (Math.random() < (c.big ? .55 : .03)) out.push(this.prize()); if (this.has('proud') && Math.random() < .2) out.push({ k: 'item', item: makeItem({ lvl, rar: 3 }) }); if (!out.some(d => d.k === 'salt')) out.push({ k: 'salt', n: 20 + lvl * 4 }); /* never an empty crate */ w.drop(out, c.x, c.y);
  }
  prize() { const w = this.w, all = lineUniques(), left = all.filter(u => !w.ch.found.includes(u.id)), l = left.length ? left : all; return { k: 'item', item: makeItem({ lvl: w.zone.def.lvl + 1, rar: 3, unique: l[Math.random() * l.length | 0].id }) }; }
  end() {
    const w = this.w, l = w.ch.line ||= { k: 0, best: 0, n: 0, b: 0 }, n = this.dug.size, lvl = w.zone.def.lvl, best = n > l.best && l.best > 0; w.zone.exit = { x: this.at.x, y: this.at.y + 1.2 }; w.bossDead = true; l.n = Math.min(99999, l.n + n); l.best = Math.max(l.best, n); if ([...this.dug].some(i => this.all[i].k === 'keel')) l.b++;
    w.xp(mobXp(lvl) * (6 + n * 2.2) * (this.has('crowded') ? 1.5 : 1), lvl); w.say(`${n} thing${n === 1 ? '' : 's'} out of the ground${best ? ', your most yet' : ''}. The crates are yours`, 'good'); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' });
  }
  // ---------- time ----------
  get state() { return [PH.indexOf(this.phase), this.fired, ...this.pts.flat()]; }
  follow(s) {
    if (!Array.isArray(s) || !s.every(Number.isFinite) || !PH[s[0]] || s.length % 2) return; if (this.phase === 'lay' && (this.w.time - this.mineT > .9 || s[0])) this.pts = Array.from({ length: Math.min(CHARGES, (s.length - 2) / 2) }, (_, i) => [s[2 + i * 2], s[3 + i * 2]]); if (s[0] > PH.indexOf(this.phase)) this.go(s[0] === 2 && this.phase === 'lay' ? 'burn' : PH[s[0]]); if (this.phase !== 'lay') for (let g = 0; this.fired < s[1] && this.fired < this.pts.length && g < 9; g++) this.blow(this.fired, s[1] - this.fired > 1); if (s[0] === 2) this.go('over');
  }
  step(dt) {
    const w = this.w; if (this.phase !== 'burn' || !w.owner) return; const was = this.t, warn = 1.15; this.t -= dt; const p = this.pts[this.fired];
    if (p) { if (was > warn && this.t <= warn || was <= 0) w.attack(['a', p[0], p[1], BLAST, warn * 1000, Math.round(mobDmg(w.zone.def.lvl) * 1.5), w.zone.def.lvl, 'fire']); if (this.t <= 0) { this.blow(this.fired); this.t = this.has('short') ? warn + .05 : GAP; } return; }
    this.quiet = [...w.mobs.values()].some(m => m.add && !m.dead) ? 0 : this.quiet + dt; if (this.quiet > 1.2) this.go('over');
  }
}
