// Weighing in. What a skill promises on paper is no use in the ring: people walk out of the rain, and a good hand of cards does far more than the page says. So before the first round your own hero,
// in a world of their own, fights a dummy that will not stand still, and what really lands is what a hit is measured against.
// Anybody, built any way, then takes about SECONDS to put down somebody who only walks round them.
import { World } from './world.js'; import { soloRoom } from '../net/transports.js'; import { Shipmates } from './shipmates.js'; import { ringMind } from './ringmind.js'; import { heroOf, likeness } from './likeness.js'; import { CAP, REFILL, SECONDS } from './duel.js'; import { hash } from './rng.js';
// What is left over once everybody is weighed: walls of rope, bells you walk into, being hard to catch. From having all twelve fight each other.
export const EDGE = { dredger: 1.4, fitter: 1.4, sharp: 1, bellringer: .55, lamplighter: .8, breaker: 1.25, selkie: .7, rigger: 1.2, harpooner: 1.1, kiter: 1.1 };
const STEP = .05, LONG = 22, ENOUGH = 8, HEAVY = .12, known = new Map();
/** How much of somebody those hits would have taken, each second, if one second of you were worth ref. The same rules as in the ring. */
export function worth(hits, ref, secs) { let pool = REFILL, at = 0, sum = 0; for (const [t, v] of hits) { pool = Math.min(REFILL, pool + (t - at) * REFILL); at = t; const s = Math.min(pool, v / ref / SECONDS, CAP); if (s >= .0005) { pool -= s; sum += s; } } return sum / Math.max(1, secs); }
/** The ref that makes it come out as one in SECONDS. Somebody who hardly ever lands one does not get to knock people out with it: a usual hit is worth HEAVY at most. */
export function level(hits, secs) { if (!hits.length) return 0; const l = hits.map(h => h[1]).sort((a, b) => a - b); let lo = Math.max(1e-3, l[l.length >> 1] / HEAVY / SECONDS), hi = 1e9; for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi); if (worth(hits, m, secs) > 1 / SECONDS) lo = m; else hi = m; } return Math.sqrt(lo * hi); }
export class Weigh {
  constructor(ch) {
    const l = likeness(ch); this.key = hash(JSON.stringify({ ...l, name: '' })) >>> 0; this.cls = ch.cls; this.t = 0; this.hits = []; this.ref = known.get(this.key) || 0; if (this.ref) return; const me = heroOf(l), it = heroOf(l); if (!me || !it) { this.t = LONG; return; }
    const w = this.w = new World(me, soloRoom()); w.weighing = true; const s = this.s = new Shipmates(w, []); s.match([it], [], { ring: true, wits: .3, power: 0 }); const b = s.all[0].b; b.weighing = true; b.cast = () => false; w.enter('ring');
    w.duel.strike = (m, v) => { if (w.duel.fighting && !m.dead && Number.isFinite(v)) this.hits.push([this.t, v]); };
  }
  get done() { return this.ref > 0 || this.t >= LONG; }
  /** A few moments of it, for no longer than ms. */
  step(ms = 3) {
    if (this.done || !this.w) return; const till = performance.now() + ms, { w } = this; do { ringMind(w, STEP, .18); w.tick(STEP); this.s.step(STEP); w.fx.length = 0; if (w.duel?.fighting) { this.t += STEP; w.duel.t = 50; w.duel.hp = 1; } } while (this.t < LONG && performance.now() < till);
    if (this.t >= LONG) { this.ref = level(this.hits, this.t) / (EDGE[this.cls] || 1); if (this.ref) { if (known.size > 40) known.clear(); known.set(this.key, this.ref); } this.w = this.s = null; }
  }
  /** What there is to go on so far. */
  get now() { return this.ref || (this.t > ENOUGH ? level(this.hits, this.t) / (EDGE[this.cls] || 1) : 0); }
}
