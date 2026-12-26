// Barnacles, the game they play at the Anchor. Five dice each, under a cup. Somebody says how many of a number there are under all the cups
// together; the next one says more, or says it is a lie. Ones are barnacles and count as anything. Whoever is wrong loses a die.
// Nobody at the table can see your dice, the machine included: everybody thinks with their own five and what has been said. And everybody has a tell.
export const DICE = 5, SEATS = 4, FACES = [2, 3, 4, 5, 6];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (l, r) => l[r() * l.length | 0];
// nerve: how often they make it up. doubt: how likely a thing must be before they let it stand. eye: how fond they are of saying "exactly".
// ok: what they tend to say when it is so. fib: when it is not. any: either way, and it means nothing.
export const PLAYERS = {
  breaker: { nerve: .1, doubt: .42, eye: .1, ok: ['Right.', 'Put that down.'], fib: ['Easy.', 'No bother at all.'], any: ['My go? Fine.', 'Hm.'], call: 'I am not asking. I am telling. Lie.', spot: 'That. Exactly that.', won: 'Do I hit it now?', lost: 'I preferred doors.' },
  harpooner: { nerve: .15, doubt: .36, eye: .2, ok: ['I count so.', 'Dead centre.'], fib: ['Roughly.', 'Call it a warning shot.'], any: ['Hold still.', 'Go on, then.'], call: 'No. I counted.', spot: 'Bang on.', won: 'Four thousand and thirteen.', lost: 'The table moved.' },
  tidecaller: { nerve: .22, doubt: .28, eye: .1, ok: ['Edith thinks so too.', 'It feels like it.'], fib: ['Do not look at the jar.', 'Edith is not sure.'], any: ['Shh. Listening.', 'Is it me?'], call: 'She says that is not true.', spot: 'She says that is all of them.', won: 'We won! She has gone all choppy!', lost: 'It ebbs. It does that.' },
  lamplighter: { nerve: .1, doubt: .12, soft: .3, eye: .05, ok: ['I am fairly sure.', 'I did check.'], fib: ['Oh dear. Yes. Quite.', 'Is it warm in here?'], any: ['Let me see.', 'After you. Oh. Me.'], call: 'I am so sorry. I do not think so.', spot: 'I believe that is just right.', won: 'Goodness. Really? Goodness.', lost: 'Quite right too.' },
  bellringer: { nerve: .3, doubt: .32, eye: .1, ok: ['AS I SAID.', 'DING.'], fib: ['EH? OH. YES. THAT.', 'WHAT DID THEY SAY?'], any: ['WHOSE GO?', 'SPEAK UP.'], call: 'I HEARD THAT. LIAR.', spot: 'FOUR AND THEN THREE. EXACTLY.', won: 'I HEARD EVERY WORD, YOU KNOW.', lost: 'PARDON?' },
  longliner: { nerve: .28, doubt: .34, eye: .1, ok: ['I have seen bigger.', 'Plain as a plank.'], fib: ['This long, it was!', 'Now, this one is true.'], any: ['That reminds me.', 'Patience.'], call: 'I know a story when I hear one.', spot: 'That is the size of it.', won: 'I will tell it better tomorrow.', lost: 'It got away.' },
  dredger: { nerve: .12, doubt: .4, eye: .15, ok: ['They are down there.', 'Solid ground, that.'], fib: ['Worms.', 'Deeper than you think.'], any: ['Mm.', 'Digging.'], call: 'Nothing under there.', spot: 'That is the lot.', won: 'Knew there was something here.', lost: 'Back down the hole.' },
  selkie: { nerve: .26, doubt: .38, eye: .1, ok: ['Obviously.', 'I can smell them.'], fib: ['What? Nothing.', 'Do not stare.'], any: ['Fine.', 'Whose herring is that?'], call: 'Rubbish.', spot: 'There. All of them. Count.', won: 'Arf. Pardon me. Arf!', lost: 'I was going anyway.' },
  sharp: { nerve: .2, doubt: .36, eye: .3, ear: true, ok: ['It is a gift.', 'I like these odds.'], fib: ['Would I lie to you?', 'Trust me.'], any: ['Interesting.', 'Let us see, then.'], call: 'I would not bet on that. So I will.', spot: 'To the penny.', won: 'You are all very kind.', lost: 'Marvellous. Again?' },
  fitter: { nerve: .16, doubt: .34, eye: .22, ok: ['By the book.', 'Within tolerance.'], fib: ['That rattle is normal.', 'It should hold.'], any: ['One moment.', 'Gerald, stop that.'], call: 'That will never take the load.', spot: 'To the thousandth.', won: 'Did you hear that whistle?', lost: 'Lost pressure.' },
  rigger: { nerve: .24, doubt: .3, eye: .08, ok: ['Clear as day from here.', 'Made fast.'], fib: ['Bit of a breeze.', 'I may have dropped one.'], any: ['Give me a minute.', 'Mind the rope.'], call: 'Cut that loose. It is not so.', spot: 'Knot for knot.', won: 'Look at me! All the way up!', lost: 'Down I come.' },
  kiter: { nerve: .22, doubt: .24, eye: .12, ok: ['Look! Look how many!', 'It is a good wind!'], fib: ['Probably! Maybe! Yes!', 'I have a FEELING!'], any: ['Ooh!', 'Is it my go?'], call: 'I do not think there ARE!', spot: 'That is them! All of them!', won: 'I won? I WON!', lost: 'Whoops! There it goes!' },
};
// Out of n dice nobody can see, the chance that at least k are the number or a barnacle.
const memo = new Map(); export function atLeast(k, n) { if (k <= 0) return 1; if (k > n) return 0; const key = k * 100 + n; let v = memo.get(key); if (v === undefined) { v = 0; for (let i = k; i <= n; i++) v += exactly(i, n); memo.set(key, v); } return v; }
export function exactly(k, n) { if (k < 0 || k > n) return 0; let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c * (1 / 3) ** k * (2 / 3) ** (n - k); }
export const holds = (dice, f) => dice.filter(d => d === 1 || d === f).length;
export class Table {
  /** seats: { id, cls, name, ai }. r: a number from 0 to 1 each time it is asked. */
  constructor(seats, r = Math.random) { this.r = r; this.seats = seats.slice(0, SEATS).map(s => ({ ...s, n: DICE, dice: [] })); this.turn = r() * this.seats.length | 0; this.round = 0; this.phase = 'start'; this.bid = null; this.said = []; this.end = null; this.roll(); }
  get left() { return this.seats.filter(s => s.n > 0).length; }
  get total() { return this.seats.reduce((n, s) => n + s.n, 0); }
  get winner() { return this.phase === 'over' ? this.seats.findIndex(s => s.n > 0) : -1; }
  roll() { this.round++; for (const s of this.seats) s.dice = Array.from({ length: s.n }, () => 1 + (this.r() * 6 | 0)).sort((a, b) => a - b); this.bid = null; this.said = []; this.end = null; this.phase = 'bid'; if (!this.seats[this.turn].n) this.turn = this.after(this.turn); }
  after(i) { for (let k = 1; k <= this.seats.length; k++) { const j = (i + k) % this.seats.length; if (this.seats[j].n) return j; } return i; }
  legal(n, f) { return Number.isInteger(n) && FACES.includes(f) && n >= 1 && n <= this.total && (!this.bid || n > this.bid.n || n === this.bid.n && f > this.bid.f); }
  /** The least that could be said with this number. */
  least(f) { const b = this.bid; return !b ? 1 : f > b.f ? b.n : b.n + 1; }
  say(i, n, f, line = '', fib = false) { if (this.phase !== 'bid' || i !== this.turn || !this.legal(n, f)) return false; this.bid = { i, n, f }; this.said.push({ i, n, f, line, fib }); this.turn = this.after(i); return true; }
  count(f) { return this.seats.reduce((n, s) => n + holds(s.dice, f), 0); }
  /** "That is a lie", or "that is exactly it". Everybody lifts their cup. */
  lift(i, spot = false) {
    if (this.phase !== 'bid' || i !== this.turn || !this.bid) return null; const { n, f, i: who } = this.bid, got = this.count(f), right = spot ? got === n : got < n, loser = spot ? right ? -1 : i : right ? who : i;
    this.end = { by: i, who, spot, got, n, f, right, loser, back: spot && right && this.seats[i].n < DICE }; this.phase = 'show'; return this.end;
  }
  next() {
    if (this.phase !== 'show') return; const e = this.end; if (e.loser >= 0) this.seats[e.loser].n--; else if (e.back) this.seats[e.by].n++; const first = e.loser >= 0 ? e.loser : e.by; if (this.left < 2) { this.phase = 'over'; return; } this.turn = this.seats[first].n ? first : this.after(first); this.roll();
  }
  /** What somebody at the table may know: their own dice, and everybody's once the cups are up. */
  view(id) { const up = this.phase === 'show' || this.phase === 'over'; return { round: this.round, phase: this.phase, turn: this.turn, bid: this.bid, end: this.end, said: this.said.map(({ i, n, f, line, fib }) => ({ i, n, f, line, ...up && { fib } })), seats: this.seats.map(s => ({ id: s.id, cls: s.cls, name: s.name, ai: !!s.ai, n: s.n, dice: up || s.id === id ? s.dice : null })) }; }
}
/** What one of them does with their own dice and what they have heard. Never looks under another cup. */
export function think(t, i) {
  const s = t.seats[i], P = PLAYERS[s.cls] || PLAYERS.breaker, r = t.r, u = t.total - s.n, b = t.bid, own = f => holds(s.dice, f), sure = (n, f) => atLeast(n - own(f), u);
  let now = 1, just = 0; if (b) { const c = .55 * (1 - P.doubt); now = (1 - c) * sure(b.n, b.f) + c * atLeast(b.n - own(b.f) - 1, Math.max(0, u - 1)); just = exactly(b.n - own(b.f), u); if (P.ear) { const q = t.said.at(-1), k = PLAYERS[t.seats[q.i].cls]; if (k?.fib.includes(q.line)) now *= .5; else if (k?.ok.includes(q.line)) now = Math.min(1, now * 1.35 + .1); } /* one of them listens too */ }
  const l = []; for (const f of FACES) { const m = Math.max(t.least(f), b ? 0 : Math.max(1, Math.round(own(f) + u / 3 * (.45 + r() * .45)))); for (const n of [m, m + 1]) if (t.legal(n, f)) l.push({ n, f, p: sure(n, f) * (n === m ? 1 : .93) + own(f) * .02 }); } l.sort((x, y) => y.p - x.p);
  if (b) { const best = l[0]?.p ?? 0, wob = (r() - .5) * .12; if (just > .3 && r() < P.eye && now > .35 && u <= 9) return { spot: true, line: P.spot }; if (!l.length || now < P.doubt * .62 + wob || 1 - now > best + .06 + wob + P.nerve * .3 + (P.soft || 0)) return { lie: true, line: P.call }; }
  let c = l[0]; if (r() < P.nerve * 1.5) { const q = l.filter(x => x !== c && x.p > .16 && x.p < .62); if (q.length) c = pick(q, r); } const fib = sure(c.n, c.f) < .45, tell = r() < .78;
  return { n: c.n, f: c.f, fib, line: pick(tell ? fib ? P.fib : P.ok : P.any, r) };
}
/** Whoever's go it is, if it is one of the regulars: their move, made. */
export function play(t) { const i = t.turn, s = t.seats[i]; if (t.phase !== 'bid' || !s?.ai) return null; const m = think(t, i); if (m.lie || m.spot) { t.lift(i, !!m.spot); } else t.say(i, m.n, m.f, m.line, m.fib); return { i, ...m }; }
// ---------- your notebook ----------
export const STAKES = [0, 8, 40], stake = (ch, k) => Math.round(STAKES[k] * ch.lvl);
const int = (v, hi) => clamp(Math.floor(+v) || 0, 0, hi);
export function safeDice(v) { if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined; const o = { n: int(v.n, 99999), w: int(v.w, 99999), lie: int(v.lie, 99999), spot: int(v.spot, 99999), book: {} }; o.w = Math.min(o.w, o.n); if (int(v.pay, 9999) > 0) o.pay = int(v.pay, 9999); for (const k of Object.keys(PLAYERS)) if (Array.isArray(v.book?.[k])) { const l = v.book[k].slice(0, 6).map(q => [int(q?.[0], 999), int(q?.[1], 999)]); while (l.length < 6) l.push([0, 0]); if (l.some(q => q[0] || q[1])) o.book[k] = l; } return o.n || o.pay || Object.keys(o.book).length ? o : undefined; }
const LINES = Object.fromEntries(Object.entries(PLAYERS).map(([k, p]) => [k, [...p.ok, ...p.fib, ...p.any]])); export const linesOf = k => LINES[k];
const mine = ch => ch.dice ||= { n: 0, w: 0, lie: 0, spot: 0, book: {} };
/** With the cups up, you see who had it and who made it up, and write down what they had said. */
export function note(ch, said, seats) { const d = mine(ch); for (const q of said) { const s = seats[q.i], j = s?.ai ? LINES[s.cls]?.indexOf(q.line) ?? -1 : -1; if (j < 0) continue; const l = d.book[s.cls] ||= Array.from({ length: 6 }, () => [0, 0]); l[j][q.fib ? 1 : 0] = Math.min(999, l[j][q.fib ? 1 : 0] + 1); } }
export function called(ch, e) { const d = mine(ch); if (e.right) d[e.spot ? 'spot' : 'lie'] = Math.min(99999, d[e.spot ? 'spot' : 'lie'] + 1); }
/** Everybody puts the same in. You pay when you sit down and take it all if you are the last with a die. */
export function sit(ch, k) { const s = stake(ch, k); if (ch.salt < s) return false; ch.salt -= s; if (s) mine(ch).pay = s; return true; }
/** A game that nobody finished: what you put in comes back. */
export function refund(ch) { const s = Math.min(ch.dice?.pay || 0, STAKES[2] * ch.lvl); if (ch.dice) delete ch.dice.pay; ch.salt += s; return s; }
export function finish(ch, won, k, seats) { const d = mine(ch), pot = won ? stake(ch, k) * seats : 0; delete d.pay; d.n = Math.min(99999, d.n + 1); if (won) { d.w = Math.min(99999, d.w + 1); ch.salt += pot; } return pot; }
// ---------- friends at the same table ----------
const PH = ['bid', 'show', 'over'], num = (v, a, b) => clamp(Math.floor(+v) || 0, a, b);
/** What goes to the friend in one seat, small: their own dice, what has been said, and everything once the cups are up. */
export function pack(t, me) { const up = t.phase !== 'bid', e = t.end; return [t.round, PH.indexOf(t.phase), t.turn, t.seats.map((s, i) => [s.n, up || i === me ? s.dice.join('') : 0]), t.said.map(q => [q.i, q.n, q.f, LINES[t.seats[q.i].cls]?.indexOf(q.line) ?? -1, up && q.fib ? 1 : 0]).slice(-12), up && e ? [e.by, e.who, +e.spot, e.got, e.n, e.f, +e.right, e.loser, +!!e.back] : 0]; }
/** The same table seen from a chair that is not the dealer's. It decides nothing: what you do is sent, and what comes back is what happened. */
export class Shadow extends Table {
  constructor(seats, me, send) { super(seats); this.me = me; const n = seats.length; this.at = i => (i - me + n) % n; this.seats = Array.from({ length: n }, (_, i) => ({ ...seats[(i + me) % n], n: DICE, dice: [] })); this.round = 0; this.phase = 'wait'; this.turn = -1; this.send = send; }
  roll() {}
  say(i, n, f) { if (i !== 0 || this.phase !== 'bid' || this.turn !== 0 || !this.legal(n, f)) return false; this.send('say', n, f); this.turn = -1; return true; }
  lift(i, spot = false) { if (i === 0 && this.phase === 'bid' && this.turn === 0 && this.bid) { this.send(spot ? 'spot' : 'lie'); this.turn = -1; } return null; }
  next() {}
  /** Returns what is new: 'roll', 'said', 'lift', 'over', or nothing. */
  take(m) {
    if (!Array.isArray(m) || !Array.isArray(m[3]) || m[3].length !== this.seats.length || !Array.isArray(m[4])) return null; const N = this.seats.length, idx = v => this.at(num(v, 0, N - 1)), was = [this.round, this.phase, this.said.length], round = num(m[0], 0, 9999), phase = PH[num(m[1], 0, 2)]; if (round < this.round || round === this.round && PH.indexOf(phase) < PH.indexOf(this.phase)) return null;
    m[3].forEach((q, i) => { const s = this.seats[this.at(i)]; s.n = num(q?.[0], 0, DICE); s.dice = typeof q?.[1] === 'string' || typeof q?.[1] === 'number' && q[1] ? String(q[1]).split('').map(d => num(d, 1, 6)).slice(0, DICE) : []; });
    this.said = m[4].map(q => { const i = idx(q?.[0]); return { i, n: num(q?.[1], 1, 20), f: num(q?.[2], 2, 6), line: LINES[this.seats[i].cls]?.[num(q?.[3], -1, 5)] || '', fib: !!q?.[4] }; }); const b = this.said.at(-1); this.bid = b ? { i: b.i, n: b.n, f: b.f } : null; const e = m[5]; this.end = Array.isArray(e) ? { by: idx(e[0]), who: idx(e[1]), spot: !!e[2], got: num(e[3], 0, 20), n: num(e[4], 1, 20), f: num(e[5], 2, 6), right: !!e[6], loser: e[7] < 0 ? -1 : idx(e[7]), back: !!e[8] } : null;
    this.round = round; this.phase = phase; this.turn = phase === 'bid' ? idx(m[2]) : -1; return phase === 'over' ? was[1] === 'over' ? null : 'over' : phase === 'show' ? was[1] === 'show' && was[0] === round ? null : 'lift' : round !== was[0] ? 'roll' : this.said.length !== was[2] ? 'said' : null;
  }
}
