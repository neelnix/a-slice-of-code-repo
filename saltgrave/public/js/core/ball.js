// Buoyball: three a side on the sand, first to five. No fighting, no gear, no levels. A buoy, two nets, and a crab in each.
// Everybody runs their own two legs. Whoever owns the place runs the ball, the crabs, and anybody who is not a person.
import { clamp, dist } from './rng.js';
import { rollLoot } from './items.js';
export const BALL_AFTER = 3, SIDE = 3, GOALS = 5, LONG = 150, X0 = 6, X1 = 34, Y0 = 6, Y1 = 22, MID = { x: 20, y: 14 }, MOUTH = 3, DEEP = 1.7, RUN = 5.1, REACH = .8, CHARGE = .75, SLIDE = .42, WAVE = 26, GULLS = [38, 84, 124];
const C = Math.cos, S = Math.sin, R = v => Math.round(v * 100) / 100, PH = ['wait', 'count', 'play', 'goal', 'end'], pick = l => l[Math.random() * l.length | 0], away = (a, b) => Math.abs(Math.atan2(S(a - b), C(a - b)));
const lad = (name, coat, trim, skin, say, f) => ({ name, say, look: { coat, trim, skin, f } });
export const COLOURS = ['#ffd65a', '#ff6a55'];
export const LADS = {
  joss: lad('Joss Limpet', '#d9a83a', '#26323a', '#c98e66', ['Mine!', 'Here! HERE!'], 'joss'), wyn: lad('Wyn Under', '#d9a83a', '#f3ead2', '#7a4b33', ['Good ball.', 'Man on!'], 'wyn'), tib: lad('Old Tib', '#d9a83a', '#8a3f3a', '#e2b696', ['My knees.', 'I am open. I am always open.'], 'tib'),
  pell: lad('Pell', '#6f8f5a', '#f3ead2', '#d8a27c', ['Is this the ball?', 'Sorry!'], 'Pell'), dot: lad('Dot Marrable', '#6f8f5a', '#e2c48a', '#8a5a3c', ['I brought oranges.', 'Oh, well done you.'], 'Dot'), gus: lad('Gus the Post', '#6f8f5a', '#40565f', '#a96f4b', ['I have hands. Can I use my hands?', 'Oof.'], 'gus'),
  nettie: lad('Nettie Grapnel', '#3f6a8a', '#f0d9a6', '#8a5a3c', ['Item one: score.', 'Tick.'], 'nettie'), hob: lad('Hob Dunnage', '#3f6a8a', '#e2c48a', '#d8a27c', ['Sorry! Coming through! Sorry!', 'Was that your leg?'], 'hob'), isla: lad('Isla Farrow', '#3f6a8a', '#e8dcc4', '#e2b696', ['I do not miss.', 'Wind.'], 'isla'),
  punch: lad('Mr. Tenter', '#8a2c4a', '#ffd65a', '#d8a27c', ['Roll up!', 'Everyone a loser!'], 'tenter'), candy: lad('Floss', '#8a2c4a', '#ffb8c8', '#7a4b33', ['Too slow, sweetie.', 'Sticky feet!'], 'floss'), wheel: lad('Big Annet', '#8a2c4a', '#f3ead2', '#a86f4c', ['Down you go.', 'BOTH feet!'], 'annet'),
};
const HOME = ['joss', 'wyn', 'tib'];
export const FIXTURES = [
  { name: 'The Harbour Reserves', set: 'sands', who: ['pell', 'dot', 'gus'], fast: .91, sharp: .5, crab: 2.1, text: 'They have a flag, a song and one pair of boots.' },
  { name: 'The Second Chance', set: 'flats', who: ['nettie', 'hob', 'isla'], fast: .95, sharp: .64, crab: 2.5, wave: true, text: 'They practise. The tide comes across the pitch now and then and takes everybody with it.' },
  { name: 'The Fairground Eleven', set: 'pier', who: ['punch', 'candy', 'wheel'], fast: .98, sharp: .76, crab: 2.9, wave: true, gull: true, text: 'There are three of them. A tide, and a gull who thinks the ball is hers.' },
];
export const BALLS = [['Buoy', 0], ['Melon', 1], ['Pufferfish', 4], ['Moon', 10], ['Somebody\'s head', 20]];
export const ballOpen = (d, i) => !!BALLS[i] && (d?.w || 0) >= BALLS[i][1], fixtureOpen = (d, n) => n === 1 || (d?.m?.[n - 1] || 0) > 0;
export function safeBall(v) { if (!v || typeof v !== 'object') return undefined; const int = (q, hi) => clamp(Math.floor(+q) || 0, 0, hi), o = { n: int(v.n, 99999), w: int(v.w, 99999), g: int(v.g, 999999), m: {} }; for (let i = 1; i <= FIXTURES.length; i++) { const k = int(v.m?.[i], 99999); if (k) o.m[i] = k; } o.w = Math.min(o.w, o.n); const c = int(v.c, 99); if (c && ballOpen(o, c)) o.c = c; return o.n ? o : undefined; }
export function ballDef(id) { const m = /^ball\.([1-3])(v?)$/.exec(id); if (!m) return null; const F = FIXTURES[m[1] - 1]; return { name: m[2] ? 'A friendly' : F.name, ring: true, ball: +m[1], versus: !!m[2], seed: 1, lvl: 1, top: 1, set: F.set, gen: 'arena', size: 40, tall: 28, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'Buoyball, first to five', eff: null }; }
export function makePitch(z, def, FLOOR, POOL) {
  Object.assign(z, { def, seed: 1, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) z.set(x, y, x >= X0 && x < X1 && y >= Y0 && y < Y1 ? FLOOR : POOL);
  z.spawn = { x: MID.x - 5, y: MID.y + 5 }; z.bossAt = { ...MID }; for (const [x, y] of [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1], [MID.x, Y0], [MID.x, Y1]]) z.lights.push({ x, y, r: 5, k: 'candles' }); z.area = (X1 - X0) * (Y1 - Y0); return z;
}
const SPOTS = [[.3, .5], [.62, .24], [.62, .76]]; // how far from your own net, how far across
export const spotOf = (side, i) => { const [a, b] = SPOTS[i % 3], k = a * .7; return { x: side ? X1 - (X1 - X0) * k : X0 + (X1 - X0) * k, y: Y0 + (Y1 - Y0) * b }; };
export const goalOf = side => ({ x: side ? X1 : X0, y: MID.y }); // the net a side looks after
const legs = o => ({ x: 0, y: 0, vx: 0, vy: 0, face: 0, walk: 0, moving: false, slide: 0, cd: 0, down: 0, held: 0, calm: 0, ...o });
// The tide on the pitch: how far through a crossing, 0 to 1, or -1 while there is none. Works itself out from the time gone.
export const waveAt = (F, gone) => { if (!F.wave) return null; const k = Math.floor(gone / WAVE), t = gone - k * WAVE - (WAVE - 5); if (t < 0 || k > 5) return null; const way = k % 2 ? -1 : 1, p = t / 3.4; return p > 1 ? null : { way, p, y: way > 0 ? Y0 - 1 + (Y1 - Y0 + 2) * p : Y1 + 1 - (Y1 - Y0 + 2) * p }; };
export class Ball {
  constructor(w) {
    const d = w.zone.def; this.w = w; this.F = FIXTURES[d.ball - 1]; this.n = d.ball; this.phase = 'wait'; this.t = 4; this.left = LONG; this.score = [0, 0]; this.men = [[], []]; this.lads = []; this.b = { x: MID.x, y: MID.y, z: 0, vx: 0, vy: 0, vz: 0, by: null, spin: 0 }; this.lock = {}; this.me = legs({ x: w.me.x, y: w.me.y }); this.last = ''; this.touch = [null, null]; this.done = false; this.mine_ = [0, 0]; this.skin = 0; this.trail = []; w.minions = []; w.me.ride = false; w.seen.fill(1);
  }
  others() { return this.w.inZone().filter(p => p.fresh); }
  get side() { return this.men[0].includes(this.w.id) ? 0 : this.men[1].includes(this.w.id) ? 1 : -1; }
  get gone() { return LONG - this.left + (this.over || 0); }
  // ---------- everybody, as one list ----------
  body(id) { if (id === this.w.id) return { id, side: this.side, x: this.w.me.x, y: this.w.me.y, face: this.w.me.face, me: true, name: this.w.ch.name, slide: this.me.slide, down: this.me.down, vx: this.me.vx, vy: this.me.vy }; const p = this.w.peers.get(id); if (p) return { id, side: this.men[0].includes(id) ? 0 : 1, x: p.x, y: p.y, face: p.face, man: p, name: p.name, slide: p.bf & 1, down: p.bf & 2, vx: p.moving ? C(p.face) * RUN : 0, vy: p.moving ? S(p.face) * RUN : 0 }; return this.lads.find(l => l.id === id) || null; }
  field() { const out = this.lads.filter(l => !l.crab); for (const side of [0, 1]) for (const id of this.men[side]) { const o = id === this.w.id || this.w.peers.get(id)?.zone === this.w.zone.id ? this.body(id) : null; if (o) out.push(o); } return out; }
  name(id) { return id === this.w.id ? this.w.ch.name : this.lads.find(l => l.id === id)?.name || this.w.peers.get(id)?.name || 'Somebody'; }
  squad(side) { return this.w.zone.def.versus ? side ? 'Red' : 'Gold' : side ? this.F.name : 'Lantern Quay'; }
  // ---------- starting ----------
  start() {
    const w = this.w; if (!w.owner || this.phase !== 'wait' && this.phase !== 'end') return; const men = [w.id, ...this.others().map(p => p.id)].sort().slice(0, SIDE * 2), v = w.zone.def.versus, a = [], b = []; men.forEach((id, i) => (v ? i % 2 : i >= SIDE) ? b.push(id) : a.push(id)); this.men = [a, b]; this.lads = []; this.score = [0, 0]; this.left = LONG; this.over = 0; this.last = ''; this.gulls = 0;
    for (const side of [0, 1]) this.lads.push(this.somebody('crab', side, 9)); this.fill(); this.set(3.2);
  }
  // A crab or a harbour person, and how good they are: the same whoever is asking.
  somebody(k, side, i) { const v = this.w.zone.def.versus; return legs(k === 'crab' ? { id: '*crab' + side, k, crab: true, side, i, name: 'the crab', pace: side && !v ? this.F.crab : 2.6 } : { id: '*' + k, k, side, i, name: LADS[k].name, fast: side && !v ? this.F.fast : .96, sharp: side && !v ? this.F.sharp : .68 }); }
  // Three on each side: harbour folk wherever a person is missing.
  fill() {
    for (const side of [0, 1]) { const men = this.men[side].length; this.lads = this.lads.filter(l => l.crab || l.side !== side || l.i >= men); for (let i = men; i < SIDE; i++) if (!this.lads.some(l => !l.crab && l.side === side && l.i === i)) { const k = (side ? this.F.who : HOME).find(k => !this.lads.some(l => l.k === k)); if (k) this.lads.push(Object.assign(this.somebody(k, side, i), spotOf(side, i), { face: side ? Math.PI : 0 })); } }
  }
  // Somebody has gone home in the middle of it, or turned up late.
  gone_() {
    const w = this.w, here = id => id === w.id || w.peers.get(id)?.zone === w.zone.id; for (const side of [0, 1]) { const left = this.men[side].filter(here); if (left.length === this.men[side].length) continue; this.men[side] = left; this.lads.filter(l => !l.crab && l.side === side).sort((a, b) => a.i - b.i).forEach((l, n) => { l.i = left.length + n + (SIDE - left.length - this.lads.filter(q => !q.crab && q.side === side).length); }); this.fill(); }
  }
  late() { const v = this.w.zone.def.versus; for (const id of [this.w.id, ...this.others().map(p => p.id)]) if (!this.men.flat().includes(id)) { const s = v ? this.men[1].length < this.men[0].length ? 1 : 0 : this.men[0].length < SIDE ? 0 : 1; if (this.men[s].length < SIDE) this.men[s].push(id); } this.fill(); }
  set(t) { this.go('count', t); for (const l of this.lads) { const s = l.crab ? { x: l.side ? X1 - .9 : X0 + .9, y: MID.y } : spotOf(l.side, l.i); Object.assign(l, { ...s, vx: 0, vy: 0, face: l.side ? Math.PI : 0, slide: 0, down: 0, cd: 0 }); } Object.assign(this.b, { x: MID.x, y: MID.y, z: 0, vx: 0, vy: 0, vz: 0, by: null }); this.lock = {}; }
  // Something has changed for everybody. Everyone who is told does the same things.
  go(phase, t) {
    const was = this.phase, w = this.w; this.phase = phase; this.t = t; if (was === phase) return; if (phase === 'count') { const s = this.side; this.done = false; if (was !== 'goal' || !this.playedYet) { this.playedYet = true; this.mine_ = [0, 0]; this.pay = 0; } if (s >= 0) { const at = spotOf(s, this.men[s].indexOf(w.id)); Object.assign(w.me, at, { face: s ? Math.PI : 0, dash: null, act: null }); this.me = legs(at); } this.said = 0; }
    if (phase === 'play') w.fx.push({ t: 'sfx', k: 'toll1' }); if (phase === 'goal') { w.fx.push({ t: 'sfx', k: 'peal' }, { t: 'shake', v: .35 }); if (this.last) { const [id, side, own] = this.last.split('|'); w.say(own === '1' ? `${this.name(id)}, into their own net` : `${this.name(id)} scores`, +side === (this.side < 0 ? 0 : this.side) ? 'good' : 'bad'); if (id === w.id && own !== '1') this.mine_[0]++; } } if (phase === 'end') this.settle();
  }
  // ---------- your two buttons ----------
  tap(slot, ax, ay) {
    const m = this.me, w = this.w; if (this.phase === 'wait' || this.phase === 'end') return false; if (this.phase !== 'play' || this.side < 0 || m.down > 0) return false; const a = Math.atan2(ay - w.me.y, ax - w.me.x);
    if (this.b.by === w.id && slot !== 4 && slot !== 5) { if (!(m.held > 0)) m.held = .001; m.pressT = w.time; m.aim = a; return true; }
    if (m.held > 0) return true; const fresh = w.time - (this.pressed ?? -9) > .15; this.pressed = w.time; if (!fresh) return true; if (m.cd > 0 || m.slide > 0) return true; if (this.b.by === w.id) { this.hop(); return true; } this.dive(m, w.me, slot === 4 || slot === 5 ? w.me.mx || w.me.my ? Math.atan2(w.me.my, w.me.mx) : w.me.face : this.toward(a)); w.fx.push({ t: 'sfx', k: 'dash' }); return true;
  }
  // A slide goes for the ball if the ball is more or less where you pointed.
  toward(a) { const b = this.spot(), q = Math.atan2(b.y - this.w.me.y, b.x - this.w.me.x), d = dist(b.x, b.y, this.w.me.x, this.w.me.y); return d < 4 && away(a, q) < 1.2 ? q : a; }
  dive(o, at, a) { o.slide = SLIDE; o.cd = 1.5; o.dir = a; at.face = a; }
  hop() { const m = this.me; if (m.cd > 0) return; m.cd = 1.5; m.slide = .22; m.dir = this.w.me.mx || this.w.me.my ? Math.atan2(this.w.me.my, this.w.me.mx) : this.w.me.face; m.feint = true; this.w.fx.push({ t: 'sfx', k: 'dash' }); }
  // A thumb that flicks across the glass: a shot that way if the ball is at your feet.
  flick(a) { const m = this.me; if (this.phase !== 'play' || this.side < 0 || m.down > 0 || this.b.by !== this.w.id) return false; m.aim = a; m.held = CHARGE * .8; this.loose(); return true; }
  // Let go of the button: a tap finds a friend, a hold is a shot.
  loose() {
    const m = this.me, w = this.w, k = clamp(m.held / CHARGE, 0, 1), s = this.side; m.held = 0; if (this.b.by !== w.id) return; const me = { x: w.me.x, y: w.me.y, side: s, id: w.id }, shot = this.shape(me, m.aim, k); w.me.face = shot.a; this.boot(w.id, shot.vx, shot.vy, shot.vz); if (!w.owner) { this.mineT = w.time; w.send(['bx', R(shot.vx), R(shot.vy), R(shot.vz)]); }
  }
  shape(o, aim, k) {
    const g = goalOf(1 - o.side), dg = dist(o.x, o.y, g.x, g.y), ag = Math.atan2(g.y - o.y, g.x - o.x); let a = aim, v = 9 + k * 9;
    if (away(aim, ag) < .55 && (k > .3 || dg < 8)) { const t = (g.x - o.x) / (C(aim) || .01), y = clamp(o.y + S(aim) * t, MID.y - MOUTH + .5, MID.y + MOUTH - .5); a = Math.atan2(y - o.y, g.x - o.x); v = 11 + k * 7; } else if (k < .45) { let best = null, bd = .75; for (const p of this.field()) if (p.side === o.side && p.id !== o.id) { const d = dist(p.x, p.y, o.x, o.y), t = d / 11, q = Math.atan2(p.y + (p.vy || 0) * t - o.y, p.x + (p.vx || 0) * t - o.x), e = away(aim, q); if (d > 1.5 && e < bd) { bd = e; best = { q, d }; } } if (best) { a = best.q; v = clamp(6.5 + best.d * .62, 8, 14); } }
    return { a, vx: C(a) * v, vy: S(a) * v, vz: k > .55 ? 2 + k * 2.4 : .6 };
  }
  boot(id, vx, vy, vz) { const b = this.b, o = this.body(id); if (o) { b.x = o.x + C(Math.atan2(vy, vx)) * .5; b.y = o.y + S(Math.atan2(vy, vx)) * .5; } Object.assign(b, { by: null, z: .2, vx, vy, vz }); this.lock[id] = .38; this.touched(id); this.w.fx.push({ t: 'sfx', k: Math.hypot(vx, vy) > 13 ? 'boot' : 'tapball', x: b.x, y: b.y }); }
  touched(id) { if (this.touch[0] !== id) this.touch = [id, this.touch[0]]; }
  near() {
    const n = this.others().length, own = this.w.owner; if (this.phase === 'wait') return own ? { k: 'ball', label: n ? 'Kick off' : 'Ready' } : null; if (this.phase === 'end') return this.t > 0 ? null : own ? { k: 'ball', label: 'Play again' } : null; if (this.phase === 'play' && this.side >= 0 && this.b.by !== this.w.id && this.body(this.b.by)?.side === this.side) return { k: 'ball', label: 'Shout for it' }; return null;
  }
  act() { const w = this.w; if (this.phase === 'wait' || this.phase === 'end' && this.t <= 0) return this.start(); if (this.phase !== 'play' || w.time - (this.shoutT ?? -9) < .8) return; this.shoutT = w.time; w.bubble?.(w.id, 'Here!'); w.fx.push({ t: 'sfx', k: 'click' }); if (w.owner) this.call(w.id); else w.send(['bc']); }
  call(id) { this.wants = { id, t: this.w.time }; }
  heard(m, id) {
    if (m[0] === 'bt') { if (m[1] === this.w.id && Number.isFinite(m[2])) this.fall(m[2]); return; } if (!this.w.owner || !this.men.flat().includes(id)) return; if (m[0] === 'bc') return this.call(id);
    if (m[0] === 'bx' && this.b.by === id && this.phase === 'play' && [m[1], m[2], m[3]].every(Number.isFinite)) { const v = Math.hypot(m[1], m[2]) || 1, k = Math.min(1, 18.5 / v); this.boot(id, m[1] * k, m[2] * k, clamp(m[3], 0, 5)); }
  }
  fall(a) { const m = this.me; m.down = .95; m.slide = 0; m.held = 0; m.vx = C(a) * 5; m.vy = S(a) * 5; this.w.fx.push({ t: 'sfx', k: 'hurt' }, { t: 'shake', v: .25 }); }
  // Where the ball looks to be from here.
  spot() { const b = this.b, o = b.by && b.by !== '~' ? this.body(b.by) : null; return o ? { x: o.x + C(o.face) * .55, y: o.y + S(o.face) * .55, z: 0 } : b; }
  // ---------- the message that goes round ----------
  get state() { const b = this.b, P = this.spot(); return [PH.indexOf(this.phase), R(this.t), R(this.left), this.score, [P.x, P.y, b.z, b.vx, b.vy, b.vz].map(R), b.by, this.men, this.lads.map(l => [l.k, l.side, l.i, R(l.x), R(l.y), R(l.face), (l.slide > 0 ? 1 : 0) | (l.down > 0 ? 2 : 0)]), this.last, this.w.ch.ball?.c || 0, R(this.over || 0)]; }
  follow(s) {
    if (!Array.isArray(s) || s.length < 11 || !PH[s[0]] || ![s[1], s[2], s[9], s[10]].every(Number.isFinite) || !Array.isArray(s[3]) || !s[3].every(Number.isInteger) || !Array.isArray(s[4]) || s[4].length !== 6 || !s[4].every(Number.isFinite) || !Array.isArray(s[6]) || s[6].length !== 2 || !s[6].every(l => Array.isArray(l) && l.length <= SIDE) || !Array.isArray(s[7]) || s[7].length > 8) return;
    this.men = s[6].map(l => l.map(String)); this.score = s[3].slice(0, 2); this.last = String(s[8] || '').slice(0, 80); if (Math.abs(this.left - s[2]) > .4) this.left = s[2]; this.over = s[10]; this.skin = BALLS[s[9]] ? s[9] : 0; const keep = [];
    for (const q of s[7]) { if (!Array.isArray(q) || q[0] !== 'crab' && !Object.hasOwn(LADS, q[0]) || !q.slice(1).every(Number.isFinite)) continue; const id = q[0] === 'crab' ? '*crab' + q[1] : '*' + q[0]; let l = this.lads.find(l => l.id === id); if (!l) l = Object.assign(this.somebody(q[0], q[1] ? 1 : 0, q[2]), { x: q[3], y: q[4] }); l.i = q[2]; l.sx = q[3]; l.sy = q[4]; l.face = q[5]; l.slide = q[6] & 1 ? .2 : 0; l.down = q[6] & 2 ? .2 : 0; keep.push(l); } this.lads = keep;
    const [x, y, z, vx, vy, vz] = s[4], b = this.b, by = s[5] === null ? null : String(s[5]); this.go(PH[s[0]], s[1]); if (this.w.time - (this.mineT ?? -9) < .4 && by === this.w.id) return; // I have already kicked it: word has not got there yet
    b.by = by; b.sx = x; b.sy = y; Object.assign(b, { z, vx, vy, vz }); if (dist(b.x, b.y, x, y) > 3) { b.x = x; b.y = y; }
  }
  get mine() { return (this.me.slide > 0 && !this.me.feint ? 1 : 0) | (this.me.down > 0 ? 2 : 0); }
  // ---------- how anybody runs ----------
  run(o, at, ix, iy, dt, top) {
    for (const k of ['slide', 'cd', 'down', 'calm']) o[k] = Math.max(0, o[k] - dt); if (!(o.slide > 0)) o.feint = false; const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } const z = this.w.zone, sl = o.slide > 0, dn = o.down > 0; if (sl) { o.vx = C(o.dir) * 9.4; o.vy = S(o.dir) * 9.4; } else { const k = 1 - Math.exp(-dt * (dn ? 4 : o.cd > 1 ? 5 : 11)); o.vx += ((dn ? 0 : ix * top) - o.vx) * k; o.vy += ((dn ? 0 : iy * top) - o.vy) * k; }
    const x = at.x, y = at.y, wv = waveAt(this.F, this.gone); let px = 0, py = 0; if (wv && this.phase === 'play' && Math.abs(at.y - wv.y) < 1.5) py = wv.way * 3.6; z.move(at, (o.vx + px) * dt, (o.vy + py) * dt, .34); const d = dist(x, y, at.x, at.y); o.moving = !sl && !dn && d > dt * .5; if (o.moving) o.walk += d; if (!sl && !dn && Math.hypot(o.vx, o.vy) > .6) at.face = Math.atan2(o.vy, o.vx);
  }
  // ---------- what somebody without a person in them does ----------
  mind(l, all, dt) {
    const b = this.b, P = this.spot(), g = goalOf(1 - l.side), own = goalOf(l.side), has = b.by === l.id, holder = b.by && b.by !== '~' ? all.find(o => o.id === b.by) : null, dir = l.side ? -1 : 1, q = l.want ||= { x: l.x, y: l.y }; if ((l.think = (l.think ?? Math.random() * .2) - dt) > 0) return q; l.think = .1 + (1 - l.sharp) * .22 * Math.random();
    const foes = all.filter(o => o.side !== l.side && !o.down), mates = all.filter(o => o.side === l.side && o.id !== l.id), press = Math.min(9, ...foes.map(o => dist(o.x, o.y, l.x, l.y)));
    if (has) {
      const dg = dist(l.x, l.y, g.x, g.y), want = this.wants && this.w.time - this.wants.t < 1.2 ? mates.find(o => o.id === this.wants.id) : null, open = o => Math.min(9, ...foes.map(f => { const L = dist(l.x, l.y, o.x, o.y) || 1, t = clamp(((f.x - l.x) * (o.x - l.x) + (f.y - l.y) * (o.y - l.y)) / L / L, 0, 1); return dist(f.x, f.y, l.x + (o.x - l.x) * t, l.y + (o.y - l.y) * t); })), to = o => { const s = this.shape(l, Math.atan2(o.y - l.y, o.x - l.x), 0); this.boot(l.id, s.vx, s.vy, s.vz); this.wants = null; };
      if (l.calm > 0) return q; if (want && open(want) > .7) { to(want); return q; } if (dg < 6 + l.sharp * 3 && Math.random() < .4 + l.sharp * .35) { const miss = (1 - l.sharp) * .22, crab = this.lads.find(c => c.crab && c.side !== l.side), y = MID.y + (crab && crab.y > MID.y ? -1 : 1) * (MOUTH - .7) * (.5 + Math.random() * .5), s = this.shape(l, Math.atan2(y - l.y, g.x - l.x), .55 + Math.random() * .45), e = (Math.random() - .5) * miss * 2, vx = s.vx * C(e) - s.vy * S(e), vy = s.vx * S(e) + s.vy * C(e); this.boot(l.id, vx, vy, s.vz); this.shout(l, .25); return q; }
      if (press < 1.9 || Math.random() < .05) { const best = mates.map(o => [open(o) + (o.x - l.x) * dir * .16 + (o.me || o.man ? .5 : 0) - (dist(o.x, o.y, l.x, l.y) > 13 ? 3 : 0), o]).sort((a, b) => b[0] - a[0])[0]; if (best && best[0] > 1 && Math.random() < .35 + l.sharp * .5) { to(best[1]); return q; } }
      let ang = Math.atan2(g.y - l.y, g.x - l.x), top = -1e9; const a0 = ang; for (const e of [0, -.5, .5, -1, 1, -1.5, 1.5]) { const x = l.x + C(a0 + e) * 2.4, y = l.y + S(a0 + e) * 2.4; if (!this.w.zone.free(clamp(x, X0 + .5, X1 - .5), y, .3)) continue; const v = Math.min(3.5, ...foes.map(f => dist(f.x, f.y, x, y))) * 1.1 - Math.abs(e) * .7; if (v > top) { top = v; ang = a0 + e; } } q.x = l.x + C(ang) * 3; q.y = l.y + S(ang) * 3; return q;
    }
    const chase = [...mates.filter(o => !o.down), l].sort((a, c) => dist(a.x, a.y, P.x, P.y) - dist(c.x, c.y, P.x, P.y)), first = chase[0] === l || (chase[0].me || chase[0].man) && chase[1] === l && !(holder?.side === l.side), ours = holder?.side === l.side; if (b.by === '~') { q.x = l.x; q.y = l.y; return q; }
    if (!ours && first) { const lead = holder ? .25 : .35, v = holder || b; q.x = P.x + (v.vx || 0) * lead * l.sharp; q.y = P.y + (v.vy || 0) * lead * l.sharp; if (holder && holder.id !== '*crab' + holder.side && !(l.cd > 0) && dist(l.x, l.y, P.x, P.y) < 1.9 && Math.random() < .05 + l.sharp * .2) { this.dive(l, l, Math.atan2(P.y - l.y, P.x - l.x)); this.shout(l, .12); } return q; }
    const rank = mates.concat(l).filter(o => o !== chase[0] && o.id !== b.by).sort((a, c) => (a.x - c.x) * dir).indexOf(l); // the one further back stays back
    if (ours) { const wide = l.i % 2 ? -1 : 1, up = rank > 0 || SIDE - this.men[l.side].length < 2; q.x = clamp(P.x + dir * (up ? 6 : 1.5), X0 + 2.5, X1 - 2.5); q.y = clamp(P.y + wide * (up ? 5 : 4) * (P.y + wide * 5 > Y1 - 1 || P.y + wide * 5 < Y0 + 1 ? -1 : 1), Y0 + 1.5, Y1 - 1.5); } else { const k = rank <= 0 ? .55 : .25; q.x = P.x + (own.x - P.x) * k; q.y = P.y + (own.y - P.y) * k + (rank > 0 ? (l.i % 2 ? -3 : 3) : 0); } return q;
  }
  shout(l, p) { if (Math.random() < p && LADS[l.k]) { l.said = pick(LADS[l.k].say); l.saidT = this.w.time; } }
  crab(l, dt) { // sideways along the line, and it does not like being shot at
    const b = this.b, P = this.spot(), line = l.side ? X1 - .9 : X0 + .9, dir = l.side ? -1 : 1; let y = MID.y + clamp((P.y - MID.y) * .45, -1.6, 1.6); const vin = -b.vx * dir; if (!b.by && vin > 2) { const t = (P.x - line) * dir / vin; if (t > 0 && t < 1.6) y = P.y + b.vy * t; } l.lag = (l.lag ?? y) + (clamp(y, MID.y - MOUTH + .2, MID.y + MOUTH - .2) - (l.lag ?? y)) * Math.min(1, dt * 9);
    if (b.by === l.id) { if ((l.calm -= dt) <= 0) { const m = this.field().filter(o => o.side === l.side), free = m.map(o => [Math.min(...this.field().filter(f => f.side !== l.side).map(f => dist(f.x, f.y, o.x, o.y))), o]).sort((a, c) => c[0] - a[0])[0]?.[1] || { x: MID.x, y: MID.y }, a = Math.atan2(free.y - l.y, free.x - l.x), v = clamp(7 + dist(free.x, free.y, l.x, l.y) * .6, 9, 15); this.boot(l.id, C(a) * v, S(a) * v, 2.6); } return; }
    const d = l.lag - l.y, s = Math.min(Math.abs(d), l.pace * dt); l.y += Math.sign(d) * s; l.x = line; l.moving = s > dt * .4; if (l.moving) l.walk += s; l.face = l.side ? Math.PI : 0;
  }
  // ---------- the ball ----------
  roll(dt) {
    const b = this.b, w = this.w, all = this.field(), near = [...all, ...this.lads.filter(l => l.crab)]; for (const k in this.lock) if ((this.lock[k] -= dt) <= 0) delete this.lock[k];
    if (b.by === '~') { b.t = (b.t || 0) + dt; const k = Math.min(1, b.t / 2.6); b.z = S(k * Math.PI) * 4; b.x += (b.gx - b.x) * dt * 1.8; b.y += (b.gy - b.y) * dt * 1.8; if (k >= 1) Object.assign(b, { by: null, z: .4, vx: 0, vy: 0, vz: 0 }); return; }
    if (b.by) { const o = this.body(b.by); if (!o || o.man && o.man.zone !== w.zone.id || o.down) { const P = this.spot(); Object.assign(b, { x: P.x, y: P.y, by: null, vx: 0, vy: 0 }); return; } const P = this.spot(); b.x = P.x; b.y = P.y; b.z = 0; b.vx = b.vy = 0; if (o.crab) return;
      for (const f of all) if (f.side !== o.side && f.slide && !f.down && dist(f.x, f.y, b.x, b.y) < 1.05) { if (o.me && this.me.feint) continue; const a = f.me ? this.me.dir : f.dir ?? f.face; this.lock[o.id] = .9; Object.assign(b, { by: null, vx: C(a) * 6.5 + (Math.random() - .5) * 4, vy: S(a) * 6.5 + (Math.random() - .5) * 4, vz: 1.8 }); this.touched(f.id); w.fx.push({ t: 'sfx', k: 'boot', x: b.x, y: b.y }, { t: 'ring', x: b.x, y: b.y, r: 1.2, el: 'phys' }); if (o.me) this.fall(a); else if (o.man) w.send(['bt', o.id, R(a)]); else { o.down = .95; o.vx = C(a) * 5; o.vy = S(a) * 5; } return; } return; }
    const wv = waveAt(this.F, this.gone); b.z += b.vz * dt; b.vz -= 13 * dt; if (b.z <= 0) { b.z = 0; b.vz = b.vz < -2 ? -b.vz * .5 : 0; } const f = Math.exp(-dt * (b.z > .05 ? .25 : .95)); b.vx *= f; b.vy *= f; b.x += b.vx * dt; b.y += (b.vy + (wv && Math.abs(b.y - wv.y) < 1.6 ? wv.way * 4.4 : 0)) * dt;
    if (b.x < X0 || b.x > X1) { const side = b.x < X0 ? 0 : 1; if (Math.abs(b.y - MID.y) < MOUTH && b.z < 1.7) return this.goal(1 - side); b.x = side ? 2 * X1 - b.x : 2 * X0 - b.x; b.vx *= -.72; w.fx.push({ t: 'sfx', k: 'tapball', x: b.x, y: b.y }); } if (b.y < Y0 || b.y > Y1) { b.y = clamp(b.y < Y0 ? 2 * Y0 - b.y : 2 * Y1 - b.y, Y0, Y1); b.vy *= -.72; }
    const v = Math.hypot(b.vx, b.vy); let best = null, bd = 9; for (const o of near) { if (this.lock[o.id] || o.down) continue; const d = dist(o.x, o.y, b.x, b.y); if (d < (o.crab ? 1.05 : REACH) && b.z < (o.crab ? 1.7 : 1) && d < bd) { bd = d; best = o; } } if (!best) return;
    if (best.crab) { this.lock[best.id] = .5; this.touched(best.id); if (v > 14.5 && Math.random() < .55) { b.vx *= -.45; b.vy = b.vy * .5 + (Math.random() - .5) * 8; b.vz = 2.5; w.fx.push({ t: 'sfx', k: 'boot', x: b.x, y: b.y }); return; } b.by = best.id; best.calm = .8; Object.assign(b, { vx: 0, vy: 0, vz: 0, z: 0 }); w.fx.push({ t: 'sfx', k: 'pick', x: b.x, y: b.y }); return; }
    if (v > 15.5 && best.side !== this.body(this.touch[0])?.side && Math.random() < .5) { this.lock[best.id] = .3; b.vx = b.vx * .3 + (Math.random() - .5) * 6; b.vy = b.vy * .3 + (Math.random() - .5) * 6; b.vz = 2; return; } b.by = best.id; this.touched(best.id); Object.assign(b, { vx: 0, vy: 0, vz: 0, z: 0 }); const l = this.lads.find(l => l.id === best.id); if (l) l.calm = .18 + (1 - l.sharp) * .35;
  }
  goal(side) { let id = this.touch[0], o = id && this.body(id); if (o?.crab && this.touch[1]) { const p = this.body(this.touch[1]); if (p && p.side === side) { id = this.touch[1]; o = p; } } const own = !!o && o.side !== side; this.score[side]++; this.last = `${id || '*'}|${side}|${own ? 1 : 0}|${this.score.join('-')}`; this.b.vx *= .2; this.b.vy *= .2; const l = this.lads.find(l => l.id === id); if (l && !own) this.shout(l, .9); this.go('goal', 2.6); }
  // ---------- each step ----------
  step(dt) {
    const w = this.w, m = w.me, me = this.me; m.dash = m.act = null; m.life = w.st.maxLife; m.dead = false; m.ride = false; this.t = Math.max(0, this.t - dt); const own = w.owner, play = this.phase === 'play', P = this.spot(); this.b.spin += (Math.hypot(this.b.vx, this.b.vy) + (this.b.by && this.b.by !== '~' ? 5 : 0)) * dt; this.trail.push([P.x, P.y, P.z || 0]); if (this.trail.length > 9) this.trail.shift();
    if (own) {
      this.skin = w.ch.ball?.c || 0; if (this.phase === 'wait') { if (this.t <= 0 && !this.others().length) this.start(); } else if (this.phase === 'count') { if (this.t <= 0) this.go('play', 0); } else if (this.phase === 'goal') { this.roam(dt); if (this.t <= 0) { if (Math.max(...this.score) >= GOALS || this.left <= 0 && this.score[0] !== this.score[1]) this.go('end', 2.5); else { this.late(); this.set(1.3); } } }
      if (this.phase !== 'wait' && this.phase !== 'end') this.gone_();
      if (play) { const all = this.field(); for (const l of this.lads) { if (l.crab) { this.crab(l, dt); continue; } const q = this.mind(l, all, dt), dx = q.x - l.x, dy = q.y - l.y, d = Math.hypot(dx, dy); let sx = 0, sy = 0; for (const o of all) if (o.id !== l.id) { const e = dist(o.x, o.y, l.x, l.y); if (e < .8) { sx += (l.x - o.x) / (e || .1) * (.8 - e); sy += (l.y - o.y) / (e || .1) * (.8 - e); } } this.run(l, l, (d > .25 ? dx / d : 0) + sx, (d > .25 ? dy / d : 0) + sy, dt, RUN * l.fast * (this.b.by === l.id ? .88 : 1)); } this.roll(dt); if (this.F.gull && GULLS[this.gulls || 0] < this.gone) { this.gulls = (this.gulls || 0) + 1; const b = this.b; if (b.by !== '~' && !this.body(b.by)?.crab) { Object.assign(b, { x: P.x, y: P.y, by: '~', t: 0, gx: X0 + 5 + Math.random() * (X1 - X0 - 10), gy: Y0 + 3 + Math.random() * (Y1 - Y0 - 6), vx: 0, vy: 0, vz: 0 }); w.fx.push({ t: 'sfx', k: 'whirl' }); w.say('A gull has it'); } }
        if (this.phase === 'play') { if (this.left > 0) { this.left = Math.max(0, this.left - dt); if (!this.left) { if (this.score[0] === this.score[1]) w.say('Level. The next one wins it', 'good'); else this.go('end', 2.5); } } else this.over = (this.over || 0) + dt; } }
    } else {
      for (const l of this.lads) { const k = Math.min(1, dt * 10), ox = l.x, oy = l.y; if (dist(l.x, l.y, l.sx, l.sy) > 4) { l.x = l.sx; l.y = l.sy; } else { l.x += (l.sx - l.x) * k; l.y += (l.sy - l.y) * k; } const v = dist(ox, oy, l.x, l.y); l.moving = v > dt * .5; if (l.moving) l.walk += v; } if (play && this.left > 0) this.left = Math.max(0, this.left - dt); else if (play) this.over = (this.over || 0) + dt;
      const b = this.b; if (b.by && b.by !== '~') { const q = this.spot(); b.x = q.x; b.y = q.y; b.z = 0; } else if (b.sx !== undefined) { const mineK = w.time - (this.mineT ?? -9) < .4; b.x += b.vx * dt; b.y += b.vy * dt; if (b.vx || b.vy) { const f = Math.exp(-dt * .8); b.vx *= f; b.vy *= f; } b.sx += b.vx * dt; b.sy += b.vy * dt; if (!mineK) { const k = Math.min(1, dt * 7); b.x += (b.sx - b.x) * k; b.y += (b.sy - b.y) * k; } b.z = Math.max(0, b.z + b.vz * dt); b.vz -= b.z > 0 ? 13 * dt : 0; b.x = clamp(b.x, X0 - DEEP, X1 + DEEP); }
    }
    if (this.phase === 'count') { m.moving = false; const c = Math.ceil(this.t); if (c < 4 && c !== this.beep) w.fx.push({ t: 'sfx', k: 'toll2' }); this.beep = c; me.vx = me.vy = 0; return; }
    if (me.held > 0) { me.held += dt; if (this.b.by !== w.id && w.time - (me.pressT || 0) > .3) me.held = 0; else if (w.time - me.pressT > .09 || !play) this.loose(); }
    this.run(me, m, m.mx, m.my, dt, RUN * (this.b.by === w.id ? me.held > 0 ? .6 : .9 : 1)); m.moving = me.moving; m.walk = me.walk;
    if (play) for (const o of this.field()) if (!o.me) { const d = dist(o.x, o.y, m.x, m.y); if (d < .6 && d > .01) w.zone.move(m, (m.x - o.x) / d * (.6 - d) * .5, (m.y - o.y) / d * (.6 - d) * .5, .34); }
  }
  roam(dt) { for (const l of this.lads) if (!l.crab) this.run(l, l, 0, 0, dt, RUN); const b = this.b; b.x = clamp(b.x + b.vx * dt, X0 - DEEP + .3, X1 + DEEP - .3); b.y += b.vy * dt; b.z = Math.max(0, b.z + b.vz * dt); b.vz -= 13 * dt; }
  leave() { if (this.phase === 'play' && this.side >= 0) { const d = this.w.ch.ball; if (d) d.n = Math.min(99999, d.n + 1); } }
  settle() {
    const w = this.w, ch = w.ch, s = this.side; if (this.done || s < 0) return; this.done = true; const won = this.score[s] > this.score[1 - s], v = w.zone.def.versus, d = ch.ball ||= { n: 0, w: 0, g: 0, m: {} }; d.n = Math.min(99999, d.n + 1); d.g = Math.min(999999, d.g + this.mine_[0]); this.won = won; let first = false; if (won) { d.w = Math.min(99999, d.w + 1); if (!v && !s) { first = !d.m[this.n]; d.m[this.n] = Math.min(99999, (d.m[this.n] || 0) + 1); } }
    this.pay = Math.round((ch.lvl * 14 + 60) * (won ? 2.2 : .6) * (.6 + this.n * .35)); ch.salt += this.pay; w.say(`${won ? 'Won' : 'Lost'}, ${this.score[s]} to ${this.score[1 - s]}. ${this.pay.toLocaleString('en')} salt`, won ? 'good' : ''); w.fx.push({ t: 'sfx', k: won ? 'unique' : 'quest' }, { t: 'save' });
    if (first) for (const g of rollLoot({ lvl: Math.max(2, ch.lvl), rank: 2, rarity: 60 * this.n, bonus: 80 }).filter(q => q.k === 'item' || q.k === 'cur').slice(0, 3)) if (!w.pickup(g, true)) w.drop([g], w.me.x, w.me.y); const c = BALLS.findIndex(b => b[1] === d.w && b[1]); if (won && c > 0) w.say(`A new ball for you: ${BALLS[c][0]}`, 'good');
  }
}
export const heardLegs = v => Number.isInteger(v) ? v & 3 : 0;
