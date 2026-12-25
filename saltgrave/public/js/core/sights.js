// One big thing in every place, close to the way through and too large to miss. Stand by it and look out:
// the view opens up, the map fills in, and the sight goes in the Logbook. Where it stands is part of the zone.
import { Rng } from './rng.js';

export const SIGHTS = {
  flats: ['The Jaw Gate', 'The fleet used to be blessed under these. Then the fleet found out whose they were.'],
  wreck: ['Our Lady of the Bow', 'She went down first and has been looking forward ever since.'],
  chapel: ['The Drowned Organ', 'Nine pipes. Only the ninth still has water in it.'],
  crypt: ['The Patient Keeper', 'Put your ear to the stone. Better yet, do not.'],
  foundry: ['The Unfinished Hand', 'They poured the hand first, to see. The rest was never ordered.'],
  throne: ['The Spare Crown', 'Too big for anyone who ever sat there. They kept it in case.'],
  shelf: ['The First Snail', 'One ring for every thousand years. You run out of fingers.'],
  glass: ['The Splitter', 'Plain light goes in. Look what it was carrying.'],
  brink: ['The Moon\'s Egg', 'It is not a pearl, says everyone who has tried to sell one.'],
  drain: ['The Plug', 'So that is where it went. Nobody is to pull this. Nobody has the arms.'],
  works: ['The Small Sky', 'Seven worlds on brass arms, four minutes slow since the sea left.'],
  above: ['The Long Look', 'It is pointed at the harbour. Somebody up here was homesick.'],
  raft: ['The Tall House', 'Four families, one ladder, washing on Mondays.'],
  post: ['The Main Box', 'Last collection was some time ago. It is full again.'],
  farquay: ['The Fair Wheel', 'It still turns. Every seat has a coat on it.'],
  reeds: ['The Old Croaker', 'The frogs did not carve it. They only say sorry to it.'],
  orchard: ['Grandmother', 'Every tree here is hers. The swing is for you, she says it is safe.'],
  spring: ['The Wave That Stayed', 'It came in, saw how pretty the snow was, and forgot to fall.'],
  pier: ['The Helter-Skelter', 'Nobody has come out of the bottom yet. You can hear them having a lovely time.'],
  hotel: ['The Grand', 'They built the hotel round it, because it would not go through the door.'],
  sands: ['First Prize', 'Best in show, every year, the same year. Nobody has had the heart to tell the tide.'],
  halt: ['The Station Clock', 'It is right twice a day, and both times it is twenty to ten.'],
  fallow: ['The Swing', 'Two sets of initials, and a third, lower down, that somebody started and did not finish.'],
  house: ['The Top Shelf', 'Plum, plum, plum, quince, plum. Out of reach, on purpose.'],
  paper: ['The Pin', 'Stuck in, a long time ago, by somebody who meant to come back to this bit.'],
  dragons: ['The Fifth Wind', 'There are four of them. This one was drawn in later, small, blowing the other way.'],
  blank: ['Yours', 'A pair of boots, drawn very carefully, over and over, until they came out right.'],
  luggage: ['Number 4,011', 'The tallest pile in the place, and right at the top of it, where nobody could ever reach, one very small red wellington boot.'],
  attic: ['The Dolls\' House', 'It is this house. There is an attic in it, and in the attic there is a dolls\' house, with the light on.'],
  well: ['The Sky, From Here', 'A round of blue about as big as a plate. Every so often somebody leans over and it is a round of somebody.'],
  thatnight: ['The Step', 'One lamp lit in the whole harbour, and two bottles out for the milk. Behind the door, on the stairs, somebody in his socks is holding his breath.'],
  flit: ['Where It Turned Round', 'Two feet, as big as fields, side by side. All the others go one way. These two have stopped. And then the next ones are deeper, and go back.'],
  wentin: ['The Bottom of the Ida', 'Right up at the top of the light, as small as a leaf, and quite steady. There is a line coming down from her, with a lamp on it.'],
};
export const SIGHT_IDS = Object.keys(SIGHTS), VIEW = 6.5, OUT = 1.1, NEAR = 3.9;
export const safeSights = v => { const l = [...new Set(Array.isArray(v) ? v : [])].filter(k => Object.hasOwn(SIGHTS, k)); return l.length ? l : undefined; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Uses its own dice and goes in last, so nothing else in the zone moves. Three tiles by three, none of them needed to get anywhere.
export function placeSight(z, def, seed) {
  const key = def.set; if (!Object.hasOwn(SIGHTS, key) || def.gen === 'arena' || def.watch || def.whale || def.ring || def.race || def.jar || def.fall || def.up) return;
  const rng = new Rng(`sight:${z.id}:${seed}`), a = z.flood(z.spawn.x, z.spawn.y), b = z.flood(z.bossAt.x, z.bossAt.y), sc = z.scenes || [];
  const busy = [...z.chests, ...z.shrines, ...(z.finds || []), ...sc, ...sc.filter(s => s.gx).map(s => ({ x: s.gx, y: s.gy })), ...sc.filter(s => s.bx).map(s => ({ x: s.bx, y: s.by })), ...(z.treasure ? [z.treasure] : []), ...(z.exit ? [z.exit] : [])], stuff = [...z.props, ...z.smash || []];
  // First a place with room to spare, then a tighter one, then one where small things have to go.
  for (const [gap, thing, mob] of [[4.2, 2.3, 2.4], [3, 2.1, 2.3], [2.6, 0, 2.3]]) {
    const fits = [];
    for (let y = 3; y < z.h - 3; y++) for (let x = 3; x < z.w - 3; x++) {
      const c = x + y * z.w; if (a[c] < 12 || b[c] < 12) continue; let ok = true; for (let j = -2; j <= 2 && ok; j++) for (let i = -2; i <= 2 && ok; i++) if (Math.max(Math.abs(i), Math.abs(j)) < 2 ? z.t[c + i + j * z.w] !== 1 : thing && Math.abs(i) + Math.abs(j) < 4 && z.t[c + i + j * z.w] !== 1) ok = false; if (!ok) continue;
      const p = { x: x + .5, y: y + .5 }; if (busy.some(o => dist(o, p) < gap) || thing && stuff.some(o => dist(o, p) < thing) || z.mobs.some(m => dist(m, p) < mob)) continue; fits.push({ ...p, c, s: a[c] + b[c] + rng.range(0, 14) });
    }
    fits.sort((p, q) => p.s - q.s);
    for (const p of fits.slice(0, 16)) {
      const keep = z.t.slice(); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) z.t[p.c + i + j * z.w] = 3;
      const f = z.flood(z.spawn.x, z.spawn.y); let cut = false; for (let q = 0; q < z.t.length && !cut; q++) if (z.t[q] === 1 && a[q] >= 0 && f[q] < 0) cut = true;
      if (cut) { z.t = keep; continue; } const under = o => Math.abs(o.x - p.x) < 1.6 && Math.abs(o.y - p.y) < 1.6; z.props = z.props.filter(o => !under(o)); z.smash = (z.smash || []).filter(o => !under(o)); z.lights = z.lights.filter(o => !under(o)); z.vista = { k: key, x: p.x, y: p.y }; z.lights.push({ x: p.x, y: p.y, r: 6 }); return;
    }
  }
}
export function sightNear(w) { const s = w.zone.vista; return s && !w.view && dist(w.me, s) < NEAR ? { k: 'sight', label: 'Take in the view' } : null; }
export function lookOut(w) {
  const s = w.zone.vista, ch = w.ch, z = w.zone; if (!s) return; w.view = { t: 0, k: s.k, x: w.me.x, y: w.me.y, life: w.me.life }; w.fx.push({ t: 'sfx', k: 'shrine' });
  for (let i = 0; i < z.t.length; i++) if (z.t[i]) w.seen[i] = 1; w.seenAt = -1; w.zone.known = true;
  if (ch.sights?.includes(s.k)) return; ch.sights = (ch.sights || []).concat(s.k); const lvl = z.def.lvl, pay = 30 + lvl * 14; ch.salt += pay; w.xp(16 * lvl ** 1.5 + 20, lvl); w.fx.push({ t: 'save' }); w.view.life = w.me.life; w.say(`${SIGHTS[s.k][0]}. ${ch.sights.length} of ${SIGHT_IDS.length} sights, and ${pay} salt`, 'good');
}
// It ends when you walk, act or are hurt.
export function stepView(w, dt) {
  const v = w.view, s = w.zone.vista; if (s && !w.ch.tips.sight && dist(s, w.me) < 8) { w.ch.tips.sight = 1; w.say('That is a big one. Stand next to it and take in the view', 'good'); }
  if (!v) return; v.t += dt; if (v.t > VIEW || dist(v, w.me) > .12 || w.me.life < v.life - 1 || w.me.dead) w.view = null; else v.life = w.me.life;
}
