// What waits at the end of the lane home: Somebody Behind You. It only ever comes down on the side you are not looking at.
const C = Math.cos, S = Math.sin;
export const BEHIND_MOVES = {
  heels(m, { p, mad, z, A, after, jump }) { const n = mad ? 4 : 3; for (let i = 0; i < n; i++) after(i * 1.3, () => { const a = Math.atan2(p.y - m.y, p.x - m.x), q = z.nearestFree(p.x + C(a) * 1.5, p.y + S(a) * 1.5, .6); A(q.x, q.y, 1.9, 1100, 1.4); after(1.02, () => jump(q)); }); return n * 1.3 + 1.1; },
  footprints(m, { p, mad, A, after }) { const go = off => { const a = Math.atan2(p.y - m.y, p.x - m.x) + off, x = m.x, y = m.y; for (let i = 0; i < 9; i++) { const u = 1.3 + i * 1.25, v = i % 2 ? .75 : -.75; A(x + C(a) * u - S(a) * v, y + S(a) * u + C(a) * v, 1.15, 900 + i * 110, 1.2); } }; go(0); after(1.1, () => go(.35)); if (mad) after(2.2, () => go(-.35)); return mad ? 3.6 : 2.6; },
  coatopen(m, { p, mad, B, after }) { const go = o => { const a = Math.atan2(p.y - m.y, p.x - m.x) + o; for (let i = -2; i < 3; i++) B(m.x, m.y, a + i * .62, 9, 1.5, 1050, 1.35); }; go(0); after(1.25, () => go(.31)); if (mad) after(2.5, () => go(0)); return mad ? 4 : 2.8; },
};
export const BEHIND_COOL = { heels: 9, footprints: 7, coatopen: 9 };
