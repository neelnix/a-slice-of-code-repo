// How somebody who is not a person plays the Tug: stand by the boat, go for whoever is nearest it, see to a winch when it is free, and know when to back off.
import { dist } from './rng.js'; import { HOME, NEAR, WINCH, wayAt } from './tug.js'; import { reachOf, timely, worthOf } from './onethumb.js'; import { SKILLS } from './data.js'; import { steer, toward } from './ownway.js';
const C = Math.cos, S = Math.sin;
/** wits: how long they take to see what is going on, in seconds. berth: 0 to 3, so that they do not all do the same. */
export function tugMind(w, dt, berth = 0, wits = .15) {
  const D = w.duel, me = w.me, o = w.own ||= { think: 0, shun: new Map() }; me.mx = me.my = 0; if (!D?.tug || D.phase !== 'fight' || D.hp <= 0) { o.back = false; return; }
  const s = D.side, b = wayAt(D.at), foes = [...w.mobs.values()].filter(m => m.duel && !m.dead);
  if ((o.think -= dt) <= 0) {
    o.think = wits + Math.random() * .12; const near = foes.filter(m => dist(m.x, m.y, me.x, me.y) < 7), pals = D.folk().filter(q => q[4] === s && q[3]).length;
    if (D.hp < .3 && near.length && pals > 1) o.back = true; else if (D.hp > .75 || !near.length && D.hp > .5) o.back = false;
    let t = null, bv = 1e9; for (const m of foes) { const d = dist(m.x, m.y, me.x, me.y); if (d > 9 || !w.zone.sight(me.x, me.y, m.x, m.y)) continue; const v = d + m.hp * 3 + dist(m.x, m.y, b.x, b.y) * .8; if (v < bv) { bv = v; t = m; } } o.foe = t;
    // One of each side looks after the winches, when the boat can spare them.
    o.job = null; if (berth === 3 || berth === 1 && D.on[s] > 2) { let bw = null, bd = 1e9; D.winch.forEach((q, i) => { if (q.t > 2) return; const d = dist(WINCH[i].x, WINCH[i].y, me.x, me.y); if (d < bd) { bd = d; bw = WINCH[i]; } }); if (bw && bd < 22) o.job = bw; }
  }
  const t = o.foe && !o.foe.dead ? o.foe : null; if (t) hit(w, o, t, dt, wits);
  if (o.back) { const h = HOME[s], a = t ? Math.atan2(me.y - t.y, me.x - t.x) : 0; if (dist(h.x, h.y, me.x, me.y) > 1.5) toward(w, o, h); else if (t) steer(me, C(a), S(a)); if (t && dist(t.x, t.y, me.x, me.y) < 3 && Math.random() < dt * 1.5) w.cast(4, h.x, h.y); return; }
  const main = w.body.bar[0], far = main ? Math.min(6, reachOf(w, main)) : 2, reach = far < 3.2 ? 1.1 : far * .75, d = t ? dist(t.x, t.y, me.x, me.y) : 99, tb = t ? dist(t.x, t.y, b.x, b.y) : 99;
  if (o.job && dist(o.job.x, o.job.y, me.x, me.y) > .9) return toward(w, o, o.job); if (o.job) return;
  const a = berth * 1.57 + D.n + (s ? Math.PI : 0), post = { x: b.x + C(a) * 1.7, y: b.y + S(a) * 1.7 }, db = dist(b.x, b.y, me.x, me.y);
  if (t && tb < NEAR + 1 && d > reach + t.r && db < NEAR + 1) return toward(w, o, t); // in among them, but never far from the boat
  if (t && far >= 3.2 && d < 2.4 && db < NEAR) { const q = Math.atan2(me.y - t.y, me.x - t.x) + .6; if (w.zone.free(me.x + C(q) * .5, me.y + S(q) * .5)) return steer(me, C(q), S(q)); }
  if (db > NEAR - .6) { if (db > 12 && Math.random() < dt * .7) w.cast(4, b.x, b.y); return toward(w, o, w.zone.free(post.x, post.y) ? post : b); }
}
export function hit(w, o, t, dt, wits) {
  const me = w.me, bar = w.body.bar; if (me.act || (o.hand = (o.hand || 0) - dt) > 0) return; const d = Math.max(0, dist(t.x, t.y, me.x, me.y) - t.r);
  const ok = i => bar[i] && !SKILLS[bar[i]].tags.includes('travel') && !(me.cds[bar[i]] > 0) && w.num(bar[i]).sk.exec && d < reachOf(w, bar[i]); const l = [5, 1, 2, 3].filter(i => ok(i) && me.mana > w.num(bar[i]).mana && timely(w, bar[i], t)).sort((p, q) => worthOf(w, bar[q]) - worthOf(w, bar[p]));
  for (const i of [...l, ...ok(0) ? [0] : []]) if (w.cast(i, t.x, t.y)) { o.hand = wits * (.5 + Math.random()); return; }
}
