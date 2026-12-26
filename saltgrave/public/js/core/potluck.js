// Pot Luck: five creatures in five pots. You buy them, feed them, put them in a line, and then they see to it themselves.
// No clock and no aim: everything here is sums, so that a line of yours can go and fight somebody who is asleep.
import { Rng, clamp } from './rng.js';
export const POTS = 5, COINS = 10, COST = 3, HEARTS = 4, WINS = 7, POTS_AFTER = 2, TIERS = [1, 3, 5, 7, 9], MAXED = 50;
const c = (tier, a, h, when, f, say) => ({ tier, a, h, when, f, say });
/** Who can be had. `say` is what they do, with the number for each level in brackets. */
export const BEASTS = {
  rat: c(1, 2, 2, 'faint', (g, m, n) => g.boost(g.any(m, 1), 2 * n, n), 'Goes down: a friend gets [2|4|6] attack and [1|2|3] health'),
  crab: c(1, 1, 4, 'buy', (g, m, n) => g.boost(g.any(m, 2), 0, n), 'Bought: two friends get [1|2|3] health'),
  gull: c(1, 3, 1, 'sell', (g, m, n) => g.earn(n), 'Sold: worth [1|2|3] extra'),
  frog: c(1, 1, 3, 'start', (g, m, n) => g.sting(m, 'any', n + 1), 'Before the fight: [2|3|4] damage to somebody'),
  candy: c(1, 2, 1, 'faint', (g, m, n) => g.call(m, 'fry', n, n + 1), 'Goes down: leaves a cinder fry of [1/2|2/3|3/4]'),
  hedgehog: c(2, 3, 2, 'faint', (g, m, n) => g.sting(m, 'all', 2 * n), 'Goes down: [2|4|6] damage to everybody, friends too'),
  jelly: c(2, 2, 4, 'hurt', (g, m, n) => g.sting(m, 'any', n + 1), 'Hurt: [2|3|4] damage to somebody'),
  bellhop: c(2, 2, 3, 'dusk', (g, m, n) => g.boost(g.ahead(m), n, n), 'End of the day: the friend in front gets [1/1|2/2|3/3]'),
  wasp: c(2, 2, 3, 'behind', (g, m, n) => g.boost([m], n, n), 'The friend in front strikes: gets [1/1|2/2|3/3]'),
  teapot: c(2, 1, 4, 'faint', (g, m, n) => g.boost(g.any(m, 9), n, n), 'Goes down: every friend gets [1/1|2/2|3/3]'),
  shellback: c(3, 2, 6, 'start', (g, m, n) => g.shell(g.after(m, n)), 'Before the fight: a shell for the [one|two|three] behind'),
  heron: c(3, 4, 3, 'start', (g, m, n) => g.sting(m, 'weak', 4 * n), 'Before the fight: [4|8|12] damage to the weakest of them'),
  scarecrow: c(3, 3, 5, 'loss', (g, m, n) => g.boost([m], 2 * n, n), 'A friend goes down: gets [2/1|4/2|6/3]'),
  castle: c(3, 2, 4, 'faint', (g, m, n) => { g.call(m, 'crab', 2 * n, 2 * n); g.call(m, 'crab', 2 * n, 2 * n); }, 'Goes down: leaves two crabs of [2/2|4/4|6/6]'),
  clerk: c(3, 3, 4, 'dawn', (g, m, n) => g.earn(n), 'Morning: [1|2|3] more to spend'),
  stoker: c(4, 4, 5, 'behind', (g, m, n) => g.sting(m, 'any', 3 * n), 'The friend in front strikes: [3|6|9] damage to somebody'),
  goat: c(4, 5, 6, 'strike', (g, m, n) => g.sting(m, 'second', 4 * n), 'Strikes: [4|8|12] damage to the one behind as well'),
  horse: c(4, 5, 4, 'summon', (g, m, n, o) => g.boost([o], 3 * n, 2 * n), 'Somebody new turns up: they get [3/2|6/4|9/6]'),
  toadstool: c(4, 3, 5, 'faint', (g, m, n) => { const l = g.after(m, n + 1); g.shell(l); g.boost(l, 2 * n, 0); }, 'Goes down: a shell and [2|4|6] attack for the [two|three|four] behind'),
  fox: c(4, 4, 6, 'start', (g, m, n) => g.tire(m, n / 4), 'Before the fight: the biggest of them loses [a quarter|half|three quarters] of its health'),
  clock: c(5, 5, 7, 'dusk', (g, m, n) => g.boost(g.any(m, 9), n, n), 'End of the day: every friend gets [1/1|2/2|3/3]'),
  boiler: c(5, 6, 5, 'faint', (g, m, n) => { for (let i = 0; i < 3; i++) g.sting(m, 'any', 6 * n); }, 'Goes down: [6|12|18] damage, three times'),
  siren: c(5, 5, 7, 'start', (g, m, n) => { g.sting(m, 'front', 5 * n); g.sting(m, 'last', 5 * n); }, 'Before the fight: [5|10|15] damage to the first and the last'),
  pianocrab: c(5, 5, 10, 'skin', null, 'Every blow does [3|6|9] less'),
  loopworm: c(5, 8, 8, 'loss', (g, m, n) => g.sting(m, 'front', 5 * n), 'A friend goes down: [5|10|15] damage to the first of them'),
};
export const FOODS = {
  chips: { tier: 1, name: 'A bag of chips', say: '1 attack and 1 health, for good', one: m => { up(m, 1, 1); } },
  oil: { tier: 2, name: 'Lamp oil', say: 'Goes down: leaves a light of 1/1', one: m => { m.p = 'oil'; } },
  oilskin: { tier: 2, name: 'Oilskin', say: 'Every blow does 2 less', one: m => { m.p = 'oilskin'; } },
  stew: { tier: 3, name: 'Fish stew', say: 'Everybody in line gets 1 health, and this one 2 attack', one: (m, g) => { up(m, 2, 0); for (const o of g.team) up(o, 0, 1); } },
  cake: { tier: 4, name: 'A whole cake', say: '3 attack and 3 health, for good', one: m => { up(m, 3, 3); } },
  shell: { tier: 4, name: 'A borrowed shell', say: 'The first blow of every fight does nothing', one: m => { m.p = 'shell'; } },
};
export const LEFT = { fry: 1, wisp: 1, crab: 1 }; // who may turn up in a fight without being bought
const up = (m, a, h) => { m.a = clamp(m.a + a, 0, MAXED); m.h = clamp(m.h + h, 1, MAXED); };
export const levelOf = x => x >= 5 ? 3 : x >= 2 ? 2 : 1, tierAt = round => TIERS.filter(t => round >= t).length, slots = round => round < 4 ? 3 : round < 7 ? 4 : 5, foods = round => round < 3 ? 1 : 2;
/** What it does at this level, with the number picked out. */
export const sayOf = (k, lv = 1) => BEASTS[k].say.replace(/\[([^\]]+)\]/g, (_, s) => s.split('|')[lv - 1]);
const slim = m => m && { k: m.k, a: m.a, h: m.h, ...(m.kept ? { kept: 1 } : {}) }, fresh = k => ({ k, a: BEASTS[k].a, h: BEASTS[k].h, x: 0 });

/** One go at it, from the first morning to the seventh win or the last heart. */
export class Luck {
  constructor(seed = Math.random() * 1e9 | 0) { this.seed = seed; this.rng = new Rng('luck' + seed); this.round = 0; this.hearts = HEARTS; this.wins = 0; this.team = []; this.shop = []; this.larder = []; this.coins = 0; this.log = []; this.dawn(); }
  get over() { return this.wins >= WINS ? 'won' : this.hearts <= 0 ? 'lost' : ''; }
  dawn() { this.round++; this.coins = COINS; for (const m of this.team) this.tell(m, 'dawn'); this.fill(); }
  fill() { const T = tierAt(this.round), l = Object.keys(BEASTS).filter(k => BEASTS[k].tier <= T), f = Object.keys(FOODS).filter(k => FOODS[k].tier <= T), old = this.shop.filter(s => s?.kept), was = this.larder.filter(s => s?.kept); this.shop = Array.from({ length: slots(this.round) }, (_, i) => old[i] || { ...fresh(this.rng.pick(l)) }); this.larder = Array.from({ length: foods(this.round) }, (_, i) => was[i] || { k: this.rng.pick(f) }); }
  tell(m, when, o) { const B = BEASTS[m.k]; if (B.when === when) B.f(new Hands(this, m), m, levelOf(m.x), o); }
  roll() { if (this.coins < 1 || this.over) return false; this.coins--; this.fill(); return true; }
  keep(food, i) { const s = (food ? this.larder : this.shop)[i]; if (!s) return false; if (s.kept) delete s.kept; else s.kept = 1; return true; }
  /** Buy into a pot: an empty one, or on top of one of the same. */
  buy(i, at) { const s = this.shop[i]; if (!s || this.coins < COST || this.over) return false; const o = this.team[at]; if (o) { if (o.k !== s.k || o.x >= 5) return false; this.coins -= COST; this.shop[i] = null; this.join(o, s); this.tell(o, 'buy'); return true; } if (this.team.length >= POTS) return false; this.coins -= COST; this.shop[i] = null; const m = { k: s.k, a: s.a, h: s.h, x: 0 }; this.team.splice(Math.min(at ?? POTS, this.team.length), 0, m); this.tell(m, 'buy'); return true; }
  join(o, s) { o.a = Math.min(MAXED, Math.max(o.a, s.a) + 1); o.h = Math.min(MAXED, Math.max(o.h, s.h) + 1); o.x = Math.min(5, o.x + (s.x || 0) + 1); if (!o.p && s.p) o.p = s.p; }
  feed(i, at) { const s = this.larder[i], m = this.team[at]; if (!s || !m || this.coins < COST || this.over) return false; this.coins -= COST; this.larder[i] = null; FOODS[s.k].one(m, this); return true; }
  sell(at) { const m = this.team[at]; if (!m || this.over) return false; this.team.splice(at, 1); this.coins += levelOf(m.x); this.tell(m, 'sell'); return true; }
  /** Pick one up and put it down somewhere else. On top of one like it, the two become one. */
  move(from, to) { const m = this.team[from], o = this.team[to]; if (!m || from === to || this.over) return false; if (o && o.k === m.k && o.x < 5 && m.x < 5) { this.join(o, m); this.team.splice(from, 1); return true; } this.team.splice(from, 1); this.team.splice(Math.min(to, this.team.length), 0, m); return true; }
  /** Small enough to keep with a character, and back again. */
  pack() { const o = { s: this.seed, r: this.rng.s, d: this.round, h: this.hearts, w: this.wins, c: this.coins, t: this.team, p: this.shop.map(slim), l: this.larder }; return JSON.parse(JSON.stringify(o)); }
  static from(v) {
    if (!v || typeof v !== 'object') return null; const int = (q, lo, hi) => clamp(Math.floor(+q) || 0, lo, hi), g = new Luck(int(v.s, 0, 1e9)), one = m => m && safeLine([m])?.[0] || null, had = (l, n) => Array.from({ length: n }, (_, i) => Array.isArray(l) ? l[i] : null);
    g.round = int(v.d, 1, 99); g.hearts = int(v.h, 1, HEARTS); g.wins = int(v.w, 0, WINS - 1); g.coins = int(v.c, 0, 40); g.rng.s = int(v.r, 0, 0xffffffff) >>> 0; g.team = had(v.t, POTS).map(one).filter(Boolean); g.shop = had(v.p, slots(g.round)).map(m => { const o = one(m); return o && { ...fresh(o.k), ...(m.kept ? { kept: 1 } : {}) }; }); g.larder = had(v.l, foods(g.round)).map(f => f && Object.hasOwn(FOODS, f.k) ? { k: f.k, ...(f.kept ? { kept: 1 } : {}) } : null); return g;
  }
  dusk() { for (const m of [...this.team]) this.tell(m, 'dusk'); return this.team.map(m => ({ ...m })); }
  /** What came of it. */
  after(won) { this.log.push(won); if (won > 0) this.wins++; else if (won < 0) this.hearts--; if (!this.over) this.dawn(); return this.over; }
}
/** What a creature may do while the pots are still on the pier. */
class Hands {
  constructor(g, m) { this.g = g; this.m = m; }
  any(m, n) { const l = this.g.team.filter(o => o !== m); return n > l.length ? l : [...l].sort(() => this.g.rng.next() - .5).slice(0, n); }
  ahead(m) { const i = this.g.team.indexOf(m); return i > 0 ? [this.g.team[i - 1]] : []; }
  boost(l, a, h) { for (const m of l) up(m, a, h); } earn(n) { this.g.coins += n; }
}
/** The fight. It gives back every moment of it, for somebody to draw, and who had it: 1 the first line, -1 the second, 0 nobody. */
export function fight(A, B, seed = 1) {
  const rng = new Rng('pots' + seed), T = [A, B].map((l, s) => l.slice(0, POTS).map((m, i) => ({ ...m, id: s * 100 + i, s, max: m.h }))), out = []; let next = 10, busy = 0; const queue = [];
  const snap = (k, fx = []) => { out.push({ k, t: T.map(l => l.map(m => ({ id: m.id, k: m.k, a: m.a, h: Math.max(0, m.h), x: m.x, p: m.p }))), fx }); }, lv = m => levelOf(m.x || 0), alive = s => T[s].filter(m => m.h > 0);
  const H = {
    any: (m, n) => { const l = alive(m.s).filter(o => o !== m); return n > l.length ? l : [...l].sort(() => rng.next() - .5).slice(0, n); }, after: (m, n) => { const i = T[m.s].indexOf(m); return T[m.s].slice(i + 1).filter(o => o.h > 0).slice(0, n); }, ahead: () => [], earn: () => {},
    boost: (l, a, h) => { l = l.filter(o => o.h > 0); for (const o of l) up(o, a, h); if (l.length) snap('boost', l.map(o => ({ to: o.id, a, h }))); },
    shell: l => { for (const o of l) o.p = 'shell'; if (l.length) snap('shell', l.map(o => ({ to: o.id }))); },
    tire: (m, k) => { const l = alive(1 - m.s).sort((a, b) => b.h - a.h || a.id - b.id); if (l[0]) { const n = Math.floor(l[0].h * k); l[0].h -= n; snap('sting', [{ from: m.id, to: l[0].id, n }]); } },
    sting: (m, who, n) => { const foe = alive(1 - m.s); const l = who === 'all' ? [...alive(m.s), ...foe].filter(o => o !== m) : who === 'any' ? foe.length ? [rng.pick(foe)] : [] : who === 'weak' ? [...foe].sort((a, b) => a.h - b.h || a.id - b.id).slice(0, 1) : who === 'front' ? foe.slice(0, 1) : who === 'last' ? foe.slice(-1) : foe.filter(o => o !== T[1 - m.s][0]).slice(0, 1); if (!l.length) return; const fx = l.map(o => ({ from: m.id, to: o.id, n: hurt(o, n) })); snap('sting', fx); bury(); },
    call: (m, k, a, h) => { const l = T[m.s]; if (l.filter(o => o.h > 0).length >= POTS) return; const o = { k, a, h, x: 0, s: m.s, id: m.s * 100 + next++, max: h }; l.splice(Math.max(0, l.indexOf(m)) + 1, 0, o); snap('call', [{ to: o.id }]); for (const f of alive(m.s)) if (f !== o && BEASTS[f.k]?.when === 'summon') BEASTS[f.k].f(H, f, lv(f), o); },
  };
  const tell = (m, when) => { const Q = BEASTS[m.k]; if (Q?.when === when) Q.f(H, m, lv(m)); };
  function hurt(o, n) { if (n > 0 && o.p === 'shell') { o.p = null; return 0; } const less = (o.p === 'oilskin' ? 2 : 0) + (o.k === 'pianocrab' ? 3 * lv(o) : 0); n = n > 0 ? Math.max(1, n - less) : 0; o.h -= n; if (n && o.h > 0) queue.push(() => { if (o.h > 0) tell(o, 'hurt'); }); return n; }
  /** Those who have gone down leave the line, and whatever that sets off happens now. */
  function bury() { if (busy++ > 60) { busy--; return; } for (let k = 0; k < 40; k++) { const m = [...T[0], ...T[1]].find(o => o.h <= 0 && !o.gone); if (m) { m.gone = true; tell(m, 'faint'); if (m.p === 'oil') H.call(m, 'wisp', 1, 1); for (const f of alive(m.s)) tell(f, 'loss'); continue; } const q = queue.shift(); if (!q) break; q(); } busy--; }
  const clear = () => { for (const s of [0, 1]) if (T[s].some(m => m.h <= 0)) T[s] = T[s].filter(m => m.h > 0 || !m.gone); };
  snap('meet'); for (const m of [...T[0], ...T[1]].sort((a, b) => b.a - a.a || a.id - b.id)) if (m.h > 0) tell(m, 'start'); bury(); clear();
  for (let turn = 0; turn < 80 && T[0].length && T[1].length; turn++) { const [a, b] = [T[0][0], T[1][0]], na = hurt(b, a.a), nb = hurt(a, b.a); snap('clash', [{ from: a.id, to: b.id, n: na }, { from: b.id, to: a.id, n: nb }]); for (const m of [a, b]) { tell(m, 'strike'); const n = T[m.s][T[m.s].indexOf(m) + 1]; if (n && n.h > 0) tell(n, 'behind'); } bury(); clear(); snap('step'); }
  const w = T[0].length && !T[1].length ? 1 : T[1].length && !T[0].length ? -1 : 0; snap('end'); return { won: w, frames: out };
}
/** Somebody who knows roughly what they are doing: used for the harbour's own lines, and to see how hard it all is. */
export function shopping(g, skill = .7) {
  const r = g.rng, worth = m => m.a + m.h + levelOf(m.x || 0) * 3 + BEASTS[m.k].tier * 1.5; for (let n = 0; n < 40 && g.coins >= 1; n++) {
    if (g.coins >= COST) { const same = g.shop.findIndex(s => s && g.team.some(m => m.k === s.k && m.x < 5)); if (same >= 0 && r.next() < .4 + skill * .6) { g.buy(same, g.team.findIndex(m => m.k === g.shop[same].k && m.x < 5)); continue; } const l = g.shop.map((s, i) => [s ? worth(s) + r.next() * 8 * (1 - skill) : -1, i]).sort((a, b) => b[0] - a[0])[0]; if (l[0] > 0) { if (g.team.length < POTS) { g.buy(l[1], r.next() < .5 ? 0 : POTS); continue; } const low = g.team.map((m, i) => [worth(m), i]).sort((a, b) => a[0] - b[0])[0]; if (l[0] > low[0] + 2 && r.next() < skill) { g.sell(low[1]); g.buy(l[1], POTS); continue; } } const f = g.larder.findIndex(Boolean); if (f >= 0 && g.team.length && r.next() < .4 + skill * .5) { const k = g.larder[f].k, at = g.team.map((m, i) => [worth(m) - (m.p && FOODS[k].tier > 1 && 'oiloilskinshell'.includes(k) ? 50 : 0), i]).sort((a, b) => b[0] - a[0])[0][1]; g.feed(f, at); continue; } }
    if (!g.roll()) break; }
  if (skill > .4) g.team.sort((a, b) => (BEASTS[b.k].when === 'behind' || BEASTS[b.k].when === 'dusk' ? -9 : 0) - (BEASTS[a.k].when === 'behind' || BEASTS[a.k].when === 'dusk' ? -9 : 0) || b.h - a.h);
}
/** One of the harbour's own lines for this round. */
export function harbourLine(round, seed, skill = round < 4 ? .3 : round < 7 ? .5 : .75) { const g = new Luck('h' + seed); while (g.round < round) { shopping(g, skill); g.dusk(); g.dawn(); } shopping(g, skill); const l = g.dusk(); return round < 4 ? l.slice(0, round + 1) : l; }
/** A line from anywhere: only creatures there are, and nothing bigger than there can be. */
export function safeLine(l) { if (!Array.isArray(l) || !l.length || l.length > POTS) return null; const out = l.map(m => m && Object.hasOwn(BEASTS, m.k) && [m.a, m.h].every(Number.isFinite) ? { k: m.k, a: clamp(Math.floor(m.a), 0, MAXED), h: clamp(Math.floor(m.h), 1, MAXED), x: clamp(Math.floor(+m.x) || 0, 0, 5), ...(['oil', 'oilskin', 'shell'].includes(m.p) ? { p: m.p } : {}) } : null); return out.every(Boolean) ? out : null; }
export function safeLuck(v) { if (!v || typeof v !== 'object') return undefined; const int = (q, hi) => clamp(Math.floor(+q) || 0, 0, hi), o = { n: int(v.n, 99999), w: int(v.w, 99999), b: int(v.b, WINS), m: Object.keys(BEASTS).filter(k => Array.isArray(v.m) && v.m.includes(k)) }; o.w = Math.min(o.w, o.n); const go = Luck.from(v.go); if (go && v.go) o.go = go.pack(); return o.n || o.m.length || o.go ? o : undefined; }
/** What somebody has left out for others to meet: a line for each day they got to. */
export function safePots(v) { const l = {}; for (let d = 1; d <= 20; d++) { const q = safeLine(v?.l?.[d]); if (q) l[d] = q; } return Object.keys(l).length ? l : null; }
/** Salt for a go, by how far it got. */
export const purse = (lvl, wins) => Math.round((20 + lvl * 6) * wins * (wins >= WINS ? 1.5 : 1));
