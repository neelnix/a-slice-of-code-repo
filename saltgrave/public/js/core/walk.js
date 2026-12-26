// Pick somebody at the harbour from a list, or a spot on its map, and you walk there on your own. Touching the stick or a key is
// always worth more than any errand. Also the list itself: thirty people and things are a lot to have on one pier.
import { dist } from './rng.js'; import { MINE as HEAP } from './snow.js';
const LONG = 14, NEAR = 1.75;
// What a thing at the harbour is for, in a few words, and which heap it goes in.
const FOR = {
  trader: ['a', 'Buys and sells'], bench: ['a', 'Better gear out of what you have'], stash: ['a', 'Shared by all your characters'], stall: ['a', 'Trade things with other players'], builder: ['a', 'Makes the harbour bigger'], crew: ['a', 'Somebody to come along'], coats: ['a', 'A coat that fights as well'], tub: ['b', 'Something lives in it'], helter: ['c', 'Up the stairs, down the outside'], inn: ['b', 'Rooms for the people you beat'], law: ['b', 'Somebody did it, and somebody is lying'],
  board: ['b', 'Small jobs for salt'], keeper: ['b', 'Knows what to do next'], way: ['b', 'Go somewhere'], cellars: ['b', 'Rooms under rooms'], slip: ['b', 'A ship, one part at a time'], fish: ['b', 'Something bites, sooner or later'], shells: ['b', 'Against Wick, or a friend'], band: ['b', 'Play something'], spark: ['b', 'Make a rocket and light it'], postrack: ['b', 'Of wherever you have been'], golf: ['b', 'Nine silly holes'], paper: ['b', 'All about you, and the weather'], steed: ['b', 'He runs. You steer'], post: ['b', 'Somebody wrote it'], gift: ['b', 'Today\'s'],
};
const DOORS = { arcade: 'Four machines and prizes', galley: 'Something hot before you go', yard: 'How hard you really hit', loft: 'Everything you have done, on a wall' };
export const HEAPS = [['b', 'Things to do'], ['a', 'Gear and trade'], ['c', 'People']];
export const shortName = n => n.k === 'gift' ? 'A parcel' : n.k === 'post' ? 'A bottle' : n.name.split(',')[0];
export function whoIsHere(zone) {
  const out = { a: [], b: [], c: [] }; zone.npcs.forEach((n, i) => { if (!n.name) return; const [h, t] = n.k === 'stairs' ? ['b', DOORS[n.to] || 'Up there'] : FOR[n.k] || ['c', n.name.includes(',') ? n.name.slice(n.name.indexOf(',') + 1).trim().replace(/^./, c => c.toUpperCase()) : '']; out[h].push({ i, k: n.k, name: shortName(n), text: t }); });
  for (const h in out) out[h].sort((a, b) => a.name.localeCompare(b.name)); return out;
}
// Off you go. `n` is somebody to talk to on arrival, or nothing for a bare spot.
/** Over to one thing on the ground, and pick it up. Not with somebody at your throat. */
export function fetchIt(w, g) {
  const me = w.me, d = dist(me.x, me.y, g.x, g.y); if (d < 2.6 && w.zone.clear(me.x, me.y, g.x, g.y, .1)) { w.pickup(g, true); return true; } for (const m of w.mobs.values()) if (!m.dead && !m.asleep && dist(m.x, m.y, me.x, me.y) < 5 && w.zone.sight(me.x, me.y, m.x, m.y)) return false; if (!sendTo(w, g.x, g.y)) return false; w.errand.g = g; return true;
}
export function sendTo(w, x, y, n = null) {
  const z = w.zone, me = w.me, to = z.nearestFree(x, y), d = z.flood(to.x, to.y), at = (me.x | 0) + (me.y | 0) * z.w; if (me.dead || d[at] < 0 && dist(me.x, me.y, to.x, to.y) > 2) return false;
  w.errand = { zone: z.id, x: to.x, y: to.y, n: n && { k: n.k, name: n.name, x: n.x, y: n.y }, d, t: 0, was: null, stuck: 0 }; return true;
}
// The same by what it is, for whoever only knows that there is a parcel. The heap of snow is nobody, so it is a bare spot.
export function sendToKind(w, k) { if (w.zone.id !== 'quay') return false; if (k === 'snow') return !!w.snow && sendTo(w, HEAP.x, HEAP.y); const n = w.zone.npcs.find(q => q.k === k); return !!n && sendTo(w, n.x, n.y, n); }
export const stopErrand = w => { w.errand = null; };
// Called before the world moves, when nobody is steering. Gives back whoever you have come to see, once.
export function stepErrand(w, dt) {
  const e = w.errand, me = w.me, z = w.zone; if (!e) return null; if (me.mx || me.my || me.dead || me.act || me.dash || z.id !== e.zone || (e.t += dt) > LONG || e.g && !w.ground.includes(e.g)) { w.errand = null; return null; }
  const far = dist(me.x, me.y, e.x, e.y); if (far < (e.g ? .9 : .3) || e.n && dist(me.x, me.y, e.n.x, e.n.y) < NEAR - .35) return done(w, e);
  // The furthest tile on the way down that can be walked to in a straight line.
  let gx = e.x, gy = e.y; if (!z.clear(me.x, me.y, e.x, e.y, .3)) { let x = me.x | 0, y = me.y | 0, v = e.d[x + y * z.w], found = false; if (v < 0) v = 1e4; for (let i = 0; i < 14; i++) { let b = null; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = e.d[x + p + (y + q) * z.w]; if (k >= 0 && k < v && (!(p && q) || z.clear(x + .5, y + .5, x + p + .5, y + q + .5, .3))) { v = k; b = [x + p, y + q]; } } if (!b) break; [x, y] = b; if (!found || z.clear(me.x, me.y, x + .5, y + .5, .3)) { gx = x + .5; gy = y + .5; found = true; } else break; } }
  const l = Math.max(.001, dist(me.x, me.y, gx, gy)); me.mx = (gx - me.x) / l; me.my = (gy - me.y) / l;
  e.stuck = e.was && dist(me.x, me.y, ...e.was) < dt * .6 ? e.stuck + dt : 0; e.was = [me.x, me.y]; if (e.stuck > .7) { me.mx = me.my = 0; return e.n && dist(me.x, me.y, e.n.x, e.n.y) < 2 ? done(w, e) : (w.errand = null); } return null;
}
function done(w, e) { w.errand = null; w.me.mx = w.me.my = 0; if (e.g) { if (w.ground.includes(e.g) && !e.g.taken) w.pickup(e.g, true); return null; } if (!e.n) return null; const n = w.zone.npcs.find(q => q.k === e.n.k && q.name === e.n.name); if (!n || dist(w.me.x, w.me.y, n.x, n.y) > 2.05) return null; w.me.face = Math.atan2(n.y - w.me.y, n.x - w.me.x); return { k: n.k, n, label: n.label || n.name }; }
