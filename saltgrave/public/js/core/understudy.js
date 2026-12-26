// The understudy. Has waited forty years for the leading part, and has learnt all of them. Comic, then tragic, then the villain.
import { X0, X1, Y0, Y1, spotAt } from './boards.js';
const C = Math.cos, S = Math.sin;
export const UNDER_MOVES = {
  // Custard pies, thrown high: one where you are, and a handful round it.
  pies(m, { p, mad, A, after }) { const n = mad ? 3 : 2; for (let i = 0; i < n; i++) after(i * .8, () => { const o = Math.random() * 6; A(p.x, p.y, 1.5, 1100, 1.3); for (let k = 0; k < 4; k++) A(p.x + C(o + k * 1.571) * 3, p.y + S(o + k * 1.571) * 3, 1.1, 1250, 1.1); }); return n * .8 + 1; },
  // All the lights go but the limelight, and one more beside you.
  limelight(m, { p, mad, w }) { const ms = mad ? 2200 : 2600, s = w.drama ? spotAt(w.drama.clock + ms / 1000) : p, a = Math.random() * 6.28, cl = (v, lo, hi) => Math.max(lo + 1, Math.min(hi - 1.2, v)), q = w.zone.nearestFree(cl(p.x + C(a) * 4, X0, X1), cl(p.y + S(a) * 4, Y0, Y1)), R = v => Math.round(v * 100) / 100; w.attack(['z', [R(s.x), R(s.y), R(q.x), R(q.y)], ms, Math.round(m.dmg * 2.2), m.lvl, 'phys']); return ms / 1000 + .4; },
  // The sword fight, straight out of the third act: three lunges, each at where you are now.
  swash(m, { p, mad, B, after, jump }) { const n = mad ? 4 : 3; for (let i = 0; i < n; i++) after(i * .95, () => { const a = Math.atan2(p.y - m.y, p.x - m.x), l = 7; B(m.x, m.y, a, l, 1.5, 900, 1.4); after(.9, () => jump({ x: Math.max(X0 + 1, Math.min(X1 - 1.2, m.x + C(a) * 5)), y: Math.max(Y0 + 1, Math.min(Y1 - 1.2, m.y + S(a) * 5)) })); }); return n * .95 + .6; },
  // Trapdoors in a line, walking after you.
  trapline(m, { p, mad, A, after }) { const n = mad ? 8 : 6; for (let i = 0; i < n; i++) after(i * .34, () => { const a = Math.atan2(p.y - m.y, p.x - m.x), d = 1.6 + i * 1.7; A(m.x + C(a) * d, m.y + S(a) * d, 1.35, 1000, 1.3); if (i % 3 === 2) A(p.x, p.y, 1.35, 1050, 1.3); }); return n * .34 + 1; },
};
export const UNDER_COOL = { pies: 7, limelight: 13, swash: 9, trapline: 8 };
export const roleOf = hp => hp > .66 ? 0 : hp > .33 ? 1 : 2;
