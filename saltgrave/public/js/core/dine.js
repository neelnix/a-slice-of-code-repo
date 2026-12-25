// The Long Table: every boss you have ever put down, asked to dinner, and they all came. They get up to fight you a course
// at a time, singly at first, then in twos and threes. Between courses you pick a dish, and most dishes cost you something.
// You have three napkins: one goes each time you go down. Whoever owns the zone sends guests in; every device keeps its own
// list of who has sat back down, from the same blows.
import { MONSTERS, ZONES, ZONE_ORDER, mobXp } from './data.js';
import { LINES } from './rematch.js';
import { rollLoot, makeItem } from './items.js';
import { Rng } from './rng.js';
export const GUESTS = ZONE_ORDER.map(z => ZONES[z].boss).filter(b => b && b !== 'longdark' && LINES[b]), NAPKINS = 3, LEAST = 8, REST = 14, HOARD = ['dine1', 'dine2', 'dine3'];
export const SIZES = [{ k: 'supper', name: 'Supper', n: 3, need: 3 }, { k: 'dinner', name: 'Dinner', n: 6, need: 6 }, { k: 'banquet', name: 'The whole table', n: 99, need: 9 }];
const letter = i => String.fromCharCode(i < 26 ? 97 + i : 39 + i), chairOf = c => c.charCodeAt(0) - (c < 'a' ? 39 : 97), PH = ['wait', 'fight', 'rest', 'won'], R = v => Math.round(v * 100) / 100;
export const beaten = ch => GUESTS.filter(b => Object.hasOwn(ch.book || {}, b) && ch.book[b] > 0);
// Who comes tonight: the same people until the day or the dinner changes, and the last to arrive is always from the latest place you have cleared.
export function invite(ch, size, day = '') {
  const all = beaten(ch), S = SIZES[size]; if (!S || all.length < S.need) return null; const late = all.at(-1), l = new Rng(`dine:${day}:${ch.dine?.n || 0}:${size}`).shuffle(all.slice(0, -1)).slice(0, S.n - 1); if (S.n > 90) l.sort((a, b) => GUESTS.indexOf(a) - GUESTS.indexOf(b));
  return [...l, late];
}
export const dineId = (lvl, guests) => `dine${Math.max(LEAST, Math.min(99, lvl))}.${guests.map(g => letter(GUESTS.indexOf(g))).join('')}`;
// A character who has just reached the end of the story is not as far ahead of a boss as one half way.
const late = lvl => Math.max(0, Math.min(1, (lvl - 32) / 24));
export function dineDef(lvl, code) {
  const l = [...code].map(c => GUESTS[chairOf(c)]); if (l.length < 3 || l.some(g => !g) || new Set(l).size !== l.length) return null;
  return { name: 'The Long Table', last: true, dine: l, lvl, top: lvl + 1, set: 'hall', gen: 'arena', size: 44, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'Everybody came.', eff: { hp: R(1.7 - .95 * late(lvl)), dmg: R(1.42 + .25 * late(lvl)), spd: 1.05, packs: 1, rares: 1, bonus: 0 } };
}
// One, one, then twos, and threes once there is a crowd.
export function courses(guests) { const out = [], l = [...guests]; while (l.length) { const i = out.length, n = guests.length <= 3 || i < 2 ? 1 : i < 6 ? 2 : 3; out.push(l.splice(0, n)); } return out; }
export const sizeOf = n => n <= 3 ? 0 : n <= 6 ? 1 : 2;
// They have all been eating, so nobody who gets up in company is at their best.
export const FULL = [1, .85, .7];
export const DISHES = {
  soup: { name: 'Very hot soup', text: '30% more damage. 10% less resistance to everything', stats: { moreDmg: 30, resAll: -10 } }, roast: { name: 'The roast', text: '30% more life. Move 6% slower', stats: { lifeInc: 30, move: -6 } },
  pepper: { name: 'Devilled eggs', text: 'Attack and cast 18% faster. 10% less life', stats: { atkSpeed: 18, castSpeed: 18, lifeInc: -10 } }, oysters: { name: 'Oysters', text: 'Crits come far more often and hit harder. 15% less armour', stats: { crit: 70, critMult: 35, armourInc: -15 } },
  pudding: { name: 'Steamed pudding', text: '40% more armour, take 8% less of everything. Act 6% slower', stats: { armourInc: 40, dr: 8, speed: -6 } }, sorbet: { name: 'Lemon sorbet', text: 'Move 14% faster, skills ready 15% sooner', stats: { move: 14, cdr: 15 } },
  bread: { name: 'Bread and butter', text: 'Life comes back faster. Nothing wrong with it', stats: { regenPct: 1.6 } }, wine: { name: 'Somebody else\'s wine', text: '4% of damage comes back as life. Mana returns 30% slower', stats: { leech: 4, manaRegen: -30 } },
  mints: { name: 'After-dinner mints', text: '12% more resistance to everything', stats: { resAll: 12 } }, coffee: { name: 'Black coffee', text: 'Mana returns 60% faster, skills reach 15% further around', stats: { manaRegen: 60, areaSize: 15 } },
  napkin: { name: 'A clean napkin', text: 'One more napkin, and flasks full again. No food', napkin: 1 },
};
// What they say when they sit back down.
export const SAT = {
  lostclerk: 'I have kept you a seat. I have kept all of them.', undersheet: 'It was only ever the chairs.', gotaway: 'The one before this was bigger.', seawall: 'I SHALL STAND, THANK YOU.', lastout: 'I have only come to see that it is off.', thepull: 'Sit by me. Everybody ends up by me.',
  pinch: 'Click. Pass the butter.', morrow: 'My hat stays on.', bishop: 'For what we have received.', gaoler: 'I had the key all along.', crucible: 'THIS SOUP IS COLD.', fathom: 'Eat something, dear.', anglermother: 'Who dimmed my light?',
  saint: 'I will have what they are having.', returning: 'I went out. I came back in.', halloran: 'Did anybody bring a plug?', tidewinder: 'Four minutes. Acceptable.', moon: 'I am full.', quartermaster: 'One plate, chipped. Noted.', postmistress: 'I shall put it in writing.',
  farkeeper: 'Too many candles.', bellow: 'Excuse me. That was me.', beekeeper: 'There is honey in everything.', longwinter: 'I will take the seat by the window.', punch: 'Who hid the sausages?', nightman: 'Shall I put it on your room?', august: 'Is there ice cream?', ninefourty: 'I can stop for four minutes.', asker: 'Who made this?', halfknown: 'It wants a little salt.', surveyor: 'This table is two inches out.', margin: 'I shall sit in the corner.', drawing: 'Hold still. Nearly got you.',
};
const SAY = ['Good evening. Please do not feed the guests to each other.', 'The Long Dark sends its regrets. It would not fit through the door.'], NTH = ['To begin', 'To follow', 'The fish course', 'The main', 'Seconds', 'The cheese', 'Afters', 'More afters', 'Coffee', 'And finally'];
const names = l => l.map(k => MONSTERS[k].name).join(', ').replace(/, ([^,]*)$/, ' and $1');
// The table runs along the two back walls, with the guests behind it and the butler in the corner.
export const EDGE = 13, FAR = 33, CORNER = 10.6;
export function seat(i, n) { const side = i % 2, k = i >> 1, per = Math.ceil(n / 2), from = per > 14 ? 12.1 : per > 12 ? 13.2 : 14, gap = Math.min(3.4, (FAR - (per > 14 ? 1 : 1.2) - from) / Math.max(1, per - 1)), a = from + (per < 5 ? 2 : 0) + k * gap; const b = CORNER - (per > 16 && k % 2 ? 1.1 : 0); return side ? { x: b, y: a } : { x: a, y: b }; } // so many of them now that every other chair is pushed back a bit

export class Dine {
  constructor(w) { this.w = w; this.dine = true; this.guests = w.zone.def.dine; this.list = courses(this.guests); this.phase = 'wait'; this.n = 0; this.t = 6; this.clock = 0; this.out = new Set(); this.done = new Set(); this.taken = []; this.choice = null; this.napkins = NAPKINS; this.used = 0; this.gap = 0; this.lines = SAY.map((s, i) => [w.time + 1 + i * 3.2, s]); }
  get folk() { return 1 + this.w.inZone().filter(p => p.fresh).length; }
  get cast() { return this.list[Math.min(this.n, this.list.length - 1)]; }
  get up() { return [...this.w.mobs.values()].filter(m => m.def.boss && !m.dead); }
  get seated() { const up = new Set(this.up.map(m => m.type)); return this.guests.map((k, i) => ({ k, i, ...seat(i, this.guests.length), done: this.done.has(k) })).filter(g => !up.has(g.k)); }
  bubble(id, text, at) { this.w.bubbles.set('crew' + id, { text, t: this.w.time, x: at.x, y: at.y, m: { x: at.x, y: at.y, def: { crew: id } } }); }
  butler(text) { this.bubble('butler', text, { x: CORNER, y: CORNER }); }
  chairOf(k) { return seat(this.guests.indexOf(k), this.guests.length); }
  // A guest has had enough: back to their chair, with a word for you, and something left on the plate.
  beat(m) {
    const w = this.w, k = m.type; if (this.done.has(k) || !this.guests.includes(k)) return; this.done.add(k); this.out.add(k); this.bubble(k, SAT[k], this.chairOf(k)); w.fx.push({ t: 'sfx', k: 'level' }); w.xp(mobXp(m.lvl) * 14, m.lvl); if (w.me.dead) return;
    w.drop([...rollLoot({ lvl: m.lvl, rank: 2, rarity: w.st.rarity, bonus: 20 }), { k: 'salt', n: Math.round(15 + m.lvl * 6) }], m.x, m.y);
  }
  // One napkin each time you get up again. With none left, you are shown the door.
  fell() { if (this.napkins <= 0) return false; this.napkins--; this.used++; this.butler(['That was the last of the napkins.', 'One napkin left.', 'A fresh napkin. Two left.'][this.napkins] || 'A fresh napkin.'); return true; }
  go(phase, n) {
    const w = this.w; if (phase === this.phase && n === this.n) return; const before = this.n; this.phase = phase; this.n = n;
    if (phase === 'fight') { this.choice = null; this.out.clear(); this.t = 0; this.gap = 0; w.say(names(this.cast), 'bad'); w.fx.push({ t: 'sfx', k: 'peal' }); this.butler(`${n === this.list.length - 1 && n > 1 ? NTH.at(-1) : NTH[Math.min(n, NTH.length - 2)]}: ${names(this.cast)}.`); }
    if (phase === 'rest' || phase === 'won') { for (let i = before; i < (phase === 'won' ? this.list.length : n); i++) for (const k of this.list[i]) this.done.add(k); this.clear(); }
    if (phase === 'rest') {
      this.t = REST; this.out.clear(); w.fx.push({ t: 'sfx', k: 'quest' }); const me = w.me; if (!me.dead) { me.flask = me.flask.map(v => Math.min(3, v + 1.5)); me.life = Math.min(w.st.maxLife, me.life + w.st.maxLife * .45); w.fx.push({ t: 'ring', x: me.x, y: me.y, r: 1.5, el: 'heal' }); }
      const all = new Rng(w.zone.seed + n * 131 + w.id.length * 7 + w.ch.name.length + this.used).shuffle(Object.keys(DISHES).filter(k => k !== 'napkin' && !this.taken.includes(k))); this.choice = all.slice(0, this.napkins < NAPKINS ? 2 : 3); if (this.napkins < NAPKINS) this.choice.push('napkin'); this.butler('While they clear the plates. What will you have?');
    }
    if (phase === 'won') this.win();
  }
  // Whoever the guests brought along leaves with them.
  clear() { for (const m of this.w.mobs.values()) if (!m.dead && !(m.def.boss && this.cast.includes(m.type) && this.phase === 'fight')) { m.dead = m.gone = true; m.hp = 0; this.w.fx.push({ t: 'pop', x: m.x, y: m.y, el: 'phys', r: .8 }); } }
  pick(k) {
    if (!this.choice?.includes(k)) return; const d = DISHES[k], w = this.w; this.choice = null; this.taken.push(k); if (d.stats) { w.boons.push({ stats: d.stats }); w.refresh(); } if (d.napkin) { this.napkins = Math.min(NAPKINS, this.napkins + 1); w.me.flask = [3, 3]; } w.fx.push({ t: 'sfx', k: 'shrine' }); if (w.owner && this.folk < 2) this.t = Math.min(this.t, 3);
  }
  win() {
    const w = this.w, ch = w.ch, lvl = w.zone.def.lvl, n = this.guests.length, i = sizeOf(n), d = ch.dine ||= { n: 0, won: [0, 0, 0], best: [0, 0, 0], most: 0, clean: 0 }, first = !d.won[i] && !w.id2, t = Math.max(1, Math.round(this.clock)); w.zone.exit = { x: 24.5, y: 29.5 }; w.bossDead = true; w.fx.push({ t: 'sfx', k: 'unique' }); this.butler('They are all asking when you will come again.');
    if (w.me.dead && !first) return; d.n = Math.min(9999, d.n + 1); d.won[i] = Math.min(9999, d.won[i] + 1); const fresh = i === 2 && n > d.most; if (i === 2) d.most = Math.max(d.most, n); this.record = fresh || !d.best[i] || t < d.best[i] && (i < 2 || n >= d.most); if (this.record) d.best[i] = t; if (!this.used) d.clean = Math.max(d.clean, i + 1);
    w.xp(mobXp(lvl) * [20, 45, 120][i], lvl); const have = new Set(ch.found), pool = HOARD.filter(u => !have.has(u)), u = pool.length ? pool : HOARD, drop = []; if (first || Math.random() < [.25, .5, 1][i]) drop.push({ k: 'item', item: makeItem({ lvl: lvl + 1, rar: 3, unique: u[Math.random() * u.length | 0] }) }); w.drop(drop, 24, 27); for (let j = 0; j <= i + (this.used ? 0 : 1); j++) w.drop(rollLoot({ lvl: lvl + 1, rank: 3, rarity: w.st.rarity, bonus: 50 }), 22.5 + j * 1.2, 26);
    w.say(this.used ? 'Everybody is full' : 'Everybody is full, and there is not a mark on you', 'good'); w.fx.push({ t: 'dineover', n, i, time: t, best: d.best[i], record: this.record, used: this.used }, { t: 'save' });
  }
  step(dt) {
    const w = this.w; for (const l of this.lines) if (!l.done && w.time >= l[0]) { l.done = true; if (this.phase === 'wait') this.butler(l[1]); } for (const m of this.up) m.awake = true; if (this.phase === 'won') return; this.t = Math.max(0, this.t - dt); if (this.phase === 'fight') this.clock += dt; if (!w.owner) return;
    if (this.phase !== 'fight') { if (this.t <= 0) this.go('fight', this.n); return; }
    const up = this.up, wait = this.cast.filter(k => !this.out.has(k) && !up.some(m => m.type === k)); this.gap -= dt;
    if (wait.length) { if (this.gap > 0) return; this.gap = 1.1; const k = wait[0], c = this.chairOf(k), x = Math.max(EDGE + 2, c.x), y = Math.max(EDGE + 2, c.y), p = w.zone.nearestFree(x, y, .6); w.summon(k, p.x, p.y, w.zone.def.lvl + 1 + Math.min(2, this.n >> 2), 3); const m = this.up.find(m => m.type === k); if (m) { m.awake = true; m.hp = FULL[Math.min(2, this.cast.length - 1)]; } this.bubble(k, LINES[k][2], p); return; }
    if (!up.length) { if (this.n >= this.list.length - 1) this.go('won', this.n); else this.go('rest', this.n + 1); return; }
    if (!w.someoneUp) for (const m of up) m.hp = Math.min(FULL[Math.min(2, this.cast.length - 1)], m.hp + dt * .03);
  }
  get state() { return [PH.indexOf(this.phase), this.n, R(this.t), this.cast.reduce((b, k, i) => b | (this.out.has(k) ? 1 << i : 0), 0), Math.round(this.clock)]; }
  follow(s) {
    if (!Array.isArray(s) || !PH[s[0]] || !Number.isInteger(s[1]) || s[1] < 0 || s[1] >= this.list.length || this.phase === 'won') return; if (s[1] < this.n || s[1] === this.n && this.phase === 'fight' && (s[0] === 0 || s[0] === 2)) return; this.go(PH[s[0]], s[1]); if (Number.isFinite(s[2])) this.t = Math.max(0, Math.min(20, s[2]));
    if (this.phase === 'fight') this.cast.forEach((k, i) => { if (s[3] >> i & 1) { this.out.add(k); this.done.add(k); } }); if (Number.isFinite(s[4]) && Math.abs(s[4] - this.clock) > 3) this.clock = Math.max(0, Math.min(36000, s[4]));
  }
}
export function safeDine(v) { if (!v || typeof v !== 'object') return null; const int = (x, hi = 9999) => Math.max(0, Math.min(hi, x | 0)), three = (a, hi) => [0, 1, 2].map(i => int(Array.isArray(a) ? a[i] : 0, hi)); return { n: int(v.n), won: three(v.won), best: three(v.best, 36000), most: int(v.most, GUESTS.length), clean: int(v.clean, 3) }; }
// A long room with the table along both back walls, and space in front of it to be sorry in.
export function makeDine(z, def, seed, FLOOR, WALL, POOL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null, dry: true });
  for (let y = 8; y <= FAR; y++) for (let x = 8; x <= FAR; x++) z.set(x, y, x === 8 || y === 8 || x === FAR || y === FAR ? WALL : x < EDGE || y < EDGE ? POOL : FLOOR);
  for (const [x, y] of [[18, 29], [29, 18]]) { z.props.push({ k: 'candles', x: x + .5, y: y + .5, v: 1, solid: true }); z.set(x, y, POOL); z.lights.push({ x: x + .5, y: y + .5, r: 5, k: 'candles' }); }
  for (let a = 14; a < FAR; a += 4.5) { z.lights.push({ x: a, y: 12, r: 6, k: 'candles' }); if (a > 14) z.lights.push({ x: 12, y: a, r: 6, k: 'candles' }); } for (const [x, y] of [[24, 24], [30, 30], [20, 20]]) z.lights.push({ x, y, r: 6.5, k: 'candles' });
  z.spawn = { x: 18.5, y: 18.5 }; z.bossAt = { x: 22, y: 22 }; z.area = 400; return z;
}
