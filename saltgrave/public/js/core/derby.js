// The Crab Derby: three laps on a very large crab against five others, some of them friends. No fighting, no gear, no levels.
// Everybody steers their own crab. Whoever owns the place steers the ones nobody else does, and says when it starts.
import { clamp, dist } from './rng.js';
import { rollLoot } from './items.js';
export const LAPS = 3, FIELD = 6, TOP = 7.8, WIDE = 3.1, TIERS = ['Paddle', 'Canter', 'Stampede'];
// Corners of each course, then what lies on it as [how far round, how far off the middle].
export const TRACKS = [
  { name: 'Round the Buoys', set: 'flats', text: 'Wide, flat and forgiving.', at: [[14, 36], [18, 18], [36, 12], [54, 16], [60, 34], [46, 42], [40, 54], [24, 58]], pads: [[.2, 1.2], [.56, -1], [.86, 0]], floats: [.12, .42, .72], brine: [[.33, -1.2], [.64, 1.4]] },
  { name: 'The Timber Yard', set: 'wreck', text: 'Bends one way, then the other.', at: [[12, 14], [30, 10], [43, 17], [31, 28], [40, 38], [58, 31], [62, 48], [46, 60], [26, 56], [12, 42]], pads: [[.07, 0], [.5, -1.3], [.8, 1]], floats: [.16, .4, .66, .9], brine: [[.27, 1.3], [.56, 1], [.74, -1.4]] },
  { name: 'The Long Reef', set: 'glass', text: 'Two great straights and a great many hairpins.', at: [[10, 12], [58, 10], [62, 20], [36, 23], [35, 33], [60, 36], [62, 50], [36, 48], [26, 60], [10, 54], [15, 34]], pads: [[.09, 1.2], [.3, -1.2], [.55, 0], [.83, 1]], floats: [.14, .34, .52, .76, .93], brine: [[.2, 0], [.4, 1.3], [.62, -1.3], [.88, 0]] },
  { name: 'The Last of the Beach', set: 'sands', text: 'Up and down like a fiddler\'s elbow.', at: [[12, 22], [24, 10], [36, 21], [48, 10], [62, 22], [54, 36], [62, 52], [46, 61], [36, 46], [23, 59], [10, 46]], pads: [[.04, 0], [.24, 1.3], [.48, -1.2], [.7, 0], [.9, 1.2]], floats: [.1, .3, .5, .68, .86], brine: [[.17, 1.2], [.36, -1.2], [.58, 1.2], [.78, -1]] },
];
const cache = {};
// The middle of the course as a ring of points half a step apart, each with the way it goes.
export function trackOf(n) {
  if (cache[n]) return cache[n]; const T = TRACKS[n - 1], c = T.at, raw = []; c.forEach((b, i) => { const a = c[(i + c.length - 1) % c.length], d = c[(i + 1) % c.length], e = c[(i + 2) % c.length]; for (let k = 0; k < 40; k++) { const t = k / 40, q = j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t ** 3); raw.push([q(0), q(1)]); } });
  const P = []; let left = 0; raw.forEach((a, i) => { const b = raw[(i + 1) % raw.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (left < l) { const k = left / l; P.push({ x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k }); left += .5; } left -= l; });
  P.forEach((p, i) => { const a = P[(i + P.length - 2) % P.length], b = P[(i + 2) % P.length], l = Math.hypot(b.x - a.x, b.y - a.y); p.tx = (b.x - a.x) / l; p.ty = (b.y - a.y) / l; });
  const at = (f, off = 0) => { const p = P[((Math.round(f * P.length) % P.length) + P.length) % P.length]; return { x: p.x - p.ty * off, y: p.y + p.tx * off, tx: p.tx, ty: p.ty }; };
  return cache[n] = { P, N: P.length, at, pads: T.pads.map(q => at(...q)), brine: T.brine.map(q => ({ ...at(...q), r: 1.15 })), floats: T.floats.flatMap(f => [-1.7, 0, 1.7].map(o => at(f, o))) };
}
export function derbyDef(id) { const m = /^derby\.([1-4])\.([1-3])$/.exec(id); if (!m) return null; const T = TRACKS[m[1] - 1]; return { name: T.name, ring: true, derby: +m[1], tier: +m[2], seed: 1, lvl: 1, top: 1, set: T.set, gen: 'derby', size: 74, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: `The Crab Derby, ${TIERS[m[2] - 1]}`, eff: null }; }
export function carveDerby(z, disc, n) { const t = trackOf(n); for (let i = 0; i < t.N; i += 2) disc(z, t.P[i].x, t.P[i].y, WIDE); const s = grid(n, 0), m = t.at(.5); return { spawn: { x: s.x, y: s.y }, boss: { x: m.x, y: m.y } }; }
export const grid = (n, i) => { const t = trackOf(n); return t.at(-(4 + i * 3.2) / t.N, i % 2 ? 1.3 : -1.3); };
// ---------- the rivals ----------
export const RIVALS = [
  { id: 'nan', name: 'Rusty Nan', shell: 0, fast: 1.02, neat: .55, quick: 1, say: ['Eat my sand!', 'He bites, you know.'] }, { id: 'tidy', name: 'Miss Tidewell', shell: 3, fast: .995, neat: 1, quick: 2.5, say: ['One takes the inside.', 'Do sit up straight.'] },
  { id: 'half', name: 'Barnaby Halfshell', shell: 2, fast: .985, neat: .4, quick: .4, say: ['Catch!', 'Was that yours?'] }, { id: 'vicar', name: 'The Vicar', shell: 4, fast: 1.005, neat: .8, quick: 1.8, say: ['Forgive me!', 'After you. No, after me.'] },
  { id: 'twins', name: 'Both Pascoes', shell: 1, fast: .99, neat: .3, quick: 1.2, say: ['Left! No, left!', 'It was him!'] },
];
export const PACE = [.85, .925, .985];
export const TRICKS = { salt: ['Rock salt', 'A burst of speed'], ink: ['Ink', 'Leave a slick behind you'], pearl: ['Bubble', 'The next nasty thing misses'], gull: ['Gull', 'Bothers whoever is just ahead'] };
const deal = (place, of, r = Math.random()) => { const k = of < 2 ? .5 : (place - 1) / (of - 1); return k < .2 ? r < .45 ? 'ink' : r < .85 ? 'pearl' : 'salt' : k < .65 ? r < .3 ? 'salt' : r < .55 ? 'ink' : r < .75 ? 'pearl' : 'gull' : r < .55 ? 'salt' : r < .9 ? 'gull' : 'pearl'; };
const racer = o => ({ vx: 0, vy: 0, face: 0, i: 0, lap: -1, prog: -1, item: null, boost: 0, spin: 0, brine: 0, bubble: 0, draft: 0, done: 0, lane: 0, wait: 0, walk: 0, moving: false, ...o });
// ---------- medals and what they are for ----------
export const CLOTHS = [['None', null, 0], ['Red stripe', ['#c8423f', '#f3ead2'], 1], ['Harbour check', ['#2f6f94', '#f3ead2'], 4], ['Night and gold', ['#26264a', '#ffd65a'], 8], ['Champion', ['#ffd65a', '#c8423f'], 12]];
export const golds = d => Object.values(d?.m || {}).filter(v => v === 3).length, tierOpen = (d, n, t) => t === 1 || (d?.m[`${n}.${t - 1}`] || 0) > 0, clothOpen = (d, i) => !!CLOTHS[i] && golds(d) >= CLOTHS[i][2];
export function safeDerby(v) {
  if (!v || typeof v !== 'object') return undefined; const m = {}, t = {}; for (let n = 1; n <= TRACKS.length; n++) { for (let k = 1; k <= 3; k++) { const q = Math.floor(v.m?.[`${n}.${k}`]); if (q >= 1 && q <= 3) m[`${n}.${k}`] = q; } const b = +v.t?.[n]; if (b > 20 && b < 3600) t[n] = Math.round(b * 100) / 100; }
  const d = { m, t, n: clamp(Math.floor(v.n) || 0, 0, 99999), w: clamp(Math.floor(v.w) || 0, 0, 99999) }, c = Math.floor(v.c) || 0; if (c > 0 && clothOpen(d, c)) d.c = c; return d.n || Object.keys(m).length ? d : undefined;
}
const cents = v => Math.round(v * 100) / 100;
export class Derby {
  constructor(w) { const d = w.zone.def; this.w = w; this.n = d.derby; this.tier = d.tier; this.track = trackOf(this.n); this.phase = 'line'; this.race = 0; this.t = 3; this.clock = 0; this.ids = []; this.ai = []; this.slicks = []; this.gone = {}; this.me = racer({ id: w.id }); this.place = 0; this.out = true; this.kick = 0; this.line(0); w.me.ride = true; w.minions = []; w.seen.fill(1); }
  others() { return this.w.inZone().filter(p => p.fresh); }
  line(i) { const g = grid(this.n, i), m = this.w.me; Object.assign(m, { x: g.x, y: g.y, mx: 0, my: 0, act: null, dash: null, face: Math.atan2(g.ty, g.tx) }); this.me = racer({ id: this.w.id, i: this.spot(m.x, m.y), face: m.face }); }
  spot(x, y) { let b = 0, d = 1e9; this.track.P.forEach((p, i) => { const q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < d) { d = q; b = i; } }); return b; }
  // ---------- when things happen ----------
  get state() { return [this.phase, this.race, Math.round(this.t * 100) / 100, this.ids, this.ai.flatMap(a => [RIVALS.findIndex(r => r.id === a.id), ...[a.x, a.y, a.vx, a.vy, a.prog, a.done].map(v => Math.round(v * 1000) / 1000), (a.spin > 0 ? 1 : 0) | (a.boost > 0 ? 2 : 0) | (a.bubble > 0 ? 4 : 0)]), Math.round(this.clock * 100) / 100]; }
  follow(s) {
    if (!Array.isArray(s) || !['line', 'count', 'race', 'end'].includes(s[0]) || !Array.isArray(s[3]) || !Array.isArray(s[4]) || !s[4].every(Number.isFinite)) return; const list = []; for (let i = 0; i + 7 < s[4].length && list.length < FIELD; i += 8) if (RIVALS[s[4][i]]) list.push(s[4].slice(i, i + 8));
    this.go(s[0], +s[1] || 0, clamp(+s[2] || 0, 0, 99), s[3].slice(0, 8).map(String)); if (Math.abs(this.clock - s[5]) > .35 && Number.isFinite(+s[5])) this.clock = +s[5];
    for (const q of list) { const R = RIVALS[q[0]]; let a = this.ai.find(a => a.id === R.id); if (!a) this.ai.push(a = racer({ ...R, x: q[1], y: q[2] })); a.sx = q[1]; a.sy = q[2]; a.lap = Math.floor(q[5]); a.i = Math.floor((q[5] - a.lap) * this.track.N) % this.track.N; a.vx = q[3]; a.vy = q[4]; a.prog = q[5]; a.done = q[6]; a.spin = q[7] & 1 ? .3 : 0; a.boost = q[7] & 2 ? .3 : 0; a.bubble = q[7] & 4 ? .3 : 0; } this.ai = this.ai.filter(a => list.some(q => RIVALS[q[0]].id === a.id));
  }
  go(phase, race, t, ids = this.ids) {
    const fresh = phase !== this.phase || race !== this.race; this.t = t; this.ids = ids; if (!fresh) return; const w = this.w; this.phase = phase;
    if (race !== this.race) { this.race = race; this.clock = 0; this.slicks = []; this.gone = {}; this.kick = 0; this.place = 0; this.ai = []; const i = ids.indexOf(w.id); this.out = i < 0; if (i >= 0) this.line(i); }
    if (phase === 'count') w.fx.push({ t: 'sfx', k: 'toll1' }); if (phase === 'race') { w.fx.push({ t: 'sfx', k: 'peal' }); if (this.kick === 1) this.push(1.1); else if (this.kick === 2) { this.me.spin = .6; w.say('Too soon. He has gone sideways', 'bad'); } } if (phase === 'end') w.fx.push({ t: 'sfx', k: this.place === 1 ? 'unique' : 'quest' });
  }
  start() { const w = this.w; if (!w.owner || this.phase !== 'line' && this.phase !== 'end') return; const men = [w.id, ...this.others().map(p => p.id)].sort().slice(0, FIELD), n = FIELD - men.length, bots = RIVALS.slice().sort(() => Math.random() - .5).slice(0, n); const ids = [...bots.map(b => b.id), ...men]; // whoever is human starts at the back
    this.go('count', this.race + 1, 3.6, ids); this.ai = bots.map((b, i) => { const g = grid(this.n, i); return racer({ ...b, x: g.x, y: g.y, face: Math.atan2(g.ty, g.tx), i: this.spot(g.x, g.y), lane: Math.random() * 2 - 1, wait: Math.random() * .35 }); }); }
  // ---------- everybody, as one list ----------
  field() { const list = this.ai.slice(); if (!this.out) list.push(this.me); for (const p of this.others()) if (p.dr?.[0] === this.race && this.ids.includes(p.id)) list.push({ id: p.id, name: p.name, x: p.x, y: p.y, prog: p.dr[1], done: p.dr[2], bubble: p.dr[3], man: p }); return list; }
  order() { return this.field().sort((a, b) => (a.done || 1e9) - (b.done || 1e9) || (a.done ? a.id < b.id ? -1 : 1 : b.prog - a.prog)); }
  where(r) { return r === this.me ? this.w.me : r; }
  name(r) { return r === this.me ? this.w.ch.name : r.name; }
  push(t, r = this.me) { r.boost = Math.max(r.boost, t); if (r === this.me) this.w.fx.push({ t: 'sfx', k: 'dash' }); }
  hurt(r, by) { if (r.done || r.spin > 0) return false; if (r.bubble > 0) { r.bubble = 0; if (r === this.me) this.w.fx.push({ t: 'sfx', k: 'crack' }); return false; } r.spin = 1.1; r.boost = 0; if (r === this.me) { this.w.fx.push({ t: 'sfx', k: 'hurt' }); if (by) this.w.say(by, 'bad'); } return true; }
  // ---------- tricks ----------
  tap() { const T = this.w.time, held = T - (this.tapped ?? -9) < .15; this.tapped = T; return held ? false : this.act(); } // skills are held down, this is not
  act() { // your one button
    const w = this.w; if (this.phase === 'line' || this.phase === 'end') { if (this.phase === 'end' && this.t > 0 && this.place) return false; this.start(); return true; } if (this.phase === 'count') { if (!this.kick) this.kick = this.t < .5 ? 1 : 2; return true; } const r = this.me; if (this.out || !r.item || r.done || r.spin > 0) return false; this.use(r); w.fx.push({ t: 'sfx', k: 'pick' }); (w.ch.tally ||= {}).trick = (w.ch.tally.trick || 0) + 1; return true;
  }
  use(r) {
    const w = this.w, k = r.item, at = this.where(r); r.item = null; if (k === 'salt') this.push(1.5, r); else if (k === 'pearl') r.bubble = 8;
    else if (k === 'ink') { const p = this.track.P[r.i], q = { x: at.x - p.tx * 1.5, y: at.y - p.ty * 1.5, by: r.id }; this.slick(q); w.send(['ds', this.race, Math.round(q.x * 100) / 100, Math.round(q.y * 100) / 100, r.id]); }
    else if (k === 'gull') { const o = this.order(), t = o[o.indexOf(r) - 1]; if (!t || t.done) { this.push(.7, r); return; } w.fx.push({ t: 'sfx', k: 'whirl' }); this.peck(t.id, r.id); w.send(['dg', this.race, t.id, r.id]); }
    if (r.say && Math.random() < .5) this.shout(r, r.say[Math.random() * r.say.length | 0]);
  }
  slick(q) { this.slicks.push({ ...q, t: 0 }); if (this.slicks.length > 14) this.slicks.shift(); }
  who(id) { return id === this.w.id ? this.w.ch.name : this.ai.find(a => a.id === id)?.name || this.w.peers.get(id)?.name || 'Somebody'; }
  peck(id, by) { const r = id === this.w.id ? this.me : this.ai.find(a => a.id === id), at = r ? this.where(r) : this.w.peers.get(id); if (at) (this.birds ||= []).push({ t: 0, id }); if (!r || r !== this.me && !this.w.owner) return; this.w.after(.55, () => { if (this.w.derby === this) this.hurt(r, `${this.who(by)} sent a gull after you`); }); }
  heard(m) { if (m[1] !== this.race) return; if (m[0] === 'ds' && Number.isFinite(m[2]) && Number.isFinite(m[3])) this.slick({ x: m[2], y: m[3], by: String(m[4]) }); else if (m[0] === 'dg') this.peck(String(m[2]), String(m[3])); }
  shout(r, text) { r.said = text; r.saidT = this.w.time; }
  // ---------- how a crab goes ----------
  ride(r, ix, iy, dt, pace = 1) {
    const at = this.where(r), z = this.w.zone, T = this.track; for (const k of ['boost', 'spin', 'bubble', 'brine']) r[k] = Math.max(0, r[k] - dt); const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
    for (const p of T.pads) if (dist(p.x, p.y, at.x, at.y) < 1 && r.boost < .5) this.push(1, r); for (const p of T.brine) if (dist(p.x, p.y, at.x, at.y) < p.r) r.brine = .25;
    for (const s of this.slicks) if (!s.gone && s.t > (s.by === r.id ? 1.4 : .15) && dist(s.x, s.y, at.x, at.y) < .85) { s.gone = true; this.hurt(r, s.by === r.id ? 'That was your own ink' : `${this.who(s.by)} left that there`); }
    const top = TOP * pace * (r.boost > 0 ? 1.42 : 1) * (r.brine > 0 && r.boost <= 0 ? .55 : 1), free = r.spin <= 0, k = 1 - Math.exp(-dt * (free ? r.boost > 0 ? 3.8 : 2.6 : 1.6)); r.vx += ((free ? ix * top : 0) - r.vx) * k; r.vy += ((free ? iy * top : 0) - r.vy) * k;
    const x = at.x, y = at.y; z.move(at, r.vx * dt, r.vy * dt, .36); const ux = (at.x - x) / dt, uy = (at.y - y) / dt, v = Math.hypot(ux, uy); r.vx += (ux - r.vx) * .5; r.vy += (uy - r.vy) * .5; r.walk += v * dt; r.moving = v > .5; if (free && v > .8) r.face = Math.atan2(r.vy, r.vx); else if (!free) r.face += dt * 13;
    const N = T.N; let b = r.i, bd = 1e9; for (let j = -8; j <= 14; j++) { const i = (r.i + j + N) % N, p = T.P[i], d = (p.x - at.x) ** 2 + (p.y - at.y) ** 2; if (d < bd) { bd = d; b = i; } } if (r.i - b > N / 2) r.lap++; else if (b - r.i > N / 2) r.lap--; r.i = b; r.prog = r.lap + b / N;
  }
  // The slack water behind another crab carries you: sit there a second and it throws you past.
  drafting(r, field, dt) { const at = this.where(r), v = Math.hypot(r.vx, r.vy); let on = false; if (v > 4) for (const o of field) if (o !== r) { const q = this.where(o), dx = q.x - at.x, dy = q.y - at.y, d = Math.hypot(dx, dy); if (d > .9 && d < 4 && (dx * r.vx + dy * r.vy) / d / v > .93) on = true; } r.draft = on ? r.draft + dt : Math.max(0, r.draft - dt * 2); if (r.draft > 1.1) { r.draft = 0; this.push(.8, r); } }
  shove(r, field) { const at = this.where(r); for (const o of field) if (o !== r) { const q = this.where(o), dx = at.x - q.x, dy = at.y - q.y, d = Math.hypot(dx, dy) || .01; if (d < 1.05) { const f = (1.05 - d) * (o.boost > 0 && !(r.boost > 0) ? 1 : .5); this.w.zone.move(at, dx / d * f, dy / d * f, .36); r.vx += dx / d * f * 3; r.vy += dy / d * f * 3; } } }
  pick(r, place, of) { const at = this.where(r); if (r.item) return; this.track.floats.forEach((q, i) => { const key = r === this.me ? i : `${r.id}:${i}`; if (!r.item && !(this.gone[key] > this.clock) && dist(q.x, q.y, at.x, at.y) < 1) { this.gone[key] = this.clock + 5; r.item = deal(place, of); r.hold = .6 + Math.random() * 2.5 * (r.quick || 1); if (r === this.me) this.w.fx.push({ t: 'sfx', k: 'chest' }); } }); }
  // Where a rival wants to go: a little way ahead down the course, off to its own side, and round anything nasty.
  mind(a, field, dt) {
    const T = this.track, z = this.w.zone, to = (look, lane) => { const p = T.P[(a.i + look) % T.N]; return [p.x - p.ty * lane - a.x, p.y + p.tx * lane - a.y]; }, look = 7 + Math.round(Math.hypot(a.vx, a.vy) * .7), p = T.P[(a.i + look) % T.N]; if ((a.think = (a.think || 0) - dt) < 0) { a.think = .5 + Math.random() * 1.3; a.lane += (Math.random() - .5) * 2.4 * (1.2 - a.neat); a.lane = clamp(a.lane, -1.8, 1.8); const want = !a.item && T.floats.find(q => { const d = dist(q.x, q.y, a.x, a.y); return d < 9 && d > 2 && (q.x - a.x) * p.tx + (q.y - a.y) * p.ty > 0; }); if (want && Math.random() < .7) a.lane = clamp((want.x - p.x) * -p.ty + (want.y - p.y) * p.tx, -1.8, 1.8); }
    for (const s of [...this.slicks, ...T.brine]) if (!s.gone && dist(s.x, s.y, a.x, a.y) < 5 && Math.random() < a.neat * dt * 8) { const off = (s.x - p.x) * -p.ty + (s.y - p.y) * p.tx; if (Math.abs(off - a.lane) < 1.2) a.lane = clamp(off + (off > 0 ? -1.9 : 1.9), -2, 2); }
    if (a.item && !a.done && (a.hold -= dt) < 0) { const back = field.some(o => o !== a && o.prog < a.prog && a.prog - o.prog < 8 / T.N * 2); if (a.item !== 'ink' || back || a.hold < -6) this.use(a); } for (let k = look, lane = a.lane; k > 2; k -= 3, lane *= .6) { const [x, y] = to(k, lane); if ([.2, .45, .7, 1].every(q => z.free(a.x + x * q, a.y + y * q))) return [x, y]; } return to(3, 0); // no cutting across the water
  }
  // ---------- each step ----------
  step(dt) {
    const w = this.w, m = w.me, here = this.others(); m.ride = true; m.dash = m.act = null; m.life = w.st.maxLife; this.t = Math.max(0, this.t - dt); for (const s of this.slicks) s.t += dt; this.slicks = this.slicks.filter(s => !s.gone && s.t < 30); if (this.birds) { for (const b of this.birds) b.t += dt; this.birds = this.birds.filter(b => b.t < 1.3); }
    if (w.owner) { if (this.phase === 'line') { if (this.t <= 0) { if (!here.length) this.start(); } } else if (this.phase === 'count') { if (this.t <= 0) this.go('race', this.race, 99); } else if (this.phase === 'race') { const men = this.field().filter(r => r === this.me || r.man), first = Math.min(...men.map(r => r.done || 1e9)); if (men.length && men.every(r => r.done) && !(this.settleT > 0) || this.clock > first + 40 || !men.length && this.clock > 5) this.go('end', this.race, 3); } }
    if (this.phase === 'count' && this.t > 0) { m.moving = false; const c = Math.ceil(this.t); if (c < 4 && c !== this.beep) w.fx.push({ t: 'sfx', k: 'toll2' }); this.beep = c; return; }
    if (this.phase === 'race' || this.phase === 'end') this.clock += dt; const field = this.field(), lead = Math.max(...field.filter(r => r === this.me || r.man).map(r => r.prog), -1), order = this.phase === 'race' ? this.order() : null;
    if (w.owner) for (const a of this.ai) { if ((a.wait = (a.wait || 0) - dt) > 0) continue; const [ix, iy] = this.mind(a, field, dt), l = Math.hypot(ix, iy) || 1, ease = a.done ? .6 : 1, rub = 1 + clamp((lead - a.prog) * .3, -.05, .07); this.ride(a, ix / l * ease, iy / l * ease, dt, PACE[this.tier - 1] * a.fast * rub); this.drafting(a, field, dt); this.shove(a, field); if (order) this.pick(a, order.indexOf(a) + 1, order.length); if (!a.done && a.lap >= LAPS) a.done = cents(this.clock); }
    else for (const a of this.ai) { const k = Math.min(1, dt * 9); a.sx += a.vx * dt; a.sy += a.vy * dt; const ox = a.x, oy = a.y; if (dist(a.x, a.y, a.sx, a.sy) > 5) { a.x = a.sx; a.y = a.sy; } else { a.x += (a.sx - a.x) * k; a.y += (a.sy - a.y) * k; } const v = dist(ox, oy, a.x, a.y); a.walk += v; a.moving = v > dt * .5; if (a.spin > 0) a.face += dt * 13; else if (a.moving) a.face = Math.atan2(a.vy, a.vx); for (const q of ['spin', 'boost', 'bubble']) a[q] = Math.max(0, a[q] - dt); }
    if (this.settleT > 0 && (this.settleT -= dt) <= 0) this.settle();
    const r = this.me, ease = this.phase === 'race' && !this.out && !r.done ? 1 : .7; this.ride(r, m.mx * ease, m.my * ease, dt); m.moving = r.moving; m.walk = r.walk; m.face = r.face; if (this.phase !== 'race' || this.out) return; this.drafting(r, field, dt); this.shove(r, field);
    if (!r.done) { this.pick(r, order.indexOf(r) + 1, order.length); this.back = r.vx * this.track.P[r.i].tx + r.vy * this.track.P[r.i].ty < -2 ? (this.back || 0) + dt : 0; if (r.lap >= LAPS) this.finish(); else if (r.lap > (this.lapSaid ?? 0) && r.lap > 0) { w.say(r.lap === LAPS - 1 ? 'Last lap' : `Lap ${r.lap + 1}`, 'good'); w.fx.push({ t: 'sfx', k: 'shrine' }); } this.lapSaid = r.lap; }
  }
  finish() { this.me.done = cents(this.clock); this.settleT = .7; } // a friend may have been a nose ahead, and word of it takes a moment
  leave() { if (this.settleT > 0) this.settle(); }
  settle() {
    const w = this.w, r = this.me, ch = w.ch; this.settleT = 0; this.place = this.order().indexOf(r) + 1; const medal = Math.max(0, 4 - this.place), d = ch.derby ||= { m: {}, t: {}, n: 0, w: 0 }, key = `${this.n}.${this.tier}`, was = d.m[key] || 0, best = d.t[this.n]; d.n = Math.min(99999, d.n + 1); if (this.place === 1) d.w = Math.min(99999, d.w + 1); if (medal > was) d.m[key] = medal; const t = r.done; this.record = !best || t < best; if (this.record) d.t[this.n] = t;
    const pay = Math.round((ch.lvl * 14 + 60) * [.35, 1, 1.6, 2.6][medal] * (.7 + this.tier * .3)); ch.salt += pay; this.pay = pay; w.say(`${place(this.place)}. ${pay.toLocaleString('en')} salt`, medal ? 'good' : ''); this.won = medal > was ? medal : 0;
    if (medal > was) { const l = rollLoot({ lvl: Math.max(2, ch.lvl), rank: medal === 3 ? 2 : 1, rarity: 60 * this.tier, bonus: 60 }).filter(q => q.k === 'item' || q.k === 'cur').slice(0, medal); for (const g of l) if (!w.pickup(g, true)) w.drop([g], w.me.x, w.me.y); const c = CLOTHS.findIndex(c => c[2] === golds(d) && c[2]); if (medal === 3 && c > 0) w.say(`A cloth for your crab: ${CLOTHS[c][0]}`, 'good'); } w.fx.push({ t: 'save' });
  }
  get mine() { return [this.out ? -1 : this.race, Math.round(this.me.prog * 1000) / 1000, Math.round(this.me.done * 100) / 100, (this.me.bubble > 0 ? 1 : 0) | (this.me.spin > 0 ? 2 : 0) | (this.me.boost > 0 ? 4 : 0)]; }
  near() {
    const n = this.others().length, own = this.w.owner; if (this.phase === 'line') return own ? { k: 'derby', label: n ? 'Start the race' : 'Ready' } : null; if (this.phase === 'end') return this.t > 0 ? null : own ? { k: 'derby', label: 'Race again' } : null; if (this.phase === 'count') return { k: 'derby', label: 'Kick off' }; const i = this.me.item; return i && !this.me.done ? { k: 'derby', label: TRICKS[i][0], item: i } : null;
  }
}
export const place = n => ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'][n] || `${n}th`;
export const heardRace = v => Array.isArray(v) && v.length === 4 && v.every(Number.isFinite) ? [v[0], clamp(v[1], -2, LAPS + 1), clamp(v[2], 0, 3600), v[3] & 7] : null;
export const paint = d => d?.c && clothOpen(d, d.c) ? d.c : 0;
