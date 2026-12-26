// Lost Property: hide and seek in a warehouse. Those who hide turn into crates, barrels and mailsacks. Those who seek hit things and find out.
// It stands on the legs of the Harbour Games (core/games.js). Whoever does the hitting says what was hit, and the owner of the place keeps the score.
import { Rng, clamp, dist } from './rng.js'; import { Games } from './games.js'; import { LADS } from './ball.js';
const C = Math.cos, S = Math.sin, TAU = Math.PI * 2, R = v => Math.round(v * 100) / 100, PH = ['wait', 'show', 'hide', 'play', 'tally', 'end'], num = Number.isFinite, WHO = Object.keys(LADS);
export const HSIZE = 30, HM = 15, HROUNDS = 3, HFULL = 6, HIDE_AFTER = 2, TELL = 4.5, COUNT = 13, LONG = 75, MANY = 66, REACH = 1.15, dazeFor = n => Math.min(8, 1.7 + n * .8), CREEP = 2.1, WALK = 4.7, BOLT = .3, WIND = 6;
export const GUISES = ['crate', 'barrel', 'jar', 'mailsack', 'parcel', 'buoy', 'anvil', 'anchor', 'chest', 'urn'], CALLED = { crate: 'a crate', barrel: 'a barrel', jar: 'a jar', mailsack: 'a mailsack', parcel: 'some parcels', buoy: 'a buoy', anvil: 'an anvil', anchor: 'an anchor', chest: 'a chest', urn: 'an urn' };
const SHELVES = [[8, 8, 3, 1], [18, 7, 1, 4], [8, 17, 1, 4], [18, 21, 4, 1], [13, 12, 2, 2]];
export const DOOR = { x: 25.2, y: 25.2 };
export const hideDef = id => id === 'hide' ? { name: 'Lost Property', ring: true, games: true, hide: true, seed: 1, lvl: 1, top: 1, set: 'luggage', gen: 'arena', size: HSIZE, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'Nobody here but us crates', eff: null } : null;
export function makeStore(z, def, FLOOR, WALL) {
  Object.assign(z, { def, seed: 1, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); for (let y = 0; y < HSIZE; y++) for (let x = 0; x < HSIZE; x++) z.set(x, y, x > 2 && y > 2 && x < 27 && y < 27 ? FLOOR : WALL);
  for (const [x, y, w, h] of SHELVES) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) z.set(x + i, y + j, WALL); z.spawn = { x: HM + 1, y: HM + 3 }; z.bossAt = { x: HM, y: HM }; for (const [x, y] of [[6, 6], [23, 6], [6, 23], [23, 23], [15, 10], [15, 21]]) z.lights.push({ x, y, r: 6, k: 'candles' }); z.area = 480; return z;
}
/** Everything that is only a thing, in little heaps, a different lot every round. */
export function clutter(z, seed) {
  const r = new Rng('lost' + seed), out = [], ok = (x, y) => z.free(x, y, .5) && dist(x, y, DOOR.x, DOOR.y) > 2.6 && out.every(p => dist(p.x, p.y, x, y) > .98); for (let i = 0; i < 400 && out.length < MANY; i++) { const x = r.range(3.6, 26.4), y = r.range(3.6, 26.4), n = r.int(2, 5), kinds = [r.pick(GUISES), r.pick(GUISES)]; if (!ok(x, y) || out.some(p => dist(p.x, p.y, x, y) < 2.3)) continue; let a = r.range(0, TAU); for (let k = 0; k < n * 3 && k < 14; k++) { const px = k ? x + C(a) * r.range(1, 1.5) : x, py = k ? y + S(a) * r.range(1, 1.5) : y; a += r.range(.7, 1.6); if (out.length < MANY && ok(px, py) && out.filter(p => p.h === i).length < n) out.push({ x: R(px), y: R(py), k: r.pick(kinds), h: i }); } } return out;
}
/** When a sneeze is due: closer and closer together, and never two people at once. */
export const DUST = [9, 19, 28, 36, 43, 50, 56, 62, 68]; const off = id => { let h = 7; for (const q of String(id)) h = (h * 31 + q.charCodeAt(0)) >>> 0; return h % 29 / 10; };
export const sneezeAt = (id, i) => DUST[i] + off(id);
export function safeHide(v) { if (!v || typeof v !== 'object') return undefined; const int = (q, hi) => clamp(Math.floor(+q) || 0, 0, hi), o = { n: int(v.n, 99999), w: int(v.w, 99999), f: int(v.f, 999999), s: int(v.s, 99999), c: int(v.c, 999999) }; o.w = Math.min(o.w, o.n); return o.n ? o : undefined; }

export class Hide extends Games {
  constructor(w) { super(w); this.hide = true; this.rounds = HROUNDS; this.order = []; this.kind = 'crate'; this.things = []; this.broken = new Set(); this.puffs = []; this.swings = []; this.finds = {}; this.wrongs = {}; }
  // ---------- who is who ----------
  get seekers() { const l = this.order, k = Math.max(1, Math.round(l.length / 3)); return l.length ? Array.from({ length: k }, (_, i) => l[((this.round - 1) * k + i) % l.length]) : []; }
  get on() { return this.phase === 'show' || this.phase === 'hide' || this.phase === 'play'; }
  seeks(id) { return this.seekers.includes(id) || this.outs[id] > 0; }
  /** Somebody who looks like a thing just now. */
  hidden(id) { return this.on && this.order.includes(id) && !this.seeks(id); }
  /** Whom you may not be told about. Those who hide know each other. */
  veils(id) { return this.hidden(id) && !this.hidden(this.w.id); }
  get in() { return this.men.includes(this.w.id) && this.order.includes(this.w.id); }
  get alive() { return this.phase === 'play' && this.in; }
  kindOf(id) { if (id === this.w.id) return this.kind; const l = this.lads.find(l => l.id === id); if (l) return l.kind; const g = this.w.peers.get(id)?.gp; return GUISES[g?.[0]] || GUISES[Math.floor(off(id) * 3) % GUISES.length]; }
  all() {
    const w = this.w, out = this.men.map(id => { if (id === w.id) return { id, me: true, x: w.me.x, y: w.me.y, moving: this.me.moving, kind: this.kind }; const p = w.peers.get(id); return p && p.zone === w.zone.id ? { id, man: p, x: p.x, y: p.y, moving: !!p.gp?.[3], kind: this.kindOf(id) } : null; }).filter(Boolean); return out.concat(this.lads.map(l => ({ id: l.id, lad: l, x: l.x, y: l.y, moving: l.moving, kind: l.kind }))).map(o => ({ ...o, out: this.outs[o.id] || 0 }));
  }
  hiders() { return this.all().filter(o => this.hidden(o.id)); } up() { return this.hiders(); } ids() { return this.order; }
  // ---------- the running order ----------
  start(seed = Math.random() * 1e6 | 0) {
    const w = this.w; if (!w.owner || this.phase !== 'wait' && this.phase !== 'end') return; this.seed = seed; this.men = [w.id, ...this.others().map(p => p.id)].sort().slice(0, 8); const r = new Rng('lads' + seed), l = [...WHO]; this.lads = []; while (this.men.length + this.lads.length < HFULL) { const k = l.splice(r.int(0, l.length - 1), 1)[0]; this.lads.push(this.lad(k, r.range(.3, .95))); }
    const men = r.shuffle([...this.men]), lads = this.lads.map(l => l.id); this.order = men.length < 3 ? [...lads.slice(0, 2), ...men, ...lads.slice(2)] : r.shuffle([...men, ...lads]); this.pts = {}; this.finds = {}; this.show(1);
  }
  lad(k, sharp) { return { id: '*' + k, k, name: LADS[k].name, x: HM, y: HM, face: 0, sharp, vx: 0, vy: 0, slide: 0, cd: 0, walk: 0, daze: 0, kind: 'crate', moving: false, to: null, think: 0 }; }
  show(round) { this.round = round; this.outs = {}; this.broken = new Set(); this.go('show', TELL); for (const l of this.lads) Object.assign(l, this.place(l.id), { out: 0, vx: 0, vy: 0, slide: 0, cd: 0, daze: 0, to: null, think: 0, sus: new Map(), still: 0, kind: GUISES[Math.random() * GUISES.length | 0] }); }
  place(id) { const s = this.seekers.indexOf(id), i = this.order.indexOf(id); return s >= 0 ? { x: DOOR.x - s * .9, y: DOOR.y + (s % 2 ? .5 : -.3) } : { x: HM + 1 + C(i * 1.1) * 1.7, y: HM + 3 + S(i * 1.1) * 1.7 }; }
  go(phase, t) {
    const was = this.phase, w = this.w, key = this.round * 1e7 + this.seed, again = phase === 'show' && this.shown !== key; this.t = t; if (this.round && this.thingK !== key) { this.thingK = key; this.things = clutter(w.zone, key); this.broken = new Set(); } if (was === phase && !again) return; this.phase = phase;
    if (phase === 'show') { this.shown = key; this.gone = 0; this.gave = []; this.done = false; this.outs = {}; this.wrongs = {}; this.broken = new Set(); this.puffs = []; this.swings = []; this.kind = GUISES[Math.random() * GUISES.length | 0]; this.stand(); w.fx.push({ t: 'games', k: 'show' }, { t: 'sfx', k: 'toll1' }); }
    if (phase === 'play') { this.gone = 0; this.me.cd = .3; w.fx.push({ t: 'sfx', k: 'peal' }, { t: 'games', k: 'play' }); } if (phase === 'tally' && this.in && !this.seekers.includes(w.id) && !this.outs[w.id]) this.kept = (this.kept || 0) + 1; if (phase === 'tally') w.fx.push({ t: 'sfx', k: 'plunk' }, { t: 'games', k: 'tally' }); if (phase === 'end') this.settle();
  }
  stand() { const w = this.w; this.me = { vx: 0, vy: 0, slide: 0, cd: 0, dir: 0, out: 0, v: 0, walk: 0, moving: false, daze: 0 }; Object.assign(w.me, this.in ? this.place(w.id) : { x: DOOR.x, y: DOOR.y - 1 }, { dash: null, act: null }); w.me.face = -2.36; }
  near() { if (this.phase !== 'wait' && !(this.phase === 'end' && this.t <= 0)) return null; if (!this.w.owner) return null; const n = this.others().length; return { k: 'games', label: this.phase === 'end' ? 'Three more' : n ? `Start, ${n + 1} of you` : 'Start hiding' }; }
  // ---------- the one button ----------
  /** The thing you would hit from here, or turn into: the nearest in front of you. */
  aim(x, y, face, reach = REACH, real = false) {
    const px = x + C(face) * .85, py = y + S(face) * .85; let best = null, bd = reach; this.things.forEach((p, i) => { if (this.broken.has(i)) return; const d = dist(px, py, p.x, p.y); if (d < bd) { bd = d; best = { what: i, x: p.x, y: p.y, k: p.k }; } }); if (!real) for (const o of this.hiders()) { const d = dist(px, py, o.x, o.y); if (d < bd) { bd = d; best = { what: o.id, x: o.x, y: o.y, k: o.kind }; } } return best;
  }
  tap(slot, ax, ay) {
    const m = this.me, w = this.w; if (!this.in) return false; if (this.phase !== 'play' && this.phase !== 'hide') return true;
    if (this.hidden(w.id)) { if (this.phase === 'hide') { const q = this.aim(w.me.x, w.me.y, w.me.face, 2.2, true), k = q && q.k !== this.kind ? q.k : GUISES[(GUISES.indexOf(this.kind) + 1) % GUISES.length]; this.kind = k; w.fx.push({ t: 'sfx', k: 'plunk' }, { t: 'ring', x: w.me.x, y: w.me.y, r: .8, el: 'cold' }); return true; } if (m.cd > 0 || m.slide > 0) return true; m.dir = w.me.mx || w.me.my ? Math.atan2(w.me.my, w.me.mx) : w.me.face; m.slide = BOLT; m.cd = WIND; w.fx.push({ t: 'sfx', k: 'dash' }); return true; }
    if (this.phase !== 'play' || m.cd > 0 || m.daze > 0) return true; if (slot !== 4 && Number.isFinite(ax) && dist(ax, ay, w.me.x, w.me.y) > .4) w.me.face = Math.atan2(ay - w.me.y, ax - w.me.x); m.cd = .6; this.strike(w.id, w.me.x, w.me.y, w.me.face); return true;
  }
  strike(who, x, y, face) { const q = this.aim(x, y, face), what = q ? q.what : -1, px = q ? q.x : x + C(face), py = q ? q.y : y + S(face); this.w.send(['hw', who, R(px), R(py), what]); this.lands(who, px, py, what); }
  /** What a blow came down on, the same for everybody. */
  lands(who, x, y, what) {
    const w = this.w, me = who === w.id, l = this.lads.find(l => l.id === who); this.swings.push({ who, x, y, t: 0, hit: what !== -1 }); w.fx.push({ t: 'sfx', k: what === -1 ? 'dash' : typeof what === 'string' ? 'crack' : 'thud', x, y });
    if (typeof what === 'string') { if (!this.hidden(what)) return; this.outs[what] = Math.max(.01, R(this.gone)); this.finds[who] = (this.finds[who] || 0) + 1; w.fx.push({ t: 'ring', x, y, r: 1.6, el: 'holy' }, { t: 'word', x, y, v: 'Found' }); const v = this.lads.find(q => q.id === what); if (v) { v.daze = 2.4; v.to = null; v.sus = new Map(); } if (what === w.id) { this.me.daze = 2.4; this.me.slide = 0; w.fx.push({ t: 'sfx', k: 'hurt' }, { t: 'shake', v: .4 }, { t: 'games', k: 'out' }); } if (me) { this.mine2 = (this.mine2 || 0) + 1; w.fx.push({ t: 'sfx', k: 'level' }); } return; }
    if (what >= 0 && this.things[what] && !this.broken.has(what)) { this.broken.add(what); const n = this.wrongs[who] = (this.wrongs[who] || 0) + 1; if (me) { this.wrong = (this.wrong || 0) + 1; this.me.daze = dazeFor(n - 1); w.fx.push({ t: 'shake', v: .15 }); } if (l) l.daze = dazeFor(n - 1); }
  }
  heard(m, id) { if (m[0] !== 'hw' || m.length !== 5 || this.phase !== 'play' || !num(m[2]) || !num(m[3])) return; const own = this.w.peers.get(id)?.ow, who = String(m[1]), what = m[4]; if (who !== id && !(own && who[0] === '*') || !this.seeks(who) || dist(m[2], m[3], HM, HM) > 22) return; if (typeof what === 'string' ? this.order.includes(what) : Number.isInteger(what) && what >= -1 && what < MANY) this.lands(who, m[2], m[3], what); }
  // ---------- a moment of it ----------
  pace(id, o) { if (o.daze > 0 || this.phase === 'show') return 0; if (this.phase === 'hide') return this.seekers.includes(id) ? 0 : WALK * 1.1; if (this.phase === 'play' && this.hidden(id)) return CREEP; return WALK; }
  /** Things have edges. So has anybody who is being one. */
  bumpOff(at, id) { const z = this.w.zone, seeker = !this.hidden(id), push = (x, y, r) => { const d = dist(at.x, at.y, x, y); if (d < r && d > .001) z.move(at, (at.x - x) / d * (r - d), (at.y - y) / d * (r - d), .3); }; this.things.forEach((p, i) => { if (!this.broken.has(i)) push(p.x, p.y, .72); }); if (seeker) for (const o of this.hiders()) if (o.id !== id) push(o.x, o.y, .72); }
  step(dt) {
    const w = this.w, me = w.me, m = this.me; me.life = w.st.maxLife; me.dead = false; me.safe = .5; me.dash = null; if (this.t > 0) this.t -= dt; const play = this.phase === 'play'; if (play) this.gone += dt; const v = this.in || !this.on ? this.pace(w.id, m) : WALK; m.daze = Math.max(0, m.daze - dt); this.run(m, me, v ? me.mx : 0, v ? me.my : 0, dt, v || 1); if (this.on || this.phase === 'tally') this.bumpOff(me, w.id); me.moving = m.moving; me.walk = (me.walk || 0) + (m.moving ? dt * v : 0);
    for (const l of this.lads) { if (w.owner) { l.daze = Math.max(0, l.daze - dt); if (this.phase === 'hide' || play) this.mind(l, dt); const q = l.to && !(l.daze > 0) ? l.to : l, d = dist(l.x, l.y, q.x, q.y), p = this.pace(l.id, l), stop = d < .12 || !p; if (l.turn > 0) l.turn -= dt; const a = Math.atan2(q.y - l.y, q.x - l.x) + (l.turn > 0 ? l.side * 1.35 : 0), x = l.x, y = l.y; this.run(l, l, stop ? 0 : C(a), stop ? 0 : S(a), dt, (p || 1) * (this.hidden(l.id) ? 1 : .94)); this.bumpOff(l, l.id); if (!stop && dist(x, y, l.x, l.y) < p * dt * .35) { l.stuck = (l.stuck || 0) + dt; if (l.stuck > .22) { l.stuck = 0; l.turn = .45 + Math.random() * .4; l.side = Math.random() < .5 ? -1 : 1; } } else l.stuck = 0; } else { const k = 1 - Math.exp(-dt * 11), x = l.x, y = l.y; if (dist(l.x, l.y, l.sx ?? l.x, l.sy ?? l.y) > 4) { l.x = l.sx; l.y = l.sy; } else { l.x += ((l.sx ?? l.x) - l.x) * k; l.y += ((l.sy ?? l.y) - l.y) * k; } l.daze = Math.max(0, l.daze - dt); const d = dist(x, y, l.x, l.y); l.moving = d > dt * .4; if (l.moving) l.walk += d; } }
    for (const q of this.puffs) q.t += dt; this.puffs = this.puffs.filter(q => q.t < 1.6); for (const q of this.swings) q.t += dt; this.swings = this.swings.filter(q => q.t < .5);
    if (play) for (const o of this.hiders()) for (let i = 0; i < DUST.length; i++) { const at = sneezeAt(o.id, i); if (this.gone >= at && this.gone - dt < at) { this.puffs.push({ x: o.x, y: o.y, t: 0, me: o.me }); w.fx.push({ t: 'sfx', k: 'sneeze', x: o.x, y: o.y }); if (w.owner) for (const l of this.lads) if (this.seeks(l.id) && dist(l.x, l.y, o.x, o.y) < 8) l.heard = { x: o.x + (Math.random() - .5) * 2.6, y: o.y + (Math.random() - .5) * 2.6 }; } }
    if (w.owner) this.lead();
  }
  lead() {
    if (this.phase === 'wait' || this.phase === 'end') return; const here = new Set([this.w.id, ...this.others().map(p => p.id), ...this.lads.map(l => l.id)]); if (this.phase === 'show' && this.t <= 0) return this.go('hide', COUNT); if (this.phase === 'hide' && this.t <= 0) return this.go('play', 0);
    if (this.phase === 'play' && (this.gone >= LONG || !this.order.some(id => here.has(id) && this.hidden(id)))) { const s = new Set(this.seekers); this.gave = this.order.filter(id => here.has(id)).map(id => { const out = this.outs[id], n = (this.finds[id] || 0) * 2 + (s.has(id) ? 0 : out ? Math.floor(out / 15) : 7); return [id, n, out || 0]; }).sort((a, b) => b[1] - a[1]); for (const [id, n] of this.gave) this.pts[id] = (this.pts[id] || 0) + n; this.finds = {}; return this.go('tally', 5.5); }
    if (this.phase === 'tally' && this.t <= 0) { if (this.round < HROUNDS) this.show(this.round + 1); else this.go('end', 3); }
  }
  // ---------- what the harbour folk think ----------
  mind(l, dt) {
    const w = this.w, z = w.zone, rnd = (x, y, d) => { const a = Math.random() * TAU; return { x: x + C(a) * d, y: y + S(a) * d }; };
    if (this.hidden(l.id)) {
      if (this.phase === 'hide') { if (!l.to) { let best = null, bs = -99; for (let i = 0; i < 60; i++) { const p = this.things[Math.random() * this.things.length | 0], q = rnd(p.x, p.y, 1.05 + Math.random() * .3); if (!z.free(q.x, q.y, .5) || this.things.some(o => dist(o.x, o.y, q.x, q.y) < .9)) continue; const s = Math.random() * 6 + Math.min(12, dist(q.x, q.y, DOOR.x, DOOR.y)) * .25 - this.lads.reduce((n, o) => n + (o !== l && o.to && dist(o.to.x, o.to.y, q.x, q.y) < 3 ? 3 : 0), 0) - (z.sight(l.x, l.y, q.x, q.y) ? 0 : 1.5); if (s > bs) { bs = s; best = q; l.kind = p.k; } } l.to = best || { x: l.x, y: l.y }; } return; }
      l.think -= dt; const near = this.all().filter(o => this.seeks(o.id)).map(o => dist(o.x, o.y, l.x, l.y)).sort((a, b) => a - b)[0] ?? 99; if (near < 2.1 && l.cd <= 0 && Math.random() < dt * (.12 + (1 - l.sharp) * .5)) { const s = this.all().filter(o => this.seeks(o.id)).sort((a, b) => dist(a.x, a.y, l.x, l.y) - dist(b.x, b.y, l.x, l.y))[0]; l.dir = Math.atan2(l.y - s.y, l.x - s.x); l.slide = BOLT; l.cd = WIND; l.to = null; return; }
      if (l.think <= 0) { l.think = 3 + Math.random() * 5; if (near > 7 && Math.random() < .16 + (1 - l.sharp) * .22) { const q = rnd(l.x, l.y, 1.5 + Math.random() * 2); if (z.free(q.x, q.y, .5) && this.things.every((o, i) => this.broken.has(i) || dist(o.x, o.y, q.x, q.y) > .95)) l.to = q; } else l.to = null; } return;
    }
    if (this.phase !== 'play' || l.daze > 0) return; const sus = l.sus ||= new Map(); for (const o of this.hiders()) if (o.moving && dist(o.x, o.y, l.x, l.y) < 6.5 && z.sight(l.x, l.y, o.x, o.y)) sus.set(o.id, (sus.get(o.id) || 0) + dt * (.5 + l.sharp * 2.2));
    if (l.heard) { const h = l.heard; l.heard = null; if (Math.random() < .35 + l.sharp * .5) { this.things.forEach((p, i) => { if (dist(p.x, p.y, h.x, h.y) < 1.5) sus.set(i, (sus.get(i) || 0) + 1); }); for (const o of this.hiders()) if (dist(o.x, o.y, h.x, h.y) < 1.5) sus.set(o.id, (sus.get(o.id) || 0) + 1); l.goal = null; } }
    l.think -= dt; if (l.think <= 0 || !l.goal) { l.think = .8 + Math.random() * .8; const taken = new Set(this.lads.filter(o => o !== l && this.seeks(o.id) && o.goal).map(o => o.goal.k)), list = [...this.things.map((p, i) => ({ k: i, x: p.x, y: p.y })).filter(p => !this.broken.has(p.k)), ...this.hiders().map(o => ({ k: o.id, x: o.x, y: o.y }))]; let best = null, bs = -99; for (const q of list) { if (taken.has(q.k)) continue; const s = Math.min(4, sus.get(q.k) || 0) * 3 - dist(q.x, q.y, l.x, l.y) * .55 + Math.random() * 1.6 + (l.goal?.k === q.k ? 1.4 : 0); if (s > bs) { bs = s; best = q; } } l.goal = best; }
    const g = l.goal; if (!g) return; const live = typeof g.k === 'string' ? this.hiders().find(o => o.id === g.k) : this.broken.has(g.k) ? null : g; if (!live) { l.goal = null; return; } const d = dist(l.x, l.y, live.x, live.y), a = Math.atan2(live.y - l.y, live.x - l.x); if (d > 1.02) { l.to = { x: live.x - C(a) * .85, y: live.y - S(a) * .85 }; l.arm = .45 + (1 - l.sharp) * .7 + Math.random() * .5; } else { l.to = null; l.face = a; if ((l.arm -= dt) <= 0 && l.cd <= 0) { l.cd = .7; l.goal = null; sus.delete(g.k); this.strike(l.id, l.x, l.y, a); } }
  }
  // ---------- for whoever has only just come, and at the end ----------
  get mine() { return this.phase === 'wait' ? null : [GUISES.indexOf(this.kind), 0, 0, this.me.moving ? 1 : 0]; }
  get state() { return ['h', PH.indexOf(this.phase), R(this.t), this.round, this.seed, R(this.gone), this.men, this.order, this.lads.map(l => [l.k, R(l.x), R(l.y), R(l.face), GUISES.indexOf(l.kind), R(l.daze)]), this.pts, this.outs, [...this.broken], this.gave]; }
  follow(s) {
    const obj = o => o && typeof o === 'object' && !Array.isArray(o); if (!Array.isArray(s) || s[0] !== 'h' || s.length < 13 || !PH[s[1]] || !s.slice(2, 6).every(num) || !Array.isArray(s[6]) || s[6].length > 8 || !Array.isArray(s[7]) || s[7].length > 8 || !Array.isArray(s[8]) || s[8].length > HFULL || !obj(s[9]) || !obj(s[10]) || !Array.isArray(s[11]) || !Array.isArray(s[12]) || s[12].length > 8) return;
    const nums = (o, hi) => Object.fromEntries(Object.entries(o).slice(0, 8).filter(q => num(q[1])).map(([k, v]) => [k, clamp(v, 0, hi)])); this.men = s[6].map(String); this.order = s[7].map(String); this.round = clamp(Math.floor(s[3]), 0, HROUNDS); this.seed = Math.floor(s[4]); if (Math.abs(this.gone - s[5]) > .3) this.gone = s[5]; const keep = [];
    for (const q of s[8]) { if (!Array.isArray(q) || !Object.hasOwn(LADS, q[0]) || !q.slice(1, 6).every(num)) continue; const l = this.lads.find(l => l.k === q[0]) || { ...this.lad(q[0], .5), x: q[1], y: q[2] }; Object.assign(l, { sx: q[1], sy: q[2], face: q[3], kind: GUISES[q[4]] || 'crate', daze: clamp(q[5], 0, 5) }); keep.push(l); } this.lads = keep; this.pts = nums(s[9], 999); this.gave = s[12].filter(q => Array.isArray(q) && num(q[1]) && num(q[2])).map(q => [String(q[0]), clamp(q[1], 0, 99), q[2]]);
    this.go(PH[s[1]], s[2]); if (this.phase !== 'show') { const o = nums(s[10], 999); for (const k in o) if (!this.outs[k]) { this.outs[k] = o[k]; if (k === this.w.id) this.me.daze = Math.max(this.me.daze, .5); } for (const i of s[11]) if (Number.isInteger(i) && i >= 0 && i < MANY) this.broken.add(i); }
  }
  table() { return this.order.map(id => ({ id, name: this.name(id), n: this.pts[id] || 0, me: id === this.w.id, k: this.lads.find(l => l.id === id)?.k })).sort((a, b) => b.n - a.n); }
  /** Written into the logbook: goes, wins, how many you found, rounds nobody found you, crates hit for nothing. */
  mark(ch, place) { const q = ch.hide ||= { n: 0, w: 0, f: 0, s: 0, c: 0 }; q.n = Math.min(99999, q.n + 1); if (!place) q.w = Math.min(99999, q.w + 1); q.f = Math.min(999999, q.f + (this.mine2 || 0)); q.s = Math.min(99999, q.s + (this.kept || 0)); q.c = Math.min(999999, q.c + (this.wrong || 0)); this.mine2 = this.kept = this.wrong = 0; }
}
