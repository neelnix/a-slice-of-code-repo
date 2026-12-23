// The voyage: three stretches of open water on the Whole Lot, then the thing that lives out there.
// Whoever owns the zone runs it. The deck lies along x, bow at the high end; the hull is the only life that matters.
import { MONSTERS, mobDmg, mobXp } from './data.js';
import { rollLoot } from './items.js';
import { Rng } from './rng.js';
import { waveTypes } from './watch.js';
export const SAIL_LVL = 24, LEGS = 3, MIDY = 23, MAST = { x: 22.5, y: 23 }, HELM = { x: 11.5, y: 23 }, STERN = 9, BOW = 38, HALF = 5.5, SECONDS = 58;
export const sailDef = lvl => ({ name: 'The Whole Lot', sail: true, lvl, top: lvl + 1, set: 'raft', gen: 'deck', size: 46, packs: 0, mobs: [], boss: 'grasp', next: null, prev: 'quay', blurb: 'Keep her afloat.', eff: { hp: 1, dmg: 1, spd: 1, packs: 1, rares: 1, bonus: 35 } });
export const halfAt = x => x < STERN || x > BOW ? 0 : x > 29 ? HALF * Math.sqrt(Math.max(0, 1 - ((x - 29) / (BOW - 29)) ** 2)) : x < 12 ? HALF - (12 - x) * .5 : HALF;
export const GUNS = [-1, 1].flatMap(s => [16, 21, 26].map(x => ({ x: x + .5, y: MIDY + s * 4.7, s }))), ARMS = [-1, 1].flatMap(s => [13.8, 19, 24, 29.4].map(x => ({ x, y: MIDY + s * 4.3, s })));
export const RELOAD = 4.5, LEAK = .0042, MEND = 1.7, REACH = 1.45, HEAD = { x: 34.6, y: 23 }, HEADTIME = 16;
export const COURSES = {
  open: { name: 'Open water', text: 'Nothing much out there. A few boarders, a few leaks.', len: 1, boarders: 1, leaks: 1, pay: 1 },
  wreckers: { name: 'Past the wreckers', text: 'A ship with guns. Sink her and take what she carries.', len: .9, boarders: .7, leaks: .7, pay: 1, foe: true },
  shoals: { name: 'Over the shoals', text: 'Twice the leaks, hardly any boarders, and wrecks to pick over.', len: .9, boarders: .45, leaks: 2.1, pay: 2 },
  fog: { name: 'Into the fog', text: 'You see little and they come in numbers. Twice the finds.', len: 1, boarders: 1.6, leaks: .6, pay: 2, dark: true },
  gale: { name: 'Ahead of the gale', text: 'A short stretch with waves across the deck.', len: .62, boarders: .6, leaks: 1.2, pay: 1, swell: true },
  gulls: { name: 'Follow the gulls', text: 'Quiet, and time to patch a third of the hull. Few finds.', len: .8, boarders: .7, leaks: .4, pay: 0, mend: .34 },
};
export const COURSE_IDS = Object.keys(COURSES), PHASES = ['port', 'leg', 'grasp', 'home', 'lost'];
const R = v => Math.round(v * 100) / 100, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fin = (v, a, b, d = a) => Number.isFinite(v) ? clamp(v, a, b) : d, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class Voyage {
  constructor(w) { this.w = w; this.phase = 'port'; this.leg = 0; this.way = 0; this.hp = 1; this.t = 14; this.course = null; this.leaks = []; this.foe = null; this.guns = GUNS.map(() => 0); this.clock = 0; this.next = {}; this.nextLeak = 1; this.warned = 0; this.up = false; this.n = 0; this.sunk = 0; this.offer(); this.place(); }
  get lvl() { return this.w.zone.def.lvl; }
  get folk() { return 1 + this.w.inZone().filter(p => p.fresh).length; }
  get stout() { return 1 - .05 * (this.w.refit || 0); }
  get at() { return COURSES[this.course]; }
  get head() { return this.w.mobs.get(0); }
  get boarders() { return [...this.w.mobs.values()].filter(m => m.add && !m.dead && !m.def.arm).length; }
  get arms() { return [...this.w.mobs.values()].filter(m => m.def.arm && !m.dead); }
  // The same three choices for everyone aboard, worked out from the seed.
  offer() { const rng = new Rng(`course:${this.w.zone.seed}:${this.leg}`), l = rng.shuffle(COURSE_IDS.filter(k => k !== 'gulls' && k !== this.course && !(this.leg === 0 && (k === 'fog' || k === 'shoals')))).slice(0, this.hp < .72 ? 2 : 3); if (this.hp < .72) l.push('gulls'); this.choice = l; }
  place() { const m = this.head; if (!m || m.dead) return; const [x, y] = this.up ? [HEAD.x, HEAD.y] : [-90, -90]; m.x = m.tx = m.hx = x; m.y = m.ty = m.hy = y; m.awake = this.phase === 'grasp'; m.ret = m.pin = m.st = 0; }
  // Anybody may choose; the owner's word is what counts.
  pick(k) { if (this.phase !== 'port' || !this.choice?.includes(k)) return; if (this.w.owner) this.sail(k); else this.w.send(['vc', COURSE_IDS.indexOf(k)]); }
  sail(k) {
    const w = this.w; if (!COURSES[k]) return; this.phase = 'leg'; this.course = k; this.way = 0; this.clock = 0; this.choice = null; this.next = { crew: 3, leak: 6, swell: 4, volley: 4 }; const c = COURSES[k]; w.say(c.name, 'good'); w.fx.push({ t: 'sfx', k: 'shrine' }); w.zone.dim = !!c.dark; if (c.mend) this.hp = Math.min(1, this.hp + c.mend);
    this.foe = c.foe ? { s: w.zone.seed % 2 ? 1 : -1, x: 50, hp: 1, t: 0 } : null;
  }
  // ---------- the owner's part ----------
  step(dt) {
    const w = this.w; if (this.phase === 'lost' || this.phase === 'home') { this.place(); return; } this.clock += dt; this.guns = this.guns.map(v => Math.max(0, v - dt)); if (this.foe) this.foe.t += dt;
    if (this.phase === 'port') { this.t = Math.max(0, this.t - dt); if (w.owner && this.t <= 0) this.sail(this.choice[0]); }
    if (this.phase === 'grasp' && this.head?.dead) return this.win();
    if (this.phase === 'leg') { this.way = Math.min(1, this.way + dt / (SECONDS * this.at.len)); if (this.foe) this.foe.x = MAST.x + (this.foe.t < 6 ? (6 - this.foe.t) ** 1.6 * 1.7 : Math.sin((this.foe.t - 6) * .55) * 5.5); }
    if (this.phase === 'grasp') this.place(); if (!w.owner) return; const all = w.targets();
    this.patch(dt); let loss = this.leaks.length * LEAK * dt; if (this.phase === 'grasp') loss += this.arms.length * .001 * dt; if (loss) this.harm(loss); if (this.phase === 'lost') return;
    if (this.phase === 'leg') this.lead(dt, all); else if (this.phase === 'grasp') this.fight(dt, all);
  }
  harm(v) { if (!this.w.owner || this.phase === 'lost' || this.phase === 'home') return; this.hp = Math.max(0, this.hp - v * this.stout); if (this.hp <= 0) this.sink(); else this.warn(); }
  warn() { const k = this.hp < .2 ? 2 : this.hp < .45 ? 1 : 0; if (k > this.warned) { this.w.say(k === 2 ? 'She is going down! Patch the leaks' : 'She is taking on water', 'bad'); this.w.fx.push({ t: 'sfx', k: 'ping' }); } this.warned = k; }
  // Stand by a leak and it gets nailed shut. More hands, less time.
  patch(dt) {
    const w = this.w, hands = w.me.dead ? [] : [w.me]; for (const p of w.inZone()) if (p.fresh && !p.dead) hands.push(p); if (w.mate && !w.mate.down) hands.push(w.mate);
    for (const l of this.leaks) { const n = hands.filter(p => dist(p, l) < REACH).length; l.p = n ? l.p + dt / MEND * (1 + (n - 1) * .7) : Math.max(0, l.p - dt * .3); } const done = this.leaks.filter(l => l.p >= 1); if (done.length) { this.leaks = this.leaks.filter(l => l.p < 1); for (const l of done) this.shut(l); }
  }
  shut(l) { this.w.fx.push({ t: 'boom', x: l.x, y: l.y, r: .7, el: 'phys' }, { t: 'sfx', k: 'crack', x: l.x, y: l.y }); }
  leak() {
    if (this.leaks.length > 5) return; for (let i = 0; i < 30; i++) { const x = STERN + 3 + Math.random() * 23, y = MIDY + (Math.random() * 2 - 1) * (halfAt(x) - 1.6), p = { id: this.nextLeak, x: R(x), y: R(y), p: 0 }; if (!this.w.zone.free(p.x, p.y, .5) || this.leaks.some(l => dist(l, p) < 3) || GUNS.some(g => dist(g, p) < 1.6)) continue; this.nextLeak++; this.leaks.push(p); this.sprung(p); return; }
  }
  sprung(p) { const w = this.w; w.fx.push({ t: 'boom', x: p.x, y: p.y, r: .9, el: 'cold' }, { t: 'sfx', k: 'crack', x: p.x, y: p.y }); if (!w.ch.tips.leak) { w.ch.tips.leak = 1; w.say('A leak! Stand by it to nail it shut', 'bad'); } }
  board(all) {
    const w = this.w, wave = this.leg * 3 + 1 + Math.floor(this.way * 3), types = waveTypes(this.lvl, wave, w.zone.seed), n = Math.round((3 + this.leg) * this.at.boarders + 1 + (this.folk - 1) * 1.6), s = Math.random() < .5 ? -1 : 1, room = 16 - this.boarders;
    for (let i = 0; i < Math.min(n, room); i++) { const side = i % 4 === 3 ? -s : s, x = 13 + Math.random() * 17; w.summon(types[i % types.length], x, MIDY + side * (halfAt(x) - .8), this.lvl + this.leg, i === 0 && Math.random() < .3 + this.leg * .15 ? 2 : i < 2 ? 1 : 0); } if (n) w.attack(['a', R(16 + Math.random() * 12), R(MIDY + s * 3.6), 1.6, 900, Math.round(mobDmg(this.lvl) * .7), this.lvl, 'phys']);
  }
  lead(dt, all) {
    const w = this.w, c = this.at, q = this.next, dmg = k => Math.round(mobDmg(this.lvl + this.leg) * k), over = this.way >= 1, some = all.length > 0;
    if (!over) {
      if ((q.crew -= dt) <= 0) { q.crew = 11; if (some) this.board(all); } if ((q.leak -= dt * c.leaks) <= 0) { q.leak = 11 + Math.random() * 4 - Math.min(3, this.folk - 1); this.leak(); }
      if (c.swell && (q.swell -= dt) <= 0) { q.swell = 5.4; const from = Math.random() < .5 ? 13 : 33, d = from < 20 ? 1 : -1; for (let i = 0; i < 4; i++) w.attack(['b', R(from + d * i * 4.7), MIDY - 6.5, 1.57, 13, 2.3, 1250 + i * 420, dmg(1.1), this.lvl, 'cold']); }
    }
    const f = this.foe; if (f && f.t > 6 && (q.volley -= dt) <= 0) {
      q.volley = f.hp < .4 ? 3.3 : 4.3; const p = some ? all[Math.random() * all.length | 0] : { x: f.x }, xs = [p.x, f.x + (Math.random() - .5) * 7, f.x + (Math.random() - .5) * 12]; for (let i = 0; i < 3; i++) w.attack(['b', R(clamp(xs[i], 11, 34)), R(MIDY + f.s * 7), f.s > 0 ? -1.5708 : 1.5708, 14, 1.5, 1300 + i * 160, dmg(1.25), this.lvl, 'fire']); w.after(1.4, () => { if (this.foe === f && this.phase === 'leg') { this.harm(.022); if (Math.random() < .3) this.leak(); } });
    }
    if (over && !f && !this.boarders) this.arrive();
  }
  // Anybody can work a gun. A shot counts when the other ship is in front of it.
  canFire(i) { const g = GUNS[i]; return !!g && this.guns[i] <= 0 && (!!this.foe && this.foe.s === g.s && this.foe.t > 4 || this.phase === 'grasp'); }
  fire(i) { if (!this.canFire(i)) return; if (this.w.owner) this.shoot(i); else this.w.send(['vg', i]); }
  shoot(i) {
    if (!this.canFire(i)) return; const g = GUNS[i], w = this.w, f = this.foe; this.guns[i] = RELOAD; this.bang(i);
    if (f) { if (Math.abs(f.x - g.x) < 4.2) { f.hp -= .125 / (1 + (this.folk - 1) * .4); if (f.hp <= 0) this.sinkFoe(); } return; }
    for (const a of this.arms) if (Math.sign(a.y - MIDY) === g.s && Math.abs(a.x - g.x) < 4) w.applyHit(a, w.mobMax(a) * .3, 0, w.id); // grapeshot along the rail
  }
  bang(i) { const g = GUNS[i], w = this.w, f = this.foe; w.fx.push({ t: 'sfx', k: 'boom', x: g.x, y: g.y }, { t: 'shake', v: .4 }, { t: 'boom', x: g.x, y: g.y + g.s * 1.1, r: 1, el: 'fire' }); this.shot = { x: g.x, s: g.s, at: w.time, hit: !!f && Math.abs(f.x - g.x) < 4.2, foe: !!f }; }
  sinkFoe() { const w = this.w, f = this.foe; if (!f) return; this.foe = null; this.gone = { ...f, at: w.time }; this.sunk++; w.say('Down she goes. Something of hers is on the deck', 'good'); w.fx.push({ t: 'sfx', k: 'boom' }, { t: 'shake', v: .8 }); if (!w.me.dead) for (const rank of [2, 2, 1]) this.give(rank, 40); }
  give(rank, bonus) { const w = this.w, m = w.me; w.drop(rollLoot({ lvl: this.lvl + this.leg, rank, rarity: w.st.rarity, bonus: 25 + bonus }), clamp(m.x, 12, 33), clamp(m.y, MIDY - 3, MIDY + 3)); }
  // The end of a stretch, on every device: pay, and the next choice, or the thing itself.
  arrive() {
    const w = this.w, c = this.at || COURSES.open; if (this.phase !== 'leg') return; if (!w.me.dead) { w.xp(mobXp(this.lvl) * (16 + this.leg * 6), this.lvl); for (let i = 0; i < 1 + c.pay; i++) this.give(i ? 2 : 1, this.leg * 15); } this.foe = null; w.zone.dim = false; this.leg++; this.way = 0; w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' });
    if (this.leg >= LEGS) { this.phase = 'grasp'; this.leaks = []; this.next = { slam: 3, ink: 6, arms: 0 }; this.up = false; this.t = 0; w.say('Something has hold of her', 'bad'); w.fx.push({ t: 'sfx', k: 'whalesong' }, { t: 'shake', v: 1 }); this.place(); return; }
    this.phase = 'port'; this.t = 18; this.offer(); w.say(`Stretch ${this.leg} of ${LEGS} behind you. Choose the next`, 'good');
  }
  // Arms over the rail. Cut or shoot them off, and the head comes up over the bow to see who did it.
  fight(dt, all) {
    const w = this.w, q = this.next, arms = this.arms, dmg = k => Math.round(mobDmg(this.lvl + 2) * k), lvl = this.lvl + 2, mad = (this.head?.hp ?? 1) < .5; this.t += dt;
    if (q.arms !== null && arms.length) q.arms = null;
    if (!this.up) {
      if (q.arms !== null && (q.arms -= dt) <= 0) { q.arms = null; this.n++; const rng = new Rng(`arms:${w.zone.seed}:${this.n}`), many = Math.min(ARMS.length, 4 + Math.min(2, this.n - 1) + Math.floor((this.folk - 1) / 2)); for (const i of rng.shuffle(ARMS.map((_, i) => i)).slice(0, many)) w.summon('graspArm', ARMS[i].x, ARMS[i].y, lvl, 0); this.t = 0; return; }
      if (q.arms === null && !arms.length && this.t > 1) { this.up = true; this.t = 0; q.head = 1.8; this.rose(); return; }
    } else if (this.t > HEADTIME && (this.head?.hp ?? 1) > .08) { this.up = false; this.t = 0; q.arms = 2.2; this.place(); if (Math.random() < .8) this.leak(); w.fx.push({ t: 'sfx', k: 'whirl' }); return; }
    if (!all.length) return; const p = all[Math.random() * all.length | 0];
    if (arms.length && (q.slam -= dt) <= 0) { q.slam = (mad ? 1.5 : 2.1) / (1 + arms.length * .06); const a = arms.reduce((b, m) => Math.abs(m.x - p.x) + Math.random() * 6 < Math.abs(b.x - p.x) + Math.random() * 6 ? m : b), s = Math.sign(a.y - MIDY), t = Math.atan2(p.y - a.y, p.x - a.x), lim = s > 0 ? -1.5708 : 1.5708, off = clamp(Math.atan2(Math.sin(t - lim), Math.cos(t - lim)), -.95, .95); w.attack(['b', R(a.x), R(a.y), R(lim + off), 9.4, 1.8, 1050, dmg(1.5), lvl, 'phys']); w.after(1.05, () => { if (!a.dead) this.harm(.0045); }); }
    if ((q.ink -= dt) <= 0) { q.ink = mad ? 4.2 : 5.6; for (const o of all.slice(0, 4)) for (let i = 0; i < 3; i++) w.attack(['a', R(clamp(o.x + (i ? (Math.random() - .5) * 5 : 0), 11, 35)), R(clamp(o.y + (i ? (Math.random() - .5) * 5 : 0), 19, 27)), 1.35, 1150 + i * 240, dmg(1), lvl, 'cold']); }
    if (this.up && (q.head -= dt) <= 0) { const h = HEAD; this.beat = (this.beat || 0) + 1; if (this.beat % 2) { q.head = mad ? 2.4 : 3; const a = Math.atan2(p.y - h.y, p.x - h.x); w.attack(['p', h.x, h.y, R(a), mad ? 13 : 9, 1.9, 5.2, dmg(.8), lvl, 'cold']); } else { q.head = mad ? 2.6 : 3.4; for (const k of [-1, 0, 1]) w.attack(['b', h.x, h.y, R(Math.PI + k * .3), 15, 1.6, 1200 + Math.abs(k) * 350, dmg(1.5), lvl, 'cold']); } }
  }
  rose() { const w = this.w; this.place(); w.say('The head! Over the bow', 'good'); w.fx.push({ t: 'sfx', k: 'slam', x: HEAD.x, y: HEAD.y }, { t: 'shake', v: .9 }, { t: 'ring', x: HEAD.x, y: HEAD.y, r: 3.4, el: 'cold', heavy: true }); }
  cut(m) { this.w.fx.push({ t: 'boom', x: m.x, y: m.y, r: 1.6, el: 'phys' }, { t: 'shake', v: .3 }); }
  win() { const w = this.w; if (this.phase === 'home') return; this.phase = 'home'; this.up = false; this.leaks = []; w.ch.sails = Math.min(9999, (w.ch.sails || 0) + 1); w.zone.exit = { x: 24.5, y: MIDY + 1.8 }; w.bossDead = true; if (!w.me.dead) { w.drop([{ k: 'salt', n: Math.round((90 + this.lvl * 30) * (.5 + this.hp)) }], 24, MIDY); for (let i = 0; i < 1 + Math.round(this.hp * 3); i++) this.give(2, 40); } w.say(this.hp > .8 ? 'Home, and hardly a scratch on her' : this.hp > .35 ? 'Home, a little lower in the water' : 'Home. Do not lean on anything', 'good'); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' }); }
  sink() { const w = this.w; if (this.phase === 'lost') return; this.lostAt = this.phase === 'grasp' ? LEGS : this.leg; this.phase = 'lost'; this.hp = 0; this.leaks = []; this.foe = null; this.up = false; this.choice = null; w.zone.dim = false; this.sankAt = w.time; for (const m of w.mobs.values()) if (!m.dead) { m.dead = m.gone = true; m.hp = 0; } w.bossDead = true; w.zone.exit = { x: 24.5, y: MIDY + 1.8 }; w.fx.push({ t: 'sfx', k: 'dead' }, { t: 'sunk', n: this.lostAt }, { t: 'save' }); }
  near() { const w = this.w, me = w.me; for (let i = 0; i < GUNS.length; i++) if (dist(GUNS[i], me) < 1.75) { const live = this.foe?.s === GUNS[i].s && this.foe.t > 4 || this.phase === 'grasp'; if (live) return { k: 'gun', i, f: GUNS[i], ready: this.guns[i] <= 0, label: this.guns[i] > 0 ? 'Loading' : 'Fire the gun' }; } return null; }
  // ---------- keeping a crew in step ----------
  get state() { const f = this.foe; return [PHASES.indexOf(this.phase), this.leg, R(this.way), Math.round(this.hp * 1000) / 1000, Math.ceil(this.t * 10) / 10, COURSE_IDS.indexOf(this.course), f ? [f.s, Math.round(f.hp * 1000) / 1000, R(f.t)] : 0, this.leaks.flatMap(l => [l.id, l.x, l.y, R(l.p)]), this.guns.map(v => Math.round(v * 10) / 10), this.up ? 1 : 0, this.n]; }
  follow(s) {
    if (!Array.isArray(s) || s.length < 11 || this.phase === 'lost' || this.phase === 'home') return; const phase = PHASES[s[0]], leg = fin(s[1], 0, LEGS, -1) | 0, course = COURSE_IDS[s[5]] || null; if (!phase || leg < 0) return; const w = this.w;
    if (phase === 'lost') return this.sink(); this.hp = fin(s[3], 0, 1, this.hp);
    if (leg > this.leg || this.phase === 'leg' && phase !== 'leg') { if (this.phase === 'leg') this.arrive(); this.leg = leg; if (phase !== 'leg') { this.phase = phase; if (phase === 'port') this.offer(); } } // the stretch ended over there
    if (phase === 'leg' && this.phase !== 'leg' && course) this.sail(course); if (phase === 'grasp' && this.phase !== 'grasp') { this.phase = 'grasp'; this.choice = null; this.next = { slam: 3, ink: 6, arms: 1 }; } this.hp = fin(s[3], 0, 1, this.hp); this.warn();
    if (this.phase === 'leg') this.way = fin(s[2], 0, 1); this.t = fin(s[4], 0, 600); this.n = fin(s[10], 0, 999) | 0; const f = Array.isArray(s[6]) ? s[6] : null;
    if (f && this.phase === 'leg') { this.foe ||= { s: 1, x: 50, hp: 1, t: 0 }; this.foe.s = f[0] > 0 ? 1 : -1; this.foe.hp = fin(f[1], 0, 1); const t = fin(f[2], 0, 900); if (Math.abs(t - this.foe.t) > .4) this.foe.t = t; } else if (this.foe && this.phase === 'leg' && this.foe.t > 1) this.sinkFoe();
    if (Array.isArray(s[7])) { const l = []; for (let i = 0; i + 3 < s[7].length && l.length < 8; i += 4) { const [id, x, y, p] = s[7].slice(i, i + 4); if ([id, x, y, p].every(Number.isFinite)) l.push({ id, x: clamp(x, STERN, BOW), y: clamp(y, 17, 29), p: clamp(p, 0, 1) }); } for (const q of l) if (!this.leaks.some(o => o.id === q.id)) this.sprung(q); for (const o of this.leaks) if (!l.some(q => q.id === o.id)) this.shut(o); this.leaks = l; for (const q of l) this.nextLeak = Math.max(this.nextLeak, q.id + 1); }
    if (Array.isArray(s[8])) for (let i = 0; i < GUNS.length; i++) { const v = fin(s[8][i], 0, RELOAD); if (v > this.guns[i] + 1.5) this.bang(i); this.guns[i] = v; } const up = s[9] === 1 && phase === 'grasp'; if (up && !this.up) { this.up = true; this.rose(); } else if (!up && this.up) this.up = false; this.place();
  }
}
// A deck in the middle of a lot of water. Guns, mast and helm block feet, not eyes.
export function makeDeck(z, def, seed, FLOOR, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) z.set(x, y, Math.abs(y + .5 - MIDY) < halfAt(x + .5) ? FLOOR : POOL); for (const o of [...GUNS, MAST, HELM]) z.set(o.x, o.y, POOL); z.block = new Set([...GUNS, MAST, HELM].map(o => (o.x | 0) + (o.y | 0) * z.w));
  z.spawn = { x: 14.5, y: MIDY + 1.4 }; z.bossAt = { ...HEAD }; z.area = 250; z.mobs = [{ id: 0, type: 'grasp', x: HEAD.x, y: HEAD.y, rar: 3, lvl: def.top + 1 }]; for (const [x, y] of [[10.5, 21], [10.5, 25], [22.5, 23], [32, 23]]) z.lights.push({ x, y, r: 6.5, k: 'lamp' }); return z;
}
