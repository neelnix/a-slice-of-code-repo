// The Blue Hole: the one place the sea did not leave. You go down on a rope with a chestful of air, and it runs out. Bubbles come up
// out of cracks and will fill you again, a little. What you find goes in the net, and the net is heavy, and a heavy net uses air.
// At the bottom of every ten fathoms there is another way down. Tug the rope where you came in and you keep all of it.
// Run out, and somebody hauls you up with half. Everybody in a party has their own air and their own net.
import { UNIQUES, mobXp } from './data.js';
import { Rng, dist, hash } from './rng.js';
import { makeItem, rollLoot } from './items.js';
export const DIVE_AFTER = 4, AIR = 70, LOW = 14, FATHOMS = 10, EVERY = 5, VENT = 34, FILL = 17, PRISE = 2, CLAM = 3.8, SHUT = 1.5, DEEPEST = 40;
const C = Math.cos, S = Math.sin, H = Math.hypot, R = v => Math.round(v * 100) / 100, int = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0));
// what goes in the net: how heavy, what it is worth, how deep it starts. `how` is what taking it asks of you
export const HAUL = {
  coins: { name: 'Loose change', w: 1, v: 8, from: 1 }, bottle: { name: 'A bottle, still corked', w: 1, v: 10, from: 1 }, spoons: { name: 'Somebody\'s spoons', w: 1, v: 12, from: 1 }, clock: { name: 'A mantel clock', w: 2, v: 20, from: 1 },
  teapot: { name: 'A teapot, unchipped', w: 2, v: 24, from: 2 }, pearl: { name: 'A pearl', w: 1, v: 26, from: 1, how: 'clam' }, urn: { name: 'An urn. Do not look in', w: 3, v: 34, from: 3 }, trunk: { name: 'What was in the trunk', w: 3, v: 48, from: 2, how: 'prise' },
  gramophone: { name: 'A gramophone', w: 3, v: 44, from: 4 }, bell: { name: 'A ship\'s bell', w: 4, v: 60, from: 5 }, idol: { name: 'Something gold that smiles', w: 4, v: 85, from: 7 }, lady: { name: 'A figurehead. She is furious', w: 6, v: 130, from: 9 },
};
// one of each, for the shelf at home. Each begins to turn up at its own depth
export const CURIOS = [
  ['Left glove', 'The right one is on your shelf at home. It has been there for years.'], ['Tin whistle', 'Plays one note. It is a good note.'], ['False teeth', 'Smiling. Not at you.'], ['Glass eye', 'Blue. It has seen the bottom.'],
  ['Set of keys', 'Eleven of them. They are all for the same door.'], ['Wedding cake', 'Third tier only. Hard as a doorstep.'], ['Chess queen', 'Took herself off the board.'], ['Snow globe', 'Of the harbour. There is somebody in it, waving.'],
  ['Barometer', 'Stuck at "Change".'], ['Toy boat', 'It sank. It is the only one that was built to.'], ['Music box', 'It is the tune Wick hums. He says he made it up.'], ['Brass ear trumpet', 'Hold it to your ear and you can hear the town.'],
  ['Sealed letter', 'Addressed to the sea. Return to sender.'], ['Crown', 'Paper, from a cracker. Bone dry.'], ['Lighthouse bulb', 'Still warm.'], ['Diver\'s logbook', 'The last entry is tomorrow.'],
  ['Tuning fork', 'Everything down here goes quiet when you strike it.'], ['Small door', 'About as high as your hand. Somebody has polished the knob.'], ['Bottled storm', 'Shake gently, or not at all.'], ['The plug', 'On a chain. The other end goes down.'],
].map(([name, text], i) => ({ i, name, text, from: 1 + Math.floor(i * .55) }));
export const LIFE = [['jelly', 'eel', 'crab', 'urchin'], ['angler', 'urchin', 'shellback', 'leech'], ['ray', 'siren', 'jelly', 'eel'], ['angler', 'ray', 'leech', 'shellback']];
// ---------- what is kept ----------
export const diveOpen = ch => ch.quests.length >= DIVE_AFTER;
export function safeDive(v) { if (!v || typeof v !== 'object') return undefined; const o = { n: int(v.n, 99999), deep: int(v.deep, DEEPEST), best: int(v.best, 1e6), got: int(v.got, 2 ** CURIOS.length - 1), boss: int(v.boss, 9999) }, l = v.last; if (l && typeof l === 'object' && Array.isArray(l.l)) o.last = { d: int(l.d, DEEPEST), v: int(l.v, 1e6), out: l.out ? 1 : 0, l: l.l.filter(k => typeof k === 'string' && (Object.hasOwn(HAUL, k) || /^c\d{1,2}$/.test(k) && +k.slice(1) < CURIOS.length)).slice(0, 60), s: int(l.s, 1e8), ...(int(l.t, 2) ? { t: int(l.t, 2) } : {}) }; if (v.day && typeof v.day === 'object' && int(v.day.k, 1e6)) o.day = { k: int(v.day.k, 1e6), v: int(v.day.v, 1e6), d: int(v.day.d, DEEPEST) }; return o.n ? o : undefined; }
export const curiosOf = ch => CURIOS.filter(q => (ch.dive?.got || 0) >> q.i & 1).length, hasCurio = (ch, i) => !!((ch.dive?.got || 0) >> i & 1);
export const diveUniques = () => UNIQUES.filter(u => u.dive);
// ---------- the place ----------
export const newRun = (rand = Math.random) => Array.from({ length: 4 }, () => '0123456789abcdefghijklmnopqrstuvwxyz'[rand() * 36 | 0]).join('');
export const diveId = (ch, d = 1, run = newRun()) => `dive.${Math.max(12, Math.min(99, ch.lvl))}.${d}.${run}`;
// ---------- the dive of the day ----------
/** One hole a day that is the same for everybody. The day turns at midnight, universal time. */
export const dayNo = (now = Date.now()) => Math.floor(now / 864e5), dayRun = (day = dayNo()) => { let h = hash('hole:' + day), s = ''; for (let i = 0; i < 4; i++) { s += '0123456789abcdefghijklmnopqrstuvwxyz'[h % 36]; h = Math.floor(h / 36); } return s; };
export const dayBest = (ch, day = dayNo()) => ch.dive?.day?.k === day ? ch.dive.day : null;
export function diveDef(id) {
  const m = /^dive\.([1-9]\d)\.([1-9]\d?)\.([0-9a-z]{4})$/.exec(id), base = m && +m[1], d = m && +m[2]; if (!m || base < 12 || d > DEEPEST) return null; const lvl = Math.min(99, base + (d - 1 >> 1)), boss = d % EVERY === 0;
  return { name: `${d * FATHOMS} fathoms`, dive: { base, d, run: m[3] }, seed: hash(`hole:${m[3]}:${d}`), lvl, top: lvl + 1, set: 'dive', gen: d % 3 === 2 ? 'isles' : 'open', size: 46, packs: 7 + Math.min(4, d >> 2), mobs: LIFE[(d - 1 >> 1) % LIFE.length], boss: boss ? 'tenant' : null, next: null, prev: 'quay', blurb: boss ? 'Somebody lives here' : d === 1 ? 'Hold your breath' : d < 5 ? 'It is quieter' : d < 10 ? 'There is no up' : 'Nobody has a chart of this', eff: { hp: .85 + d * .05, dmg: .95 + d * .035, spd: .94, packs: 1, rares: 1 + d * .04, bonus: Math.min(80, d * 6), dark: d > 5, xp: .8 } };
}
export const deeper = def => def.dive.d < DEEPEST ? `dive.${def.dive.base}.${def.dive.d + 1}.${def.dive.run}` : null;
/** Cracks that breathe, currents, and everything lying about. The same for everybody who goes down this one. */
export function layOut(z) {
  const { d, run } = z.def.dive, rng = new Rng(`dive:${run}:${d}`), reach = z.flood(z.spawn.x, z.spawn.y), busy = [z.spawn, z.bossAt, ...z.props, ...z.chests, ...z.shrines, ...z.npcs, ...(z.scenes || []), ...(z.finds || []), ...(z.smash || [])].filter(Boolean), put = [], spots = [];
  for (let i = 0; i < 1600 && spots.length < 150; i++) { const x = rng.int(1, z.w - 2) + .5, y = rng.int(1, z.h - 2) + .5, r = reach[(x | 0) + (y | 0) * z.w]; if (r > 4 && z.free(x, y, .7) && !busy.some(p => dist(p.x, p.y, x, y) < 1.6)) spots.push({ x, y, r }); } if (!spots.length) spots.push({ ...z.nearestFree(z.spawn.x + 3, z.spawn.y), r: 5 });
  const next = (near = 0) => { const q = spots.filter(p => put.every(o => dist(o.x, o.y, p.x, p.y) > 2.4) && dist(p.x, p.y, z.spawn.x, z.spawn.y) > near), l = q.length ? q : spots, p = rng.pick(l); put.push(p); return { x: p.x, y: p.y }; };
  const wide = () => { const l = Array.from({ length: 7 }, () => rng.pick(spots)), f = p => Math.min(20, ...put.map(q => dist(p.x, p.y, q.x, q.y)), dist(p.x, p.y, z.spawn.x, z.spawn.y) * .8); const p = l.reduce((a, b) => f(b) > f(a) ? b : a); put.push(p); return { x: p.x, y: p.y }; };
  const vents = Array.from({ length: d < 3 ? 4 : 3 }, (_, i) => ({ i, ...(i || !z.def.boss ? wide() : z.nearestFree(z.bossAt.x - 4.5, z.bossAt.y + 3)), left: VENT })), can = Object.keys(HAUL).filter(k => HAUL[k].from <= d), late = can.slice(-7), things = [], n = 8 + Math.min(4, d >> 1); // the first rung always shows you a clam and a trunk
  for (let i = 0; i < n; i++) { const k = i === 0 ? 'pearl' : i === 1 && d > 1 ? 'trunk' : rng.pick(rng.chance(.6) ? late : can); things.push({ i, k, ...next(5), off: R(rng.range(0, CLAM)) }); }
  const open = CURIOS.filter(q => q.from <= d); if (rng.chance(.72)) things.push({ i: things.length, k: 'c' + rng.pick(open.slice(-9)).i, ...wide(), off: 0 });
  const flows = Array.from({ length: d === 1 ? 1 : 3 }, () => { const p = next(7); return { ...p, a: R(rng.range(0, 6.283)), r: R(rng.range(2.6, 3.6)) }; }); for (const v of vents) z.lights.push({ x: v.x, y: v.y, r: 3.6, k: 'vent' }); z.lights.push({ x: z.spawn.x, y: z.spawn.y, r: 5 }, { x: z.bossAt.x, y: z.bossAt.y, r: 3 }); return { vents, things, flows };
}
const curio = k => k[0] === 'c' && /\d/.test(k[1]) ? CURIOS[+k.slice(1)] : null; export const thing = k => { const q = curio(k); return q ? { name: q.name, w: 1, v: 0, curio: q } : HAUL[k]; };
/** A clam is open for a while and then it is not. */
export const clamAt = (q, t) => { const u = (t + q.off) % CLAM; return u < CLAM - SHUT ? u > CLAM - SHUT - .5 ? 1 : 2 : 0; }; // 2 open, 1 about to shut, 0 shut
export class Dive {
  constructor(w, was) { this.w = w; this.d = w.zone.def.dive.d; this.run = w.zone.def.dive.run; this.air = was ? Math.min(AIR, was.air + 12) : AIR; this.net = was?.net || []; this.took = new Set(); this.job = null; this.line = []; this.t = 0; this.over = false; this.rest = 0; this.puff = 0; Object.assign(this, layOut(w.zone)); const { x, y } = w.zone.spawn; this.line.push({ x, y }); }
  get weight() { return this.net.reduce((n, k) => n + thing(k).w, 0); }
  get worth() { return this.net.reduce((n, k) => n + this.value(k), 0); }
  value(k) { const q = curio(k); return q ? hasCurio(this.w.ch, q.i) ? 45 : 0 : HAUL[k].v; }
  /** Two who stay together keep each other calm, and calm people use less of it. */
  get mate() { const m = this.w.me; return this.w.inZone().find(p => !p.dead && dist(p.x, p.y, m.x, m.y) < 4) || null; }
  get burn() { return (1 + Math.min(1.2, this.weight * .025)) * (this.mate ? .75 : 1); }
  get slow() { return 1 - Math.min(.3, this.weight * .012); }
  get boss() { for (const m of this.w.mobs.values()) if (m.def.boss && m.type === 'tenant') return m.dead ? null : m; return null; }
  get down() { return deeper(this.w.zone.def); }
  // ---------- what you can press ----------
  near() {
    if (this.over) return null; const { me, zone: z } = this.w, at = p => dist(me.x, me.y, p.x, p.y); if (this.job) return { k: 'dive', what: 'job', label: 'Prising it open', short: true };
    let best = null, bd = 1.6; for (const q of this.things) if (!this.took.has(q.i) && at(q) < bd) { bd = at(q); best = q; }
    if (best) { const T = thing(best.k); if (T.how === 'clam') { const c = clamAt(best, this.t); return { k: 'dive', what: 'take', q: best, short: !c, label: c === 2 ? 'Take the pearl' : c ? 'It is closing' : 'Shut. Wait for it' }; } return { k: 'dive', what: 'take', q: best, label: T.how === 'prise' ? 'Prise it open' : `Take ${T.curio ? T.name.replace(/^(The )?(.)/, (_, a, c) => 'the ' + c.toLowerCase()) : T.name.replace(/^(An?|What|Loose|Some\w+)/, m => m.toLowerCase())}` }; }
    if (at(z.spawn) < 1.8) return { k: 'dive', what: 'up', label: this.net.length ? `Tug the rope: up with ${this.net.length} thing${this.net.length > 1 ? 's' : ''}` : 'Tug the rope' };
    if (at(z.bossAt) < 1.9 && this.down) return this.boss ? { k: 'dive', what: 'shut', short: true, label: 'Not with somebody sitting on it' } : { k: 'dive', what: 'down', label: `Down to ${(this.d + 1) * FATHOMS} fathoms` };
    return null;
  }
  use(n) {
    const w = this.w; if (this.over || n.what === 'job' || n.what === 'shut') return; if (n.what === 'up') return this.up(true); if (n.what === 'down') { const id = this.down; if (id && !this.boss) { w.fx.push({ t: 'sfx', k: 'plunk' }); w.enter(id); w.me.safe = Math.max(w.me.safe, 1.5); } return; }
    const q = n.q; if (!q || this.took.has(q.i)) return; const how = thing(q.k).how;
    if (how === 'clam') { const c = clamAt(q, this.t); if (!c) return void w.fx.push({ t: 'sfx', k: 'crack' }); if (c === 1 && Math.random() < .5) { this.took.add(q.i); this.air -= 7; w.fx.push({ t: 'sfx', k: 'clank' }, { t: 'shake', v: .3 }, { t: 'word', x: q.x, y: q.y, v: 'Snap', el: 'phys', both: false }); w.hurt(w.st.maxLife * .14, 'phys', w.zone.def.lvl, false); return; } }
    if (how === 'prise') { this.job = { q, t: 0, x: w.me.x, y: w.me.y, hit: w.hurtAt }; w.fx.push({ t: 'sfx', k: 'crack', x: q.x, y: q.y }); return; } this.take(q);
  }
  take(q) { const w = this.w, T = thing(q.k), v = this.value(q.k); this.took.add(q.i); this.net.push(q.k); w.fx.push({ t: 'sfx', k: T.curio ? 'unique' : 'pick' }, { t: 'word', x: q.x, y: q.y, v: v ? `+${v}` : T.name, el: 'storm', both: false }); if (T.curio && !v) w.say(`${T.name}. Get it home and it goes on the shelf`, 'good'); }
  // ---------- every frame ----------
  /** Nothing starts or stops at once down here. */
  swim(dt) {
    const w = this.w, m = w.me, s = w.st, v = m.slide ||= { x: 0, y: 0 }; let x = m.mx, y = m.my; const l = H(x, y); if (l > 1) { x /= l; y /= l; } const go = l > .12, top = s.moveT * this.slow * (m.act && !m.act.free ? .45 : 1), k = Math.min(1, dt * (go ? 7 : 3.2)); v.x += ((go ? x * top : 0) - v.x) * k; v.y += ((go ? y * top : 0) - v.y) * k;
    let fx = 0, fy = 0; for (const f of this.flows) { const q = 1 - dist(m.x, m.y, f.x, f.y) / f.r; if (q > 0) { fx += C(f.a) * 2.3 * Math.min(1, q * 2); fy += S(f.a) * 2.3 * Math.min(1, q * 2); } }
    const sp = H(v.x, v.y); if (sp > .1 || fx || fy) w.zone.move(m, (v.x + fx) * dt, (v.y + fy) * dt); m.moving = go; m.walk += sp * dt; if (go && (!m.act || m.act.free)) m.face = Math.atan2(y, x);
  }
  step(dt) {
    const w = this.w, m = w.me; if (this.over || m.dead) return; if (!this.t && this.d === 1 && !w.ch.dive) w.say('Fill the net, then come back and tug the rope', 'good'); this.t += dt; this.air -= dt * this.burn; if (w.hurtAt !== this.hit) { if (this.hit !== undefined && w.hurtAt > this.hit) this.air -= 1.2; this.hit = w.hurtAt ?? 0; }
    this.at = null; if (this.d % EVERY === 0 && this.boss) for (const v of this.vents) v.left = Math.min(VENT, v.left + dt); /* it is a long fight on one breath */ for (const v of this.vents) if (v.left > 0 && dist(m.x, m.y, v.x, v.y) < 1.5) { this.at = v; if (this.air < AIR) { const n = Math.min(v.left, FILL * dt, AIR - this.air); v.left -= n; this.air += n; if ((this.puff -= dt) < 0) { this.puff = .5; w.fx.push({ t: 'sfx', k: 'gulp' }); } if (v.left <= 0) w.fx.push({ t: 'sfx', k: 'crack' }); } }
    if (this.job) { const j = this.job; j.t += dt; if (H(m.mx, m.my) > .2 || w.hurtAt !== j.hit || m.dash || m.act) { this.job = null; w.fx.push({ t: 'sfx', k: 'click' }); } else if (j.t >= PRISE) { this.job = null; w.fx.push({ t: 'sfx', k: 'chest' }); this.take(j.q); } }
    // the rope: it is let out as you go, and taken in when you come back across it
    const l = this.line, e = l[l.length - 1]; if (dist(e.x, e.y, m.x, m.y) > .8) { let cut = -1; for (let i = 0; i < l.length - 3; i++) if (dist(l[i].x, l[i].y, m.x, m.y) < .9) { cut = i; break; } if (cut >= 0) l.length = cut + 1; l.push({ x: m.x, y: m.y }); if (l.length > 160) l.splice(1, 2); }
    if (this.air < LOW && (this.rest -= dt) < 0) { this.rest = Math.max(.45, this.air / LOW * 1.3); w.fx.push({ t: 'sfx', k: 'heart' }); if (!this.told) { this.told = true; w.say('Bubbles, or the rope. Now', 'bad'); } } if (this.air <= 0) this.up(false);
  }
  /** You went down fighting. That is one way to be brought up. */
  fell() { this.up(false); }
  // ---------- back in the air ----------
  up(all) {
    if (this.over) return; this.over = true; const w = this.w, ch = w.ch, lvl = w.zone.def.lvl, m = w.me; let l = this.net; if (!all) { const rng = new Rng(`lost:${this.run}:${this.d}:${l.length}`), keep = new Set(rng.shuffle(l.map((_, i) => i)).slice(0, l.length >> 1)); l = l.filter((_, i) => keep.has(i)); }
    const v = l.reduce((n, k) => n + this.value(k), 0), q = ch.dive ||= { n: 0, deep: 0, best: 0, got: 0, boss: 0 }, full = curiosOf(ch) === CURIOS.length, today = this.run === dayRun(), first = today && all && v > 0 && !dayBest(ch), salt = (Math.round(v * (.8 + lvl * .03)) + this.d * 5) * (first ? 2 : 1); if (today && all && v > (dayBest(ch)?.v || 0)) q.day = { k: dayNo(), v, d: this.d }; q.n++; q.deep = Math.max(q.deep, this.d); q.best = Math.max(q.best, v); for (const k of l) { const c = curio(k); if (c) q.got |= 1 << c.i; } q.last = { d: this.d, v, out: all ? 1 : 0, l: l.slice(0, 60), s: salt }; if (today) q.last.t = first ? 2 : 1;
    Object.assign(m, { life: Math.max(m.life, w.st.maxLife * .5), dead: false, act: null, dash: null, path: null }); w.enter('quay'); w.dive = null; const at = w.zone.nearestFree(m.x + 1, m.y + 1), rng = Math.random, drops = [{ k: 'salt', n: salt }]; for (let i = 0; i < Math.min(9, Math.floor(v / 85)); i++) drops.push(rollLoot({ lvl, rank: v > 260 && i < 2 ? 2 : 1, rarity: w.st.rarity, bonus: Math.min(120, v / 4) })); if (v > 420 && rng() < .3) drops.push({ k: 'item', item: makeItem({ lvl, rar: 3 }) });
    for (const g of drops.flat()) { if (g) w.pickup(g, true); } w.xp(mobXp(lvl) * (4 + this.d * 3), lvl); if (!full && curiosOf(ch) === CURIOS.length) { w.pickup({ k: 'item', item: makeItem({ lvl: Math.max(30, ch.lvl), rar: 3 }) }, true); w.say('The shelf is full. There is something behind the plug', 'good'); } w.fx.push({ t: 'sfx', k: all ? 'plunk' : 'dead' }, { t: 'dived' }, { t: 'save' });
  }
  /** The Tenant has moved out. */
  beat(m) { if (m.type !== 'tenant' || this.paid) return; this.paid = true; const w = this.w, q = w.ch.dive ||= { n: 1, deep: 0, best: 0, got: 0, boss: 0 }; q.boss++; this.air = AIR; w.say('It has left you the air in the suit. The way down is clear', 'good'); const u = diveUniques(); if (u.length && Math.random() < .3) w.drop([{ k: 'item', item: makeItem({ lvl: m.lvl, rar: 3, unique: u[Math.random() * u.length | 0].id }) }], m.x, m.y); }
}
// ---------- the Tenant ----------
export const DIVE_MOVES = {
  // Out of both cuffs, both boots and the collar: eight arms, and then eight more in the gaps.
  reachout(m, { mad, B, after }) { const o = Math.random() * 6.283, n = mad ? 3 : 2; for (let j = 0; j < n; j++) after(j * 1.150, () => { for (let i = 0; i < 6; i++) B(m.x, m.y, o + i * 1.0472 + j * .5236, 9, 1.1, 1150, 1.3); }); return n * 1.150 + .8; },
  // Ink, where you are and where you were going.
  inkwell(m, { p, mad, A, after }) { const n = mad ? 5 : 4; for (let i = 0; i < n; i++) after(i * .62, () => { const a = Math.random() * 6.283; A(p.x, p.y, 1.7, 1150, 1.15); if (i % 2) A(R(p.x + C(a) * 3.4), R(p.y + S(a) * 3.4), 1.7, 1300, 1.15); }); return n * .62 + 1; },
  // Lead boots, from a height.
  leadboots(m, { p, mad, jump, A, after }) { const n = mad ? 3 : 2; for (let i = 0; i < n; i++) after(i * 1.550, () => { const x = R(p.x), y = R(p.y); A(x, y, 2.4, 1350, 1.6); after(.95, () => jump({ x, y })); }); return n * 1.550 + .7; },
  // The valve on the helmet: out it all comes, round and round.
  letoff(m, { mad, P, W, after }) { const n = mad ? 9 : 7, dir = Math.random() < .5 ? -1 : 1, o = Math.random() * 6; for (let i = 0; i < n; i++) after(.5 + i * .24, () => { for (let k = 0; k < 3; k++) P(m.x, m.y, o + dir * i * .27 + k * 2.094, 1, 0, 5.2, .8); }); if (mad) after(.4, () => W(m.x, m.y, 5, 1500, .5)); return n * .24 + 1.2; },
  // Every valve on the suit at once: nothing left to breathe but what is in the bubbles.
  airless(m, { p, z, w, D }) { const safe = []; for (let i = 0; i < 50 && safe.length < 6; i++) { const t = w.targets()[i % Math.max(1, w.targets().length)] || p, a = Math.random() * 6.283, r = 2.2 + Math.random() * 3, x = t.x + C(a) * r, y = t.y + S(a) * r; if (z.free(x, y, .8)) safe.push(R(x), R(y)); } w.attack(['z', safe, 2900, D(2.2), m.lvl, 'cold']); return 3.1; },
};
export const DIVE_COOL = { reachout: 7, inkwell: 7, leadboots: 9, letoff: 10, airless: 15 };
