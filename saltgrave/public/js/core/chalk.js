// A slate by every sight. Passers-by put a mark on it out of set words, so nobody can write anything unkind, and whoever
// comes past later can read it and be thankful. One line per person per place. Works without anybody else too: the
// harbour and the rival crew have been here before you.
import { CLASSES } from './data.js';
import { SIGHT_IDS } from './sights.js';
export const OPEN = ['Beware of {}', 'Praise {}', 'Behold: {}', 'Do not trust {}', 'Try {}', 'I was promised {}', 'Still waiting for {}', 'I miss {}', 'If only I had {}', 'Could this be {}?', 'It was {} all along', 'Thank you, {}', 'Ahead: {}', 'My plan was {}', 'Nobody mentioned {}', 'Bring {}'];
export const THINGS = ['a very large crab', 'the sea', 'soup', 'the cat', 'a friend', 'more salt', 'an ambush', 'treasure', 'bees', 'my other boot', 'the Moon', 'Wick', 'a nap', 'hope', 'fish', 'the stairs', 'somebody taller', 'running away', 'hitting it again', 'the frog', 'fire', 'the cold', 'a better hat', 'nothing at all', 'dancing', 'the quiet one', 'a small voice', 'the long way round', 'a hatch', 'your reflection'];
const FOLK = {
  flats: ['Wick', 'If you can read this, the tide is out. If you cannot, hold your breath.'], wreck: ['Hob Dunnage', 'Sorry about the mast.'], chapel: ['Somebody who sang', 'I was the one who coughed.'], crypt: ['Wim Tallow', 'NO NAKED FLAMES. Not you, the lamps.'], foundry: ['Odile', 'Hands bought and sold.'], throne: ['Isla Farrow', 'Hit it from the far wall. Twice.'],
  shelf: ['Perpetua Slack', 'Technically not a snail. See my paper.'], glass: ['Corrie', 'I waved. I waved back!'], brink: ['Nettie Grapnel', 'Item nine: do not lick it.'], drain: ['Halloran', 'I only wanted to know how deep it went.'], works: ['Dame Audrey Knell', 'TOO QUIET.'], above: ['Somebody very small', 'dear moon. hello. from me'],
  raft: ['The Tall House', 'Washing is Mondays. This means you.'], post: ['The clerk', 'Your mark has been received and will be read in order.'], farquay: ['The Other Keeper', 'Long, short, short.'], reeds: ['A frog', 'sorry'], orchard: ['The Beekeeper', 'They like humming. Not that song.'], spring: ['The stream', 'going down to see somebody, back soon, or not, bye'], pier: ['Tam, aged seven', 'i went on it NINE TIMES'], hotel: ['Room 214', 'Is it still raining at home?'], halt: ['The stationmaster', 'The next train is the last train. It has always been the last train.'], fallow: ['Wick, aged nine', 'turn LEFT at the owl'], house: ['Ida', 'Back at six. Soup on the side. Mind the third stair.'], paper: ['The Surveyor', 'Resurveyed. Everything is one inch further than it was.'], dragons: ['A careful hand', 'there is NOT one here. there is one over THERE'], blank: ['W.', 'sorry about the mess, will tidy up when I know what it is'], luggage: ['The Management', 'If it is yours you will know it. If you do not know it, wait here.'], attic: ['Wick', 'NOT TO BE LOOKED AT (this means me)'], well: ['Tam, aged seven', 'i wished for something for somebody else and im NOT SAYING'], thatnight: ['Nobody, in the rain', 'It is only the wind. It is only the wind. It is only'], flit: ['Very large, very wet', 'BACK SOON'], wentin: ['Your own hand', 'hello?'], sands: ['Dot', 'Tea, 2p. Second cup free. Second cup always free.'],
};
export const folkMark = z => FOLK[z];
const num = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
export const wordsOf = m => OPEN[m.o].replace('{}', THINGS[m.t]);
export const safeId = v => typeof v === 'string' && /^[\w-]{1,64}$/.test(v);
// What one person has written, wherever it came from: { l: { place: { o, t, n, c, at } }, g: ['who:place', ...] }
export function safeChalk(v) {
  const l = {}, g = []; if (!v || typeof v !== 'object') return { l, g };
  for (const z of SIGHT_IDS) { const m = v.l && typeof v.l === 'object' && Object.hasOwn(v.l, z) ? v.l[z] : null; if (!m || typeof m !== 'object' || !num(m.o, OPEN.length) || !num(m.t, THINGS.length) || typeof m.n !== 'string' || !Object.hasOwn(CLASSES, m.c)) continue; const n = m.n.replace(/[^\p{L}\p{N} '_-]/gu, '').trim().slice(0, 16); if (n) l[z] = { o: m.o, t: m.t, n, c: m.c, at: Number.isFinite(m.at) ? m.at : 0 }; }
  if (Array.isArray(v.g)) for (const s of v.g.slice(-120)) { const [who, z, x] = typeof s === 'string' ? s.split(':') : []; if (safeId(who) && SIGHT_IDS.includes(z) && x === undefined && !g.includes(s)) g.push(s); }
  return { l, g };
}
// Everything on the slate in one place, the best liked first. rows: [{ id, l, g }]
export function marksAt(rows, z, me = null) {
  const glad = {}; for (const r of rows) for (const s of r.g) if (s === `${r.id}:${z}`) continue; else if (s.endsWith(':' + z)) glad[s.slice(0, -z.length - 1)] = (glad[s.slice(0, -z.length - 1)] || 0) + 1; const mine = rows.find(r => r.id === me);
  return rows.filter(r => r.l[z]).map(r => ({ id: r.id, ...r.l[z], glad: glad[r.id] || 0, me: r.id === me, done: !!mine?.g.includes(`${r.id}:${z}`) })).sort((a, b) => b.me - a.me || b.glad - a.glad || b.at - a.at).slice(0, 12);
}
export const gladFor = (rows, me) => rows.reduce((n, r) => r.id === me ? n : n + r.g.filter(s => s.startsWith(me + ':')).length, 0);
export const thankPay = lvl => 20 + lvl * 8;
// Off to one side of the sight and clear of everything you might want to press. Nothing is moved and nobody is blocked.
export function placeSlate(z) {
  const v = z.vista; if (!v) return; const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), stuff = [...z.chests, ...z.shrines, ...(z.scenes || []), ...(z.scenes || []).filter(s => s.gx).map(s => ({ x: s.gx, y: s.gy })), ...(z.finds || []), ...(z.hatch ? [z.hatch] : []), ...(z.exit ? [z.exit] : []), ...(z.treasure ? [z.treasure] : [])], small = [...z.props, ...(z.smash || [])]; let best = null;
  for (let i = 0; i < 64; i++) { const j = i >> 1, a = .785 + (i & 1 ? -1 : 1) * (.9 + (j < 12 ? j * .1963 : (12 - j) * .1)), r = 3.3, p = { x: v.x + Math.cos(a) * r, y: v.y + Math.sin(a) * r }; if (!z.free(p.x, p.y, .35) || !z.clear(v.x + Math.cos(a) * 2.2, v.y + Math.sin(a) * 2.2, p.x, p.y, .2) || stuff.some(o => d(o, p) < 2.3) || small.some(o => d(o, p) < 1)) continue; best = p; break; }
  if (best) z.npcs.push({ k: 'slate', name: 'The slate', x: best.x, y: best.y });
}
