// Every boss of the story has something of their own, kept for the second half of the fight. At half life a boss says so, looks
// different (render/firsts.js), and opens with it; after that it is one of its moves. Every one can be walked out of (test/firsts.test.mjs).
import { MID_MOVES, TURN_MID } from './middles.js'; import { LAST_MOVES, TURN_LAST } from './lasts.js';
const C = Math.cos, S = Math.sin;
// type: [its move, what it says when its turn comes]
export const TURN = {
  pinch: ['burrow', 'Click. That was my GOOD claw.'], morrow: ['fuse', 'My hat. You will regret the hat.'], bishop: ['candles', 'Let us all stand somewhere dry.'],
  gaoler: ['cells', 'Cells! Everybody in a cell!'], crucible: ['stamp', 'CRACKED. GOOD. HOTTER.'], fathom: ['coil', 'Hush now. Round and round.'],
  anglermother: ['lampsout', 'Out go the lights. One. Two.'], saint: ['refract', 'You broke me. Now there are more.'], returning: ['breakers', 'All that I took, I can throw.'], ...TURN_MID, ...TURN_LAST,
};
// q: { p, ang, mad, rng, z, A circle, B strip, W pull, jump, after }. Each returns how long the boss is busy, and most leave it out of breath: hit it then.
export const FIRST_MOVES = {
  ...MID_MOVES, ...LAST_MOVES, wayout: (m, q) => FIRST_MOVES.candles(m, q),
  // up out of the floor under your feet, three times over, and then a rest
  burrow(m, { p, z, A, jump, after }) { for (let i = 0; i < 3; i++) after(.1 + i * 1.15, () => { const c = z.nearestFree(p.x, p.y, .5); A(c.x, c.y, 1.9 + i * .3, 1000, 1.15 + i * .1); after(.9, () => jump(c)); }); return 5; },
  // two fuses run along the floor to two kegs. One of them is where you are standing
  fuse(m, { p, ang, rng, A }) { const side = rng() < .5 ? -1 : 1; for (const [x, y, late] of [[p.x, p.y, 0], [p.x - S(ang) * side * 4.6, p.y + C(ang) * side * 4.6, 500]]) { const l = Math.hypot(x - m.x, y - m.y) || 1, a = Math.atan2(y - m.y, x - m.x), n = Math.max(2, Math.min(9, Math.round(l / 1.1) - 1)); for (let i = 1; i <= n; i++) { const k = i / (n + 1), o = S(k * 6.283) * .8; A(m.x + C(a) * l * k - S(a) * o, m.y + S(a) * l * k + C(a) * o, .7, 850 + late + i * 90, .7); } A(x, y, 2.6, 1250 + late + n * 90, 1.6); } return 2.8; },
  // the water comes up everywhere but round the candles
  candles(m, { rng, z, w, D }) { const safe = [], all = w.targets(); for (let i = 0; i < 60 && safe.length < 8; i++) { const t = all[i % all.length], a = rng() * 6.283, r = 2 + rng() * 3, x = t.x + C(a) * r, y = t.y + S(a) * r; if (!safe.some((v, j) => j % 2 === 0 && Math.hypot(v - x, safe[j + 1] - y) < 3) && z.free(x, y, .8) && z.clear(t.x, t.y, x, y, .3)) safe.push(Math.round(x * 100) / 100, Math.round(y * 100) / 100); } w.attack(['z', safe, 3000, D(1.9), m.lvl, m.def.el || 'phys']); return 3.6; },
  // nine cells: two stand open, and those are shut last
  cells(m, { p, rng, A }) { const x = p.x, y = p.y, open = [1, 3, 5, 7], a = open.splice(rng() * 4 | 0, 1)[0], b = open[rng() * 3 | 0]; for (let i = 0; i < 9; i++) A(x + (i % 3 - 1) * 3, y + ((i / 3 | 0) - 1) * 3, 1.65, i === a || i === b ? 2750 : 1500, 1.3); return 3.4; },
  // comes across the floor at you with the hammer, a step at a time, and leans on it afterwards
  stamp(m, { p, z, A, jump, after }) { let x = m.x, y = m.y; for (let i = 0; i < 6; i++) after(i * .55, () => { const a = Math.atan2(p.y - y, p.x - x), l = Math.min(2.3, Math.hypot(p.x - x, p.y - y)), c = z.nearestFree(x + C(a) * l, y + S(a) * l, .5); x = c.x; y = c.y; const last = i === 5; A(x, y, last ? 2.9 : 1.7, last ? 1250 : 1050, last ? 1.6 : 1.1); const to = { x, y }; after(last ? 1.1 : .9, () => jump(to)); }); return 5.6; },
  // three arms going round her, from the outside in
  coil(m, { ang, rng, A }) { const dir = rng() < .5 ? 1 : -1, x = m.x, y = m.y; for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const a = ang + 1.05 + j * 2.094 + dir * i * .4, r = 8 - i * .72; A(x + C(a) * r, y + S(a) * r, 1.15, 900 + i * 150, 1.1); } A(x, y, 2.3, 2450, 1.4); return 3; },
  // seven lights round you. They go out one after the other, and what is in the dark bites
  lampsout(m, { p, rng, A }) { const x = p.x, y = p.y, dir = rng() < .5 ? 1 : -1, o = rng() * 6.283; for (let i = 0; i < 7; i++) A(x + C(o + dir * i * .8976) * 4, y + S(o + dir * i * .8976) * 4, 1.9, 1000 + i * 260, 1.2); A(x, y, 2.5, 1350, 1.4); return 3.4; },
  // one line of light, and every way it bounces
  refract(m, { p, ang, rng, B }) { let x = m.x, y = m.y, a = ang; const side = rng() < .5 ? -1 : 1; for (let i = 0; i < 5; i++) { const l = Math.min(12, Math.hypot(p.x - x, p.y - y) + 4.5); B(x, y, a, l, 1.35, 1000 + i * 330, 1.2); x += C(a) * l; y += S(a) * l; a = Math.atan2(p.y - y, p.x - x) + side * (i % 2 ? -.34 : .34); } return 3; },
  // rings of water going outwards, each with a way through it a little further round
  breakers(m, { ang, rng, A }) { const x = m.x, y = m.y, dir = rng() < .5 ? 1 : -1; A(x, y, 1.7, 950, 1.3); [3.1, 5.6, 8.1].forEach((r, k) => { const n = Math.round(r * 6.283 / 2.75), gap = ang + dir * (.95 + k * .5); for (let i = 0; i < n; i++) { const a = gap + (i + .5) / n * 6.283; if (Math.abs(Math.atan2(S(a - gap), C(a - gap))) * r > 2) A(x + C(a) * r, y + S(a) * r, 1.45, 1300 + k * 600, 1.25); } }); return 3.2; },
};
export const FIRST_COOL = 11;
// Everybody sees it for themselves, from how much life it has left: what it says, and what flies off it.
export function turning(w) {
  for (const m of w.mobs.values()) if (TURN[m.type] && m.awake && !m.dead && !m.turned && m.hp <= .5) {
    m.turned = true; if (m.hp < .3) continue; w.fx.push({ t: 'boom', x: m.x, y: m.y, r: 2.4, el: m.def.el || 'phys' }, { t: 'ring', x: m.x, y: m.y, r: 3.4, el: m.def.el || 'phys', heavy: true }, { t: 'shake', v: .7 }, { t: 'sfx', k: 'go-boss' });
    if (m.id === 0 && !m.add && !w.last) { w.bubbles.set('boss', { text: TURN[m.type][1], t: w.time }); w.saidT = w.time; }
  }
}
