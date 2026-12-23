// Two afflictions on one monster set each other off. Weak alone, much stronger when two players bring one half each.
// The zone owner decides; everyone else is told where and what.
export const REACT = {
  steam: { name: 'Steam', el: 'fire', bit: 4, on: 'chill', r: 2.3, k: .55, desc: 'Fire on something chilled bursts into steam and scalds everything around it.' },
  shatter: { name: 'Shatter', el: 'cold', bit: 2, on: 'shock', r: 0, k: .9, hold: 1.1, desc: 'Cold on something shocked cracks it: one hard hit, and it stands still for a moment.' },
  flash: { name: 'Flashover', el: 'storm', bit: 8, on: 'ign', r: 4.2, jumps: 3, k: .5, desc: 'Lightning on something burning leaps to the three nearest.' },
};
export const TOGETHER = 2.2, REST = 1.4, R_KEYS = Object.keys(REACT);
const near = (w, m, r) => [...w.mobs.values()].filter(o => o !== m && !o.dead && !o.duel && Math.hypot(o.x - m.x, o.y - m.y) < r + o.r);
// Looks at a hit before its own afflictions are put on. Returns what it set off, if anything.
export function react(w, m, v, f, by) {
  if (!(f & 14) || !(v > 0) || m.dead || (m.rxAt ?? -9) > w.time - REST) return null;
  for (const k of R_KEYS) {
    const R = REACT[k]; if (!(f & R.bit) || !(m[R.on] > 0)) continue;
    const other = m.by?.[R.on], both = other != null && by != null && other !== by, dmg = v * R.k * (both ? TOGETHER : 1); m.rxAt = w.time; m[R.on] = 0;
    const hurt = (o, d) => { o.hp -= d / w.mobMax(o); if (!o.awake) w.brain.wake(o); o.quiet = 0; if (o.hp <= 0) w.kill(o, by); };
    const list = R.jumps ? near(w, m, R.r).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y)).slice(0, R.jumps) : R.r ? near(w, m, R.r) : [], at = list.filter(o => !w.sealed(o));
    w.reacted(k, m.x, m.y, both, by, other, R.jumps ? at.map(o => [o.x, o.y]) : []); for (const o of at) hurt(o, dmg); if (R.hold && !m.def.boss) m.pin = Math.max(m.pin || 0, R.hold * (both ? 1.6 : 1)); if (!w.sealed(m)) hurt(m, dmg); return k;
  }
  return null;
}
