// What core/firsts.js does for the first nine bosses, for the nine after them: something to say at half life, and a move kept until then.
const C = Math.cos, S = Math.sin;
export const TURN_MID = {
  halloran: ['plug', 'Careful! That was holding it IN.'], tidewinder: ['again', 'Tick. Tick. Again. Again.'], moon: ['halves', 'You have not seen my other side.'],
  quartermaster: ['rollcall', 'Stocktaking! All hands! All eight!'], postmistress: ['sendback', 'Return to sender. All of it.'], farkeeper: ['search', 'It is out. Then I shall feel for you.'],
  bellow: ['stave', 'And now, everybody, the low part.'], beekeeper: ['smoke', 'Now you have gone and upset them.'], longwinter: ['lanes', 'There is something growing on me.'],
};
export const MID_MOVES = {
  // the plug on its chain, thrown three ways, bouncing bigger every time
  plug(m, { ang, mad, A }) { for (const o of [-.62, 0, .62]) for (let i = 0; i < 4; i++) { const r = 1.9 + i * 2.4; A(m.x + C(ang + o) * r, m.y + S(ang + o) * r, 1.25 + i * .18, 1000 + i * 330, 1.2); } return 3; },
  // three places, one after the other. Then the same three, in the same order, quicker
  again(m, { p, A, after }) { const at = []; for (let i = 0; i < 3; i++) after(.05 + i * .75, () => { at.push([p.x, p.y]); A(p.x, p.y, 1.9, 1050, 1.2); }); after(2.9, () => at.forEach(([x, y], i) => A(x, y, 2.3, 950 + i * 330, 1.35))); return 5.2; },
  // her bright side, her dark side, and her bright side again. Where you stand is the line between them
  halves(m, { p, ang, rng, B, after }) { const x = p.x, y = p.y, a = ang + (rng() - .5) * .8; let q = rng() < .5 ? -1 : 1; for (let i = 0; i < 3; i++) after(i * 1.35, () => { q = -q; B(x - S(a) * q * 3.3 - C(a) * 9, y + C(a) * q * 3.3 - S(a) * 9, a, 18, 7, 1300, 1.3); }); return 4.6; },
  // every arm in turn, all the way round
  rollcall(m, { ang, rng, B, after }) { const dir = rng() < .5 ? 1 : -1, x = m.x, y = m.y; for (let i = 0; i < 8; i++) B(x, y, ang + dir * (i - 1) * .785, 10.5, 2, 1000 + i * 220, 1.25); return 3.6; },
  // stamped where you stand, five times, and every one goes back to where it came from
  sendback(m, { p, A, P, after }) { for (let i = 0; i < 5; i++) after(.05 + i * .5, () => { const x = p.x, y = p.y; A(x, y, 1.5, 950, 1.15); after(1.05, () => P(x, y, Math.atan2(m.y - y, m.x - x), 1, 0, 6.5, .9)); }); return 4.2; },
  // feels along the floor from both sides, and the hands meet in the middle
  search(m, { ang, B }) { const x = m.x, y = m.y; for (let i = 0; i < 5; i++) for (const q of i < 4 ? [-1, 1] : [0]) B(x, y, ang + q * (1.5 - i * .36), 11, 1.7, 950 + i * 290, 1.25); return 3.2; },
  // four lines round you, one at a time, and then everything between them
  stave(m, { p, ang, A, B }) { const x = p.x, y = p.y, R = 3.1; for (let i = 0; i < 4; i++) { const a = ang + i * 1.5708, e = a + 1.5708; B(x + C(a) * R - C(e) * 4.2, y + S(a) * R - S(e) * 4.2, e, 8.4, 1.3, 950 + i * 170, 1.1); } A(x, y, 3, 2350, 1.6); return 3.4; },
  // puffs of smoke in rows, coming on. There is room between them, and never in the same place twice
  smoke(m, { p, ang, A }) { const x = p.x - C(ang) * 3.2, y = p.y - S(ang) * 3.2; for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) { const o = i * 3.3 + (r % 2 ? 1.65 : 0); A(x + C(ang) * r * 2.3 - S(ang) * o, y + S(ang) * r * 2.3 + C(ang) * o, 1.35, 1000 + r * 430, 1.2); } return 3.2; },
  // snow comes off the roof, one lane after the next
  lanes(m, { p, ang, rng, B }) { const x = p.x, y = p.y, q = rng() < .5 ? -1 : 1; for (let i = 0; i < 6; i++) { const o = q * (i - 2.5) * 2.2; B(x - S(ang) * o - C(ang) * 7, y + C(ang) * o - S(ang) * 7, ang, 14, 2.1, 950 + i * 310, 1.25); } return 3.4; },
};
