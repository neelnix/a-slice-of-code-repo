// Quiz Night at the Anchor: ten questions about the sea, made up on the spot out of what is in the game, and never past where the host has got to.
// Everybody works out the same questions from the same number, and the same three regulars, so all that is ever sent is the clock and what people answered.
import { Rng, clamp } from './rng.js'; import { CLASSES, CURRENCY, MONSTERS, QUESTS, SKILLS, UNIQUES, ZONES } from './data.js'; import { LORE } from './jobs.js'; import { TURN } from './firsts.js';
export const QUIZ_AFTER = 1, ASKED = 10, THINK = 14, TELL = 5;
const WAY = QUESTS.map(q => q.zone), usable = z => ZONES[z]?.mobs?.length === 4 && MONSTERS[ZONES[z].boss], name = k => MONSTERS[k].name, livesIn = (k, z) => ZONES[z].mobs.includes(k) || ZONES[z].within === k;
/** How far the questions go. The first act is common knowledge. */
export const reachOf = ch => clamp(ch.quests.length + 1, 6, WAY.length);
const three = (r, all, right, ok = () => true) => { const seen = new Set([right]), out = []; for (const q of r.shuffle([...all])) if (!seen.has(q) && ok(q)) { seen.add(q); out.push(q); if (out.length === 3) break; } return out; };
const deal = (r, q, right, wrong) => { const opts = r.shuffle([right, ...wrong]); return { ...q, opts, right: opts.indexOf(right) }; };
const KINDS = {
  shade: (r, c) => { const k = r.pick(c.mobs); return deal(r, { text: 'Whose shadow is this?', pic: ['shade', k], about: 'beast' }, name(k), three(r, c.mobs.map(name), name(k))); },
  close: (r, c) => { const k = r.pick(c.all); return deal(r, { text: 'Much too close. Who is it?', pic: ['close', k, r.next()], about: 'beast' }, name(k), three(r, c.all.map(name), name(k))); },
  where: (r, c) => { const z = r.pick(c.zones), k = r.pick(ZONES[z].mobs); return deal(r, { text: `Where would you run into one of these?`, pic: ['mob', k], about: 'place' }, ZONES[z].name, three(r, c.zones.filter(q => !livesIn(k, q)).map(q => ZONES[q].name), ZONES[z].name)); },
  odd: (r, c) => { const z = r.pick(c.zones), k = r.pick(c.mobs.filter(q => !livesIn(q, z))); return deal(r, { text: `Three of these live in the same place. Who does not?`, pic: null, about: 'place', more: ZONES[z].name }, name(k), r.shuffle([...ZONES[z].mobs]).slice(0, 3).map(name)); },
  boss: (r, c) => { const z = r.pick(c.zones); return deal(r, { text: `Who is waiting at the end of ${ZONES[z].name.replace(/^The /, 'the ')}?`, pic: null, about: 'place' }, name(ZONES[z].boss), three(r, c.zones.map(q => name(ZONES[q].boss)), name(ZONES[z].boss))); },
  says: (r, c) => { const l = c.bosses.filter(k => TURN[k]), k = r.pick(l); return deal(r, { text: `Who says: "${TURN[k][1]}"`, pic: null, about: 'beast' }, name(k), three(r, l.map(name), name(k))); },
  lore: (r, c) => { const l = c.all.filter(k => LORE[k] && !name(k).split(' ').some(w => w.length > 3 && LORE[k].toLowerCase().includes(w.toLowerCase()))), k = r.pick(l); return deal(r, { text: `The Logbook says: "${LORE[k]}" Of whom?`, pic: null, about: 'beast' }, name(k), three(r, c.all.map(name), name(k))); },
  find: (r, c) => { const u = r.pick(c.finds); return deal(r, { text: 'What is this called?', pic: ['find', u.id], about: 'thing' }, u.name, three(r, c.finds.filter(q => q.base === u.base || r.next() < .4).map(q => q.name).concat(c.finds.map(q => q.name)), u.name)); },
  label: (r, c) => { const u = r.pick(c.finds.filter(q => q.text)); return deal(r, { text: `Which find has this on its label? "${u.text}"`, pic: null, about: 'thing', after: ['find', u.id] }, u.name, three(r, c.finds.map(q => q.name), u.name)); },
  whose: (r, c) => { const cls = r.pick(Object.keys(CLASSES)), s = r.pick(CLASSES[cls].skills); return deal(r, { text: `Who starts out with ${SKILLS[s].name}?`, pic: ['skill', s], about: 'thing' }, CLASSES[cls].name, three(r, Object.keys(CLASSES).filter(q => !CLASSES[q].skills.includes(s)).map(q => CLASSES[q].name), CLASSES[cls].name)); },
  bench: (r, c) => { const k = r.pick(Object.keys(CURRENCY).filter(q => CURRENCY[q].desc)); return deal(r, { text: `Which of these does this on the bench? "${CURRENCY[k].desc}"`, pic: null, about: 'thing' }, CURRENCY[k].name, three(r, Object.values(CURRENCY).filter(q => q.desc !== CURRENCY[k].desc).map(q => q.name), CURRENCY[k].name)); },
  first: (r, c) => { const l = r.shuffle(c.zones.map((_, i) => i)).slice(0, 4), m = Math.min(...l); return deal(r, { text: 'You are walking inland. Which of these do you come to first?', pic: null, about: 'place' }, ZONES[c.zones[m]].name, l.filter(i => i !== m).map(i => ZONES[c.zones[i]].name)); },
};
export const KIND_IDS = Object.keys(KINDS);
export function questions(seed, reach = 6) {
  const zones = WAY.slice(0, clamp(reach | 0, 6, WAY.length)).filter(usable), mobs = [...new Set(zones.flatMap(z => ZONES[z].mobs))], bosses = zones.map(z => ZONES[z].boss), top = ZONES[zones.at(-1)].lvl, c = { zones, mobs, bosses, all: [...mobs, ...bosses], finds: UNIQUES.filter(u => !u.only && u.lvl <= Math.max(18, top)) };
  const r = new Rng('quiz' + seed), kinds = r.shuffle([...KIND_IDS]), out = [], said = new Set(); for (let i = 0; out.length < ASKED && i < 90; i++) { const k = kinds[i % kinds.length], q = KINDS[k](r, c), key = q.opts[q.right] + q.about; if (said.has(key) || q.opts.length !== 4) continue; said.add(key); out.push({ k, ...q }); }
  return out;
}
/** The three who are always there. What each is good at, how sure they are of the rest, and how long they take. */
export const REGULARS = { tib: { name: 'Old Tib', best: 'place', good: .85, else: .3, slow: [6, 13] }, nettie: { name: 'Nettie Grapnel', best: 'thing', good: .85, else: .35, slow: [2, 6] }, pell: { name: 'Pell', best: 'beast', good: .7, else: .3, slow: [1, 5] } };
export const HOUSE = Object.keys(REGULARS);
/** Quicker is worth more, a wrong answer nothing, the last question twice. left: seconds still on the clock. */
export const points = (right, left, i) => right ? (10 + Math.round(clamp(left, 0, THINK) / THINK * 10)) * (i === ASKED - 1 ? 2 : 1) : 0;
export class Quiz {
  constructor(seed, reach = 6, wait = 3) { this.seed = seed; this.reach = reach; this.qs = questions(seed, reach); this.i = -1; this.ph = 'door'; this.t = wait; this.got = new Map(HOUSE.map(k => [k, { sum: 0, right: 0, pick: -1, left: 0, last: 0 }])); this.v = 0; }
  get q() { return this.qs[this.i]; }
  sit(id) { let p = this.got.get(id); if (!p) this.got.set(id, p = { sum: 0, right: 0, pick: -1, left: 0, last: 0 }); return p; }
  plan() { this.due = HOUSE.map(k => { const r = new Rng(`${this.seed}.${this.i}.${k}`), R = REGULARS[k], q = this.q, ok = r.next() < (q.about === R.best ? R.good : R.else); return { k, at: THINK - (R.slow[0] + r.next() * (R.slow[1] - R.slow[0])), pick: ok ? q.right : (q.right + 1 + r.int(0, 2)) % 4 }; }); }
  /** One answer each, and it stands. */
  answer(id, pick, left = this.t, i = this.i) { if (i !== this.i || this.ph !== 'ask' || !Number.isInteger(pick) || pick < 0 || pick > 3) return false; const p = this.sit(id); if (p.pick >= 0) return false; p.pick = pick; p.left = clamp(+left || 0, 0, THINK); this.v++; return true; }
  to(i, ph) { this.v++; this.i = i; this.ph = ph; if (ph === 'ask') { this.t = THINK; for (const p of this.got.values()) { p.pick = -1; p.last = 0; } this.plan(); } else if (ph === 'show') { this.t = TELL; for (const p of this.got.values()) { const ok = p.pick === this.q.right; p.last = points(ok, p.left, i); p.sum += p.last; if (ok) p.right++; } } }
  step(dt) { if (this.ph === 'end') return; this.t -= dt; if (this.ph === 'ask') { for (const d of this.due) if (this.t <= d.at) this.answer(d.k, d.pick, d.at); if (this.t <= 0 || [...this.got.values()].every(p => p.pick >= 0) && this.t < THINK - 1) this.to(this.i, 'show'); } else if (this.t <= 0) this.i + 1 < ASKED ? this.to(this.i + 1, 'ask') : this.to(this.i, 'end'); }
  /** The host's clock. Runs yours forward to it, and never back. */
  clock(i, ph, t) { if (!Number.isInteger(i) || i < -1 || i >= ASKED || !['door', 'ask', 'show', 'end'].includes(ph) || !Number.isFinite(t)) return false; const at = (i, ph) => i * 3 + ['door', 'ask', 'show', 'end'].indexOf(ph); for (let n = 0; n < 40 && at(this.i, this.ph) < at(i, ph); n++) { if (this.ph === 'ask') { for (const d of this.due) this.answer(d.k, d.pick, d.at); this.to(this.i, 'show'); } else this.i + 1 < ASKED ? this.to(this.i + 1, 'ask') : this.to(this.i, 'end'); } if (this.i === i && this.ph === ph) this.t = clamp(t, 0, 30); return true; }
  table() { return [...this.got].map(([id, p]) => ({ id, ...p })).sort((a, b) => b.sum - a.sum || b.right - a.right); }
}
export const quizPay = (ch, right, won) => right * (10 + ch.lvl * 3) * (won ? 2 : 1);
export function settleQuiz(ch, quiz, id) { const me = quiz.sit(id), l = quiz.table(), won = me.sum > 0 && l[0].sum === me.sum, pay = quizPay(ch, me.right, won), q = ch.quiz ||= { n: 0, w: 0, r: 0, b: 0, f: 0 }; q.n++; q.r += me.right; if (won) q.w++; q.b = Math.max(q.b, me.sum); if (me.right === ASKED) q.f++; ch.salt += pay; return { won, pay, place: 1 + l.filter(p => p.sum > me.sum).length }; }
export function safeQuiz(v) { if (!v || typeof v !== 'object') return undefined; const n = k => clamp(Math.floor(+v[k]) || 0, 0, 1e6); return { n: n('n'), w: n('w'), r: n('r'), b: n('b'), f: n('f') }; }
