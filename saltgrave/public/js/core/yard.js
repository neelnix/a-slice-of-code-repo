// The practice yard: straw men to hit, and somebody counting. Nothing here dies, pays or teaches: it only answers how hard
// you hit, with what, and whether that new thing is better than the old one. The straw men are yours alone, on your own screen.
import { ZONES, ZONE_ORDER, SKILLS } from './data.js';
import { makeMob } from './mobs.js';
import { react } from './react.js';
import { itemName } from './items.js';
export const YARD = { name: 'The Practice Yard', yard: true, seed: 1, lvl: 1, top: 1, set: 'orchard', gen: 'yard', size: 30, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'They have been hit before.', eff: null };
export const GATE = { x: 23.2, y: 14.8 }, HERE = 15, REST = 3, SETS = {
  one: { name: 'One on its own', text: 'As tough as a rare monster your level.' },
  crowd: { name: 'A crowd', text: 'Seven ordinary ones, close together.' },
  moving: { name: 'One that will not stand still', text: 'As tough as a rare monster, on wheels.' },
  boss: { name: 'The big one', text: 'As tough as a boss your level. Counts as one, too.' },
};
export function carveYard(z, disc) { disc(z, HERE, HERE, 9.5); return { spawn: { x: HERE, y: HERE + 6 }, boss: { x: HERE, y: HERE - 5 } }; }
export function dressYard(z, POOL) {
  z.finds = []; z.exit = null; z.npcs = [{ k: 'stairs', to: 'quay', name: 'Back to the harbour', x: HERE + 3.4, y: HERE + 7.4 }, { k: 'tally', name: 'The tally board', x: HERE - 4.6, y: HERE + 5.2 }]; z.set(z.npcs[1].x, z.npcs[1].y, POOL);
  for (let i = 0; i < 12; i++) { const q = (i + .5) / 12 * 6.283, x = HERE + Math.cos(q) * 8.9, y = HERE + Math.sin(q) * 8.9; if (Math.hypot(x - z.npcs[0].x, y - z.npcs[0].y) < 2.4) continue; if (i % 3 === 1) z.lights.push({ x, y, r: 5, k: 'lamp' }); z.props.push({ k: i % 3 === 1 ? 'lamp' : 'crate', x, y, v: i % 3, solid: true }); z.set(x, y, POOL); }
  z.lights.push({ x: HERE, y: HERE, r: 9, k: 'lamp' }); return z;
}
const col = ['#8a5b45', '#5e7a80', '#e8c45e'], DEF = { name: 'Straw man', hp: 1, dmg: 0, spd: 0, r: .4, body: 'scarecrow', moves: [], col };
const BIG = { ...DEF, name: 'The big straw man', boss: true, r: .75, col: ['#7a3d34', '#33475f', '#e8c45e'] };
export class Yard {
  constructor(w) { this.w = w; this.men = []; this.bout = this.last = null; this.put(w.yardSet && SETS[w.yardSet] ? w.yardSet : 'one'); }
  get mark() { return this.w.yardMark || null; }
  put(set) {
    const w = this.w, lvl = w.body.lvl; this.set = w.yardSet = set; for (const m of this.men) w.mobs.delete(m.id); this.men = []; this.bout = this.last = null; this.lvl = lvl;
    const boss = ZONE_ORDER.filter(z => ZONES[z].boss && ZONES[z].lvl <= lvl).map(z => ZONES[z].boss).at(-1), at = set === 'crowd' ? [[0, 0], [1.1, 0], [-1.1, 0], [.55, .95], [-.55, .95], [.55, -.95], [-.55, -.95]] : [[0, 0]];
    at.forEach(([i, j], n) => { const big = set === 'boss', m = makeMob({ id: 0, type: big ? boss : 'husk', lvl, rar: big ? 3 : set === 'crowd' ? 0 : 2, x: HERE + i, y: HERE + j }); Object.assign(m, { id: 'straw' + n, type: big ? 'strawbig' : 'straw', def: big ? BIG : DEF, nm: '', dmg: 0, dmg0: 0, spd: 0, regen: 0, r: big ? BIG.r : DEF.r, grow: big ? 1.7 : 1, awake: true, straw: true, fell: 0, by: {}, st: 0, walk: 0 }); this.men.push(m); w.mobs.set(m.id, m); });
  }
  // What your own hits, burns and combinations come to.
  note(sid, v, crit) {
    const t = this.w.time; if (!this.bout) { const n = this.w.num(this.w.body.bar[0] || 'swing'); this.bout = { from: t - Math.min(1.5, n.time || .5), last: t, total: 0, hits: 0, crits: 0, best: 0, by: {}, fell: 0, set: this.set }; }
    const b = this.bout; b.last = t; b.total += v; b.by[sid] = (b.by[sid] || 0) + v; if (sid !== 'burn' && sid !== 'combo') { b.hits++; if (crit) b.crits++; if (v > b.best) { b.best = v; b.bestBy = sid; } }
  }
  take(m, v, f, sid, crit) {
    const w = this.w; this.note(sid, v, crit); if (f & 14) { const was = this.men.map(o => o.hp - o.fell); react(w, m, v, f, w.id); const d = this.men.reduce((n, o, i) => n + (was[i] - (o.hp - o.fell)) * w.mobMax(o), 0); if (d > .5) this.note('combo', d); }
    if (f & 16 && !m.def.boss) m.pin = 3; if (f & 2) m.chill = 2.2; if (f & 8) m.shock = 3; if (f & 4) { m.ignD = Math.max(m.ign > 0 ? m.ignD : 0, v * .22); m.ign = 3; } if (f & 2) m.by.chill = w.id; if (f & 8) m.by.shock = w.id; if (f & 4) m.by.ign = w.id;
    m.hp -= v / w.mobMax(m); if (m.hp <= 0) this.down(m);
  }
  // Knocked flat. It gets up again as good as new, and somebody chalks it up.
  down(m) { const n = Math.ceil(1e-9 - m.hp); m.hp += Math.max(1, n); m.fell += Math.max(1, n); if (this.bout) this.bout.fell++; this.w.fx.push({ t: 'splat', x: m.x, y: m.y, n: 7, up: 10 }); }
  step(dt) {
    const w = this.w; if (w.body.lvl !== this.lvl) this.put(this.set); let i = 0;
    for (const m of this.men) {
      if (w.mobs.get(m.id) !== m) w.mobs.set(m.id, m); m.dead = false; m.awake = true; m.chill -= dt; m.shock -= dt; if (m.pin > 0) m.pin -= dt; if (m.ign > 0) { m.ign -= dt; const v = m.ignD * dt; this.note('burn', v); m.hp -= v / w.mobMax(m); if (m.hp <= 0) this.down(m); }
      if (this.set === 'moving') { if (!(m.pin > 0)) m.trip = (m.trip || 0) + dt * (m.chill > 0 ? .75 : 1); const q = (m.trip || 0) * .8; m.x = HERE + Math.sin(q) * 4.6; m.y = HERE - 1 + Math.sin(q * 2) * 1.6; m.walk += dt * 2; }
      else { const [a, b] = this.set === 'crowd' ? [[0, 0], [1.1, 0], [-1.1, 0], [.55, .95], [-.55, .95], [.55, -.95], [-.55, -.95]][i] : [0, 0], k = Math.min(1, dt * 1.5); m.x += (HERE + a - m.x) * k; m.y += (HERE + b - m.y) * k; }
      m.tx = m.hx = m.x; m.ty = m.hy = m.y; i++;
    }
    if (this.bout && w.time - this.bout.last > REST) { if (this.bout.hits > 2) { this.last = tally(this.bout); w.ch.yard = 1; } this.bout = null; for (const m of this.men) { m.hp = 1; m.ign = m.chill = m.shock = 0; m.fell = 0; } }
  }
  get now() { return this.bout ? tally(this.bout) : null; }
  keep() { const b = this.last || this.now; if (b) this.w.yardMark = Object.assign(b, { with: wearing(this.w.ch) }); return !!b; }
  // What you have changed since the mark was set, in words.
  get since() { return this.mark?.with ? changes(this.mark.with, wearing(this.w.ch)) : []; }
  // How long that pace takes to put one of these down.
  toFell(b) { const m = this.men[0]; return m && b.dps > 0 ? this.w.mobMax(m) / b.dps * (this.set === 'crowd' ? this.men.length : 1) : 0; }
}
// The sums, once there is something to add up.
export function tally(b) { const secs = Math.max(1, b.last - b.from), rows = Object.entries(b.by).sort((p, q) => q[1] - p[1]).map(([k, v]) => ({ k, name: k === 'burn' ? 'Burning' : k === 'combo' ? 'Steam, Shatter and Flashover' : SKILLS[k]?.name || 'Everything else', v, share: v / b.total })); return { dps: b.total / secs, total: b.total, secs, hits: b.hits, crits: b.crits, best: b.best, bestBy: SKILLS[b.bestBy]?.name || '', fell: b.fell, set: b.set, rows }; }
const wearing = ch => ({ lvl: ch.lvl, gear: Object.fromEntries(Object.entries(ch.gear).map(([k, it]) => [k, it ? { id: JSON.stringify(it), name: itemName(it) } : null])), tree: ch.tree.length + ':' + ch.tree.reduce((n, t) => (n * 31 + t) % 1e9, 7), pts: ch.tree.length, runes: JSON.stringify(ch.sockets), bar: ch.bar.join() });
export function changes(a, b) {
  const l = []; if (b.lvl > a.lvl) l.push(`level ${b.lvl}`); for (const k of new Set([...Object.keys(a.gear), ...Object.keys(b.gear)])) { const p = a.gear[k], q = b.gear[k]; if (p?.id === q?.id) continue; l.push(!q ? `without ${p.name}` : p?.name === q.name ? `${q.name}, altered` : q.name); }
  if (a.tree !== b.tree) { const n = b.pts - a.pts; l.push(n > 0 ? `${n} more point${n > 1 ? 's' : ''} in the tree` : 'a different tree'); } if (a.runes !== b.runes) l.push('different runes'); if (a.bar !== b.bar) l.push('different skills on the bar'); return l;
}
// Skill by skill, damage a second now against damage a second then. gone: in the mark, but not this time.
export function bySkill(a, m) { if (against(a, m) === null) return { rows: a?.rows || [], gone: [] }; const per = (b, r) => r.v / b.secs, then = new Map(m.rows.map(r => [r.k, per(m, r)])); return { rows: a.rows.map(r => { const now = per(a, r), was = then.get(r.k); return { ...r, now, was, d: was === undefined ? null : Math.round((now / was - 1) * 100) }; }), gone: m.rows.filter(r => !a.rows.some(q => q.k === r.k)) }; }
// How much better or worse than the mark, in hundredths. Null when they were not the same straw men, or there is no mark.
export const against = (a, m) => a && m && a.set === m.set ? Math.round((a.dps / m.dps - 1) * 100) : null;
