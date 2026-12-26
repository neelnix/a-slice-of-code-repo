// The Harbour Games: five short contests out of eight, on a round raft. Nobody hits anybody, gear and levels stay on the pier, and all you have is your legs and a dash.
// Everybody runs their own legs and says when they are out. Whoever owns the raft runs the harbour folk, the kettle, the music and the slate.
import { Rng, clamp, dist } from './rng.js';
import { rollLoot } from './items.js';
import { LADS } from './ball.js';
const C = Math.cos, S = Math.sin, TAU = Math.PI * 2, R = v => Math.round(v * 100) / 100, PH = ['wait', 'show', 'play', 'tally', 'end'];
export const SIZE = 30, M = 15, WIDE = 8.4, FULL = 6, ROUNDS = 5, POINTS = [5, 3, 2, 1], RUN = 4.7, DASH = .28, REST = 1.3, FLY = .8, FISH = 2.6, SLAP = 1.05, SHOW = 3.6, GAMES_AFTER = 2;
/** name, what to do, how long at most, and whether the last one standing has it (or the most of something). */
export const EVENTS = {
  kettle: { name: 'Hot Kettle', how: 'It is about to boil. Run into somebody and it is theirs.', long: 50, last: true },
  ice: { name: 'Thin Ice', how: 'It cracks behind you. Keep moving, and do not go back.', long: 45, last: true },
  barrels: { name: 'Musical Barrels', how: 'When the music stops, be on a barrel. There is one too few.', long: 70, last: true },
  boom: { name: 'Mind the Boom', how: 'Dash as it comes round and it goes over you.', long: 45, last: true },
  shot: { name: 'Practice Shots', how: 'The guardship cannot see you. Stay off the shadows.', long: 40, last: true },
  king: { name: 'King of the Crate', how: 'Stand in the ring. It counts double when you are alone in it.', long: 28 },
  chips: { name: 'Dropped Chips', how: 'Pick up as many as you can. A gold one is worth three.', long: 24 },
  statues: { name: 'What Time Is It, Mr. Pinch', how: 'Get to him while his back is turned. Do not move when it is not.', long: 45 },
};
export const EV = Object.keys(EVENTS), WHO = Object.keys(LADS);
export const gamesDef = id => id === 'games' ? { name: 'The Harbour Games', ring: true, games: true, seed: 1, lvl: 1, top: 1, set: 'raft', gen: 'arena', size: SIZE, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'Five contests, two legs', eff: null } : null;
export function safeGames(v) { if (!v || typeof v !== 'object') return undefined; const int = (q, hi) => clamp(Math.floor(+q) || 0, 0, hi), o = { n: int(v.n, 99999), w: int(v.w, 99999), f: {} }; for (const k of EV) { const n = int(v.f?.[k], 99999); if (n) o.f[k] = n; } o.w = Math.min(o.w, o.n); return o.n ? o : undefined; }
export function makeRaft(z, def, FLOOR, VOID) {
  Object.assign(z, { def, seed: 1, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null });
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) { const dx = x + .5 - M, dy = y + .5 - M, a = dx + dy, b = dx - dy; z.set(x, y, Math.hypot(dx, dy) < WIDE || a > -23.6 && a < -15.6 && Math.abs(b) < 9 ? FLOOR : VOID); }
  z.spawn = { x: M + 3, y: M + 3 }; z.bossAt = { x: M, y: M }; for (let i = 0; i < 6; i++) z.lights.push({ x: M + C(i / 6 * TAU) * 8, y: M + S(i / 6 * TAU) * 8, r: 5, k: 'candles' }); z.area = 220; return z;
}
/** Which five, in which order: no two the same, and the same for everybody. */
export const programme = seed => { const r = new Rng('games' + seed), l = [...EV], out = []; while (out.length < ROUNDS) out.push(l.splice(r.int(0, l.length - 1), 1)[0]); return out; };
// ---------- things that work themselves out from the seed and the clock ----------
export const benchAt = i => ({ x: M - 8.9 + ((i % 8) - 3.5) * .85, y: M - 8.9 - ((i % 8) - 3.5) * .85 });
export const startAt = (ev, i, n) => { if (ev === 'statues') { const k = (i - (n - 1) / 2) * 1.35; return { x: M + 4.4 + k * .62, y: M + 4.4 - k * .62 }; } const a = i / n * TAU + .4; return { x: M + C(a) * 5.4, y: M + S(a) * 5.4 }; };
export const boomAt = t => { const k = Math.max(0, t - 1); return -1.2 + k * 1.15 + k * k * .024; }; // it only gets quicker
export const spars = t => t > 17 ? 2 : 1;
export const waysOff = (t, x, y) => { let best = 9; for (let i = 0; i < spars(t); i++) { let d = (Math.atan2(y - M, x - M) - boomAt(t) - i * Math.PI) % TAU; if (d < 0) d += TAU; best = Math.min(best, d, TAU - d + 9); } return best; }; // how far the boom still has to turn to reach you
export function shots(seed) { const r = new Rng('shot' + seed), out = []; for (let t = 1.2; t < 40;) { const n = 1 + (t > 9 ? 1 : 0) + (t > 20 ? 1 : 0) + (t > 30 ? 2 : 0); for (let i = 0; i < n; i++) { const a = r.range(0, TAU), d = Math.sqrt(r.range(0, 1)) * 7.6; out.push({ t: R(t), x: M + C(a) * d, y: M + S(a) * d, r: r.range(1.3, 1.9 + t * .016) }); } t += Math.max(.42, .95 - t * .018); } return out; }
export const FALLS = 1.25; // from the shadow to the splinters
export const kingAt = (seed, t) => { const k = Math.floor(t / 7), r = new Rng(`king${seed}.${k}`), a = r.range(0, TAU), d = r.range(1, 5.2); return { x: M + C(a) * d, y: M + S(a) * d, r: 1.9, left: 7 - (t - k * 7) }; };
export function chipsOf(seed) { const r = new Rng('chip' + seed); return Array.from({ length: 58 }, (_, i) => { const a = r.range(0, TAU), d = Math.sqrt(r.range(0, 1)) * 7.7; return { i, t: i < 14 ? 0 : (i - 14) * .46, x: M + C(a) * d, y: M + S(a) * d, n: r.chance(.1) ? 3 : 1 }; }); }
/** Mr. Pinch: his back is turned, he is turning round, or he is looking. */
export function pinchAt(seed, t) { const r = new Rng('pinch' + seed); let at = 0; for (let i = 0; i < 30; i++) { const go = r.range(1.5, 3.2), turn = r.range(.42, .7), look = r.range(1.1, 2.1); if (t < at + go) return { k: 'back', left: at + go - t }; at += go; if (t < at + turn) return { k: 'turn', left: at + turn - t }; at += turn; if (t < at + look) return { k: 'look', left: at + look - t }; at += look; } return { k: 'back', left: 1 }; }
export const alongTo = p => ((M + 4.4 - p.x) + (M + 4.4 - p.y)) / 2, HOME = 9.2; // how far up the raft, and how far it is
export const barrelsAt = (seed, n, many) => { const r = new Rng(`barrel${seed}.${n}`), out = []; for (let i = 0; i < 300 && out.length < many; i++) { const a = r.range(0, TAU), d = Math.sqrt(r.range(0, 1)) * 6.8, p = { x: M + C(a) * d, y: M + S(a) * d }; if (out.every(o => dist(o.x, o.y, p.x, p.y) > 1.9)) out.push(p); } return out; };
export const musicFor = (seed, n) => new Rng(`tune${seed}.${n}`).range(3.2, 6.4), GRAB = 3.4;
/** What a friend says of their own legs: which contest, when they fell, what they have, and whether they are flat out. */
export const heardGames = v => Array.isArray(v) && v.length === 4 && v.every(Number.isFinite) ? [v[0], Math.max(0, v[1]), clamp(v[2], 0, 2000), v[3] ? 1 : 0] : null;
const legs = o => ({ vx: 0, vy: 0, slide: 0, cd: 0, dir: 0, out: 0, v: 0, walk: 0, moving: false, ...o });

export class Games {
  constructor(w) { this.w = w; this.phase = 'wait'; this.t = 0; this.round = 0; this.seed = 1; this.ev = null; this.gone = 0; this.men = []; this.lads = []; this.pts = {}; this.outs = {}; this.data = {}; this.gave = []; this.me = legs({}); this.got = new Set(); this.heat = new Map(); this.fish = []; w.minions = []; w.me.ride = false; w.seen.fill(1); }
  others() { return this.w.inZone().filter(p => p.fresh); }
  get in() { return this.men.includes(this.w.id); }
  get alive() { return this.phase === 'play' && this.in && !this.me.out; }
  name(id) { return id === this.w.id ? this.w.ch.name : this.lads.find(l => l.id === id)?.name || this.w.peers.get(id)?.name || 'Somebody'; }
  /** Everybody taking part, as one list: where they are, whether they are out, and what they have. */
  all() {
    const w = this.w, out = this.men.map(id => { if (id === w.id) return { id, me: true, x: w.me.x, y: w.me.y, vx: this.me.vx, vy: this.me.vy, out: this.me.out || this.outs[id] || 0, v: this.me.v, slide: this.me.slide > 0 }; const p = w.peers.get(id), g = p?.gp; if (!p || p.zone !== w.zone.id) return null; const mine = Array.isArray(g) && g[0] === this.round; return { id, man: p, x: p.x, y: p.y, vx: 0, vy: 0, out: this.outs[id] || mine && g[1] || 0, v: mine ? g[2] : 0, slide: !!(mine && g[3]) }; }).filter(Boolean);
    return out.concat(this.lads.map(l => ({ id: l.id, lad: l, x: l.x, y: l.y, vx: l.vx, vy: l.vy, out: l.out || this.outs[l.id] || 0, v: l.v, slide: l.slide > 0 })));
  }
  up() { return this.all().filter(o => !o.out); }
  /** Whether somebody is only a thing just now (core/hide.js), and whether you may be told. */
  hidden() { return false; }
  veils() { return false; }
  mark(ch, place) { const q = ch.games ||= { n: 0, w: 0, f: {} }; q.n = Math.min(99999, q.n + 1); if (!place) q.w = Math.min(99999, q.w + 1); for (const k of this.firsts || []) q.f[k] = Math.min(99999, (q.f[k] || 0) + 1); }
  // ---------- the running order ----------
  start(seed = Math.random() * 1e6 | 0) {
    const w = this.w; if (!w.owner || this.phase !== 'wait' && this.phase !== 'end') return; this.seed = seed; this.men = [w.id, ...this.others().map(p => p.id)].sort().slice(0, 8); const r = new Rng('who' + seed), l = [...WHO]; this.lads = []; while (this.men.length + this.lads.length < FULL) { const k = l.splice(r.int(0, l.length - 1), 1)[0]; this.lads.push(legs({ id: '*' + k, k, name: LADS[k].name, x: M, y: M, face: 0, sharp: r.range(.35, .9) })); }
    this.pts = {}; this.show(1);
  }
  show(round) { this.round = round; this.outs = {}; this.data = {}; this.go('show', SHOW); this.stand(); const ids = this.ids(); this.lads.forEach(l => Object.assign(l, startAt(this.ev, ids.indexOf(l.id), ids.length), { out: 0, v: 0, vx: 0, vy: 0, slide: 0, cd: 0, to: null, think: 0 })); }
  ids() { return [...this.men, ...this.lads.map(l => l.id)]; }
  /** Told once to everybody, by the clock or by word. */
  go(phase, t) {
    const was = this.phase, w = this.w, again = phase === 'show' && this.shown !== this.round * 1e7 + this.seed; this.t = t; if (was === phase && !again) return; this.phase = phase; this.ev = programme(this.seed)[this.round - 1] || null;
    if (phase === 'show') { this.shown = this.round * 1e7 + this.seed; this.gone = 0; this.gave = []; this.stand(); this.done = false; w.fx.push({ t: 'games', k: 'show' }, { t: 'sfx', k: 'toll1' }); }
    if (phase === 'play') { this.gone = 0; this.me.cd = .3; w.fx.push({ t: 'sfx', k: 'peal' }, { t: 'games', k: 'play' }); }
    if (phase === 'tally') { const n = this.gave.find(g => g[0] === w.id)?.[1] || 0; w.fx.push({ t: 'sfx', k: n >= 3 ? 'level' : 'plunk' }, { t: 'games', k: 'tally' }); if (this.in && n >= 5) { this.firsts = [...(this.firsts || []), this.ev]; } }
    if (phase === 'end') this.settle();
  }
  /** On your mark. */
  stand() { const w = this.w, ids = this.ids(), i = ids.indexOf(w.id); this.me = legs({}); this.got = new Set(); this.heat = new Map(); this.on = new Map(); this.fish = []; if (i < 0) return void Object.assign(w.me, benchAt(7)); Object.assign(w.me, startAt(this.ev, i, ids.length), { dash: null, act: null }); w.me.face = Math.atan2(M - w.me.y, M - w.me.x); }
  near() { if (this.phase !== 'wait' && !(this.phase === 'end' && this.t <= 0)) return null; if (!this.w.owner) return null; const n = this.others().length; return { k: 'games', label: this.phase === 'end' ? 'Five more' : n ? `Start, ${n + 1} of you` : 'Start the games' }; }
  act() { this.start(); }
  // ---------- your legs ----------
  tap(slot, ax, ay) { const m = this.me, w = this.w; if (this.phase === 'play' && this.in && m.out) return this.fling(ax, ay); if (!this.alive || m.cd > 0 || m.slide > 0) return !!this.in; m.dir = w.me.mx || w.me.my ? Math.atan2(w.me.my, w.me.mx) : Math.atan2(ay - w.me.y, ax - w.me.x); m.slide = DASH; m.cd = REST; w.me.face = m.dir; w.fx.push({ t: 'sfx', k: 'dash' }); return true; }
  /** From the bench: a wet fish, at whoever is still in. It lands where you point, or near somebody if you point nowhere much. */
  fling(ax, ay) { const m = this.me, w = this.w; if (m.cd > 0) return true; let x = ax, y = ay; if (!(dist(x, y, M, M) < WIDE)) { const l = this.up(), q = l[Math.random() * l.length | 0]; if (!q) return true; x = q.x + (q.vx || 0) * FLY * .7; y = q.y + (q.vy || 0) * FLY * .7; } m.cd = FISH; w.me.face = Math.atan2(y - w.me.y, x - w.me.x); this.toss(w.me.x, w.me.y, x, y); w.send(['gf', R(x), R(y)]); w.fx.push({ t: 'sfx', k: 'dash' }); return true; }
  toss(fx, fy, x, y) { if (this.fish.length < 12) this.fish.push({ fx, fy, x, y, t: 0 }); }
  /** Where they come down. Each of us feels our own, and the owner sees to the harbour folk. */
  slaps(dt) { const w = this.w; for (const f of this.fish) { f.t += dt; if (f.t < FLY || f.done) continue; f.done = true; w.fx.push({ t: 'sfx', k: 'plunk', x: f.x, y: f.y }, { t: 'ring', x: f.x, y: f.y, r: SLAP, el: 'cold' }); for (const o of this.up()) { if (dist(o.x, o.y, f.x, f.y) > SLAP) continue; const a = dist(o.x, o.y, f.x, f.y) > .2 ? Math.atan2(o.y - f.y, o.x - f.x) : Math.atan2(f.y - f.fy, f.x - f.fx); if (o.me) this.shove(a); else if (o.lad && w.owner) this.push(o.lad, a); } } this.fish = this.fish.filter(f => f.t < FLY + 1); }
  run(o, at, ix, iy, dt, top) {
    o.slide = Math.max(0, o.slide - dt); o.cd = Math.max(0, o.cd - dt); o.shoved = Math.max(0, (o.shoved || 0) - dt); const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } const x = at.x, y = at.y; if (o.slide > 0) { o.vx = C(o.dir) * 10; o.vy = S(o.dir) * 10; } else { const k = 1 - Math.exp(-dt * (o.shoved > 0 ? 3 : 12)); o.vx += (ix * top - o.vx) * k; o.vy += (iy * top - o.vy) * k; }
    this.w.zone.move(at, o.vx * dt, o.vy * dt, .32); if (this.ev === 'boom') { const d = dist(at.x, at.y, M, M); if (d < 1.5) { const a = Math.atan2(at.y - M, at.x - M); at.x = M + C(a) * 1.5; at.y = M + S(a) * 1.5; } } const d = dist(x, y, at.x, at.y); o.moving = d > dt * .4; if (o.moving) o.walk += d; if (Math.hypot(o.vx, o.vy) > .5 && !(o.shoved > 0)) at.face = Math.atan2(o.vy, o.vx);
  }
  top(id) { return this.ev === 'statues' ? 1.9 : this.ev === 'kettle' && this.data.h === id ? RUN * 1.13 : RUN; }
  shove(a) { const m = this.me; if (!this.alive || m.slide > 0) return; m.vx = C(a) * 9; m.vy = S(a) * 9; m.shoved = .4; this.w.fx.push({ t: 'sfx', k: 'thud' }, { t: 'shake', v: .15 }); }
  /** Going flat out into somebody sends them the way you were going. */
  bump(o, list) { if (!(o.slide > 0)) return; const l = o.lad || this.me, a = l.dir; for (const q of list) if (q.id !== o.id && !q.out && dist(q.x, q.y, o.x, o.y) < .85 && !(l.hit === q.id && l.hitT > this.gone - .5)) { l.hit = q.id; l.hitT = this.gone; if (q.me) this.shove(a); else if (q.lad && this.w.owner) this.push(q.lad, a); else this.w.send(['gv', q.id, R(a)]); if (o.me) this.w.fx.push({ t: 'sfx', k: 'thud' }); } }
  push(l, a) { if (l.slide > 0) return; l.vx = C(a) * 9; l.vy = S(a) * 9; l.shoved = .4; l.to = null; }
  heard(m, id) { if (!this.men.includes(id) || this.phase !== 'play') return; if (m[0] === 'gv' && Number.isFinite(m[2])) { if (m[1] === this.w.id) this.shove(m[2]); else if (this.w.owner) { const l = this.lads.find(l => l.id === m[1]); if (l && !l.out) this.push(l, m[2]); } } if (m[0] === 'gf' && Number.isFinite(m[1]) && Number.isFinite(m[2]) && dist(m[1], m[2], M, M) < WIDE + 1) { const p = this.w.peers.get(id); if (p && (this.outs[id] || p.gp?.[1])) this.toss(p.x, p.y, m[1], m[2]); } if (m[0] === 'gl' && !this.w.owner && m.length === 5 && m.slice(1).every(Number.isFinite) && dist(m[3], m[4], M, M) < WIDE + 1) this.toss(m[1], m[2], m[3], m[4]); if (m[0] === 'gc' && Number.isInteger(m[1])) this.got.add(m[1]); }
  /** You, or one of the harbour folk, are out of this one. */
  fall(o, why) { const w = this.w; if ((o.lad || this.me).out) return; const t = Math.max(.01, R(this.gone)); if (o.lad) { o.lad.out = t; w.fx.push({ t: 'ring', x: o.lad.x, y: o.lad.y, r: 1.2, el: 'cold' }); Object.assign(o.lad, benchAt(this.ids().indexOf(o.id)), { vx: 0, vy: 0, slide: 0 }); return; } this.me.out = t; w.fx.push({ t: 'sfx', k: why === 'boil' ? 'valve' : 'plunk' }, { t: 'ring', x: w.me.x, y: w.me.y, r: 1.4, el: 'cold' }, { t: 'shake', v: .3 }, { t: 'games', k: 'out' }); Object.assign(w.me, benchAt(this.ids().indexOf(w.id))); this.me.vx = this.me.vy = 0; }
  // ---------- a moment of it ----------
  step(dt) {
    const w = this.w, me = w.me, m = this.me; me.life = w.st.maxLife; me.dead = false; me.safe = .5; me.dash = null; if (this.t > 0) this.t -= dt; const play = this.phase === 'play'; if (play) this.gone += dt;
    if (this.phase === 'wait' || this.phase === 'end' || play && this.in && !m.out || !this.in) { if (this.phase === 'show') me.mx = me.my = 0; this.run(m, me, me.mx, me.my, dt, this.top(w.id)); } else { m.vx = m.vy = 0; m.moving = false; } me.moving = m.moving; me.walk = (me.walk || 0) + (m.moving ? dt * RUN : 0);
    if (w.owner) { this.lead(dt); for (const l of this.lads) if (play && !l.out) { this.mind(l, dt); const q = l.to || l, d = dist(l.x, l.y, q.x, q.y), hold = d < .18 || q.still; this.run(l, l, hold ? 0 : (q.x - l.x) / d, hold ? 0 : (q.y - l.y) / d, dt, this.top(l.id) * .97); } } else for (const l of this.lads) { const k = 1 - Math.exp(-dt * 11), x = l.x, y = l.y; if (dist(l.x, l.y, l.sx ?? l.x, l.sy ?? l.y) > 4) { l.x = l.sx; l.y = l.sy; } else { l.x += ((l.sx ?? l.x) - l.x) * k; l.y += ((l.sy ?? l.y) - l.y) * k; } l.vx = (l.x - x) / dt; l.vy = (l.y - y) / dt; const d = dist(x, y, l.x, l.y); l.moving = d > dt * .4; if (l.moving) l.walk += d; }
    if (play) { this.judge(dt); this.slaps(dt); if (m.out) m.cd = Math.max(0, m.cd - dt); if (w.owner) for (const l of this.lads) if (l.out && Math.random() < dt * .09) { const q = this.up()[0]; if (q && this.up().length > 2) { const u = this.up(), o = u[Math.random() * u.length | 0], x = o.x + (Math.random() - .5) * 2.4, y = o.y + (Math.random() - .5) * 2.4; if (dist(x, y, M, M) < WIDE) { this.toss(l.x, l.y, x, y); w.send(['gl', R(l.x), R(l.y), R(x), R(y)]); } } } }
  }
  /** What the raft does to people. Each of us answers for our own feet, and the owner for the harbour folk. */
  judge(dt) {
    const w = this.w, list = this.all(), up = list.filter(o => !o.out), mine = up.filter(o => o.me || o.lad && w.owner), t = this.gone; for (const o of mine) this.bump(o, up);
    if (this.outs[w.id] && !this.me.out && this.in) this.fall(list.find(o => o.me), this.ev === 'kettle' ? 'boil' : 'late');
    if (this.ev === 'ice') { for (const o of up) { const k = (o.x | 0) + (o.y | 0) * SIZE; if (!this.w.zone.free(o.x, o.y, .05)) continue; const h = this.heat.get(k) || 0; if (h < 1) this.heat.set(k, Math.min(1, h + dt * .7 + (this.on.get(o.id) !== k ? .24 : 0))); this.on.set(o.id, k); if (h < 1 && this.heat.get(k) >= 1) w.fx.push({ t: 'sfx', k: 'crack', x: o.x, y: o.y }); } for (const o of mine) if (!o.slide && (this.heat.get((o.x | 0) + (o.y | 0) * SIZE) || 0) >= 1 && t > .5) { const at = o.lad || this.me; at.wet = (at.wetK === this.round ? at.wet || 0 : 0) + dt; at.wetK = this.round; if (at.wet > .16) this.fall(o); } else (o.lad || this.me).wet = 0; }
    if (this.ev === 'boom') { const now = boomAt(t), was = boomAt(t - dt); for (const o of mine) { if (o.slide) continue; for (let i = 0; i < spars(t); i++) { let d = (Math.atan2(o.y - M, o.x - M) - was - i * Math.PI) % TAU; if (d < 0) d += TAU; if (d < now - was + .02 && t > 1) { this.fall(o); break; } } } }
    if (this.ev === 'shot') for (const s of this.salvo()) { if (s.t + FALLS > t - dt && s.t + FALLS <= t) { w.fx.push({ t: 'boom', x: s.x, y: s.y, r: s.r, el: 'phys' }, { t: 'sfx', k: 'boom', x: s.x, y: s.y }); for (const o of mine) if (dist(o.x, o.y, s.x, s.y) < s.r + .1) this.fall(o); } }
    if (this.ev === 'king') { const q = kingAt(this.seed + this.round, t), inn = up.filter(o => dist(o.x, o.y, q.x, q.y) < q.r); for (const o of inn) { const n = dt * 10 * (inn.length === 1 ? 2 : 1); if (o.me) this.me.v += n; else if (o.lad && w.owner) o.lad.v += n; } }
    if (this.ev === 'chips') for (const c of this.chips()) if (c.t <= t && !this.got.has(c.i)) for (const o of mine) if (dist(o.x, o.y, c.x, c.y) < .75) { this.got.add(c.i); w.send(['gc', c.i]); if (o.me) { this.me.v += c.n; w.fx.push({ t: 'sfx', k: 'pick' }, { t: 'num', x: c.x, y: c.y, v: c.n > 1 ? '+3' : '+1', me: false }); } else o.lad.v += c.n; break; }
    if (this.ev === 'statues') { const q = pinchAt(this.seed + this.round, t); for (const o of mine) { const l = o.lad || this.me; if (l.v >= 1000) continue; const k = alongTo(o); l.v = Math.max(0, R(k)); if (k >= HOME) { l.v = 1000 + Math.round((60 - t) * 10); if (o.me) w.fx.push({ t: 'sfx', k: 'level' }); continue; } if (q.k === 'look' && Math.hypot(l.vx, l.vy) > .9) { const s = startAt('statues', this.ids().indexOf(o.id), this.ids().length); if (o.me) { Object.assign(w.me, s); w.fx.push({ t: 'sfx', k: 'hurt' }, { t: 'games', k: 'seen' }); } else Object.assign(o.lad, s, { to: null }); l.vx = l.vy = 0; l.seen = t; } } }
  }
  salvo() { const k = this.seed + this.round; if (this.shotK !== k) { this.shotK = k; this.shotL = shots(k); } return this.shotL; }
  chips() { const k = this.seed + this.round; if (this.chipK !== k) { this.chipK = k; this.chipL = chipsOf(k); } return this.chipL; }
  // ---------- what only the owner sees to ----------
  lead(dt) {
    const w = this.w; if (this.phase === 'show' && this.t <= 0) return this.go('play', 0); if (this.phase === 'tally' && this.t <= 0) return this.round >= ROUNDS ? this.go('end', 5) : this.show(this.round + 1); if (this.phase !== 'play') return;
    const E = EVENTS[this.ev], list = this.all(), D = this.data, t = this.gone; for (const o of list) if (o.out && !this.outs[o.id]) this.outs[o.id] = o.out; const up = list.filter(o => !this.outs[o.id]);
    if (this.ev === 'kettle') { const r = () => { const o = up.filter(o => o.id !== D.h)[Math.random() * Math.max(1, up.length - 1) | 0] || up[0]; D.h = o?.id; D.b = R(t + 6 + Math.random() * 4); D.p = R(t + 1); }; if (!D.b || !up.some(o => o.id === D.h)) r(); const h = up.find(o => o.id === D.h); if (h && t > D.p) for (const o of up) if (o.id !== D.h && dist(o.x, o.y, h.x, h.y) < .95) { D.h = o.id; D.p = R(t + .7); break; } if (t >= D.b && up.length > 1) { this.outs[D.h] = R(t); const l = list.find(o => o.id === D.h); if (l?.lad) this.fall(l); D.b = 0; } }
    if (this.ev === 'barrels') { if (!D.n) Object.assign(D, { n: 1, m: 1, u: R(musicFor(this.seed + this.round, 1)), s: [], many: up.length - 1 }); if (D.m && t >= D.u) Object.assign(D, { m: 0, u: R(t + GRAB), s: [], many: Math.max(1, up.length - 1) }); else if (!D.m) { const at = barrelsAt(this.seed + this.round, D.n, D.many); D.s = D.s.filter(([id, i]) => up.some(o => o.id === id && dist(o.x, o.y, at[i].x, at[i].y) < 1.1)); at.forEach((b, i) => { if (D.s.some(q => q[1] === i)) return; const o = up.filter(o => !D.s.some(q => q[0] === o.id)).map(o => [dist(o.x, o.y, b.x, b.y), o]).filter(q => q[0] < .8).sort((a, b) => a[0] - b[0])[0]; if (o) D.s.push([o[1].id, i]); }); if (D.s.length >= at.length || t >= D.u) { for (const o of up) if (!D.s.some(q => q[0] === o.id)) { this.outs[o.id] = R(t); if (o.lad) this.fall(o); } Object.assign(D, { m: 1, n: D.n + 1, u: R(t + musicFor(this.seed + this.round, D.n + 1)), s: [] }); } } }
    const left = this.all().filter(o => !o.out && !this.outs[o.id]).length; if (t >= E.long || E.last && left <= 1 || this.ev === 'statues' && list.every(o => o.v >= 1000)) { if ((this.hush = (this.hush || 0) + dt) > .7) { this.hush = 0; this.tally(); } }
  }
  tally() {
    const E = EVENTS[this.ev], val = o => E.last ? o.out || this.outs[o.id] || 999 : Math.round(o.v * 10) / 10, l = this.all().map(o => [o.id, val(o)]).sort((a, b) => b[1] - a[1]); let place = 0; this.gave = l.map(([id, v], i) => { if (i && v < l[i - 1][1]) place = i; const n = !E.last && v <= 0 ? 0 : POINTS[place] || 0; this.pts[id] = (this.pts[id] || 0) + n; return [id, n, v]; }); this.go('tally', 5);
  }
  /** What the harbour folk think they are doing. */
  mind(l, dt) {
    const t = this.gone, w = this.w, up = this.up(), o = up.find(q => q.id === l.id); if (!o) return; l.think = (l.think || 0) - dt; const near = (list, f = q => q) => list.map(q => [dist(l.x, l.y, q.x, q.y), q]).filter(q => f(q[1])).sort((a, b) => a[0] - b[0])[0], rnd = d => { const a = Math.random() * TAU, k = Math.sqrt(Math.random()) * d; return { x: M + C(a) * k, y: M + S(a) * k }; }, dash = (x, y) => { if (l.cd <= 0) { l.dir = Math.atan2(y - l.y, x - l.x); l.slide = DASH; l.cd = REST; } };
    if (this.ev === 'boom') { const k = waysOff(t, l.x, l.y), v = 1.15 + (t - 1) * .048; if (k / v < .1 + l.sharp * .05 && l.cd <= 0 && l.met !== Math.round(boomAt(t) + k)) { l.met = Math.round(boomAt(t) + k); if (Math.random() < .86 + l.sharp * .12 - t * .0032) dash(l.x - S(boomAt(t)) * -3, l.y + C(boomAt(t)) * -3); } if (l.think <= 0) { l.think = 1.2 + Math.random(); l.to = rnd(6.5); } return; }
    if (this.ev === 'statues') { const q = pinchAt(this.seed + this.round, t); if (q.k === 'back') { l.halt = null; l.to = { x: l.x - 3, y: l.y - 3 }; } else { l.halt ??= t + Math.random() * (.86 - l.sharp * .4); if (t >= l.halt) l.to = { x: l.x, y: l.y, still: true }; } if (l.v >= 1000) l.to = { x: l.x, y: l.y, still: true }; return; }
    if (l.think > 0) return; l.think = .12 + (1 - l.sharp) * .3 * Math.random();
    if (this.ev === 'kettle') { const h = up.find(q => q.id === this.data.h); if (h?.id === l.id) { const q = near(up, q => q.id !== l.id); if (q) { l.to = { x: q[1].x, y: q[1].y }; if (q[0] < 2.6 && Math.random() < .4) dash(q[1].x, q[1].y); } } else if (h) { const best = Array.from({ length: 9 }, () => rnd(7.4)).map(p => [dist(p.x, p.y, h.x, h.y) * 1.2 - dist(p.x, p.y, l.x, l.y) * .5, p]).sort((a, b) => b[0] - a[0])[0]; const d = dist(l.x, l.y, h.x, h.y); if (!l.to || d < 4 || dist(l.x, l.y, l.to.x, l.to.y) < .5) l.to = best[1]; if (d < 1.7 && Math.random() < l.sharp * .4) dash(l.to.x, l.to.y); } }
    if (this.ev === 'ice') { let best = null, bs = -1e9; const a0 = l.vx || l.vy ? Math.atan2(l.vy, l.vx) : Math.random() * TAU; for (let i = 0; i < 12; i++) { const a = a0 + i / 12 * TAU; let s = -Math.abs(Math.atan2(S(a - a0), C(a - a0))) * .35, ok = 0; for (let k = 1; k < 5; k++) { const x = l.x + C(a) * k, y = l.y + S(a) * k; if (!w.zone.free(x, y, .2)) break; const h = this.heat.get((x | 0) + (y | 0) * SIZE) || 0; if (h >= 1) { s -= 3 / k; break; } s += 1 - h; ok++; } s += ok ? 0 : -5; s += (Math.random() - .5) * (1.6 - l.sharp); if (s > bs) { bs = s; best = a; } } l.to = { x: l.x + C(best) * 2, y: l.y + S(best) * 2 }; const f = this.heat.get((l.x + C(best) * .8 | 0) + (l.y + S(best) * .8 | 0) * SIZE) || 0; if (f >= 1 && Math.random() < l.sharp) dash(l.to.x, l.to.y); }
    if (this.ev === 'shot') { const soon = this.salvo().filter(s => s.t <= t - .12 - (1 - l.sharp) * .3 && s.t + FALLS > t), bad = p => soon.reduce((n, s) => n + (dist(p.x, p.y, s.x, s.y) < s.r + .5 ? 1 : 0), 0); if (!l.to || bad(l) || bad(l.to) || dist(l.x, l.y, l.to.x, l.to.y) < .4) { const c = Array.from({ length: 10 }, () => rnd(7.2)).map(p => [bad(p) * 9 + dist(p.x, p.y, l.x, l.y) * (bad(l) ? 1 : .2), p]).sort((a, b) => a[0] - b[0])[0]; l.to = c[1]; if (bad(l) && Math.random() < l.sharp * .35) dash(l.to.x, l.to.y); } }
    if (this.ev === 'king') { const q = kingAt(this.seed + this.round, t), d = dist(l.x, l.y, q.x, q.y); l.to = { x: q.x + (Math.random() - .5) * 1.6, y: q.y + (Math.random() - .5) * 1.6 }; const f = near(up, q => q.id !== l.id); if (d < q.r + 1 && f && f[0] < 1.7 && Math.random() < l.sharp * .35) dash(f[1].x, f[1].y); }
    if (this.ev === 'chips') { const c = this.chips().filter(c => c.t <= t && !this.got.has(c.i)).map(c => [dist(l.x, l.y, c.x, c.y) / (c.n > 1 ? 1.8 : 1) + Math.random() * (1.2 - l.sharp) * 3, c]).sort((a, b) => a[0] - b[0])[0]; l.to = c ? { x: c[1].x, y: c[1].y } : rnd(5); if (c && c[1].n > 1 && dist(l.x, l.y, c[1].x, c[1].y) < 3 && Math.random() < .3) dash(c[1].x, c[1].y); }
    if (this.ev === 'barrels') { const D = this.data; if (D.m || !D.n) { const a = Math.atan2(l.y - M, l.x - M) + .8; l.to = { x: M + C(a) * 4.6, y: M + S(a) * 4.6 }; l.eye = t + .1 + (1 - l.sharp) * .7 * Math.random(); } else if (t > (l.eye || 0)) { const at = barrelsAt(this.seed + this.round, D.n, D.many), mine = D.s.find(q => q[0] === l.id), q = mine ? [0, at[mine[1]]] : near(at.filter((_, i) => !D.s.some(q => q[1] === i))); if (q) { l.to = { x: q[1].x, y: q[1].y }; if (!mine && q[0] < 3 && Math.random() < l.sharp * .4) dash(q[1].x, q[1].y); } } }
  }
  // ---------- the slate, for whoever has only just come ----------
  get mine() { return this.phase === 'wait' ? null : [this.round, this.me.out, R(this.me.v), this.me.slide > 0 ? 1 : 0]; }
  get state() { return [PH.indexOf(this.phase), R(this.t), this.round, this.seed, R(this.gone), this.men, this.lads.map(l => [l.k, R(l.x), R(l.y), R(l.face), l.out, R(l.v), l.slide > 0 ? 1 : 0, R(l.sharp)]), this.pts, this.outs, this.data, this.gave]; }
  follow(s) {
    const num = Number.isFinite, obj = o => o && typeof o === 'object' && !Array.isArray(o); if (!Array.isArray(s) || s.length < 11 || !PH[s[0]] || ![s[1], s[2], s[3], s[4]].every(num) || !Array.isArray(s[5]) || s[5].length > 8 || !Array.isArray(s[6]) || s[6].length > FULL || !obj(s[7]) || !obj(s[8]) || !obj(s[9]) || !Array.isArray(s[10]) || s[10].length > 14) return;
    const round = clamp(Math.floor(s[2]), 0, ROUNDS), fresh = round !== this.round || s[3] !== this.seed; this.men = s[5].map(String); this.round = round; this.seed = Math.floor(s[3]); if (Math.abs(this.gone - s[4]) > .3) this.gone = s[4]; const keep = [];
    for (const q of s[6]) { if (!Array.isArray(q) || !Object.hasOwn(LADS, q[0]) || !q.slice(1).every(num)) continue; let l = this.lads.find(l => l.k === q[0]); if (!l) l = legs({ id: '*' + q[0], k: q[0], name: LADS[q[0]].name, x: q[1], y: q[2] }); Object.assign(l, { sx: q[1], sy: q[2], face: q[3], out: q[4], v: q[5], slide: q[6] ? .2 : 0, sharp: clamp(q[7] ?? .5, 0, 1) }); keep.push(l); } this.lads = keep;
    const nums = (o, hi) => Object.fromEntries(Object.entries(o).slice(0, 14).filter(q => num(q[1])).map(([k, v]) => [k, clamp(v, 0, hi)])); this.pts = nums(s[7], 99); this.outs = fresh && s[0] === 1 ? {} : nums(s[8], 999); const D = s[9]; this.data = { ...(typeof D.h === 'string' ? { h: D.h } : {}), ...Object.fromEntries(['b', 'p', 'n', 'm', 'u', 'many'].filter(k => num(D[k])).map(k => [k, clamp(D[k], 0, 999)])), s: Array.isArray(D.s) ? D.s.filter(q => Array.isArray(q) && Number.isInteger(q[1]) && q[1] >= 0 && q[1] < 8).slice(0, 8).map(q => [String(q[0]), q[1]]) : [] };
    this.gave = s[10].filter(q => Array.isArray(q) && num(q[1]) && num(q[2])).map(q => [String(q[0]), clamp(q[1], 0, 5), q[2]]); this.go(PH[s[0]], s[1]);
  }
  /** First to last, with what each of them has. */
  table() { return this.ids().map(id => ({ id, name: this.name(id), n: this.pts[id] || 0, me: id === this.w.id, k: this.lads.find(l => l.id === id)?.k, out: this.phase === 'play' && !!(this.outs[id] || (id === this.w.id ? this.me.out : this.all().find(o => o.id === id)?.out)) })).sort((a, b) => b.n - a.n); }
  settle() {
    const w = this.w, ch = w.ch; if (this.done || !this.in) return; this.done = true; const l = this.table(), my = this.pts[w.id] || 0, place = l.filter(o => o.n > my).length; this.place = place; this.mark(ch, place); this.pay = Math.round((60 + ch.lvl * 14) * ([2.4, 1.6, 1.2][place] || .8)); ch.salt += this.pay; w.xp(Math.round(ch.lvl * ch.lvl * ([5, 3, 2][place] || 1) + 20), ch.lvl); this.won = null;
    if (!place) { const g = rollLoot({ lvl: Math.max(2, ch.lvl), rank: 2, rarity: 100, bonus: 80 }).find(q => q.k === 'item'); if (g) { this.won = g.item; if (!w.pickup(g, true)) w.drop([g], w.me.x, w.me.y); } } this.firsts = []; w.fx.push({ t: 'sfx', k: place ? 'peal' : 'unique' }, { t: 'games', k: 'over' }, { t: 'save' });
  }
}
