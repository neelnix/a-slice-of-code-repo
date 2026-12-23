// Kill after kill with no pause. When it ends, it pays a share of the experience it earned, more for a longer one.
import { mobXp } from './data.js';
export const HOLD_ON = 3.4, SHOW = 5; // seconds you have for the next one, and how many before it is worth showing
export const GRADES = [[100, 'Drowned the lot', .5], [50, 'A flood', .35], [25, 'A breaker', .22], [10, 'A swell', .12]];
export const gradeOf = n => GRADES.find(g => n >= g[0]) || null;
export function streakKill(w, m) {
  if (w.me.dead || m.def.part || w.zone.def.ring || Math.hypot(m.x - w.me.x, m.y - w.me.y) > 16) return; const s = w.streak ||= { n: 0, t: 0, xp: 0 }, was = gradeOf(s.n);
  s.n++; s.t = HOLD_ON; s.xp += mobXp(m.lvl); const now = gradeOf(s.n); if (now && now !== was) w.fx.push({ t: 'word', x: w.me.x, y: w.me.y, v: `${now[1]}!`, el: 'phys', brass: true }, { t: 'sfx', k: 'rare' });
}
export function stepStreak(w, dt) {
  const s = w.streak; if (!s) return; if (w.me.dead) { w.streak = null; return; } if ((s.t -= dt) > 0) return; w.streak = null; const g = gradeOf(s.n); if (!g) return;
  const lvl = w.mobs.get(0)?.lvl || w.zone.def.lvl || 1, xp = Math.round(s.xp * g[2]); w.xp(xp, lvl); w.ch.tally ||= {}; w.ch.tally.streak = Math.max(w.ch.tally.streak || 0, s.n); w.say(`${g[1]}: ${s.n} in a row. ${xp.toLocaleString('en')} extra experience`, 'good');
}
