// One last go: once all six of the Second Chance have come round to you, they ask you out to what is left of their ship.
// Three pairs, a breather between each, and then everybody who can still stand. After that any of them will come along.
// Whoever owns the zone sends people in; every device keeps its own list of who has given up, from the same blows.
import { mobXp } from './data.js';
import { CREW, CREW_IDS, isFriend, typeOf, together } from './crew.js';
import { rollLoot, makeItem } from './items.js';
import { dist } from './rng.js';
export const LAST_LVL = 12, MIDL = 20, PAIRS = [['nettie', 'hob'], ['isla', 'audrey'], ['perpetua', 'wim']], ROUNDS = PAIRS.length + 1, HOARD = ['last1', 'last2', 'last3'];
export const canLast = ch => CREW_IDS.every(k => isFriend(ch, k));
export const lastDef = lvl => ({ name: 'The Second Chance', last: true, lvl, top: lvl + 1, set: 'wreck', gen: 'arena', size: 40, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'What is left of her.', eff: null });
const PH = ['wait', 'fight', 'rest', 'won'], R = v => Math.round(v * 100) / 100;
const OPEN = [[['nettie', 'I wrote you an invitation. Did you read it?'], ['hob', 'Sorry about the state of the ship.']], [['isla', 'My turn. I have new boots.'], ['audrey', 'WHO IS WINNING?']], [['perpetua', 'I have revised the method.'], ['wim', 'Helmets, everybody.']], [['nettie', 'All right. Everybody up.'], ['audrey', 'WHAT DID SHE SAY?'], ['hob', 'She said everybody up!']]];
const SAT = { nettie: 'Page nine. Fine.', hob: 'I will just sit here. Go on!', isla: 'New boots. Too loose.', perpetua: 'Inconclusive.', wim: 'Sitting. Safely.', audrey: 'I HEARD IT THAT TIME.' };
const END = { nettie: 'I am tearing up the list.', hob: 'Lunch? I packed eight.', isla: 'You did not miss once. I checked.', perpetua: 'My paper is about you now.', wim: 'Nobody hurt. Best one yet.', audrey: 'SAME AGAIN TOMORROW?' };
const seat = i => { const a = i / 6 * 6.283 + .5; return { x: MIDL + Math.cos(a) * 9.2, y: MIDL + Math.sin(a) * 8.2 }; };

export class Last {
  constructor(w) { this.w = w; this.phase = 'wait'; this.n = 0; this.t = 6; this.out = new Set(); this.shut = 0; this.lines = []; this.chat(OPEN[0]); for (const k of CREW_IDS) this.sit(k); }
  get folk() { return 1 + this.w.inZone().filter(p => p.fresh).length; }
  get cast() { return this.n < PAIRS.length ? PAIRS[this.n] : CREW_IDS; }
  get up() { return [...this.w.mobs.values()].filter(m => m.def.crew && !m.dead); }
  get left() { return this.cast.filter(k => !this.out.has(k)).length; }
  chat(l) { this.lines = l.map(([k, s], i) => [this.w.time + 1 + i * 2.1, k, s]); }
  say(k, text) { const w = this.w, m = this.up.find(m => m.def.crew === k), n = w.zone.npcs.find(n => n.who === k), at = m || n; if (at) w.bubbles.set('crew' + k, { text, t: w.time, x: at.x, y: at.y, m: m || { x: n.x, y: n.y, def: { crew: k } } }); }
  sit(k) { const z = this.w.zone, c = CREW[k]; if (z.npcs.some(n => n.who === k)) return; const p = seat(CREW_IDS.indexOf(k)); z.npcs.push({ k: 'crewsit', who: k, name: c.name, cls: c.cls, look: c.look, code: c.code, x: p.x, y: p.y }); }
  stand(k) { const z = this.w.zone; z.npcs = z.npcs.filter(n => n.who !== k); }
  // Somebody gives up: they go and sit down, and say so.
  beat(m) { const w = this.w, k = m.def.crew; if (this.out.has(k)) return; this.out.add(k); this.sit(k); this.say(k, SAT[k]); w.fx.push({ t: 'sfx', k: 'level' }); if (!w.me.dead) w.drop([{ k: 'salt', n: Math.round(10 + m.lvl * 5) }], m.x, m.y); }
  go(phase, n) {
    const w = this.w; if (phase === this.phase && n === this.n) return; this.phase = phase; this.n = n;
    if (phase === 'rest') { this.t = 9; this.out.clear(); w.say(n === ROUNDS - 1 ? 'They are all getting up' : `Round ${n + 1} in a moment`, 'good'); w.fx.push({ t: 'sfx', k: 'quest' }); this.chat(OPEN[n]); const me = w.me; if (!me.dead) { me.flask = me.flask.map(v => Math.min(3, v + 1.5)); w.fx.push({ t: 'ring', x: me.x, y: me.y, r: 1.5, el: 'heal' }); me.life = Math.min(w.st.maxLife, me.life + w.st.maxLife * .4); } }
    if (phase === 'fight') { this.out.clear(); this.t = 0; this.shut = 0; w.say(n === ROUNDS - 1 ? 'Everybody' : `${CREW[PAIRS[n][0]].name} and ${CREW[PAIRS[n][1]].name}`, 'bad'); w.fx.push({ t: 'sfx', k: 'peal' }); }
    if (phase === 'won') this.win();
  }
  win() {
    const w = this.w, ch = w.ch; for (const k of CREW_IDS) this.sit(k); this.chat(CREW_IDS.map(k => [k, END[k]])); w.zone.exit = { x: MIDL, y: MIDL + 5 }; w.bossDead = true; w.fx.push({ t: 'sfx', k: 'unique' }); const first = !ch.last && !w.id2, lvl = w.zone.def.lvl; if (w.me.dead && !first) return;
    ch.last = Math.min(9999, (ch.last || 0) + 1); w.xp(mobXp(lvl) * 60, lvl); const have = new Set(ch.found), pool = HOARD.filter(u => !have.has(u)), u = pool.length ? pool : HOARD; if (first || Math.random() < .35) w.drop([{ k: 'item', item: makeItem({ lvl: lvl + 1, rar: 3, unique: u[Math.random() * u.length | 0] }) }], MIDL, MIDL);
    for (let i = 0; i < 3; i++) w.drop(rollLoot({ lvl: lvl + 1, rank: 2, rarity: w.st.rarity, bonus: 60 }), MIDL - 1.5 + i * 1.5, MIDL + 1); w.say(first ? 'They will come along whenever you ask now. Ruda has their names' : 'Good fight. Everybody says so', 'good'); w.fx.push({ t: 'save' });
  }
  step(dt) {
    const w = this.w; for (const l of this.lines) if (!l.done && w.time >= l[0]) { l.done = true; this.say(l[1], l[2]); } for (const m of this.up) { m.awake = true; this.stand(m.def.crew); } if (this.phase === 'won') return; this.t = Math.max(0, this.t - dt); if (!w.owner) return;
    if (this.phase !== 'fight') { if (this.t <= 0) this.go('fight', this.n); return; }
    const up = this.up, all = this.n >= PAIRS.length, room = all ? 4 + (this.folk > 1 ? 1 : 0) : 2, wait = this.cast.filter(k => !this.out.has(k) && !up.some(m => m.def.crew === k)); this.gap = (this.gap || 0) - dt;
    if (up.length < room && wait.length && this.gap <= 0) { this.gap = all ? .7 : .25; const k = wait[0], p = w.zone.npcs.find(n => n.who === k) || seat(CREW_IDS.indexOf(k)); w.summon(typeOf(k), p.x, p.y, w.zone.def.lvl + 2 + this.n, 2, `${CREW[k].name}||1`); const m = this.up.find(m => m.def.crew === k); if (m) { m.awake = true; if (all) m.hp = .75; } this.stand(k); return; }
    if (!wait.length && !up.length) { if (all) this.go('won', this.n); else this.go('rest', this.n + 1); return; }
    // With nobody left to hit they sit back and get their breath, and so do you.
    if (!w.someoneUp) { this.shut += dt; for (const m of up) m.hp = Math.min(all ? .75 : 1, m.hp + dt * .05); } else together(w, up, all ? 6.5 : 9);
  }
  get state() { return [PH.indexOf(this.phase), this.n, R(this.t), CREW_IDS.reduce((b, k, i) => b | (this.out.has(k) ? 1 << i : 0), 0)]; }
  follow(s) { if (!Array.isArray(s) || !PH[s[0]] || !(s[1] >= 0 && s[1] < ROUNDS) || !Number.isInteger(s[1]) || this.phase === 'won') return; if (s[1] < this.n) return; this.go(PH[s[0]], s[1]); if (Number.isFinite(s[2])) this.t = Math.max(0, Math.min(20, s[2])); if (this.phase === 'fight') CREW_IDS.forEach((k, i) => { if (s[3] >> i & 1) this.out.add(k); }); }
}
// Two halves of a ship and the sand between them.
export function makeLast(z, def, seed, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); const M = MIDL;
  for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) { const dx = x + .5 - M, dy = y + .5 - M; if (Math.hypot(dx, dy * 1.05) < 9.8 || Math.abs(dy + dx * .12) < 4.4 * Math.sqrt(Math.max(0, 1 - ((Math.abs(dx) - 9) / 7) ** 2)) && Math.abs(dx) > 6) z.set(x, y, FLOOR); }
  const put = (k, x, y, v, r) => { z.props.push({ k, x, y, v, solid: true }); z.set(x, y, POOL); if (r) z.lights.push({ x, y, r, k }); }; for (const [k, x, y] of [['mast', 6.5, 20.5], ['mast', 33.5, 19.5], ['crate', 8.5, 23.5], ['crate', 31.5, 16.5], ['boat', 31.5, 22.5]]) put(k, x, y, 1); for (const [x, y] of [[13.5, 13.5], [26.5, 13.5], [13.5, 26.5], [26.5, 26.5], [5.5, 18.5], [34.5, 21.5]]) z.lights.push({ x, y, r: 5.4, k: 'candles' }), z.props.push({ k: 'candles', x, y, v: 1 }); for (const [k, x, y] of [['planks', 11.5, 17.5], ['planks', 28.5, 23.5], ['rope', 9.5, 18.5], ['rope', 30.5, 19.5], ['planks', 20.5, 12.5]]) z.props.push({ k, x, y, v: 2 });
  for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (!z.at(x, y)) { let near = false; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (z.at(x + i, y + j) === FLOOR) near = true; if (near) z.set(x, y, WALL); }
  z.spawn = { x: M, y: M + 6.5 }; z.bossAt = { x: M, y: M }; z.area = 330; return z;
}
