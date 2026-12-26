// Packs that fight together. They come at you from the sides and not in a queue, shooters move between shots, and some packs have a
// caller: it lifts a horn, everybody listening does one thing at once, and if you hit it hard enough before the note comes out they are
// left standing there. Who the caller is comes from the zone's own seed; whoever owns the zone runs the rest.
import { Rng, dist } from './rng.js';
export const CALL = 1.5, EVERY = 8.5, BREAK = .24, FROM = 4, REEL = 2.2, HURT = 1.25, HEAR = 10, CALLS = ['rush', 'volley', 'ring'];
const SHOOT = ['ranged', 'caster', 'nova'], BRAWL = ['melee', 'lunger', 'blinker', 'bomber'], R = v => Math.round(v * 100) / 100;
const quiet = d => !d.town && !d.race && !d.watch && !d.whale && !d.fall && !d.ring && !d.jar && d.gen !== 'arena';
export function giveCallers(z, def, seed, kindOf) {
  if (!quiet(def) || def.lvl < FROM) return; const rng = new Rng(`callers:${z.id}:${seed}`), packs = new Map(); for (const m of z.mobs) if (m.pk !== undefined) { if (!packs.has(m.pk)) packs.set(m.pk, []); packs.get(m.pk).push(m); }
  for (const l of packs.values()) { const r = rng.next(); if (l.length < 4 || r > (def.lvl < 12 ? .2 : .32)) continue; const can = m => SHOOT.includes(kindOf(m.type)) || BRAWL.includes(kindOf(m.type)), m = l.find(m => !m.rar && !m.fetch && can(m) && kindOf(m.type) !== 'bomber'); if (m && l.filter(o => o !== m && SHOOT.includes(kindOf(o.type))).length > 1 || m && l.filter(o => o !== m && BRAWL.includes(kindOf(o.type))).length > 1) m.caller = true; }
}
const mates = (w, m) => { const l = []; for (const o of w.mobs.values()) if (o !== m && o.pk === m.pk && !o.dead && o.awake && !(o.ret > 0) && !(o.pin > 0) && !o.def.boss && dist(o.x, o.y, m.x, m.y) < HEAR) l.push(o); return l; };
/** What the caller would ask for: whatever most of those listening can do, and not the same thing twice when there is a choice. */
export function choose(l, last) { const s = l.filter(o => SHOOT.includes(o.def.ai)).length, b = l.filter(o => BRAWL.includes(o.def.ai)).length, can = [...b >= 2 ? ['rush'] : [], ...s >= 2 ? ['volley'] : [], ...l.length >= 3 && b >= 2 ? ['ring'] : []]; return can.find(k => k !== last) || can[0] || null; }
/** Owner only. True while the caller is busy with its horn. */
export function callOut(b, m, p, d) {
  const w = b.w; m.callAt ??= w.time + 2.2; if (w.time < m.callAt || d > HEAR || !w.zone.sight(m.x, m.y, p.x, p.y)) return false; const l = mates(w, m), k = choose(l, m.lastCall); if (!k) { m.callAt = w.time + 1.5; return false; }
  m.callAt = w.time + EVERY + (m.id % 5) * .5; m.lastCall = k; m.hpAt = m.hp; m.st = 2; m.t = CALL; m.act = () => { m.hpAt = undefined; m.t = .5; obey(b, m, k); }; w.attack(['hc', m.id, CALLS.indexOf(k), Math.round(CALL * 1000)]); return true;
}
function obey(b, m, k) {
  const w = b.w, p = w.targets().reduce((a, o) => !a || dist(o.x, o.y, m.x, m.y) < dist(a.x, a.y, m.x, m.y) ? o : a, null); if (!p) return; const l = mates(w, m).filter(o => !o.dash).sort((a, o) => dist(a.x, a.y, p.x, p.y) - dist(o.x, o.y, p.x, p.y));
  if (k === 'volley') l.filter(o => SHOOT.includes(o.def.ai)).slice(0, 5).forEach((o, i) => { o.st = 2; o.t = .5 + i * .2; const a = Math.atan2(p.y - o.y, p.x - o.x); const el = o.def.el || 'phys', dmg = Math.round(o.dmg * .7); if (o.def.ai === 'caster') { const g = i * 2.4, r = i ? 2.3 : 0; o.act = () => w.attack(['a', R(p.x + Math.cos(g) * r), R(p.y + Math.sin(g) * r), Math.min(2, o.def.tele || 1.5), 1150, dmg, o.lvl, el]); } else o.act = () => w.attack(['p', R(o.x), R(o.y), R(a), 3, .5, Math.min(7, o.def.ps || 6), dmg, o.lvl, el]); });
  else if (k === 'rush') l.filter(o => BRAWL.includes(o.def.ai)).slice(0, 4).forEach((o, i) => { const d = dist(o.x, o.y, p.x, p.y); w.src = o.type; b.charge(o, Math.atan2(p.y - o.y, p.x - o.x), Math.min(7, d + 1.6), .75 + i * .22, Math.round(o.dmg * .8), o.def.el || 'phys'); w.src = null; });
  else { // all round you, but for one side: the way out
    const n = Math.min(5, l.length), out = Math.atan2(m.y - p.y, m.x - p.x) + Math.PI, step = 4.4 / Math.max(1, n - 1); l.slice(0, n).forEach((o, i) => { const a = out + Math.PI - 2.2 + i * step, x = p.x + Math.cos(a) * 3.1, y = p.y + Math.sin(a) * 3.1; if (!w.zone.free(x, y, .4) || !w.zone.clear(p.x, p.y, x, y, .3)) return; w.attack(['j', o.id, R(x), R(y)]); o.st = 3; o.t = .75 + i * .1; o.act = null; });
  }
}
/** A horn goes up. Everybody in the zone hears this. */
export function heardCall(w, id, k, ms) {
  const m = w.mobs.get(id); if (!m || m.dead || !CALLS[k]) return; m.calling = { k: CALLS[k], t: w.time, dur: Math.max(.3, Math.min(4, ms / 1000)) || CALL }; w.fx.push({ t: 'sfx', k: 'horn', x: m.x, y: m.y });
  if (w.ch.tips && !w.ch.tips.caller && dist(m.x, m.y, w.me.x, w.me.y) < 12) { w.ch.tips.caller = 1; w.say('That one is calling the rest. Hit it hard before the note comes out', 'bad'); }
}
export const calling = (m, now) => !!m.calling && !m.dead && now - m.calling.t < m.calling.dur;
/** Owner only: enough was taken off it with the horn up. */
export function shaken(w, m) { if (m.hpAt === undefined || m.hpAt - m.hp < BREAK) return; m.hpAt = undefined; m.st = 3; m.t = REEL; m.act = null; w.attack(['hb', m.id]); }
/** The note came out wrong. Everybody who was listening stands there. by: null when it was the caller's death that did it. */
export function broken(w, id) {
  const m = w.mobs.get(id); if (!m || !m.calling) return; m.calling = null; m.hpAt = undefined; const l = [...m.dead ? [] : [m], ...mates(w, m)]; for (const o of l) { o.reel = w.time + REEL; if (w.owner) { o.st = 3; o.t = REEL; o.act = null; o.dash = null; } }
  w.fx.push({ t: 'word', x: m.x, y: m.y, v: 'Cut short', el: 'heal', both: false }, { t: 'sfx', k: 'clank', x: m.x, y: m.y }); if (dist(m.x, m.y, w.me.x, w.me.y) < 14 && !w.me.dead) { const t = w.ch.tally ||= {}; t.calls = (t.calls || 0) + 1; w.drop([{ k: 'salt', n: Math.round(6 + m.lvl * 2.5) }], m.x, m.y); }
}
/** Somebody of theirs has gone down. A caller with the horn up takes the call with it; one without still leaves them rattled. */
export function fellIn(w, m) {
  if (!m.caller) return; if (m.calling && w.time - m.calling.t < m.calling.dur) return broken(w, m.id); if (w.owner) for (const o of mates(w, m)) if (!o.rar) o.scare = 1 + (o.id % 4) * .2;
}
export const reeling = (m, now) => m.reel > now && !m.dead;
/** Where to walk to: not straight at them but round to one side or the other, tightening as it goes. */
export function flank(z, m, p, d) {
  if (m.pk === undefined || m.lvl < 3 || d < 2.4 || d > 9 || !BRAWL.includes(m.def.ai)) return p; const side = ((m.id * 7) % 5 - 2) * .42; if (!side) return p;
  const a = Math.atan2(m.y - p.y, m.x - p.x) + side, r = Math.max(1, d - 1.6), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; return z.free(x, y, .4) && z.clear(m.x, m.y, x, y, .4) && z.clear(m.x, m.y, p.x, p.y, .4) /* round something is another matter, and has its own way */ ? { id: p.id, x, y } : p;
}
/** Between shots: a few steps to one side, the other way when something is there. */
export function sidle(b, m, p, dt) {
  const z = b.w.zone, a = Math.atan2(p.y - m.y, p.x - m.x), s = m.veer ||= m.id % 2 ? 1 : -1, x = m.x, y = m.y, v = m.spd * .55 * (m.chill > 0 ? .62 : 1) * dt; z.move(m, -Math.sin(a) * s * v, Math.cos(a) * s * v, Math.min(.42, m.r)); if (Math.hypot(m.x - x, m.y - y) < v * .3) m.veer = -s; m.left = (p.x - m.x) - (p.y - m.y) < 0;
}
