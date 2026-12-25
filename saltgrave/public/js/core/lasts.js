// The same again (core/firsts.js) for the sixteen bosses of the story's second half and the deepest sea: a thing to say at half life, and a move kept until then.
const C = Math.cos, S = Math.sin;
export const TURN_LAST = {
  punch: ['sausages', 'Oh no you do NOT. Sausages!'], nightman: ['corridor', 'Kindly keep to the carpet. KINDLY.'], august: ['heatwave', 'I am not going in yet. Too hot? GOOD.'], ninefourty: ['shunt', 'LATE. LATE. LATE.'],
  asker: ['whowas', 'Who? WHO? Who WAS it?'], halfknown: ['footsteps', 'I know how you walk. I taught you.'], surveyor: ['squares', 'Very well. We do it in squares.'], margin: ['openwide', 'I am HERE. Write that down. HERE.'],
  drawing: ['rubout', 'No. No. Start again. Rub it out.'], lostclerk: ['shelves', 'Mind the shelves! Oh, the SHELVES!'], undersheet: ['guesses', 'Wrong! Guess again. Wrong!'], gotaway: ['bigger', 'It gets bigger every time you tell it.'],
  seawall: ['breach', 'A crack. Well, now you have done it.'], lastout: ['wayout', 'Everybody OUT. I am locking up.'], thepull: ['riptide', 'Stop swimming. It is so much easier.'], longdark: ['stars', 'Then I shall put the stars out too.'],
};
export const LAST_MOVES = {
  // two strings of them, crossing over and over, and one crossing is where you are
  sausages(m, { p, ang, rng, A }) { const x = p.x, y = p.y, f = rng() < .5 ? 1 : -1; for (let i = 0; i < 10; i++) for (const q of [-1, 1]) { const u = (i - 4.5) * 1.75, v = q * f * S((i - 4.5) * .7) * 2.9; A(x + C(ang) * u - S(ang) * v, y + S(ang) * u + C(ang) * v, 1.2, 950 + i * 130, 1.15); } return 2.8; },
  // both walls come off, and then the carpet comes up between them. And again, the other way
  corridor(m, { p, ang, B, after }) { const go = a => { const x = p.x, y = p.y; for (const [o, ms] of [[-3.2, 1050], [3.2, 1050], [0, 1800]]) B(x - S(a) * o - C(a) * 7.5, y + C(a) * o - S(a) * 7.5, a, 15, 3, ms, 1.3); }; go(ang); after(2, () => go(ang + 1.5708)); return 4.2; },
  // the heat comes across the sand in waves, and every wave has a cool place in it
  heatwave(m, { ang, rng, A }) { const x = m.x, y = m.y; let gap = 3; for (let r = 0; r < 4; r++) { gap = Math.max(1, Math.min(5, gap + (rng() < .5 ? -1 : 1))); for (let i = 0; i < 7; i++) if (i !== gap) { const u = 1.8 + r * 2.5, v = (i - 3) * 2.5; A(x + C(ang) * u - S(ang) * v, y + S(ang) * u + C(ang) * v, 1.35, 1000 + r * 520, 1.2); } } return 3; },
  // straight at you, and straight at you, and straight at you
  shunt(m, { p, z, B, jump, after }) { let x = m.x, y = m.y; for (let i = 0; i < 3; i++) after(.05 + i * 1.4, () => { const a = Math.atan2(p.y - y, p.x - x), l = Math.min(9, Math.hypot(p.x - x, p.y - y) + 2.2), c = z.nearestFree(x + C(a) * l, y + S(a) * l, .5); B(x, y, a, l + 1.2, 2.7, 1150, 1.35); x = c.x; y = c.y; after(1.1, () => jump(c)); }); return 5.2; },
  // one, and round that one another, and round that one another
  whowas(m, { p, rng, A }) { const x = p.x, y = p.y, o = rng() * 6.283; A(x, y, 2.2, 1350, 1.4); [[3.9, 9, 1.4], [6.6, 14, 1.5]].forEach(([r, n, R], k) => { for (let i = 0; i < n; i++) A(x + C(o + i / n * 6.283) * r, y + S(o + i / n * 6.283) * r, R, 1950 + k * 620, 1.2); }); return 3.2; },
  // footsteps, from four sides, and every one of them knows where you are standing
  footsteps(m, { p, ang, A }) { const x = p.x, y = p.y; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const a = ang + j * 1.5708, r = 9.4 - i * 1.7, q = (i % 2 ? .45 : -.45); A(x + C(a) * r - S(a) * q, y + S(a) * r + C(a) * q, 1, 900 + i * 220, 1.1); } A(x, y, 1.9, 2050, 1.5); return 2.8; },
  // ruled one way, and then ruled the other
  squares(m, { p, ang, B }) { const x = p.x, y = p.y; for (const [a, late] of [[ang, 0], [ang + 1.5708, 750]]) for (let i = -2; i < 3; i++) { const o = i * 2.9; B(x - S(a) * o - C(a) * 7, y + C(a) * o - S(a) * 7, a, 14, 1.5, 1050 + late, 1.25); } return 2.7; },
  // down the middle first, and then it opens, and opens, and opens
  openwide(m, { ang, B }) { const x = m.x, y = m.y; for (let i = 0; i < 6; i++) for (const q of i ? [-1, 1] : [0]) B(x, y, ang + q * i * .38, 10.5, 1.9, 1000 + i * 260, 1.25); return 3; },
  // back and forth, back and forth, the way you do, until there is nothing left there
  rubout(m, { p, ang, rng, B }) { const f = rng() < .5 ? 1 : -1, at = i => { const u = (i - 3) * 1.75, v = (i % 2 ? 4 : -4) * f; return [p.x + C(ang) * u - S(ang) * v, p.y + S(ang) * u + C(ang) * v]; }; for (let i = 0; i < 6; i++) { const [x, y] = at(i), [X, Y] = at(i + 1); B(x, y, Math.atan2(Y - y, X - x), Math.hypot(X - x, Y - y), 1.7, 950 + i * 290, 1.25); } return 3; },
  // the far one goes, and it takes the next one with it, all the way back to the desk
  shelves(m, { p, ang, B }) { const l = Math.hypot(p.x - m.x, p.y - m.y), n = Math.max(4, Math.min(6, Math.round((l + 4) / 2.2))), a = ang + 1.5708; for (let i = 0; i < n; i++) { const u = l + 3.3 - i * 2.2; B(m.x + C(ang) * u - C(a) * 4.5, m.y + S(ang) * u - S(a) * 4.5, a, 9, 2.1, 950 + i * 310, 1.25); } return 3.4; },
  // a cross? Wrong. A ring? Wrong. A great big round thing?
  guesses(m, { p, rng, A, B, after }) { const o = rng() * 1.571; { const x = p.x, y = p.y; for (const a of [o, o + 1.5708]) B(x - C(a) * 6, y - S(a) * 6, a, 12, 1.8, 1200, 1.2); } after(1.3, () => { const x = p.x, y = p.y; for (let i = 0; i < 8; i++) A(x + C(o + i * .7854) * 3.3, y + S(o + i * .7854) * 3.3, 1.35, 950, 1.2); }); after(2.4, () => A(p.x, p.y, 2.6, 1350, 1.4)); return 4.1; },
  // it was THIS big. No, THIS big. No
  bigger(m, { p, ang, B }) { const l = 13; [1.8, 3.8, 6].forEach((w, i) => B(m.x, m.y, ang, l, w, 950 + i * 800, 1.2 + i * .15)); return 3; },
  // it comes through in five places, and then in the places between
  breach(m, { ang, rng, B, after }) { const x = m.x, y = m.y, a = ang + (rng() - .5) * .2, go = (l, ms) => { for (const o of l) B(x, y, a + o, 11, 1.6, ms, 1.3); }; go([-1.44, -.72, 0, .72, 1.44], 1300); after(1.4, () => go([-1.08, -.36, .36, 1.08], 1000)); return 3.2; },
  // every other lane runs out, and then the ones between, and then the first ones again
  riptide(m, { p, ang, B, after }) { const x = p.x, y = p.y, go = (odd, ms) => { for (let i = -3; i < 4; i++) if ((i & 1) === odd) { const o = i * 2.4; B(x - S(ang) * o - C(ang) * 7.5, y + C(ang) * o - S(ang) * 7.5, ang, 15, 2.1, ms, 1.3); } }; go(0, 1000); after(1.05, () => go(1, 950)); after(2.05, () => go(0, 950)); return 3.9; },
  // five lines from point to point, and then whatever is in the middle
  stars(m, { p, rng, A, B }) { const x = p.x, y = p.y, o = rng() * 6.283, at = i => [x + C(o + i * 2.5133) * 6.4, y + S(o + i * 2.5133) * 6.4]; for (let i = 0; i < 5; i++) { const [u, v] = at(i), [U, V] = at(i + 1); B(u, v, Math.atan2(V - v, U - u), Math.hypot(U - u, V - v), 1.4, 950 + i * 240, 1.25); A(u, v, 1.5, 950 + i * 240, 1.2); } A(x, y, 1.7, 2350, 1.5); return 3; },
};
