// Crazy golf on the Promenade: nine silly holes, everybody at once, each with their own ball. No fighting, no gear, no levels.
// Everybody runs their own ball and only says where it is, so nobody waits for anybody.
import { clamp } from './rng.js';
import { rollLoot } from './items.js';
export const CELL = 20, BALL = .17, TOP = 15, MOST = 8, SLIP = 1.05, DRAG = 1.5, DROP = 7.5;
const C = Math.cos, S = Math.sin, TAU = Math.PI * 2, R = v => Math.round(v * 100) / 100;
// How to read a hole: . felt, # a block, ~ water, s sand, ^v<> a slope, T the tee, H the hole, o a door that opens and shuts, w wind, M a mouth,
// K a gun, 1 2 3 pipes, a b c d felt with one corner cut off (top right, bottom right, bottom left, top left). Anything else is the sea, and the rail keeps you out of it.
export const HOLES = [
  { name: 'Round the Bend', par: 2, say: 'Use the corner. It is what corners are for.', map: ['..........a', '.T.........', '...........', '        ...', '        ...', '        ...', '        .H.', '        ...'] },
  { name: 'The Lighthouse', par: 3, say: 'The door opens when the lamp is green.', map: ['.....#.......', '.T...#...#...', '.....o...#.H.', '.....#...#...', '.....#.......'] },
  { name: 'Crossing Crabs', par: 3, say: 'They have right of way. They have told us so.', map: ['..........a', '.T.........', '...........', '        ...', '        ...', 'd..........', '...........', '..........b', '...', '.H.', '...'] },
  { name: 'Over the Bar', par: 3, say: 'Too soft and it comes back. Too hard and it does not.', map: ['.....<<>>....~', '.....<<>>.#..~', '.T...<<>>..H.~', '.....<<>>.#..~', '.....<<>>....~'] },
  { name: 'The Noonday Gun', par: 2, say: 'Roll it in, then press when you like where it is pointing.', map: ['          .....', '          .....', '.....     .....', '.T..K     ..H..', '.....     .....', '          .....', '          .....'] },
  { name: 'Three Pipes', par: 2, say: 'One is good. One is all right. One is rude.', map: ['.....1         ', '......         ', '.T...2   ......', '......   ......', '.....3   ...H..', '         ......', '         ......'] },
  { name: 'The Sleeping Whale', par: 3, say: 'He breathes in. He breathes out. Do not go by while he breathes in.', map: ['.....wMMw.....', '.....wwww.....', '.T...wwww...#.', '.....wwww...H.', '.....wwww...s.'] },
  { name: 'The Roundabout', par: 3, say: 'It only goes one way. So will your ball.', map: ['    d.....a    ', '    .......    ', '    .......    ', '...........    ', '.T.............', '    .........H.', '    ...........', '    .......    ', '    c.....b    '] },
  { name: 'Down the Hatch', par: 3, say: 'Wait for him to open wide.', map: ['........a      ', '.T.......      ', '.........      ', '......s..      ', '     .....     ', '     s....     ', '     .......   ', '     c.......  ', '        ...H.  ', '        .....  '] },
];
export const PAR = HOLES.reduce((n, h) => n + h.par, 0);
const CUT = { a: [0, 0, 1, 1], b: [1, 0, 0, 1], c: [0, 0, 1, 1], d: [1, 0, 0, 1] }, FELT = /[.TH~s^v<>wMoK123abcd]/;
export const cellOf = i => ({ x: 13 + i % 3 * CELL, y: 13 + (i / 3 | 0) * CELL });
// ---------- a hole, made ready ----------
const made = [];
export function hole(i) {
  if (made[i]) return made[i]; const h = HOLES[i], at = (x, y) => h.map[y]?.[x] || ' ', o = cellOf(i), wd = Math.max(...h.map.map(r => r.length)), ht = h.map.length, segs = [], q = { ...h, i, o, w: wd, h: ht, at, segs, posts: [], doors: [], pipes: {}, big: i === 8 ? .5 : .36 }, solid = c => c === '#', line = (x1, y1, x2, y2, k) => segs.push([x1, y1, x2, y2, k]);
  for (let y = 0; y < ht; y++) for (let x = 0; x < wd; x++) {
    const c = at(x, y); if (!FELT.test(c)) continue; if (c === 'T') q.tee = { x: x + .5, y: y + .5 }; if (c === 'H') q.cup = { x: x + .5, y: y + .5 }; if (c === 'K') q.gun = { x: x + .5, y: y + .5 }; if (c === 'M') (q.mouth ||= []).push({ x: x + .5, y: y + .5 }); if (c === 'o') { q.doors.push({ x: x + .5, y: y + .5 }); line(x + .5, y, x + .5, y + 1, 'door'); } if (c > '0' && c < '4') q.pipes[c] = { x: x + .5, y: y + .5 };
    if (CUT[c]) { const [a, b, d, e] = CUT[c]; line(x + a, y + b, x + d, y + e, 'rail'); }
    for (const [dx, dy, x1, y1, x2, y2, skip] of [[-1, 0, 0, 0, 0, 1, 'cd'], [1, 0, 1, 0, 1, 1, 'ab'], [0, -1, 0, 0, 1, 0, 'ad'], [0, 1, 0, 1, 1, 1, 'bc']]) { const n = at(x + dx, y + dy); if (!FELT.test(n) && !skip.includes(c)) line(x + x1, y + y1, x + x2, y + y2, solid(n) ? 'block' : 'rail'); }
  }
  if (i === 7) { q.disc = { x: 7.5, y: 4.5, r: 2.9 }; } return made[i] = q;
}
// ---------- what moves ----------
export const doorOpen = t => (t % 3) < 1.7, breath = t => S(t * TAU / 5), gunAt = t => S(t * 1.5) * .52, wide = t => (t % 4.4) < 2.9, SPIN = .95;
// Things to bump into, as circles. push: how hard they shove. p: how far through what they are doing, for the picture
export function posts(i, t) {
  if (i === 2) return [0, 1].map(k => { const s = S(t * (k ? 1.25 : 1.05) + k * 2); return { k: 'crab', x: 5.4 + k * 1.2, y: (k ? 6.5 : 1.5) + s * 1.05, r: .46, push: 2.2, face: C(t * (k ? 1.25 : 1.05) + k * 2) > 0 ? 1 : -1 }; });
  if (i === 7) return [{ k: 'hub', x: 7.5, y: 4.5, r: .62 }, ...[0, 1, 2].map(k => { const a = t * SPIN + k * TAU / 3; return { k: 'horse', x: 7.5 + C(a) * 2.05, y: 4.5 + S(a) * 2.05, r: .3, a }; })];
  if (i === 8) return [[7.2, 2.2, 0], [7.4, 5.4, 1.5], [9.6, 7.4, 2.9]].map(([x, y, off]) => { const p = (t + off) % 4.2, up = p < 2.5, p2 = up ? 0 : Math.min(1, (p - 2.5) / .35) * Math.min(1, (4.2 - p) / .35); return { k: 'arm', x, y, r: up ? 0 : .62, push: 4, p: p2, warn: up && p > 1.8 }; });
  return [];
}
// ---------- the ball. b: x, y, vx, vy, z, vz and what it is up to. Says what happened, if anything did. ----------
export const rolling = b => Math.hypot(b.vx, b.vy) > .16 || b.z > 0 || b.in !== undefined;
export function stepBall(q, b, t, dt, on = {}) {
  let said = null; const n = Math.max(1, Math.ceil(dt / .004)), d = dt / n, tell = k => { if (k !== 'wall' || !said) said = k; };
  for (let s = 0; s < n; s++) {
    const now = t + s * d; if (b.in !== undefined) return said; // sitting in the gun
    b.x += b.vx * d; b.y += b.vy * d;
    if (b.z > 0 || b.vz > 0) { b.vz -= 14 * d; b.z += b.vz * d; if (b.z > 0) continue; b.z = 0; if (b.vz < -3.2) { b.vz *= -.36; b.z = .01; } else b.vz = 0; b.vx *= .72; b.vy *= .72; tell('bounce'); if (!FELT.test(q.at(Math.floor(b.x), Math.floor(b.y)))) { if (q.at(Math.floor(b.x), Math.floor(b.y)) === '#') { b.vz = 3; b.z = .01; continue; } return 'water'; } }
    const c = q.at(Math.floor(b.x), Math.floor(b.y)), v = Math.hypot(b.vx, b.vy); if (c === '~') return 'water'; if (c === 'M' && breath(now) > -.2) return 'eaten';
    if (c === 'K' && b.shot !== 1 && Math.hypot(b.x - q.gun.x, b.y - q.gun.y) < .55) { b.in = 0; b.x = q.gun.x; b.y = q.gun.y; b.vx = b.vy = 0; return 'loaded'; }
    if (q.pipes[c] && b.x - Math.floor(b.x) > .35) { const go = { 1: [9.4, 4.5, 1, 0], 2: [9.4, 2.5, 1, 0], 3: [.5, 1.5, 1, 0] }[PIPE[c]], u = clamp(v * .8, 3, 6.5); b.x = go[0]; b.y = go[1]; b.vx = u * go[2]; b.vy = u * go[3]; return 'pipe'; }
    let ax = 0, ay = 0; if (c === '<') ax = -DROP; else if (c === '>') ax = DROP; else if (c === '^') ay = -DROP; else if (c === 'v') ay = DROP; else if (c === 'w' || c === 'M') ay = -breath(now) * 7;
    const D = q.disc; if (D && Math.hypot(b.x - D.x, b.y - D.y) < D.r) { const ux = -(b.y - D.y) * SPIN, uy = (b.x - D.x) * SPIN; b.vx += (ux - b.vx) * 1.5 * d; b.vy += (uy - b.vy) * 1.5 * d; } else if (v > 0) { const f = Math.min(v, (DRAG + v * SLIP * .62) * (c === 's' ? 5 : 1) * d); b.vx -= b.vx / v * f; b.vy -= b.vy / v * f; }
    if (ax || ay) { b.vx += ax * d; b.vy += ay * d; }
    if (q.cup) { const hx = q.cup.x - b.x, hy = q.cup.y - b.y, h = Math.hypot(hx, hy), open = q.i !== 8 || wide(now); if (open && h < q.big * (on.magnet ? 1.6 : 1) && v < (on.magnet ? 13 : 8.2)) return 'cup'; if (open && on.magnet && h < 2.4) { b.vx += hx / h * 16 * d; b.vy += hy / h * 16 * d; } }
    if (!on.ghost) {
      for (const [x1, y1, x2, y2, k] of q.segs) { if (k === 'door' && doorOpen(now)) continue; const ex = x2 - x1, ey = y2 - y1, u = clamp(((b.x - x1) * ex + (b.y - y1) * ey) / (ex * ex + ey * ey), 0, 1), px = b.x - x1 - ex * u, py = b.y - y1 - ey * u, L = Math.hypot(px, py); if (L < BALL && L > 1e-6) { const nx = px / L, ny = py / L, vn = b.vx * nx + b.vy * ny; b.x += nx * (BALL - L); b.y += ny * (BALL - L); if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; if (vn < -.7) tell('wall'); } } }
      for (const p of posts(q.i, now)) { if (!p.r) continue; const px = b.x - p.x, py = b.y - p.y, L = Math.hypot(px, py) || 1e-6; if (L < BALL + p.r) { const nx = px / L, ny = py / L, vn = b.vx * nx + b.vy * ny, push = p.push || 0; b.x += nx * (BALL + p.r - L); b.y += ny * (BALL + p.r - L); if (vn < push) { b.vx += (push - (vn < 0 ? 1.8 : 1) * vn) * nx; b.vy += (push - (vn < 0 ? 1.8 : 1) * vn) * ny; if (vn < -.4 || push) tell(p.k); } } }
    } else if (!FELT.test(c) && c !== '#') { return 'water'; }
  }
  return said;
}
export const PIPE = { 1: 1, 2: 3, 3: 2 }; // which mouth comes out where: 1 in line with the hole, 2 off to one side, 3 behind you
export const fire = (b, t) => { const a = gunAt(t), v = 8.6; delete b.in; Object.assign(b, { vx: C(a) * v, vy: S(a) * v, z: .5, vz: 5.9, shot: 1 }); return a; };
export const struck = (q, x, y, a, k) => ({ x, y, z: 0, vz: 0, vx: C(a) * TOP * k, vy: S(a) * TOP * k });
// ---------- one trick a hole, and which depends on who you are ----------
export const TRICKS = {
  hop: ['Up and over', 'Press while it rolls and the ball jumps: over blocks, crabs and most opinions.'], stop: ['Dead stop', 'Press while it rolls and it stops where it is.'], shove: ['Second wind', 'Press while it rolls and it goes again, the way it was going.'],
  ghost: ['Not there', 'Press while it rolls and it goes through everything for a second. Blocks, doors, crabs.'], magnet: ['Such luck', 'Press while it rolls and the hole reaches out for it.'], bend: ['The tide turns', 'Press while it rolls and it turns for the hole.'],
};
export const TRICK = { breaker: 'shove', harpooner: 'stop', tidecaller: 'bend', lamplighter: 'ghost', bellringer: 'ghost', longliner: 'stop', dredger: 'magnet', selkie: 'bend', sharp: 'magnet', fitter: 'shove', rigger: 'hop', kiter: 'hop' };
export function trick(k, q, b, on) {
  const v = Math.hypot(b.vx, b.vy) || 1; if (k === 'hop') { b.vz = 5; b.z = Math.max(b.z, .02); } else if (k === 'stop') { b.vx = b.vy = 0; b.z = b.vz = 0; } else if (k === 'shove') { b.vx += b.vx / v * 6.5; b.vy += b.vy / v * 6.5; } else if (k === 'ghost') on.ghost = 1; else if (k === 'magnet') on.magnet = 9;
  else { const hx = q.cup.x - b.x, hy = q.cup.y - b.y, h = Math.hypot(hx, hy) || 1, u = Math.max(v, 4); b.vx = hx / h * u; b.vy = hy / h * u; }
}
// ---------- the card ----------
export const called = (n, par) => n === 1 ? 'Hole in one!' : n >= MOST ? 'Picked up' : ['Albatross', 'Eagle!', 'Birdie!', 'Par', 'Bogey', 'Double bogey'][n - par + 3] || `${n - par} over`;
export const medalOf = total => total <= PAR - 5 ? 3 : total <= PAR ? 2 : 1, MEDALS = ['', 'Bronze', 'Silver', 'Gold'], under = n => n === 0 ? 'level' : n < 0 ? `${-n} under` : `${n} over`;
export function safeGolf(v) { if (!v || typeof v !== 'object') return undefined; const int = (q, hi) => clamp(Math.floor(+q) || 0, 0, hi), o = { n: int(v.n, 99999), best: int(v.best, 72), aces: int(v.aces, 99999) }; if (Array.isArray(v.h)) o.h = HOLES.map((_, i) => int(v.h[i], MOST)); return o.n || o.aces ? o : undefined; }
export const HUT = { k: 'golf', name: 'Crazy golf', label: 'Nine holes', x: 23.6, y: 35.6 };
export function golfDef(id) { return id === 'golf' ? { name: 'The Promenade Nine', ring: true, golf: true, seed: 1, lvl: 1, top: 1, set: 'felt', gen: 'arena', size: CELL * 3 + 18, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'Crazy golf, nine holes', eff: null } : null; }
export function makeGolf(z, def, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed: 1, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) z.set(x, y, POOL); let area = 0;
  for (let i = 0; i < 9; i++) { const q = hole(i); for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const c = q.at(x, y); if (FELT.test(c) && c !== '~') { z.set(q.o.x + x, q.o.y + y, FLOOR); area++; } else if (c === '#') z.set(q.o.x + x, q.o.y + y, WALL); } z.lights.push({ x: q.o.x + q.cup.x, y: q.o.y + q.cup.y, r: 5, k: 'candles' }, { x: q.o.x + q.tee.x, y: q.o.y + q.tee.y, r: 5, k: 'candles' }); }
  for (let i = 0; i < 9; i++) { const q = hole(i), k = i % 3; for (const [x, y] of [[-2.5, q.h + 1.5], [q.w / 2 + 1, -3.5], [q.w - 2.5, q.h + 3.5]]) { const n = (i * 3 + Math.round(x + y * 5)) % 5; if (n < 0 || n > 2 && k) continue; z.props.push({ k: n === 1 ? 'mast' : 'boat', x: Math.floor(q.o.x + x) + .5, y: Math.floor(q.o.y + y) + .5, v: (i + n) % 2 }); } }
  const t = hole(0); z.spawn = { x: t.o.x + t.tee.x, y: t.o.y + t.tee.y + .6 }; z.bossAt = { ...z.spawn }; z.area = area; return z;
}
// what somebody else says about their ball: hole, strokes, x, y, z, holes played, total, and whether it is out of the way
export const heardGolf = v => Array.isArray(v) && v.length === 8 && v.every(n => Number.isFinite(n)) ? v.map((n, k) => clamp(n, k > 1 && k < 5 ? -20 : 0, [8, 9, 30, 30, 9, 9, 72, 1][k])).map((n, k) => k > 1 && k < 5 ? n : Math.floor(n)) : null;
export class Golf {
  constructor(w) { this.w = w; this.card = []; this.trail = []; this.best = null; this.pull = null; this.done = false; this.over = 0; w.minions = []; w.me.ride = false; w.seen.fill(1); this.tee(0); }
  get q() { return hole(this.i); }
  get total() { return this.card.reduce((a, b) => a + b, 0); }
  get now() { return this.w.time; }
  others() { return this.w.inZone().filter(p => p.fresh && Array.isArray(p.gf)); }
  get trickKind() { return TRICK[this.w.ch.cls] || 'hop'; }
  tee(i) { this.i = i; const q = this.q; this.n = 0; this.b = { ...q.tee, vx: 0, vy: 0, z: 0, vz: 0 }; this.last = { ...q.tee }; this.phase = 'look'; this.t = 2.6; this.used = false; this.on = {}; this.trail = []; this.pull = null; this.aim = Math.atan2(q.cup.y - q.tee.y, q.cup.x - q.tee.x); this.stand(true); }
  world(x, y) { const o = this.q.o; return { x: o.x + x, y: o.y + y }; }
  stand(now) { const p = this.world(this.b.x - C(this.aim) * .62, this.b.y - S(this.aim) * .62); this.to = p; if (now) Object.assign(this.w.me, p, { face: this.aim }); }
  // a: which way, k: how hard, 0 to 1
  hit(a, k) {
    if (this.phase !== 'aim' || k < .04) return false; this.aim = a; this.stand(true); this.last = { x: this.b.x, y: this.b.y }; Object.assign(this.b, struck(this.q, this.b.x, this.b.y, a, clamp(k, 0, 1))); delete this.b.shot; this.on = {}; this.n++; this.phase = 'roll'; this.t = 0; this.pull = null; this.trail = []; const m = this.w.me; m.face = a; m.act = { sid: 'putt', t: .34, dur: .34, free: true, done: true }; this.sfx('putt'); return true;
  }
  sfx = k => { this.w.fx.push({ t: 'sfx', k }); };
  get canTrick() { return this.phase === 'roll' && !this.used && this.b.in === undefined && this.b.z <= 0; }
  // The one button: fires the gun, plays the trick, moves on.
  press() {
    if (this.phase === 'look') { this.t = Math.min(this.t, .01); return true; } if (this.b.in !== undefined) { fire(this.b, this.now); this.sfx('boom'); this.boom = this.now; return true; }
    if (this.canTrick) { this.used = true; trick(this.trickKind, this.q, this.b, this.on); this.sfx('swing'); this.puff = this.now; return true; } if (this.phase === 'in' && this.t < 1.6) { this.t = 0; return true; } return false;
  }
  // Attack held down: the strength goes up and down until it is let go. The stick points.
  tap() { if (this.phase !== 'aim') { if (this.now - (this.pressed ?? -9) > .15) this.press(); this.pressed = this.now; return true; } if (this.now - (this.pressed ?? -9) < .15 && !this.wind) { this.pressed = this.now; return true; } if (!this.wind) this.wind = .001; this.pressed = this.now; return true; }
  get power() { const p = (this.wind || 0) / 1.1 % 2; return p > 1 ? 2 - p : p; }
  near() { return this.done && this.phase === 'done' ? { k: 'golf', label: 'Another round' } : null; }
  act() { if (this.phase === 'done') { this.card = []; this.done = false; this.over = 0; this.tee(0); } }
  leave() { const m = this.w.me; m.act = null; this.w.focus = null; }
  // Where to look: at the hole first, then at the ball with as much of the way ahead as will fit.
  frame() { const q = this.q, b = this.phase === 'splash' ? this.lostAt : this.b, dx = q.cup.x - b.x, dy = q.cup.y - b.y, far = Math.hypot(dx, dy) || 1, k = this.phase === 'look' && this.t > 1.4 ? far : Math.min(far * .46, this.phase === 'roll' ? 2.4 : 3.6); this.w.focus = { ...this.world(b.x + dx / far * k, b.y + dy / far * k), z: .9 }; }
  get mine() { return [this.i, this.n, R(this.b.x), R(this.b.y), R(this.b.z), this.card.length, this.total, this.phase === 'in' || this.phase === 'done' ? 1 : 0]; }
  step(dt) {
    const w = this.w, m = w.me, q = this.q; m.moving = false; this.t -= dt; const dx = this.to.x - m.x, dy = this.to.y - m.y, far = Math.hypot(dx, dy); if (this.phase === 'aim' && far > .04) { const s = Math.min(far, Math.max(5, far * 5) * dt); m.x += dx / far * s; m.y += dy / far * s; if (far > .25) { m.moving = true; m.walk = (m.walk || 0) + s * .32; m.face = Math.atan2(dy, dx); } else m.face = this.aim; }
    if (this.phase === 'look') { if (this.t <= 0) { this.phase = 'aim'; this.stand(true); } }
    else if (this.phase === 'aim') { const l = Math.hypot(m.mx, m.my); if (l > .25) { const a = Math.atan2(m.my, m.mx); let d = Math.atan2(S(a - this.aim), C(a - this.aim)); this.aim += clamp(d, -dt * 3.2, dt * 3.2); this.stand(); this.keys = true; } if (this.wind) { this.wind += dt; if (this.now - this.pressed > .12) { const k = this.power; this.wind = 0; this.hit(this.aim, k); } } }
    else if (this.phase === 'roll') this.roll(q, dt); else if (this.phase === 'in' && this.t <= 0) { if (this.i < 8) this.tee(this.i + 1); else this.finish(); }
    else if (this.phase === 'splash' && this.t <= 0) { Object.assign(this.b, this.last, { vx: 0, vy: 0, z: 0, vz: 0 }); delete this.b.in; this.settle(); }
    this.frame(); for (const p of this.others()) { const s = p.gb ||= { x: 0, y: 0, z: 0 }, [i, , x, y, z] = p.gf; if (s.i !== i || Math.hypot(x - s.x, y - s.y) > 4) Object.assign(s, { i, x, y, z }); const k = Math.min(1, dt * 12); s.x += (x - s.x) * k; s.y += (y - s.y) * k; s.z += (z - s.z) * k; }
  }
  roll(q, dt) {
    const b = this.b, v0 = Math.hypot(b.vx, b.vy), what = stepBall(q, b, this.now, dt, this.on); if (this.on.ghost && (this.on.ghost -= dt) <= 0) { this.on.ghost = 0; if (q.at(Math.floor(b.x), Math.floor(b.y)) === '#') this.pushOut(q); } if (this.t < -14 && b.in === undefined) b.vx = b.vy = 0;
    this.trail.push(b.x, b.y, b.z); if (this.trail.length > 42) this.trail.splice(0, 3); if (what === 'wall' && v0 > 1.4 || what === 'bounce') this.sfx('peg'); else if (what === 'crab' || what === 'horse' || what === 'hub' || what === 'arm') { if (this.now - (this.bumpT ?? -9) > .25) { this.bumpT = this.now; this.sfx('thud'); } }
    else if (what === 'pipe') { this.sfx('whoosh'); this.trail = []; } else if (what === 'loaded') { this.sfx('couple'); this.trail = []; } else if (what === 'cup') return this.sink(); else if (what === 'water' || what === 'eaten') { this.why = what; this.lostAt = { x: b.x, y: b.y }; this.phase = 'splash'; this.t = 1.3; this.sfx(what === 'eaten' ? 'gulp' : 'splat'); this.n++; b.vx = b.vy = 0; return; }
    if (!rolling(b)) this.settle();
  }
  pushOut(q) { let best = null; for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) if (q.at(x, y) === '.') { const d = Math.hypot(x + .5 - this.b.x, y + .5 - this.b.y); if (!best || d < best.d) best = { d, x: x + .5, y: y + .5 }; } this.b.x = best.x; this.b.y = best.y; }
  settle() { this.b.vx = this.b.vy = 0; this.on = {}; if (this.n >= MOST - 1) { this.n = MOST; return this.sink(true); } this.phase = 'aim'; this.wind = 0; const q = this.q; this.aim = Math.atan2(q.cup.y - this.b.y, q.cup.x - this.b.x); this.stand(); }
  sink(gave) {
    const w = this.w, n = Math.min(MOST, this.n); this.n = n; this.card.push(n); this.phase = 'in'; this.t = 2.6; this.b.vx = this.b.vy = 0; if (!gave) { this.b.x = this.q.cup.x; this.b.y = this.q.cup.y; } this.gave = !!gave; const g = w.ch.golf ||= { n: 0, best: 0, aces: 0 }; g.h ||= HOLES.map(() => 0); if (!gave && (!g.h[this.i] || n < g.h[this.i])) g.h[this.i] = n; if (n === 1) { g.aces++; const z = this.world(this.b.x, this.b.y); w.fx.push({ t: 'ring', x: z.x, y: z.y, r: 2.4, el: 'fire', heavy: true }); w.ch.salt += 40; this.sfx('level'); } else this.sfx(gave ? 'dead' : 'plunk'); w.fx.push({ t: 'save' });
  }
  finish() {
    const w = this.w, ch = w.ch, g = ch.golf, tot = this.total, md = medalOf(tot), was = g.best ? medalOf(g.best) : 0; g.n++; this.done = true; this.phase = 'done'; this.t = 0; this.record = !g.best || tot < g.best; if (this.record) g.best = tot; this.medal = md; this.firstMedal = md > was; const lvl = Math.max(1, ch.lvl);
    this.pay = 40 + md * 40 + lvl * (2 + md * 2); ch.salt += this.pay; const out = []; for (let i = 0; i < md; i++) out.push(...rollLoot({ lvl, rank: i ? 1 : 2, rarity: w.st.rarity + md * 12, bonus: 20 + md * 12 })); this.won = []; for (const g of out) if (w.pickup(g, true)) this.won.push(g); else { ch.salt += 25; this.pay += 25; } w.fx.push({ t: 'golfwon' }, { t: 'save' }); this.sfx('unique');
  }
}
