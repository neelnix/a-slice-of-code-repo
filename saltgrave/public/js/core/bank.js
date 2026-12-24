// The Countinghouse. Everybody's savings went down with it and it has not closed: lanterns still walk the corridors, looking.
// Nobody there wants a fight. Stay out of the light, open what you can stand still beside, and get to the door again.
// Only what is carried out of the door counts. The lanterns go by a clock that everybody shares, so they need no messages;
// being seen is each player's own affair; the alarm, the keys and what is open belong to the whole crew.
import { UNIQUES, mobXp } from './data.js';
import { Rng, dist } from './rng.js';
import { makeItem, rollLoot } from './items.js';
export const BANK_AFTER = 7, KEYS = 2, SEEN = 5.4, WIDE = .44, NEAR = 1, LOCK = 40, PITCH = 8, GRID = 5, SIZE = 46, SPEED = 1.75;
const R = v => Math.round(v * 100) / 100, int = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0)), C = Math.cos, S = Math.sin, PH = ['in', 'lock', 'shut'];
export const mid = c => ({ x: 3 + (c % GRID) * PITCH + 3.5, y: 3 + (c / GRID | 0) * PITCH + 3.5 }), LOBBY = 22, VAULT = 2;
export const BOXES = {
  box: { name: 'Deposit box', worth: 2, need: 1.3, noise: 0 }, desk: { name: 'Clerk\'s desk', worth: 1, need: 1.6, noise: 0, key: true },
  safe: { name: 'Safe', worth: 5, need: 2.8, noise: 7 }, vault: { name: 'The vault', worth: 22, need: 3.6, noise: 0 },
};
// Bought with gilt, which is what you have carried out, and kept.
export const KIT = {
  shoes: { name: 'Soft shoes', text: n => `Lanterns raise the alarm ${n * 12}% slower for you` }, picks: { name: 'Good picks', text: n => `You open things ${n * 14}% faster` },
  sack: { name: 'A deeper sack', text: n => `What you carry out is worth ${n * 10}% more` }, friend: { name: 'A friend inside', text: n => `The shutters take ${n * 5} seconds longer` },
};
export const KIT_COST = [25, 70, 160], KIT_TOP = 3;
export const bankUniques = () => UNIQUES.filter(u => u.bank);
export const bankOpen = ch => ch.quests.length >= BANK_AFTER, rank = (ch, k) => ch.bank?.kit?.[k] || 0;
export const bankId = ch => `bank${Math.max(20, Math.min(99, ch.lvl))}`;
export function bankDef(id) { const m = /^bank(\d\d)$/.exec(id), lvl = m && +m[1]; return lvl >= 20 ? { name: 'The Countinghouse', bank: true, lvl, top: lvl + 1, set: 'bank', gen: 'arena', size: SIZE, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'Your money is quite safe.', eff: { hp: 1.15, dmg: 1.15, spd: 1, packs: 1, rares: 1, bonus: 20 } } : null; }
const blank = () => ({ g: 0, n: 0, best: 0, v: 0, kit: {} });
export function safeBank(v) { if (!v || typeof v !== 'object') return undefined; const o = { g: int(v.g, 1e6), n: int(v.n, 99999), best: int(v.best, 999), v: int(v.v, 9999), kit: {} }; for (const k in KIT) { const n = int(v.kit?.[k], KIT_TOP); if (n) o.kit[k] = n; } return o.g || o.n || o.best || o.v || Object.keys(o.kit).length ? o : undefined; }
export function buyKit(ch, k) { const b = ch.bank, n = rank(ch, k); if (!Object.hasOwn(KIT, k) || !b || n >= KIT_TOP || b.g < KIT_COST[n]) return false; b.g -= KIT_COST[n]; b.kit[k] = n + 1; return true; }

// ---------- the building ----------
export function makeBank(z, def, seed, FLOOR, WALL) {
  Object.assign(z, { def, seed, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); const rng = new Rng(`bank:${seed}`), N = GRID * GRID, links = Array.from({ length: N }, () => new Set());
  for (let c = 0; c < N; c++) { const m = mid(c); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const X = m.x + x | 0, Y = m.y + y | 0; if (Math.abs(x) < 4 && Math.abs(y) < 4) z.set(X, Y, FLOOR); else if (z.at(X, Y) !== FLOOR) z.set(X, Y, WALL); } }
  const next = c => [c % GRID ? c - 1 : -1, c % GRID < GRID - 1 ? c + 1 : -1, c - GRID, c + GRID].filter(n => n >= 0 && n < N), join = (a, b) => { links[a].add(b); links[b].add(a); const p = mid(a), q = mid(b), x = (p.x + q.x) / 2, y = (p.y + q.y) / 2; for (let k = -1; k <= 1; k++) if (p.y === q.y) z.set(x, y + k, FLOOR); else z.set(x + k, y, FLOOR); };
  // Every room can be reached, most of them two ways round, and the vault has one door.
  const seen = new Set([LOBBY]), edge = next(LOBBY).map(n => [LOBBY, n]); while (edge.length) { const i = rng.int(0, edge.length - 1), [a, b] = edge.splice(i, 1)[0]; if (seen.has(b) || a === VAULT) continue; seen.add(b); join(a, b); for (const n of next(b)) if (!seen.has(n)) edge.push([b, n]); }
  for (let c = 0; c < N; c++) for (const n of next(c)) if (n > c && !links[c].has(n) && c !== VAULT && n !== VAULT && rng.chance(.55)) join(c, n);
  z.links = links.map(s => [...s]); const far = c => { const d = Array(N).fill(-1), q = [c]; d[c] = 0; for (const a of q) for (const b of z.links[a]) if (d[b] < 0) { d[b] = d[a] + 1; q.push(b); } return d; }, fromDoor = far(LOBBY);
  // Pillars to stand behind, and things worth opening against the two walls you can see.
  for (let c = 0; c < N; c++) { const m = mid(c); if (c !== LOBBY && c !== VAULT && rng.chance(.8)) for (const [x, y] of rng.pick([[[-1.5, -1.5], [1.5, 1.5]], [[1.5, -1.5], [-1.5, 1.5]], [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]], [[0, 0]]])) z.set(m.x + x, m.y + y, WALL); }
  z.boxes = []; const spot = (c, k) => { const m = mid(c); for (const [x, y] of [...rng.shuffle([[-2, -3], [2, -3], [-3, -2], [-3, 2]]), ...rng.shuffle([[3, 2], [2, 3], [-2, 3], [3, -2]])]) { const p = { x: m.x + x, y: m.y + y }; if (z.open(p.x, p.y) && z.boxes.every(b => dist(b.x, b.y, p.x, p.y) > 2.4)) { z.boxes.push({ i: z.boxes.length, k, c, ...p }); return; } } };
  z.boxes.push({ i: 0, k: 'vault', c: VAULT, x: mid(VAULT).x, y: mid(VAULT).y - 2.5 }); const rooms = [...Array(N).keys()].filter(c => c !== LOBBY && c !== VAULT), deep = rng.shuffle(rooms.filter(c => fromDoor[c] >= 3)); for (const c of deep.splice(0, 3)) spot(c, 'desk'); for (const c of rng.shuffle(rooms.filter(c => fromDoor[c] >= 2)).slice(0, 6)) spot(c, 'safe'); for (const c of rng.shuffle([...rooms])) if (z.boxes.length < 23) spot(c, 'box');
  // The rounds: from one room to another and back, for ever.
  z.rounds = []; for (let i = 0; i < 160 && z.rounds.length < 8; i++) { const a = rng.pick(rooms), d = far(a), ends = rooms.filter(c => d[c] >= 3 && d[c] <= 5); if (!ends.length) continue; let b = rng.pick(ends); const path = [b]; while (b !== a) { b = z.links[b].find(n => d[n] === d[b] - 1); path.unshift(b); } if (path.includes(LOBBY) || z.rounds.filter(r => r.path.some(c => path.includes(c))).length > 3 + (i / 40 | 0)) continue; z.rounds.push({ path, off: rng.range(0, 30), pts: path.map(mid) }); }
  z.door = { x: mid(LOBBY).x, y: mid(LOBBY).y + 3 }; z.spawn = { x: z.door.x, y: z.door.y - 1.2 }; z.bossAt = mid(VAULT); for (let c = 0; c < N; c++) if (c === LOBBY || c === VAULT || rng.chance(.4)) z.lights.push({ ...mid(c), r: c === VAULT ? 6 : 4.4, k: 'lamp0' }); z.area = 1000; return z;
}
// Where a lantern is on its round, and which way it looks, at any time. It stops at the ends and looks about.
const STOP = 2.6, turnTo = (a, b, k) => a + Math.atan2(S(b - a), C(b - a)) * k;
export function lanternAt(r, clock) {
  const legs = r.path.length - 1, leg = PITCH / SPEED, one = legs * leg + STOP, t = (clock + r.off) % (one * 2), back = t >= one, u = back ? t - one : t, pts = back ? [...r.pts].reverse() : r.pts, ang = (i, j) => Math.atan2(pts[j].y - pts[i].y, pts[j].x - pts[i].x);
  if (u >= legs * leg) { const k = (u - legs * leg) / STOP, a = ang(legs - 1, legs), p = pts[legs]; return { x: p.x, y: p.y, a: k < .7 ? a + S(k / .7 * Math.PI * 2) * 1.15 : a + Math.PI * (k - .7) / .3 }; }
  const i = Math.min(legs - 1, Math.floor(u / leg)), k = u / leg - i, a = ang(i, i + 1), was = i ? ang(i - 1, i) : a; return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * k, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k, a: k < .16 ? turnTo(was, a, .5 + k / .32) : k > .84 && i + 2 <= legs ? turnTo(a, ang(i + 1, i + 2), (k - .84) / .32) : a };
}
export const inLight = (z, l, x, y, long = SEEN) => { const d = dist(l.x, l.y, x, y); if (d > long) return false; if (d > NEAR) { const a = Math.atan2(y - l.y, x - l.x) - l.a; if (Math.abs(Math.atan2(S(a), C(a))) > WIDE) return false; } return z.sight(l.x, l.y, x, y); };

export class Bank {
  constructor(w) { this.w = w; this.phase = 'in'; this.alarm = 0; this.t = 0; this.clock = 0; this.open = new Set(); this.work = null; this.seen = 0; this.owed = 0; this.calmT = 0; this.lost = 0; this.gap = 0; this.sent = 0; this.boxes = w.zone.boxes; this.life = 1e9; this.out = false; this.spill = 0; this.lamps = []; this.look(); }
  get folk() { return 1 + this.w.inZone().filter(p => p.fresh).length; }
  get keys() { return this.boxes.filter(b => b.k === 'desk' && this.open.has(b.i)).length; }
  get take() { return Math.max(0, this.boxes.reduce((n, b) => n + (this.open.has(b.i) ? BOXES[b.k].worth : 0), 0) - this.lost); }
  get mine() { return Math.round(this.take * (1 + rank(this.w.ch, 'sack') * .1)); }
  get fast() { return this.phase === 'lock' ? 1.5 : 1 + Math.floor(this.alarm / 25) * .12; } // they hurry when they are uneasy
  look() { const n = Math.min(this.w.zone.rounds.length, 7 + Math.min(1, this.folk - 1)); this.lamps = this.w.zone.rounds.slice(0, n).map(r => lanternAt(r, this.clock)); }
  // ---------- what you can press ----------
  near() {
    const w = this.w, { me } = w, door = w.zone.door; if (this.phase === 'shut') return null; if (this.work) return { k: 'bank', busy: true, label: `${Math.round(this.work.t / this.work.need * 100)}%. Stand still` };
    if (dist(me.x, me.y, door.x, door.y) < 1.5 && this.open.size) return { k: 'bank', leave: true, label: `Walk out with ${this.mine}` };
    let best = null, bd = 1.75; for (const b of this.boxes) { const d = dist(me.x, me.y, b.x, b.y); if (d < (b.k === 'vault' ? 2.3 : bd) && !this.open.has(b.i)) { best = b; bd = d; } } if (!best) return null; const B = BOXES[best.k], short = best.k === 'vault' && this.keys < KEYS; return { k: 'bank', b: best, short, label: short ? `The vault wants two keys. You have ${this.keys}` : best.k === 'vault' ? 'Open the vault. They will know' : best.k === 'desk' ? 'Look through the desk' : `Open it: ${B.worth}${B.noise ? ', and it creaks' : ''}` };
  }
  use(n) {
    const w = this.w, { me } = w; if (n.busy || this.phase === 'shut') return; if (n.leave) return this.leave(); if (n.short) return w.say('Two clerks have a key each. Look in the desks', 'bad'); const b = n.b; if (!b || this.open.has(b.i)) return;
    this.work = { b, t: 0, need: BOXES[b.k].need / (1 + rank(w.ch, 'picks') * .14), x: me.x, y: me.y }; this.life = me.life; me.path = null; w.fx.push({ t: 'sfx', k: 'pick', x: b.x, y: b.y });
  }
  // Somebody has it open: everybody's sack is heavier.
  opened(i, quiet) {
    const w = this.w, b = this.boxes[i]; if (!b || this.open.has(i)) return; this.open.add(i); const B = BOXES[b.k]; if (quiet) return; w.fx.push({ t: 'sfx', k: b.k === 'vault' ? 'unique' : 'chest', x: b.x, y: b.y }, { t: 'word', x: b.x, y: b.y, v: `+${B.worth}`, el: 'fire' });
    if (b.k === 'desk') { const n = this.keys; w.say(n > KEYS ? 'Another key. A spare' : n === KEYS ? 'Both keys. The vault is at the far end' : 'A key with a number on it. There is another', 'good'); w.fx.push({ t: 'sfx', k: 'quest' }); }
    if (w.owner) { if (B.noise) this.raise(B.noise, b); if (b.k === 'vault') this.lock(); }
  }
  tell(i) { this.w.send(['bk', 'o', i]); this.opened(i); }
  // ---------- the alarm: kept by whoever runs the place ----------
  raise(n, at) { if (this.phase !== 'in') return; const was = this.alarm; this.alarm = Math.min(100, was + n); this.calmT = 3; for (const q of [25, 50, 75]) if (was < q && this.alarm >= q) this.guards(at, 2 + q / 25, q); if (this.alarm >= 100) this.lock(); }
  lock() { if (this.phase !== 'in') return; this.go('lock'); this.t = LOCK + rank(this.w.ch, 'friend') * 5; }
  guards(at, n, q = 0) {
    const w = this.w, z = w.zone, lvl = z.def.lvl, kinds = ['teller', 'doorman', 'auditor']; if (!at) return; const l = [], reach = z.flood(at.x, at.y); for (let i = 0; i < 60 && l.length < n + (this.folk - 1); i++) { const a = Math.random() * 6.283, d = 4.6 + Math.random() * 3.4, x = at.x + C(a) * d, y = at.y + S(a) * d; if (z.free(x, y, .45) && w.targets().every(p => dist(p.x, p.y, x, y) > 3.6) && reach[(x | 0) + (y | 0) * z.w] >= 0 && reach[(x | 0) + (y | 0) * z.w] < 16) l.push([x, y]); }
    l.forEach(([x, y], i) => w.summon(kinds[Math.random() * 3 | 0], x, y, lvl, i === 0 && q >= 50 ? 2 : Math.random() < .15 ? 1 : 0));
  }
  go(phase) {
    if (PH.indexOf(phase) <= PH.indexOf(this.phase)) return; this.phase = phase; const w = this.w; w.fx.push({ t: 'shake', v: .6 }, { t: 'sfx', k: phase === 'lock' ? 'peal' : 'slam' });
    if (phase === 'lock') { this.alarm = 100; w.say(this.take ? `They know. Get to the door with your ${this.mine}` : 'They know. Get to the door', 'bad'); if (w.owner) w.summon('cashier', w.zone.bossAt.x, w.zone.bossAt.y, w.zone.def.lvl + 1, 3); }
    if (phase === 'shut') { this.work = null; w.say('The shutters are down. In the morning they let you go, and keep the sack', 'bad'); this.lost += Math.ceil(this.take * .75); w.after(2.6, () => w.zone.def.bank && this.w.bank === this && this.leave(true)); }
  }
  spot(dt) {
    const w = this.w, me = w.me, z = w.zone; this.seen = Math.max(0, this.seen - dt * 2.5); if (me.dead || me.safe > 0 || this.phase === 'shut') return; const long = SEEN; let hit = 0; for (const l of this.lamps) if (inLight(z, l, me.x, me.y, long)) hit = Math.max(hit, dist(l.x, l.y, me.x, me.y) < 3 ? 40 : 25);
    if (!hit) return; if (!this.seen && this.phase === 'in') { w.fx.push({ t: 'sfx', k: 'curse' }, { t: 'word', x: me.x, y: me.y, v: 'Seen!', el: 'phys' }); if (!w.ch.tips.lantern) { w.ch.tips.lantern = 1; w.say('Out of the light! A full alarm brings the shutters down', 'bad'); } } this.seen = 1; if (this.phase === 'in') this.owed += hit * dt / (1 + rank(w.ch, 'shoes') * .12);
  }
  heard(m) { const w = this.w; if (m[1] === 'o' && Number.isInteger(m[2])) this.opened(m[2]); else if (m[1] === 'a' && w.owner && Number.isFinite(m[2] + m[3] + m[4])) this.raise(Math.max(0, Math.min(25, m[2])), { x: m[3], y: m[4] }); else if (m[1] === 's' && Number.isFinite(m[2])) this.lost += Math.max(0, Math.min(this.take, m[2])); }
  get state() { let bits = 0; for (const i of this.open) bits |= 1 << i; return [PH.indexOf(this.phase), bits, R(this.alarm), R(this.t), R(this.clock), this.lost]; }
  follow(s) {
    if (!Array.isArray(s) || s.length < 6 || !s.every(Number.isFinite) || !PH[s[0]]) return; for (const b of this.boxes) if (s[1] >> b.i & 1) this.opened(b.i, true); else if (this.open.has(b.i) && this.w.time - (this.toldT ?? 0) > 1.5) { this.toldT = this.w.time; this.w.send(['bk', 'o', b.i]); } this.alarm = Math.max(0, Math.min(100, s[2])); if (Math.abs(s[4] - this.clock) > .3) this.clock = Math.max(0, s[4]); this.lost = Math.max(0, Math.min(999, s[5])); this.go(PH[s[0]]); this.t = Math.max(0, Math.min(200, s[3]));
  }
  // ---------- out of the door ----------
  leave(caught) {
    const w = this.w, ch = w.ch, v = this.mine, lvl = w.zone.def.lvl, all = this.open.size === this.boxes.length, b = ch.bank ||= blank(); if (this.out) return; this.out = true; const best = v > b.best && b.best > 0; b.g = Math.min(1e6, b.g + v); if (!caught) { b.n++; b.best = Math.max(b.best, v); if (this.open.has(0)) b.v++; } const list = this.pay(v, lvl);
    w.xp(mobXp(lvl) * (caught ? 1 : 2) * (2 + v), lvl); w.enter('quay'); w.drop(list, w.me.x, w.me.y); w.say(caught ? `You got ${v} out in your socks` : `${v} carried out${best ? ', the most yet' : ''}. ${v} gilt for the kit${all ? '. You left them nothing at all' : ''}`, caught ? 'bad' : 'good'); w.fx.push({ t: 'sfx', k: v > 30 ? 'unique' : 'quest' }, { t: 'save' });
  }
  pay(v, lvl, rnd = Math.random) {
    const w = this.w, out = [], rarity = w.st.rarity, all = bankUniques(), left = all.filter(u => !w.ch.found.includes(u.id)), l = left.length ? left : all; if (!v) return out; out.push({ k: 'salt', n: Math.round(v * (6 + lvl * 1.5)) });
    for (let i = 0; i < Math.floor(v / 7); i++) out.push(...rollLoot({ lvl: lvl + 1, rank: 1, rarity, bonus: 40 })); for (let i = 0; i < Math.floor(v / 16); i++) out.push(...rollLoot({ lvl: lvl + 1, rank: 2, rarity: rarity + 40, bonus: 60 })); if (v >= 10) out.push({ k: 'cur', id: 'making', n: 1 + (v / 25 | 0) }, { k: 'cur', id: 'chaos', n: 1 + (v / 30 | 0) }); if (l.length && rnd() < v / 200) out.push({ k: 'item', item: makeItem({ lvl: lvl + 1, rar: 3, unique: l[rnd() * l.length | 0].id }) }); return out;
  }
  // ---------- time ----------
  step(dt) {
    const w = this.w, me = w.me; this.clock += dt * this.fast; this.look(); this.spot(dt);
    if (me.dead && !this.down) { this.down = true; this.work = null; const n = Math.ceil(this.take * .3); if (n) { this.lost += n; w.send(['bk', 's', n]); w.say(`They take ${n} back out of the sack`, 'bad'); } } else if (!me.dead) this.down = false;
    if (this.work) { const q = this.work; if (this.open.has(q.b.i)) this.work = null; else if (dist(me.x, me.y, q.x, q.y) > .45 || me.dash || me.dead) { this.work = null; w.say('You moved', 'bad'); } else { q.t += dt; if (Math.floor(q.t * 2.4) > Math.floor((q.t - dt) * 2.4)) w.fx.push({ t: 'sfx', k: 'drag', x: q.b.x, y: q.b.y }); if (q.t >= q.need) { this.work = null; this.tell(q.b.i); } } }
    if ((this.sent -= dt) <= 0 && this.owed > .4) { this.sent = .25; const n = R(this.owed); this.owed = 0; if (w.owner) this.raise(n, me); else w.send(['bk', 'a', n, R(me.x), R(me.y)]); }
    if (this.phase === 'lock') { this.t = Math.max(0, this.t - dt); if (w.owner) { if ((this.gap -= dt) <= 0 && w.targets().length) { this.gap = 5; const up = [...w.mobs.values()].filter(m => m.add && !m.dead).length, l = w.targets(); if (up < 7 + this.folk * 3) this.guards(l[Math.random() * l.length | 0], 3); } if (this.t <= 0) this.go('shut'); } return; }
    if (w.owner && this.phase === 'in' && (this.calmT -= dt) < 0) { const floor = Math.floor(this.alarm / 25) * 25; this.alarm = Math.max(floor, this.alarm - dt * 2); }
  }
}
