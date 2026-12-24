// Buoyball between a stand-in for a person and the three teams: node tools/ball.mjs [matches] [how good 0-1]. Says how matches end, how many goals, and who scores.
import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { newCharacter } from '../public/js/core/character.js'; import { goalOf } from '../public/js/core/ball.js'; import { dist } from '../public/js/core/rng.js';
const [many = '20', good = '.5'] = process.argv.slice(2);
// Runs at the ball, runs at the net, shoots when near, passes when bothered. Slow to notice things.
export class Player {
  constructor(w, good) { this.w = w; this.good = good; this.think = 0; this.p = { x: 0, y: 0 }; this.hold = 0; }
  step(dt) {
    const w = this.w, q = w.ball, me = w.me; if (q.phase === 'wait' || q.phase === 'end' && q.t <= 0) { const n = w.nearby(); if (n) w.interact(n); } const P = q.spot(), s = Math.max(0, q.side), g = goalOf(1 - s), has = q.b.by === w.id;
    if (this.hold > 0) { this.hold -= dt; w.cast(0, this.aim.x, this.aim.y); } else if ((this.think -= dt) <= 0) {
      this.think = .12 + (1 - this.good) * .35 * Math.random(); const foes = q.field().filter(o => o.side !== s), press = Math.min(...foes.map(o => dist(o.x, o.y, me.x, me.y)));
      if (has) { this.p = { x: g.x, y: g.y + (Math.random() - .5) * 6 }; if (dist(me.x, me.y, g.x, g.y) < 8) { this.aim = { x: g.x, y: g.y + (Math.random() - .5) * 5 }; this.hold = .15 + Math.random() * .5; } else if (press < 1.6 && Math.random() < .3 + this.good * .4) { const m = q.field().filter(o => o.side === s && !o.me).sort((a, b) => dist(a.x, a.y, g.x, g.y) - dist(b.x, b.y, g.x, g.y))[0]; if (m) { this.aim = m; this.hold = .05; } } }
      else { const mine = q.body(q.b.by)?.side === s; this.p = mine ? { x: (P.x + g.x) / 2, y: P.y > 14 ? P.y - 5 : P.y + 5 } : { x: P.x, y: P.y }; if (!mine && q.b.by && dist(P.x, P.y, me.x, me.y) < 1.7 && Math.random() < .2 + this.good * .5) w.cast(4, P.x, P.y); }
    } const dx = this.p.x - me.x, dy = this.p.y - me.y, d = Math.hypot(dx, dy); me.mx = d > .3 ? dx / d : 0; me.my = d > .3 ? dy / d : 0;
  }
}
if (process.argv[1].endsWith('ball.mjs')) for (const n of [1, 2, 3]) {
  const w = new World(newCharacter('T', 'breaker'), soloRoom()); w.ch.quests = ['q1', 'q2', 'q3', 'q4']; let won = 0, f = 0, a = 0, t = 0, mine = 0, over = 0; for (let i = 0; i < +many; i++) { w.enter('ball.' + n); const p = new Player(w, +good), q = w.ball; let k = 0; for (; k < 400 && q.phase !== 'end'; k += .034) { p.step(.034); w.tick(.034); w.fx.length = 0; } const s = q.score; won += s[0] > s[1]; f += s[0]; a += s[1]; t += k; mine += q.mine_[0]; over += q.over > 0; }
  console.log(`team ${n}: won ${won} of ${many}, goals ${(f / many).toFixed(1)} to ${(a / many).toFixed(1)}, own ${(mine / many).toFixed(1)}, ${Math.round(t / many)}s, extra time ${over}`);
}
