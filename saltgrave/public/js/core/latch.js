// The housekeeper of Number Nine. Everything she does can be walked out of, if you look for the door she has left open.
const C = Math.cos, S = Math.sin;
export const LATCH_MOVES = {
  // Every key on the ring comes down round her, one circle and then a wider one.
  keyring(m, { mad, A, after }) { const go = (r, n, o, ms) => { for (let i = 0; i < n; i++) { const a = o + i / n * 6.283; A(m.x + C(a) * r, m.y + S(a) * r, 1.15, ms, 1.25); } }; const o = Math.random() * 6; go(2.7, 7, o, 950); after(.75, () => go(5.4, 11, o + .3, 1000)); if (mad) after(1.6, () => go(8, 14, o, 1050)); return mad ? 3.2 : 2.4; },
  // Three doors slam round you. The fourth is open.
  lockup(m, { p, mad, A, B, after }) { const go = () => { const x = p.x, y = p.y, out = Math.random() * 4 | 0; for (let i = 0; i < 4; i++) { if (i === out) continue; const a = i * 1.5708, X = x + C(a) * 2.5, Y = y + S(a) * 2.5; B(X - C(a + 1.5708) * 3.2, Y - S(a + 1.5708) * 3.2, a + 1.5708, 6.4, 1.2, 1100, 1.2); } A(x, y, 2.3, 1900, 1.7); }; go(); if (mad) after(2.6, go); return mad ? 5 : 3; },
  // The broom, all the way across, a strip at a time.
  broom(m, { p, mad, B, after }) { const a = Math.atan2(p.y - m.y, p.x - m.x), d = Math.random() < .5 ? 1 : -1, n = mad ? 9 : 6; for (let i = 0; i < n; i++) after(i * .26, () => B(m.x, m.y, a + d * (i - n / 2 + .5) * .4, 11, 1.7, 950, 1.3)); return n * .26 + 1.1; },
};
export const LATCH_COOL = { keyring: 7, lockup: 9, broom: 8 };
