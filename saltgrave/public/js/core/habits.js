// What a pack is doing before it notices you. Some are asleep, some walk a beat, some are under the salt with only their
// eyes out, and some have one that would rather fetch its friends than die. Given out per pack from the zone's own seed, so
// friends see the same thing; whoever owns the zone moves them.
import { Rng, dist } from './rng.js'; import { aName } from './data.js';
export const NAP = 3.3, LURK = 3.2, NOTICE = 8.5, SOUNDLY = 2; // how close before they stir, and what a blow on a sleeper counts for
const quiet = d => !d.town && !d.race && !d.watch && !d.whale && !d.fall && !d.ring && !d.jar && d.gen !== 'arena';
// Pack numbers come from spawnMobs. The first stretch of the first place is left alone: everybody there just stands about.
export function giveHabits(z, def, seed) {
  if (!quiet(def)) return; const rng = new Rng(`habits:${z.id}:${seed}`), packs = new Map(); for (const m of z.mobs) if (m.pk !== undefined) { if (!packs.has(m.pk)) packs.set(m.pk, []); packs.get(m.pk).push(m); }
  for (const [pk, l] of packs) {
    const c = { x: l.reduce((n, m) => n + m.x, 0) / l.length, y: l.reduce((n, m) => n + m.y, 0) / l.length }, r = rng.next(), early = def.lvl === 1 && Math.hypot(c.x - z.spawn.x, c.y - z.spawn.y) < 30, last = l[l.length - 1]; if (early) continue;
    if (r < .24) for (const m of l) m.habit = 'nap'; else if (r < .36 && def.lvl > 2) for (const m of l) m.habit = 'lurk'; else if (r < .58) { const b = beatFor(z, rng, c, l); if (b) for (const m of l) { m.habit = 'beat'; m.beat = [m.x, m.y, b.x + (m.x - c.x) * .6, b.y + (m.y - c.y) * .6]; } } else if (r < .74 && l.length > 2 && packs.size > 3 && !last.rar) last.fetch = true;
  }
}
// The other end of the walk: somewhere open, in a straight line, not at the door and not on the boss.
function beatFor(z, rng, c, l) { for (let i = 0; i < 24; i++) { const a = rng.range(0, 6.283), d = rng.range(5, 10), x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d; if (z.free(x, y, .6) && z.clear(c.x, c.y, x, y, .5) && l.every(m => z.clear(m.x, m.y, x + (m.x - c.x) * .6, y + (m.y - c.y) * .6, .3)) && dist(x, y, z.spawn.x, z.spawn.y) > 10 && dist(x, y, z.bossAt.x, z.bossAt.y) > 9) return { x, y }; } return null; }
export const hidden = m => m.habit === 'lurk' && !m.awake && !m.dead && m.hp >= 1;
export const noticeAt = m => m.habit === 'nap' ? NAP : m.habit === 'lurk' ? LURK : NOTICE;
export const asleep = m => m.habit === 'nap' && !m.awake;
// Back and forth, a breather at each end.
export function stroll(b, m, dt) {
  const z = b.w.zone, [ax, ay, bx, by] = m.beat, far = m.leg ? { x: ax, y: ay } : { x: bx, y: by }, dx = far.x - m.x, dy = far.y - m.y, l = Math.hypot(dx, dy); if (m.rest > 0) { m.rest -= dt; m.st = 0; return; }
  const x = m.x, y = m.y; if (l < .3) { m.leg = !m.leg; m.rest = 1.6; m.st = 0; return; } const s = Math.min(l, 1.25 * dt); m.st = 1; m.walk += dt * 1.1; z.move(m, dx / l * s, dy / l * s, .28); m.left = dx - dy < 0; if (Math.hypot(m.x - x, m.y - y) < s * .2) { m.leg = !m.leg; m.rest = .8; }
}
// Half its friends are gone: off it goes, to the nearest pack that has not noticed anything yet. Returns true while it runs.
export function fetchHelp(b, m, dt) {
  const w = b.w; if (!m.fetch || m.went) return false;
  if (!m.run) {
    let left = 0, all = 0; for (const o of w.mobs.values()) if (o.pk === m.pk && o !== m) { all++; if (!o.dead) left++; } if (left > all / 2 && m.hp > .55) return false; let best = null, bd = 19; for (const o of w.mobs.values()) if (!o.dead && !o.awake && o.pk !== undefined && o.pk !== m.pk && !o.def.boss) { const d = dist(o.x, o.y, m.x, m.y); if (d < bd) { bd = d; best = o; } } if (!best) { m.went = true; return false; }
    m.run = { id: 'run' + m.id, x: best.x, y: best.y, pk: best.pk, t: 0 }; if (dist(m.x, m.y, w.me.x, w.me.y) < 14) { w.say(`${aName(m.def.name)} runs for help`, 'bad'); w.fx.push({ t: 'sfx', k: 'ping' }); }
  }
  const r = m.run, d = dist(m.x, m.y, r.x, r.y); r.t += dt; if (d < 2.4 || r.t > 12) { m.run = null; m.went = true; if (d < 2.4) for (const o of w.mobs.values()) if (o.pk === r.pk && !o.dead && !o.awake) { b.wake(o); o.roused = true; } return false; } const spd = m.spd; m.spd = Math.min(5.2, spd * 1.35 + .4); b.walk(m, r, d, dt); m.spd = spd; m.st = 1; return true;
}
