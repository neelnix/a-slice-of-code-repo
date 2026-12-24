// The third lot of loose ends: the Weeping Shelf, the Glass Reef and the Brink. Nine more, and again no two done the same way.
// odds.js passes these on when it is asked for one that is not its own.
import { dist } from './rng.js';
import { FARWIDE } from './farends.js';
export const ENDS = {
  shelf: [
    { k: 'hermit', name: 'A crab with nothing on', hint: 'A hermit crab has outgrown its shell and is trying not to be seen. There are four about. One of them will be right.', done: 'It turned round twice in there. Then it went in, and shut the door.' },
    { k: 'leaks', name: 'Five leaks', hint: 'The shelf leaks in five places. A plug holds for about five seconds, so be brisk.', done: 'All five at once. It is very quiet. You had not noticed the noise until now.' },
    { k: 'weeper', name: 'The statue that moves', hint: 'There is a statue off its stand. It only walks when nobody is looking. Lead it home, do not look round, and do not let it catch you.', done: 'It is back where it belongs. You did not see it get up there. Nobody would.' },
  ],
  glass: [
    { k: 'beam', name: 'Three mirrors', hint: 'A lamp, three mirrors and a dark lens. Turn the mirrors until the light gets there.', done: 'The lens takes it, and throws it right across the reef. Something out there throws it back.' },
    { k: 'twin', name: 'Two places at once', hint: 'You have company on the glass, and it goes the other way. Stand on the gold while it stands on the silver.', done: 'You both stood still. It looked pleased. You hope that was your face.' },
    { k: 'panes', name: 'The wrong reflection', hint: 'Four mirrors, and one of them is making it up. Walk about in front of them. Find it three times.', done: 'It took a bow. You had not.' },
  ],
  brink: [
    { k: 'mud', name: 'Something in the mud', hint: 'Something brass is stuck where the water comes and goes. Pull while it is dry. Stand clear when it bubbles.', done: 'It is a trombone. It has a good deal to say, and it is all water.' },
    { k: 'moor', name: 'Cast off', hint: 'There is a boat that has been ready to leave for years. Four ropes, all in a tangle, and three of them hold rocks. Undo the right one, twice.', done: 'She slid off the sand by herself. She did not look back, but she did ring the bell.' },
    { k: 'cairn', name: 'The pile of stones', hint: 'Everybody who got this far put a stone on. The wind has had it down. Build it six high.', done: 'Six. The next one along can put on the seventh.' },
  ],
};
export const WIDE = new Set(['leaks', 'beam', 'twin', 'panes', 'mud', 'moor', 'cairn', ...FARWIDE]); // these want a clear floor
export const PLUG = 5.2, HIGH = 6, PULLS = 10, REACH = .5, SIDE = 1.7, OWN = 1.25, MARK = .42, GRID = 1.7, WET = { dry: 3.4, rise: .5, stay: 1.5, fall: .8 }, CYCLE = WET.dry + WET.rise + WET.stay + WET.fall;
const from = (m, p) => dist(m.x, m.y, p.x, p.y), say = (w, l, t) => { l.said = t; l.saidT = w.time; };
const EIGHT = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
// ---------- where they go ----------
export function placeEnd(k, { z, rng, pick, cells, at, front, ring }) {
  const open = (...r) => { for (const q of r) { const p = pick(o => ring(o, q)); if (p) return p; } return pick(front); };
  if (k === 'hermit') for (let t = 0; t < 40; t++) { const a = pick(front); if (!a) return null; const f = z.flood(a.x, a.y), l = []; for (const c of rng.shuffle(cells.filter(c => f[c] >= 5 && f[c] <= 13 && front(at(c))))) { const p = at(c); if (l.every(o => dist(o.x, o.y, p.x, p.y) > 2.5)) l.push(p); if (l.length === 4) break; } if (l.length === 4) return { ...a, l, size: rng.shuffle([0, 1, 2, 3]), want: rng.int(0, 3), has: -1 }; }
  if (k === 'leaks') { const p = open(2.7, 2.3, 1.9); return p && { ...p, r: ring(p, 2.7) ? 2.5 : 1.9, on: [0, 0, 0, 0, 0], base: rng.range(0, 6.28) }; }
  if (k === 'weeper') { for (let t = 0; t < 40; t++) { const a = pick(front); if (!a) return null; const f = z.flood(a.x, a.y), b = pick(front, cells.filter(c => f[c] >= 12 && f[c] <= 20)); if (b) return { ...a, tx: b.x, ty: b.y, gx: a.x, gy: a.y, walk: 0, steps: [] }; } return null; }
  if (k === 'beam') { const p = open(2.5, 2.1); return p && { ...p, ...layout(rng) }; }
  if (k === 'twin') { const p = open(2.4, 2.1), a = [0, 1].map(() => rng.range(.7, 1.35) * rng.pick([-1, 1])); return p && { ...p, a, b: a.map(v => Math.max(-1.05, Math.min(1.05, -v + rng.range(-.6, .6)))), q: [0, 0], s: 0 }; }
  if (k === 'panes') { const p = open(2.4, 2.1); return p && { ...p, n: 0, wrong: rng.int(0, 3), past: [] }; }
  if (k === 'mud') { const p = open(2.6, 2.1); return p && { ...p, t: rng.range(0, CYCLE), n: 0 }; }
  if (k === 'moor') { const p = open(2.4, 2.1); return p && { ...p, n: 0, ...tangle(o => rng.shuffle(o), (a, b) => rng.range(a, b)) }; }
  if (k === 'cairn') { const p = open(1.4); return p && { ...p, l: null, pile: [] }; }
  return null;
}
const tangle = (mix, r) => ({ to: mix([0, 1, 2, 3]), bend: [0, 1, 2, 3].map(() => r(-1, 1)), over: mix([0, 1, 2, 3]) }); // the boat is on the end numbered 0
export const holeAt = (l, i) => { const a = l.base + i * 1.2566; return { x: l.x + Math.cos(a) * l.r, y: l.y + Math.sin(a) * l.r }; };
export const paneAt = (l, i) => ({ x: l.x - 1.1 + (i - 1.5) * .95, y: l.y - 1.1 - (i - 1.5) * .95 });
export const postAt = (l, i) => ({ x: l.x + 1 + (i - 1.5) * .9, y: l.y + 1 - (i - 1.5) * .9 });
export const endAt = (l, i) => ({ x: l.x - 1.5 + (i - 1.5) * 1.05, y: l.y - 1.5 - (i - 1.5) * 1.05 });
// ---------- the light ----------
// Five points on a three by three floor, each in line with the next: the lamp, three mirrors and the lens. Mirrors turn by an eighth of a half turn.
const dirOf = (a, b) => EIGHT.findIndex(([x, y]) => x === Math.sign(b[0] - a[0]) && y === Math.sign(b[1] - a[1])), lined = (a, b) => { const x = Math.abs(a[0] - b[0]), y = Math.abs(a[1] - b[1]); return x === 0 || y === 0 || x === y; };
function layout(rng) {
  const all = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) all.push([x, y]);
  for (;;) { const p = rng.shuffle(all.slice()).slice(0, 5); let ok = true; for (let i = 0; ok && i < 4; i++) { const [a, b] = [p[i], p[i + 1]], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; ok = lined(a, b) && !p.some(q => q[0] === mid[0] && q[1] === mid[1]) && (!i || (dirOf(p[i - 1], a) + 4) % 8 !== dirOf(a, b) && dirOf(p[i - 1], a) !== dirOf(a, b)); } if (!ok) continue; const l = { p, dir: dirOf(p[0], p[1]), turn: [0, 0, 0] }; do l.turn = l.turn.map(() => rng.int(0, 7)); while (beamOf(l).lit || beamOf(l).pts.length > 3); return l; }
}
export const right = l => [1, 2, 3].map(i => (dirOf(l.p[i - 1], l.p[i]) + dirOf(l.p[i], l.p[i + 1])) % 8); // how each has to stand
// Light comes in at angle a and leaves at 2m - a. In steps of an eighth turn, with m counted in sixteenths, that is m - a.
export function beamOf(l) { let at = l.p[0], d = l.dir; const pts = [at], used = []; for (let n = 0; n < 9; n++) { let hit = -1; for (let s = 1; s < 3 && hit < 0; s++) hit = l.p.findIndex((q, i) => i && q[0] === at[0] + EIGHT[d][0] * s && q[1] === at[1] + EIGHT[d][1] * s); if (hit < 0) { pts.push([at[0] + EIGHT[d][0] * 1.4, at[1] + EIGHT[d][1] * 1.4]); return { pts, lit: false }; } at = l.p[hit]; pts.push(at); if (hit === 4) return { pts, lit: true }; const next = (l.turn[hit - 1] - d + 16) % 8; if ((next + 4) % 8 === d || used.includes(hit * 8 + next)) return { pts, lit: false }; used.push(hit * 8 + next); d = next; } return { pts, lit: false }; }
export const spotAt = (l, i) => ({ x: l.x + l.p[i][0] * GRID, y: l.y + l.p[i][1] * GRID });
// ---------- the water ---------- 0 is dry, 1 is all the way in
export const waterOf = l => { let t = l.t % CYCLE; if (t < WET.dry) return 0; t -= WET.dry; if (t < WET.rise) return t / WET.rise; t -= WET.rise; if (t < WET.stay) return 1; return Math.max(0, 1 - (t - WET.stay) / WET.fall); };
export const bubbling = l => { const t = l.t % CYCLE; return t > WET.dry - .9 && t < WET.dry; };
export const swingOf = (l, t) => Math.sin(t * (1.7 + l.pile.length * .28)) * 1.25;
// ---------- what the button does ----------
export function endNear(w, l) {
  const m = w.me, d = from(m, l), best = (n, at, r, ok) => { let b = -1; for (let i = 0; i < n; i++) { const q = from(m, at(i)); if (q < r && (!ok || ok(i))) { b = i; r = q; } } return b; };
  if (l.k === 'hermit') { if (l.has >= 0) return d < 1.7 ? { label: 'Offer it this one' } : null; const j = best(4, i => l.l[i], 1.4); return j < 0 ? null : { label: 'Pick up the shell', j }; }
  if (l.k === 'leaks') { const j = best(5, i => holeAt(l, i), 1.3, i => !(l.on[i] > 0)); return j < 0 ? null : { label: 'Plug it', j }; }
  if (l.k === 'beam') { const j = best(3, i => spotAt(l, i + 1), 1.25); return j < 0 ? null : { label: 'Turn it', j }; }
  if (l.k === 'panes') { if (l.wait > w.time) return null; const j = best(4, i => paneAt(l, i), 1.15); return j < 0 ? null : { label: 'This one is wrong', j }; }
  if (l.k === 'mud') return d < 1.3 && waterOf(l) < .15 ? { label: 'Pull' } : null;
  if (l.k === 'moor') { if (l.wait > w.time) return null; const j = best(4, i => postAt(l, i), 1.05); return j < 0 ? null : { label: 'Undo this one', j }; }
  if (l.k === 'cairn') return d < 1.8 && !(l.wait > w.time) ? { label: l.on ? 'Let go' : 'Put a stone on' } : null;
  return null;
}
export function useEnd(w, l, j, finish) {
  const fx = (...a) => w.fx.push(...a);
  if (l.k === 'hermit') { if (l.has < 0) { l.has = j; return fx({ t: 'sfx', k: 'pick' }); } const s = l.size[l.has]; if (s === l.want) return finish(w, l); say(w, l, s < l.want ? 'Too tight' : 'I rattle in it'); l.has = -1; return fx({ t: 'sfx', k: 'crack' }); }
  if (l.k === 'leaks') { if (l.on[j] > 0) return; l.on[j] = PLUG; fx({ t: 'sfx', k: 'stone' + Math.min(3, l.on.filter(v => v > 0).length - 1) }); if (l.on.every(v => v > 0)) finish(w, l); return; }
  if (l.k === 'beam') { l.turn[j] = (l.turn[j] + 1) % 8; const b = beamOf(l); fx({ t: 'sfx', k: b.lit ? 'shrine' : 'ping' }); if (b.lit) finish(w, l); return; }
  if (l.k === 'panes') { const ok = j === l.wrong; l.wait = w.time + .9; l.tell = { i: j, ok, t: w.time }; if (ok && ++l.n > 2) return finish(w, l); if (!ok) l.n = 0; l.wrong = (l.wrong + 1 + (Math.random() * 3 | 0)) % 4; fx({ t: 'sfx', k: ok ? 'stone' + l.n : 'crack' }); return w.say(ok ? ['', 'That one. Now they have changed places', 'Once more. It is getting better at it'][l.n] : 'No, that one was you. From the start', ok ? 'good' : undefined); }
  if (l.k === 'mud') { if (l.wait > w.time) return; l.wait = w.time + .22; l.tug = w.time; l.n++; fx({ t: 'sfx', k: 'splat' }); if (l.n >= PULLS) finish(w, l); return; }
  if (l.k === 'moor') { const ok = l.to[j] === 0; l.wait = w.time + 1; l.loose = { i: j, t: w.time, to: l.to[j], bend: l.bend[j] }; if (ok && ++l.n > 1) return finish(w, l); if (!ok) l.n = 0; fx({ t: 'sfx', k: ok ? 'leap' : 'stone0' }); const r = (a, b) => a + Math.random() * (b - a), mix = o => { for (let i = 3; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [o[i], o[k]] = [o[k], o[i]]; } return o; }; Object.assign(l, tangle(mix, r)); return w.say(ok ? 'That is the bow. Now the stern' : 'That one was holding a rock. Tie her up and start again', ok ? 'good' : undefined); }
  if (l.k === 'cairn') {
    if (!l.on) { l.on = true; l.st = w.time; return fx({ t: 'sfx', k: 'pick' }); } const x = swingOf(l, w.time - l.st), top = l.pile.at(-1) ?? 0; l.fell = null;
    if (Math.abs(x - top) > REACH) { l.wait = w.time + .8; l.fell = { x, t: w.time, n: l.pile.length }; l.pile.pop(); fx({ t: 'sfx', k: 'crack' }); return w.say('It slides off, and takes one with it'); } l.pile.push(x); fx({ t: 'sfx', k: 'stone' + Math.min(3, l.pile.length >> 1) }); if (l.pile.length >= HIGH) finish(w, l);
  }
}
// ---------- a moment at a time ----------
export function stepEnd(w, l, dt, finish) {
  const m = w.me, d = from(m, l), z = w.zone, fx = (...a) => w.fx.push(...a);
  if (l.k === 'leaks') { for (let i = 0; i < 5; i++) if (l.on[i] > 0 && (l.on[i] -= dt) <= 0) { l.on[i] = 0; l.pop = w.time; if (d < 12) { const p = holeAt(l, i); fx({ t: 'sfx', k: 'splat' }, { t: 'pop', x: p.x, y: p.y, el: 'cold', r: .5 }); } } }
  else if (l.k === 'hermit') { if (l.has >= 0 && d > 26) l.has = -1; }
  else if (l.k === 'weeper') {
    l.moving = false; const seen = z.sight(l.x, l.y, m.x, m.y), a = Math.cos(Math.atan2(l.y - m.y, l.x - m.x) - m.face); if (seen) { l.gx = m.x; l.gy = m.y; l.steps = []; } else if (l.met && d < 24) { const q = l.steps.at(-1) || { x: l.gx, y: l.gy }; if (dist(q.x, q.y, m.x, m.y) > .7) l.steps.push({ x: m.x, y: m.y }); } if (d > 24) return; const watched = seen && a > .3; l.watched = watched; if (watched || !l.met && d > 6) return;
    if (!l.met) { l.met = true; l.metT = w.time; w.say('Something scraped, behind you', 'good'); } if (dist(l.x, l.y, l.tx, l.ty) < 1.3) return finish(w, l);
    if (d < .75 && w.time - l.metT > 1.5) { l.x = l.gx = l.sx; l.y = l.gy = l.sy; l.met = false; l.steps = []; fx({ t: 'sfx', k: 'crack' }, { t: 'pop', x: m.x, y: m.y, el: 'cold', r: .8 }); return w.say('A cold hand on your shoulder. It is back where it started'); }
    const home = dist(l.x, l.y, l.tx, l.ty) < 3.2 && z.sight(l.x, l.y, l.tx, l.ty), gx = home ? l.tx : l.gx, gy = home ? l.ty : l.gy, g = dist(l.x, l.y, gx, gy); if (g < .15) { const q = l.steps.shift(); if (q) { l.gx = q.x; l.gy = q.y; } return; } const v = Math.min(g, 3.1 * dt), dx = (gx - l.x) / g * v, dy = (gy - l.y) / g * v; l.side = z.slip(l, dx, dy, l.side || 0); l.moving = true; l.walk += v; l.left = dx - dy < 0; if (l.walk % 1.1 < v && d < 9) fx({ t: 'sfx', k: 'rustle' });
  } else if (l.k === 'twin') {
    const x = m.x - l.x, y = m.y - l.y, on = Math.max(Math.abs(x), Math.abs(y)) < SIDE + .5; if (!on || !l.was) { l.was = on ? [x, y] : null; l.s = 0; if (!on) l.q = [0, 0]; return; } const now = [x, y]; for (const i of [0, 1]) l.q[i] = Math.max(-OWN, Math.min(OWN, l.q[i] - (now[i] - l.was[i]))); l.go = Math.hypot(now[0] - l.was[0], now[1] - l.was[1]) > .002; l.was = now;
    const mine = Math.hypot(x - l.a[0], y - l.a[1]) < MARK, its = Math.hypot(l.q[0] - l.b[0], l.q[1] - l.b[1]) < MARK; if (mine && !l.mine || its && !l.its) fx({ t: 'sfx', k: 'ping' }); l.mine = mine; l.its = its; if (mine && its) { l.s += dt; if (l.s > .35) finish(w, l); } else l.s = 0;
  } else if (l.k === 'panes') { if (d < 9) { l.past.push({ left: Math.cos(m.face) - Math.sin(m.face) < 0, go: !!m.moving, t: w.time }); while (l.past.length > 2 && l.past[1].t < w.time - .7) l.past.shift(); } else l.past = []; }
  else if (l.k === 'mud') { const was = waterOf(l); l.t += dt; const now = waterOf(l); if (d > 14) return; if (!was && now) { fx({ t: 'sfx', k: 'wave' }); if (d < 1.6 && l.n > 0) { l.n = Math.max(0, l.n - 3); w.say('It sinks back in. Mind the bubbles'); fx({ t: 'pop', x: m.x, y: m.y, el: 'cold', r: .8 }); } } }
  else if (l.k === 'cairn' && l.on && d > 6) l.on = false;
}
