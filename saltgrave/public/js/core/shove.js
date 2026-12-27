// Shove Off: a game for two on a raft. Six crabs each. Move one a step, any way. Whatever is in the way is shoved along, and whatever is
// behind that, and off the edge if it comes to it. Three of theirs in the water and you have won. Every so often the edge of the raft
// goes under, with anybody on it. Everything can be seen by both, and a whole game is its list of moves, so it can be played by post.
export const N = 6, CELLS = N * N, NEED = 3, SINKS = [16, 26], LONGEST = 40, DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]], START = '.bbbb...bb......' + '....' + '......aa...aaaa.';
const ring = i => { const x = i % N, y = i / N | 0; return Math.min(x, y, N - 1 - x, N - 1 - y); }, RING = Array.from({ length: CELLS }, (_, i) => ring(i));
/** How many rings of the raft have gone under after so many moves. */
export const sunk = n => SINKS.filter(s => n >= s).length; export const nextSink = n => { const s = SINKS.find(s => s > n); return s ? s - n : 0; };
export const start = () => ({ b: [...START], n: 0, lost: { a: 0, b: 0 }, last: '' });
export const turn = s => s.n % 2 ? 'b' : 'a', other = p => p === 'a' ? 'b' : 'a';
/** Who has won: a, b, = for neither, or nothing yet. */
export function over(s) { const a = s.lost.a >= NEED, b = s.lost.b >= NEED; if (a && b) return s.lost.a === s.lost.b ? '=' : s.lost.a > s.lost.b ? 'b' : 'a'; if (a) return 'b'; if (b) return 'a'; return s.n >= LONGEST ? s.lost.a === s.lost.b ? '=' : s.lost.a > s.lost.b ? 'b' : 'a' : ''; }
export const code = (i, d) => i.toString(36) + d, read = m => typeof m === 'string' && /^[0-9a-z][0-7]$/.test(m) && parseInt(m[0], 36) < CELLS ? [parseInt(m[0], 36), +m[1]] : null;
const step = (i, d) => { const x = i % N + DIRS[d][0], y = (i / N | 0) + DIRS[d][1]; return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; }, back = (i, d) => step(i, (d + 4) % 8);
/** The cells a move pushes, nearest first, and whether the last of them goes over the side. */
export function line(s, i, d) { const deep = sunk(s.n), out = [i]; let j = step(i, d); while (j >= 0 && RING[j] >= deep && s.b[j] !== '.') { out.push(j); j = step(j, d); } return { cells: out, to: j >= 0 && RING[j] >= deep ? j : -1 }; }
export function can(s, m) {
  const r = read(m); if (!r || over(s)) return false; const [i, d] = r, me = turn(s); if (s.b[i] !== me) return false; const l = line(s, i, d); if (l.to < 0 && l.cells.length === 1) return false; // nobody jumps
  if (l.to < 0 && s.b[l.cells.at(-1)] === me) return false; // nor pushes a friend in
  if (l.cells.length > 1 && s.last) { const [pi, pd] = read(s.last); if (s.shoved && d === (pd + 4) % 8 && l.cells.includes(step(pi, pd))) return false; } return true; // and a shove is not simply shoved back
}
export function play(s, m) {
  const [i, d] = read(m), l = line(s, i, d), b = [...s.b], lost = { ...s.lost }, fell = []; if (l.to < 0) { const j = l.cells.at(-1); lost[b[j]]++; fell.push([j, b[j], d]); b[j] = '.'; } const go = l.to < 0 ? l.cells.slice(0, -1) : l.cells; for (let k = go.length - 1; k >= 0; k--) { b[step(go[k], d)] = b[go[k]]; b[go[k]] = '.'; }
  const n = s.n + 1, was = sunk(s.n), deep = sunk(n); if (deep > was) for (let j = 0; j < CELLS; j++) if (RING[j] < deep && b[j] !== '.') { lost[b[j]]++; fell.push([j, b[j], -1]); b[j] = '.'; } return { b, n, lost, last: m, shoved: l.cells.length > 1, fell, moved: go, d };
}
export function moves(s) { const out = [], me = turn(s); for (let i = 0; i < CELLS; i++) if (s.b[i] === me) for (let d = 0; d < 8; d++) { const m = code(i, d); if (can(s, m)) out.push(m); } return out; }
/** A whole game from its moves, or null if somebody made one up. */
export function replay(list) { let s = start(); for (const m of Array.isArray(list) ? list : []) { if (!can(s, m)) return null; s = play(s, m); } return s; }
/** Nobody can move at all: whoever is stuck has lost. */
export const stuck = s => !over(s) && !moves(s).length; export const result = s => over(s) || (stuck(s) ? other(turn(s)) : '');
// ---------- somebody to play against ----------
const worth = (s, me) => { const him = other(me), deep = sunk(s.n), soon = SINKS.find(q => q > s.n), left = soon ? soon - s.n : 99; let v = (s.lost[him] - s.lost[me]) * 100; if (s.lost[him] >= NEED) v += 1e4; if (s.lost[me] >= NEED) v -= 1e4; for (let i = 0; i < CELLS; i++) if (s.b[i] !== '.') { const r = RING[i] - deep, w = (r === 0 ? -9 - (left < 5 ? (6 - left) * 9 : 0) : r === 1 ? 2 : 5); v += s.b[i] === me ? w : -w; } return v; };
function look(s, depth, lo, hi, me) { const e = over(s); if (e) return e === '=' ? 0 : e === me ? 2e4 - s.n : s.n - 2e4; if (!depth) return worth(s, me); const l = moves(s), mine = turn(s) === me; if (!l.length) return mine ? s.n - 2e4 : 2e4 - s.n; const next = l.map(m => play(s, m)).sort((x, y) => y.fell.length - x.fell.length); let best = mine ? -Infinity : Infinity; for (const q of next) { const v = look(q, depth - 1, lo, hi, me); if (mine) { best = Math.max(best, v); lo = Math.max(lo, v); } else { best = Math.min(best, v); hi = Math.min(hi, v); } if (lo >= hi) break; } return best; }
/** depth: how far ahead they look. slip: how often they just do something. */
export function think(s, depth, slip = 0, rnd = Math.random) { const l = moves(s), me = turn(s); if (!l.length) return null; if (rnd() < slip) return l[rnd() * l.length | 0]; let best = -Infinity, out = []; for (const m of l) { const v = look(play(s, m), depth - 1, best - 3, Infinity, me) ; if (v > best + 2) { best = v; out = [m]; } else if (v >= best - 2) { out.push(m); best = Math.max(best, v); } } return out[rnd() * out.length | 0]; }
export const FOLK = [
  { k: 'tam', name: 'Tam', sub: 'Has only just been told the rules', depth: 1, slip: .4, hi: 'I am red. I want to be red. Can I be red?', in: ['He was old anyway.', 'That one was called Gerald.', 'You did that on PURPOSE.'], win: 'I won! Did I win? I WON!', lose: 'Again. Again. Again!' },
  { k: 'odile', name: 'Odile', sub: 'Plays while she serves', depth: 1, slip: .1, hi: 'Mind the soup. Your go.', in: ['He can swim. They all can. They are crabs.', 'Hm. I was going to move him.', 'That will be one in the soup.'], win: 'And that is lunch.', lose: 'You have been practising. Eat something.' },
  { k: 'winkle', name: 'Winkle', sub: 'Talks to every one of them first', depth: 2, slip: .14, hi: 'I have told them it is only a game. They are not so sure.', in: ['He says you have cold hands.', 'Oh. He was the brave one.', 'They saw that. They all saw that.'], win: 'They would like to say sorry. I told them not to.', lose: 'They say good game. Most of them say it from the water.' },
  { k: 'anse', name: 'Sister Anse', sub: 'Prays, then shoves', depth: 2, slip: 0, hi: 'I shall be merciful. That was a joke, dear.', in: ['Into the arms of the deep.', 'He was not a regular at chapel.', 'One forgives. One also remembers.'], win: 'Pride, dear. It goes just before.', lose: 'A lesson for me. I shall not say what lesson.' },
  { k: 'tench', name: 'Constable Tench', sub: 'Has never been known to hurry', depth: 3, slip: 0, hi: 'I shall be writing this down.', in: ['Noted.', 'I saw that coming. I let it come.', 'That is an offence in some harbours.'], win: 'Move along, please. Nothing to see here.', lose: 'I have closed the book. I should like it if you did not mention it.' },
];
export const PAY = [60, 90, 140, 200, 320];
const day = (now = new Date()) => `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
export function safeShove(v) { if (!v || typeof v !== 'object') return undefined; const n = x => Math.max(0, Math.min(99999, Math.floor(+x) || 0)), w = {}; for (const f of FOLK) if (n(v.w?.[f.k])) w[f.k] = n(v.w[f.k]); return { n: n(v.n), w, f: n(v.f), g: n(v.g), d: typeof v.d === 'string' ? v.d.slice(0, 10) : '', paid: (Array.isArray(v.paid) ? v.paid : []).filter(k => FOLK.some(f => f.k === k)).slice(0, FOLK.length), ...(n(v.p) ? { p: n(v.p) } : {}), ...(n(v.pd) ? { pd: n(v.pd) } : {}) }; }
/** A game with one of them is over. Says what it paid: well the first time, and a little once a day after that. */
export function settle(ch, k, won, lvl = ch.lvl) { const q = ch.shove ||= safeShove({}), i = FOLK.findIndex(f => f.k === k); q.n++; if (i < 0) { q.g++; if (won) q.f++; return 0; } if (!won) return 0; const first = !q.w[k], t = day(); q.w[k] = (q.w[k] || 0) + 1; if (q.d !== t) { q.d = t; q.paid = []; } if (q.paid.includes(k)) return 0; q.paid.push(k); return Math.round(PAY[i] * (first ? 4 : 1) * (1 + lvl / 25)); }
// ---------- by post ----------
export const MOST_GAMES = 8, newId = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
const cut = m => (typeof m === 'string' && m.length <= LONGEST * 2 && m.length % 2 === 0 ? m.match(/../g) || [] : null), nm = v => typeof v === 'string' ? v.replace(/[^\p{L}\p{N} '_-]/gu, '').trim().slice(0, 16) || 'Somebody' : 'Somebody';
/** What travels: { id, m: all the moves run together, a and b: who is who }. */
export function safeGame(v) { if (!v || typeof v !== 'object' || !/^[a-z0-9]{8}$/.test(v.id)) return null; const m = cut(v.m); return m && replay(m) ? { id: v.id, m: v.m, a: nm(v.a), b: nm(v.b) } : null; }
/** Kept here: the same, and which of them I am, and how it is being played. */
export function safeGames(l) { const seen = new Set(), out = []; for (const v of Array.isArray(l) ? l : []) { const g = safeGame(v); if (!g || seen.has(g.id) || out.length >= MOST_GAMES || !['a', 'b'].includes(v.me)) continue; seen.add(g.id); out.push({ ...g, me: v.me, how: FOLK.some(f => f.k === v.how) ? v.how : 'post', at: Number.isFinite(v.at) ? v.at : 0, ...(v.done ? { done: 1 } : {}), ...(v.sent ? { sent: 1 } : {}) }); } return out; }
export const stateOf = g => replay(cut(g.m)), movesOf = g => cut(g.m);
/** A game comes in. new: never seen it. on: it has moved on. old: nothing new in it. odd: it is not how we remember it. */
export function arrive(list, v, my = '') { const g = safeGame(v); if (!g) return { how: 'bad' }; const mine = list.find(q => q.id === g.id); if (!mine) { const me = g.m.length ? turn(stateOf(g)) : 'b'; if (my && g[me] === 'Somebody') g[me] = nm(my); const n = { ...g, me, how: 'post', at: Date.now() }; list.unshift(n); return { how: 'new', g: n }; } if (g.m === mine.m || mine.m.startsWith(g.m)) return { how: 'old', g: mine }; if (!g.m.startsWith(mine.m)) return { how: 'odd', g: mine }; mine.m = g.m; const o = mine.me === 'a' ? 'b' : 'a'; mine[o] = g[o]; mine.at = Date.now(); delete mine.sent; return { how: 'on', g: mine }; }
