// Things along the walls that are only there to be broken. Each player breaks their own.
import { Rng, dist } from './rng.js';
import { CURRENCY } from './data.js';
export const HUES = [['#c9774a', '#8a4a2c', '#f0d9a6'], ['#a07a4c', '#6b4a2c', '#5a6a70'], ['#a9b0bd', '#6c7488', '#d7ad62'], ['#6fa08c', '#3d6355', '#d9e7c8'], ['#c9cdf0', '#7d82c0', '#ffd77a'], ['#e8836e', '#a5493f', '#ffe2c4'], ['#c79be8', '#7d4f94', '#fbe4ff'], ['#8fd0df', '#3f7d95', '#eafcff'], ['#d7ad62', '#7b5c2e', '#fff1c9'], ['#6b7693', '#3b435e', '#ffd77a'], ['#ffe08a', '#b98a35', '#fffbe0'], ['#e8d8b4', '#a98c5e', '#b5503c'], ['#c8402f', '#7d2118', '#ffe08a']];
const KINDS = { flats: [['jar', 0], ['barrel', 1]], wreck: [['barrel', 1], ['jar', 3]], chapel: [['urn', 2], ['jar', 2]], crypt: [['urn', 3], ['urn', 2]], foundry: [['barrel', 0], ['jar', 0]], throne: [['urn', 4], ['jar', 4]], shelf: [['pod', 5], ['jar', 3]], glass: [['pod', 6], ['jar', 6]], brink: [['urn', 7], ['pod', 7]], drain: [['jar', 7], ['barrel', 3]], works: [['barrel', 8], ['jar', 8]], above: [['pod', 10], ['jar', 4]], raft: [['barrel', 1], ['jar', 0]], post: [['parcel', 11], ['barrel', 1]], farquay: [['jar', 9], ['barrel', 9]], reeds: [['jar', 3], ['barrel', 1]], orchard: [['jar', 0], ['barrel', 1]], spring: [['urn', 7], ['jar', 7]], pier: [['barrel', 0], ['jar', 6]], hotel: [['urn', 2], ['jar', 4]], sands: [['jar', 0], ['pod', 5]], halt: [['barrel', 1], ['jar', 7]], fallow: [['pod', 0], ['barrel', 1]], house: [['jar', 4], ['urn', 2]], paper: [['parcel', 11], ['jar', 6]], dragons: [['barrel', 0], ['jar', 0]], blank: [['jar', 4], ['parcel', 11]], luggage: [['parcel', 11], ['urn', 2]], attic: [['jar', 4], ['parcel', 11]], well: [['urn', 7], ['pod', 5]], thatnight: [['barrel', 1], ['jar', 0]], flit: [['parcel', 11], ['jar', 4]], wentin: [['pod', 5], ['barrel', 3]] };
export const BREAKS = new Set(['crate', 'mailsack', 'basket', 'luggage']); // props from before that now give way too
export function placeSmash(z, def, seed, tiles) {
  z.smash = []; if (def.watch || def.whale || def.ring || def.gen === 'arena') return; const kinds = KINDS[def.set] || KINDS.flats, rng = new Rng(`smash:${z.def.dive ? 'dive' : z.id}:${seed}`), used = new Set(), busy = [z.spawn, z.bossAt, z.exit, ...z.chests, ...z.shrines, ...(z.finds || []), ...(z.scenes || []), ...(z.scenes || []).filter(s => s.gx).map(s => ({ x: s.gx, y: s.gy })), ...(z.scenes || []).filter(s => s.bx).map(s => ({ x: s.bx, y: s.by }))].filter(Boolean);
  const wall = c => z.t[c - 1] === 2 || z.t[c - z.w] === 2, good = c => z.t[c] === 1 && !used.has(c) && wall(c) && busy.every(o => dist(c % z.w + .5, (c / z.w | 0) + .5, o.x, o.y) > 1.8), edge = tiles.filter(good), want = 9 + Math.min(9, z.area / 260 | 0);
  for (let i = 0, n = 0; i < 80 && n < want && edge.length; i++) { const c = rng.pick(edge); if (!good(c)) continue; n++; const line = [c]; for (const o of [1, -1, z.w, -z.w]) if (good(c + o) && line.length < 2 + rng.int(0, 2)) line.push(c + o); for (const q of line) { used.add(q); const [k, v] = rng.pick(kinds); z.smash.push({ id: z.smash.length, k, v, x: q % z.w + .5 + rng.range(-.16, .16), y: (q / z.w | 0) + .5 + rng.range(-.16, .16) }); } }
  for (const p of z.props) if (BREAKS.has(p.k)) z.smash.push({ id: z.smash.length, k: p.k, v: p.k === 'mailsack' ? 11 : 1, x: p.x, y: p.y, prop: p });
}
// Everything breakable inside a circle breaks.
export function crush(w, x, y, r) {
  const list = w.zone.smash; if (!list?.length) return 0; let n = 0;
  for (const s of list) { if (s.broke || Math.abs(s.x - x) > r + .35 || Math.abs(s.y - y) > r + .35 || dist(s.x, s.y, x, y) > r + .35) continue; s.broke = true; n++; spill(w, s); }
  if (n) { w.ch.tally ||= {}; w.ch.tally.smash = (w.ch.tally.smash || 0) + n; } return n;
}
function spill(w, s) {
  w.twist?.fuse(s);
  if (s.prop) { if (s.prop.solid) w.zone.set(s.x, s.y, 1); s.prop.solid = 0; s.prop.gone = true; }
  w.fx.push({ t: 'smash', x: s.x, y: s.y, v: s.v }, { t: 'sfx', k: ['barrel', 'crate', 'basket', 'luggage'].includes(s.k) ? 'crack' : s.k === 'parcel' || s.k === 'mailsack' ? 'rustle' : 'shatter', x: s.x, y: s.y });
  const q = Math.random(), lvl = w.zone.def.lvl, m = w.me; if (q < .17) w.drop([{ k: 'salt', n: Math.round(2 + lvl * (1 + Math.random())) }], s.x, s.y); else if (q < .185) w.drop([{ k: 'cur', id: weigh(), n: 1 }], s.x, s.y);
  else if (q < .25) { const i = m.life / w.st.maxLife <= m.mana / w.st.maxMana ? 0 : 1, j = m.flask[i] < 3 ? i : m.flask[1 - i] < 3 ? 1 - i : -1; if (j >= 0) { m.flask[j] = Math.min(3, m.flask[j] + 1); w.fx.push({ t: 'got', text: j ? 'A sip of mana' : 'A sip of life' }, { t: 'sfx', k: 'pick' }); } }
}
function weigh() { const l = Object.entries(CURRENCY); let t = l.reduce((v, [, c]) => v + c.w, 0) * Math.random(); for (const [k, c] of l) if ((t -= c.w) <= 0) return k; return l[0][0]; }
export const safeTally = t => { const o = {}; for (const k of ['smash', 'streak', 'fetch', 'scene', 'grudge', 'ride', 'kick', 'calls', 'ground', 'topple', 'hoard']) if (t?.[k] > 0) o[k] = Math.min(9999999, Math.floor(t[k])); return Object.keys(o).length ? o : undefined; };
