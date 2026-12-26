// The Drowned Playhouse. A stage, a house full of drowned people who have paid to get in, and nobody left alive who knows the lines. Three
// scenes, picked from two each time, and then the understudy. What counts is how it looks: the applause goes up for variety, for things done
// in the spotlight and for getting out of the way at the last moment, and down for being hit and for standing about. A full house brings the
// scenery down on everybody you are fighting. Whoever runs the monsters keeps the applause; everybody adds their own.
import { MONSTERS, UNIQUES, mobDmg, mobXp } from './data.js';
import { Rng, dist } from './rng.js';
import { makeItem, rollLoot } from './items.js';
import { today } from './jobs.js';
import { walkers } from './pike.js';
import { MID, SPOT, X0, X1, Y0, Y1, spotAt } from './boards.js';
export { MID, SPOT, X0, X1, Y0, Y1, spotAt };
export const PLAY_AFTER = 4, BILLS = 8, STARS = [{ x: 11, y: 14.5 }, { x: 18.5, y: 10 }], WAVES = 4, TURNS = 3;
const R = v => Math.round(v * 100) / 100, int = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0)), S = Math.sin;
// n: how many come on at a time. side: which wing they come from (0 the left, 1 the right, 2 both, 3 up through the floor).
export const SCENES = [
  { k: 'storm', name: 'A Storm at Sea', cast: m => m.spd >= 2.4, n: 9, side: 1, every: 5.2, line: 'The sea is six painted boards and a man with a rope. Mind the sea.', tell: 'The waves roll right across. Step over the line they leave' },
  { k: 'feast', name: 'The Banquet', cast: m => m.hp >= 1.1, n: 6, side: 2, every: 4.4, line: 'Nobody has washed up since the first night.', tell: 'They throw the plates' },
  { k: 'duel', name: 'The Duel at Dawn', cast: m => m.hp >= 1, n: 3, side: 0, every: 6, line: 'Pistols were agreed. Nobody has kept to it.', tell: 'One big one each time, with friends' },
  { k: 'ghosts', name: 'The Haunting', cast: m => m.hp < 1.6, n: 3, side: 3, every: 3.4, line: 'There are eleven trapdoors. The plan of them went down with the author.', tell: 'They come up through the floor. Do not be standing on it' },
  { k: 'bridge', name: 'The Battle of the Bridge', cast: () => true, n: 10, side: 2, every: 4.6, line: 'A cast of thousands, ten at a time.', tell: 'The cannon in the wings is real' },
  { k: 'chorus', name: 'The Chorus Line', cast: m => m.hp < 1.3, n: 8, side: 1, every: 5.6, line: 'Left foot. No. The other left foot.', tell: 'They come on in a row, and they kick in a row' },
];
const TITLES = ['The Drowned Bride', 'Two Kettles', 'The Admiral\'s Trousers', 'Murder at Low Tide', 'A Cod for Christmas', 'The Lighthouse Keeper\'s Other Wife', 'Nobody Told Horace', 'The Wet Prince'];
export const titleOf = bill => TITLES[bill % TITLES.length], wordFor = n => ['Booed off', 'A thin house', 'Polite applause', 'A good house', 'They stood up', 'They wept, and then they cheered'][n] || '';
export const playUniques = () => UNIQUES.filter(u => u.stage), playOpen = ch => ch.quests.length >= PLAY_AFTER;
export function safePlay(v) { if (!v || typeof v !== 'object') return undefined; const o = { n: int(v.n, 9999), best: int(v.best, 5), downs: int(v.downs, 99) }; return o.n ? o : undefined; }
export const billToday = (day = today()) => { let h = 11; for (const c of day) h = h * 31 + c.charCodeAt(0) >>> 0; return h % BILLS; };
export const playId = (ch, day) => `play.${String(Math.max(12, Math.min(99, ch.lvl))).padStart(2, '0')}.${billToday(day)}`;
export function playDef(id) {
  const m = /^play\.(\d\d)\.([0-7])$/.exec(id), lvl = m && +m[1]; if (!m || lvl < 10) return null; const late = Math.max(0, Math.min(1, (lvl - 30) / 30));
  return { name: 'The Drowned Playhouse', stage: true, bill: +m[2], lvl, top: lvl + 1, set: 'playhouse', gen: 'arena', size: 36, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: `Tonight: ${titleOf(+m[2])}. Every seat is taken. Every seat has been taken since the flood.`, eff: { hp: R(1.45 - late * .55), dmg: R(1.2 - late * .35), spd: 1, packs: 1, rares: 1, bonus: 25 } };
}
// Six scenes in tonight's order: the first two are what is offered first, and so on.
export const programme = bill => new Rng(`play:${bill}`).shuffle(SCENES.map((_, i) => i));
export const onStage = (x, y) => x > X0 && y > Y0 && x < X1 && y < Y1;
// The boards, and what the scene puts in the way.
export const blocksFor = k => k === 'feast' ? [[9, 9, 5, 2], [16, 13, 5, 2]] : k === 'bridge' ? [[14, 4, 2, 4], [14, 11, 2, 3], [14, 17, 2, 3]] : [];
export function lay(z, k, { FLOOR, WALL, POOL }) {
  z.t.fill(0); z.propAt = new Set(); for (let y = Y0 - 1; y < Y1; y++) for (let x = X0 - 1; x < X1; x++) z.set(x, y, x < X0 || y < Y0 ? WALL : FLOOR);
  for (const [x, y, w, h] of blocksFor(k)) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { z.set(x + i, y + j, POOL); z.propAt.add(x + i + (y + j) * z.w); }
}
export function makePlay(z, def, seed, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], npcs: [], exit: null }); z.T = { FLOOR, WALL, POOL }; lay(z, '', z.T); z.lights = [];
  for (let i = 0; i < 6; i++) z.lights.push({ x: X0 + 2 + i * 3.8, y: Y1 - .4, r: 5, k: 'lamp1' }); for (let i = 0; i < 4; i++) z.lights.push({ x: X1 - .4, y: Y0 + 2 + i * 4, r: 5, k: 'lamp1' }); z.spawn = { x: MID.x, y: MID.y + 1 }; z.bossAt = { ...MID }; z.area = 340; return z;
}
const PH = ['choose', 'curtain', 'scene', 'grace', 'boss', 'won'];
export class Play {
  constructor(w) {
    this.w = w; this.order = programme(w.zone.def.bill); this.phase = 'choose'; this.t = 0; this.clock = 0; this.turn = 0; this.k = -1; this.clap = 40; this.downs = 0; this.wave = 0; this.sum = 0; this.secs = 0; this.shut = 9; this.mine = 0; this.sent = 0; this.casts = []; this.kills = []; this.notes = []; this.thrown = []; this.under = new Map(); this.still = 0; this.nag = -9; this.hurtSeen = w.hurtAt ?? -9; this.toss = 5; this.seen = false; w.seen?.fill(1);
    if (!w.ch.tips.play) w.after(2.4, () => { if (w.drama !== this) return; w.ch.tips.play = 1; w.say('Pick a scene by its star. They like variety, the spotlight, and a near miss', 'chat'); });
  }
  get lvl() { return this.w.zone.def.lvl; }
  get scene() { return SCENES[this.k] || null; }
  get live() { return [...this.w.mobs.values()].filter(m => m.add && !m.dead); }
  get folk() { const w = this.w; return [...(w.me.dead ? [] : [w.me]), ...w.inZone().filter(p => p.fresh && !p.dead)]; }
  get spot() { return spotAt(this.clock); }
  get offer() { return [this.order[this.turn * 2], this.order[this.turn * 2 + 1]]; }
  get stars() { const v = (this.secs ? this.sum / this.secs : 0) + Math.min(5, this.downs) * 6; return v >= 86 ? 5 : v >= 69 ? 4 : v >= 51 ? 3 : v >= 32 ? 2 : 1; }
  get hot() { return this.phase === 'scene' || this.phase === 'boss'; }
  near() { const { me } = this.w; if (me.dead || this.phase !== 'choose' || this.t < 1) return null; const i = STARS.findIndex(s => dist(me.x, me.y, s.x, s.y) < 1.5); return i < 0 ? null : { k: 'play', i, label: `Play "${SCENES[this.offer[i]].name}"` }; }
  use(n) { this.ask('s', n.i); }
  ask(...m) { m = ['ph', ...m]; if (this.w.owner) this.act(m); else this.w.send(m); }
  act(m) { if (!this.w.owner) return; if (m[1] === 's' && this.phase === 'choose' && this.t > .5 && (m[2] === 0 || m[2] === 1)) this.raise(this.offer[m[2]]); else if (m[1] === 'c' && this.hot && Number.isFinite(m[2])) this.cheer(Math.max(-12, Math.min(16, m[2]))); }
  heard(m) { this.act(m); }
  // ---------- the applause ----------
  cheer(v) { if (!this.hot) return; this.clap = Math.max(0, Math.min(100, this.clap + v)); if (this.clap >= 100) this.bring(); }
  // A full house: something heavy comes down on everybody else on the stage.
  bring() {
    const w = this.w; this.clap = 58; this.down(); if (!w.owner) return;
    w.after(.55, () => { if (w.drama !== this || !this.hot) return; for (const m of this.live) { const v = m.base * (m.def.boss ? .07 : m.rar === 2 ? .35 : .6); w.hit(m, { dmg: { phys: v, fire: 0, cold: 0, storm: 0 }, total: v, crit: 0, critMult: 1, el: 'phys', ailment: 0, bare: true }); } });
  }
  down() { const w = this.w; this.downs++; this.downT = w.time; w.fx.push({ t: 'sfx', k: 'ovation' }, { t: 'quake', v: 10 }); w.say('You have brought the house down', 'good'); w.after(.55, () => { if (w.drama === this) for (let i = 0; i < 7; i++) w.fx.push({ t: 'ring', x: X0 + 3 + i * 2.8, y: MID.y + S(i * 2.1) * 5, r: 2.2, el: 'phys' }); }); }
  // Something you did yourself.
  did(v, s) { this.mine += v; if (s && (!this.said || this.w.time - this.said > (v < 0 ? 1.6 : .7))) { this.said = this.w.time; this.notes.push({ s, t: this.w.time, good: v > 0 }); if (this.notes.length > 4) this.notes.shift(); } }
  cast(sid) { if (!this.hot) return; const l = this.casts, run = l.length && l.at(-1).sid === sid ? (l.at(-1).run || 1) + 1 : 1; l.push({ sid, t: this.w.time, run }); if (l.length > 8) l.shift(); this.still = 0; if (run >= 9 && run % 5 === 4) this.did(-3, 'Again?'); }
  get variety() { return new Set(this.casts.slice(-6).map(c => c.sid)).size; }
  fell(m, by) {
    const w = this.w; if (m.def.boss) { if (w.owner && this.phase === 'boss') this.done = true; return; } if (by !== w.id || !this.hot) return; const T = w.time, s = this.spot, lit = dist(m.x, m.y, s.x, s.y) < SPOT || dist(w.me.x, w.me.y, s.x, s.y) < SPOT, n = this.variety;
    this.did((n > 3 ? 3.2 : n > 2 ? 2.7 : n > 1 ? 2 : 1.1) * (lit ? 1.8 : 1) * (m.rar === 2 ? 3 : m.rar ? 1.4 : 1), lit ? 'In the light!' : n > 3 ? 'And another way!' : ''); this.kills = this.kills.filter(t => T - t < .7); this.kills.push(T); if (this.kills.length === 4) this.did(5, 'All at once!'); if (this.kills.length === 8) this.did(7, 'The whole cast!');
  }
  // Your own doings, looked at every tick: blows taken, blows got out of, and standing about.
  watch(dt) {
    const w = this.w, me = w.me; if (me.dead) { if (!this.gone) { this.gone = true; this.did(-12, 'Is that in the script?'); } return; } this.gone = false;
    if (w.hurtAt !== this.hurtSeen) { this.hurtSeen = w.hurtAt; const lost = Math.max(0, (this.life ?? me.life) - me.life) / w.st.maxLife; if (lost > .03) this.did(-Math.min(7, 1.5 + lost * 22), lost > .14 ? 'Ooh!' : ''); } this.life = me.life;
    const inside = q => q.k === 'circle' ? dist(q.x, q.y, me.x, me.y) < q.r : q.k === 'strip' ? (() => { const dx = me.x - q.x, dy = me.y - q.y, c = Math.cos(q.a), s = Math.sin(q.a), l = dx * c + dy * s; return l > 0 && l < q.len && Math.abs(dy * c - dx * s) < q.w / 2; })() : false;
    for (const q of w.marks) if (q.foe && q.dur - q.t < .42 && q.dur - q.t > .06 && !this.under.has(q) && inside(q)) this.under.set(q, w.time);
    for (const [q, t] of this.under) if (w.time - t > .55) { this.under.delete(q); if (!inside(q) && this.hurtSeen < t && w.time - (this.missT ?? -9) > 1.2) { this.missT = w.time; this.did(6, 'Just in time!'); } }
    if (this.casts.length && w.time - this.casts.at(-1).t < 1.2 && this.live.some(m => m.awake)) this.did(dt * .28 * this.variety); // a murmur, for keeping it up
    this.still = Math.abs(me.x - (this.lx ?? 0)) + Math.abs(me.y - (this.ly ?? 0)) > .02 ? 0 : this.still + dt; this.lx = me.x; this.ly = me.y; if (this.still > 3.2 && this.live.length) { this.still = 1.8; this.did(-3, w.time - this.nag > 6 ? 'Do something!' : ''); if (w.time - this.nag > 6) this.nag = w.time; }
  }
  // Roses when they are pleased, and tomatoes when they are not. Everybody gets their own.
  gifts(dt) {
    const w = this.w, me = w.me; this.toss -= dt; if (this.toss <= 0 && !me.dead) { this.toss = 5; const k = this.clap > 68 ? 'rose' : this.clap < 24 ? 'tomato' : null; if (k) { this.toss = k === 'rose' ? 6.5 : 3.2; const a = Math.random() * 6.28, r = k === 'rose' ? 1.5 + Math.random() * 2 : Math.random() * .8, p = { x: me.x + Math.cos(a) * r, y: me.y + S(a) * r }; if (onStage(p.x, p.y)) this.thrown.push({ k, ...p, t: 0 }); } }
    for (const q of this.thrown) { q.t += dt; const d = dist(q.x, q.y, me.x, me.y); if (q.k === 'tomato' && !q.hit && q.t > 1.1) { q.hit = true; w.fx.push({ t: 'sfx', k: 'splat' }); if (d < 1.05 && !me.dead) { w.hurt(mobDmg(this.lvl) * .55, 'phys', this.lvl); this.did(-1, 'Splat.'); } } if (q.k === 'rose' && q.t > .9 && !q.got && d < 1 && !me.dead) { q.got = true; me.life = Math.min(w.st.maxLife, me.life + w.st.maxLife * .09); me.mana = Math.min(w.st.maxMana, me.mana + w.st.maxMana * .15); this.did(2); w.fx.push({ t: 'sfx', k: 'pickup' }, { t: 'num', x: me.x, y: me.y, v: 'A rose', me: true, slip: true }); } }
    this.thrown = this.thrown.filter(q => !q.got && q.t < (q.k === 'rose' ? 11 : 4));
  }
  // ---------- the running of the show ----------
  raise(k) { const w = this.w; this.k = k; this.phase = 'curtain'; this.t = 0; this.wave = 0; this.shut = 0; w.fx.push({ t: 'sfx', k: 'curtain' }); w.say(SCENES[k].line, 'chat'); }
  set() { const w = this.w, z = w.zone, me = w.me; lay(z, this.phase === 'scene' ? this.scene.k : '', z.T); if (!z.free(me.x, me.y, .3)) { const q = z.nearestFree(me.x, me.y); me.x = q.x; me.y = q.y; me.dash = null; } for (const g of w.ground || []) if (!z.free(g.x, g.y, .2)) Object.assign(g, z.nearestFree(g.x, g.y)); w.fx.push({ t: 'rebuild' }); }
  begin() { this.phase = 'scene'; this.t = 0; this.next = .6; this.haz = 4; this.clap = Math.max(this.clap, 36); this.set(); this.w.say(this.scene.tell, 'chat'); }
  pool(k) { const all = walkers(this.lvl), rng = new Rng(`play:${this.w.zone.id}:${k}`), l = all.filter(t => SCENES[k].cast(MONSTERS[t])), q = l.length > 2 ? l : all; return [rng.pick(q), rng.pick(q), rng.pick(q)]; }
  enter() {
    const w = this.w, s = this.scene, types = this.pool(this.k), n = Math.round((s.n + this.turn + this.wave) * (1 + w.inZone().filter(q => q.fresh).length * .5)), put = (t, x, y, rar = 0) => { const q = w.zone.nearestFree(Math.max(X0 + .6, Math.min(X1 - .8, x)), Math.max(Y0 + .6, Math.min(Y1 - .8, y))); w.summon(t, q.x, q.y, this.lvl + (this.turn > 1 ? 1 : 0), rar); }; this.wave++;
    if (s.side === 3) { for (let i = 0; i < n + 3; i++) this.trap(i * .16); return; } if (s.k === 'duel') put(types[this.wave % 3], X0 + 2, MID.y, 2);
    for (let i = 0; i < n; i++) { const left = s.side === 2 ? i % 2 : s.side === 0, a = s.k === 'chorus' ? (i + .5) / n : Math.random(); put(types[s.k === 'chorus' ? this.wave % 3 : i % 3], left ? X0 + 1 + Math.random() : X0 + 2 + a * (X1 - X0 - 4), left ? Y0 + 2 + a * (Y1 - Y0 - 4) : Y0 + 1 + (s.k === 'chorus' ? 0 : Math.random()), i % 6 === 5 ? 1 : 0); }
  }
  // A trapdoor: it is marked, it drops, and somebody comes up.
  trap(late) { const w = this.w, l = this.folk; if (!l.length) return; const p = l[Math.random() * l.length | 0], a = Math.random() * 6.28, r = 1.5 + Math.random() * 4.5, q = w.zone.nearestFree(Math.max(X0 + 1, Math.min(X1 - 1.2, p.x + Math.cos(a) * r)), Math.max(Y0 + 1, Math.min(Y1 - 1.2, p.y + S(a) * r))), types = this.pool(this.k); w.after(late, () => { if (w.drama !== this || this.phase !== 'scene') return; this.mark(['a', R(q.x), R(q.y), 1.15, 1300], .9); w.after(1.3, () => { if (w.drama === this && this.phase === 'scene' && w.owner && this.live.length < 26) w.summon(types[Math.random() * 3 | 0], q.x, q.y, this.lvl, Math.random() < .1 ? 1 : 0); }); }); this.due = Math.max(this.due || 0, w.time + late + 1.4); }
  mark(v, k, el = 'phys') { this.w.attack([...v, Math.round(mobDmg(this.lvl) * k * this.w.zone.def.eff.dmg), this.lvl, el]); }
  hazard() {
    const w = this.w, s = this.scene, l = this.folk; if (!l.length) return; const p = l[Math.random() * l.length | 0], go = (t, f) => w.after(t, () => { if (w.drama === this && this.phase === 'scene' && w.owner) f(); });
    if (s.k === 'storm') { const up = Math.random() < .5, lo = up ? Y0 : X0, hi = (up ? Y1 : X1) - 2, at = Math.max(lo + 1, Math.min(hi - 4, (up ? p.y : p.x) - 3)); for (let i = 0; i < 4; i++) go(i * .42, () => this.mark(up ? ['b', X0, R(at + i * 2), 0, X1 - X0, 1.8, 1250] : ['b', R(at + i * 2), Y0, 1.571, Y1 - Y0, 1.8, 1250], 1.1, 'cold')); } else if (s.k === 'feast') { for (let i = 0; i < 4; i++) go(i * .22, () => { const a = Math.random() * 6.28, r = i ? 1 + Math.random() * 2.4 : 0; this.mark(['a', R(p.x + Math.cos(a) * r), R(p.y + S(a) * r), 1.1, 1100], .9); }); } else if (s.k === 'duel') { const a = Math.atan2(p.y - MID.y, p.x - X0); this.mark(['b', X0, MID.y, R(a), 25, 1.2, 1150], 1.3); } else if (s.k === 'ghosts') { if (this.live.length < 14) this.trap(0); this.trap(.3); } else if (s.k === 'bridge') { const y = R(Math.max(Y0 + 1, Math.min(Y1 - 1, p.y))); this.mark(['b', X0, y, 0, X1 - X0, 1.5, 1100], 1.3, 'fire'); } else { const y = R(Math.max(Y0 + 1.5, Math.min(Y1 - 1.5, p.y))), gap = X0 + 4 + Math.random() * (X1 - X0 - 10); this.mark(['b', X0, y, 0, R(gap - X0), 2.6, 1300], 1.1); this.mark(['b', R(gap + 3), y, 0, R(X1 - gap - 3), 2.6, 1300], 1.1); }
  }
  step(dt) {
    const w = this.w; this.t += dt; this.clock += dt; this.shut += dt; this.notes = this.notes.filter(n => w.time - n.t < 1.5); if (this.phase === 'won') return;
    if (this.hot) { this.watch(dt); this.gifts(dt); this.sent += dt; if (this.sent > .3 && this.mine) { this.sent = 0; const v = R(this.mine); this.mine = 0; if (w.owner) this.cheer(Math.max(-12, Math.min(16, v))); else this.ask('c', v); } } else { this.under.clear(); this.mine = 0; this.life = w.me.life; this.hurtSeen = w.hurtAt; }
    if (this.phase === 'curtain' && this.t > 1.15) this.begin(); if (!w.owner) return;
    if (this.phase === 'scene') {
      this.count(dt, 1.5); const n = this.live.length; this.haz -= dt; if (this.haz <= 0) { this.haz = this.scene.every * (.85 + Math.random() * .3); this.hazard(); } this.next -= dt; const due = w.time < (this.due || 0);
      if (this.wave < WAVES && (this.next <= 0 || n < 3 && !due && this.next < 9)) { this.next = 13; this.enter(); } else if (this.wave >= WAVES && !n && !due && this.t > 4) this.close();
    } else if (this.phase === 'grace') { if (this.t > 3) this.finale(); } else if (this.phase === 'boss') { this.count(dt, 1.1); if (!this.seen && this.t > .8) { this.seen = true; w.summon('understudy', MID.x - 3, MID.y - 3, this.lvl + 1, 3); } else if (this.done || this.seen && this.t > 3 && !this.live.some(q => q.def.boss)) this.end(); }
  }
  count(dt, fall) { this.sum += this.clap * dt; this.secs += dt; this.clap = Math.max(0, this.clap - fall * dt * (this.clap > 60 ? 1.35 : 1)); }
  // The curtain comes down on a scene.
  close() {
    const w = this.w; if (this.phase !== 'scene') return; this.turn++; this.phase = this.turn >= TURNS ? 'grace' : 'choose'; this.t = 0; this.shut = 0; this.thrown = []; this.set(); w.fx.push({ t: 'sfx', k: this.clap > 45 ? 'clap' : 'curtain' }); if (w.me.dead) return; const good = this.clap > 70 ? 2 : this.clap > 40 ? 1 : 0;
    w.say(this.phase === 'grace' ? 'And now, the leading part' : ['They cough. The curtain comes down', 'They clap. The curtain comes down', 'They stamp their feet. The curtain comes down'][good], 'good'); w.xp(mobXp(this.lvl) * (9 + good * 3 + this.turn * 2), this.lvl); w.drop([{ k: 'salt', n: 30 + this.lvl * 2 + good * 40 }, ...rollLoot({ lvl: this.lvl + 1, rank: good ? 2 : 1, rarity: w.st.rarity + good * 15, bonus: 20 + good * 15 })], w.me.x + .7, w.me.y + .7);
  }
  finale() { this.phase = 'boss'; this.t = 0; this.clap = Math.max(this.clap, 40); }
  end() {
    if (this.phase === 'won') return; const w = this.w, ch = w.ch, n = this.stars; this.phase = 'won'; this.shown = n; w.bossDead = true; w.zone.exit = { ...w.zone.nearestFree(MID.x, MID.y - 4) }; this.thrown = []; const r = ch.play ||= { n: 0, best: 0, downs: 0 }, first = !r.n; r.n = Math.min(9999, r.n + 1); r.best = Math.max(r.best, n); r.downs = Math.min(99, Math.max(r.downs, this.downs));
    for (const m of this.live) { m.dead = m.gone = true; m.hp = 0; } w.say(`${wordFor(n)}. ${n} star${n > 1 ? 's' : ''} out of five`, 'good'); w.fx.push({ t: 'sfx', k: 'ovation' }, { t: 'sfx', k: 'quest' }, { t: 'save' }); if (w.me.dead) return; w.xp(mobXp(this.lvl) * (18 + n * 3), this.lvl);
    const out = [{ k: 'salt', n: 120 + this.lvl * 10 + n * 60 }]; for (let i = 0; i < 1 + Math.ceil(n / 2); i++) out.push(...rollLoot({ lvl: this.lvl + 1, rank: i ? 2 : 3, rarity: w.st.rarity + n * 14, bonus: 40 + n * 8 })); if (first || Math.random() < .1 + n * .07) out.push(this.prize()); const p = w.zone.nearestFree(MID.x + 2, MID.y + 2); w.drop(out, p.x, p.y);
  }
  prize() { const w = this.w, all = playUniques(), left = all.filter(u => !w.ch.found.includes(u.id)), l = left.length ? left : all; return { k: 'item', item: makeItem({ lvl: this.lvl + 1, rar: 3, unique: l[Math.random() * l.length | 0].id }) }; }
  // ---------- keeping a company in step ----------
  get state() { return [PH.indexOf(this.phase), this.turn, this.k, this.wave, Math.round(this.t * 10), Math.round(this.clock * 10), Math.round(this.clap), this.downs, Math.round(this.sum), Math.round(this.secs)]; }
  follow(s) {
    if (!Array.isArray(s) || s.length !== 10 || !s.every(Number.isFinite) || !PH[s[0]] || this.phase === 'won') return; const w = this.w, ph = PH[s[0]]; if (Math.abs(this.clock - s[5] / 10) > .35) this.clock = s[5] / 10; this.wave = s[3]; this.clap = Math.max(0, Math.min(100, s[6])); this.sum = s[8]; this.secs = s[9]; if (s[7] > this.downs) { if (s[7] - this.downs === 1) this.down(); this.downs = int(s[7], 99); }
    if (ph === this.phase) { if (ph === 'choose') this.turn = int(s[1], TURNS - 1); return; } if ((ph === 'curtain' || ph === 'scene') && SCENES[s[2]]) { this.turn = int(s[1], 2); if (ph === 'curtain') this.raise(s[2]); else { this.k = s[2]; if (this.phase !== 'curtain') this.shut = 0; this.begin(); } return; }
    if ((ph === 'choose' || ph === 'grace') && this.phase === 'scene') { this.turn = int(s[1], TURNS) - 1; this.close(); return; } if (ph === 'choose') { this.turn = int(s[1], 2); this.phase = 'choose'; return; } if (ph === 'grace') { this.phase = 'grace'; this.t = 0; return; } if (ph === 'boss' || ph === 'won') { if (this.phase === 'scene' || this.phase === 'curtain') { this.phase = 'grace'; this.set(); } if (this.phase !== 'boss') this.finale(); if (ph === 'won') this.end(); }
  }
}
