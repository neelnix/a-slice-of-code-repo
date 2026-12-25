// Bots in the Countinghouse: node tools/bank.mjs [class|all] [places finished] [visits] [greed 0-1]. They look only at lanterns near enough to see, guess half a room ahead, and fight when they are caught.
import { playthrough } from './bot.mjs'; import { ZONE_ORDER } from '../public/js/core/data.js'; import { BOXES, KEYS, bankId, inLight, lanternAt } from '../public/js/core/bank.js'; import { dist } from '../public/js/core/rng.js';
const [only = 'all', done = '9', visits = '5', greed = '.6'] = process.argv.slice(2);
export class Thief {
  constructor(b, greed) { this.b = b; this.w = b.w; this.greed = greed; this.think = 0; this.slip = {}; }
  // The way with the least light on it: walking time, and the lanterns that can be seen from here moved on by that time.
  way(to) {
    const w = this.w, z = w.zone, q = w.bank, me = w.me, sp = w.st.move || 4, near = z.rounds.slice(0, q.lamps.length).filter((r, i) => dist(q.lamps[i].x, q.lamps[i].y, me.x, me.y) < 11), W = z.w, start = (me.x | 0) + (me.y | 0) * W, best = new Map([[start, 0]]), from = new Map(), l = [[0, start, 0]], goal = (to.x | 0) + (to.y | 0) * W;
    while (l.length) { let k = 0; for (let i = 1; i < l.length; i++) if (l[i][0] < l[k][0]) k = i; const [c, at, t] = l.splice(k, 1)[0]; if (at === goal) break; if (c > best.get(at)) continue; const x = at % W, y = at / W | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, n = X + Y * W; if (z.at(X, Y) !== 1 && !(n === goal)) continue; const nt = t + 1 / sp; let cost = 1; if (nt < 4) for (const r of near) if (inLight(z, lanternAt(r, q.clock + nt * q.fast), X + .5, Y + .5, 6)) cost += 14; const nc = c + cost; if (nc < (best.get(n) ?? 1e9)) { best.set(n, nc); from.set(n, at); l.push([nc, n, nt]); } } }
    if (!best.has(goal)) return null; const p = [goal]; while (from.has(p[0])) p.unshift(from.get(p[0])); return { cost: best.get(goal), steps: p.map(i => ({ x: i % W + .5, y: (i / W | 0) + .5 })) };
  }
  beside(b) { const z = this.w.zone, l = []; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (z.free(b.x + x, b.y + y, .3)) l.push({ x: b.x + x, y: b.y + y }); return l.sort((p, q) => dist(p.x, p.y, this.w.me.x, this.w.me.y) - dist(q.x, q.y, this.w.me.x, this.w.me.y))[0]; }
  goal() {
    const w = this.w, q = w.bank, me = w.me, door = { ...w.zone.spawn, leave: true }; if (q.phase === 'lock') return door; const left = q.boxes.filter(b => !q.open.has(b.i) && !this.slip[b.i]), full = q.alarm > 25 + 60 * this.greed || w.ch.deaths > this.d0; if (full && q.take) return door;
    const worth = left.filter(b => b.k !== 'vault' && (b.k !== 'desk' || q.keys < KEYS)); const pick = worth.map(b => [(BOXES[b.k].worth + (b.k === 'desk' ? 6 * this.greed : 0)) / (6 + dist(b.x, b.y, me.x, me.y)), b]).sort((a, b) => b[0] - a[0])[0]?.[1]; if (!pick || q.open.size >= 4 + this.greed * 16) return q.keys >= KEYS && this.greed > .5 && !q.open.has(0) ? q.boxes[0] : door; return pick;
  }
  step(dt) {
    const w = this.w, q = w.bank, me = w.me; this.d0 ??= w.ch.deaths; if (me.dead || !q) return void this.b.step(dt); const foe = [...w.mobs.values()].some(m => !m.dead && dist(m.x, m.y, me.x, me.y) < 7 && w.zone.sight(m.x, m.y, me.x, me.y)); if (foe && q.phase !== 'lock') { me.mx = me.my = 0; return void this.b.step(dt); }
    const hot = q.lamps.some(l => inLight(w.zone, l, me.x, me.y, 6)); if (q.work && !hot) { me.mx = me.my = 0; w.fx.length = 0; return void w.tick(dt); }
    if ((this.think -= dt) <= 0 || hot && this.think < .1) { this.think = .25; const g = this.goal(), at = g.leave ? g : this.beside(g); this.g = g; if (!at) { this.slip[g.i] = 1; } else { this.p = this.way(at); if (!this.p) this.slip[g.i] = 1; } }
    me.mx = me.my = 0; const n = w.nearby(); if (n?.k === 'bank' && !n.busy && (n.leave ? this.g?.leave : n.b && this.g?.i === n.b.i && !n.short) && !hot) { w.interact(n); w.fx.length = 0; return void (w.bank && w.tick(dt)); }
    const s = this.p?.steps; if (s) { while (s.length > 1 && dist(s[0].x, s[0].y, me.x, me.y) < .35) s.shift(); const t = s[0], lit = !hot && q.lamps.some(l => dist(l.x, l.y, me.x, me.y) < 11 && inLight(w.zone, l, t.x, t.y, 6)); if (!lit && t) { const d = dist(t.x, t.y, me.x, me.y) || 1; me.mx = (t.x - me.x) / d; me.my = (t.y - me.y) / d; } if (hot && !me.dash && Math.random() < .1) w.dodge?.(); } w.fx.length = 0; w.tick(dt);
  }
}
if (process.argv[1].endsWith('bank.mjs')) for (const cls of only !== 'all' ? only.split(',') : ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter']) {
  const keep = {}; playthrough(cls, { zones: ZONE_ORDER.slice(1, +done + 1), keep }); const b = keep.bot, w = b.w, ch = b.ch, out = [];
  for (let f = 0; f < +visits; f++) { w.enter('quay'); const id = bankId(ch); w.enter(id); b.tune(); const q = w.bank, th = new Thief(b, +greed), d0 = ch.deaths, n0 = ch.bank?.n || 0; let t = 0, lockT = 0, seen = 0, top = 0; while (w.zone.def.bank && t < 600) { th.step(.05); t += .05; top = Math.max(top, q.alarm); if (q.seen >= 1) seen += .05; if (q.phase === 'lock') lockT += .05; } out.push(`${Math.round(t)}s took ${q.mine}${q.open.has(0) ? 'V' : ''} keys ${q.keys} alarm ${Math.round(top)} seen ${seen.toFixed(1)} lock ${Math.round(lockT)} ${ch.deaths - d0}d${(ch.bank?.n || 0) > n0 ? '' : ' CAUGHT'}`); if (t >= 600) out.push('STUCK'); }
  console.log(cls.padEnd(12), ch.lvl, out.join(' | '), 'gilt', ch.bank?.g);
}
