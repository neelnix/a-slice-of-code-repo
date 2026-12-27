// Zone generation. Same id + seed gives the same map and the same monsters on every machine,
// so players only need to share a seed, not a map.
import { chaseDef, chaseId } from './chase.js'; import { nearer, yarnDef } from './yarn.js'; import { makeHoard } from './hoard.js';
import { BENCH, sparksOpen } from './spark.js';
import { LOFT, STAIRS, makeLoft } from './loft.js';
import { GALLEY, HATCH, makeGalley } from './galley.js';
import { ARCADE, DOOR, isOpen, makeArcade } from './arcade.js';
import { Rng, hash } from './rng.js';
import { TWISTS, WAYS_FROM, byLetter, twistsOf } from './twist.js';
import { ZONES, MONSTERS, RARE_NAMES, DEEP_MODS, HIGH, highLvl, SHRINES } from './data.js';
import { powersFor, howMany } from './powers.js';
import { MID, RING, carveRing } from './duel.js';
import { GATE, YARD, carveYard, dressYard } from './yard.js';
import { ROOM, pastNpc, pastOpen, roomDef } from './past.js'; import { benchNpcs } from './bench.js';
import { redDef } from './red.js';
import { lineDef, makeLine } from './powder.js'; import { makePike, pikeDef } from './pike.js'; import { makeLane, walkDef } from './escort.js'; import { houseDef, makeHouse } from './house.js'; import { makePlay, playDef } from './playhouse.js'; import { mailDef, makeMail } from './nightmail.js';
import { bankDef, makeBank } from './bank.js';
import { makeQuilt, quiltDef } from './quilt.js'; import { diveDef } from './dive.js';
import { ballDef, makePitch } from './ball.js'; import { makeTug, tugDef } from './tug.js'; import { makeVillain, villainDef } from './villain.js'; import { giantDef, makeGiant } from './giant.js'; import { makeSketch, sketchDef } from './sketch.js';
import { carveDerby, derbyDef, trackOf } from './derby.js';
import { raceDef } from './race.js';
import { steedNpc } from './steed.js';
import { jarDef, carveBottle } from './bottles.js';
import { placeFinds } from './finds.js';
import { giveHabits } from './habits.js'; import { giveCallers } from './pack.js'; import { placeQuick } from './quick.js';
import { fallDef, carveFall } from './fall.js';
import { placeScenes } from './scenes.js';
import { siteAt, townLights } from './harbour.js';
import { placeSmash } from './smash.js';
import { placeSight } from './sights.js';
import { RESORT, RESORT_TIER, carvePier, carveHotel, carveSands } from './resort.js'; import { HOMEWARD, HOME_TIER, carveFallow, carveHouse, carveRails } from './homeward.js'; import { MAP_TIER, OFFMAP, carveBlank, carveDragons, carvePaper } from './offmap.js'; import { LOST, LOST_TIER, carveAttic, carveLuggage, carveWell } from './lost.js'; import { BACK, BACK_TIER, carveFlit, carveNight, carveWentin } from './back.js';
import { placeSlate } from './chalk.js';
import { makeUnder, placeHatch, underDef } from './under.js';
import { CARD_FROM, RACK } from './card.js';
import { COATS, COAT_FROM } from './coats.js';
import { SPOT as TUB, TUB_AFTER } from './tub.js'; import { SPOT as INN, innOpen } from './inn.js'; import { SPOT as LAW, TENCH, caseOpen } from './cases.js';
import { STALL, STALL_FROM } from './stall.js';
import { TRAP, cellarDef, cellarsOpen, makeCellar } from './cellar.js';
import { watchDef, SPOT } from './watch.js';
import { lastDef, makeLast } from './last.js';
import { makeSlot, slotDef } from './slot.js'; import { gatesDef, makeGates, wrongOf } from './gates.js';
import { dineDef, makeDine } from './dine.js';
import { STAND } from './band.js'; import { MAT } from './helter.js'; import { STAND as PAPERS } from './gazette.js'; import { HUT, golfDef, makeGolf } from './golf.js'; import { gamesDef, makeRaft } from './games.js'; import { hideDef, makeStore } from './hide.js'; import { leakDef, makeShip } from './leak.js';
import { makeDeck, sailDef } from './voyage.js';
import { BERTH, HULL_AFTER } from './hull.js';
import { whaleDef, placeWhale, MID as WMID } from './whale.js';

export const VOID = 0, FLOOR = 1, WALL = 2, POOL = 3;
export function zoneDef(id) {
  if (id === 'loft') return LOFT; if (id === 'galley') return GALLEY; if (id === 'arcade') return ARCADE; if (id === 'ring') return RING; if (id === 'yard') return YARD; if (id?.startsWith?.(ROOM)) return roomDef(id); if (/^derby\./.test(id)) return derbyDef(id); if (/^ball\./.test(id)) return ballDef(id); if (/^tug\./.test(id)) return tugDef(id); if (/^villain\./.test(id)) return villainDef(id); if (/^giant\./.test(id)) return giantDef(id); if (/^sketch\./.test(id)) return sketchDef(id);
  if (ZONES[id]) return ZONES[id];
  const r = /^([a-z]+)\+(\d{1,2})$/.exec(id), was = r && ZONES[r[1]]; if (r) return !was || was.town || r[1] === 'maw' ? null : { ...was, base: r[1], lvl: Math.max(was.lvl, +r[2]), top: Math.max(was.lvl, +r[2]) + 1, next: null, prev: 'quay', blurb: `${was.blurb} Level ${Math.max(was.lvl, +r[2])} now.` }; // <zone>+<level>, for bounties
  const h = /^high(\d{1,2})(?:\.(\d{2}))?$/.exec(id); if (h) { // the second story: high1 to high12, and high3.60 for somebody who has outgrown it
    const n = +h[1], q = HIGH[n - 1]; if (!q || h[1] !== String(n)) return null; const src = ZONES[q.zone], low = highLvl(n); if (h[2] && +h[2] <= low) return null; const lvl = +h[2] || low, eff = { hp: h[2] ? 1.25 + n * .02 : 1.28 - n * .04, dmg: h[2] ? 1.3 + n * .02 : 1.35 - n * .008, spd: 1, packs: 1, rares: 1.3, bonus: 60 + n * 10, dark: false };
    for (const k of q.mods) { const d = DEEP_MODS[k]; for (const x of ['hp', 'dmg', 'spd', 'packs', 'rares']) if (d[x]) eff[x] *= d[x]; if (d.dark) eff.dark = true; if (d.cursed) eff.cursed = true; } eff.bossHp = (q.mods.includes('grim') ? 1.25 : 1) * (1.06 - n * .035);
    return { ...src, base: q.zone, high: n, name: `${src.name}, High Water`, lvl, top: lvl + 1, mobs: q.mobs, with: q.with, mods: q.mods, eff, next: null, prev: 'quay', blurb: q.mods.map(k => DEEP_MODS[k].name).join('. ') + '.' };
  }
  if (id.startsWith('yarn.')) return yarnDef(id); if (id === 'golf') return golfDef(id); if (id === 'games') return gamesDef(id); if (id === 'hide') return hideDef(id); if (id === 'leak') return leakDef(id); if (id.startsWith('red.')) return redDef(id); if (id.startsWith('line.')) return lineDef(id); if (id.startsWith('pike.')) return pikeDef(id); if (id.startsWith('dive.')) return diveDef(id); if (id.startsWith('lane.')) return walkDef(id); if (id.startsWith('house.')) return houseDef(id); if (id.startsWith('play.')) return playDef(id); if (id.startsWith('mail.')) return mailDef(id); if (id.startsWith('bank')) return bankDef(id); if (id.startsWith('quilt.')) return quiltDef(id); if (id.startsWith('under.')) return underDef(id, zoneDef); if (id.startsWith('cellar.')) return cellarDef(id); if (id.startsWith('race.')) return chaseDef(id); if (id.startsWith('race')) return raceDef(id); if (id.startsWith('jar.')) return jarDef(id); if (id.startsWith('fall.')) return fallDef(id);
  const wh = /^whale([1-9]\d?)$/.exec(id); if (wh) return whaleDef(+wh[1]);
  const la = /^last([1-9]\d?)$/.exec(id); if (la) return lastDef(+la[1]); const so = /^slot([1-9]\d?)$/.exec(id); if (so) return slotDef(+so[1]); const ga = /^gate([1-9]\d?)(?:w([1-9]\d?))?$/.exec(id); if (ga) return ga[2] && !wrongOf(+ga[2]) ? null : gatesDef(+ga[1], ga[2] ? wrongOf(+ga[2]) : null); const di = /^dine([1-9]\d?)\.([a-zA-Z]{3,40})$/.exec(id); if (di) return dineDef(+di[1], di[2]);
  const sl = /^sail([1-9]\d?)$/.exec(id); if (sl) return sailDef(+sl[1]);
  const n = /^watch([1-9]\d?)$/.exec(id); if (n) return watchDef(+n[1]);
  const m = /^deep(\d{1,3})([bc])?(?:\.([a-z]*))?(?:\.([a-z]*))?(?:\.([A-Z]{0,12}))?(?:\.([a-z]))?$/.exec(id); if (!m || m[2] && +m[1] < WAYS_FROM || m[6] && !byLetter(m[6])) return null; // deep<tier><b or c, for another way down>.<wagers>.<boss>.<marks on the chart>.<an extra twist>
  const tier = +m[1], way = m[2] || '', rng = new Rng('deep' + tier + way);
  const src = ZONES[rng.pick(['flats', 'wreck', 'chapel', 'crypt', 'foundry', 'throne', ...(tier > 5 ? ['shelf', 'glass', 'brink'] : []), ...(tier > 8 ? ['drain', 'works', 'above'] : []), ...(tier > 11 ? ['raft', 'post', 'farquay'] : []), ...(tier > 14 ? ['reeds', 'orchard', 'spring'] : []), ...(tier > RESORT_TIER ? RESORT : []), ...(tier > HOME_TIER ? HOMEWARD : []), ...(tier > MAP_TIER ? OFFMAP : []), ...(tier > LOST_TIER ? LOST : []), ...(tier > BACK_TIER ? BACK : [])])];
  const own = rng.shuffle(Object.keys(DEEP_MODS)).slice(0, Math.min(4, 1 + Math.floor(tier / 3))), wagers = Object.keys(DEEP_MODS).filter(k => m[3]?.includes(k[0]) && !own.includes(k)), mods = own.concat(wagers);
  const all = Object.keys(MONSTERS).filter(k => !MONSTERS[k].boss && !MONSTERS[k].treasure && tier > (MONSTERS[k].late === 7 ? BACK_TIER : MONSTERS[k].late === 6 ? LOST_TIER : MONSTERS[k].late === 5 ? MAP_TIER : MONSTERS[k].late === 4 ? HOME_TIER : MONSTERS[k].late === 3 ? RESORT_TIER : MONSTERS[k].late === 2 ? 14 : MONSTERS[k].late ? 11 : 0));
  const eff = { hp: 1 + tier * .06, dmg: 1 + tier * .035, spd: 1, packs: 1, rares: 1, bonus: tier * 6, dark: false };
  for (const k of mods) { const d = DEEP_MODS[k]; for (const x of ['hp', 'dmg', 'spd', 'packs', 'rares']) if (d[x]) eff[x] *= d[x]; eff.bonus += Math.round(d.bonus * (wagers.includes(k) ? 1.6 : 1)); if (d.dark) eff.dark = true; if (d.cursed) eff.cursed = true; if (d.bossHp) eff.bossHp = d.bossHp; }
  const twists = twistsOf(tier, m[6], way), sold = twistsOf(tier, '', way).length; twists.forEach((k, i) => { eff.bonus += i < sold ? 8 : 15; eff.hp *= TWISTS[k].eff.hp || 1; });
  const chart = m[5] || '', L = k => chart.includes(k); if (L('R')) eff.rares *= 1.5; const lvl = 23 + tier + Math.min(tier, 20) + (L('D') ? 2 : 0);
  const d = { ...src, name: `Sounding ${tier}`, deep: tier, way, chart, lvl, top: lvl + 1, mobs: rng.shuffle(all).slice(0, 4), boss: MONSTERS[m[4]]?.boss && !MONSTERS[m[4]].hoard ? m[4] : rng.pick(['pinch', 'morrow', 'bishop', 'gaoler', 'crucible', 'fathom', ...(tier > 5 ? ['anglermother', 'saint', 'returning'] : []), ...(tier > 8 ? ['halloran', 'tidewinder', 'moon'] : []), ...(tier > 11 ? ['quartermaster', 'postmistress', 'farkeeper'] : []), ...(tier > 14 ? ['bellow', 'beekeeper', 'longwinter'] : []), ...(tier > RESORT_TIER ? ['punch', 'nightman', 'august'] : []), ...(tier > HOME_TIER ? ['ninefourty', 'asker', 'halfknown'] : []), ...(tier > MAP_TIER ? ['surveyor', 'margin', 'drawing'] : []), ...(tier > LOST_TIER ? ['lostclerk', 'undersheet', 'gotaway'] : []), ...(tier > BACK_TIER ? ['seawall', 'lastout', 'thepull'] : [])].filter(b => !way || b !== zoneDef('deep' + tier).boss && (way === 'b' || b !== zoneDef(`deep${tier}b`).boss))), next: null, prev: 'quay', mods, twists, eff, blurb: [...twists.map(k => TWISTS[k].name), ...mods.map(k => DEEP_MODS[k].name)].join('. ') };
  if (L('T')) d.with = rng.pick(['pinch', 'morrow', 'bishop', 'gaoler', 'crucible', 'fathom'].filter(b => b !== d.boss)); return d;
}
export class Zone {
  constructor(id, w, h) { this.id = id; this.w = w; this.h = h; this.t = new Uint8Array(w * h); this.props = []; this.mobs = []; this.chests = []; this.npcs = []; this.lights = []; this.shrines = []; }
  at(x, y) { x |= 0; y |= 0; return x < 0 || y < 0 || x >= this.w || y >= this.h ? VOID : this.t[x + y * this.w]; }
  set(x, y, v) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.t[x + y * this.w] = v; }
  open(x, y) { return this.at(x, y) === FLOOR; }
  // can a circle stand here
  free(x, y, r = .3) { return this.open(x - r, y - r) && this.open(x + r, y - r) && this.open(x - r, y + r) && this.open(x + r, y + r); }
  // slide a circle along walls
  move(o, dx, dy, r = .3) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / .3)); let hit = false;
    // shoved somewhere too tight: slim down until it can walk out again
    while (r > .06 && !this.free(o.x, o.y, r)) r -= .06;
    for (let i = 0; i < steps; i++) {
      if (this.free(o.x + dx / steps, o.y, r)) o.x += dx / steps; else hit = true;
      if (this.free(o.x, o.y + dy / steps, r)) o.y += dy / steps; else hit = true;
    }
    return hit;
  }
  sight(ax, ay, bx, by) { // pools do not block sight. Every tile the line goes through is looked at, so what you can see you can also hit
    let x = Math.floor(ax), y = Math.floor(ay); const X = Math.floor(bx), Y = Math.floor(by), dx = bx - ax, dy = by - ay, sx = Math.sign(dx), sy = Math.sign(dy), ix = dx ? Math.abs(1 / dx) : 1e9, iy = dy ? Math.abs(1 / dy) : 1e9; let tx = dx ? (sx > 0 ? x + 1 - ax : ax - x) * ix : 1e9, ty = dy ? (sy > 0 ? y + 1 - ay : ay - y) * iy : 1e9;
    for (let i = Math.abs(X - x) + Math.abs(Y - y); i > 0; i--) { if (tx < ty) { x += sx; tx += ix; } else { y += sy; ty += iy; } if (x === X && y === Y) return true; const v = this.at(x, y); if (v === WALL || v === VOID) return false; }
    return true;
  }
  // could a circle walk there in a straight line
  clear(ax, ay, bx, by, r = .3) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 3);
    for (let i = 1; i < n; i++) if (!this.free(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, r)) return false;
    return true;
  }
  // Walking into something small: slip round the nearer side. Something wide still stops you.
  slip(o, dx, dy, side = 0, r = .3) {
    const x = o.x, y = o.y, v = Math.hypot(dx, dy); this.move(o, dx, dy, r); if (v < 1e-6 || Math.hypot(o.x - x, o.y - y) > v * .6) return 0;
    const ux = dx / v, uy = dy / v; let best = null;
    for (const k of side ? [side, -side] : [1, -1]) for (let w = .1; w < 1.25; w += .1) { const px = x - uy * k * w, py = y + ux * k * w; if (!this.free(px, py, r)) break; if (this.clear(px, py, px + ux * .9, py + uy * .9, r)) { const cost = w - (k === side ? .7 : 0); if (!best || cost < best.cost) best = { k, cost }; break; } }
    if (!best) return 0; o.x = x; o.y = y; this.move(o, -uy * best.k * v, ux * best.k * v, r); return best.k; // remembers the side, so it never dithers
  }
  nearestFree(x, y, r = .35) {
    if (this.free(x, y, r)) return { x, y };
    for (let d = .5; d < 12; d += .5) for (let a = 0; a < 6.28; a += .5) { const nx = x + Math.cos(a) * d, ny = y + Math.sin(a) * d; if (this.free(nx, ny, r)) return { x: nx, y: ny }; }
    return { ...this.spawn };
  }
  flood(sx, sy) {
    const d = new Int16Array(this.w * this.h).fill(-1), q = [(sx | 0) + (sy | 0) * this.w]; d[q[0]] = 0;
    for (let i = 0; i < q.length; i++) { const c = q[i]; for (const o of [1, -1, this.w, -this.w]) { const n = c + o; if (this.t[n] === FLOOR && d[n] < 0) { d[n] = d[c] + 1; q.push(n); } } }
    return d;
  }
}
function carveOpen(z, rng) {
  const { w, h } = z; let g = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const e = Math.min(x, y, w - 1 - x, h - 1 - y);
    g[x + y * w] = e < 3 ? 0 : rng.chance(.565) ? 1 : 0;
  }
  for (let k = 0; k < 5; k++) {
    const n = new Uint8Array(w * h);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      let c = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) c += g[x + i + (y + j) * w];
      n[x + y * w] = c >= 5 ? 1 : 0;
    }
    g = n;
  }
  for (let i = 0; i < g.length; i++) z.t[i] = g[i] ? FLOOR : VOID;
  // an open lane between two opposite corners keeps every map crossable
  let x = 8, y = h - 9; const tx = w - 10, ty = 9;
  while (Math.hypot(tx - x, ty - y) > 2) {
    const a = Math.atan2(ty - y, tx - x) + rng.range(-1.1, 1.1); x += Math.cos(a) * 1.2; y += Math.sin(a) * 1.2;
    x = Math.max(6, Math.min(w - 7, x)); y = Math.max(6, Math.min(h - 7, y));
    disc(z, x, y, rng.range(1.8, 3.2));
  }
  disc(z, 8, h - 9, 4); disc(z, tx, ty, 6);
  return { spawn: { x: 8.5, y: h - 8.5 }, boss: { x: tx + .5, y: ty + .5 } };
}
// a road that winds in towards the middle, with bays along it and two gaps in the wall between turns
function carveSpiral(z, rng) {
  const c = z.w / 2, a0 = rng.range(0, 6.28), dir = rng.chance(.5) ? 1 : -1, turns = 2.15, at = t => { const a = a0 + dir * t * turns * 6.283, r = c - 7 - t * (c - 9); return [c + Math.cos(a) * r, c + Math.sin(a) * r, a, r]; };
  for (let t = 0; t <= 1; t += .0022) { const [x, y] = at(t); disc(z, x, y, 2.5 + Math.sin(t * 40) * .5); }
  for (let i = 0; i < 9; i++) { const [x, y] = at(.05 + i * .09 + rng.range(0, .04)); disc(z, x, y, rng.range(3.6, 4.6)); }
  for (const t of [rng.range(.12, .3), rng.range(.4, .5)]) { const [x, y, a, r] = at(t); for (let q = 0; q < (c - 9) / turns; q += .5) disc(z, c + Math.cos(a) * (r - q), c + Math.sin(a) * (r - q), 1.3); }
  disc(z, c, c, 7); const [sx, sy] = at(.01); disc(z, sx, sy, 3.5); return { spawn: { x: (sx | 0) + .5, y: (sy | 0) + .5 }, boss: { x: c + .5, y: c + .5 } };
}
// islands with narrow bridges
function carveIsles(z, rng) {
  const isles = [{ cx: 0, cy: 0, r: 8 }]; Object.assign(isles[0], { cx: z.w / 2 + rng.range(-16, 16), cy: z.h / 2 + rng.range(-16, 16) });
  for (let i = 0; i < 500 && isles.length < 17; i++) { const r = rng.range(3.8, 6.6), cx = rng.range(r + 4, z.w - r - 4), cy = rng.range(r + 4, z.h - r - 4); if (isles.every(o => Math.hypot(o.cx - cx, o.cy - cy) > o.r + r + 3)) isles.push({ cx, cy, r }); }
  for (const o of isles) { disc(z, o.cx, o.cy, o.r); for (let i = 0; i < 4; i++) { const a = rng.range(0, 6.28); disc(z, o.cx + Math.cos(a) * o.r * .8, o.cy + Math.sin(a) * o.r * .8, o.r * .4); } }
  const bridge = (a, b) => { const l = Math.hypot(b.cx - a.cx, b.cy - a.cy); for (let q = 0; q <= l; q += .5) disc(z, a.cx + (b.cx - a.cx) * q / l, a.cy + (b.cy - a.cy) * q / l, 1.45); };
  const inT = [isles[0]], out = isles.slice(1); while (out.length) { let best = null; for (const a of inT) for (const b of out) { const d = Math.hypot(a.cx - b.cx, a.cy - b.cy); if (!best || d < best.d) best = { a, b, d }; } bridge(best.a, best.b); inT.push(best.b); out.splice(out.indexOf(best.b), 1); }
  for (let i = 0; i < 6; i++) { const a = rng.pick(isles), b = rng.pick(isles); if (a !== b && Math.hypot(a.cx - b.cx, a.cy - b.cy) < 22) bridge(a, b); }
  const d = z.flood(isles[0].cx, isles[0].cy), v = o => d[(o.cx | 0) + (o.cy | 0) * z.w], far = isles.reduce((a, b) => v(b) > v(a) ? b : a); return { spawn: { x: (far.cx | 0) + .5, y: (far.cy | 0) + .5 }, boss: { x: (isles[0].cx | 0) + .5, y: (isles[0].cy | 0) + .5 } };
}
// decks of every size, roped side by side, with gangplanks two boards wide
function carveRaft(z, rng) {
  const decks = [], fits = (x, y, w, h) => x > 3 && y > 3 && x + w < z.w - 4 && y + h < z.h - 4 && decks.every(o => x > o.x + o.w + 1 || x + w + 1 < o.x || y > o.y + o.h + 1 || y + h + 1 < o.y), add = (x, y, w, h) => { const d = { x, y, w, h, cx: x + w / 2, cy: y + h / 2 }; decks.push(d); return d; };
  add(z.w / 2 - 8 + rng.int(-12, 12) | 0, z.h / 2 - 8 + rng.int(-12, 12) | 0, 16, 15);
  for (let i = 0; i < 900 && decks.length < 21; i++) { const long = rng.chance(.5), a = rng.int(9, 15), b = rng.int(5, 8), w = long ? a : b, h = long ? b : a, x = rng.int(4, z.w - w - 5), y = rng.int(4, z.h - h - 5); if (fits(x, y, w, h)) add(x, y, w, h); }
  for (const d of decks) { const bow = d === decks[0] ? 3 : 2; for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) { const ex = Math.min(x, d.w - 1 - x), ey = Math.min(y, d.h - 1 - y); if (ex + ey >= bow) z.set(d.x + x, d.y + y, FLOOR); } } // blunt bows and sterns
  const plank = (a, b) => { const l = Math.hypot(b.cx - a.cx, b.cy - a.cy); for (let q = 0; q <= l; q += .4) disc(z, a.cx + (b.cx - a.cx) * q / l, a.cy + (b.cy - a.cy) * q / l, 1.3); };
  const inT = [decks[0]], out = decks.slice(1); while (out.length) { let best = null; for (const a of inT) for (const b of out) { const d = Math.hypot(a.cx - b.cx, a.cy - b.cy); if (!best || d < best.d) best = { a, b, d }; } plank(best.a, best.b); inT.push(best.b); out.splice(out.indexOf(best.b), 1); }
  for (let i = 0; i < 9; i++) { const a = rng.pick(decks), b = rng.pick(decks); if (a !== b && Math.hypot(a.cx - b.cx, a.cy - b.cy) < 21) plank(a, b); } return ends(z, decks);
}
// rooms full of shelving, with aisles to walk round it by
function carveStacks(z, rng) {
  const at = carveRooms(z, rng); for (const r of z.rooms.slice(1)) { if (r.round || Math.min(r.w, r.h) < 7 || Math.hypot(r.cx - at.spawn.x, r.cy - at.spawn.y) < 2) continue; const long = r.w >= r.h; for (let a = 2; a < (long ? r.h : r.w) - 2; a += 3) { const n = (long ? r.w : r.h) - 4, gap = rng.int(1, n - 1); for (let b = 0; b < n; b++) if (b !== gap && b !== gap + 1 || n < 5) z.set(r.x + (long ? 2 + b : a), r.y + (long ? a : 2 + b), VOID); } } return at;
}
// the same town as ours, more of it, with the blocks in the wrong places
function carveStreets(z, rng) {
  for (let y = 5; y < z.h - 5; y++) for (let x = 5; x < z.w - 5; x++) z.set(x, y, FLOOR); const step = 10, n = Math.floor((z.w - 10) / step), sq = rng.int(1, n - 2), sr = rng.int(1, n - 2), corner = [[0, 0], [n - 1, 0], [0, n - 1], [n - 1, n - 1]].reduce((a, b) => Math.hypot(b[0] - sq, b[1] - sr) > Math.hypot(a[0] - sq, a[1] - sr) ? b : a), mid = i => 5 + i * step + step / 2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if (i === sq && j === sr || i === corner[0] && j === corner[1] || rng.chance(.1)) continue; const w = rng.int(5, 8), h = rng.int(5, 8), x = 5 + i * step + rng.int(1, 9 - w), y = 5 + j * step + rng.int(1, 9 - h); for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) z.set(x + u, y + v, VOID); if (rng.chance(.35)) for (let v = 0; v < h; v++) z.set(x + (w >> 1), y + v, FLOOR); }
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (Math.abs(x) + Math.abs(y) < 10) z.set(mid(sq) + x, mid(sr) + y, FLOOR); return { spawn: { x: mid(corner[0]) + .5, y: mid(corner[1]) + .5 }, boss: { x: mid(sq) + .5, y: mid(sr) + .5 } };
}
// three paths through the reeds that keep meeting
function carveBraid(z, rng) {
  const L = 8, R = z.w - 12, mid = z.h / 2, strands = [-1, 0, 1].map(k => { const amp = rng.range(3, 6), f = rng.range(1.2, 2.2), ph = rng.range(0, 6.28), off = k * rng.range(15, 21); return t => [L + (R - L) * t, mid + Math.sin(Math.PI * t) ** .7 * (off + amp * Math.sin(ph + t * f * 6.283))]; });
  for (const s of strands) { for (let t = 0; t <= 1; t += .006) { const [x, y] = s(t); disc(z, x, y, 2.3 + Math.sin(t * 37) * .5); } for (let i = 0; i < 4; i++) { const [x, y] = s(rng.range(.14, .84)); disc(z, x + rng.range(-1, 1), y, rng.range(3.4, 4.8)); } }
  for (const [a, b] of [[0, 1], [1, 2], [0, 1], [1, 2]]) { const t = rng.range(.2, .8), [x, y] = strands[a](t), [u, v] = strands[b](Math.min(.9, t + rng.range(-.08, .08))); for (let q = 0; q <= 1; q += .03) disc(z, x + (u - x) * q, y + (v - y) * q, 1.4); }
  disc(z, L, mid, 4); disc(z, R, mid, 7); return { spawn: { x: L + .5, y: (mid | 0) + .5 }, boss: { x: (R | 0) + .5, y: (mid | 0) + .5 } };
}
// fields with hedges between them, and a gate or two in every hedge
function carveFields(z, rng) {
  const gates = []; for (let y = 4; y < z.h - 4; y++) for (let x = 4; x < z.w - 4; x++) z.set(x, y, FLOOR);
  const split = (x, y, w, h) => { const tall = h > w || h === w && rng.chance(.5), n = tall ? h : w, m = tall ? w : h; if (n < 17) return; const at = rng.int(8, n - 9); for (let i = 0; i < m; i++) z.set(tall ? x + i : x + at, tall ? y + at : y + i, VOID); for (let i = 0, k = m > 22 ? 3 : m > 11 ? 2 : 1; i < k; i++) { const o = Math.round((i + rng.range(.25, .75)) * m / k); gates.push(tall ? [x + o, y + at] : [x + at, y + o]); } if (tall) { split(x, y, w, at); split(x, y + at + 1, w, h - at - 1); } else { split(x, y, at, h); split(x + at + 1, y, w - at - 1, h); } };
  split(4, 4, z.w - 8, z.h - 8); for (const [x, y] of gates) disc(z, x, y, 1.8); for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (x < 4 || y < 4 || x > z.w - 5 || y > z.h - 5) z.set(x, y, VOID);
  disc(z, 9, z.h - 10, 4); for (let y = 5; y < 19; y++) for (let x = z.w - 19; x < z.w - 5; x++) z.set(x, y, FLOOR); return { spawn: { x: 9.5, y: z.h - 9.5 }, boss: { x: z.w - 11.5, y: 12.5 } };
}
// ledges one above the other, joined at the ends, with a few steep steps for the impatient
function carveTerraces(z, rng) {
  const n = 5, L = 9, R = z.w - 12, Y = i => z.h - 9 - i * (z.h - 21) / (n - 1), ph = rng.range(0, 6.28), at = (i, x) => Y(i) + Math.sin(x * .19 + ph + i * 2) * 1.5;
  for (let i = 0; i < n; i++) { for (let x = L; x <= R; x += .5) disc(z, x, at(i, x), 3 + Math.sin(x * .5 + i) * .5); if (i === n - 1) break; const e = i % 2 ? L : R; for (let q = 0; q <= 1; q += .03) disc(z, e + Math.sin(q * 3.14) * (i % 2 ? -1.5 : 1.5), at(i, e) + (at(i + 1, e) - at(i, e)) * q, 2.4); const x = rng.range(L + 13, R - 13); for (let q = 0; q <= 1; q += .04) disc(z, x, at(i, x) + (at(i + 1, x) - at(i, x)) * q, 1.4); }
  const b = [R - 1, at(n - 1, R - 1)]; disc(z, ...b, 7.4); return { spawn: { x: L + .5, y: (at(0, L) | 0) + .5 }, boss: { x: (b[0] | 0) + .5, y: (b[1] | 0) + .5 } };
}
// the boss in the first of them, the way in from whichever is furthest to walk
const ends = (z, list) => { const d = z.flood(list[0].cx, list[0].cy), v = o => d[(o.cx | 0) + (o.cy | 0) * z.w], far = list.reduce((a, b) => v(b) > v(a) ? b : a); return { spawn: { x: (far.cx | 0) + .5, y: (far.cy | 0) + .5 }, boss: { x: (list[0].cx | 0) + .5, y: (list[0].cy | 0) + .5 } }; };
const carveWatch = z => { disc(z, z.w / 2, z.h / 2, 17.5); return { spawn: { x: 23.5, y: 27.5 }, boss: { x: 34.5, y: 12.5 } }; };
const carveArena = z => { disc(z, z.w / 2, z.h / 2, 17.5); return { spawn: { x: 12.5, y: 33.5 }, boss: { x: 25.5, y: 19.5 } }; };
const disc = (z, cx, cy, r) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (x > 1 && y > 1 && x < z.w - 2 && y < z.h - 2 && Math.hypot(x - cx, y - cy) <= r) z.set(x, y, FLOOR); };
function carveRooms(z, rng) {
  const rooms = [];
  for (let i = 0; i < 240 && rooms.length < 15; i++) {
    const big = rooms.length === 0, rw = big ? 14 : rng.int(6, 12), rh = big ? 14 : rng.int(6, 12);
    const x = rng.int(3, z.w - rw - 4), y = rng.int(3, z.h - rh - 4);
    if (rooms.some(r => x < r.x + r.w + 3 && x + rw + 3 > r.x && y < r.y + r.h + 3 && y + rh + 3 > r.y)) continue;
    rooms.push({ x, y, w: rw, h: rh, cx: x + rw / 2, cy: y + rh / 2, round: !big && rng.chance(.2) });
  }
  for (const r of rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (!r.round || ((x + .5 - r.cx) / (r.w / 2)) ** 2 + ((y + .5 - r.cy) / (r.h / 2)) ** 2 <= 1) z.set(x, y, FLOOR);
  const hall = (a, b) => {
    const w = rng.int(2, 3); let x = a.cx | 0, y = a.cy | 0; const tx = b.cx | 0, ty = b.cy | 0, first = rng.chance(.5);
    const go = horiz => { while (horiz ? x !== tx : y !== ty) { if (horiz) x += Math.sign(tx - x); else y += Math.sign(ty - y); for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) z.set(x + i, y + j, FLOOR); } };
    go(first); go(!first);
  };
  // minimum spanning tree plus a few loops
  const inT = [rooms[0]], out = rooms.slice(1);
  while (out.length) {
    let best = null;
    for (const a of inT) for (const b of out) { const d = Math.hypot(a.cx - b.cx, a.cy - b.cy); if (!best || d < best.d) best = { a, b, d }; }
    hall(best.a, best.b); inT.push(best.b); out.splice(out.indexOf(best.b), 1);
  }
  for (let i = 0; i < 4; i++) { const a = rng.pick(rooms), b = rng.pick(rooms); if (a !== b && Math.hypot(a.cx - b.cx, a.cy - b.cy) < 28) hall(a, b); }
  const boss = rooms[0]; let spawn = rooms[1]; const d = z.flood(boss.cx, boss.cy);
  for (const r of rooms) if (d[(r.cx | 0) + (r.cy | 0) * z.w] > d[(spawn.cx | 0) + (spawn.cy | 0) * z.w]) spawn = r;
  z.rooms = rooms;
  return { spawn: { x: (spawn.cx | 0) + .5, y: (spawn.cy | 0) + .5 }, boss: { x: (boss.cx | 0) + .5, y: (boss.cy | 0) + .5 } };
}
const PROPS = {
  flats: [['bones', 0], ['rock', 1], ['anchor', 1], ['salt', 0], ['boat', 1]], wreck: [['mast', 1], ['crate', 1], ['planks', 0], ['rope', 0], ['boat', 1]],
  chapel: [['pillar', 1], ['candles', 0, 1], ['pew', 1], ['bones', 0]], crypt: [['kelp', 0], ['coffin', 1], ['pillar', 1], ['glow', 0, 1], ['bones', 0]],
  foundry: [['vent', 0, 1], ['coral', 1], ['crate', 1], ['anvil', 1]], throne: [['pearl', 0, 1], ['pillar', 1], ['coral', 1], ['kelp', 0]], quay: [['crate', 1], ['rope', 0]],
  drain: [['chain', 0], ['tap', 1], ['bones', 0], ['grate', 0], ['tubes', 1]], works: [['bigcog', 1], ['pipe', 1], ['gauge', 1, 1], ['grate', 0], ['anvil', 1]], above: [['moonrock', 1], ['starlamp', 0, 1], ['ribs', 0], ['anchor', 1], ['moonrock', 1]],
  raft: [['crate', 1], ['rope', 0], ['buoy', 1, 1], ['mast', 1], ['planks', 0], ['crate', 1]], post: [['mailsack', 1], ['letters', 0], ['candles', 0, 1], ['crate', 1], ['letters', 0]], farquay: [['deadlamp', 1], ['crate', 1], ['rope', 0], ['deadlamp', 1], ['glow', 0, 1]],
  reeds: [['reeds', 0], ['willow', 1], ['lily', 0], ['boat', 1], ['reeds', 0], ['print', 0]], orchard: [['appletree', 1], ['hive', 1], ['apples', 0], ['appletree', 1], ['basket', 1], ['print', 0]], spring: [['pine', 1], ['drift', 0], ['cairn', 1], ['icelamp', 1, 1], ['pine', 1], ['print', 0]],
  pier: [['bulbs', 1, 1], ['telescope', 1], ['ticket', 0], ['stall', 1], ['ticket', 0], ['seat', 1]], hotel: [['palm', 1], ['floorlamp', 1, 1], ['rug', 0], ['flitchair', 1], ['luggage', 1], ['rug', 0]], sands: [['brolly', 1], ['towel', 0], ['bucket', 0], ['windbreak', 1], ['starfish', 0], ['towel', 0], ['brolly', 1]],
  paper: [['papertree', 1], ['bigpin', 1], ['foldhouse', 1], ['scalebar', 0], ['flagpin', 1, 1], ['papertree', 1]], dragons: [['woodpalm', 1], ['curlwave', 0], ['banner', 1], ['sunlamp', 1, 1], ['woodpalm', 1], ['curlwave', 0]], blank: [['halftree', 1], ['inkpot', 1], ['guide', 0], ['desklamp', 1, 1], ['pencilpot', 1], ['guide', 0]],
  luggage: [['casepile', 1], ['trolley', 1], ['lostcoats', 1], ['floorlabel', 0], ['bankerlamp', 1, 1], ['casepile', 1]], attic: [['sheeted', 1], ['teachest', 1], ['rockinghorse', 1], ['rag', 0], ['skylight', 1, 1], ['sheeted', 1]], well: [['mossrock', 1], ['coinheap', 0], ['ropecoil', 1], ['fernclump', 1], ['wishlight', 1, 1], ['coinheap', 0]],
  thatnight: [['nightlamp', 1, 1], ['handcart', 1], ['fishbarrels', 1], ['puddlelight', 0], ['potplants', 1], ['fishbarrels', 1]], flit: [['wardrobetop', 1], ['kitchenrange', 1], ['flitchair', 1], ['onespoon', 0], ['standardlamp', 1, 1], ['bundle', 1]], wentin: [['sunkpost', 1], ['weedlong', 1], ['lostboot', 0], ['shaft', 0, 1], ['oldanchor', 1], ['weedlong', 1]],
  halt: [['luggage', 1], ['ganglamp', 1, 1], ['churn', 1], ['ticket', 0], ['slats', 1], ['ganglamp', 1, 1]], fallow: [['birch', 1], ['stump', 1], ['leaves', 0], ['caps', 0, 1], ['birch', 1], ['leaves', 0]], house: [['bigcup', 1], ['spool', 1], ['button', 0], ['nightlight', 1, 1], ['bigbook', 1], ['button', 0]],
  dive: [['kelp', 0], ['tubes', 1], ['starfish', 0], ['anchor', 1], ['kelp', 0], ['pearl', 0, 1], ['pillar', 1], ['boat', 1]],
  shelf: [['tubes', 1], ['kelp', 0], ['starfish', 0], ['anchor', 1], ['boat', 1], ['starfish', 0]], glass: [['shard', 1, 1], ['shard', 1], ['pearl', 0, 1], ['starfish', 0]], brink: [['bell', 1], ['kelp', 0], ['pillar', 1], ['pearl', 0, 1], ['tubes', 1]],
};
export function makeZone(id, seed, { tide = false, ch = {} } = {}) {
  const def = zoneDef(id); if (!def) return null;
  if (def.chase && def.lvl !== 20) { const z = makeZone(chaseId(def.chase, 20), seed); z.id = id; z.def = def; for (const m of z.mobs) m.lvl = Math.max(1, m.lvl + def.lvl - 20); return z; } // the same creatures in the same places for a beginner and for a veteran
  if (def.sail) return makeDeck(new Zone(id, def.size, def.size), def, seed, FLOOR, POOL);
  if (def.gates) return makeGates(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, POOL); if (def.slot) return makeSlot(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, POOL); if (def.dine) return makeDine(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, POOL); if (def.last) return makeLast(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, POOL);
  if (def.leak) return makeShip(new Zone(id, def.size, def.size), def, FLOOR, WALL, VOID); if (def.hide) return makeStore(new Zone(id, def.size, def.size), def, FLOOR, WALL); if (def.games) return makeRaft(new Zone(id, def.size, def.size), def, FLOOR, VOID); if (def.golf) return makeGolf(new Zone(id, def.size, def.size), def, FLOOR, WALL, POOL); if (def.tug !== undefined) return makeTug(new Zone(id, def.size, def.tall), def, FLOOR, WALL, POOL); if (def.ball) return makePitch(new Zone(id, def.size, def.tall), def, FLOOR, POOL);
  if (def.sketch) return makeSketch(new Zone(id, def.size, def.size), def, PROPS.paper, FLOOR, WALL, VOID);
  if (def.giant) return makeGiant(new Zone(id, def.size, def.size), def, PROPS[def.set] || PROPS.flats, FLOOR, WALL, VOID);
  if (def.villain) return makeVillain(new Zone(id, def.size, def.size), def, PROPS[def.set] || PROPS.flats, FLOOR, WALL, VOID);
  if (def.quilt) return makeQuilt(new Zone(id, def.size, def.tall), def, seed, FLOOR, WALL, POOL);
  if (def.bank) return makeBank(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL); if (def.house) return makeHouse(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, POOL); if (def.stage) return makePlay(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, POOL); if (def.rail) return makeMail(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, POOL); if (def.lane) return makeLane(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, POOL); if (def.pike) return makePike(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, POOL); if (def.line) return makeLine(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, POOL);
  if (def.cellar) return makeCellar(new Zone(id, def.size, def.size), def, FLOOR, WALL, VOID, POOL);
  if (def.hoard) return makeHoard(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, VOID, POOL);
  if (def.under) return makeUnder(new Zone(id, def.size, def.size), def, seed, FLOOR, WALL, VOID, POOL); if (def.galley) return makeGalley(new Zone(id, 30, 30), ch, FLOOR, WALL, POOL); if (def.arcade) return makeArcade(new Zone(id, 30, 30), ch, FLOOR, WALL, POOL); if (def.loft) return makeLoft(new Zone(id, 30, 30), ch, FLOOR, WALL, POOL);
  if (def.town) { const z = makeTown(id, def, tide, ch.quests?.includes('q15'), ch.quests?.includes('q18'), ch.quests?.includes('q21'), ch.quests?.includes('q24'), ch.quests?.includes('q27'), ch.quests?.includes('q30'), ch.quests?.includes('q33')); z.lights.push(...townLights(ch)); if ((ch.quests?.length || 0) >= HULL_AFTER) { z.npcs.push({ k: 'slip', name: 'The Whole Lot', ...BERTH }); z.props = z.props.filter(p => !(p.k === 'boat' && p.y < 3)); } if (cellarsOpen(ch)) z.npcs.push({ ...TRAP }); if ((ch.quests?.length || 0) >= CARD_FROM) z.npcs.push({ ...RACK }); if ((ch.quests?.length || 0) >= COAT_FROM) { z.npcs.push({ ...COATS }); z.set(COATS.x, COATS.y, POOL); } if ((ch.quests?.length || 0) >= TUB_AFTER) { z.npcs.push({ ...TUB }); z.set(TUB.x, TUB.y, POOL); } if (ch.quests && sparksOpen(ch)) { z.npcs.push({ ...BENCH }); z.set(BENCH.x, BENCH.y, POOL); } if (caseOpen(ch)) { z.npcs.push({ k: 'law', name: 'Constable Tench', ...LAW, look: TENCH }); z.set(LAW.x, LAW.y, POOL); } if (innOpen(ch)) { z.npcs.push({ k: 'inn', name: 'Mrs. Cuttle, rooms to let', ...INN, look: { coat: '#6d4a78', trim: '#f0d9a6', skin: '#c98e66' } }); z.set(INN.x, INN.y, POOL); } if ((ch.quests?.length || 0) >= STALL_FROM) { z.npcs.push({ ...STALL }); z.set(STALL.x, STALL.y, POOL); } if (ch.quests && isOpen(ch)) z.npcs.push({ k: 'stairs', name: 'The Penny Arcade', to: 'arcade', ...DOOR }); if (ch.quests) { const two = benchNpcs(ch); if (two.length) { z.npcs.push(...two); for (const n of two) z.set(n.x, n.y, POOL); } if (pastOpen(ch) && !two.some(n => n.came === ch.cls)) { const n = pastNpc(ch); z.npcs.push(n); z.set(n.x, n.y, POOL); } } const s = steedNpc(ch); if (s) { z.npcs.push(s); z.set(s.x, s.y, POOL); } return z; }
  let z, spots, rng, dist, tries = 0;
  do { // reject the odd cramped roll
    rng = new Rng(hash((def.dive ? 'dive' : id) + ':' + seed + ':' + tries++));
    z = new Zone(id, def.size, def.size); z.def = def; z.seed = seed;
    spots = def.fall ? carveFall(z, rng, disc, FLOOR, VOID) : def.gen === 'open' ? carveOpen(z, rng) : def.gen === 'ring' || def.past ? carveRing(z, disc, VOID) : def.yard ? carveYard(z, disc) : def.gen === 'derby' ? carveDerby(z, disc, def.derby) : def.gen === 'watch' ? carveWatch(z) : def.gen === 'arena' ? carveArena(z) : def.gen === 'spiral' ? carveSpiral(z, rng) : def.gen === 'isles' ? carveIsles(z, rng) : def.gen === 'raft' ? carveRaft(z, rng) : def.gen === 'stacks' ? carveStacks(z, rng) : def.gen === 'streets' ? carveStreets(z, rng) : def.gen === 'braid' ? carveBraid(z, rng) : def.gen === 'fields' ? carveFields(z, rng) : def.gen === 'terraces' ? carveTerraces(z, rng) : def.gen === 'pier' ? carvePier(z, rng, disc, FLOOR) : def.gen === 'hotel' ? carveHotel(z, rng, FLOOR) : def.gen === 'sands' ? carveSands(z, rng, disc, FLOOR, VOID) : def.gen === 'rails' ? carveRails(z, rng, disc, FLOOR, VOID) : def.gen === 'fallow' ? carveFallow(z, rng, disc) : def.gen === 'house' ? carveHouse(z, rng, FLOOR, VOID) : def.gen === 'paper' ? carvePaper(z, rng, disc, FLOOR) : def.gen === 'dragons' ? carveDragons(z, rng, disc) : def.gen === 'blank' ? carveBlank(z, rng, disc, FLOOR, VOID) : def.gen === 'luggage' ? carveLuggage(z, rng, disc, FLOOR) : def.gen === 'attic' ? carveAttic(z, rng, disc, FLOOR, VOID) : def.gen === 'well' ? carveWell(z, rng, disc, FLOOR, VOID) : def.gen === 'thatnight' ? carveNight(z, rng, disc, FLOOR, VOID) : def.gen === 'flit' ? carveFlit(z, rng, disc, FLOOR, VOID) : def.gen === 'wentin' ? carveWentin(z, rng, disc, FLOOR, VOID) : def.gen === 'bottle' ? carveBottle(z, rng, FLOOR, VOID) : carveRooms(z, rng);
    dist = z.flood(spots.spawn.x, spots.spawn.y);
    z.area = dist.reduce((n, d) => n + (d >= 0), 0);
  } while (tries < 12 && !def.ring && !def.yard && !def.past && !def.fall && (z.area < (def.jar ? 700 : 850) || dist[(spots.boss.x | 0) + (spots.boss.y | 0) * z.w] < 25));
  if (def.yarn) nearer(z, spots, dist, rng); for (let i = 0; i < z.t.length; i++) if (z.t[i] === FLOOR && dist[i] < 0) z.t[i] = VOID;
  if (def.derby) { // the course stands in shallow water, with whatever washed up beside it
    for (let i = 0; i < z.t.length; i++) if (z.t[i] === VOID) z.t[i] = POOL; z.spawn = spots.spawn; z.bossAt = spots.boss; z.exit = null; z.finds = []; const T = trackOf(def.derby), kinds = PROPS[def.set].filter(k => k[1]); for (const q of [...T.pads, ...T.brine]) z.lights.push({ x: q.x, y: q.y, r: 4 });
    for (let i = 0; i < 400 && z.props.length < 46; i++) { const x = rng.range(3, z.w - 3), y = rng.range(3, z.h - 3), d = Math.sqrt(Math.min(...T.P.map(p => (p.x - x) ** 2 + (p.y - y) ** 2))); if (d > 4.3 && d < 10 && !z.props.some(p => Math.hypot(p.x - x, p.y - y) < 3)) z.props.push({ k: rng.pick(kinds)[0], x, y, v: rng.int(0, 3), solid: true }); } return z;
  }
  // walls wrap the floor
  for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (z.at(x, y) === VOID) {
    let near = false; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (z.at(x + i, y + j) === FLOOR) near = true;
    if (near || def.gen === 'streets' && x > 4 && y > 4 && x < z.w - 5 && y < z.h - 5) z.t[x + y * z.w] = WALL; // houses have roofs
  }
  z.spawn = spots.spawn; z.bossAt = spots.boss; z.exit = def.next || def.deep || def.high || def.jar || def.yarn ? { x: spots.boss.x, y: spots.boss.y } : null;
  if (def.yard) return dressYard(z, POOL);
  if (def.ring || def.past) { z.finds = []; for (let i = 0; i < 8; i++) { const q = (i + .5) / 8 * 6.283, x = MID + Math.cos(q) * 9.6, y = MID + Math.sin(q) * 9.6; if (i % 2) z.lights.push({ x, y, r: 4.4, k: 'candles' }); z.props.push({ k: i % 2 ? 'candles' : i % 4 ? 'crate' : 'anchor', x, y, v: i % 4, solid: true }); z.set(x, y, POOL); } return z; }
  const tiles = []; for (let i = 0; i < dist.length; i++) if (dist[i] > 0 && z.t[i] === FLOOR) tiles.push(i);
  const far = (x, y, p, d) => Math.hypot(x - p.x, y - p.y) > d;
  const roomy = (x, y) => { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (!z.open(x + i, y + j)) return false; return true; };
  const line = (y, d) => !!z.rails && z.rails.some(r => Math.abs(y + .5 - r) < d); // nothing stands on a railway line for long
  // pools: seen through, never walked on. Each is undone if it would cut the map.
  for (let i = 0; i < 9; i++) {
    const c = rng.pick(tiles), x = c % z.w, y = (c / z.w) | 0; if (!far(x, y, z.spawn, 6) || !far(x, y, z.bossAt, 8) || line(y, 3.5)) continue;
    const keep = z.t.slice(), r = rng.range(1, 2.2);
    for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) if (Math.hypot(j, k) <= r && z.open(x + k, y + j)) z.set(x + k, y + j, POOL);
    const f = z.flood(z.spawn.x, z.spawn.y); let cut = false;
    for (let q = 0; q < z.t.length; q++) if (z.t[q] === FLOOR && f[q] < 0) { cut = true; break; }
    if (cut) z.t = keep;
  }
  const kinds = PROPS[def.set], taken = new Set();
  for (let i = 0; i < z.area / 13; i++) {
    const c = rng.pick(tiles), x = c % z.w, y = (c / z.w) | 0, [k, solid, light] = rng.pick(kinds);
    if (taken.has(c) || !far(x, y, z.spawn, 4) || !far(x, y, z.bossAt, 7) || z.t[c] !== FLOOR || (solid && !roomy(x, y)) || line(y, 1)) continue;
    taken.add(c); z.props.push({ k, x: x + .5, y: y + .5, v: rng.int(0, 3), solid });
    if (solid) for (const o of [0, 1, -1, z.w, -z.w, z.w + 1, z.w - 1, -z.w + 1, -z.w - 1]) taken.add(c + o);
    if (light) z.lights.push({ x: x + .5, y: y + .5, r: 3.4, k });
  }
  for (const p of z.props) if (p.solid) z.set(p.x, p.y, POOL); // blocks feet, not eyes
  const spots2 = tiles.filter(c => z.t[c] === FLOOR && !taken.has(c) && !line((c / z.w) | 0, 1));
  for (let i = 0; i < 40 && z.chests.length < (def.chart?.includes('A') ? 7 : 5); i++) { const c = rng.pick(spots2), x = c % z.w + .5, y = ((c / z.w) | 0) + .5; if (far(x, y, z.spawn, 14) && z.chests.every(o => far(x, y, o, 10)) && roomy(x, y)) z.chests.push({ id: z.chests.length, x, y, big: z.chests.length === 0 }); }
  if (def.fall) return fillFall(z, def, rng, spots2, far);
  if (def.whale) { for (const p of z.props) if (p.solid) z.set(p.x, p.y, FLOOR); z.props = z.props.filter(p => !p.solid && Math.hypot(p.x - WMID, p.y - WMID) > 14); z.lights = []; for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (Math.hypot(x + .5 - WMID, y + .5 - WMID) < 15) z.set(x, y, FLOOR); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3; z.props.push({ k: 'ribs', x: WMID + Math.cos(a) * 16.4, y: WMID + Math.sin(a) * 16.4, v: i % 4 }); } placeWhale(z, def); return z; }
  if (def.watch) { // nothing here but the lamp, and room to move around it
    for (const p of z.props) if (Math.hypot(p.x - SPOT, p.y - SPOT) < 5) { p.gone = true; if (p.solid) z.set(p.x, p.y, FLOOR); } z.props = z.props.filter(p => !p.gone); z.lights = z.lights.filter(l => Math.hypot(l.x - SPOT, l.y - SPOT) >= 5); z.chests = []; for (let y = 19; y < 29; y++) for (let x = 19; x < 29; x++) if (Math.hypot(x + .5 - SPOT, y + .5 - SPOT) < 5) z.set(x, y, FLOOR); z.set(SPOT | 0, SPOT | 0, POOL); z.props.push({ k: 'lighthouse', x: SPOT, y: SPOT, v: 0 }); return z;
  }
  if (def.gen !== 'arena') {
    // the second chest is often cursed: opening it means a fight
    for (const c of z.chests) c.cursed = def.eff?.cursed || def.chart?.includes('B') && c.id > 0 && c.id < 4 || c.id === 1 && def.lvl > 4 && rng.chance(.7);
    for (let i = 0, k = rng.shuffle(Object.keys(SHRINES)); i < (def.chart?.includes('G') ? 200 : 60) && z.shrines.length < (def.chart?.includes('G') ? 5 : 3); i++) { const c = rng.pick(spots2), x = c % z.w, y = (c / z.w) | 0; if (far(x, y, z.spawn, 10) && far(x, y, z.bossAt, 8) && roomy(x, y) && [...z.shrines, ...z.chests].every(o => far(x, y, o, 9))) { z.shrines.push({ id: z.shrines.length, k: k[z.shrines.length], x: x + .5, y: y + .5 }); z.set(x, y, POOL); } }
    if (def.lvl > 2 && rng.chance(.35)) for (let i = 0; i < 40; i++) { const c = rng.pick(spots2), x = c % z.w + .5, y = ((c / z.w) | 0) + .5; if (z.open(x, y) && far(x, y, z.spawn, 15) && far(x, y, z.bossAt, 10)) { z.treasure = { x, y }; break; } }
  }
  if (def.dive) { z.treasure = null; for (const c of z.chests) c.cursed = false; spawnMobs(z, def, rng, spots2, far); placeSmash(z, def, seed, spots2); giveHabits(z, def, seed); return z; } // nobody down here has the breath for a riddle
  spawnMobs(z, def, rng, spots2, far); placeFinds(z, def, seed, spots2); placeScenes(z, def, seed, spots2); placeSmash(z, def, seed, spots2); placeHatch(z, def, seed, spots2); placeSight(z, def, seed); placeSlate(z); giveHabits(z, def, seed); giveCallers(z, def, seed, t => MONSTERS[t]?.ai); placeQuick(z, def, seed); // last, so nothing is put down across a patrol
  return z;
}
// A room on the way down: no chests, no shrines, only whoever lives there.
function fillFall(z, def, rng, tiles, far) {
  z.chests = []; z.shrines = []; z.finds = []; z.scenes = []; z.smash = []; let id = 0; const k = def.fall.k, put = (type, x, y, rar, extra) => { const p = z.nearestFree(x, y, MONSTERS[type].r); if (Math.hypot(p.x - z.spawn.x, p.y - z.spawn.y) > 6.2) z.mobs.push({ id: id++, type, x: p.x, y: p.y, rar, lvl: def.lvl, ...extra }); };
  if (def.boss) { put(def.boss, z.bossAt.x, z.bossAt.y + 1, 3); return z; }
  const centres = []; for (let i = 0; i < 400 && centres.length < def.packs; i++) { const c = rng.pick(tiles), x = c % z.w + .5, y = (c / z.w | 0) + .5; if (far(x, y, z.spawn, 9) && centres.every(o => far(x, y, o, 4.5))) centres.push({ x, y }); }
  centres.forEach((o, i) => {
    const type = rng.pick(def.mobs), heavy = MONSTERS[type].hp > 1.8, n = k === 's' ? rng.int(7, 9) : k === 'r' ? 3 : heavy ? 2 : rng.int(4, 5), lead = k === 'h' && i < 2; for (let j = 0; j < n; j++) { const a = rng.range(0, 6.28), d = rng.range(.4, k === 's' ? 2.6 : 1.9), first = lead && !j; put(j && rng.chance(.2) ? rng.pick(def.mobs) : type, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d, first ? 2 : j < 1 && k === 'f' && rng.chance(.5) ? 1 : 0, first ? { mods: rng.shuffle(powersFor(def.lvl)).slice(0, howMany(def.lvl)), nm: rng.pick(RARE_NAMES[0]) + rng.pick(RARE_NAMES[1]) } : null); }
  }); return z;
}
function spawnMobs(z, def, rng, tiles, far) {
  const eff = def.eff || { packs: 1, rares: 1 }; let id = 0;
  const maxD = Math.hypot(z.bossAt.x - z.spawn.x, z.bossAt.y - z.spawn.y);
  const push = (type, x, y, rar, extra) => {
    const p = z.nearestFree(x, y, MONSTERS[type].r), t = Math.min(1, Math.hypot(x - z.spawn.x, y - z.spawn.y) / maxD);
    z.mobs.push({ id: id++, type, x: p.x, y: p.y, rar, lvl: Math.round(def.lvl + (def.top - def.lvl) * t), ...extra });
  };
  if (def.boss) push(def.boss, z.bossAt.x, z.bossAt.y, 3); if (z.mobs[0]) z.mobs[0].lvl = def.top; if (z.treasure) push('snail', z.treasure.x, z.treasure.y, 2, { nm: 'Runaway snail' });
  const packs = Math.round(def.packs * eff.packs), centres = []; let met = 0;
  for (let i = 0, tries = 0; i < packs && tries < 900; tries++) {
    const c = rng.pick(tiles), x = c % z.w + .5, y = ((c / z.w) | 0) + .5;
    if (!far(x, y, z.spawn, 9) || !far(x, y, z.bossAt, 9) || centres.some(o => !far(x, y, o, 5))) continue;
    centres.push({ x, y }); i++;
    const type = rng.pick(def.mobs), r = rng.next(), soft = def.lvl === 1 && !far(x, y, z.spawn, 30), kind = soft ? 0 : r < .09 * eff.rares ? 2 : r < .28 ? 1 : 0; // the first stretch of the first zone is for learning
    if (def.within && Math.hypot(x - z.spawn.x, y - z.spawn.y) > maxD * .38 && (met < 2 || rng.chance(.17))) { // somebody the door never told you about, with a crowd
      met++; for (let k = 0, n = rng.int(4, 6); k < n; k++) { const a = rng.range(0, 6.28), d = rng.range(.4, 1.9), own = !k || k === 1 && rng.chance(.4), lead = kind === 2 && !k; push(own ? def.within : type, x + Math.cos(a) * d, y + Math.sin(a) * d, lead ? 2 : kind === 1 && k < 3 ? 1 : 0, lead ? { pk: i, mods: rng.shuffle(powersFor(def.lvl)).slice(0, howMany(def.lvl)), nm: rng.pick(RARE_NAMES[0]) + rng.pick(RARE_NAMES[1]) } : { pk: i }); } continue;
    }
    const n = MONSTERS[type].hp > 1.8 ? rng.int(2, 3) - soft : rng.int(4, 7) - 2 * (def.lvl === 1);
    for (let k = 0; k < n; k++) {
      const a = rng.range(0, 6.28), d = rng.range(.4, 1.9);
      const lead = kind === 2 && k === 0;
      push(rng.chance(.85) || lead ? type : rng.pick(def.mobs), x + Math.cos(a) * d, y + Math.sin(a) * d, lead ? 2 : kind === 1 && k < 3 ? 1 : 0,
        lead ? { pk: i, mods: rng.shuffle(powersFor(def.lvl)).slice(0, howMany(def.lvl)), nm: rng.pick(RARE_NAMES[0]) + rng.pick(RARE_NAMES[1]) } : { pk: i });
    }
  }
  // Two things that only a mark on the chart puts here: keepers for the big chest, and somebody else's captain.
  const named = () => rng.pick(RARE_NAMES[0]) + rng.pick(RARE_NAMES[1]), some = n => rng.shuffle(powersFor(def.lvl)).slice(0, n);
  if (def.chart?.includes('V') && z.chests[0]) { const c = z.chests[0]; c.cursed = false; z.vault = []; for (let i = 0; i < 4; i++) { z.vault.push(id); push(rng.pick(def.mobs), c.x + [1.6, -1.6, 0, 0][i], c.y + [0, 0, 1.6, -1.6][i], 2, { mods: some(1), nm: named() }); } }
  if (def.chart?.includes('N')) { let at = null, bs = 1e9; for (let i = 0; i < 50; i++) { const c = rng.pick(tiles), x = c % z.w + .5, y = ((c / z.w) | 0) + .5, s = Math.abs(Math.hypot(x - z.spawn.x, y - z.spawn.y) - Math.hypot(x - z.bossAt.x, y - z.bossAt.y)); if (s < bs && far(x, y, z.spawn, 12)) { bs = s; at = { x, y }; } } if (at) push(rng.pick(['knight', 'husk', 'acolyte']), at.x, at.y, 2, { mods: some(3), nm: 'The nameless captain', rival: true }); }
}
// The Promenade: a second deck at the end of the pier, for everything that is only for fun.
export const onProm = (x, y) => x >= 8 && x <= 21 && y >= 29 && y <= 39 || x >= 13 && x <= 16 && y > 26 && y <= 41 || x >= 21 && x <= 25 && y >= 33 && y <= 37;
function makeTown(id, def, tide, home, stream, autumn, train, mapped, found, brought) {
  const z = new Zone(id, 30, 44); z.tide = tide; z.def = tide ? { ...def, blurb: 'The tide is in.' } : def; z.seed = 0;
  for (let y = 0; y < 44; y++) for (let x = 0; x < 30; x++) {
    const pier = onProm(x, y) || (x >= 7 && x <= 22 && y >= 8 && y <= 21) || (x >= 13 && x <= 16 && y >= 3 && y <= 26) || (x >= 3 && x <= 26 && y >= 13 && y <= 16);
    z.set(x, y, pier ? FLOOR : POOL);
  }
  z.spawn = { x: 15, y: 17 };
  z.exit = { x: 25.5, y: 15 };
  z.npcs = [
    { k: 'trader', name: 'Odile, salt trader', x: 10, y: 10.5, look: { coat: '#a8572f', trim: '#f0d9a6', skin: '#b97f58' } },
    { k: 'bench', name: 'Tinker\'s bench', x: 19.5, y: 10 },
    { k: 'stash', name: 'Your locker', x: 12, y: 19.5 },
    { k: 'keeper', name: 'Wick, lamp keeper', x: 18.5, y: 19.5, look: { coat: '#33475f', trim: '#ffe2a3', skin: '#8a5a3c' } },
    { k: 'builder', name: 'Marn, who builds things', x: 13, y: 9.3, look: { coat: '#d9954a', trim: '#33475f', skin: '#c98e66' } },
    { k: 'board', name: 'Bounty board', x: 8.5, y: 17.5 }, { k: 'shells', name: 'Shells, a table game', x: 19.2, y: 37.3 }, { k: 'band', name: 'The bandstand', ...STAND },
    { k: 'way', name: 'Wayfinder', x: 15, y: 12.5 }, { k: 'stairs', name: 'Stairs to the lamp room', to: 'loft', ...STAIRS }, { k: 'stairs', name: 'The galley', to: 'galley', ...HATCH }, { k: 'stairs', name: 'The practice yard', to: 'yard', ...GATE },
    { ...MAT }, { ...HUT }, { ...PAPERS }, { k: 'crew', name: 'Ruda, hands for hire', x: 16.8, y: 9.2, look: { coat: '#8a7440', trim: '#f3ead2', skin: '#9c6644' } },
  ];
  z.props = [{ k: 'crate', x: 8.5, y: 9.5, v: 0 }, { k: 'crate', x: 8.5, y: 11.5, v: 2 }, { k: 'crate', x: 21.5, y: 20.5, v: 1 }, { k: 'boat', x: 14.5, y: 1.5, v: 0 }, { k: 'boat', x: 27.5, y: 20.5, v: 1 }, { k: 'mast', x: 5.5, y: 7.5, v: 1 }, { k: 'seat', x: 17.5, y: 39.5, v: 0 }, { k: 'seat', x: 11.5, y: 39.5, v: 0 }, { k: 'crate', x: 21.5, y: 38.5, v: 2 }, { k: 'boat', x: 24.5, y: 34.5, v: 1 }, { k: 'boat', x: 5.5, y: 36.5, v: 0 }];
  // Until the Moon is beaten the harbour stands on dry seabed. Afterwards there is a sea in it, and people.
  if (tide) {
    z.props.push({ k: 'boat', x: 18.5, y: 24.5, v: 0 }, { k: 'boat', x: 5.5, y: 19.5, v: 1 }, { k: 'mast', x: 24.5, y: 9.5, v: 0 });
    z.npcs.push({ k: 'fish', name: 'Fishing spot', x: 15, y: 40.8 }, { k: 'folk', who: 0, name: 'Pell, first boat back', x: 20.5, y: 13.5, look: { coat: '#3f7d6a', trim: '#e9d7a0', skin: '#d8a27c' } }, { k: 'folk', who: 1, name: 'Sister Anse', x: 9.5, y: 14.5, look: { coat: '#6a4a7a', trim: '#e8dcf4', skin: '#7a4b33' } }, { k: 'folk', who: 2, name: 'Tam, aged seven', x: 15.5, y: 23.5, look: { coat: '#c4703f', trim: '#ffe2a3', skin: '#c98e66' } });
    if (home) z.npcs.push({ k: 'folk', who: 3, name: 'Corrie, home at last', x: 16.4, y: 5.5, look: { coat: '#b5503c', trim: '#f3ead2', skin: '#a96f4b' } });
    if (stream) { z.npcs.push({ k: 'folk', who: 4, name: 'Ness, down from the orchard', x: 13.5, y: 21.5, look: { coat: '#6a9a4f', trim: '#ffe2c4', skin: '#e0a884' } }); z.props.push({ k: 'trough', x: 11, y: 21.5, v: 0 }); }
    if (found) z.npcs.push({ k: 'folk', who: 11, name: 'Mr Tagg, who kept everything', x: 14.1, y: 14.6, look: { coat: '#4a5a4a', trim: '#e8c98a', skin: '#d9a982' } });
    if (brought) z.npcs.push({ k: 'folk', who: 12, name: 'Joan, with the milk', x: 21.2, y: 19.3, look: { coat: '#e8ecee', trim: '#5f8fb0', skin: '#b87a52' } });
    if (mapped) z.npcs.push({ k: 'folk', who: 10, name: 'Wren, who draws the maps', x: 26.4, y: 15.8, look: { coat: '#3f6f8c', trim: '#f6f0de', skin: '#e3b48e' } });
    if (train) { z.npcs.push({ k: 'folk', who: 9, name: 'Perrin, who checked the tickets', x: 12.4, y: 12.2, look: { coat: '#2c3a5c', trim: '#e8c25a', skin: '#c98e66' } }); }
    if (autumn) { z.npcs.push({ k: 'folk', who: 5, name: 'Dot, who had the tea van', x: 18.5, y: 17.5, look: { coat: '#c98a5c', trim: '#f5efdf', skin: '#e3b28e' } }); z.props.push({ k: 'seat', x: 20.5, y: 17.5, v: 0 }); }
  } else z.props.push({ k: 'anchor', x: 4.5, y: 10.5, v: 0 }, { k: 'bones', x: 10.5, y: 25.5, v: 0 }, { k: 'rock', x: 25.5, y: 10.5, v: 1 }, { k: 'rock', x: 19.5, y: 5.5, v: 2 }, { k: 'bones', x: 23.5, y: 24.5, v: 0 }, { k: 'anchor', x: 6.5, y: 24.5, v: 0 });
  for (const [x, y] of [[7.5, 8.5], [22.5, 8.5], [7.5, 21.5], [22.5, 21.5], [13.5, 4.5], [13.5, 26.5], [25.5, 13.5], [3.5, 16.5], [8.5, 32.5], [21.5, 29.5], [8.5, 39.5], [21.5, 39.5], [13.5, 41.5]]) { z.props.push({ k: 'lamp', x, y, v: 0 }); z.lights.push({ x, y, r: 5, k: 'lamp' }); }
  z.props = z.props.filter(p => !siteAt(p.x, p.y));
  for (const p of z.props) if (['crate', 'lamp', 'trough', 'seat'].includes(p.k)) z.set(p.x, p.y, POOL);
  for (const n of z.npcs) if (!['way', 'fish', 'stairs', 'band', 'helter'].includes(n.k)) z.set(n.x, n.y, POOL);
  z.area = 400;
  return z;
}
