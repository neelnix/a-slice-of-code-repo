// On their own: your hero walks as well. They go for whoever is about, then what is lying around, then the boss, then the way out.
// With a friend about they stay by them instead, wherever that is: help with whatever is near, get them up when they drown, and follow them out.
// They spend nothing of yours: no points, no salt, no change of clothes. Three drownings in one place and they sit down and wait for you.
import { QUESTS, ZONES } from './data.js'; import { history } from './rematch.js'; import { zoneDef } from './zone.js'; import { hidden } from './habits.js'; import { oneThumb, reachOf, sips } from './onethumb.js';
export const REST = 1.1, ENOUGH = 3; // how long after you let go they carry on; how many drownings they put up with
const H = Math.hypot, dist = (a, b) => H(a.x - b.x, a.y - b.y), at = (f, z, q) => f[(q.x | 0) + (q.y | 0) * z.w];
// Ordinary places only. Anything with a clock, a rule or a rival is yours to play.
export const roams = w => !w.ch.one && plain(w);
export function plain(w) { const d = w.zone.def, id = w.zone.id; return !d.town && !(w.race || w.voyage || w.watch || w.whale || w.bank || w.fall || w.last || w.duel || w.derby || w.ball || w.games || w.golf || w.snow || w.yard || w.quilt || w.dive || w.powder || w.pike || w.lane || w.house || w.drama || w.train || w.past?.g || w.red || d.yarn && !w.scratch || d.jar || d.cellar || d.slot || d.ring) && (!!ZONES[id] || !!d.base || !!d.deep); }
// First sight of anywhere is yours: they only go alone where you have beaten what lives there, and no deeper than you have been.
export const beaten = (ch, d) => !!d && !d.town && (d.deep ? d.deep < (ch.deep || 0) : history(ch, d.boss).w > 0 || !d.base && QUESTS.some(q => q.boss === d.boss && ch.quests.includes(q.id)));
// The friend they keep to: the nearest one who is really there. Two who are both on their own do not trail after each other.
export function leaderOf(w) { if (w.along) { const p = w.peers.get(w.along); return p && !p.tl && p.zone === w.zone.id ? p : null; } let best = null, bd = 1e9; for (const p of w.inZone()) { if (!p.fresh || p.lost || p.al || p.sc || p.tl) continue; const d = dist(p, w.me) - (w.own?.led === p.id ? 6 : 0); if (d < bd) { bd = d; best = p; } } return best; }
// Whoever they were with went on through the way out.
const trail = w => w.own?.led && w.exitOpen() && [...w.peers.values()].some(p => p.id === w.own.led && p.fresh && p.zone === w.zone.def.next);
export const mayRoam = w => roams(w) && (beaten(w.ch, w.zone.def) || !!leaderOf(w) || !!trail(w));
export const WHY = { fell: 'Drowned three times here. They would rather wait for you', full: 'Boss beaten, bag full. They have sat down', end: 'That was the last place you have beaten. The next is yours', 'nothing left': 'All done here. They are waiting for you', 'not here': 'This one is yours. They go alone only where you have beaten the boss', one: 'With one life, every step is yours' };
// Which way to jump out of what is about to land here, or nothing.
export function flinch(w) {
  const me = w.me; let best = null; for (const k of w.marks) { if (w.along && k.k !== 'flood' && (k.slow ??= Math.random() < .16)) continue; // nobody is perfect
    if (k.k === 'flood') { const s = k.spots.reduce((a, b) => dist(b, me) < dist(a, me) ? b : a, k.spots[0]); if (s) return dist(s, me) > 1 ? { x: s.x - me.x, y: s.y - me.y, far: false } : { x: 0, y: 0 }; continue; } const left = k.dur - k.t;
    if (k.k === 'whirl') { if (dist(k, me) < k.core + 1.6 && k.t > .3) return { x: me.x - k.x || .5, y: me.y - k.y || .5, far: left < 1 }; continue; } if (!k.foe || left > .75) continue;
    if (k.k === 'circle' && dist(k, me) < k.r + .35) { const o = { x: me.x - k.x || .4, y: me.y - k.y || .3, far: k.r > 2, left }; if (!best || left < best.left) best = o; }
    if (k.k === 'strip') { const dx = me.x - k.x, dy = me.y - k.y, s = -dx * Math.sin(k.a) + dy * Math.cos(k.a), f = dx * Math.cos(k.a) + dy * Math.sin(k.a); if (f > -.5 && f < k.len + .5 && Math.abs(s) < k.w / 2 + .4) { const q = s >= 0 ? 1 : -1, o = { x: -Math.sin(k.a) * q, y: Math.cos(k.a) * q, far: k.w > 3, left }; if (!best || left < best.left) best = o; } }
  } return best;
}
export const steer = (me, x, y) => { const l = H(x, y); if (l < .001) me.mx = me.my = 0; else { me.mx = x / l; me.my = y / l; } };
// One step along the shortest way there.
export function toward(w, o, t) {
  const z = w.zone, me = w.me; if (dist(me, t) < 7 && z.clear(me.x, me.y, t.x, t.y, .3)) return steer(me, t.x - me.x, t.y - me.y);
  const key = (t.x | 0) + (t.y | 0) * z.w; if (o.key !== key || o.fz !== z) { o.key = key; o.fz = z; o.f = around(z, t.x, t.y); } let x = me.x | 0, y = me.y | 0, v = o.f[x + y * z.w], gx = t.x, gy = t.y, found = false; if (v < 0) v = 1e4;
  for (let i = 0; i < 9; i++) { let b = null; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = o.f[x + p + (y + q) * z.w]; if (k >= 0 && k < v) { v = k; b = [x + p, y + q]; } } if (!b) break; [x, y] = b; if (!found || z.clear(me.x, me.y, x + .5, y + .5, .3)) { gx = x + .5; gy = y + .5; found = true; } else break; } steer(me, gx - me.x, gy - me.y);
}
// Distances from a spot. Chests and shrines, and now and then your own feet, are on a tile that counts as taken: then from the floor beside it.
function around(z, x, y) { const f = z.flood(x, y); if (f[(x | 0) + (y | 0) * z.w] >= 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => f[(x | 0) + p + ((y | 0) + q) * z.w] >= 0)) return f; const n = z.nearestFree(x, y, .3); return z.flood(n.x, n.y); }
const reach = (f, z, q) => { let v = at(f, z, q); if (v < 0) for (const [p, r] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = f[(q.x | 0) + p + ((q.y | 0) + r) * z.w]; if (k >= 0 && (v < 0 || k < v)) v = k; } return v; };
// They take anything while there is room, only the good things once there is not much, and leave the last places for what the boss drops.
const FULL = 40, PICKY = 22; export const wants = (w, g) => { const n = w.ch.bag.length, r = g.item?.rar ?? 0; return r >= w.ch.filter && (n < PICKY || n < FULL && r >= 2 && (n < FULL - 4 || r > 2 || w.bossDead) || !!g.star && n < FULL); };
// The way out leads somewhere they may go too.
export function onward(w) { if (w.ownFree || trail(w)) return true; if (w.ch.bag.length >= FULL) return false; const d = w.zone.def; return !d.deep && !d.base && !!ZONES[d.next] && !ZONES[d.next].town && beaten(w.ch, zoneDef(d.next)); }
// What there is to do here, best first.
function choose(w, o, lead) {
  if (lead) { const d = dist(lead, w.me), me = w.me; let best = null, bv = 1e9; if (lead.dead && d > 1.4 || d > 11) return { t: lead, k: 'friend' }; if (lead.dead) return { t: lead, k: 'friend' };
    for (const m of w.mobs.values()) { if (m.dead || !m.awake || hidden(m) || dist(m, lead) > 9) continue; const v = dist(m, me); if (v < bv && w.zone.sight(me.x, me.y, m.x, m.y)) { bv = v; best = m; } } if (best) return { t: best, k: 'foe' };
    for (const g of w.ground) { if (g.taken || g.no || dist(g, lead) > 8 || g.k === 'item' && !wants(w, g) || (o.shun.get(g) || 0) > w.time) continue; const v = dist(g, me); if (v < bv) { bv = v; best = g; } } if (best) return { t: best, k: 'loot' }; return { t: lead, k: 'friend' }; }
  const z = w.zone, me = w.me, f = around(z, me.x, me.y), skip = q => (o.shun.get(q) || 0) > w.time, ok = q => { const v = reach(f, z, q); return v >= 0 && !skip(q) ? v : -1; }; let best = null, bv = 1e9, left = 0, all = 0; const boss = w.mobs.get(0), gone = w.exitOpen();
  for (const m of w.mobs.values()) { if (m.id && !m.def.part) { all++; if (!m.dead) left++; } if (m.dead || !m.awake || w.sealed(m) || skip(m)) continue; const d = dist(m, me); if (d > 13) continue; const v = ok(m); if (v < 0 && !(d < 6 && z.sight(me.x, me.y, m.x, m.y))) continue; const c = Math.max(d, v > 24 ? 1e9 : v); if (c < bv) { bv = c; best = m; } } if (best) return { t: best, k: 'foe' };
  for (const g of w.ground) { if (g.taken || g.no || g.k === 'item' && !wants(w, g)) continue; const d = dist(g, me); if (d > 10) continue; const v = ok(g); if (v >= 0 && v < 16 && v < bv) { bv = v; best = g; } } if (best) return { t: best, k: 'loot' };
  if (!(w.yarn && w.scratch)) for (const [l, k] of [[z.chests.filter(c => !c.open && !(c.id === 0 && z.vault?.some(i => !w.mobs.get(i)?.dead))), 'chest'], [z.shrines.filter(c => !c.used), 'shrine']]) for (const c of l) { const v = ok(c); if (v >= 0 && v < 15 && v < bv) { bv = v; best = { t: c, k }; } } if (best) return best;
  if (w.yarn) { const q = w.yarn.goal(); return q === w.yarn.boss ? { t: q, k: 'far' } : { t: q, k: q === z.exit ? 'exit' : 'goal' }; }
  if (gone) return z.exit && !skip(z.exit) && onward(w) ? { t: z.exit, k: 'exit' } : null; const enough = left < all * .45; bv = 1e9;
  for (const m of w.mobs.values()) { if (m.dead || hidden(m) || w.sealed(m)) continue; const v = ok(m); if (v < 0) continue; const c = v + (m === boss ? enough ? 0 : 500 : enough ? 25 : 0); if (c < bv) { bv = c; best = m; } } return best ? { t: best, k: 'far' } : boss && !boss.dead ? { t: boss, k: 'far' } : null;
}
// Called every frame while nobody touches anything. Gives back what is within reach to be used, or { stop: why }.
export function ownWay(w, dt) {
  const me = w.me, z = w.zone, o = w.own ||= { think: 0, shun: new Map(), fell: 0, at: null }; if (o.zone !== z) { o.zone = z; o.shun = new Map(); o.to = null; if (o.at !== z.id) { o.fell = 0; o.at = z.id; } o.since = 0; }
  w.ownAt = w.time; w.leaves ||= g => w.time - w.ownAt < .3 && g.k === 'item' && !wants(w, g);
  if (me.dead) { if (!o.down) { o.down = 1e-6; o.fell++; } if (o.fell >= ENOUGH) return { stop: 'fell' }; o.down += dt; const lead = leaderOf(w); if (o.down > (lead && !lead.dead ? 9 : 3.5)) w.respawn(); return null; } o.down = 0; if (!w.along && !(w.ownFree ? roams(w) : mayRoam(w))) return { stop: w.ch.one ? 'one' : 'not here' };
  const lead = leaderOf(w); if (lead) o.led = lead.id; sips(w, 'all'); const out = flinch(w); if (out) { steer(me, out.x, out.y); if (out.far) w.cast(4, me.x + me.mx * 5, me.y + me.my * 5); return null; } if (me.dash) return null;
  if ((o.think -= dt) <= 0) { o.think = .22; const was = o.to?.t; o.to = choose(w, o, lead); if (o.to?.t !== was) { o.since = 0; o.best = 1e9; } } const to = o.to; if (!to) { me.mx = me.my = 0; if (o.think < .2) return null; return (o.idle = (o.idle || 0) + 1) > 5 ? { stop: w.ch.bag.length >= FULL ? 'full' : w.exitOpen() ? 'end' : 'nothing left' } : null; } o.idle = 0;
  const t = to.t, d = dist(t, me), foe = to.k === 'foe' || to.k === 'far'; if (foe && t.dead || t.taken || t.open || t.used) { o.to = null; o.think = 0; return null; }
  if (to.k === 'friend') { if (!w.peers.has(t.id)) { o.to = null; return null; } if (t.dead && d < 1.6) { me.mx = me.my = 0; const n = w.nearby(); o.think = .5; return n?.k === 'revive' ? { use: n } : null; } if (w.along && !t.dead && d < 5) { const a = (t.face || 0) + 2.1 + w.berth * 1.05, x = t.x + Math.cos(a) * 1.9, y = t.y + Math.sin(a) * 1.9; if (z.free(x, y, .3) && z.clear(t.x, t.y, x, y, .3)) { const e = H(x - me.x, y - me.y); if (e < (t.moving ? .3 : 1.1)) me.mx = me.my = 0; else toward(w, o, { x, y }); return null; } } /* a place of their own behind you */ if (!t.dead && d < 2.4) { me.mx = me.my = 0; return null; } toward(w, o, t); return null; }
  if (d < o.best - .4) { o.best = d; o.since = 0; } else if (!(foe && d < 6) && (o.since += dt) > (to.k === 'loot' ? 5 : 12)) { o.shun.set(t, w.time + 40); o.to = null; o.think = 0; return null; } // cannot get there, or not worth it
  if (foe && d < 6) { if (o.mark !== t || t.hp < o.markHp - .004) { o.mark = t; o.markHp = t.hp; o.vain = 0; } else if ((o.vain += dt) > 14) { o.vain = 0; o.shun.set(t, w.time + 25); o.to = null; o.think = 0; return null; } } // close enough to touch, across the water, and not a scratch on it
  if (foe) {
    const main = w.body.bar[0], r = main ? Math.min(6, reachOf(w, main)) : 2, near = r < 3.2, big = w.body.bar[5]; if (big && d < 8 && t.awake && w.duet.lit && w.duet.lit.left < .75 && w.cast(5, t.x, t.y)) return null; if (big && !(me.cds[big] > 0) && d < 5 && t.awake && (t.def.boss && t.hp > .3 || w.near(me.x, me.y, 5).length > 7) && w.cast(5, t.x, t.y)) return null; const q = oneThumb(w, 'all', { x: 0, y: 0, l: 0 });
    if (d - t.r < r * .92 && z.sight(me.x, me.y, t.x, t.y)) { if (q?.slot !== undefined) w.cast(q.slot, q.x, q.y); if (near || d > 2.8) me.mx = me.my = 0; else { steer(me, me.x - t.x, me.y - t.y); if (!z.free(me.x + me.mx * .5, me.y + me.my * .5)) { const s = Math.sin(w.time) > 0 ? 1 : -1; steer(me, -me.my * s, me.mx * s); } } return null; }
    if (q?.slot !== undefined && t.awake && me.mana > w.st.maxMana * .5) { w.cast(q.slot, q.x, q.y); }
  } else if (to.k !== 'loot' && to.k !== 'goal' && d < 1.5) { me.mx = me.my = 0; const n = w.nearby(); if (n && (n.k === 'exit' || n.k === 'chest' || n.k === 'shrine')) { o.think = .19; o.to = null; return { use: n }; } if ((o.wait = (o.wait || 0) + dt) > 1.5) { o.wait = 0; o.shun.set(t, w.time + 60); o.to = null; } return null; }
  toward(w, o, t); const p = o.was; if (p && H(p[0] - me.x, p[1] - me.y) < dt * .5 && !me.act) { if ((o.stuck = (o.stuck || 0) + dt) > .5) { const a = Math.random() * 6.28; steer(me, Math.cos(a), Math.sin(a)); if (o.stuck > .9) o.stuck = 0; } } else o.stuck = 0; o.was = [me.x, me.y]; return null;
}
