// Cartwright: a crab the size of a cart who lives on the pier and eats gear. Feed him enough of it and he carries you
// across the quiet stretches. He goes sideways, so you face where you like. In a fight he puts you down with a kick.
import { starred } from './after.js';
import { dist } from './rng.js';
export const TRUST = 10, STEED_AFTER = 4, PACE = 1.6, KICK = 2.6;
// [name, colours, how much he has to have eaten]
export const SHELLS = [['Rust', ['#c2643f', '#7d3a2b', '#f0d2a0'], 0], ['Harbour blue', ['#3f7d9a', '#23495e', '#e9d7a0'], 40], ['Moss', ['#6f8f4a', '#3f5430', '#efe2b0'], 90], ['Bone', ['#ded3ba', '#8d8069', '#c2543f'], 160], ['Ink', ['#3a3a5c', '#1f1f38', '#aef3ee'], 280], ['Gold leaf', ['#e0b04a', '#8a6424', '#fff3d0'], 500]];
export const ate = ch => ch.crab?.ate || 0, trusts = ch => ate(ch) >= TRUST;
export const shellOpen = (ch, i) => trusts(ch) && ate(ch) >= (SHELLS[i]?.[2] ?? Infinity);
export function safeCrab(v) { if (!v || typeof v !== 'object') return undefined; const c = { ate: Math.max(0, Math.min(99999, v.ate | 0)), on: v.on !== false, shell: 0 }; if (shellOpen({ crab: c }, v.shell | 0) && v.shell > 0) c.shell = v.shell | 0; return c; }
export const steedNpc = ch => ch.quests?.length >= STEED_AFTER ? { k: 'steed', name: trusts(ch) ? 'Cartwright' : 'A very large crab', x: 17.6, y: 13.9, shell: ch.crab?.shell || 0 } : null;
// He takes plain and blue gear only, and never anything you would rather wear.
export const scraps = (ch, keep = new Set()) => ch.bag.filter(it => it.rar < 2 && !it.lock && !it.h && !keep.has(it.id) && !starred(ch, it));
export function feed(ch, items) {
  const list = new Set(items), before = ate(ch), was = trusts(ch), c = ch.crab ||= { ate: 0, on: true, shell: 0 }; const n = ch.bag.filter(it => list.has(it)).length; if (!n) return null;
  ch.bag = ch.bag.filter(it => !list.has(it)); c.ate = Math.min(99999, c.ate + n); return { n, trusts: !was && trusts(ch), shell: SHELLS.findIndex(s => s[2] > before && s[2] <= c.ate && s[2] > TRUST) };
}
const noRoom = d => d.loft || d.galley || d.arcade || d.under || d.ring || d.watch || d.fall || d.whale || d.sail || d.race || d.jar === 'ice' || d.gen === 'arena';
export const canRide = w => trusts(w.ch) && w.ch.crab.on && !w.me.dead && !noRoom(w.zone.def);
export const rideSpeed = w => w.me.ride ? PACE : 1;
export function dismount(w) { if (!w.me.ride) return; w.me.ride = false; w.me.rideT = -2.5; w.fx.push({ t: 'ring', x: w.me.x, y: w.me.y, r: .8, el: 'phys', slow: true }); }
// Nothing awake near you, nothing hurting, and a little way walked: up you get.
export function stepRide(w, dt) {
  if (w.derby) return; const m = w.me; if (!canRide(w)) { m.ride = false; m.rideT = 0; return; } if (m.hurt > 0) { dismount(w); m.rideT = -3; return; }
  if (m.ride) { if (m.moving) (w.ch.tally ||= {}).ride = (w.ch.tally.ride || 0) + w.st.moveT * PACE * dt; return; }
  m.rideT = (m.rideT || 0) + dt; if (!m.moving || m.act || m.dash) { m.rideT = Math.min(m.rideT, .2); return; } if (m.rideT < (m.seal ? 2.6 : .9)) return; // a seal is left to be one for a bit
  for (const o of w.mobs.values()) if (!o.dead && o.awake && dist(o.x, o.y, m.x, m.y) < 11) { m.rideT = .3; return; }
  m.ride = true; w.fx.push({ t: 'ring', x: m.x, y: m.y, r: 1, el: 'phys', slow: true }, { t: 'sfx', k: 'pick' });
}
// Called as you begin any skill. Anything close by gets both back legs.
export function kick(w, travel) {
  if (!w.me.ride) return; const m = w.me, near = travel ? [] : w.near(m.x, m.y, KICK); dismount(w); if (!near.length) return; const b = w.num(w.body.bar[0] || 'swing'); w.fx.push({ t: 'ring', x: m.x, y: m.y, r: KICK, el: 'phys', heavy: true }, { t: 'sfx', k: 'slam', x: m.x, y: m.y });
  if (b.total) for (const o of near) w.hit(o, { dmg: { phys: b.total * 1.8, fire: 0, cold: 0, storm: 0 }, total: b.total * 1.8, crit: 0, critMult: 1, el: 'phys', ailment: 0, bare: true }, { knock: 1.6, fx: m.x, fy: m.y }); w.ch.tally ||= {}; w.ch.tally.kick = (w.ch.tally.kick || 0) + near.length;
}
