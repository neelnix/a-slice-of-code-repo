// The salt ring: party members fight each other, last one standing takes the round, first to three takes the match.
// Nothing is lost. Everyone has the same life there, and a hit is worth what it is worth beside your own best skill, so
// gear and levels hardly matter (ringweigh.js). Each player keeps their own life; whoever owns the ring counts the rounds.
import { clamp, dist } from './rng.js';
export const RING = { name: 'The Salt Ring', ring: true, seed: 1, lvl: 1, top: 1, set: 'flats', gen: 'ring', size: 30, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'First to three. Nobody dies.', eff: null };
export const FIRST_TO = 3, SECONDS = 10, MID = 15, CAP = .22, REFILL = .3; // SECONDS of your best skill, all of it landing, to empty somebody
export function carveRing(z, disc, VOID) {
  disc(z, MID, MID, 10.5); for (const [x, y] of [[-4.5, -4.5], [4.5, 4.5], [-4.5, 4.5], [4.5, -4.5]]) for (const [i, j] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) z.t[(MID + x + i | 0) + (MID + y + j | 0) * z.w] = VOID;
  return { spawn: { x: MID, y: MID + 7.5 }, boss: { x: MID, y: MID - 7.5 } };
}
const DEF = { name: 'Rival', hp: 1, dmg: 0, spd: 0, r: .34, body: 'human', moves: [], col: ['#fff', '#fff', '#fff'] };
export class Duel {
  constructor(w) { this.w = w; this.phase = 'wait'; this.n = 0; this.t = 0; this.wins = {}; this.winner = ''; this.hp = 0; this.hpN = 0; this.ref = 1; this.pool = .3; this.sends = new Map(); this.sendT = 0; this.last = ''; this.power = 1; if (!w.weighing) import('./ringweigh.js').then(q => { this.weigh = new q.Weigh(w.ch); }, () => {}); }
  get fighting() { return this.phase === 'fight' && this.hp > 0; }
  get me() { return this.w.id; }
  others() { return this.w.inZone().filter(p => p.fresh); }
  /** Whoever is losing hits a little harder: a tenth more for every round behind. */
  get behind() { const l = Object.entries(this.wins).filter(q => q[0] !== this.w.id).map(q => q[1]); return 1 + .1 * Math.max(0, Math.max(0, ...l) - (this.wins[this.w.id] || 0)); }
  /** A moment on the scales, while there is time for it, and then what they said. */
  scales(ms) { const g = this.weigh; if (!g) return; if (!g.done) g.step(this.w.scratch ? Math.min(ms, 2) : ms); if (g.ref) this.ref = g.ref; }
  life(p) { return p.dh && p.dh[0] === this.n ? p.dh[1] : null; } // null: has not heard of this round yet
  get state() { return [this.phase, this.n, Math.round(this.t * 10) / 10, this.winner, this.wins]; }
  // Everyone in the ring but you is something your skills can find and hit.
  rivals() {
    const w = this.w, seen = new Set(); for (const p of this.others()) { const id = 'duel:' + p.id; seen.add(id); let m = w.mobs.get(id); if (!m) w.mobs.set(id, m = { id, duel: true, who: p.id, type: 'rival', def: DEF, lvl: p.lvl, rar: 0, mods: [], base: 1e9, dmg: 0, spd: 0, r: DEF.r, hp: 1, awake: true, st: 0, t: 0, chill: 0, ign: 0, ignD: 0, shock: 0, flash: 0, cds: {}, walk: 0 }); m.x = m.tx = m.hx = p.x; m.y = m.ty = m.hy = p.y; const hp = this.life(p); m.hp = hp ?? 1; m.dead = this.phase !== 'fight' || hp !== null && hp <= 0 || !!p.dash?.hide; m.awake = true; }
    for (const [id, m] of w.mobs) if (m.duel && !seen.has(id)) w.mobs.delete(id);
  }
  follow(s) { // from whoever owns the ring
    if (!Array.isArray(s) || !['wait', 'count', 'fight', 'over', 'end'].includes(s[0])) return; const wins = {}; for (const [k, v] of Object.entries(s[4] || {}).slice(0, 8)) wins[k] = clamp(+v || 0, 0, FIRST_TO); this.go(s[0], +s[1] || 0, clamp(+s[2] || 0, 0, 60), String(s[3] || ''), wins);
  }
  go(phase, n, t, winner = '', wins = this.wins) {
    const w = this.w, fresh = phase !== this.phase || n !== this.n; this.t = t; this.winner = winner; this.wins = wins; if (!fresh) return; this.phase = phase; const renew = n !== this.n; this.n = n;
    if (phase === 'count' || phase === 'fight' && renew) { this.hp = 1; this.hpN = n; this.pool = .3; this.ref = this.weigh?.now || Math.max(1, ...w.ch.bar.filter(Boolean).map(s => w.num(s).dps || 0)); const all = [w.id, ...this.others().map(p => p.id)].sort(), a = all.indexOf(w.id) / all.length * 6.283 + Math.PI / 4 * 2, q = w.zone.nearestFree(MID + Math.cos(a) * 7.5, MID + Math.sin(a) * 7.5), m = w.me; m.x = q.x; m.y = q.y; m.face = a + Math.PI; m.act = m.dash = null; m.cds = {}; m.buffs = []; m.mana = w.st.maxMana; m.life = w.st.maxLife; w.minions = []; w.shots = []; w.marks = []; w.fields = []; w.lamps = []; w.traps = []; w.refresh(); if (phase === 'count') w.fx.push({ t: 'sfx', k: 'toll1' }); }
    if (phase === 'fight') { w.say('Fight', 'good'); w.fx.push({ t: 'sfx', k: 'peal' }); } if (phase === 'wait') this.hp = 0;
    if (phase === 'over') { w.say(!winner ? 'Nobody is left standing' : winner === w.id ? 'Your round' : `${this.name(winner)} takes the round`, winner === w.id ? 'good' : ''); w.fx.push({ t: 'sfx', k: winner === w.id ? 'level' : 'nova' }); }
    if (phase === 'end') { w.fx.push({ t: 'ringend', won: winner === w.id, wins: { ...wins } }); if (winner === w.id && !this.alone) { w.ch.duels = Math.min(99999, (w.ch.duels || 0) + 1); w.fx.push({ t: 'save' }); } w.say(winner === w.id ? 'The ring is yours' : `The ring is ${this.name(winner)}'s`, 'good'); w.fx.push({ t: 'sfx', k: 'unique' }); }
  }
  name(id) { return id === this.w.id ? this.w.ch.name : this.w.peers.get(id)?.name || 'Somebody'; }
  step(dt) {
    const w = this.w, here = this.others(); this.scales(this.phase === 'fight' ? 1 : 4); this.t = Math.max(0, this.t - dt); this.pool = Math.min(REFILL, this.pool + dt * REFILL); this.rivals(); w.me.mana = Math.min(w.st.maxMana, w.me.mana + w.st.maxMana * .03 * dt);
    if ((this.sendT -= dt) <= 0) { this.sendT = .1; for (const [id, q] of this.sends) w.send(['dh', id, Math.round(q.v * 1e4) / 1e4, Math.round(q.x * 100) / 100, Math.round(q.y * 100) / 100, this.n]); this.sends.clear(); }
    if (!w.owner) return; const n = here.length + 1;
    if (n < 2) { if (this.phase !== 'wait') this.go('wait', this.n, 0, '', {}); return; }
    if (this.phase === 'wait') this.go('count', this.n + 1, 4, '', {});
    else if (this.phase === 'count') { if (this.t <= 0) this.go('fight', this.n, 60); }
    else if (this.phase === 'fight') {
      const lives = [[w.id, this.hp], ...here.map(p => [p.id, this.life(p) ?? (this.t > 57 ? 1 : 0)])], up = lives.filter(q => q[1] > 0); // a minute on the clock, then whoever has most left
      if (up.length < 2 || this.t <= 0) { up.sort((a, b) => b[1] - a[1]); const win = up[0] && (up.length < 2 || up[0][1] > up[1][1]) ? up[0][0] : '', wins = { ...this.wins }; if (win) wins[win] = (wins[win] || 0) + 1; this.go('over', this.n, 3, win, wins); }
    } else if (this.phase === 'over') { if (this.t <= 0) { if (this.winner && this.wins[this.winner] >= FIRST_TO) this.go('end', this.n, 7, this.winner); else this.go('count', this.n + 1, 4, ''); } }
    else if (this.phase === 'end' && this.t <= 0) this.go('count', this.n + 1, 4, '', {});
  }
  strike(m, v, px, py, crit, el) { // one of your hits landed on somebody
    if (!this.fighting || m.dead) return; const share = Math.min(this.pool, v / this.ref / SECONDS, CAP) * this.power * this.behind; if (share < .0005) return; this.pool -= share; m.flash = .12; const q = this.sends.get(m.who) || { v: 0, x: 0, y: 0 }; q.v += share; q.x += px; q.y += py; this.sends.set(m.who, q); if (share >= .005) this.w.fx.push({ t: 'num', x: m.x, y: m.y, v: Math.round(share * 100) || 1, crit, el, id: m.id });
  }
  struck(p, v, px, py, n) { // somebody says they hit you
    const w = this.w, me = w.me; if (n !== this.n || !this.fighting || me.safe > 0) return; v = clamp(v, 0, .35); this.hp = Math.max(0, this.hp - v); me.hurt = .2; if (px || py) w.zone.move(me, clamp(px, -2.5, 2.5), clamp(py, -2.5, 2.5), .28); w.fx.push({ t: 'sfx', k: 'hurt' });
    if (this.hp <= 0) { me.act = null; w.minions = []; w.lamps = w.lamps.filter(o => !o.own); w.hooks = w.hooks.filter(o => !o.own); w.traps = w.traps.filter(o => !o.own); w.fx.push({ t: 'ring', x: me.x, y: me.y, r: 2.6, el: 'cold', heavy: true }); w.say(`${p.name} knocked you out`, 'bad'); w.send(['do', p.id]); }
  }
}
