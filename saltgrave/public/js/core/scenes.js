// Small jobs on the way through a place: a storm bell to hold, a lamp boy to see home, a sluice to outrun.
// Also a winch that pays more the longer you dare, and an ember to carry somewhere cold.
// The bell, the boy and the winch are shared, and run on the machine that runs the monsters. A sluice or an ember is each player's own.
import { Rng, dist } from './rng.js';
import { LATE, SOLO, soloNear, soloRanks, soloStep, soloUse } from './solos.js';
import { RUNES } from './data.js';
import { rollLoot, makeItem } from './items.js';
const R = v => Math.round(v * 100) / 100;
export const HOLD = 3.4; // how close to the bell counts
export const SNAP = [0, .1, .2, .3, .4], TOP = 5, EMBER = 5; // the chance the rope goes at each haul, the last haul there is, and how many knocks an ember takes
const OWN = new Set(['sluice', 'ember', ...SOLO]);
const PIP = { start: ['I have the oil. I had a lamp. There were stairs', 'You are not drowned? Oh good. This way', 'I only stopped for a minute. In the spring'], trouble: ['Something heard us!', 'Not again!', 'They do not like the oil!'], home: ['There. Now somebody can find it'] };
const one = l => l[Math.random() * l.length | 0];

export function placeScenes(z, def, seed, tiles) {
  z.scenes = []; if (def.watch || def.race || def.jar || def.ring || def.gen === 'arena' || def.lvl < 3 || !tiles.length) return;
  const rng = new Rng(`scenes:${z.id}:${seed}`), all = () => [...z.chests, ...z.shrines, ...(z.finds || []), ...z.scenes, ...z.scenes.filter(s => s.gx).map(s => ({ x: s.gx, y: s.gy }))], ok = (x, y, d) => z.free(x, y, .5) && dist(x, y, z.spawn.x, z.spawn.y) > 13 && dist(x, y, z.bossAt.x, z.bossAt.y) > 12 && all().every(o => dist(x, y, o.x, o.y) > d);
  const reach = z.flood(z.spawn.x, z.spawn.y), at = c => ({ x: c % z.w + .5, y: (c / z.w | 0) + .5 });
  const find = (list, d, test = () => true, tries = 90) => { for (let i = 0; i < tries && list.length; i++) { const c = rng.pick(list), p = at(c); if (reach[c] >= 0 && ok(p.x, p.y, d) && test(p, c)) return p; } return null; };
  const seen = ({ x, y }) => z.free(x + 1, y + 1, .4) && z.free(x + 2, y + 2, .4), look = (list, d) => find(list, d, seen) || find(list, d); // no wall standing in front of it
  const pair = (lo, hi) => { for (let i = 0; i < 6; i++) { const a = look(tiles, 5); if (!a) return null; const d = z.flood(a.x, a.y), b = look(tiles.filter(c => d[c] >= lo && d[c] <= hi), 5); if (b) return { a, b, n: d[(b.x | 0) + (b.y | 0) * z.w] }; } return null; };
  const add = (k, p) => z.scenes.push({ k, id: z.scenes.length, phase: 0, p: 0, n: 0, t: 0, ...p });
  const late = def.lvl >= LATE ? rng.shuffle([...SOLO]).slice(0, rng.chance(.3) ? 2 : 1) : [], odds = rng.shuffle(['bell', 'walk', 'sluice', 'winch', 'ember']).slice(0, rng.chance(.5) ? 2 : 1).sort().concat(late); // the bell needs the most room, so it goes first
  for (const k of odds) {
    if (k === 'bell') { const room = r => ({ x, y }) => { for (let i = 0; i < 12; i++) if (!z.free(x + Math.cos(i * .524) * r, y + Math.sin(i * .524) * r, .4)) return false; return true; }, p = find(tiles, 5, room(2.6), 500) || find(tiles, 4, room(1.7), 700); if (p) add(k, p); continue; }
    if (SOLO.has(k)) { const open = (r, n) => ({ x, y }) => { let q = 0; for (let i = 0; i < 12; i++) q += z.free(x + Math.cos(i * .524) * r, y + Math.sin(i * .524) * r, .4) && z.sight(x, y, x + Math.cos(i * .524) * r, y + Math.sin(i * .524) * r); return q >= n; }, near = open(1.8, 12), wide = open(k === 'pots' ? 2.4 : 5, k === 'pots' ? 11 : 8), away = q => dist(q.x, q.y, z.bossAt.x, z.bossAt.y) > 24, p = find(tiles, 5, q => away(q) && seen(q) && near(q) && wide(q), 500) || find(tiles, 4, q => away(q) && near(q) && seen(q), 400); /* never where a boss is being fought */ if (p) { add(k, { ...p, ...(k === 'beam' ? { a: rng.range(0, 6.28), dir: rng.chance(.5) ? 1 : -1 } : {}) }); z.lights.push({ x: p.x, y: p.y, r: 5 }); } continue; }
    if (k === 'winch') { let b = null; const p = find(tiles, 5, ({ x, y }) => { if (!seen({ x, y })) return false; for (const [i, j] of [[1.5, -1.5], [-1.5, 1.5], [1.5, 1.5], [2, 0], [0, 2]]) if (z.free(x + i, y + j, .5) && z.free(x + i / 2, y + j / 2, .5) && seen({ x: x + i, y: y + j })) { b = { bx: x + i, by: y + j }; return true; } return false; }, 300); if (p) add(k, { ...p, ...b }); continue; }
    const q = k === 'walk' || k === 'ember' ? pair(22, 36) : pair(24, 38); if (q) add(k, { x: q.a.x, y: q.a.y, sx: q.a.x, sy: q.a.y, gx: q.b.x, gy: q.b.y, far: q.n });
  }
}
// How long you have before the water is back: a brisk walk, with a little over for whatever is in the way.
export const sluiceTime = s => s.far / 3.1 + 3.5;

export function sceneNear(w) {
  const { me } = w;
  for (const s of w.zone.scenes || []) {
    if (s.phase === 2) continue; if (SOLO.has(s.k)) { const q = soloNear(w, s); if (q) return q; continue; } const d = dist(me.x, me.y, s.x, s.y);
    if (s.k === 'bell' && !s.phase && d < 1.8) return { k: 'scene', s, label: 'Ring the storm bell' };
    if (s.k === 'walk' && !s.phase && d < 1.9) return { k: 'scene', s, label: 'See Pip home' };
    if (s.k === 'ember' && !s.phase && d < 1.7) return { k: 'scene', s, label: 'Carry the ember' };
    if (s.k === 'winch') { if (!s.phase) { if (d < 1.7) return { k: 'scene', s, label: 'Turn the winch' }; continue; } if (s.p < 1) continue; const e = dist(me.x, me.y, s.bx, s.by); if (e < d && e < 1.6) return { k: 'scene', s, take: true, label: 'Take what came up' }; if (d < 1.7) return { k: 'scene', s, label: `Haul again. ${Math.round(SNAP[s.n] * 100)}% it snaps` }; }
    if (s.k === 'sluice') { if (!s.phase && d < 1.5) return { k: 'scene', s, label: 'Open the sluice' }; if (!s.phase && dist(me.x, me.y, s.gx, s.gy) < 1.5) return { k: 'scene', s, wet: true, label: 'A chest, under water' }; if (s.phase === 1 && dist(me.x, me.y, s.gx, s.gy) < 1.7) return { k: 'scene', s, label: 'Grab it' }; }
  }
  return null;
}
export function useScene(w, s, wet, take) {
  if (SOLO.has(s.k)) { if (s.phase !== 2 && soloUse(w, s, take)) won(w, s); return; }
  if (s.k === 'ember') { if (s.phase) return; s.phase = 1; s.p = 0; s.hp = EMBER; s.n = 0; s.hitT = w.time + 1; s.path = path(w.zone, s); w.fx.push({ t: 'sfx', k: 'shrine' }, { t: 'ring', x: s.x, y: s.y, r: 1.6, el: 'fire', heavy: true }); return w.say('Follow the arrows. Every blow you take shakes it', 'good'); }
  if (s.k === 'winch' && s.phase === 1) { if (s.p < 1) return; if (!take) { w.send(['sw', s.id]); return haul(w, s); } if (w.owner) finish(w, s); else w.send(['sw', s.id, 1]); return; }
  if (wet) return w.say('Too deep to open. There must be a sluice near here');
  if (s.k === 'sluice') { if (s.phase) return won(w, s); s.phase = 1; s.far = Math.max(s.far, w.zone.flood(s.gx, s.gy)[(s.x | 0) + (s.y | 0) * w.zone.w]); /* something big may have been put down in the way since */ s.t = sluiceTime(s); s.path = path(w.zone, s); w.fx.push({ t: 'sfx', k: 'chest' }, { t: 'ring', x: s.x, y: s.y, r: 1.4, el: 'cold', heavy: true }); return w.say('The water is going down. Run!', 'good'); }
  w.send(['sc', s.id]); begin(w, s);
}
export function begin(w, s) {
  if (!s || s.phase || OWN.has(s.k)) return; s.phase = 1; s.p = 0; s.n = 0; s.t = 0; s.alone = 0; if (dist(w.me.x, w.me.y, s.x, s.y) > 22) return;
  if (s.k === 'bell') { w.fx.push({ t: 'sfx', k: 'peal' }, { t: 'ring', x: s.x, y: s.y, r: HOLD, el: 'storm', heavy: true }); w.say('Stay inside the ring until the bell is done', 'bad'); } else if (s.k === 'winch') { w.fx.push({ t: 'sfx', k: 'chest' }); w.say('Something heavy is coming up'); } else { s.said = one(PIP.start); s.saidT = w.time; }
}
// One more turn of the winch. Anybody may ask; the owner of the place decides how it goes.
export function haul(w, s) { if (s?.k !== 'winch' || s.phase !== 1 || s.p < 1) return; s.p = 0; s.t = 0; s.hold = w.time + 1; if (dist(w.me.x, w.me.y, s.x, s.y) < 22) w.fx.push({ t: 'sfx', k: 'chest', x: s.x, y: s.y }); }
export function takeUp(w, s) { if (w.owner && s?.k === 'winch' && s.phase === 1 && s.p >= 1) finish(w, s); }
export function snapped(w, s) {
  if (s?.k !== 'winch' || s.phase === 2) return; s.phase = 2; s.n = -1; if (dist(w.me.x, w.me.y, s.x, s.y) > 22) return;
  w.fx.push({ t: 'sfx', k: 'curse' }, { t: 'ring', x: s.bx, y: s.by, r: 3, el: 'cold', heavy: true }, { t: 'shake', v: .5 }); w.say('The rope snaps. Something was holding on to it', 'bad');
}
// Something hit whoever is carrying the ember.
export function shaken(w) {
  const s = w.zone.scenes?.find(s => s.k === 'ember' && s.phase === 1); if (!s || w.time < s.hitT) return; s.hitT = w.time + .7; s.hp--; w.fx.push({ t: 'sfx', k: 'hurt' });
  if (s.hp <= 0) { s.phase = 0; w.fx.push({ t: 'ring', x: w.me.x, y: w.me.y, r: 1.4, el: 'phys' }); w.say('The ember goes out. There is a little left where you found it', 'bad'); }
}
// The fire draws them. Asked for by whoever carries it, sent by the owner, a few times at most.
export function smelled(w, s, x, y) { if (!w.owner || s?.k !== 'ember' && s?.k !== 'beam' || !Number.isFinite(x + y) || (s.called = (s.called || 0) + 1) > 12 || !w.zone.free(x, y, .2)) return; trouble(w, { x, y, n: 0 }, 3 + (w.zone.def.lvl > 15), 6); }
function path(z, s) { // tiles from the start to the goal, for the footprints
  const d = z.flood(s.gx, s.gy), out = []; let c = (s.x | 0) + (s.y | 0) * z.w; while (d[c] > 0 && out.length < 200) { out.push({ x: c % z.w + .5, y: (c / z.w | 0) + .5 }); c = next(z, d, c); } return out;
}
const next = (z, d, c) => { let b = c; for (const o of [1, -1, z.w, -z.w, z.w + 1, z.w - 1, -z.w + 1, -z.w - 1]) { const n = c + o; if (d[n] < 0 || d[n] >= d[b]) continue; if (Math.abs(o) !== 1 && Math.abs(o) !== z.w) { const dx = Math.abs(o) === z.w + 1 ? Math.sign(o) : -Math.sign(o), dy = Math.sign(o) * z.w; if (d[c + dx] < 0 || d[c + dy] < 0) continue; } b = n; } return b; };
/** They come from where you can see them coming. Between narrow walls the nearest free floor was once right beside you. */
const APART = 3.4;
function trouble(w, s, n, r) {
  if ([...w.mobs.values()].filter(m => m.add && !m.dead).length > 13) return; const def = w.zone.def, lvl = w.mobs.get(0)?.lvl ? w.mobs.get(0).lvl - 1 : def.lvl, a0 = Math.random() * 6.28;
  for (let i = 0; i < n; i++) { const far = q => w.targets().every(p => dist(p.x, p.y, q.x, q.y) > APART); let q = null; for (let k = 0; k < 8 && !(q && far(q)); k++) { const a = a0 + i / n * 6.283 + k * .785, l = k % 2 ? r + 2 : r; q = w.zone.nearestFree(s.x + Math.cos(a) * l, s.y + Math.sin(a) * l); } if (!far(q)) continue; w.summon(def.mobs[(i + s.n) % def.mobs.length], q.x, q.y, lvl, i === 0 && s.n > 2 ? 1 : 0); const m = w.mobs.get(w.nextAdd - 1); if (m) { m.st = 3; m.t = 1.1; } } // and take a breath to look about
}
// Everybody runs this. Only the owner decides anything about the shared ones.
export function stepScenes(w, dt) {
  const { me, zone: z } = w, folk = () => [me, ...w.inZone()].filter(p => !p.dead);
  for (const s of z.scenes || []) {
    if (SOLO.has(s.k)) { if (s.phase !== 2 && soloStep(w, s, dt, (q, x, y) => w.owner ? smelled(w, q, x, y) : w.send(['se', q.id, R(x), R(y)]))) won(w, s); continue; }
    if (s.phase !== 1) continue; if (s.k === 'bell' && s.n !== s.rung) { s.rung = s.n; s.rungT = w.time; w.fx.push({ t: 'ring', x: s.x, y: s.y, r: 7, el: 'storm', slow: true, brass: true }, { t: 'sfx', k: 'toll' + (1 + s.n % 3), x: s.x, y: s.y }); }
    if (s.k === 'sluice') { s.t -= dt; const tick = Math.ceil(s.t); if (tick !== s.tick) { s.tick = tick; if (tick <= 5 && tick > 0) w.fx.push({ t: 'sfx', k: 'toll1' }); } if (s.t <= 0) { s.phase = 0; w.fx.push({ t: 'sfx', k: 'curse' }); w.say('The water is back. You can open it again', 'bad'); } continue; }
    if (s.k === 'ember') {
      if (me.dead) { s.phase = 0; continue; } const d = s.field ||= z.flood(s.gx, s.gy), left = d[(me.x | 0) + (me.y | 0) * z.w]; if (left >= 0) s.p = Math.max(s.p, 1 - left / s.far);
      if (s.n < 2 && s.p > (s.n ? .68 : .3)) { s.n++; if (w.owner) smelled(w, s, me.x, me.y); else w.send(['se', s.id, R(me.x), R(me.y)]); } if (dist(me.x, me.y, s.gx, s.gy) < 1.5) won(w, s); continue;
    }
    if (!w.owner) { if (s.k === 'winch' && s.p < 1) s.p = Math.min(.99, s.p + dt / 5); if (s.tx !== undefined) { const k = Math.min(1, dt * 9), ox = s.x, oy = s.y; s.x += (s.tx - s.x) * k; s.y += (s.ty - s.y) * k; const v = dist(ox, oy, s.x, s.y); s.walk = (s.walk || 0) + v; s.moving = v > dt * .5; if (s.moving) s.left = (s.x - ox) - (s.y - oy) < 0; } continue; }
    if (s.k === 'winch') {
      if (s.p >= 1 || !folk().some(p => dist(p.x, p.y, s.x, s.y) < 7)) continue; if (!s.p) { s.up = s.n; trouble(w, s, 2 + (z.def.lvl > 15) + s.n + folk().length - 1, 6.5); }
      s.p = Math.min(1, s.p + dt / 5); if (s.p < 1) continue; if (Math.random() < SNAP[s.n]) { w.send(['sz', s.id]); snapped(w, s); const q = z.nearestFree(s.bx, s.by); w.summon(z.def.mobs[s.up % z.def.mobs.length], q.x, q.y, (w.mobs.get(0)?.lvl || z.def.lvl + 1), 2); } else { s.n++; w.fx.push({ t: 'sfx', k: 'shrine', x: s.x, y: s.y }); if (s.n >= TOP) finish(w, s); }
      continue;
    }
    const near = folk().filter(p => dist(p.x, p.y, s.x, s.y) < (s.k === 'bell' ? HOLD : 7)).length; s.t -= dt;
    if (s.k === 'bell') {
      s.p += near ? dt / 17 * (1 + .25 * (near - 1)) : -dt / 25; s.alone = near ? 0 : s.alone + dt;
      if (s.t <= 0) { s.t = 5; s.n++; trouble(w, s, 3 + (z.def.lvl > 15) + folk().length, 7.5); }
      if (s.p < 0) s.p = 0; if (s.alone > 9) { s.phase = 0; s.p = 0; w.send(['sq', s.id]); continue; } if (s.p >= 1) finish(w, s);
      continue;
    }
    const d = s.field ||= z.flood(s.gx, s.gy), c = (s.x | 0) + (s.y | 0) * z.w, left = Math.max(0, d[c]); s.moving = false;
    if (left <= 1) { finish(w, s); continue; } s.p = Math.max(s.p, 1 - left / s.far);
    if (s.n < 3 && s.p > (s.n + 1) * .24) { s.n++; w.send(['sy', s.id, s.n]); speak(w, s, one(PIP.trouble)); trouble(w, s, 3 + (z.def.lvl > 15) + folk().length, 5.5); }
    const scared = [...w.mobs.values()].some(m => !m.dead && m.awake && dist(m.x, m.y, s.x, s.y) < 5); if (!near || scared) continue;
    const t = next(z, d, c), tx = t % z.w + .5, ty = (t / z.w | 0) + .5, l = dist(tx, ty, s.x, s.y) || 1, ox = s.x, oy = s.y; z.move(s, (tx - s.x) / l * 2.9 * dt, (ty - s.y) / l * 2.9 * dt, .2);
    const v = dist(ox, oy, s.x, s.y); s.walk = (s.walk || 0) + v; s.moving = true; s.left = (s.x - ox) - (s.y - oy) < 0; s.stuck = v < dt ? (s.stuck || 0) + dt : 0; if (s.stuck > 1.5) { s.x = tx; s.y = ty; s.stuck = 0; }
  }
}
function speak(w, s, text) { s.said = text; s.saidT = w.time; }
export const pipSays = (w, s, n) => { if (s?.k === 'walk') { s.n = n; speak(w, s, one(PIP.trouble)); } };
function finish(w, s) { w.send(['sd', s.id, s.n]); done(w, s); if (s.k === 'bell') for (const m of [...w.mobs.values()]) if (m.add && !m.dead && !m.def.boss && dist(m.x, m.y, s.x, s.y) < 12) w.kill(m, null); }
// Over, for everybody. Whoever was there gets paid.
export function done(w, s, n) {
  if (!s || s.phase === 2) return; if (s.k === 'winch' && n > 0) s.n = Math.min(TOP, n); const was = s.phase; s.phase = 2; s.p = 1; if (s.k === 'walk') { s.x = s.gx + .8; s.y = s.gy; s.moving = false; w.zone.lights.push({ x: s.gx, y: s.gy, r: 6.5 }); }
  if (was === 1 && !w.me.dead && dist(w.me.x, w.me.y, s.x, s.y) < 16) won(w, s);
}
function won(w, s) {
  s.phase = 2; (w.ch.tally ||= {}).scene = (w.ch.tally.scene || 0) + 1; const lvl = w.zone.def.lvl + 1, more = { rarity: w.st.rarity, bonus: 40 + (w.zone.def.eff?.bonus || 0) }, at = SOLO.has(s.k) ? s : OWN.has(s.k) ? { x: s.gx, y: s.gy } : s.k === 'winch' ? { x: s.bx, y: s.by } : s, ranks = { bell: [2, 1, 1], walk: [2, 2], sluice: [2, 1], winch: [[1], [2], [2, 1], [2, 2, 1], [2, 2, 2, 1]][Math.max(1, Math.min(TOP, s.n)) - 1], ember: s.hp > 3 ? [2, 2, 1] : [2, 1] }[s.k] || soloRanks(s); w.xp((20 * lvl ** 1.5 + 30) * (s.k === 'winch' ? s.n / 3 : 1), lvl);
  for (const rank of ranks) w.drop(rollLoot({ lvl, rank, ...more }), at.x, at.y); w.fx.push({ t: 'ring', x: at.x, y: at.y, r: s.k === 'bell' ? 9 : 3, el: 'heal', heavy: s.k === 'bell' }, { t: 'sfx', k: s.k === 'bell' ? 'peal' : 'shrine' }, { t: 'sfx', k: 'unique' });
  if (s.k === 'bell') w.say('The storm goes quiet to listen', 'good');
  if (s.k === 'ember') { w.zone.lights.push({ x: s.gx, y: s.gy, r: 7 }); w.say(s.hp === EMBER ? 'It never even flickered' : 'The beacon catches', 'good'); }
  if (s.k === 'winch') { w.drop([{ k: 'salt', n: Math.round((10 + lvl * 5) * s.n) }, ...(s.n >= TOP ? [{ k: 'item', item: makeItem({ lvl, rar: 3 }) }] : [])], at.x, at.y); w.say(s.n >= TOP ? 'All of it. There is no more rope' : 'Enough is enough', 'good'); }
  if (s.k === 'walk') { speak(w, s, PIP.home[0]); w.say('One more lamp lit', 'good'); if (Math.random() < .35) { const all = Object.keys(RUNES), left = all.filter(r => !w.ch.runes[r]); w.drop([{ k: 'rune', id: one(left.length ? left : all) }], s.x, s.y); } }
  if (s.k === 'sluice') { w.say('Dry feet, full pockets', 'good'); w.drop([{ k: 'salt', n: Math.round(25 + lvl * 12) }], at.x, at.y); }
}
export const sceneState = w => (w.zone.scenes || []).filter(s => s.phase && !OWN.has(s.k)).map(s => [s.id, s.phase, R(s.p), R(s.x), R(s.y), s.n]);
export function followScenes(w, list) {
  for (const q of list.slice(0, 4)) { const s = Array.isArray(q) && w.zone.scenes?.[q[0]]; if (!s || OWN.has(s.k) || !q.every(Number.isFinite)) continue; if (s.k === 'winch' && s.phase !== 2 && s.n >= 0) { if (q[5] < 0) { snapped(w, s); continue; } s.n = Math.min(TOP, q[5]); } if (q[1] === 2) { done(w, s); continue; } if (s.phase === 2 || s.k === 'winch' && w.time < (s.hold || 0)) continue; if (!s.phase) { s.phase = 1; s.t = 2; s.alone = 0; } s.p = Math.max(0, Math.min(1, q[2])); s.n = q[5]; if (s.k === 'walk') { s.tx = q[3]; s.ty = q[4]; if (dist(s.x, s.y, s.tx, s.ty) > 4) { s.x = s.tx; s.y = s.ty; } } }
}
