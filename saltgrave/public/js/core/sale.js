// The Dead Man's Sale: seven lots, four people who bid against you, each in a way of their own, and friends if there are any. Pure rules, no page.
// Whoever opened the sale runs it: the clock, the bidders, the hammer. Friends send bids and hear how it stands.
import { Rng, clamp } from './rng.js'; import { CURRENCY } from './data.js'; import { makeItem } from './items.js'; import { fairPrice } from './stall.js';
export const SALE_AFTER = 2, LOTS = 7, WAIT = 6, A_DAY = 3; const R2 = v => v < 100 ? Math.max(5, Math.round(v / 5) * 5) : Math.round(v / 10) * 10;
/** One good yellow find at this level, in salt. Everything here is counted in those. */
export const unitOf = lvl => fairPrice({ lvl, rar: 2 });
export const BIDDERS = {
  dot: { name: 'Dot Marrable', purse: 3.6, know: 'Did the dusting for the dead man. Knows what is under every cloth.', in: ['Dot puts her knitting down.', 'Dot looks up, and leans in.', 'Dot has stopped knitting.'], bluff: ['Dot nods, still knitting.', 'Dot counts a stitch and nods.', 'Dot turns the heel of a sock. And nods.'], out: ['"Well, it is only things," says Dot.', '"You have it, dear."'] },
  nettie: { name: 'Nettie Grapnel', purse: 5, know: 'Has a list with a price against everything. Never goes a grain over it.', in: ['Nettie checks her list.', '"Item noted," says Nettie.'], out: ['"That is over the odds," says Nettie, and ticks.', 'Nettie crosses it out.'] },
  punch: { name: 'Mr. Tenter', purse: 6.5, know: 'Cannot bear to lose. Can be made to pay for it.', in: ['"Mine, I think!"', '"And again! Roll up!"', '"I can do this all day!"'], out: ['"I never wanted it," says Mr. Tenter.', 'Mr. Tenter looks into his hat. It is empty.'] },
  candy: { name: 'Floss', purse: 2.6, know: 'Waves at people. That counts.', in: ['Floss waves at somebody. Bid!', '"Oh, was that a bid?"', 'Floss scratches her nose.'], out: ['"Bored now," says Floss.', 'Floss is eating something.'] },
};
export const WHO = Object.keys(BIDDERS);
const SLOTS_OF = ['weapon', 'helm', 'body', 'gloves', 'boots', 'belt', 'ring', 'amulet'];
const JUNK = [['long', 'An umbrella, full of sand'], ['long', 'One oar'], ['round', 'A bucket. No bottom'], ['round', 'A very old cheese'], ['round', 'A bowling ball with a name on it'], ['big', 'Forty copies of the same tide table'], ['big', 'A stuffed gull, surprised'], ['big', 'A chair for a very small person'], ['small', 'One glove'], ['small', 'The key to something else'], ['small', 'A jar of buttons, all brown'], ['small', 'A brick, gift-wrapped']];
const SHAPE = { weapon: 'long', helm: 'round', body: 'big', gloves: 'small', boots: 'round', belt: 'long', ring: 'small', amulet: 'small' }, FEEL = { long: 'Something long', round: 'Something round', big: 'Something big', small: 'Something small' };
const BOXES = [['It rattles.', [1.1, 2.6]], ['Something rolls about in it.', [.5, 1.6]], ['It does not make a sound.', [0, 3]], ['It ticks. Then it stops.', [.2, 2]]], POCKETS = ['His Sunday coat', 'His other trousers', 'A boot, tied shut', 'His hat, sewn up'];
/** Seven lots. worth: what it really is, in good yellow finds. guess: what anybody would say who has not looked. */
export function lotsOf(seed) {
  const r = new Rng('sale' + seed), out = [], item = rar => ({ rar, seed: 1 + r.int(0, 1e9), slot: r.pick(rar === 3 ? ['weapon', 'weapon', ...SLOTS_OF] : SLOTS_OF) });
  const make = { show: () => ({ k: 'show', item: item(2), worth: .85 + r.next() * .3, guess: 1 }), cloth: () => { const v = r.next(); if (v < .42) { const [shape, name] = r.pick(JUNK); return { k: 'cloth', junk: name, feel: FEEL[shape], shape, worth: 0, guess: .95 }; } const u = v > .81, q = item(u ? 3 : 2), shape = SHAPE[q.slot] || 'big'; return { k: 'cloth', item: q, feel: FEEL[shape], shape, worth: u ? 3 : 1, guess: .95 }; },
    box: () => { const [say, [a, b]] = r.pick(BOXES), w = a + r.next() * (b - a); return { k: 'box', feel: say, worth: w, guess: 1.3 }; }, coat: () => ({ k: 'coat', feel: r.pick(POCKETS), worth: .15 + r.next() ** 1.6 * 2.5, guess: 1 }), last: () => ({ k: 'last', item: item(3), worth: 3, guess: 3 }) };
  for (const k of r.shuffle(['cloth', 'cloth', 'show', 'box', r.next() < .5 ? 'coat' : 'cloth', r.next() < .5 ? 'coat' : 'show'])) out.push(make[k]()); out.push(make.last()); return out;
}
/** What is handed over, for somebody of this level. */
export function unwrap(lot, seed, i, lvl) {
  if (lot.junk) return { junk: lot.junk }; if (lot.item) { const o = { lvl, rar: lot.item.rar, slot: lot.item.slot, seed: lot.item.seed }, it = makeItem(o); return { item: it.rar === o.rar ? it : makeItem({ ...o, slot: undefined }) }; } if (lot.k === 'coat') return { salt: Math.max(1, Math.round(lot.worth * unitOf(lvl))) };
  const r = new Rng(`box${seed}.${i}`), n = Math.round(lot.worth / .3), cur = {}, ids = Object.keys(CURRENCY); for (let j = 0; j < n; j++) { const k = r.pick(ids); cur[k] = (cur[k] || 0) + 1; } return n ? { cur } : { junk: 'Another box, and it is empty' };
}
export class Sale {
  constructor(seed, lvl = 20, rand = Math.random, wait = 3) { this.seed = seed; this.lvl = lvl; this.rand = rand; this.unit = unitOf(lvl); this.lots = lotsOf(seed); this.i = -1; this.ph = 'door'; this.t = wait; this.price = 0; this.lead = ''; this.said = ''; this.who = ''; this.log = []; this.purse = Object.fromEntries(WHO.map(k => [k, BIDDERS[k].purse])); this.v = 0; }
  get lot() { return this.lots[this.i]; } get step1() { return Math.max(5, R2(this.price * .13)); }
  /** The smallest bid that counts, and a leap that frightens people. */
  get next() { return this.lead ? this.price + this.step1 : this.price; } get leap() { return R2(this.next + Math.max(this.step1 * 3, this.next * .4)); }
  tell(k, how) { const l = BIDDERS[k][how]; this.who = k; this.said = l[this.rand() * l.length | 0]; }
  open() {
    this.i++; if (this.i >= LOTS) { this.ph = 'end'; this.v++; return; } const L = this.lot, g = L.guess, r = this.rand; this.ph = 'call'; this.lead = ''; this.t = WAIT + 2; this.price = R2(g * this.unit * .3); this.cut = 0; this.n = 0; this.who = this.said = ''; this.bluff = false; this.v++; const hid = L.k !== 'show' && L.k !== 'last', T = L.worth;
    const m = this.max = { dot: T * (hid ? .55 + r() * .3 : .5 + r() * .35), nettie: r() < .75 ? g * .8 : 0, punch: g * (.4 + r() * .72), candy: r() < .4 ? g * (.3 + r() * .7) : 0 }; if (hid && T < .4) { this.bluff = r() < .5; m.dot = this.bluff ? g * (.45 + r() * .25) : 0; } this.plan();
  }
  wants(k) { const p = this.next / this.unit; return this.lead !== k && this.max[k] >= p && this.purse[k] >= p; }
  plan() { this.due = []; for (const k of WHO) if (this.wants(k)) this.due.push({ k, at: this.t - (k === 'punch' && this.rand() < .4 ? WAIT - .7 - this.rand() * .5 : .9 + this.rand() * 2.6) }); this.due.sort((a, b) => b.at - a.at); }
  /** Somebody bids. False if that is not a bid. */
  bid(id, amount, i = this.i) {
    if (this.ph !== 'call' || i !== this.i || id === this.lead || !Number.isFinite(amount) || amount < this.next || amount > this.unit * 60) return false; const was = this.lead, big = amount >= this.next + this.step1 * 2.5 && this.lead; this.price = Math.round(amount); this.lead = id; this.n++; this.t = WAIT; this.v++; const bot = BIDDERS[id];
    if (bot) this.tell(id, id === 'dot' && this.bluff ? 'bluff' : 'in'); else { this.who = this.said = ''; let left = null; if (big) for (const k of WHO) if (this.wants(k) && this.rand() < (k === 'dot' ? this.bluff ? 1 : 0 : k === 'punch' ? .15 : .4)) { this.max[k] = 0; left = k; } if (was === 'punch' && this.max.punch) this.max.punch = Math.min(this.lot.guess * 1.7, this.max.punch * 1.07); if (!left && BIDDERS[was] && !this.wants(was)) left = was; if (left) this.tell(left, 'out'); }
    this.plan(); return true;
  }
  step(dt) {
    if (this.ph === 'end') return; this.t -= dt; if (this.ph === 'door') { if (this.t <= 0) this.open(); return; } if (this.ph === 'sold') { if (this.t <= 0) this.open(); return; }
    const d = this.due[0]; if (d && this.t <= d.at) { this.due.shift(); if (this.wants(d.k)) this.bid(d.k, this.next); return; }
    if (this.t > 0) return; if (!this.lead && this.cut < 1) { this.cut++; this.price = R2(this.price / 2); this.t = WAIT; this.v++; this.plan(); return; }
    this.log.push([this.lead, this.price]); if (this.purse[this.lead] !== undefined) this.purse[this.lead] -= this.price / this.unit; this.ph = 'sold'; this.t = 4.6; this.v++;
  }
  /** once, twice */
  get call() { return this.ph !== 'call' ? 0 : this.t < 1.9 ? 2 : this.t < 3.8 ? 1 : 0; }
  pack() { return [this.i, this.ph, Math.round(this.t * 10) / 10, this.price, this.lead, this.who, this.said, this.v, this.log.map(q => [...q]), WHO.map(k => Math.round(this.purse[k] * 10) / 10)]; }
  /** What a friend hears. Nothing is taken on trust that could break a page. */
  take(m) {
    if (!Array.isArray(m) || m.length < 10) return false; const [i, ph, t, price, lead, who, said, v, log, purse] = m; if (!Number.isInteger(i) || i < -1 || i > LOTS || !['door', 'call', 'sold', 'end'].includes(ph) || (ph === 'call' || ph === 'sold') && !this.lots[i] || ![t, price, v].every(Number.isFinite) || !Array.isArray(log) || !Array.isArray(purse)) return false;
    Object.assign(this, { i, ph, t: clamp(t, 0, 30), price: clamp(price, 0, 1e9), lead: String(lead).slice(0, 40), who: BIDDERS[who] ? who : '', said: String(said).slice(0, 90), v }); this.log = log.slice(0, LOTS).map(q => [String(q?.[0] ?? '').slice(0, 40), clamp(+q?.[1] || 0, 0, 1e9)]); WHO.forEach((k, j) => { this.purse[k] = clamp(+purse[j] || 0, 0, 20); }); return true;
  }
}
/** Three sales a day. */
export const salesLeft = (ch, day) => A_DAY - (ch.sale?.d === day ? ch.sale.t || 0 : 0);
export function countSale(ch, day) { const q = ch.sale ||= { n: 0, l: 0, j: 0, b: 0, d: 0, t: 0 }; if (q.d !== day) { q.d = day; q.t = 0; } q.t++; q.n++; return q; }
/** Paid for and carried off. good: how much more it was worth than it cost. */
export function carryOff(ch, lot, price, unit) { const q = ch.sale ||= { n: 0, l: 0, j: 0, b: 0, d: 0, t: 0 }, good = Math.round(lot.worth * unit - price); ch.salt = Math.max(0, ch.salt - price); q.l++; if (lot.junk) q.j++; q.b = Math.max(q.b, good); return good; }
export function safeSale(v) { if (!v || typeof v !== 'object') return undefined; const n = (k, m = 1e9) => clamp(Math.floor(+v[k]) || 0, 0, m); return { n: n('n'), l: n('l'), j: n('j'), b: n('b'), d: n('d'), t: n('t', 99) }; }
