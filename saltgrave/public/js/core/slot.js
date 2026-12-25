// Down the side of the Penny Falls, where the pennies go that nobody ever asks about. You are the size of a coin.
// Three lots of soft toys who have opinions about the claw, then the claw, which has opinions about you.
// Whoever owns the zone sends things in; the big shelf goes by one clock that everybody shares, and moves each player on their own device.
import { mobDmg, mobXp } from './data.js';
import { rollLoot, makeItem } from './items.js';
import { purse, tickets } from './arcade.js';
import { dist } from './rng.js';
const R = v => Math.round(v * 100) / 100, C = Math.cos, S = Math.sin, PH = ['wait', 'fight', 'rest', 'boss', 'won'];
export const X0 = 9, X1 = 31, BACK = 9, FRONT = 33, MID = 20, LEAST = 8, COINR = 1.72, ROUND = 13, SHOVE = 12;
export const LOTS = [['crab', 'gull', 'husk', 'eel'], ['urchin', 'jelly', 'bloat', 'angler'], ['snowman', 'crab', 'jelly', 'husk', 'angler']], HOARD = ['slot1', 'slot2'];
export const slotDef = lvl => ({ name: 'Down the Side', last: true, slot: true, lvl, top: lvl + 1, set: 'slot', gen: 'arena', size: 42, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'So this is where they go.', eff: null });
export const slotFor = ch => 'slot' + Math.max(LEAST, Math.min(99, ch.lvl));
export const knowsSlot = ch => !!ch.arcade?.asked; // ask Winkle where they go, the ones that fall down the sides
const ease = k => k * k * (3 - 2 * k);
export function shelf(t) { const q = t % ROUND; return BACK + SHOVE * (q < 7.6 ? 0 : q < 9.6 ? ease((q - 7.6) / 2) : q < 10.4 ? 1 : q < 12.6 ? 1 - ease((q - 10.4) / 2.2) : 0); }
export class Slot {
  constructor(w) { this.w = w; this.slot = true; this.phase = 'wait'; this.n = 0; this.t = 5; this.clock = 0; this.left = 0; this.gap = 0; this.coin = 3; }
  get up() { return [...this.w.mobs.values()].filter(m => m.add && !m.dead); }
  get folk() { return 1 + this.w.inZone().filter(p => p.fresh).length; }
  get edge() { return this.phase === 'won' ? BACK : shelf(this.clock); }
  get todo() { return this.left + this.up.length; }
  beat() {} // the others keep a list of who sat down; nobody sits down here
  go(phase, n) {
    const w = this.w; if (phase === this.phase && n === this.n) return; this.phase = phase; this.n = n;
    if (phase === 'fight') { this.left = 10 + n * 4 + (this.folk - 1) * 4; this.t = 0; w.say(['They are not very pleased to see you', 'More of them, from under the ticket rolls', 'Everybody who was ever dropped'][n], 'bad'); w.fx.push({ t: 'sfx', k: 'curse' }); }
    if (phase === 'rest') { this.t = 6.5; const me = w.me; w.say(n > 2 ? 'Something overhead has stopped to look' : 'Quiet. Mind the shelf', 'good'); w.fx.push({ t: 'sfx', k: 'quest' }); if (!me.dead) { me.flask = me.flask.map(v => Math.min(3, v + 1.5)); me.life = Math.min(w.st.maxLife, me.life + w.st.maxLife * .35); w.fx.push({ t: 'ring', x: me.x, y: me.y, r: 1.5, el: 'heal' }); w.drop(rollLoot({ lvl: w.zone.def.lvl, rank: 1, rarity: w.st.rarity }), me.x, me.y); } }
    if (phase === 'boss') { this.t = 0; w.say('Now you are the toy', 'bad'); w.fx.push({ t: 'sfx', k: 'peal' }); }
    if (phase === 'won') this.win();
  }
  win() {
    const w = this.w, ch = w.ch, a = purse(ch), lvl = w.zone.def.lvl, first = !a.deep && !w.id2; w.zone.exit = { x: MID + .5, y: 26.5 }; w.bossDead = true; w.fx.push({ t: 'sfx', k: 'unique' }, { t: 'ring', x: MID, y: 24, r: 5, el: 'fire', slow: true }); if (w.me.dead && !first) return; a.deep = Math.min(9999, (a.deep || 0) + 1); a.p = Math.min(999, a.p + 10); tickets(ch, first ? 40 : 15); if (!a.hats.includes('claw')) a.hats.push('claw');
    w.xp(mobXp(lvl) * 60, lvl); const have = new Set(ch.found), pool = HOARD.filter(u => !have.has(u)), u = pool.length ? pool : HOARD; if (first || Math.random() < .35) w.drop([{ k: 'item', item: makeItem({ lvl: lvl + 1, rar: 3, unique: u[Math.random() * u.length | 0] }) }], MID, 24); for (let i = 0; i < 3; i++) w.drop(rollLoot({ lvl: lvl + 1, rank: 2, rarity: w.st.rarity, bonus: 60 }), MID - 1.5 + i * 1.5, 25);
    w.say(first ? 'Forty tickets, and a hat nobody can buy. Winkle has it at the counter' : 'Fifteen tickets, and ten pennies that were down here', 'good'); w.fx.push({ t: 'save' });
  }
  place() { const w = this.w, z = w.zone; for (let i = 0; i < 30; i++) { const x = X0 + 1.5 + Math.random() * (X1 - X0 - 3), y = 14 + Math.random() * (FRONT - 16); if (z.free(x, y, .5) && w.targets().every(p => dist(p.x, p.y, x, y) > 4.5)) return [x, y]; } return [MID, 15]; }
  step(dt) {
    const w = this.w, me = w.me, was = this.clock; if (this.phase === 'won') return; this.t = Math.max(0, this.t - dt); this.clock += dt;
    if (was % ROUND < 6.9 && this.clock % ROUND >= 6.9) w.fx.push({ t: 'sfx', k: 'drag' }); const e = this.edge + .45; if (this.edge > BACK + .05) { if (me.y < e) { me.y = e; if (me.dash) me.dash = null; } if (w.owner) for (const m of w.mobs.values()) if (!m.dead && !m.def.boss && m.y < e) m.y = e; for (const o of w.ground) if (o.y < e) o.y = e; }
    if (!w.owner) return; const folk = this.folk, lvl = w.zone.def.lvl;
    if (this.phase === 'wait' || this.phase === 'rest') { if (this.t <= 0) this.go(this.n > 2 ? 'boss' : 'fight', this.n); return; }
    if (w.targets().length && (this.coin -= dt) <= 0) { this.coin = this.phase === 'boss' ? 5.5 : 3.6; for (const p of w.targets()) w.attack(['a', R(p.x + (Math.random() - .5) * 4), R(p.y + (Math.random() - .5) * 4), COINR, 1350, Math.round(mobDmg(lvl) * .9), lvl, 'phys']); }
    if (this.phase === 'boss') { this.t += dt * 2; const b = this.up.find(m => m.def.boss); if (b) { b.awake = true; this.seen = true; } else if (!this.seen) w.summon('theclaw', MID + .5, 19.5, lvl + 1, 3); else this.go('won', this.n); return; }
    const up = this.up; this.gap -= dt; if (this.left && up.length < 7 + folk * 2 && this.gap <= 0 && w.targets().length) { this.gap = .35; this.left--; const l = LOTS[this.n], [x, y] = this.place(), big = this.n > 0 && this.left < this.n * 2 - 1; w.summon(l[Math.random() * l.length | 0], x, y, lvl, big ? 2 : Math.random() < .12 ? 1 : 0); return; } if (!this.left && !up.length) this.go('rest', this.n + 1);
  }
  get state() { return [PH.indexOf(this.phase), this.n, R(this.t), this.left, R(this.clock)]; }
  follow(s) { if (!Array.isArray(s) || !PH[s[0]] || !Number.isInteger(s[1]) || s[1] < 0 || s[1] > 3 || this.phase === 'won') return; if (s[1] < this.n || s[1] === this.n && s[0] < PH.indexOf(this.phase) && s[0] !== 1) return; this.go(PH[s[0]], s[1]); if (Number.isFinite(s[2])) this.t = Math.max(0, Math.min(20, s[2])); if (Number.isInteger(s[3])) this.left = Math.max(0, Math.min(40, s[3])); if (this.phase === 'boss') this.seen ||= this.up.some(m => m.def.boss); if (Number.isFinite(s[4]) && s[4] >= 0 && s[4] < 1e5 && Math.abs(s[4] - this.clock) > .35) this.clock = s[4]; }
}
// The claw's own two moves. W is a grab: it draws you in, and shuts on whoever is still in the middle.
export const GRAB = 1500;
export const CLAW_MOVES = {
  seize(m, { p, mad, z, W, after, jump }) { const n = mad ? 3 : 2, gap = GRAB / 1000 + .35; for (let i = 0; i < n; i++) after(i * gap, () => { const q = z.nearestFree(p.x, p.y, .5); W(q.x, q.y, 3.4, GRAB, 1.7); after(GRAB / 1000 - .06, () => jump(q)); }); return n * gap + (mad ? 1.5 : 2.2); }, // and then it sits there a moment, shut on nothing
  prongs(m, { p, ang, mad, A, B, after }) { const x = p.x, y = p.y, three = o => { for (let i = 0; i < 3; i++) { const a = ang + o + i * 2.094; B(x + C(a) * 8, y + S(a) * 8, a + Math.PI, 7.2, 1.7, 1050, 1.3); } }; three(0); A(x, y, 1.5, 1300, 1.3); after(1.15, () => three(1.047)); if (mad) after(2.2, () => three(.52)); return mad ? 3 : 2; },
};
export const CLAW_COOL = { seize: 7, prongs: 8 };
// Where the claw is: over the place it is about to shut on, or just hanging about. h is how high up.
export function clawAt(w, m) { const g = w.marks.find(q => q.k === 'whirl' && q.foe); if (!g) return { x: m.x, y: m.y, h: m.st === 3 || m.st === 2 ? 4 : 26, shut: m.st === 2 }; const k = Math.min(1, g.t / g.dur), s = ease(Math.min(1, k / .45)); return { x: m.x + (g.x - m.x) * s, y: m.y + (g.y - m.y) * s, h: k < .3 ? 26 + 110 * ease(k / .3) : k < .78 ? 136 : 136 * (1 - ((k - .78) / .22) ** 2), shut: k > .9 }; }
export function makeSlot(z, def, seed, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null });
  for (let y = BACK - 1; y < FRONT; y++) for (let x = X0 - 1; x <= X1; x++) z.set(x, y, y < BACK || x < X0 || x === X1 ? WALL : FLOOR); for (const [x, y] of [[X0, FRONT - 1], [X1 - 1, FRONT - 1]]) z.set(x, y, 0); // the front is open, and a long way down
  const put = (k, x, y, v) => { z.props.push({ k, x, y, v, solid: true }); z.set(x, y, POOL); }; put('ticket', 10.5, 25.5, 2); for (const [x, y, v] of [[12.5, 27.5, 1], [28.5, 24.5, 2], [26.5, 30.5, 3], [14.5, 31.5, 1]]) z.props.push({ k: 'ticket', x, y, v });
  for (const [x, y] of [[12, 13], [20, 12], [28, 13], [12, 22], [28, 22], [14, 30], [26, 30]]) z.lights.push({ x, y, r: 6, k: 'lamp0' }); z.spawn = { x: MID + .5, y: 29.5 }; z.bossAt = { x: MID, y: 20 }; z.area = 480; return z;
}
