// Clinker, who has been stoking the Night Mail since the flood, and has fed it everything he had, starting with the coal.
import { MIDX, TX0, TX1, carAt, ENGINE } from './rails.js';
const C = Math.cos, S = Math.sin, { a: Y0, b: Y1 } = carAt(ENGINE), R = v => Math.round(v * 100) / 100;
export const FIRE_MOVES = {
  // A shovelful, thrown high, and then another.
  shovel(m, { p, mad, A, after }) { const n = mad ? 3 : 2; for (let i = 0; i < n; i++) after(i * .85, () => { const o = Math.random() * 6; A(p.x, p.y, 1.5, 1100, 1.3); for (let k = 0; k < 4; k++) A(p.x + C(o + k * 1.571) * 2.9, p.y + S(o + k * 1.571) * 2.9, 1.1, 1250, 1.1); }); return n * .85 + 1; },
  // Steam: out of both sides at once, and then down the middle.
  blowdown(m, { mad, B, after }) { const go = (x, w) => B(x, Y0, 1.571, Y1 - Y0, w, 1400, 1.4); go(TX0 + 1.2, 2.4); go(TX1 - 1.2, 2.4); after(1.7, () => go(MIDX, 3.2)); if (mad) after(3.4, () => { go(TX0 + 1.2, 2.4); go(TX1 - 1.2, 2.4); }); return mad ? 5 : 3.3; },
  // The firebox door is kicked open.
  firebox(m, { p, mad, B, after }) { const n = mad ? 5 : 3; for (let i = 0; i < n; i++) after(i * .7, () => B(m.x, m.y, Math.atan2(p.y - m.y, p.x - m.x), 9, 1.7, 1000, 1.4)); return n * .7 + .9; },
  // Red-hot cinders, raked across the plate a row at a time with a gap in each.
  rake(m, { mad, A, after }) { const n = mad ? 5 : 4, down = Math.random() < .5; let gap = 1 + Math.random() * 3 | 0; for (let i = 0; i < n; i++) { const y = down ? Y0 + 1.6 + i * 2.3 : Y1 - 1.6 - i * 2.3, g = gap; gap = Math.max(0, Math.min(4, gap + (Math.random() < .5 ? -1 : 1))); after(i * .55, () => { for (let k = 0; k < 5; k++) if (k !== g) A(R(TX0 + .9 + k * 1.55), R(y), .95, 1150, 1.2); }); } return n * .55 + 1.2; },
};
export const FIRE_COOL = { shovel: 7, blowdown: 12, firebox: 8, rake: 10 };
