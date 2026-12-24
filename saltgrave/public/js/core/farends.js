// The fourth lot of loose ends: the Drain, the Tideworks and the Sea Above. Nine more, none of them done like any of the others.
// odds.js passes these on when it is asked for one that is not its own.
import { dist } from './rng.js';
export const FAR = {
  drain: [
    { k: 'paper', name: 'The paper boat', hint: 'A paper boat is going round the plughole. Get on the inside of it and blow. It has to come out over the rim.', done: 'It sails off up the pipe, against the water. You decide not to think about that.' },
    { k: 'bath', name: 'A bath for a diver', hint: 'A diver has waited years for a bath. One tap scalds, one freezes. Full, and just right, and then turn them both off.', done: 'He gets in with his boots on. And the helmet. You leave them to it.' },
    { k: 'under', name: 'Something under the bars', hint: 'Something is going about under the grating, on its own. Stay over it for a while.', done: 'It puts its nose up through the bars. It only wanted to see who it was.' },
  ],
  works: [
    { k: 'train', name: 'Three cogs short', hint: 'Three pegs, four cogs, and a bell at the far end. Each one has to touch the next without squashing it.', done: 'Everything turns. At the far end a very small bell rings, and you did all that for it.' },
    { k: 'steam', name: 'In the green', hint: 'The little boiler wants looking after. Shovel, and wait: she is slow to answer. Keep her in the green.', done: 'She settles down and hums. It is nearly a tune.' },
    { k: 'belt', name: 'Dented tins', hint: 'Tins are still going by. Take off the dented ones, and leave the good ones be. Five will do.', done: 'Five. A bell goes for the end of the shift. The belt has not been told.' },
  ],
  above: [
    { k: 'figure', name: 'The unfinished picture', hint: 'Somebody began to draw between the stars. Walk along every line once, without lifting your feet.', done: 'There. Somebody up there had been meaning to finish that.' },
    { k: 'hat', name: 'A hatful', hint: 'They come down here in ones. Hold out your hat, and stand where the ring is closing. Seven, and mind your fingers.', done: 'Seven. They go out one by one, but the hat stays warm.' },
    { k: 'tardy', name: 'Two seconds late', hint: 'Somebody up here does all you do, two seconds late. Do not meet them. Catch them up from behind.', done: 'You tapped yourself on the shoulder. Two seconds later, somebody did.' },
  ],
};
export const FARWIDE = ['paper', 'bath', 'under', 'train', 'belt', 'figure', 'hat', 'tardy'];
export const RIM = 2.35, BREATH = .8, PUFF = 1.75, OVER = 5, REST = 8, TINS = 5, HATS = 7, LATE = 2, LIMIT = 2.6, BARS = 1.7, HALF = 2.2;
export const SIZE = [.34, .46, .58, .7], ENDCOG = .5, AX = Math.SQRT1_2; // how big the cogs are, and one step sideways on the screen
const from = (m, p) => dist(m.x, m.y, p.x, p.y), say = (w, l, t) => { l.said = t; l.saidT = w.time; };
// Pictures that can be drawn in one go. Two of them can be begun from any star; the others from two only.
export const FIGURES = [
  { p: [[-1.2, 1.3], [1.2, 1.3], [1.2, -.5], [-1.2, -.5], [0, -1.7]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [2, 4], [3, 4]] },
  { p: [[-1.7, 0], [-.3, -1.2], [-.3, 1.2], [.8, 0], [1.7, -1.1], [1.7, 1.1]], e: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 5]] },
  { p: [[-1.7, .3], [1.7, .3], [.9, 1.5], [-.9, 1.5], [0, -1.6]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4]] },
  { p: [[0, -1.7], [1.7, 0], [0, 1.7], [-1.7, 0], [0, 0]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 2]] },
];
// ---------- where they go ----------
export function placeFar(k, { rng, pick, front, ring }) {
  const open = (...r) => { for (const q of r) { const p = pick(o => ring(o, q)); if (p) return p; } return pick(front); };
  if (k === 'paper') { const p = open(2.7, 2.4, 2), a = rng.range(0, 6.28); return p && { ...p, a0: a, ox: Math.cos(a) * 1.4, oy: Math.sin(a) * 1.4, vx: 0, vy: 0, n: 0 }; }
  if (k === 'bath') { const p = open(2.2, 1.9); return p && { ...p, hot: false, cold: false, level: 0, heat: .5, dial: .5, want: rng.range(.36, .64), s: 0 }; }
  if (k === 'under') { const p = open(2.2, 1.9); return p && { ...p, q: [0, 0], g: [1, 1], s: 0 }; }
  if (k === 'train') { const p = open(2.6, 2.2), want = rng.shuffle([0, 1, 2, 3]); let on; do on = rng.shuffle([0, 1, 2, 3]); while (on.slice(0, 3).filter((v, i) => v === want[i]).length > 0); return p && { ...p, want, on, has: -1, from: -1, turn: 0 }; }
  if (k === 'steam') { const p = pick(q => front(q) && ring(q, 1.3)) || pick(front); return p && { ...p, fire: 0, p: 0, s: 0, base: rng.range(.42, .6), step: rng.pick([-.14, .14]) }; }
  if (k === 'belt') { const p = open(2.6, 2.2); return p && { ...p, off: 0, n: 0, tins: [], next: 0 }; }
  if (k === 'figure') { const p = open(2.4, 2), f = rng.int(0, FIGURES.length - 1); return p && { ...p, f, spin: rng.int(0, 3), lit: 0, on: -1 }; }
  if (k === 'hat') { const p = open(2.5, 2.1); return p && { ...p, n: 0, miss: 0, star: null }; }
  if (k === 'tardy') { const p = open(2.7, 2.3, 2); return p && { ...p, past: [] }; }
  return null;
}
// ---------- the bath ----------
export const tapAt = (l, i) => ({ x: l.x + (i ? 1 : -1) * 1.05, y: l.y - (i ? 1 : -1) * 1.05 });
export const okBath = (l, v = l.heat) => Math.abs(v - l.want) < .075;
// ---------- the cogs ---------- pegs stand in a row across the screen; 0 is the one that turns by itself, 4 the bell
export function spots(l) { const r = [ENDCOG, ...l.want.slice(0, 3).map(i => SIZE[i]), ENDCOG], x = [0]; for (let i = 1; i < 5; i++) x.push(x[i - 1] + r[i - 1] + r[i]); return x.map(v => v - x[4] / 2); }
export const pegAt = (l, i) => { if (i > 2) return { x: l.x + 1.15, y: l.y + 1.15 }; const v = spots(l)[i + 1] * AX; return { x: l.x + v + .3, y: l.y - v + .3 }; };
export const sizeOn = (l, i) => i === 0 || i === 4 ? ENDCOG : l.on[i - 1] < 0 ? 0 : SIZE[l.on[i - 1]];
export function turning(l) { const x = spots(l); let n = 1; for (let i = 1; i < 5; i++) { const a = sizeOn(l, i - 1), b = sizeOn(l, i); if (!b) break; const gap = x[i] - x[i - 1] - a - b; if (gap > .02) break; if (gap < -.02) return { n, jam: true }; n++; } return { n, jam: false }; }
// ---------- the boiler ----------
export const greenOf = l => { const c = l.base + (l.s > REST / 2 ? l.step : 0); return [c - .11, c + .11]; };
// ---------- the belt ----------
export const tinAt = (l, v) => ({ x: l.x + v * AX, y: l.y - v * AX });
export const paceOf = l => 1 + l.n * .16;
export function reachTin(w, l) { let b = null, r = .95; for (const t of l.tins) { if (t.off) continue; const p = tinAt(l, t.v), q = dist(p.x + .45, p.y + .45, w.me.x, w.me.y); if (q < r) { b = t; r = q; } } return b; }
// ---------- the picture ----------
export const starsOf = l => FIGURES[l.f].p.map(([x, y]) => { for (let i = 0; i < l.spin; i++) [x, y] = [-y, x]; return [x, y]; });
export const linesOf = l => FIGURES[l.f].e;
const edge = (l, a, b) => linesOf(l).findIndex(([p, q]) => p === a && q === b || p === b && q === a);
export const stuck = l => l.on >= 0 && !linesOf(l).some(([a, b], i) => (a === l.on || b === l.on) && !(l.lit >> i & 1));
// ---------- two seconds late ----------
export const ghostOf = (l, t) => { let g = null; for (const q of l.past) { if (q.t > t - LATE) break; g = q; } return g && g.t > t - LATE - .3 ? g : null; };
export const lapOf = w => Math.max(1, Math.min(2, w.st.moveT * LATE / 6.283)); // walk round a ring this big and you are right behind yourself
// ---------- what the button does ----------
export function farNear(w, l) {
  const m = w.me, d = from(m, l), best = (n, at, r, ok) => { let b = -1; for (let i = 0; i < n; i++) { const q = from(m, at(i)); if (q < r && (!ok || ok(i))) { b = i; r = q; } } return b; };
  if (l.k === 'paper') return !l.sunk && dist(m.x, m.y, l.x + l.ox, l.y + l.oy) < 2.4 ? { label: 'Blow' } : null;
  if (l.k === 'bath') { const j = best(2, i => tapAt(l, i), 1.2); return j < 0 ? null : { label: `${(j ? l.cold : l.hot) ? 'Turn off' : 'Turn on'} the ${j ? 'cold' : 'hot'}`, j }; }
  if (l.k === 'train') { const j = best(4, i => pegAt(l, i), .95, i => l.has >= 0 || l.on[i] >= 0); return j < 0 ? null : { label: l.has < 0 ? 'Take this cog' : j > 2 ? 'Put it down' : l.on[j] < 0 ? 'Put it on this peg' : 'Swap it for this one', j }; }
  if (l.k === 'steam') return d < 1.8 ? { label: 'Shovel' } : null;
  if (l.k === 'belt') return reachTin(w, l) ? { label: 'Take it off' } : null;
  if (l.k === 'hat') return !l.on && d < 1.6 ? { label: 'Hold out your hat' } : null;
  return null;
}
export function useFar(w, l, j, finish) {
  const m = w.me, fx = (...a) => w.fx.push(...a);
  if (l.k === 'paper') { if (l.wait > w.time) return; const dx = l.x + l.ox - m.x, dy = l.y + l.oy - m.y, d = Math.hypot(dx, dy) || 1; l.wait = w.time + BREATH; l.blew = { t: w.time, x: m.x, y: m.y }; l.vx += dx / d * PUFF; l.vy += dy / d * PUFF; return fx({ t: 'sfx', k: 'leap' }); }
  if (l.k === 'bath') { const n = j ? 'cold' : 'hot'; l[n] = !l[n]; return fx({ t: 'sfx', k: l[n] ? 'wave' : 'stone0' }); }
  if (l.k === 'train') {
    const c = l.on[j]; if (l.has < 0) { if (c < 0) return; l.has = c; l.on[j] = -1; return fx({ t: 'sfx', k: 'pick' }); } l.on[j] = l.has; l.has = c; const t = turning(l); if (j < 3 && t.jam) { fx({ t: 'sfx', k: 'crack' }); w.say('Too big. It jams'); } else fx({ t: 'sfx', k: 'stone' + (j < 3 ? Math.min(3, t.n - 1) : 0) });
    if (t.n === 5) finish(w, l); return;
  }
  if (l.k === 'steam') { if (l.wait > w.time) return; l.wait = w.time + .28; l.dug = w.time; l.fire++; return fx({ t: 'sfx', k: 'rustle' }); }
  if (l.k === 'belt') { const t = reachTin(w, l); if (!t) return; t.off = w.time; if (t.bad) { l.n++; fx({ t: 'sfx', k: 'stone' + Math.min(3, l.n - 1) }); if (l.n >= TINS) finish(w, l); } else { l.n = Math.max(0, l.n - 1); fx({ t: 'sfx', k: 'crack' }); w.say('There was nothing wrong with that one. Beans'); } return; }
  if (l.k === 'hat') { l.on = true; l.n = l.miss = 0; l.star = null; l.next = .5; fx({ t: 'sfx', k: 'shrine' }); w.say('Here they come', 'good'); }
}
// ---------- a moment at a time ----------
export function stepFar(w, l, dt, finish) {
  const m = w.me, d = from(m, l), fx = (...a) => w.fx.push(...a);
  if (l.k === 'paper') {
    if (l.sunk) { if ((l.sunk -= dt) <= 0) { l.sunk = 0; const a = Math.random() * 6.28; l.ox = Math.cos(a) * 1.4; l.oy = Math.sin(a) * 1.4; l.vx = l.vy = 0; if (d < 12) fx({ t: 'sfx', k: 'splat' }); } return; }
    const r = Math.hypot(l.ox, l.oy) || .01, ux = l.ox / r, uy = l.oy / r, inn = .3 + .69 / Math.max(.5, r), tx = -uy * 1.05 - ux * inn, ty = ux * 1.05 - uy * inn, k = Math.min(1, dt * 1.6); l.vx += (tx - l.vx) * k; l.vy += (ty - l.vy) * k; l.ox += l.vx * dt; l.oy += l.vy * dt; const now = Math.hypot(l.ox, l.oy); if (now > RIM) return finish(w, l);
    if (now < .45) { if (d < 9) { l.sunk = 1.1; l.n++; fx({ t: 'sfx', k: 'splat' }); if (l.n < 4) w.say(['Glug. There is another one', 'Glug. They keep coming', 'Glug. Try from the middle'][l.n - 1]); } else { l.ox = Math.cos(l.a0) * 1.4; l.oy = Math.sin(l.a0) * 1.4; } }
  } else if (l.k === 'bath') {
    if (d > 16) { l.hot = l.cold = false; return; } const h = l.hot ? .12 * dt : 0, c = l.cold ? .085 * dt : 0, was = l.level; if (h + c) { l.heat = (l.heat * l.level + h) / (l.level + h + c); if (was < 1 && was + h + c >= 1) l.over = w.time; l.level = Math.min(1, l.level + h + c); } else l.level = Math.max(0, l.level - dt * .008); l.dial += (l.heat - l.dial) * Math.min(1, dt * 1.3);
    if (l.level > .25 && w.time - (l.saidT ?? -9) > 3.2 && d < 7 && !okBath(l)) say(w, l, l.heat > l.want + .25 ? 'Are you making soup?' : l.heat > l.want ? 'Too hot' : l.heat < l.want - .25 ? 'I have come from the sea. That was warmer' : 'Bit nippy'); const ok = l.level > .9 && okBath(l) && !l.hot && !l.cold; l.s = ok ? l.s + dt : 0; if (l.s > .8) { l.said = null; finish(w, l); }
  } else if (l.k === 'under') {
    const gx = l.g[0] - l.q[0], gy = l.g[1] - l.q[1], g = Math.hypot(gx, gy), v = Math.min(g, dt * (1.15 + l.s * .3)); if (g < .1 || l.turnT < w.time) { l.g = [0, 1].map(() => (Math.random() * 2 - 1) * (BARS - .25)); l.turnT = w.time + .8 + Math.random() * 1.6; } else { l.q[0] += gx / g * v; l.q[1] += gy / g * v; l.face = Math.atan2(gy, gx); }
    const on = dist(m.x, m.y, l.x + l.q[0], l.y + l.q[1]) < .7; if (on && !l.over) fx({ t: 'sfx', k: 'ping' }); l.over = on; l.s = on ? l.s + dt : Math.max(0, l.s - dt * .6); if (l.s >= OVER) finish(w, l);
  } else if (l.k === 'train') { l.turn += dt * 1.4; if (l.has >= 0 && d > 14) { l.on[l.on.indexOf(-1)] = l.has; l.has = -1; } }
  else if (l.k === 'steam') {
    l.fire *= Math.exp(-dt * .5); l.p += (l.fire * .26 - l.p) * Math.min(1, dt * 1.1); if (d > 12) { l.s = 0; return; } if (l.p > 1) { l.p = .25; l.fire = 0; l.s = 0; l.blew = w.time; fx({ t: 'sfx', k: 'boom' }, { t: 'pop', x: l.x, y: l.y, el: 'cold', r: 1.2 }); return w.say('She blows her top. Smaller helpings'); }
    const [a, b] = greenOf(l), half = l.s > REST / 2, ok = l.p > a && l.p < b; l.ok = ok; l.s = ok ? l.s + dt : Math.max(half ? REST / 2 + .01 : 0, l.s - dt * .8); if (!half && l.s > REST / 2) { fx({ t: 'sfx', k: 'ping' }); w.say(l.step > 0 ? 'Good. Now she wants a little more' : 'Good. Now a little less', 'good'); } if (l.s >= REST) finish(w, l);
  } else if (l.k === 'belt') {
    if (d > 8) return; const go = dt * paceOf(l); l.off += go; l.next -= go; for (const t of l.tins) if (!t.off) t.v += go; if (l.next <= 0) { l.next += .95; const bad = l.last ? false : Math.random() < .42 || l.good > 2; l.good = bad ? 0 : (l.good || 0) + 1; l.last = bad; l.tins.push({ v: -HALF, bad, c: Math.random() * 4 | 0 }); }
    for (const t of l.tins) if (!t.off && t.v > HALF) { t.done = true; if (t.bad && d < 4) { if (l.n) { l.n--; fx({ t: 'sfx', k: 'crack' }); w.say('A dented one got past you'); } } } l.tins = l.tins.filter(t => !t.done && !(t.off && w.time - t.off > .6));
  } else if (l.k === 'figure') {
    const x = m.x - l.x, y = m.y - l.y, wipe = t => { if (l.lit && d < 6) { fx({ t: 'sfx', k: 'crack' }); w.say(t); } l.lit = 0; l.on = -1; l.end = 0; }; if (Math.max(Math.abs(x), Math.abs(y)) > 2.6) return wipe('You wandered off the page. It fades');
    if (l.end && (l.end -= dt) <= 0) { wipe('No way on from there. Begin at another star'); l.wait = w.time + .6; } if (l.end || l.wait > w.time) return; const j = starsOf(l).findIndex(([a, b]) => Math.hypot(a - x, b - y) < .42); if (j < 0 || j === l.on) return; if (l.on < 0) { l.on = j; return fx({ t: 'sfx', k: 'ping' }); }
    const e = edge(l, l.on, j); if (e < 0) { wipe('There is no line there'); l.on = j; return; } if (l.lit >> e & 1) { wipe('That one was drawn already. It all fades'); l.on = j; return; } l.lit |= 1 << e; l.on = j; const n = linesOf(l).filter((_, i) => l.lit >> i & 1).length; fx({ t: 'sfx', k: 'stone' + (n - 1) % 4 }); if (n === linesOf(l).length) return finish(w, l); if (stuck(l)) l.end = .9;
  } else if (l.k === 'hat' && l.on) {
    if (d > 7) { l.on = false; l.star = null; return; } const s = l.star; if (!s) { if ((l.next -= dt) <= 0) { const a = Math.random() * 6.28, r = .4 + Math.random() * 1.6, t = 1.35 - l.n * .06; l.star = { x: l.x + Math.cos(a) * r, y: l.y + Math.sin(a) * r, t, of: t }; } return; }
    if ((s.t -= dt) > 0) return; l.star = null; l.next = .3; if (dist(m.x, m.y, s.x, s.y) < .75) { l.n++; l.got = w.time; fx({ t: 'sfx', k: 'stone' + (l.n - 1) % 4 }, { t: 'pop', x: s.x, y: s.y, el: 'heal', r: .4 }); if (l.n >= HATS) finish(w, l); return; }
    fx({ t: 'sfx', k: 'splat' }, { t: 'pop', x: s.x, y: s.y, el: 'cold', r: .5 }); if (++l.miss > 2) { l.on = false; w.say('Three on the floor. Tip the hat out and start again'); }
  } else if (l.k === 'tardy') {
    if (d > LIMIT + 1.2) { l.past = []; l.far = 0; return; } l.past.push({ x: m.x, y: m.y, a: m.face, go: !!m.moving, t: w.time }); while (l.past.length > 2 && l.past[1].t < w.time - LATE - .1) l.past.shift(); const g = ghostOf(l, w.time); if (!g) { l.far = 0; return; }
    const q = dist(g.x, g.y, m.x, m.y); if (q > 1.5) l.far = w.time; const met = q < .6 && g.go && m.moving && w.time - (l.far || -9) < LATE; if (!met) { l.s = 0; return; }
    if (Math.cos(g.a - m.face) > .3) { l.s = (l.s || 0) + dt; if (l.s > .12) finish(w, l); } else if (!(l.told > w.time)) { l.told = w.time + 4; say(w, l, 'After you. No, after you'); }
  }
}
