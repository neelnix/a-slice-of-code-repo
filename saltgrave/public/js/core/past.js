// Where you came from, the workings. Three chapters: do the thing only you do, follow somebody nobody else can see, and meet who
// taught you. ch.past is { n: chapters behind you, on: 0 not taken up, 1 at it, 2 done and not yet told, c: a count, pick }.
import { PASTS } from './pasts.js';
import { CLASSES, MONSTERS, ZONES } from './data.js';
import { Rng, dist } from './rng.js';
import { trail } from './loose.js';
import { makeItem } from './items.js';
export const LEVELS = [8, 20, 34], SPOT = { x: 11.8, y: 17.1 }, LEAD = 6.2, PACE = 3.1, SAY = 5.6, ROOM = 'past-';
export const storyOf = cls => PASTS[cls], NOTE = { cracks: 'Each blow on a cracking enemy adds another #%', barbs: 'Harpoons ripped out hit for another #% of their shot', surge: 'A ward that breaks outward hits for another #%' };
export const pastOf = ch => ch.past || { n: 0, on: 0, c: 0 };
const mine = ch => (ch.past ||= { n: 0, on: 0, c: 0 }), part = (cls, n) => [PASTS[cls].deed, PASTS[cls].ghost, PASTS[cls].foe][n];
// What stands between you and the next chapter: nothing, a level, or a place you have not reached.
export function pastWaits(ch) { const p = pastOf(ch); if (p.n > 2) return null; const lvl = LEVELS[p.n], z = part(ch.cls, p.n).zone; return ch.lvl < lvl ? { lvl } : z && !ch.open.includes(z) ? { z } : null; }
export const pastOpen = ch => ch.lvl >= LEVELS[0] && ch.quests.length > 0;
export const pastReady = ch => { const p = pastOf(ch); return pastOpen(ch) && p.n < 3 && (p.on === 2 || !p.on && !pastWaits(ch)); };
export function pastGoal(ch) { const p = pastOf(ch), d = part(ch.cls, p.n); if (p.n > 2 || p.on !== 1) return null; return p.n === 0 ? { text: `${Math.min(p.c, d.n)} of ${d.n} ${d.what}` } : { z: d.zone, text: p.n === 1 ? `Find ${d.name.replace(/^The /, 'the ')} in ${ZONES[d.zone].name.replace(/^The /, 'the ')}` : `Find ${d.name} in ${ZONES[d.zone].name.replace(/^The /, 'the ')}` }; }
export function takeUp(ch) { if (!pastOpen(ch) || pastOf(ch).on || pastOf(ch).n > 2 || pastWaits(ch)) return false; const p = mine(ch); p.on = 1; p.c = 0; return true; }
// Told: the next chapter begins, and this one pays.
export function tell(ch) {
  const p = mine(ch); if (p.on !== 2 || p.n > 1) return null; p.on = 0; p.c = 0; p.n++; const salt = 60 + ch.lvl * (p.n === 1 ? 40 : 90); ch.salt += salt; const out = { salt, xp: 0 };
  if (p.n === 1) { ch.cur ||= {}; ch.cur.making = (ch.cur.making || 0) + 3; out.cur = 3; } else out.item = makeItem({ lvl: ch.lvl + 1, rar: 2, base: CLASSES[ch.cls].weapon }); return out;
}
export function choose(ch, i) { const p = mine(ch); if (!(p.n === 2 && p.on === 2 || p.n > 2) || !PASTS[ch.cls].ends[i]) return false; p.n = 3; p.on = 0; p.c = 0; p.pick = i; return true; }
export const pastStats = ch => ch.past?.n > 2 ? PASTS[ch.cls]?.ends[ch.past.pick]?.stats || {} : {};
export function safePast(v, cls) { if (!v || typeof v !== 'object' || !PASTS[cls]) return undefined; const n = Math.max(0, Math.min(3, Math.floor(+v.n) || 0)), on = n > 2 ? 0 : [0, 1, 2].includes(v.on) ? v.on : 0, c = Math.max(0, Math.min(999, Math.floor(+v.c) || 0)); if (!n && !on) return undefined; const o = { n, on, c }; if (n > 2) o.pick = v.pick === 1 ? 1 : 0; return o; }
export const pastNpc = ch => { const q = PASTS[ch.cls].who; return { k: 'past', who: 'past' + ch.cls, name: q.name, look: q.look, ...SPOT }; };
// Measured with bots (tools/past.mjs): about forty seconds each.
const TOUGH = { breaker: 165, harpooner: 230, tidecaller: 195, lamplighter: 210, bellringer: 190, longliner: 100, dredger: 165, selkie: 115, sharp: 190, fitter: 180, rigger: 170, kiter: 165 };
// Known to the game but in none of its lists.
for (const cls in PASTS) { const f = PASTS[cls].foe, far = CLASSES[cls].fam !== 'melee' && cls !== 'bellringer'; Object.defineProperty(MONSTERS, 'past' + cls, { enumerable: false, value: { name: f.name, past: cls, as: f.hit, secret: true, boss: true, guise: [cls, f.look, f.code], hp: TOUGH[cls], dmg: 1.5, spd: far ? 2.9 : 3.2, r: .38, range: far ? 7 : 1.8, wind: .45, rest: .35, ai: far ? 'ranged' : 'melee', el: { perpetua: 'cold', wim: 'fire', audrey: 'storm', selkie: 'cold' }[f.hit], body: 'human', weapon: CLASSES[cls].weapon, moves: [], col: [f.look.coat, '#22343a', f.look.trim] } }); }
// The room at the end. One for each class. Whoever is with you when you go through the door can come after you.
export function roomDef(id) { const cls = id.slice(ROOM.length), f = PASTS[cls]?.foe; if (!f) return null; const z = ZONES[f.zone]; return { name: f.name, past: true, seed: 1, lvl: z.lvl, top: z.top, set: z.set, gen: 'past', size: 30, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'Somebody you used to know.', eff: null }; }
export class Past {
  constructor(w) {
    this.w = w; const ch = w.ch, p = pastOf(ch), z = w.zone, d = part(ch.cls, p.n); this.line = null; this.g = this.door = null; this.room = !!z.def.past; this.cls = this.room ? z.id.slice(ROOM.length) : ch.cls; this.at = new Map(); this.after = []; if (p.on !== 1 || p.n < 1 || z.def.base || z.def.deep || this.room || z.id !== d?.zone) return;
    const rng = new Rng(`past:${z.id}:${z.seed}`), f = z.flood(z.spawn.x, z.spawn.y), cells = []; for (let i = 0; i < f.length; i++) if (f[i] > 9 && z.free(i % z.w + .5, (i / z.w | 0) + .5, .5)) cells.push(i);
    const at = c => ({ x: c % z.w + .5, y: (c / z.w | 0) + .5 }), clear = q => [z.bossAt, ...z.chests, ...z.shrines, ...(z.scenes || []), ...(z.vista ? [z.vista] : []), ...(w.loose || [])].every(o => dist(o.x, o.y, q.x, q.y) > 5);
    if (p.n === 2) { const l = cells.filter(c => f[c] < 34 && clear(at(c)) && z.free(at(c).x, at(c).y, 1.1)); this.door = at(rng.pick(l.length ? l : cells)); return; }
    for (let t = 0; t < 80 && !this.g; t++) { const near = cells.filter(c => f[c] < 26 + t), a = at(rng.pick(near.length ? near : cells)); if (t < 60 && !clear(a)) continue; const g = z.flood(a.x, a.y), far = cells.filter(c => g[c] >= 34 && g[c] <= 46 && dist(at(c).x, at(c).y, z.bossAt.x, z.bossAt.y) > 9 && (t > 30 || f[c] > 12)); if (!far.length) continue; const l = trail(z, g, at(rng.pick(far))); this.g = { ...a, l, i: 0, n: 0, left: false, walk: 0, moving: false, wait: 0, a: 0 }; }
  }
  // Counted wherever it happens, as long as something was there to have it done to.
  deed(cls, n = 1) { const w = this.w, p = w.ch.past; if (!p || p.on !== 1 || p.n || w.ch.cls !== cls || n < 1 || w.yard || w.duel || w.fall || w.zone.def.town) return; const d = PASTS[cls].deed, was = p.c; p.c = Math.min(d.n, p.c + n); for (const m of [.5, .75]) if (was < d.n * m && p.c >= d.n * m && p.c < d.n) w.say(`${d.title}: ${p.c} of ${d.n}`, 'chat'); if (p.c >= d.n) this.done(); }
  done() { const w = this.w, p = w.ch.past; p.on = 2; w.say(`${PASTS[w.ch.cls].who.name.replace(/^A /, 'The ')} will want to hear about that. At the harbour`, 'good'); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' }, { t: 'past' }); }
  say(who, text, dur = SAY) { this.line = { who, text, till: this.w.time + dur }; }
  near() {
    const m = this.w.me; if (this.g && !this.g.over && !this.g.n && dist(m.x, m.y, this.g.x, this.g.y) < 2.2) return { k: 'past', what: 'follow', label: 'Follow' };
    for (const q of this.after) if (dist(m.x, m.y, q.x, q.y) < 2.1) return { k: 'past', what: 'after', p: q.p, label: `Go after ${q.p.name}` };
    if (this.door && dist(m.x, m.y, this.door.x, this.door.y) < 2.1) return { k: 'past', what: 'in', label: `Go to ${PASTS[this.w.ch.cls].foe.name}` };
    if (this.out && dist(m.x, m.y, this.out.x, this.out.y) < 2) return { k: 'past', what: 'out', label: 'Leave them to it' }; return null;
  }
  use(n) { const w = this.w; if (n.what === 'follow') { this.g.n = 1; this.speak(); } else if (n.what === 'in') w.enter(ROOM + w.ch.cls); else if (n.what === 'after') w.enter(n.p.zone, { near: n.p }); else if (n.what === 'out') w.enter('quay'); }
  // Where a friend was standing when they went through, there is a door for as long as they are in there.
  follow() {
    const w = this.w; if (this.room || w.zone.def.town) return; for (const p of w.peers.values()) { if (!p.fresh) continue; if (p.zone === w.zone.id && p.zs === w.zone.seed) this.at.set(p.id, { x: p.x, y: p.y }); }
    this.after = this.after.filter(q => w.peers.get(q.id)?.zone === q.z); for (const [id, q] of this.at) { const p = w.peers.get(id); if (!p?.zone?.startsWith?.(ROOM) || !roomDef(p.zone) || this.after.some(a => a.id === id)) continue; const s = w.zone.nearestFree(q.x, q.y); this.after.push({ id, p, z: p.zone, x: s.x, y: s.y }); this.at.delete(id); w.say(`${p.name} has gone to see ${PASTS[p.zone.slice(ROOM.length)].foe.name}. You can go after them`, 'good'); w.fx.push({ t: 'sfx', k: 'ping' }); }
  }
  // Said out loud, so whoever came with you hears it.
  aloud(i) { if (this.room && this.cls === this.w.ch.cls) this.w.send(['pe', i]); }
  heard(p, i) { if (!this.room || !this.beaten || p.cls !== this.cls || ![0, 1].includes(i)) return; this.w.fx.push({ t: 'pastend', heard: { cls: this.cls, i, name: p.name } }); }
  speak() { const g = this.g, d = PASTS[this.w.ch.cls].ghost; this.say(d.name, d.says[g.n - 1]); g.wait = SAY - 1.6; this.w.fx.push({ t: 'sfx', k: 'ping' }); }
  // Whoever it is walks on when you are close, waits when you are not, and stops four times to say something.
  walk(dt) {
    const w = this.w, g = this.g, m = w.me, d = dist(m.x, m.y, g.x, g.y); g.a = Math.max(0, Math.min(1, g.a + (g.over ? -dt * .4 : d < 13 ? dt * 1.5 : -dt))); g.moving = false; if (!g.n || g.over) return; if (g.wait > 0) { g.wait -= dt; return; }
    const last = g.l.length - 1, stop = Math.round(last * g.n / 3); if (g.i >= Math.min(last, stop)) { if (g.n < 4) { g.n++; this.speak(); if (g.n < 4) this.trouble(); else g.wait = SAY; } else { g.over = true; w.fx.push({ t: 'ring', x: g.x, y: g.y, r: 2.4, el: 'cold', slow: true }); this.done(); } return; }
    if (m.dead || d > LEAD) return; const q = g.l[g.i + 1], a = Math.atan2(q.y - g.y, q.x - g.x), s = Math.min(PACE * dt, dist(q.x, q.y, g.x, g.y)); g.x += Math.cos(a) * s; g.y += Math.sin(a) * s; g.walk += s; g.moving = true; g.left = Math.cos(a) - Math.sin(a) < 0; if (dist(q.x, q.y, g.x, g.y) < .08) g.i++;
  }
  // Remembering things is not quiet.
  trouble() { const w = this.w, z = w.zone, k = z.def.mobs, lvl = Math.max(z.def.lvl, Math.min(z.def.top || 99, w.ch.lvl)); if (!w.owner || !k?.length) return; for (let i = 0; i < 4; i++) { const a = i * 1.571 + Math.random(), q = z.nearestFree(w.me.x + Math.cos(a) * 4.6, w.me.y + Math.sin(a) * 4.6); w.summon(k[(i >> 1) % k.length], q.x, q.y, lvl, i ? 0 : 1); } }
  get foe() { return [...this.w.mobs.values()].find(m => m.def.past); }
  step(dt) {
    const w = this.w, ch = w.ch, p = ch.past; if (this.line && w.time > this.line.till) this.line = null; if (this.g) this.walk(dt); if (!this.room) return void this.follow();
    const P = PASTS[this.cls], due = ch.cls === this.cls && p?.on === 1 && p.n === 2; if (!this.up) { if (this.foe) this.up = true; else if (w.time < w.enteredAt + 1.4 || !w.owner && w.time < w.enteredAt + 6) return; else { this.up = true; if (w.owner && (due || w.inZone().some(q => q.cls === this.cls))) w.summon('past' + this.cls, 15, 10.5, Math.max(w.zone.def.lvl, Math.min(w.zone.def.top + 4, ch.lvl)), 3); else if (!w.inZone().length) this.out = { x: 15, y: 21.5 }; } return; }
    const m = this.foe; if (!m || m.dead) return; if (!this.hi && (this.hi = true)) { m.awake = true; this.say(P.foe.name, P.foe.hi, 3.4); } if (w.me.dead && w.owner && !w.inZone().some(q => !q.dead)) { m.hp = Math.min(1, m.hp + dt * .5); this.low = false; m.rate = 1; } if (!this.low && m.hp < .5) { this.low = true; m.rate = 1.22; this.say(P.foe.name, P.foe.half, 3.4); w.fx.push({ t: 'sfx', k: 'peal' }); }
  }
  // They do not die either.
  won(m) { const w = this.w, p = w.ch.past, f = PASTS[this.cls].foe; if (!this.room || m.def.past !== this.cls || this.beaten) return; this.beaten = true; this.out = { x: 15, y: 21.5 }; w.zone.npcs.push({ k: 'pastfoe', who: 'pf' + this.cls, name: f.name, cls: this.cls, look: f.look, code: f.code, ...w.zone.nearestFree(m.x, m.y) }); this.say(f.name, f.lose, 4.6); if (this.cls === w.ch.cls && p?.n === 2 && p.on === 1) { p.on = 2; w.fx.push({ t: 'sfx', k: 'level' }, { t: 'save' }); w.after(3.4, () => w.fx.push({ t: 'pastend' })); } else { w.drop([{ k: 'item', item: makeItem({ lvl: m.lvl, rar: 2, base: CLASSES[w.ch.cls].weapon }) }, { k: 'salt', n: 100 + m.lvl * 20 }], 15, 19); w.fx.push({ t: 'sfx', k: 'level' }); } }
}
