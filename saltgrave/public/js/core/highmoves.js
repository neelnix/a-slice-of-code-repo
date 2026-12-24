// What the bosses have learned since: one new move each at High Water and in Soundings from tier 10.
// Every one gives fair warning and leaves a way out on foot; test/highmoves.test.mjs walks it.
// q: { p target, ang towards it, mad below half life, A circle, B strip, P shots, after, rng, z }. Returns how long the boss is busy.
const C = Math.cos, S = Math.sin;
export const HIGH_MOVES = {
  // two claws close from the sides; step forward or back
  pinch: { name: 'The Pincer', cd: 11, go(m, q) { const { p, ang, A, mad } = q, x = p.x, y = p.y; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) A(x - S(ang) * s * (5.6 - i * 1.25), y + C(ang) * s * (5.6 - i * 1.25), 1.15, 900 + i * 190, 1.2); if (mad) A(x + C(ang) * 3.4, y + S(ang) * 3.4, 1.3, 2150, 1.1); return 1.7; } },
  // guns down one side: lanes of fire with one left open, then another
  morrow: { name: 'Broadside', cd: 12, go(m, q) { const { p, ang, B, after, rng, mad } = q, x = p.x, y = p.y, row = open => { for (let i = -3; i <= 3; i++) if (i !== open) { const o = i * 2.1; B(x - S(ang) * o - C(ang) * 7, y + C(ang) * o - S(ang) * 7, ang, 14, 1.9, 1250, 1.3); } }, first = rng() < .5 ? -1 : 1; row(first); after(mad ? 1.25 : 1.6, () => row(first > 0 ? 0 : 1)); return 2.3; } },
  // three strokes of a bell, each ring wider; walk in behind it
  bishop: { name: 'The Toll', cd: 12, go(m, q) { const { A, after, mad } = q, x = m.x, y = m.y; A(x, y, 2.5, 1000, 1.4); [[3.7, 9], [6, 15]].forEach(([r, n], k) => after(.7 + k * .75, () => { for (let i = 0; i < n; i++) A(x + C(i / n * 6.283) * r, y + S(i / n * 6.283) * r, 1.32, 1000, 1.2); })); if (mad) after(2.1, () => A(x, y, 2.5, 1000, 1.4)); return 2.5; } },
  // bars all round you with one gap, then the lid
  gaoler: { name: 'The Cage', cd: 12, go(m, q) { const { p, A, rng, mad } = q, n = 9, gap = rng() * n | 0, x = p.x, y = p.y; for (let i = 0; i < n; i++) if (i !== gap && i !== (gap + 1) % n) A(x + C(i / n * 6.283) * 2.9, y + S(i / n * 6.283) * 2.9, 1.05, 1000, 1.1); A(x, y, 2.6, mad ? 1700 : 1950, 1.8); return 1.8; } },
  // molten metal poured where you stand, again and again; keep walking
  crucible: { name: 'The Pour', cd: 11, go(m, q) { const { p, A, after, mad } = q, n = mad ? 10 : 7; for (let i = 0; i < n; i++) after(i * .34, () => A(p.x, p.y, 1.35, 900, 1.15, 'fire')); return n * .34 * .7; } },
  // one long arm after another through where you were
  fathom: { name: 'Long Arms', cd: 11, go(m, q) { const { p, B, after, rng, mad } = q, n = mad ? 7 : 5; let a = rng() * 3.14; for (let i = 0; i < n; i++) after(i * .5, () => { a += 1 + rng() * .5; B(p.x - C(a) * 8, p.y - S(a) * 8, a, 16, 1.7, 1000, 1.3); }); return n * .5 * .7; } },
  // two lights, one on each side, both pulling
  anglermother: { name: 'Two Lures', cd: 14, go(m, q) { const { p, ang, W, mad } = q; for (const s of [-1, 1]) W(p.x - S(ang) * s * 4.4, p.y + C(ang) * s * 4.4, 5.5, mad ? 1900 : 2300, 1.8); return 2; } },
  // she is in the glass on every side of you
  saint: { name: 'Reflections', cd: 11, go(m, q) { const { p, P, A, after, rng, mad } = q, n = mad ? 5 : 4, a0 = rng() * 6.28, x = p.x, y = p.y; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283, X = x + C(a) * 5.4, Y = y + S(a) * 5.4; A(X, Y, .9, 1000 + i * 260, 1); after(1 + i * .26, () => P(X, Y, a + 3.1416, 3, .5, 6, .8)); } return 1.8; } },
  // three waves across the whole floor; each has one low place
  returning: { name: 'Three Waves', cd: 14, go(m, q) { const { p, ang, B, rng, mad } = q, x = p.x, y = p.y; let gap = 0; for (let k = 0; k < (mad ? 4 : 3); k++) { gap = Math.max(-3, Math.min(3, gap + (rng() < .5 ? -2.2 : 2.2))); const at = -1 + k * 2, X = x + C(ang) * at, Y = y + S(ang) * at, side = ang + 1.5708, len = 9; for (const s of [-1, 1]) { const from = gap + s * 1.5; B(X + C(side) * from, Y + S(side) * from, s > 0 ? side : side + 3.1416, len - Math.abs(from) * .4, 2, 1300 + k * 700, 1.35); } } return 2.6; } },
  // the floor splits, wider the further it runs
  halloran: { name: 'The Crack', cd: 10, go(m, q) { const { ang, A, mad } = q; for (const o of mad ? [-1.15, -.4, .4, 1.15] : [-.75, 0, .75]) for (let i = 1; i < 8; i++) A(m.x + C(ang + o) * i * 1.35, m.y + S(ang + o) * i * 1.35, .55 + i * .11, 850 + i * 130, 1.3); return 1.4; } },
  // the odd hours strike, then the even ones
  tidewinder: { name: 'Every Hour', cd: 13, go(m, q) { const { ang, B, after, mad } = q, n = 6, x = m.x, y = m.y; for (let k = 0; k < (mad ? 3 : 2); k++) after(k * 1.1, () => { for (let i = 0; i < n; i++) B(x, y, ang + (i + (k % 2 ? .5 : 0)) / n * 6.283, 11, 1.9, 1200, 1.3); }); return mad ? 3.2 : 2.4; } },
  // full, then new: stand clear, then stand close
  moon: { name: 'Waxing and Waning', cd: 14, go(m, q) { const { A, after, mad } = q, x = m.x, y = m.y; A(x, y, 4.2, 1300, 1.7); after(1.2, () => { for (const [r, n] of [[5.4, 14], [7.8, 19]]) for (let i = 0; i < n; i++) A(x + C(i / n * 6.283) * r, y + S(i / n * 6.283) * r, 1.5, mad ? 1500 : 1900, 1.4); }); return 3; } },
  // crates on a grid, all but one square; the lids go in two lots
  quartermaster: { name: 'Stocktaking', cd: 12, go(m, q) { const { p, ang, A, rng, mad } = q, x = p.x, y = p.y, safe = rng() * 9 | 0; for (let i = 0; i < 9; i++) if (i !== safe) { const u = (i % 3 - 1) * 2.7, v = ((i / 3 | 0) - 1) * 2.7; A(x + C(ang) * u - S(ang) * v, y + S(ang) * u + C(ang) * v, 1.35, (i + safe) % 2 ? 1300 : mad ? 1750 : 2100, 1.25, 'fire'); } return 2; } },
  // stamped, sorted, sent: a cross where you stand, then the corners
  postmistress: { name: 'Return to Sender', cd: 12, go(m, q) { const { p, ang, B, after, mad } = q, stamp = o => { const x = p.x, y = p.y; for (const k of [0, 1.5708]) B(x - C(ang + o + k) * 7, y - S(ang + o + k) * 7, ang + o + k, 14, 1.8, 1150, 1.3); }; stamp(0); after(1.1, () => stamp(.7854)); if (mad) after(2.2, () => stamp(0)); return mad ? 3 : 2.2; } },
  // his beam comes round like a lighthouse; walk ahead of it or let it pass
  farkeeper: { name: 'The Dark Beam', cd: 13, go(m, q) { const { ang, B, rng, mad } = q, dir = rng() < .5 ? -1 : 1, n = mad ? 9 : 7; for (let i = 0; i < n; i++) B(m.x, m.y, ang + dir * (i - 2) * .34, 11, 1.7, 1100 + i * 260, 1.35); return 2.4; } },
  // the note goes outwards, and each ring of it has one gap
  bellow: { name: 'The Low Part', cd: 13, go(m, q) { const { A, rng, mad } = q, door = rng() * 6.28, x = m.x, y = m.y; A(x, y, 2.4, 950, 1.5); [4.2, 7.2].forEach((r, i) => { const n = Math.round(r * 1.9); for (let k = 0; k < n; k++) { const a = door + (k + .5) / n * 6.283; if (Math.abs(Math.atan2(S(a - door - i * .9), C(a - door - i * .9))) * r > 2.3) A(x + C(a) * r, y + S(a) * r, 1.65, 1400 + i * (mad ? 450 : 580), 1.3); } }); return 2.6; } },
  // smoke, one row at a time, from her side of the field to yours
  beekeeper: { name: 'Row by Row', cd: 13, go(m, q) { const { p, ang, B, mad } = q, n = mad ? 9 : 8, x = p.x - C(ang) * 6, y = p.y - S(ang) * 6; for (let i = 0; i < n; i++) B(x + C(ang) * i * 1.9 + S(ang) * 7, y + S(ang) * i * 1.9 - C(ang) * 7, ang + 1.5708, 14, 1.6, 1000 + i * (mad ? 230 : 280), 1.3); return 2.4; } },
  // six arms with branches, then the six between them
  longwinter: { name: 'Snowflake', cd: 13, go(m, q) { const { ang, B, after, mad } = q, x = m.x, y = m.y, a0 = ang; const flake = (o, twigs) => { for (let i = 0; i < 6; i++) { const a = a0 + o + i * 1.0472; B(x, y, a, 10.5, 1.4, 1150, 1.3); if (twigs) for (const s of [-1, 1]) B(x + C(a) * 6, y + S(a) * 6, a + s * .9, 3, 1, 1400, 1.1); } }; flake(0, true); after(1.25, () => flake(.5236, false)); if (mad) after(2.4, () => flake(0, false)); return mad ? 3.2 : 2.3; } },
  // a string of sausages, one after another, right through you and out the other side
  punch: { name: 'Sausages', cd: 11, go(m, q) { const { p, ang, A, after, rng, mad } = q, bend = rng() * 6.28, link = (a, late) => { const x = p.x, y = p.y; for (let i = 0; i < 11; i++) { const t = (i - 4) * 1.55, o = S(bend + i * .75) * 1.5; A(x + C(a) * t - S(a) * o, y + S(a) * t + C(a) * o, 1.2, 950 + late + i * 110, 1.25); } }; link(ang, 0); if (mad) after(1.1, () => link(ang + 1.5708, 0)); return mad ? 2.5 : 1.7; } },
  // the lights go off along the corridor, from the ends to the middle; stand where it is already dark
  nightman: { name: 'Lights Out', cd: 13, go(m, q) { const { p, ang, B, after, mad } = q, dark = a => { const x = p.x, y = p.y; [-2, 2, -1, 1, 0].forEach((k, i) => { const o = k * 2.3; B(x - S(a) * o - C(a) * 8, y + C(a) * o - S(a) * 8, a, 16, 2.1, 1000 + i * 330, 1.35); }); }; dark(ang + 1.5708); if (mad) after(2.7, () => dark(ang)); return mad ? 4 : 2.6; } },
  // beach balls: three of them bounce past, and then somebody throws them back
  august: { name: 'Beach Balls', cd: 12, go(m, q) { const { ang, A, after, mad } = q, x = m.x, y = m.y, throwAll = (o, late) => { for (const k of mad ? [-1, -.33, .33, 1] : [-.6, 0, .6]) for (let i = 1; i < (mad ? 5 : 6); i++) A(x + C(ang + o + k * .85) * i * 2.5, y + S(ang + o + k * .85) * i * 2.5, 1.45, 900 + late + i * 240, 1.25); }; throwAll(0, 0); after(1.9, () => throwAll(mad ? .28 : .26, 0)); return 3; } },
  // four trains on four lines, the near one first, and the next one is always the next one along
  ninefourty: { name: 'All Four Lines', cd: 12, go(m, q) { const { ang, B, after, mad } = q, x = m.x, y = m.y, go = (o, turn) => { for (let i = 0; i < 4; i++) { const k = turn ? 3 - i : i, d = 2.2 + k * 2.5, a = ang + o; B(x + C(a) * d + S(a) * 9, y + S(a) * d - C(a) * 9, a + 1.5708, 18, 2.1, 950 + i * 380, 1.3); } }; go(0, false); if (mad) after(2.7, () => go(.4, true)); return mad ? 4.2 : 2.6; } },
  // no sound at all: a ring of feathers, then a smaller one, then where you were, and one side of it always open
  asker: { name: 'Not a Sound', cd: 12, go(m, q) { const { p, A, after, rng, mad } = q, close = () => { const x = p.x, y = p.y, gap = rng() * 6.283; for (const [n, r, ms] of [[11, 4.7, 950], [7, 2.8, 1400], [1, 0, 1850]]) for (let i = 0; i < n; i++) { const a = gap + (i + .5) * 6.283 / n; if (n > 1 && Math.abs(Math.atan2(S(a - gap), C(a - gap))) < .62) continue; A(x + C(a) * r, y + S(a) * r, 1.25, ms, 1.25); } }; close(); if (mad) after(2.3, close); return mad ? 3.6 : 2.4; } },
  // the third stair, the fifth stair, the seventh: the odd ones creak, and then the even ones
  halfknown: { name: 'Mind the Stair', cd: 13, go(m, q) { const { p, ang, B, after, mad } = q, x = p.x, y = p.y, step = (f, late) => { for (let i = -3; i < 4; i++) if ((i + 4) % 2 === f) B(x + C(ang) * i * 2.2 + S(ang) * 7, y + S(ang) * i * 2.2 - C(ang) * 7, ang + 1.5708, 14, 1.75, 1000 + late, 1.35); }; step(0, 0); after(1.05, () => step(1, 0)); after(2.1, () => step(0, 0)); if (mad) after(3.15, () => step(1, 0)); return mad ? 4.3 : 3.2; } },
};
