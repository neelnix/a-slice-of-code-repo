// The firework bench. A rocket is up to three bursts one after another, each a shape, a colour and a size, and a tail.
// It is kept as a few letters, so that a friend's rocket is one short word: '1a42' is a gold tail and one pink heart.
export const SHAPES = ['Ring', 'Burst', 'Willow', 'Star', 'Palm', 'Heart', 'Spiral', 'Crackle', 'Crab', 'Fish', 'Cross', 'Anchor', 'Moon', 'Face', 'Crown', 'Whale'], FIRST = 4;
export const TINTS = [['White', '#fff6e0'], ['Gold', '#ffd25e'], ['Orange', '#ff9a45'], ['Red', '#ff4f4a'], ['Pink', '#ff86bd'], ['Violet', '#b98cff'], ['Blue', '#5f8dff'], ['Sky', '#7fd8ff'], ['Sea', '#52e0c0'], ['Green', '#6fdc62'], ['Lime', '#d0f060'], ['Ember', '#c9663a']];
export const SIZES = ['Small', 'Middling', 'Big'], TAILS = ['Plain', 'Gold sparks', 'Wriggling', 'Whistling'], BREAKS = 3, ROWS = 3, BEATS = 24, BEAT = .42, RISE = .75, GAP = .5;
export const SPARK_AFTER = 2, BENCH = { k: 'spark', name: 'The firework bench', x: 14.4, y: 38.8 };
const RE = /^[0-3](?:[0-9a-f][0-9ab][0-2]){1,3}$/, START = ['1112', '3032131', '2212'], h = n => n.toString(16);
export const parse = s => ({ tail: +s[0], b: Array.from({ length: (s.length - 1) / 3 }, (_, i) => ({ s: parseInt(s[1 + i * 3], 16), c: parseInt(s[2 + i * 3], 16), z: +s[3 + i * 3] })) });
export const pack = o => o.tail + o.b.map(b => h(b.s) + h(b.c) + b.z).join('');
export const isRocket = s => typeof s === 'string' && RE.test(s);
export const lasts = s => RISE + (parse(s).b.length - 1) * GAP + 2.1;
const blue = b => b.c >= 5 && b.c <= 7, green = b => b.c >= 8 && b.c <= 10, red = b => b.c === 3, warm = b => b.c === 1 || b.c === 2;
// Orders. Each is something somebody would like to see up there, and pays with a shell in a new shape.
export const ORDERS = [
  { who: 'Tam', look: 'Tam, aged seven', text: 'A star! A big one! A big RED one!', want: 'A big red star', ok: b => b.some(q => q.s === 3 && red(q) && q.z === 2), gives: 7, thanks: 'AGAIN! Do it again! Do it AGAIN!' },
  { who: 'Sister Anse', text: 'One thing, blue, that comes down slowly. I would like to watch all of it.', want: 'One blue willow and nothing after it', ok: b => b.length === 1 && b[0].s === 2 && blue(b[0]), gives: 12, thanks: 'Thank you. I counted to nine before it touched the water.' },
  { who: 'Pell', text: 'Green and then red, so the boats know which side to come in.', want: 'Something green, then something red', ok: b => b.length > 1 && green(b[0]) && red(b[1]), gives: 11, thanks: 'That is starboard and that is port. You would be surprised who asks.' },
  { who: 'Odile', text: 'Three colours, one after another. If I am looking up for free, I want variety.', want: 'Three bursts in three colours', ok: b => b.length === 3 && new Set(b.map(q => q.c)).size === 3, gives: 4, thanks: 'I would have charged for that. Remember I said so.' },
  { who: 'Wick', text: 'White. Then white again, smaller. The way a lamp goes when you turn it down.', want: 'White, then white and smaller', ok: b => b.length > 1 && !b[0].c && !b[1].c && b[1].z < b[0].z, gives: 6, thanks: 'Yes. That is how it goes. You have been watching.' },
  { who: 'Marn', text: 'A palm tree. Orange. There is one on the wallpaper at the lodging house and I cannot stop thinking about it.', want: 'An orange or gold palm', ok: b => b.some(q => q.s === 4 && warm(q)), gives: 9, thanks: 'I could build that. I could not make it fall off like that, though.' },
  { who: 'Winkle', text: 'Something that crackles. As big as you have got. I want it in my teeth.', want: 'A big crackle', ok: b => b.some(q => q.s === 7 && q.z === 2), gives: 8, thanks: 'I felt that in the penny machines. They paid out.' },
  { who: 'Constable Tench', text: 'A blue light going round. For official reasons.', want: 'A blue spiral', ok: b => b.some(q => q.s === 6 && blue(q)), gives: 13, thanks: 'Three people stopped walking and one gave himself up.' },
  { who: 'Corrie', look: 'Corrie, home at last', text: 'An anchor. And then a ring round it, for coming home.', want: 'An anchor, then a ring', ok: b => b.length > 1 && b[0].s === 11 && b[1].s === 0, gives: 5, thanks: 'I saw one like it from very far out, once. I thought it was a star.' },
  { who: 'Oona', text: 'A moon with a small star beside it. It was like that the night I learned to cook.', want: 'A moon, and a small star', ok: b => b.some(q => q.s === 12) && b.some(q => q.s === 3 && !q.z), gives: 10, thanks: 'Just so. The soup was terrible that night. The sky was very good.' },
  { who: 'Mr Bray', text: 'Crab, crackle, fish. In that order. It is a story.', want: 'A crab, a crackle, then a fish', ok: b => b.map(q => q.s).join() === '8,7,9', gives: 14, thanks: 'And the fish got away! I have been telling it for years. Nobody could see it.' },
  { who: 'Mrs Dray', text: 'Hearts, dear. Three. Pink. Each a little smaller than the last. He will know.', want: 'Three pink hearts, big to small', ok: b => b.length === 3 && b.every((q, i) => q.s === 5 && q.c === 4 && q.z === 2 - i), gives: 15, thanks: 'There. He always said he would send me a whale. Now you can.' },
];
// Which shapes an order asks for that have to be earned first.
export const NEEDS = [[], [], [], [], [], [4], [7], [6], [11], [12], [8, 7, 9], [5]];
export const sparksOpen = ch => (ch.quests?.length || 0) >= SPARK_AFTER;
export const fresh = () => ({ d: [...START], o: 0, s: '0'.repeat(BEATS), on: 1, n: 0 });
export const safeSparks = r => { if (!r || typeof r !== 'object') return undefined; const o = Math.max(0, r.o | 0) & (1 << ORDERS.length) - 1, l = { o }; return { d: START.map((q, i) => isRocket(r.d?.[i]) && parse(r.d[i]).b.every(b => owned(l, b.s)) ? r.d[i] : q), o, s: isShow(r.s) ? r.s : '0'.repeat(BEATS), on: r.on ? 1 : 0, n: Math.max(0, Math.min(99999, r.n | 0)) }; };
export const isShow = s => typeof s === 'string' && s.length === BEATS && /^[0-7]+$/.test(s);
export const owned = (p, s) => s < FIRST || ORDERS.some((o, i) => o.gives === s && p.o >> i & 1);
export const sparksOf = ch => ch.sparks ||= fresh();
export const waiting = p => ORDERS.map((o, i) => i).filter(i => !(p.o >> i & 1) && NEEDS[i].every(s => owned(p, s)));
export const doneCount = p => ORDERS.filter((_, i) => p.o >> i & 1).length;
// Whether a rocket is what somebody was waiting for. Comes back with the order and what it paid, or nothing.
export function judge(ch, i, code) { const p = sparksOf(ch), o = ORDERS[i]; if (!o || !waiting(p).includes(i) || !isRocket(code) || !o.ok(parse(code).b)) return null; p.o |= 1 << i; const salt = 40 + ch.lvl * 14; ch.salt += salt; return { o, salt, all: doneCount(p) === ORDERS.length }; }
// A show somebody can start from: a beat, an answer, and everything at the end.
export const EXAMPLES = ['100010001000300020027007', '102410241024777700007007', '100200400200100200400707', '500050002000500070000777'];
export const inShow = s => [...s].reduce((n, q) => n + (q & 1) + (q >> 1 & 1) + (q >> 2 & 1), 0);
const spot = (row, beat) => [(row - 1) * 112 + (beat * 37 % 44 - 22), -215 - (beat * 53 % 70)];
export const up = (w, code, dx = 0, dy = -240) => { w.fx.push({ t: 'spark', code, dx, dy }); };
export function playShow(w, d, s) { const z = w.zone.id; w.showUntil = w.time + BEATS * BEAT + 2; [...s].forEach((q, b) => { for (let r = 0; r < ROWS; r++) if (q >> r & 1) w.after(.3 + b * BEAT, () => { if (w.zone.id === z) up(w, d[r], ...spot(r, b)); }); }); }
export function putOn(w) { const p = sparksOf(w.ch); if (!w.zone.def.town || !inShow(p.s) || w.showUntil > w.time) return false; p.n++; playShow(w, p.d, p.s); w.send(['sk', p.s, ...p.d]); return true; }
export function lightOne(w, i) { const p = sparksOf(w.ch); up(w, p.d[i]); w.send(['sk', '', p.d[i]]); }
// Over a beaten boss: all three, one after another.
export function overBoss(w) { const p = w.ch.sparks; if (!p?.on || w.me.dead) return; three(w, p.d, 0); w.send(['sk', 'boss', ...p.d]); }
const three = (w, d, off) => { const z = w.zone.id; d.forEach((q, i) => w.after(.9 + off + i * .8, () => { if (w.zone.id === z) up(w, q, [-70, 74, 0][i], -205 - i * 26); })); };
export function sparkHeard(w, m) { const [, how, ...d] = m; if (!d.length || !d.every(isRocket)) return; if (!how) up(w, d[0], 60, -260); else if (d.length !== 3) return; else if (how === 'boss') three(w, d, .4); else if (isShow(how) && w.zone.def.town && !(w.showUntil > w.time)) { playShow(w, d, how); w.say('Somebody is putting on a show', 'good'); } }
