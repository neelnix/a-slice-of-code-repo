// The ten-minute tour: twelve heroes at level sixty, one after another, each dropped into the middle of something worth seeing.
// It is for somebody who has never played, or who has a friend looking over their shoulder. The heroes are borrowed for as long
// as the stop lasts and nothing is ever written down: a character marked `tour` cannot be saved (save.js looks at the mark).
import { takeAll, fitRunes } from './advise.js'; import { fallId, newSeed } from './fall.js'; import { dineId } from './dine.js'; import { waiting } from './hands.js'; import { mobDmg, mobLife } from './data.js';
const kills = n => ({ n, crowd: true, now: (w, s) => w.ch.kills - s.kills, text: k => `${k} to put down` });
const boss = name => ({ n: 1, boss: true, now: w => w.mobs.get(0)?.dead ? 1 : 0, text: () => `Put down ${name}` });
// how: what to press, for somebody who has read nothing. at: 'boss' starts you in sight of it.
export const STOPS = [
  { id: 'steam', cls: 'fitter', zone: 'works', lvl: 52, title: 'A full head of steam', text: 'A clockwork town under the sea, wound far too tight, and you with a boiler on your back.', how: 'Hit things until the needle is in the red. Then open the valve.', goal: kills(45) },
  { id: 'moon', cls: 'lamplighter', zone: 'above', lvl: 44, at: 'boss', title: 'The Moon would like a word', text: 'She is the one who let go of the sea. She has come down to discuss it.', how: 'Set the floor alight, stay out of whatever turns red, and dodge through the rest.', goal: boss('the Moon') },
  { id: 'crabs', cls: 'harpooner', zone: 'derby.1.1', title: 'The Crab Derby', text: 'Three times round, on a crab. Nobody has explained this to the crabs.', how: 'Steer, and go round the others. Your first button uses whatever you have picked up.', goal: { n: 1, now: w => w.derby?.me?.done || w.derby?.phase === 'end' ? 1 : 0, text: () => 'Finish the race' } },
  { id: 'cards', cls: 'sharp', zone: 'hotel', lvl: 55, title: 'Late checkout', text: 'A very good hotel where nobody has ever managed to leave. Play for the bill.', how: 'Every card you throw is dealt to you as well. With five in your hand, call it.', goal: kills(45) },
  { id: 'whale', cls: 'longliner', zone: 'whale60', title: 'Something too big for the screen', text: 'It comes up under you. Climb about on it and pull out whatever is stuck in there.', how: 'Throw hooks, then haul them all home through whatever is in the way.', goal: { n: 1, now: w => w.whale?.phase === 'dead' ? 1 : 0, text: () => 'Bring up the whale' } },
  { id: 'rope', cls: 'tidecaller', zone: 'fall', title: 'Down the Plumb Line', text: 'Leave everything at the top. Every room you clear gives you one power out of three.', how: 'Clear the room, pick a power, then step into one of the holes.', goal: { n: 3, now: w => { const r = w.ch.run; return r ? r.n - (r.done ? 0 : 1) : 0; }, text: k => k === 1 ? 'One more room' : `${k} rooms to clear` } },
  { id: 'ball', cls: 'selkie', zone: 'ball.1', title: 'Buoyball', text: 'Three a side on a wet deck, with a buoy, and a crab who has never once taken it seriously.', how: 'Run into the buoy to push it, or attack to slide at it. Score one and you have seen it.', goal: { n: 1, now: w => { const b = w.ball; return !b ? 0 : b.done || b.score[b.side ?? 0] > 0 ? 1 : 0; }, text: () => 'Score one' } },
  { id: 'dinner', cls: 'breaker', zone: 'dine', title: 'Everybody you ever beat', text: 'They have all come to dinner. They get up to fight you one course at a time.', how: 'Two courses will do. Between them, choose something off the menu.', goal: { n: 2, now: w => w.last?.phase === 'won' ? 2 : w.last?.n || 0, text: k => k === 1 ? 'One more course' : `${k} courses to go` } },
  { id: 'attic', cls: 'rigger', zone: 'attic', title: 'Mind the rope', text: 'Everything that was ever put away for later is up here, and it has got tired of waiting.', how: 'Drive pins in round them until the ropes make a ring. Then heave.', goal: kills(45) },
  { id: 'dig', cls: 'dredger', zone: 'fallow', title: 'Things left in the ground', text: 'A wood that asks questions, and a hero whose friends are mostly underneath it.', how: 'Whatever dies leaves a mound. Get something up out of the mounds and let it do the work.', goal: kills(45) },
  { id: 'kite', cls: 'kiter', zone: 'dragons', title: 'Here be dragons', text: 'The part of the map where they ran out of facts. You have brought a kite.', how: 'Point, and it comes down there. Keep running and turning, and it swings into everybody behind you.', goal: kills(45) },
  { id: 'white', cls: 'bellringer', zone: 'blank', at: 'boss', title: 'Whoever is drawing this', text: 'The far corner of the map, where nobody has drawn anything yet. Somebody is about to.', how: 'Ring the bell. Every fourth ring is the big one, and there is a line round what is coming.', goal: boss('the pencil') },
];
// Gets a borrowed hero ready: nothing in the bag, nothing waiting to be spent, and the mark that keeps them out of the save.
const HOME = ['season', 'bookie', 'foes', 'basin', 'build', 'glass', 'jar', 'load', 'stones', 'food', 'hatch', 'gear', 'sight']; // first-time words about things a tour never gets to
export function ready(ch) { ch.tour = 1; for (const k of HOME) ch.tips[k] = 1; ch.bag = []; ch.season = null; delete ch.run; if (ch.mate) ch.mate.now = null; takeAll(ch, 1e4); fitRunes(ch); for (const k of waiting(ch)) ch.hand[k].v = 1; return ch; }
export const zoneOf = (stop, seed = newSeed()) => stop.zone === 'fall' ? fallId(seed, 1, 'f') : stop.zone === 'dine' ? dineId(60, ['pinch', 'punch', 'bishop']) : stop.zone;
// Still in the place this stop is about? Going home, or out by a door, ends it.
export const inside = (stop, id) => stop.zone === 'fall' ? id.startsWith('fall.') : stop.zone === 'dine' ? id.startsWith('dine') : id === stop.zone;
export class Stop {
  constructor(w, i) { this.w = w; this.i = i; this.def = STOPS[i]; w.enter(zoneOf(this.def)); this.lift(); this.kills = w.ch.kills; this.t = 0; this.downs = 0; this.wasDead = false;
    if (this.def.at === 'boss') this.near(); else if (this.def.goal.crowd) this.thick(); w.me.safe = 3; w.me.life = w.st.maxLife; w.me.mana = w.st.maxMana; }
  // An early place is no trouble at all to a hero this far on, so whatever lives there is brought up to them.
  lift(to = this.def.lvl || 0) { const w = this.w, z = w.zone, was = z.def.lvl; if (!to || to <= was) return; z.def = { ...z.def, lvl: to }; for (const m of w.mobs.values()) { m.base *= mobLife(to) / mobLife(m.lvl); m.dmg *= mobDmg(to) / mobDmg(m.lvl); m.lvl = to; } }
  // A few steps from the boss, on the side you would have come from, with room to stand.
  near() { const w = this.w, b = w.mobs.get(0), z = w.zone; if (!b) return; const a = Math.atan2(z.spawn.y - b.y, z.spawn.x - b.x); let best = null, bd = 1e9; for (let r = 7; r <= 11; r++) for (let k = -6; k <= 6; k++) { const p = z.nearestFree(b.x + Math.cos(a + k * .5) * r, b.y + Math.sin(a + k * .5) * r); if (z.sight && !z.sight(p.x, p.y, b.x, b.y)) continue; const d = Math.abs(Math.hypot(p.x - b.x, p.y - b.y) - 8.5) + Math.abs(k) * .2; if (d < bd) { bd = d; best = p; } } if (best) { w.me.x = best.x; w.me.y = best.y; } }
  // Where they stand thickest, a little to one side of it: nobody takes a tour to look for things.
  thick() { const w = this.w, l = [...w.mobs.values()].filter(m => !m.dead && m.id), near = (x, y, r) => l.reduce((n, m) => n + (Math.hypot(m.x - x, m.y - y) < r ? 1 : 0), 0); let best = null, bs = -1; for (const m of l) { const s = near(m.x, m.y, 9) + near(m.x, m.y, 16) * .5; if (s > bs) { bs = s; best = m; } } if (!best) return; const from = Math.atan2(w.zone.spawn.y - best.y, w.zone.spawn.x - best.x), p = w.zone.nearestFree(best.x + Math.cos(from) * 5, best.y + Math.sin(from) * 5); w.me.x = p.x; w.me.y = p.y; }
  get got() { return Math.min(this.def.goal.n, this.def.goal.now(this.w, this)); }
  get over() { return this.got >= this.def.goal.n; }
  get left() { return !inside(this.def, this.w.zone.id); }
  get line() { return this.over ? 'Seen it' : this.def.goal.text(this.def.goal.n - this.got); }
  step(dt) { this.t += dt; const d = this.w.me.dead; if (d && !this.wasDead) this.downs++; this.wasDead = d; }
}
