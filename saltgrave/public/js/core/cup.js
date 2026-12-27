// The Salt Cup: eight go in, one a day, and whoever loses goes home. You, up to three likenesses your friends sent you, and the usual people. Yours are fought in the ring; the others fight among themselves.
import { Rng, hash } from './rng.js'; import { RUNGS } from './ringed.js';
export const STAGES = ['The first round', 'The semi-final', 'The final']; const PAY = [60, 150, 400];
/** How good whoever you meet is, round by round. */
export const HARD = [{ wits: .5, power: .7 }, { wits: .38, power: .8 }, { wits: .27, power: .92 }];
const day = (now = new Date()) => `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`, MARK = /^(me|[a-z]{3,12}|@[0-9a-z]{1,8})$/;
const strong = k => k[0] === '@' ? 6 : RUNGS.indexOf(k);
/** The draw for a day. s: who is in it, in the order of the board. me is always first, and meets somebody easier to begin with. */
export function drawCup(id, likes = [], d = day()) { const r = new Rng(hash(`cup ${id} ${d}`)), mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = r.next() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; }, in3 = mix(likes).slice(0, 3), all = mix([...in3, ...mix(RUNGS).slice(0, 7 - in3.length)]), easy = all.reduce((a, k, i) => strong(k) < strong(all[a]) ? i : a, 0); return ['me', all.splice(easy, 1)[0], ...all]; }
export const newCup = (id, likes, had) => ({ d: day(), s: drawCup(id, likes), r: 0, o: 0, n: had?.n || 0, m: had?.m || 0, x: hash(`x ${id} ${day()}`) >>> 0 });
/** Today's cup, a new one if the last was another day's. */
export function cupOf(ch, likes = []) { if (ch.cup?.d !== day() || !ch.cup.s.length) ch.cup = newCup(ch.id || ch.name, likes, ch.cup); return ch.cup; }
/** The board: eight, four, two and one. An empty place has not been fought for yet. */
export function board(c) {
  const out = [[...c.s]]; for (let n = 0; n < 3; n++) { const was = out[n], now = []; for (let i = 0; i < was.length; i += 2) { const a = was[i], b = was[i + 1], played = c.o ? true : n < c.r; if (!played || !a || !b) { now.push(null); continue; } if (a === 'me') { now.push(c.r > n ? 'me' : b); continue; } const v = new Rng(c.x + n * 7919 + i * 104729).next(); now.push(v < 1 / (1 + Math.exp((strong(b) - strong(a)) / 3)) ? a : b); } out.push(now); } return out;
}
/** Who you meet next, or null when it is over for you. */
export const nextFoe = c => c.o || c.r > 2 ? null : c.r === 0 ? c.s[1] : board(c)[c.r][1];
/** Your match is over. What it pays, and whether that was the cup. */
export function cupOver(ch, won) { const c = ch.cup; if (!c || c.o || c.r > 2) return { pay: 0 }; if (!won) { c.o = 1; return { pay: 0, out: true }; } const pay = Math.round(PAY[c.r] * (1 + ch.lvl / 25)); c.r++; c.m = Math.max(c.m, c.r); if (c.r > 2) { c.n++; return { pay, cup: true }; } return { pay }; }
export function safeCup(v) { if (!v || typeof v !== 'object') return undefined; const n = (x, m) => Math.max(0, Math.min(m, Math.floor(+x) || 0)), s = Array.isArray(v.s) ? v.s.filter(k => typeof k === 'string' && MARK.test(k) && (k === 'me' || k[0] === '@' || RUNGS.includes(k))) : []; return { d: typeof v.d === 'string' ? v.d.slice(0, 10) : '', s: s.length === 8 && s[0] === 'me' && new Set(s).size === 8 ? s : [], r: n(v.r, 3), o: v.o ? 1 : 0, n: n(v.n, 99999), m: n(v.m, 3), x: n(v.x, 4294967295) }; }
