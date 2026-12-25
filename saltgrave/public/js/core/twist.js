// Twists. From the second tier on, every Sounding has something the matter with it: a rule that holds for them and for
// you, and that you can turn to your own ends. The letter of an extra one, paid for with a wager, travels in the id.
import { Rng, dist } from './rng.js';
import { mobDmg, mobLife } from './data.js';
import { makeItem } from './items.js';
import { crush } from './smash.js';
export const TWISTS = {
  bounce: { l: 'b', name: 'Bouncing walls', text: 'Every shot bounces off the walls twice, theirs and yours.', eff: {} },
  powder: { l: 'p', name: 'Powder store', text: 'The red barrels blow up when you break them. So does whoever stands beside one, you included.', eff: {} },
  spot: { l: 'l', name: 'The wandering light', text: 'A light walks about near you. In it you hit 60% harder, and get hit 25% harder.', eff: {} },
  restless: { l: 'r', name: 'They get up again', text: 'The dead get up once. Walk over the bones first, and they stay down.', eff: {} },
  rope: { l: 'o', name: 'All on one rope', text: 'Each pack is tied together. Hit one and the rest feel a third of it. They have more life.', eff: { hp: 1.25 } },
  word: { l: 'w', name: 'The last word', text: 'Whatever you kill bursts a second later. Do not stand on it.', eff: {} },
  current: { l: 'c', name: 'Cross current', text: 'A current pushes everybody and every shot one way. It turns now and then.', eff: {} },
  behind: { l: 's', name: 'A step behind', text: 'Your shadow walks five steps behind you and cuts whatever it touches. That means you too.', eff: {} },
};
export const TWIST_IDS = Object.keys(TWISTS), FROM = 2, TWO_FROM = 10;
export const byLetter = l => TWIST_IDS.find(k => TWISTS[k].l === l);
// Eight tiers, eight twists, in this order the first time and shuffled from then on.
export const WAYS = ['', 'b', 'c'], WAYS_FROM = 3; // three ways down to every Sounding from the third
export function twistsOf(tier, extra, way = '') {
  const at = tier - FROM, on = way === 'b' ? 2 : way === 'c' ? 6 : 0, turn = Math.floor(at / 8), list = turn < 1 ? TWIST_IDS : new Rng('twist' + turn).shuffle(TWIST_IDS.slice()), out = at < 0 ? [] : [list[(at + on) % 8], ...(tier >= TWO_FROM ? [list[(at + on + 3) % 8]] : [])], more = extra && byLetter(extra);
  return more && !out.includes(more) ? out.concat(more) : out;
}
export const safeTwists = v => { const o = {}; for (const k of TWIST_IDS) if (v?.[k] > 0) o[k] = Math.min(9999, Math.floor(v[k])) || 1; return Object.keys(o).length ? o : undefined; };
export const twistsSeen = ch => TWIST_IDS.filter(k => ch.twists?.[k]).length;
const RISE = 4.4, TAIL = 5, PUSH = 1, DIRS = 8, WALK = 2.6, SPOT = 3.1, FUSE = .45, BLAST = 2.6;
export { RISE, SPOT };
const R = v => Math.round(v * 100) / 100;
export class Twist {
  constructor(w) {
    this.w = w; this.on = new Set(w.zone.def.twists); this.t = 0; this.bones = []; this.trail = []; this.cut = new Map(); this.shade = null; const z = w.zone;
    if (this.on.has('powder')) { // the barrels along the walls, and a good many more where the crowds are
      const rng = new Rng(`powder:${z.id}:${z.seed}`), packs = new Map(); for (const s of z.smash) if (!s.prop) { s.k = 'barrel'; s.v = 12; } for (const m of z.mobs) if (m.pk !== undefined && !packs.has(m.pk)) packs.set(m.pk, m);
      for (const m of packs.values()) if (rng.chance(.75)) for (let i = 0, n = rng.int(1, 2); i < n; i++) { const p = z.nearestFree(m.x + rng.range(-2, 2), m.y + rng.range(-2, 2), .4); if (!z.smash.some(s => dist(s.x, s.y, p.x, p.y) < .9)) z.smash.push({ id: z.smash.length, k: 'barrel', v: 12, x: p.x, y: p.y }); }
    }
    if (this.on.has('spot')) this.lamp = { x: z.spawn.x, y: z.spawn.y, tx: z.spawn.x, ty: z.spawn.y, next: 1 };
    if (this.on.has('current')) { this.dir = (z.seed >>> 3) % DIRS; this.a = this.dir / DIRS * 6.283; this.turn = 13; }
  }
  has(k) { return this.on.has(k); }
  // What friends need to know, sent along by whoever runs the monsters.
  get state() { return [this.dir ?? 0, R(this.lamp?.tx || 0), R(this.lamp?.ty || 0)]; }
  follow(v) { if (!Array.isArray(v)) return; const n = i => Number.isFinite(+v[i]) ? +v[i] : 0; if (this.on.has('current')) this.dir = ((n(0) | 0) % DIRS + DIRS) % DIRS; if (this.lamp) { this.lamp.tx = n(1); this.lamp.ty = n(2); } }
  get lit() { const l = this.lamp, m = this.w.me; return !!l && dist(l.x, l.y, m.x, m.y) < SPOT; }
  get foeLife() { const w = this.w; return mobLife(w.zone.def.lvl) * (w.zone.def.eff?.hp || 1) * (1 + .8 * w.inZone().length); }
  bare(v, el) { return { dmg: { phys: 0, fire: 0, cold: 0, storm: 0, [el]: v }, total: v, crit: 0, critMult: 1, el, ailment: 0, bare: true, tied: true }; }
  sting(k) { const d = this.w.zone.def; return mobDmg(d.lvl) * k * (d.eff?.dmg || 1); }
  // ---------- blows ----------
  // Yours, on the way to somebody: how hard it lands.
  struck(m, v, n) {
    if (this.lit && !n.tied) v *= 1.6;
    if (this.on.has('rope') && !n.tied && m.pk !== undefined && !m.def.boss) { const w = this.w, mates = [...w.mobs.values()].filter(o => o !== m && !o.dead && o.pk === m.pk && dist(o.x, o.y, m.x, m.y) < 9); if (mates.length) { if (w.time - (m.tug ?? -9) > .1) { m.tug = w.time; for (const o of mates) o.tug = w.time; } for (const o of mates) w.hit(o, this.bare(v / 3, n.el)); } }
    return v;
  }
  taken(v) { return this.lit ? v * 1.25 : v; }
  // ---------- the dead ----------
  fell(m, by) {
    if (by === null || m.add || m.rar > 1 || m.def.boss || m.def.part || m.def.treasure) return; const w = this.w;
    if (this.on.has('word') && w.owner) w.attack(['a', R(m.x), R(m.y), 1.7, 1050, Math.round(m.dmg * .85), m.lvl, 'fire']);
    if (this.on.has('restless')) this.bones.push({ id: m.id, type: m.type, x: m.x, y: m.y, lvl: m.lvl, t: 0 });
  }
  settle(id, mine) {
    const i = this.bones.findIndex(b => b.id === id); if (i < 0) return; const b = this.bones[i], w = this.w; this.bones.splice(i, 1); w.fx.push({ t: 'pop', x: b.x, y: b.y, el: 'phys', r: .8 }, { t: 'sfx', k: 'crack', x: b.x, y: b.y });
    if (mine) { w.send(['ub', id]); w.me.mana = Math.min(w.st.maxMana, w.me.mana + w.st.maxMana * .05); w.me.life = Math.min(w.st.maxLife, w.me.life + w.st.maxLife * .015); }
  }
  // ---------- red barrels ----------
  fuse(s) {
    if (!this.on.has('powder') || s.v !== 12) return; const w = this.w, z = w.zone, me = w.me; w.marks.push({ k: 'circle', x: s.x, y: s.y, r: BLAST, t: 0, dur: FUSE, el: 'fire', foe: true });
    w.after(FUSE, () => { if (w.zone !== z) return; w.fx.push({ t: 'boom', x: s.x, y: s.y, r: BLAST, el: 'fire' }, { t: 'shake', v: .25 }, { t: 'sfx', k: 'boom', x: s.x, y: s.y }); w.send(['uf', R(s.x), R(s.y)]); const v = this.foeLife * .7; for (const m of w.near(s.x, s.y, BLAST)) w.hit(m, this.bare(v, 'fire'), { knock: .5, fx: s.x, fy: s.y }); if (!me.dead && dist(s.x, s.y, me.x, me.y) < BLAST) w.hurt(this.sting(1), 'fire', z.def.lvl); crush(w, s.x, s.y, BLAST); });
  }
  // ---------- shots ----------
  // A wall was hit. True if the shot has turned round instead of ending.
  rebound(s, ox, oy) {
    if (!this.on.has('bounce') || s.hook || s.kind === 'wave' || (s.turns || 0) >= 2) return false; const z = this.w.zone, shut = (x, y) => !z.open(x, y) && z.at(x, y) !== 3, bx = shut(s.x, oy), by = shut(ox, s.y); s.turns = (s.turns || 0) + 1; s.life += .3;
    if (bx || !by) s.vx = -s.vx; if (by || !bx) s.vy = -s.vy; s.x = ox; s.y = oy; s.hitSet?.clear(); this.w.fx.push({ t: 'pop', x: ox, y: oy, el: s.el, r: .5 }); return true;
  }
  drift(s, dt) { if (this.dir === undefined || s.hook) return; s.vx += Math.cos(this.a) * 4.2 * dt; s.vy += Math.sin(this.a) * 4.2 * dt; }
  // ---------- time ----------
  step(dt) {
    const w = this.w, z = w.zone, me = w.me; this.t += dt;
    if (this.lamp) {
      const l = this.lamp; if (w.owner && (l.next -= dt) <= 0) { l.next = 9 + Math.random() * 5; const who = w.targets(), p = who[Math.random() * who.length | 0]; if (p) { const a = Math.random() * 6.283, d = 2 + Math.random() * 3.5, q = z.nearestFree(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, .4); l.tx = q.x; l.ty = q.y; } }
      const d = dist(l.x, l.y, l.tx, l.ty); if (d > 12) { l.x = l.tx; l.y = l.ty; } else if (d > .05) { const k = Math.min(1, WALK * dt / d); l.x += (l.tx - l.x) * k; l.y += (l.ty - l.y) * k; }
    }
    if (this.dir !== undefined) {
      if (w.owner && (this.turn -= dt) <= 0) { this.turn = 11 + Math.random() * 5; this.dir = (this.dir + (Math.random() < .5 ? 2 : 6) + (Math.random() * 3 | 0) - 1 + DIRS) % DIRS; }
      const to = this.dir / DIRS * 6.283, off = Math.atan2(Math.sin(to - this.a), Math.cos(to - this.a)); this.a += off * Math.min(1, dt * 1.6); const x = Math.cos(this.a) * PUSH * dt, y = Math.sin(this.a) * PUSH * dt;
      if (!me.dead && !me.dash && me.safe <= 0 && dist(me.x, me.y, z.spawn.x, z.spawn.y) > 6) z.move(me, x, y); if (w.owner) for (const m of w.mobs.values()) if (!m.dead && m.awake && !m.def.boss && !m.dash) z.move(m, x, y, .28);
    }
    if (this.bones.length) {
      for (const b of this.bones.slice()) {
        b.t += dt; if (b.t > .3 && !me.dead && !me.dash?.leap && dist(b.x, b.y, me.x, me.y) < .85) { this.settle(b.id, true); continue; } if (b.t < RISE) continue;
        this.bones.splice(this.bones.indexOf(b), 1); if (w.bossDead) continue; w.fx.push({ t: 'rise', x: b.x, y: b.y }); if (w.owner && [me, ...w.inZone()].some(p => !p.dead && dist(p.x, p.y, b.x, b.y) < 18)) w.summon(b.type, b.x, b.y, b.lvl, 0);
      }
    }
    if (this.on.has('behind')) this.follows(dt);
  }
  // The shadow keeps to your footprints, five steps back, and stands still when you do.
  follows(dt) {
    const w = this.w, me = w.me, T = this.trail; if (me.dead) { T.length = 0; this.shade = null; return; } const top = T[T.length - 1]; if (top && dist(top.x, top.y, me.x, me.y) > 3.2) { T.length = 0; this.shade = null; }
    if (!T.length || dist(T[T.length - 1].x, T[T.length - 1].y, me.x, me.y) > .14) T.push({ x: me.x, y: me.y }); let left = TAIL, i = T.length - 1, x = me.x, y = me.y;
    for (; i >= 0; i--) { const d = dist(x, y, T[i].x, T[i].y); if (d >= left) { const k = left / d; x += (T[i].x - x) * k; y += (T[i].y - y) * k; break; } left -= d; x = T[i].x; y = T[i].y; }
    if (i < 0) { this.shade = null; return; } T.splice(0, Math.max(0, i - 1)); const s = this.shade ||= { x, y, face: 0, walk: 0, moving: false, bit: 0 }, went = dist(s.x, s.y, x, y); s.moving = went > .004; if (s.moving) s.face = Math.atan2(y - s.y, x - s.x); s.walk += went; s.x = x; s.y = y; s.bit -= dt;
    for (const m of w.near(x, y, .75)) { if (w.time - (this.cut.get(m.id) ?? -9) < .5) continue; this.cut.set(m.id, w.time); w.fx.push({ t: 'slash', x, y, a: s.face, r: 1.2, arc: 1.4, el: 'cold' }); w.hit(m, this.bare(this.foeLife * .38, 'cold')); }
    if (s.bit <= 0 && me.safe <= 0 && !me.dash && dist(x, y, me.x, me.y) < .55) { s.bit = 1.2; w.fx.push({ t: 'slash', x, y, a: s.face, r: 1.2, arc: 1.4, el: 'cold' }); w.hurt(this.sting(.9), 'cold', w.zone.def.lvl); }
  }
  // The boss is down. The first time with each twist pays a little; all eight pay properly.
  won(m) {
    const w = this.w, ch = w.ch, had = twistsSeen(ch), fresh = [...this.on].filter(k => !ch.twists?.[k]); ch.twists ||= {}; for (const k of this.on) ch.twists[k] = Math.min(9999, (ch.twists[k] || 0) + 1); if (!fresh.length) return;
    ch.cur.making = (ch.cur.making || 0) + 2 * fresh.length; w.say(`Twist beaten: ${fresh.map(k => TWISTS[k].name.toLowerCase()).join(', ')}. ${2 * fresh.length} white pearls`, 'good'); if (had < 8 && twistsSeen(ch) === 8) { w.drop([{ k: 'item', item: makeItem({ lvl: m.lvl, rar: 3 }) }], m.x, m.y); w.say('All eight twists beaten', 'good'); w.fx.push({ t: 'sfx', k: 'quest' }); }
  }
  heard(m, num) { if (m[0] === 'ub') this.settle(m[1], false); else if (m[0] === 'uf') this.w.fx.push({ t: 'boom', x: num(m[1]), y: num(m[2]), r: BLAST, el: 'fire' }); }
}
