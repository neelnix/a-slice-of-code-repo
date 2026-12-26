// Plays the boss with nobody at the controls: node tools/villain.mjs <boss|all> <runs> <level> [hands: 1 good, .4 clumsy]
import { borrow } from '../public/js/core/lend.js'; import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { Shipmates, hail } from '../public/js/core/shipmates.js'; import { fit } from '../public/js/core/second.js'; import { ROLES, partyOf, villainId } from '../public/js/core/villain.js';
const [who = 'pinch', runs = 2, lvl = 20, hands = 1] = process.argv.slice(2), D = Math.hypot;
for (const type of who === 'all' ? Object.keys(ROLES) : who.split(',')) {
  const seen = [], secs = [], dead = {}; let err = '';
  for (let i = 0; i < +runs; i++) {
    const ch = await borrow('breaker', 'Ada', 1); ch.full = { tree: ch.tree, bar: ch.bar, gear: ch.gear }; fit(ch, { ...ch, lvl: +lvl }); const w = new World(ch, soloRoom()), c = new Shipmates(w, []); w.enter('quay'); for (let t = 0; t < 1; t += .05) { w.tick(.05); c.step(.05); }
    const call = async n => { const p = partyOf(type, n, i * 7 + 1); c.part(); c.match([], await hail(p.who, ch), { villain: true }); }; await call(1); w.enter(villainId(type, +lvl)); const V = w.villain; V.expect = 3; let t = 0, k = 0, mark = 0, asked = 1;
    while (t < 1200 && V.phase !== 'end' && V.n < 26) {
      const b = V.boss, me = w.me; me.mx = me.my = 0; if (V.phase === 'wait' && V.n >= asked) await call(asked = V.n + 1); if (V.phase === 'choose') { V.take(V.offer[Math.random() * V.offer.length | 0]); }
      if (V.phase === 'fight') { const q = V.aim(); if (q) { const d = D(q.x - b.x, q.y - b.y); if (d > b.def.range * .8) { me.mx = (q.x - b.x) / d; me.my = (q.y - b.y) / d; } if (Math.random() < .5 * +hands) { const l = V.moves.map((m, i) => i + 1).filter(i => !(b.cds[V.moves[i - 1]] > 0) && !(V.moves[i - 1] === 'slam' && d > 3.6)); w.cast(l.length ? l[0] : d < b.def.range + .3 ? 0 : 9, q.x, q.y); } } }
      w.tick(.05); w.fx.length = 0; c.step(.05); t += .05; k++; if (V.phase === 'choose' || V.phase === 'end') { secs.push(t - mark); mark = t; if (process.env.LOG) console.log('  ', V.phase, V.n, 'hp', V.boss.hp.toFixed(2), 'down', V.out, 't', t.toFixed(0), c.all.map(m => m.cls).join(',')); }
    } seen.push(V.n - 1); if (t >= 1200) err += ' ran out of time in ' + V.phase; dead[V.n] = (dead[V.n] || 0) + 1;
  }
  console.log(type.padEnd(14), 'parties seen off', seen.join(' '), ' seconds each', Math.round(secs.reduce((a, b) => a + b, 0) / (secs.length || 1)), err);
} process.exit(0);
