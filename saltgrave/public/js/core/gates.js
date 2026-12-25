// The Three Gates: an old lock with the whole sea leaning on the far end of it, and a fight made for more than one.
// First gate: two keepers who must go down together. Second: a sluice nothing can hurt until every marked wheel is held at once.
// Third: what the gates were holding back, with blows to share, blows to carry away from the others, and water to stand clear of.
// It can all be done alone: one wheel instead of several, longer to finish the second keeper, and nothing to share.
// Whoever owns the zone runs it; every device works out for itself who was standing where when a blow lands on its own hero.
import { mobDmg, mobXp } from './data.js';
import { rollLoot, makeItem } from './items.js';
import { dist } from './rng.js'; import { weekNow } from './race.js';
export const LEAST = 12, NEED = 3, STAGES = 3, HOARD = ['gate1', 'gate2', 'gate3', 'gate4'], LO = 10, HI = 32, MID = 21;
export const KEEPERS = ['ebb', 'flow'], TOGETHER = [15, 10], RISE = .4, HOLD = 2.4, OPEN = [12, 10], NEAR = 1.75, SHARE = 2.5, PART = 2.6;
export const WHEELS = [[14.5, 15.5], [27.5, 26.5], [27.5, 15.5], [14.5, 26.5]], DOORS = [15, 21, 27], DRY = [[15.5, 20], [26.5, 21], [21, 27.5], [20.5, 14.5]];
const MOST = 3; // with four of you one is free to look after the others
export const canGates = ch => ch.quests.length >= NEED;
// Every week something is wrong with it, and with fifteen pairs of things it is a while before you see the same week twice.
export const WRONG = {
  stiff: ['Stiff with rust', 'The wheels take half as long again to turn'], leak: ['Leaking badly', 'It drips on you, all the time'], tide: ['Spring tide', 'The water comes up at every gate'],
  crabs: ['Crabs in the works', 'They come out of the walls at every gate'], dark: ['No lamps', 'Nobody has lit anything'], words: ['They have had words', 'Each keeper is quicker to pick the other up'],
};
const PAIRS = Object.keys(WRONG).flatMap((a, i, l) => l.slice(i + 1).map(b => [a, b]));
// The same for everybody all week, and never one of last week's two again if it can be helped.
export const weekly = week => (Math.abs(week | 0) * 7) % PAIRS.length + 1;
export const wrongOf = n => PAIRS[n - 1] || null;
export const gateId = (lvl, week) => `gate${lvl}${week === undefined ? '' : 'w' + weekly(week)}`;
export const gatesDef = (lvl, wrong = null) => ({ name: 'The Three Gates', last: true, gates: true, wrong, lvl, top: lvl + 1, set: 'lock', gen: 'arena', size: 42, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: wrong ? wrong.map(k => WRONG[k][0]).join('. ') + '.' : 'Somebody has to hold it shut.', eff: null });
const PH = ['wait', 'fight', 'rest', 'won'], R = v => Math.round(v * 100) / 100, int = (x, hi = 9999) => Math.max(0, Math.min(hi, x | 0));
export const safeGates = v => v && typeof v === 'object' && v.n > 0 ? { n: int(v.n), best: int(v.best, 36000), clean: int(v.clean), most: int(v.most, 8), ...(v.weeks > 0 ? { weeks: int(v.weeks), wk: int(v.wk, 99999) } : {}) } : null;
const SAY = ['Mrs Ebb and Mr Flow. They go down together or not at all', 'Nothing gets through it. Hold the wheels', 'What they were holding back'];
const REST = ['', 'The first gate is open', 'The second gate is open. The last one is bulging'];
const BLOW = ['Only one of them is down', 'On your feet, dear', 'Up you get, love'];
// Which wheels are marked: as many as there are of you, four at most, and never the same set twice running.
export const marked = (round, folk) => { const n = Math.min(WHEELS.length, Math.max(1, folk)), r = round % 4; return n === 1 ? [r] : n === 2 ? round % 2 ? [2, 3] : [0, 1] : n === 3 ? [0, 1, 2, 3].filter(i => i !== r) : [0, 1, 2, 3]; };

export class Gates {
  constructor(w) { this.w = w; this.gates = true; this.phase = 'wait'; this.n = 0; this.t = 6; this.clock = 0; this.fell = 0; this.drip = 4; this.crab = 5; this.water = 14; this.reset(); }
  is(k) { return !!this.w.zone.def.wrong?.includes(k); }
  reset() { this.down = null; this.left = 0; this.seen = false; this.hold = 0; this.round = 0; this.open = 0; this.want = 1; this.gap = 1.5; this.at = []; }
  get up() { return [...this.w.mobs.values()].filter(m => m.def.gate && !m.dead); }
  get folk() { return 1 + this.w.inZone().filter(p => p.fresh).length; }
  get boss() { return this.up.find(m => m.type === (this.n === 1 ? 'sluice' : 'seaside')); }
  // The sluice is iron right through until its water has been let off.
  get shut() { return this.n === 1 && this.phase === 'fight' && this.open <= 0; }
  get wheels() { return this.n === 1 && this.phase === 'fight' && this.open <= 0 ? marked(this.round, this.want) : []; }
  heads() { const w = this.w, out = w.me.dead ? [] : [w.me]; for (const p of w.inZone()) if (!p.dead && p.fresh) out.push(p); return out; }
  held(i) { const [x, y] = WHEELS[i]; return this.heads().some(p => dist(p.x, p.y, x, y) < NEAR); }
  opened(i) { return this.phase === 'won' || i < this.n; } // is gate i standing open?
  beat() {}
  go(phase, n) {
    const w = this.w; if (phase === this.phase && n === this.n) return; this.phase = phase; this.n = n; this.reset();
    if (phase === 'fight') { this.t = 0; w.say(n === 1 && this.folk < 2 ? 'Nothing gets through it. Hold the wheel' : SAY[n], 'bad'); w.fx.push({ t: 'sfx', k: 'peal' }, { t: 'shake', v: .3 }); }
    if (phase === 'rest') { this.clear(); this.t = 9; w.say(REST[n], 'good'); w.fx.push({ t: 'sfx', k: 'drag' }, { t: 'sfx', k: 'quest' }, { t: 'shake', v: .5 }); this.breath(); }
    if (phase === 'won') { this.clear(); this.win(); }
  }
  breath() { const w = this.w, me = w.me; if (me.dead) { w.respawn(); return; } me.flask = me.flask.map(v => Math.min(3, v + 1.5)); me.life = Math.min(w.st.maxLife, me.life + w.st.maxLife * .5); w.fx.push({ t: 'ring', x: me.x, y: me.y, r: 1.5, el: 'heal' }); }
  clear() { for (const m of this.w.mobs.values()) if (!m.dead) { m.dead = m.gone = true; m.hp = 0; this.w.fx.push({ t: 'pop', x: m.x, y: m.y, el: 'cold', r: .8 }); } }
  win() {
    const w = this.w, ch = w.ch, lvl = w.zone.def.lvl, g = ch.gates ||= { n: 0, best: 0, clean: 0, most: 0 }, first = !g.n && !w.id2, t = Math.max(1, Math.round(this.clock)), folk = this.folk; w.zone.exit = { x: MID, y: MID + 5 }; w.bossDead = true;
    w.fx.push({ t: 'sfx', k: 'unique' }, { t: 'ring', x: MID, y: MID, r: 6, el: 'cold', heavy: true }); if (w.me.dead && !first) return; const record = !g.best || t < g.best; g.n = Math.min(9999, g.n + 1); if (record) g.best = t; if (!this.fell) g.clean = Math.min(9999, g.clean + 1); g.most = Math.max(g.most, Math.min(8, folk)); const wk = weekNow(), fresh = !!w.zone.def.wrong && !w.id2 && g.wk !== wk; if (fresh) { g.wk = wk; g.weeks = Math.min(9999, (g.weeks || 0) + 1); }
    w.xp(mobXp(lvl) * 90, lvl); const have = new Set(ch.found), pool = HOARD.filter(u => !have.has(u)), u = pool.length ? pool : HOARD, drop = [{ k: 'salt', n: Math.round(60 + lvl * 25) }]; if (first || fresh || Math.random() < (this.fell ? .4 : .6)) drop.push({ k: 'item', item: makeItem({ lvl: lvl + 1, rar: 3, unique: u[Math.random() * u.length | 0] }) }); w.drop(drop, MID, MID);
    for (let i = 0; i < 4 + (this.fell ? 0 : 1); i++) w.drop(rollLoot({ lvl: lvl + 1, rank: i ? 2 : 3, rarity: w.st.rarity, bonus: 60 }), MID - 2 + i, MID + 2);
    w.say(`${folk > 1 ? 'The three of them are open, and you are all still here' : 'All three open, and only you to do it'}. ${t / 60 | 0}:${String(t % 60).padStart(2, '0')}${record && g.n > 1 ? ', your quickest' : ''}`, 'good'); w.fx.push({ t: 'save' });
  }
  put(type, x, y, hp = 1) { const w = this.w, l = w.zone.def.lvl + 1; w.summon(type, x, y, l, 3); const m = this.up.find(m => m.type === type); if (m) { m.awake = true; m.hp = hp; } return m; }
  step(dt) {
    const w = this.w; if (this.phase === 'won') return; if (!this.told && w.zone.def.wrong) { this.told = true; for (const k of w.zone.def.wrong) w.say(`${WRONG[k][0]}. ${WRONG[k][1]}`, 'bad'); } if (w.me.dead && !this.lay) this.fell++; this.lay = w.me.dead; this.t = Math.max(0, this.t - dt); if (this.phase === 'fight') this.clock += dt; for (const m of this.up) { m.awake = true; this.seen = true; }
    if (!w.owner) { if (this.open > 0) this.open -= dt; if (this.left > 0) this.left = Math.max(.01, this.left - dt); return; }
    if (this.phase !== 'fight') { if (this.t <= 0) this.go('fight', this.n); return; }
    // Everybody is down: they wait, and get some of their strength back, and so may you.
    if (!this.heads().length) { this.hold = 0; for (const m of this.up) m.hp = Math.min(1, m.hp + dt * .03); }
    this.trouble(dt); [() => this.pair(dt), () => this.locked(dt), () => this.sea(dt)][this.n]();
  }
  // What is wrong this week, whichever gate you are at.
  trouble(dt) {
    const w = this.w, lvl = w.zone.def.lvl, l = w.targets(); if (!w.zone.def.wrong || !l.length) return; const t = l[Math.random() * l.length | 0], hit = k => Math.round(mobDmg(lvl) * k);
    if (this.is('leak') && (this.drip -= dt) <= 0) { this.drip = 2.6 / Math.sqrt(l.length); w.attack(['a', R(t.x + (Math.random() - .5) * 5), R(t.y + (Math.random() - .5) * 5), 1.35, 1250, hit(1.1), lvl, 'cold']); }
    if (this.is('tide') && (this.water -= dt) <= 0) { this.water = 21; const a = Math.random() * DRY.length | 0; w.attack(['z', [...DRY[a], ...DRY[(a + 2) % DRY.length]], 3200, hit(2.6), lvl, 'cold']); }
    if (this.is('crabs') && this.n !== 1 && (this.crab -= dt) <= 0) { this.crab = 5; const n = [...w.mobs.values()].filter(m => m.add && !m.dead && !m.def.gate).length; if (n < 2 + this.folk) { const p = w.zone.nearestFree(LO + 1.5 + Math.random() * 19, Math.random() < .5 ? LO + 1.5 : HI - 2.5, .5); w.summon('crab', p.x, p.y, lvl, Math.random() < .1 ? 1 : 0); } }
  }
  pair(dt) {
    if (!this.seen) { this.seen = true; this.put('ebb', DOORS[0] + 1, LO + 4); this.put('flow', DOORS[0] + 5, LO + 4); return; }
    const up = this.up, off = KEEPERS.filter(k => !up.some(m => m.type === k)); if (!off.length) { this.left = 0; this.down = null; for (const m of up) this.at[KEEPERS.indexOf(m.type)] = [m.x, m.y]; return; } if (off.length === 2) return this.go('rest', 1);
    if (this.down !== off[0]) { this.down = off[0]; this.left = TOGETHER[Math.min(1, this.folk - 1)] * (this.is('words') ? .6 : 1); this.w.say(BLOW[0], 'bad'); this.w.fx.push({ t: 'sfx', k: 'clank' }); return; }
    this.left -= dt; if (this.left > 0) return; const k = this.down, [x, y] = this.at[KEEPERS.indexOf(k)] || [MID, MID], other = up[0]; this.down = null; this.left = 0; this.put(k, x, y, RISE);
    this.w.bubbles.set('gate' + other.type, { text: BLOW[k === 'flow' ? 1 : 2], t: this.w.time, x: other.x, y: other.y, m: other }); this.w.attack(['u', R(other.x), R(other.y), R(x), R(y)]);
  }
  locked(dt) {
    const w = this.w, lvl = w.zone.def.lvl; if (!this.seen) { this.seen = true; this.want = Math.min(MOST, this.folk); this.put('sluice', DOORS[1], LO + 5); return; } const b = this.boss; if (!b) return this.go('rest', 2);
    if (this.open > 0) { this.open -= dt; if (this.open <= 0) { this.open = 0; this.round++; this.hold = 0; this.want = Math.min(MOST, this.folk); w.fx.push({ t: 'sfx', k: 'drag' }); w.say('It has shut again', 'bad'); } return; }
    this.want = Math.min(this.want, Math.max(1, this.heads().length)); // somebody is down or has left: do not ask for more hands than there are
    const l = this.wheels; if (l.every(i => this.held(i))) this.hold += dt / HOLD / (this.is('stiff') ? 1.5 : 1); else this.hold = Math.max(0, this.hold - dt * .35);
    if (this.hold >= 1) { this.hold = 0; this.open = OPEN[Math.min(1, this.folk - 1)]; this.freed(); return; }
    this.gap -= dt; const adds = [...w.mobs.values()].filter(m => m.add && !m.dead && !m.def.gate).length; if (this.gap <= 0 && adds < 2 + this.folk * 2 && this.heads().length) { this.gap = 2.6; const [x, y] = WHEELS[l[Math.random() * l.length | 0]], a = Math.random() * 6.283; const p = w.zone.nearestFree(x + Math.cos(a) * 3.6, y + Math.sin(a) * 3.6, .5); w.summon(['sump', 'eel', 'leech', 'crab'][Math.random() * 4 | 0], p.x, p.y, lvl, Math.random() < .12 ? 1 : 0); }
  }
  freed() { const w = this.w; w.say('It is open. Hit it now', 'good'); w.fx.push({ t: 'sfx', k: 'shrine' }, { t: 'shake', v: .4 }); }
  sea() { if (!this.seen) { this.seen = true; this.put('seaside', DOORS[2] - 1, LO + 6); return; } if (!this.boss) this.go('won', 2); }
  get state() { return [PH.indexOf(this.phase), this.n, R(this.t), Math.round(this.clock), KEEPERS.indexOf(this.down), R(this.left), R(this.hold), this.round, R(this.open), this.want]; }
  follow(s) {
    if (!Array.isArray(s) || !PH[s[0]] || !Number.isInteger(s[1]) || s[1] < 0 || s[1] >= STAGES || this.phase === 'won') return; if (s[1] < this.n || s[1] === this.n && this.phase === 'fight' && (s[0] === 0 || s[0] === 2)) return;
    this.go(PH[s[0]], s[1]); if (this.phase === 'won') return; const num = (v, lo, hi, or) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : or; this.t = num(s[2], 0, 20, this.t); if (Number.isFinite(s[3]) && Math.abs(s[3] - this.clock) > 3) this.clock = num(s[3], 0, 36000, 0);
    this.down = KEEPERS[s[4]] || null; this.left = num(s[5], 0, 20, 0); this.hold = num(s[6], 0, 1, 0); this.round = int(num(s[7], 0, 9999, 0)); this.want = int(num(s[9], 1, 4, 1)); const was = this.open; this.open = num(s[8], 0, 20, 0); if (was <= 0 && this.open > 1) this.freed();
  }
}
// ---------- what they do ----------
const C = Math.cos, S = Math.sin, folkOf = w => w.last?.gates ? w.last.folk : 1;
export const GATE_COOL = { tow: 9, toss: 10, jets: 8, spit: 6, share: 11, part: 11, rise: 14, breaker: 8 };
export const GATE_MOVES = {
  // The rope between the two of them goes tight, and goes on past them.
  tow(m, { p, w, B, after }) { const o = w.last?.up?.find(q => q !== m && q.def.gate); if (!o) { B(m.x, m.y, Math.atan2(p.y - m.y, p.x - m.x), 12, 2.2, 1000, 1.4); return 1.2; } const pull = () => { const a = Math.atan2(o.y - m.y, o.x - m.x); B(m.x - C(a) * 12, m.y - S(a) * 12, a, 24 + dist(m.x, m.y, o.x, o.y), 2.4, 1150, 1.5); }; pull(); after(1.3, pull); return 2.4; },
  // A windlass handle, thrown to where each of you is, and then a little further on.
  toss(m, { w, A, ang }) { for (const t of w.targets()) { const a = Math.atan2(t.y - m.y, t.x - m.x) || ang; for (let i = 0; i < 4; i++) A(t.x + C(a) * i * 2.3, t.y + S(a) * i * 2.3, 1.5, 900 + i * 260, 1.2); } return 1.3; },
  // Four jets of water and then the four between.
  jets(m, { ang, mad, B, after }) { const go = k => { for (let i = 0; i < 4; i++) B(m.x, m.y, ang + k * .785 + i * 1.571, 15, 2, 1050, 1.3); }; go(0); after(1, () => go(1)); if (mad) after(2, () => go(0)); return mad ? 3 : 2.1; },
  spit(m, { w, rng, A }) { for (const t of w.targets()) for (let i = 0; i < 5; i++) A(t.x + (i ? (rng() - .5) * 6 : 0), t.y + (i ? (rng() - .5) * 6 : 0), 1.6, 900 + i * 160, 1.05); return .9; },
  // One of you is picked. Everybody who stands with them takes a part of it. Alone there is nobody to ask, so it goes round you instead.
  share(m, { p, w, A, D }) { const l = w.targets(), t = l[Math.random() * l.length | 0]; if (l.length < 2 || !t?.id) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; A(p.x + C(a) * 3.1, p.y + S(a) * 3.1, 1.35, 1000 + i * 90, 1.2); } return 1.4; } w.attack(['gs', t.id, 3000, D(1.25 * l.length), m.lvl, 'cold']); return 1.6; },
  // Everybody is given one. Take it away from the others. Alone you leave it behind you, three times.
  part(m, { p, w, A, D, after }) { if (folkOf(w) < 2) { for (let i = 0; i < 3; i++) after(i * .7, () => { const t = w.targets()[0] || p; A(t.x, t.y, 2.3, 850, 1.35); }); return 2.3; } w.attack(['gp', 2800, D(1.35), m.lvl, 'storm']); return 1.6; },
  // The water comes up over everything but the steps.
  rise(m, { w, rng, mad, D }) { const n = mad ? 1 : 2, at = rng() * DRY.length | 0; w.attack(['z', Array.from({ length: n }, (_, i) => DRY[(at + i * 2) % DRY.length]).flat(), 3000, D(1.9), m.lvl, 'cold']); return 2; },
  // Three waves across the lock, with gaps between, and then into the gaps.
  breaker(m, { rng, mad, B, after }) { const side = rng() < .5, go = o => { for (let i = 0; i < 3; i++) { const q = LO + 3 + o + i * 7.4; side ? B(LO, q, 0, HI - LO, 3.4, 1150, 1.35) : B(q, LO, 1.571, HI - LO, 3.4, 1150, 1.35); } }; go(0); after(1.15, () => go(3.7)); if (mad) after(2.3, () => go(0)); return mad ? 3.3 : 2.3; },
};
// A long stone basin with one gate after another down the back of it.
export function makeGates(z, def, seed, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null });
  for (let y = LO - 1; y <= HI; y++) for (let x = LO - 1; x <= HI; x++) z.set(x, y, x < LO || y < LO || x === HI || y === HI ? WALL : FLOOR);
  for (const [x, y] of [[LO, HI - 1], [HI - 1, LO], [HI - 1, HI - 1], [LO, LO]]) { z.set(x, y, POOL); z.props.push({ k: 'candles', x: x + .5, y: y + .5, v: 1, solid: true }); }
  z.dim = !!def.wrong?.includes('dark'); for (const [x, y] of z.dim ? [[LO + .5, HI - .5], [HI - .5, LO + .5], [HI - .5, HI - .5], [LO + .5, LO + .5]] : [[21, 21], [14, 14], [28, 14], [14, 28], [28, 28], [21, 12], [12, 21]]) z.lights.push({ x, y, r: 7, k: 'candles' });
  z.spawn = { x: MID, y: MID - 2.5 }; z.bossAt = { x: MID, y: MID }; z.area = (HI - LO) ** 2; return z;
}
