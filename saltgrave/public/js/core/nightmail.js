// The Night Mail. She has not stopped since the flood, because nobody has told her to. You get on at the back and fight your way up over the
// roofs, letting go of each wagon behind you: whoever is still on it goes with it. She starts twelve minutes late. A wagon let go makes up
// time, and more if it was swept clean first, and so does every sack of mail caught off a post as you go by. Low bridges and signals take
// anybody who is standing up, whichever side they are on. At the front is the fireman. Whoever runs the monsters runs the train.
import { MONSTERS, UNIQUES, mobDmg, mobXp } from './data.js';
import { Rng, dist } from './rng.js';
import { makeItem, rollLoot } from './items.js';
import { today } from './jobs.js';
import { walkers } from './pike.js';
import { CARS, ENGINE, LEAD, MIDX, TX0, TX1, V, carAt, carOf, hatches, inWay, reaches } from './rails.js';
export { CARS, ENGINE, LEAD, MIDX, TX0, TX1, V, carAt, carOf, hatches, inWay, reaches };
export const MAIL_AFTER = 5, TABLES = 8, PULLS = 3, WAVES = 3, REACH = 1.35;
const R = v => Math.round(v * 100) / 100, int = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0));
// blocks: what stands on the roof and is in the way, from the wagon's front left corner: x, y, w, h.
export const WAGONS = [
  { k: 'post', name: 'The sorting carriage', line: 'Letters for people who moved away in the night.', cast: m => m.hp < 1.6, n: 7, blocks: [[1, 5, 2, 2], [5, 1, 2, 2]] },
  { k: 'cattle', name: 'The cattle wagon', line: 'It says cattle on the side. It has not been cattle for years.', cast: m => m.spd >= 2.6, n: 11, blocks: [] },
  { k: 'coal', name: 'The coal wagon', line: 'Mind the heap. Something lives in it.', cast: m => m.hp >= 1, n: 7, blocks: [[2, 3, 4, 3]] },
  { k: 'dine', name: 'The restaurant car', line: 'Dinner was at seven. It still is.', cast: m => m.hp >= .8, n: 7, blocks: [[3, 1, 1, 1], [4, 7, 1, 1]] },
  { k: 'sleep', name: 'The sleeping car', line: 'Please do not wake the passengers. Too late.', cast: m => m.hp >= 1.1, n: 5, big: true, blocks: [] },
  { k: 'fish', name: 'The fish wagon', line: 'Packed in ice at the coast. There is no coast.', cast: () => true, n: 8, blocks: [[0, 4, 3, 1], [5, 4, 3, 1]] },
];
const VAN = { k: 'van', name: 'The guard\'s van', line: '', blocks: [] }, PLATE = { k: 'plate', name: 'The footplate', line: '', blocks: [] };
// Which wagons she has on tonight, back to front.
export const consist = n => [VAN, ...new Rng(`mail:${n}`).shuffle(WAGONS.map((_, i) => i)).slice(0, CARS - 2).map(i => WAGONS[i]), PLATE];
export const mailUniques = () => UNIQUES.filter(u => u.train), mailOpen = ch => ch.quests.length >= MAIL_AFTER;
export function safeMail(v) { if (!v || typeof v !== 'object') return undefined; const o = { n: int(v.n, 9999), best: int(v.best, 5), sacks: int(v.sacks, 99), early: int(v.early, 99) }; return o.n ? o : undefined; }
export const tableToday = (day = today()) => { let h = 23; for (const c of day) h = h * 33 + c.charCodeAt(0) >>> 0; return h % TABLES; };
export const mailId = (ch, day) => `mail.${String(Math.max(14, Math.min(99, ch.lvl))).padStart(2, '0')}.${tableToday(day)}`;
export function mailDef(id) {
  const m = /^mail\.(\d\d)\.([0-7])$/.exec(id), lvl = m && +m[1]; if (!m || lvl < 10) return null; const late = Math.max(0, Math.min(1, (lvl - 30) / 30));
  return { name: 'The Night Mail', rail: true, table: +m[2], lvl, top: lvl + 1, set: 'nightmail', gen: 'arena', size: 72, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'All stations to the end of the line. She has not stopped at one yet.', eff: { hp: R(1.35 - late * .5), dmg: R(1.15 - late * .35), spd: 1, packs: 1, rares: 1, bonus: 25 } };
}
export const lateText = v => v > 0 ? `${v} minute${v === 1 ? '' : 's'} late` : v < 0 ? `${-v} minute${v === -1 ? '' : 's'} early` : 'On time';
export const starsFor = late => late <= -4 ? 5 : late <= 0 ? 4 : late <= 4 ? 3 : late <= 9 ? 2 : 1;
// The roofs that are still there, what stands on them, and the way across to the next: it is only down once the wagon behind you has gone.
export function lay(z, cut, cars, { FLOOR, POOL }) {
  z.t.fill(0); z.propAt = new Set(); for (let i = cut; i < CARS; i++) {
    const { a, b } = carAt(i); for (let y = a; y < b; y++) for (let x = TX0; x < TX1; x++) z.set(x, y, FLOOR); if (i < ENGINE && cut >= i) for (const x of [13, 14]) z.set(x, a - 1, FLOOR);
    for (const [x, y, w, h] of cars[i].blocks) for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { z.set(TX0 + x + u, a + y + v, POOL); z.propAt.add(TX0 + x + u + (a + y + v) * z.w); }
  } z.lights = []; for (let i = cut; i < CARS; i++) for (const h of hatches(i)) z.lights.push({ x: h.x, y: h.y, r: 3.4, k: 'lamp1' }); const q = carAt(cut); z.spawn = { x: MIDX, y: q.b - (cut === ENGINE ? 2 : 1.6) };
}
export const pinAt = i => ({ x: MIDX + 2, y: carAt(i).b - .8 });
export function makeMail(z, def, seed, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], npcs: [], exit: null }); z.T = { FLOOR, WALL, POOL }; z.cars = consist(def.table); lay(z, 0, z.cars, z.T); z.bossAt = { x: MIDX, y: 12 }; z.area = 360; return z;
}
const PH = ['ride', 'boss', 'won'], OV = ['bridge', 'signal'];
export class Mail {
  constructor(w) {
    this.w = w; this.cars = w.zone.cars; this.phase = 'ride'; this.t = 0; this.T = 0; this.cut = 0; this.pulls = 0; this.pullT = -9; this.woken = 0; this.wave = 0; this.next = 0; this.clean = 0; this.sacks = 0; this.over = null; this.sack = null; this.seq = 0; this.due = 4; this.turn = 0; this.away = []; this.run = 0; this.v = V; this.hits = 0; this.notes = []; this.hung = []; this.swept = 0; w.seen?.fill(1);
    if (!w.ch.tips.mail) w.after(2, () => { if (w.train !== this) return; w.ch.tips.mail = 1; w.say('Get to the front. Let go of each wagon behind you by its pin, and whoever is on it goes with it', 'chat'); });
  }
  get lvl() { return this.w.zone.def.lvl; }
  get live() { return [...this.w.mobs.values()].filter(m => m.add && !m.dead); }
  get folk() { const w = this.w; return [...(w.me.dead ? [] : [w.me]), ...w.inZone().filter(p => p.fresh && !p.dead)]; }
  get late() { return Math.round(12 + this.T / 20 - this.cut * 2 - this.clean - this.sacks); }
  get stars() { return starsFor(this.late); }
  get car() { return carOf(this.w.me.y); }
  get wagon() { return this.cars[this.car]; }
  // ---------- the pin ----------
  near() { const { me } = this.w; if (me.dead || this.phase !== 'ride' || this.cut >= ENGINE) return null; const p = pinAt(this.cut + 1); return dist(me.x, me.y, p.x, p.y) < 1.5 ? { k: 'mail', label: ['Pull the pin', 'Harder', 'It is coming'][Math.min(2, this.pulls)] } : null; }
  use() { const w = this.w; if (w.time - this.pullT < .28) return; this.pullT = w.time; if (this.folk.some(p => carOf(p.y) <= this.cut)) { w.say('Not while one of you is still on it', 'bad'); return; } w.fx.push({ t: 'sfx', k: 'pin' }); this.ask('p'); }
  ask(...m) { m = ['nm', ...m]; if (this.w.owner) this.act(m); else this.w.send(m); }
  act(m) { if (!this.w.owner) return; if (m[1] === 'p' && this.phase === 'ride' && this.cut < ENGINE && !this.folk.some(p => carOf(p.y) <= this.cut)) { if (++this.pulls >= PULLS) this.letGo(); } else if (m[1] === 'm' && this.sack && m[2] === this.sack.id && !this.sack.got && this.sack.t > LEAD - .6) { this.sack.got = true; this.sacks = Math.min(99, this.sacks + 1); } }
  heard(m) { this.act(m); }
  letGo() {
    const w = this.w, i = this.cut, on = this.live.filter(m => carOf(m.y) <= i); if (w.owner && !on.length && (i === 0 || this.swept >> i & 1)) this.clean++; this.cut++; this.pulls = 0; for (const m of on) { m.dead = m.gone = true; m.hp = 0; } this.away.push({ i, t: 0, off: 0, on }); if (this.away.length > 2) this.away.shift();
    lay(w.zone, this.cut, this.cars, w.zone.T); const p = pinAt(this.cut), me = w.me; if (carOf(me.y) < this.cut) { me.x = MIDX; me.y = p.y - .6; me.dash = null; } for (const g of w.ground || []) if (carOf(g.y) < this.cut) { g.x = MIDX - 2 + Math.random() * 3; g.y = p.y - .4 - Math.random() * 1.6; }
    w.fx.push({ t: 'sfx', k: 'couple' }, { t: 'quake', v: 7 }, { t: 'rebuild' }); w.say(on.length ? `${on.length === 1 ? 'One of them goes' : on.length + ' of them go'} with it` : ['There goes the guard\'s van', 'Swept clean, and gone', 'And that one', 'Lighter already', 'That is the last of them'][i] || 'And that one', 'good');
  }
  // ---------- what comes the other way ----------
  // Low bridges take the whole roof but for the holes in it and the gaps between wagons. Signals take the half they hang over.
  whistle(k, side) { this.over = { id: ++this.seq, k, side, t: 0 }; this.tell(); }
  tell() { const w = this.w, o = this.over; w.fx.push({ t: 'sfx', k: 'toot' }); if ((this.told = (this.told || 0) + 1) < 4) w.say(o.k === 'bridge' ? 'Low bridge! Into a hole in the roof, or between the wagons' : `Signal! Get over to the ${o.side < 0 ? 'right' : 'left'}`, 'bad'); }
  post() { const car = this.phase === 'boss' ? ENGINE : Math.max(0, ...this.folk.map(p => carOf(p.y))), { a, b } = carAt(car), side = Math.random() < .5 ? -1 : 1, y = R(a + 1.5 + Math.random() * (b - a - 3)); this.sack = { id: ++this.seq, side, y, t: 0 }; }
  // Where you have to be standing to catch it.
  static hook(s) { return { x: s.side < 0 ? TX0 + .8 : TX1 - .8, y: s.y }; }
  passes(dt) {
    const w = this.w, me = w.me, o = this.over, s = this.sack; if (o) {
      const was = o.t; o.t += dt; const at = reaches(me.y); if (was < at && o.t >= at && !me.dead) { if (inWay(me.x, me.y, o.side)) { this.hits++; w.fx.push({ t: 'sfx', k: 'slam' }, { t: 'quake', v: 9 }); w.hurt(mobDmg(this.lvl) * 2.6 * w.zone.def.eff.dmg, 'phys', this.lvl); this.note(o.k === 'bridge' ? 'Duck!' : 'Bonk', false); } else if (o.k === 'bridge') this.note('Ducked', true); }
      if (w.owner) for (const m of this.live) { const q = reaches(m.y), i = carOf(m.y); if (was < q && o.t >= q && (o.side ? (m.x - MIDX) * o.side > -.15 : m.y >= carAt(i).a)) { const v = m.base * (m.def.boss ? .05 : m.rar === 2 ? .35 : .55); w.hit(m, { dmg: { phys: v, fire: 0, cold: 0, storm: 0 }, total: v, crit: 0, critMult: 1, el: 'phys', ailment: 0, bare: true }); } }
      if (o.t > reaches(72) + .5) this.over = null;
    }
    if (s) { const was = s.t; s.t += dt; if (was < LEAD && s.t >= LEAD) { const h = Mail.hook(s); if (!me.dead && dist(me.x, me.y, h.x, h.y) < REACH) { s.mine = true; this.hung.push({ ...h, side: s.side, t: 0 }); w.fx.push({ t: 'sfx', k: 'pick' }); this.note('Got it!', true); this.ask('m', s.id); } } if (s.t > LEAD + 1.2) this.sack = null; }
    for (const h of this.hung) h.t += dt; this.hung = this.hung.filter(h => h.t < 1.2);
  }
  note(s, good) { this.notes.push({ s, good, t: this.w.time }); if (this.notes.length > 3) this.notes.shift(); }
  // ---------- running her ----------
  put(t, x, y, rar = 0) { const w = this.w, q = w.zone.nearestFree(Math.max(TX0 + .6, Math.min(TX1 - .8, x)), y); w.summon(t, q.x, q.y, this.lvl, rar); }
  board(i) {
    const w = this.w, c = this.cars[i], { a, b } = carAt(i), all = walkers(this.lvl), l = all.filter(t => c.cast(MONSTERS[t])), rng = new Rng(`mail:${w.zone.id}:${i}`), pool = l.length > 2 ? l : all, types = [rng.pick(pool), rng.pick(pool), rng.pick(pool)], n = Math.round((c.n + this.wave * 1.5 + i * .5) * (1 + w.inZone().filter(q => q.fresh).length * .5)), hs = hatches(i); this.wave++;
    for (let k = 0; k < n; k++) w.after(k * .12, () => { if (w.train !== this || this.phase !== 'ride' || this.cut > i) return; const up = k % 3 < 2 && this.wave % 2, h = hs[k % 2], side = k % 2; this.put(types[k % 3], up ? h.x : side ? TX1 - .7 : TX0 + .6, up ? h.y : a + 1 + Math.random() * (b - a - 2), c.big && k < 2 ? 2 : k % 6 === 5 ? 1 : 0); });
  }
  step(dt) {
    const w = this.w; this.t += dt; this.v += ((this.phase === 'won' ? 0 : V) - this.v) * Math.min(1, dt * (this.phase === 'won' ? .8 : 2)); this.run += this.v * dt; this.notes = this.notes.filter(n => w.time - n.t < 1.5); for (const q of this.away) { q.t += dt; q.off = 1.1 * q.t * q.t + q.t * .6; for (const m of q.on) if (m.cutY === undefined) m.cutY = m.y; for (const m of q.on) m.y = m.cutY + q.off; } this.away = this.away.filter(q => q.t < 5); if (this.phase === 'won') return;
    this.T += dt; this.passes(dt); if (!w.owner) return; const l = this.folk, car = l.length ? Math.max(...l.map(p => carOf(p.y))) : 0;
    this.due -= dt; if (this.due <= 0 && !this.over && !this.sack) { const k = this.turn++ % 5; this.due = this.phase === 'boss' ? 9 : 5.5 + Math.random() * 2; if (car === 0 || k === 0 || k === 2) { if (this.phase === 'boss' && k === 2) this.whistle('bridge', 0); else this.post(); } else this.whistle(k === 1 || k === 4 ? 'bridge' : 'signal', k === 3 ? (Math.random() < .5 ? -1 : 1) : 0); }
    if (this.phase === 'ride') {
      if (car > this.woken && car < ENGINE) { this.woken = car; this.wave = 0; this.next = 0; w.say(this.cars[car].line, 'chat'); }
      if (this.woken && !(this.swept >> this.woken & 1)) { this.next -= dt; const n = this.live.filter(m => carOf(m.y) === this.woken).length; if (this.wave < WAVES && (this.next <= 0 || n < 3 && this.next < 9)) { this.next = 12; this.board(this.woken); } else if (this.wave >= WAVES && !n && this.next < 10) { this.swept |= 1 << this.woken; w.fx.push({ t: 'sfx', k: 'pick' }); } }
      if (this.cut >= ENGINE) this.finale();
    } else if (this.phase === 'boss') { if (!this.seen && this.t > 1.2) { this.seen = true; w.summon('clinker', MIDX, carAt(ENGINE).a + 2.2, this.lvl + 1, 3); } else if (this.done || this.seen && this.t > 3 && !this.live.some(q => q.def.boss)) this.end(); }
  }
  finale() { this.phase = 'boss'; this.t = 0; this.w.say('Somebody is shovelling', 'chat'); }
  fell(m) { if (m.def.boss && this.w.owner && this.phase === 'boss') this.done = true; }
  end() {
    if (this.phase === 'won') return; const w = this.w, ch = w.ch, late = this.late, n = starsFor(late); this.phase = 'won'; this.shown = late; this.over = this.sack = null; w.bossDead = true; w.zone.exit = { ...w.zone.nearestFree(MIDX, carAt(ENGINE).b - 3) }; const r = ch.nightmail ||= { n: 0, best: 0, sacks: 0, early: 0 }, first = !r.n; r.n = Math.min(9999, r.n + 1); r.best = Math.max(r.best, n); r.sacks = Math.min(99, Math.max(r.sacks, this.sacks)); r.early = Math.min(99, Math.max(r.early, -late));
    for (const m of this.live) { m.dead = m.gone = true; m.hp = 0; } w.say(`She stops. ${lateText(late)}, ${n} star${n > 1 ? 's' : ''} out of five`, 'good'); w.fx.push({ t: 'sfx', k: 'brakes' }, { t: 'sfx', k: 'quest' }, { t: 'save' }); if (w.me.dead) return; w.xp(mobXp(this.lvl) * (26 + n * 4), this.lvl);
    const out = [{ k: 'salt', n: 120 + this.lvl * 10 + n * 60 }]; for (let i = 0; i < 1 + Math.ceil(n / 2); i++) out.push(...rollLoot({ lvl: this.lvl + 1, rank: i ? 2 : 3, rarity: w.st.rarity + n * 14, bonus: 40 + n * 8 })); for (let i = 0; i < Math.min(8, this.sacks); i++) out.push(...rollLoot({ lvl: this.lvl, rank: 1, rarity: w.st.rarity + 30, bonus: 30 })); if (first || Math.random() < .1 + n * .07) out.push(this.prize()); const p = w.zone.nearestFree(MIDX, 15); w.drop(out, p.x, p.y);
  }
  prize() { const w = this.w, all = mailUniques(), left = all.filter(u => !w.ch.found.includes(u.id)), l = left.length ? left : all; return { k: 'item', item: makeItem({ lvl: this.lvl + 1, rar: 3, unique: l[Math.random() * l.length | 0].id }) }; }
  // ---------- keeping a company in step ----------
  get state() { const o = this.over, s = this.sack; return [PH.indexOf(this.phase), this.cut, this.pulls, Math.round(this.T * 10), this.clean, this.sacks, this.woken, this.swept, o ? [o.id, OV.indexOf(o.k), o.side, Math.round(o.t * 100)] : 0, s ? [s.id, s.side, s.y, Math.round(s.t * 100)] : 0]; }
  follow(v) {
    if (!Array.isArray(v) || v.length !== 10 || !v.slice(0, 8).every(Number.isFinite) || !PH[v[0]] || this.phase === 'won') return; const ok = q => Array.isArray(q) && q.length === 4 && q.every(Number.isFinite), w = this.w; this.T = Math.max(0, v[3] / 10); this.clean = int(v[4], 9); this.sacks = int(v[5], 99); this.woken = int(v[6], ENGINE); this.swept = int(v[7], 63); const cut = int(v[1], ENGINE); while (this.cut < cut) this.letGo(); this.pulls = int(v[2], PULLS);
    if (ok(v[8]) && OV[v[8][1]]) { const [id, k, side, t] = v[8]; if (this.over?.id !== id && id !== this.overWas) { this.over = { id, k: OV[k], side: Math.sign(side), t: t / 100 }; this.overWas = id; this.tell(); } }
    if (ok(v[9])) { const [id, side, y, t] = v[9]; if (this.sack?.id !== id && id !== this.sackWas) { this.sack = { id, side: side < 0 ? -1 : 1, y, t: t / 100 }; this.sackWas = id; } }
    const ph = PH[v[0]]; if (ph === this.phase) return; if (this.phase === 'ride') this.finale(); if (ph === 'won') this.end();
  }
}
