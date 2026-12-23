// The room above the harbour. It fills up with what you have beaten and caught, and it is only ever yours:
// friends who climb the stairs with you see their own.
import { MONSTERS, HIGH, ZONES, ZONE_ORDER, UNIQUES } from './data.js';
import { FISH } from './fish.js';
export const LOFT = { name: 'The Lamp Room', town: true, loft: true, lvl: 1, set: 'loft', next: null, prev: 'quay', blurb: 'What you brought back.' };
export const STAIRS = { x: 4.5, y: 14.5 }; // where they come out on the pier
const BOSSES = [...ZONE_ORDER.slice(1).map(z => ZONES[z].boss), 'longdark'];
// What stands on each plinth: how often it was beaten, and whether its place is held at High Water.
export const trophies = ch => BOSSES.map(type => { const n = ch.book?.[type] || 0, h = HIGH.findIndex(q => ZONES[q.zone].boss === type); return { type, n, gold: h >= 0 && (ch.high || 0) > h, name: n ? MONSTERS[type].name : 'An empty plinth' }; });
export const catches = ch => FISH.filter(f => ch.fish?.[f.id]);
export const filled = ch => { const t = trophies(ch), have = t.filter(o => o.n).length + t.filter(o => o.gold).length + catches(ch).length + (ch.found?.length || 0) + (ch.whales ? 1 : 0), all = 1 + t.length + HIGH.length + FISH.length + UNIQUES.length; return Math.floor(have / all * 100); };
export function makeLoft(z, ch, FLOOR, WALL, POOL) {
  z.tide = true; z.def = LOFT; z.seed = 0; const W = 24, H = 18; for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) z.set(x, y, x === 0 || y === 0 ? WALL : x < W && y < H ? FLOOR : 0);
  z.spawn = { x: 12, y: 15 }; z.exit = null; z.props = []; z.lights = [];
  z.npcs = trophies(ch).map((t, i) => ({ ...t, k: 'trophy', x: i < 9 ? 4.5 + i * 2.25 : 1.7, y: i < 9 ? 1.7 : 3.9 + (i - 9) * 2.1 }));
  const best = ch.watch || 0; z.npcs.push({ k: 'farlamp', name: best ? `The far lamp, ${best} wave${best > 1 ? 's' : ''}` : 'The far lamp, unlit', x: 12, y: 8, lit: best > 0 }, { k: 'tank', name: `The tank, ${catches(ch).length} of ${FISH.length}`, x: 18.5, y: 9.5, fish: catches(ch) }, { k: 'cradle', name: ch.whales ? 'The Lament' : 'A very large empty cradle', x: 6.8, y: 7.6, n: ch.whales || 0 }, { k: 'shelf', name: `Found things, ${ch.found?.length || 0} of ${UNIQUES.length}`, x: 7.5, y: 13.5, n: (ch.found?.length || 0) / UNIQUES.length }, { k: 'stairs', name: 'Down to the harbour', to: 'quay', x: 12, y: 16.8 });
  for (const n of z.npcs) { if (n.k === 'stairs') continue; z.set(n.x, n.y, POOL); if (n.k === 'tank' || n.k === 'cradle') for (const [i, j] of [[1, -1], [-1, 1]]) z.set(n.x + i, n.y + j, POOL); if (n.k === 'trophy' && n.n) z.lights.push({ x: n.x + (n.y < 2 ? 0 : 1), y: n.y + (n.y < 2 ? 1 : 0), r: n.gold ? 3.4 : 2.6, k: 'lamp' }); }
  if (ch.whales) z.lights.push({ x: 7.4, y: 8.2, r: 4.4, k: 'lamp' }); if (best) z.lights.push({ x: 12, y: 8, r: 5 + Math.min(7, best * .45), k: 'lamp' }); z.lights.push({ x: 18.5, y: 9.5, r: 4, k: 'lamp' }, { x: 12, y: 15, r: 4.5, k: 'lamp' });
  z.area = 300; return z;
}
