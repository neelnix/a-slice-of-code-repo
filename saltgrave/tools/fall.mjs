// Sends bots down the Plumb Line and says how deep they get. node tools/fall.mjs <runs> [class]
import { Bot } from './bot.mjs'; import { newSeed, fallId, STRONG } from '../public/js/core/fall.js'; import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js';
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export class FallBot extends Bot {
  constructor(cls, o = {}) { super(cls, o.room || soloRoom(), o); this.real = this.ch; this.rows = []; this.down = true; this.smart = o.smart ?? .7; this.w.enter(o.to || fallId(o.seed || newSeed(), 1, 'f')); this.ch = this.w.body; }
  tune() { if (!this.down) super.tune(); }
  value(p) { const w = this.w, f = w.fall, main = b => { const n = w.num(b); return n.dps * (n.sk.tags.includes('area') ? 1.6 : 1); }, score = () => { const s = w.st; return Math.max(...w.body.bar.slice(0, 4).filter(Boolean).map(main)) ** .6 * ((s.maxLife + s.maxWard) / Math.max(.3, 1 - (s.dr || 0) / 100)) ** .5; }, was = score(); f.run.p.push(p); f.redo(); const v = score() / was; f.run.p.pop(); f.redo(); return v + (STRONG[p] ? .16 : 0) + (p.startsWith('skill') ? .2 : 0); }
  plan() {
    const w = this.w, f = w.fall; this.ch = w.body; if (!f || f.over) return; if (this.n !== f.n) { this.n = f.n; this.at = w.time; this.lifeIn = w.me.life / w.st.maxLife; }
    if (f.clear) { const me = w.me; me.mx = me.my = 0; if (this.logged !== f.n) { this.logged = f.n; this.rows.push({ n: f.n, k: f.run.k, s: Math.round(w.time - this.at), life: Math.round(me.life / w.st.maxLife * 100) }); } if (f.cards) { const l = f.cards.map(p => [Math.random() < this.smart ? this.value(p) : Math.random(), p]).sort((a, b) => b[0] - a[0]); f.pick(l[0][1]); return; } const holes = w.zone.npcs.filter(o => o.k === 'hole'); this.hole = holes.includes(this.hole) ? this.hole : holes.find(o => o.kind === 'r' && me.life < w.st.maxLife * .6) || holes[Math.random() * holes.length | 0]; if (!this.hole) return; if (dist(this.hole, me) > 1.3) this.dest = this.hole; else f.drop(this.hole); return; }
    super.plan();
  }
}
export function drop(cls, o = {}) { const b = new FallBot(cls, o), dt = 1 / 20, f = b.w.fall; let t = 0; while (!f.over && t < 3600) { b.step(dt); t += dt; } return { cls, n: f.run.n, secs: Math.round(f.run.t), rows: b.rows, picks: f.run.p, end: f.run.k, over: f.over, bot: b }; }
if (process.argv[1]?.endsWith('fall.mjs')) {
  const runs = +process.argv[2] || 3, only = process.argv[3];
  for (const cls of only ? [only] : ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter', 'rigger']) { const l = Array.from({ length: runs }, () => drop(cls)); console.log(cls.padEnd(12), 'reached', l.map(r => r.n).sort((a, b) => a - b).join(' '), '| minutes', l.map(r => (r.secs / 60).toFixed(1)).join(' '), '| ended in', l.map(r => r.end).join('')); if (only) for (const r of l) console.log(r.rows.map(q => `${q.n}${q.k} ${q.s}s ${q.life}%`).join(' | '), '\n   ', r.picks.join(' ')); }
}
