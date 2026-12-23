// Creatures you only meet once you are well inside a place, each with one trick of its own:
// a monkey that lobs kegs without looking who else is there, a sexton who digs his friends back up,
// a turnkey who shuts you in and leaves a gap, a stoker who hurries everybody up, a chandelier that falls on people.
import { dist } from './rng.js';
const R = v => Math.round(v * 100) / 100;
export const BARS = 8, CAGE = 1.85, SHUT = 850, SNAP = 1500; // bars in a cage, how wide it is, when the bars land, and when the middle does
export const STOKE = 5.2, HOT = 5, HURRY = 1.35; // how far the heat reaches, how long it lasts, what it does
export const DROP = 800, LAND = 1.65, UP = 34; // how long a chandelier takes to come down, how wide it lands, how high it hangs
// Where the bars of a cage go. One is always missing, and never one with a wall behind it if there is a better one.
export function cage(z, x, y, rnd = Math.random) {
  const all = Array.from({ length: BARS }, (_, i) => { const a = i / BARS * 6.2832; return { i, x: x + Math.cos(a) * CAGE, y: y + Math.sin(a) * CAGE, out: z.free(x + Math.cos(a) * 2.9, y + Math.sin(a) * 2.9, .35) && z.clear(x, y, x + Math.cos(a) * 2.9, y + Math.sin(a) * 2.9, .3) }; });
  const good = all.filter(q => q.out), gap = (good.length ? good : all)[rnd() * (good.length || BARS) | 0].i; return { gap, bars: all.filter(q => q.i !== gap) };
}
export const FUSE = 1500, BLAST = 2, SCORCH = .5, DIGS = 4, DUG = 7; // the monkey's kegs, and how much of a creature's life one takes; how many a sexton will raise, and from how far
export const WITHIN = {
  keg(b, m, p, d, dt) {
    const w = b.w, z = w.zone, def = m.def; if (m.away > w.time) return b.walk(m, p, d, dt, true); if (d > def.range || m.hop > 0 || !z.sight(m.x, m.y, p.x, p.y)) return b.walk(m, p, d, dt, d < 3.2);
    m.hop = def.rest; m.st = 2; m.t = def.wind; m.left = (p.x - m.x) - (p.y - m.y) < 0; m.act = () => {
      const x = R(p.x), y = R(p.y); w.attack(['a', x, y, BLAST, FUSE, Math.round(m.dmg), m.lvl, 'fire']); w.attack(['y', m.id, x, y]); m.away = w.time + 1.6; // and off it goes
      w.after(FUSE / 1000, () => { if (w.owner && w.zone === z) for (const o of [...w.mobs.values()]) if (!o.dead && !o.def.boss && !o.def.crew && dist(o.x, o.y, x, y) < BLAST + .2) w.applyHit(o, w.mobMax(o) * SCORCH / [1, 2, 4][o.rar], 0, null); });
    };
  },
  dig(b, m, p, d, dt, rate) {
    const w = b.w, def = m.def, near = d < 1.7; if (m.hop <= 0 && (m.dug || 0) < DIGS) { let o = null; for (const q of w.mobs.values()) if (q.dead && !q.raised && !q.def.boss && !q.def.crew && q.type !== m.type && w.time - q.deadT < 14 && dist(q.x, q.y, m.x, m.y) < DUG && (!o || q.deadT > o.deadT)) o = q;
      if (o) { o.raised = true; m.hop = 6; m.dug = (m.dug || 0) + 1; m.st = 2; m.t = 1.1; w.attack(['y', m.id, R(o.x), R(o.y), 1]); m.act = () => { w.summon(o.type, o.x, o.y, o.lvl, 0); }; return; } }
    if (!near || !w.zone.sight(m.x, m.y, p.x, p.y)) return b.walk(m, p, d, dt, d < 5 && m.hop > 0 && (m.dug || 0) < DIGS); m.left = (p.x - m.x) - (p.y - m.y) < 0; m.st = 2; m.t = def.wind; m.act = null; w.attack(['m', m.id, Math.round(def.wind / rate * 1000), 1.75, Math.round(m.dmg), m.lvl, 'phys']);
  },
  cage(b, m, p, d, dt) {
    const w = b.w, z = w.zone, def = m.def; if (d > def.range || !z.sight(m.x, m.y, p.x, p.y)) return b.walk(m, p, d, dt); m.left = (p.x - m.x) - (p.y - m.y) < 0; if (m.hop > 0) { if (d < 4) b.walk(m, p, d, dt, true); return; }
    m.hop = 5.5; m.st = 2; m.t = def.wind; m.act = () => { const el = def.el || 'phys', c = cage(z, p.x, p.y); for (const q of c.bars) w.attack(['a', R(q.x), R(q.y), .62, SHUT, Math.round(m.dmg * .7), m.lvl, el]); w.attack(['a', R(p.x), R(p.y), 1.2, SNAP, Math.round(m.dmg * 1.2), m.lvl, el]); };
  },
  stoke(b, m, p, d, dt, rate) {
    const w = b.w, def = m.def, near = d < 2.1; let pack = 0; if (m.hop <= 0) for (const o of w.mobs.values()) if (o !== m && !o.dead && o.awake && !o.def.boss && dist(o.x, o.y, m.x, m.y) < STOKE) pack++;
    const heat = pack && d < 9; if (!heat && !(near && m.puff <= 0)) return b.walk(m, p, d, dt); if (heat) m.hop = 6; m.puff = 2.6;
    m.st = 2; m.t = def.wind; w.attack(['a', R(m.x), R(m.y), 1.9, Math.round(def.wind / rate * 1000), Math.round(m.dmg), m.lvl, 'fire']); m.act = () => { if (heat) w.attack(['y', m.id]); };
  },
  drop(b, m, p, d, dt, rate) {
    const w = b.w, def = m.def; if (d > def.range || m.hop > 0 || !(p.lamp ? w.zone.sight(m.x, m.y, p.x, p.y) : w.zone.clear(m.x, m.y, p.x, p.y, .4))) return b.walk(m, p, d, dt); m.hop = def.rest + 1.8; m.left = (p.x - m.x) - (p.y - m.y) < 0; const x = p.x, y = p.y, s = DROP / 1000;
    w.attack(['a', R(x), R(y), LAND, DROP, Math.round(m.dmg), m.lvl, def.el || 'phys']); m.dash = { t: s, vx: (x - m.x) / s, vy: (y - m.y) / s, over: !p.lamp }; m.st = 2; // it comes down from above, so no corner can catch it
  },
};
// The heat, on everybody's machine, so that everybody can see who has it.
export function heated(w, id, x, y, up) {
  const m = w.mobs.get(id); if (!m || m.dead) return; if (up) return w.fx.push({ t: 'ring', x, y, r: 1.1, el: 'heal' }, { t: 'sfx', k: 'curse', x, y }); if (Number.isFinite(x + y)) return w.marks.push({ k: 'keg', x, y, sx: m.x, sy: m.y, r: BLAST, t: 0, dur: FUSE / 1000, el: 'fire' });
  w.fx.push({ t: 'ring', x: m.x, y: m.y, r: STOKE, el: 'fire', slow: true }, { t: 'sfx', k: 'chest', x: m.x, y: m.y }); for (const o of w.mobs.values()) if (o !== m && !o.dead && !o.def.boss && dist(o.x, o.y, m.x, m.y) < STOKE) o.hot = w.time + HOT;
}
