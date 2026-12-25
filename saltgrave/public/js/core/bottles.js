// Ships in bottles. Somebody has been putting small seas into bottles, each with one thing wrong with it. You find
// them on rare monsters and bosses, uncork them at the harbour, and drop in for a few minutes. The whole place fits
// in its id, jar.<kind>.<place>.<level>, so friends can follow you in.
import { ZONES, ZONE_ORDER } from './data.js';
import { makeItem } from './items.js';
export const BOTTLES = {
  bath: { name: 'The Giant\'s Bath', rule: 'Everything is huge.', text: 'Half as many monsters, twice the size and twice as hard to put down. They carry more.', eff: { hp: 2.3, dmg: 1.2, packs: .55, scale: 1.65, bossHp: .5, bonus: 70, xp: 2 } },
  thimble: { name: 'The Thimble Fleet', rule: 'Everything is tiny.', text: 'Twice as many monsters, all of them the size of your boot.', eff: { hp: .34, dmg: .55, packs: 1.9, scale: .58, bossHp: 2.6, bonus: 15, xp: .6 } },
  ice: { name: 'Black Ice', rule: 'You cannot stop.', text: 'The floor is one sheet of ice. You get going slowly and stop when you hit something.', set: 'spring', eff: { bonus: 40 } },
  moment: { name: 'The Held Breath', rule: 'Time moves when you do.', text: 'Stand still and so does everything else. Move, or strike, and it all goes on.', eff: { hp: 1.1, dmg: 1.6, packs: 1.15, bonus: 40 } },
  kettle: { name: 'The Kettle', rule: 'Everything is fast.', text: 'You move and strike a third faster. So does everybody else.', eff: { spd: 1.35, packs: 1.2, bonus: 35 } },
  payday: { name: 'The Lost Payroll', rule: 'They carry only salt.', text: 'A pay ship went down here. No gear on anybody, but salt by the bucket.', eff: {} },
  powder: { name: 'The Powder Room', rule: 'They explode.', text: 'Whatever you kill goes off and takes its neighbours along. It does not hurt you. Mostly.', eff: { packs: 1.35, bonus: 25 } },
  lullaby: { name: 'The Lullaby', rule: 'They are all asleep.', text: 'Nothing wakes until you are standing on it. The first blow on a sleeper counts three times.', eff: { dmg: 1.5, hp: 1.25, bonus: 40 } },
};
export const KINDS = Object.keys(BOTTLES), JAR_MOST = 9, SKID = 1.7;
export function jarDef(id) {
  const m = /^jar\.([a-z]+)\.([a-z]+)\.([1-9]\d?)$/.exec(id); if (!m || !Object.hasOwn(BOTTLES, m[1]) || !ZONE_ORDER.includes(m[2])) return null; const b = BOTTLES[m[1]], src = ZONES[m[2]]; if (src.town) return null;
  return { ...src, set: b.set || src.set, name: b.name, jar: m[1], lvl: +m[3], top: +m[3] + 1, gen: 'bottle', size: 58, packs: 13, hazard: null, next: null, prev: 'quay', eff: { hp: 1, dmg: 1, spd: 1, packs: 1, rares: 1.2, bonus: 0, dark: false, ...b.eff }, blurb: b.rule };
}
// The shape of the place: in by the neck, out into the belly, the boss against the glass at the far end.
export function carveBottle(z, rng, FLOOR, VOID) {
  const mid = 29, half = x => x < 5 ? 0 : x < 15 ? 2.6 : x < 22 ? 2.6 + (x - 15) / 7 * 10.9 : x < 48 ? 13.5 : x < 54 ? 13.5 - (x - 48) ** 2 * .14 : 0;
  for (let x = 0; x < z.w; x++) for (let y = 0; y < z.h; y++) if (Math.abs(y + .5 - mid) < half(x)) z.set(x, y, FLOOR);
  for (let i = 0; i < 9; i++) { const x = rng.int(23, 43), y = mid + rng.int(-10, 10), w = rng.int(1, 3), h = rng.int(1, 3); for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) z.set(x + a, y + b, VOID); }
  return { spawn: { x: 7.5, y: mid }, boss: { x: 48.5, y: mid } };
}
export const jarId = (kind, ch, rnd = Math.random) => { const open = ch.open.filter(z => ZONE_ORDER.includes(z) && !ZONES[z].town); return `jar.${kind}.${open[Math.floor(rnd() * open.length)] || 'flats'}.${Math.min(99, Math.max(5, ch.lvl))}`; };
export const jarsHeld = ch => KINDS.filter(k => ch.jars?.have[k] > 0);
export const safeJars = v => { if (!v || typeof v !== 'object') return undefined; const pick = (o, top) => Object.fromEntries(KINDS.filter(k => o?.[k] > 0).map(k => [k, Math.min(top, o[k] | 0) || 1])); return { have: pick(v.have, JAR_MOST), done: pick(v.done, 9999) }; };
export function gainJar(ch, k) { if (!BOTTLES[k]) return; const j = ch.jars ||= { have: {}, done: {} }; j.have[k] = Math.min(JAR_MOST, (j.have[k] || 0) + 1); }
// Taking the cork out uses it up.
export function uncork(ch, k) { if (!(ch.jars?.have[k] > 0)) return null; if (!--ch.jars.have[k]) delete ch.jars.have[k]; return jarId(k, ch); }
// Rare monsters and bosses carry one now and then. The first is certain, from the first boss after three quests. Kinds you have not been in come first.
export function maybeJar(w, m, rnd = Math.random) {
  const ch = w.ch, d = w.zone.def; if (d.jar || d.race || m.add || ch.quests.length < 3) return; const first = !ch.jars; if (!(first && m.def.boss) && rnd() > (m.def.boss ? .16 : .035)) return;
  const fresh = KINDS.filter(k => !ch.jars?.done[k] && !ch.jars?.have[k]), pool = fresh.length && rnd() < .75 ? fresh : KINDS; w.drop([{ k: 'jar', id: pool[Math.floor(rnd() * pool.length)] }], m.x, m.y);
}
// The boss is down: the bottle is empty, and its little ship is yours.
export function emptied(w, m) {
  const ch = w.ch, k = w.zone.def.jar, j = ch.jars ||= { have: {}, done: {} }, first = !j.done[k] && !w.id2; j.done[k] = (j.done[k] || 0) + 1; const items = [{ k: 'salt', n: Math.round((40 + m.lvl * 22) * (k === 'payday' ? 6 : 1)) }]; for (let i = 0; i < (first ? 2 : 1); i++) items.push({ k: 'item', item: makeItem({ lvl: m.lvl, rar: 2 }) });
  const all = first && KINDS.every(q => j.done[q]); if (all) items.push({ k: 'item', item: makeItem({ lvl: m.lvl, rar: 3 }) }); w.drop(items, m.x, m.y); w.fx.push({ t: 'sfx', k: first ? 'quest' : 'unique' }); w.say(all ? 'All eight bottles stand in the Lamp Room' : first ? 'The ship from this bottle now stands in the Lamp Room' : 'The bottle is empty', 'good');
}
// ---------- the rules themselves ----------
// How fast time runs while everybody holds still. Friends count: if one of them moves, it moves for all.
export function breath(w, dt) {
  if (w.zone.def.jar !== 'moment' || w.me.dead) return dt; const busy = o => !o.dead && (o.moving || o.dash || o.act), mates = w.inZone().filter(p => p.fresh), go = Math.hypot(w.me.mx, w.me.my) > .12 || busy(w.me) || mates.some(busy) ? 1 : 0;
  w.held = (w.held ?? 1) + (go - (w.held ?? 1)) * Math.min(1, dt * 9); return dt * Math.max(mates.length ? .3 : .05, w.held);
}
// Ice: your feet ask, and the floor thinks about it.
export function skid(w, dt) {
  const m = w.me, s = w.st, v = m.slide ||= { x: 0, y: 0 }; let x = m.mx, y = m.my; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } const top = s.moveT * 1.3, k = Math.min(1, dt * (l > .12 ? SKID : SKID * .38)); v.x += (x * top - v.x) * k; v.y += (y * top - v.y) * k;
  const was = { x: m.x, y: m.y }, sp = Math.hypot(v.x, v.y); if (sp < .15 && l <= .12) { v.x = v.y = 0; return; } w.zone.move(m, v.x * dt, v.y * dt); if (Math.abs(m.x - was.x) < Math.abs(v.x * dt) * .3) v.x *= -.45; if (Math.abs(m.y - was.y) < Math.abs(v.y * dt) * .3) v.y *= -.45; m.moving = l > .12; m.walk += sp * dt * (l > .12 ? 1 : 0); if (l > .12 && (!m.act || m.act.free)) m.face = Math.atan2(y, x);
}
export const jarStats = w => w.zone?.def.jar === 'kettle' ? [{ stats: { move: 33, speed: 33 } }] : [];
