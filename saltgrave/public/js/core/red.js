// The Red Hour. Every hour, on the hour, the sea in one place goes red: whatever dies there is replaced, everything in it
// leaves red pearls, and pearls open clams. The more you carry off, the sooner it notices, and sends somebody.
// They have hearts on them. Three hearts in the basin, and the one they belong to comes to ask for them back.
// The place is worked out from the clock, so it is the same for everybody who has got equally far.
import { ZONES, ZONE_ORDER, MONSTERS, UNIQUES, CLASSES, mobDmg, mobXp } from './data.js';
import { Rng, dist, randomSeed } from './rng.js';
import { makeItem, rollLoot } from './items.js';
export const RED_AFTER = 3, HEARTS = 3, HOUR = 3600, FULL = 100;
let clock = () => Date.now(); export const setClock = f => { clock = f || (() => Date.now()); };
export const hourNow = () => Math.floor(clock() / 1000 / HOUR), leftNow = () => HOUR - Math.floor(clock() / 1000) % HOUR;
export const redOpen = ch => ch.quests.length >= RED_AFTER;
// The first place in this hour's order that you have already been through.
export function redPlace(ch, h = hourNow()) { return new Rng('red' + h).shuffle(ZONE_ORDER.slice(1)).find(z => ZONE_ORDER.indexOf(z) <= ch.quests.length) || ZONE_ORDER[1]; }
export const redId = (ch, h) => { const z = redPlace(ch, h); return `red.${z}.${String(Math.min(99, Math.max(ZONES[z].lvl, ch.lvl))).padStart(2, '0')}`; };
export function redDef(id) {
  const m = /^red\.([a-z]+)\.(\d\d)$/.exec(id), was = m && ZONES[m[1]], lvl = m && +m[2]; if (!was || !was.boss || ZONE_ORDER.indexOf(m[1]) < 1 || lvl < was.lvl) return null;
  return { ...was, base: m[1], red: true, name: `${was.name}, gone red`, lvl, top: lvl + 1, next: null, prev: 'quay', eff: { hp: 1.1, dmg: 1.2, spd: 1, packs: 1.35, rares: 1.5, bonus: 40 }, blurb: 'It is not blood. It is very small animals, and all of them are hungry.' };
}
// Each clam holds one kind of thing. Everybody opens their own.
export const CLAMS = {
  arms: { name: 'Clam with a blade in it', cost: 60, icon: 'arms' }, coat: { name: 'Clam that swallowed a coat', cost: 60, icon: 'coat' }, trinket: { name: 'Clam with good taste', cost: 80, icon: 'ring' },
  purse: { name: 'Clam that rattles', cost: 45, icon: 'purse' }, old: { name: 'The oldest clam', cost: 240, icon: 'star' },
};
const KINDS = ['arms', 'coat', 'trinket', 'purse', 'arms', 'coat', 'old'], WORTH = [1, 2, 8, 40], HURT = 22;
export const redUniques = () => UNIQUES.filter(u => u.red);
const int = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0));
export function safeRed(v) { if (!v || typeof v !== 'object') return undefined; const o = { h: int(v.h, 1e7), p: int(v.p, 9999), hs: int(v.hs, 99), got: int(v.got, 127) % 127, t: int(v.t, 1e5), best: int(v.best, 1e5), n: int(v.n, 9999), o: int(v.o, 99999), lap: int(v.lap, 20) }; return Object.values(o).some(Boolean) ? o : undefined; }
const R = v => Math.round(v * 100) / 100;
export class RedHour {
  constructor(w) {
    this.w = w; this.h = hourNow(); this.phase = 'on'; this.heat = 0; this.put = 0; this.heap = null; this.due = 3; this.calm = 0; this.asked = {}; this.warned = 9; this.boss = null; this.callT = 0; this.rose = 0;
    const r = w.ch.red ||= { h: 0, p: 0, hs: 0, got: 0, t: 0, best: 0, n: 0, o: 0, lap: 0 }; if (r.h !== this.h) Object.assign(r, { h: this.h, p: 0, hs: 0, got: 0, t: 0, lap: 0 }); this.place();
  }
  get my() { return this.w.ch.red; }
  get left() { return this.phase === 'on' ? Math.max(0, (this.h + 1) * HOUR - Math.floor(clock() / 1000)) : 0; }
  // As far from each other as they will go, each with room to walk round it.
  place() {
    const z = this.w.zone, rng = new Rng(`red:${z.id}:${z.seed}`), reach = z.flood(z.spawn.x, z.spawn.y), spots = [], put = [], blocked = [...z.props, ...z.chests, ...z.shrines, ...z.npcs, ...(z.scenes || []), ...(z.scenes || []).filter(s => s.gx).map(s => ({ x: s.gx, y: s.gy })), ...(z.finds || []), ...(z.smash || []), ...(this.w.loose || []), z.exit, z.spawn, z.vista].filter(Boolean);
    for (let i = 0; i < 1400 && spots.length < 160; i++) { const x = rng.int(1, z.w - 2) + .5, y = rng.int(1, z.h - 2) + .5; if (reach[(x | 0) + (y | 0) * z.w] > 7 && [0, 1, 2, 3, 4, 5, 6, 7, 8].every(i => z.open(x + i % 3 - 1, y + (i / 3 | 0) - 1)) && !blocked.some(p => dist(p.x, p.y, x, y) < (p === z.vista ? 4 : 1.7))) spots.push({ x, y }); }
    const wide = p => { let n = 0; for (let i = 0; i < 12; i++) if (z.free(p.x + Math.cos(i * .5236) * 4, p.y + Math.sin(i * .5236) * 4, .4)) n++; return n; }, far = p => Math.min(...put.map(q => dist(p.x, p.y, q.x, q.y)), dist(p.x, p.y, z.bossAt.x, z.bossAt.y));
    if (!spots.length) spots.push(z.nearestFree(z.spawn.x + 3, z.spawn.y)); const room = spots.filter(p => dist(p.x, p.y, z.bossAt.x, z.bossAt.y) > 11 && reach[(p.x | 0) + (p.y | 0) * z.w] > 14); const basin = (room.length ? room : spots).reduce((a, b) => wide(b) > wide(a) ? b : a); put.push(basin); this.basin = { ...basin };
    this.clams = KINDS.map((k, i) => { const p = spots.reduce((a, b) => far(b) > far(a) ? b : a); put.push(p); return { i, k, x: p.x, y: p.y }; }); z.lights.push({ x: basin.x, y: basin.y, r: 5, k: 'red' }, ...this.clams.map(c => ({ x: c.x, y: c.y, r: 3, k: 'red' })));
  }
  // All seven open, and they shut again with something else in them, for half as much again.
  cost(c) { return Math.round(CLAMS[c.k].cost * (1 + .5 * (this.my.lap || 0))); }
  shut(c) { return !(this.my.got >> c.i & 1); }
  // ---------- what you can press ----------
  near() {
    const { me } = this.w; if (this.phase !== 'on') return null; const r = this.my;
    for (const c of this.clams) if (this.shut(c) && dist(me.x, me.y, c.x, c.y) < 1.8) { const q = CLAMS[c.k]; return { k: 'red', c, short: r.p < this.cost(c), label: r.p < this.cost(c) ? `${q.name}: ${r.p} of ${this.cost(c)} pearls` : `Open it for ${this.cost(c)} pearls` }; }
    if (dist(me.x, me.y, this.basin.x, this.basin.y) < 2.1 && !this.boss) return { k: 'red', basin: true, short: !r.hs, label: this.rose ? 'Something is coming up' : r.hs ? `Put in a heart (${this.put} of ${HEARTS})` : `The basin wants hearts (${this.put} of ${HEARTS})` };
    return null;
  }
  use(n) {
    const w = this.w, r = this.my; if (this.phase !== 'on') return;
    if (n.c) {
      const cost = this.cost(n.c); if (!this.shut(n.c)) return; if (r.p < cost) return w.say(`It stays shut. ${cost - r.p} more red pearls`, 'bad'); r.p -= cost; r.got |= 1 << n.c.i; r.o++; n.c.openT = w.time;
      w.fx.push({ t: 'sfx', k: n.c.k === 'old' ? 'quest' : 'chest', x: n.c.x, y: n.c.y }, { t: 'ring', x: n.c.x, y: n.c.y, r: 1.8, el: 'fire' }, { t: 'save' }); w.drop(this.inside(n.c.k), n.c.x, n.c.y); if (r.got === 127) w.after(4, () => { if (w.red !== this || this.phase !== 'on' || r.got !== 127) return; r.got = 0; r.lap = Math.min(20, (r.lap || 0) + 1); w.say('Every clam has shut again, with something else in it. They ask more now', 'good'); w.fx.push({ t: 'sfx', k: 'peal' }, { t: 'save' }); }); return;
    }
    if (this.boss || this.rose) return; if (!r.hs) return w.say('Whoever it sends after you has one. Gather pearls until it notices', 'bad');
    r.hs--; this.put = Math.min(HEARTS, this.put + 1); w.send(['rd', 'p', this.put]); w.fx.push({ t: 'save' }); this.beat();
  }
  beat() { const w = this.w, b = this.basin; w.fx.push({ t: 'sfx', k: 'curse', x: b.x, y: b.y }, { t: 'ring', x: b.x, y: b.y, r: 1 + this.put, el: 'fire', heavy: true }); if (this.put >= HEARTS && !this.rose) { this.rose = w.time + 2.6; w.say('All three. Something under the basin stands up', 'bad'); w.fx.push({ t: 'shake', v: .7 }); } }
  inside(k, rnd = Math.random) {
    const w = this.w, lvl = w.zone.def.lvl, rarity = w.st.rarity, one = (slot, base) => ({ k: 'item', item: makeItem({ lvl, rar: 2, ...(base ? { base } : { slot }) }) }), pick = l => l[rnd() * l.length | 0], extra = rollLoot({ lvl, rank: 1, rarity, bonus: 40 });
    if (k === 'arms') return [one('weapon', rnd() < .6 ? CLASSES[w.ch.cls].weapon : undefined), one('weapon'), ...extra];
    if (k === 'coat') { const s = ['helm', 'body', 'gloves', 'boots'].sort(() => rnd() - .5); return [one(s[0]), one(s[1]), ...extra]; }
    if (k === 'trinket') return [one('ring'), one(pick(['belt', 'amulet'])), one('ring'), ...extra];
    if (k === 'purse') return [{ k: 'cur', id: 'making', n: 4 }, { k: 'cur', id: 'chaos', n: 3 }, { k: 'cur', id: 'turning', n: 5 }, { k: 'salt', n: 60 + lvl * 28 }, ...extra];
    return [this.prize(.35), ...rollLoot({ lvl, rank: 2, rarity: rarity + 40, bonus: 60 }), ...rollLoot({ lvl, rank: 2, rarity: rarity + 40, bonus: 60 })];
  }
  // Something found nowhere else, sooner if you have none yet; otherwise any unique.
  prize(chance, rnd = Math.random) { const w = this.w, lvl = w.zone.def.lvl, all = redUniques(), left = all.filter(u => !w.ch.found.includes(u.id)), mine = left.length === all.length ? chance * 1.6 : chance; const list = left.length ? left : all; return { k: 'item', item: rnd() < mine ? makeItem({ lvl, unique: list[rnd() * list.length | 0].id, seed: randomSeed() }) : makeItem({ lvl, rar: 3 }) }; }
  // ---------- the dead ----------
  fell(m, by) {
    const w = this.w, me = w.me, r = this.my; if (m === this.boss || m.def.herself) { this.boss = null; this.won(m); return; } if (by === null || me.dead || this.phase !== 'on' || m.def.part || dist(m.x, m.y, me.x, me.y) > HURT) return;
    const n = m.def.hunter ? 25 : m.def.treasure ? 20 : WORTH[m.rar] || 1; this.gain(n); w.fx.push({ t: 'redpearl', x: m.x, y: m.y, n: Math.min(9, n) });
    if (m.def.hunter || m.def.boss && !m.add) { r.hs = Math.min(99, r.hs + 1); w.say(m.def.hunter ? `They had a heart on them that was not theirs. You have ${r.hs}` : `There was a heart in there that was not its own. You have ${r.hs}`, 'good'); w.fx.push({ t: 'sfx', k: 'unique' }, { t: 'save' }); if (!w.ch.tips.basin) { w.ch.tips.basin = 1; w.after(4, () => w.red === this && w.say('Somewhere here is a stone basin. It wants three of those. It is on your map', 'chat')); } }
    else if (this.calm <= w.time && !this.boss) { this.heat += n * 1.15; if (this.heat >= FULL) this.noticed(); }
  }
  gain(n) { const r = this.my; r.p = Math.min(9999, r.p + n); r.t += n; r.best = Math.max(r.best, r.t); }
  won(m) {
    const w = this.w, ch = w.ch, lvl = m.lvl; if (w.me.dead && !w.inZone().length) return; this.my.n++; this.gain(60); w.xp(mobXp(lvl) * 26, lvl); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' });
    w.drop([this.prize(.5), ...rollLoot({ lvl, rank: 3, rarity: w.st.rarity, bonus: 60 }), ...rollLoot({ lvl, rank: 2, rarity: w.st.rarity, bonus: 60 }), { k: 'cur', id: 'making', n: 3 }], m.x, m.y); w.say(ch.red.n === 1 ? 'She sits down in the red and is gone. She will want them back next time' : `Scarlet, ${ch.red.n} times now`, 'good');
  }
  // ---------- being noticed ----------
  noticed() {
    const w = this.w, me = w.me; this.heat = 0; this.calm = w.time + 24; this.callT = w.time; w.say('It has noticed you. Somebody is coming', 'bad'); w.fx.push({ t: 'sfx', k: 'curse' }, { t: 'shake', v: .4 });
    if (w.owner) this.hunt(me.x, me.y); else w.send(['rd', 'h', R(me.x), R(me.y)]);
  }
  ring(x, y, n, from, f) { const z = this.w.zone, turn = Math.random() * 6.283; for (let i = 0; i < n; i++) { let p = null; for (let k = 0; k < 12 && !p; k++) for (let a = turn + i / n * 6.283 + k * 2.4, d = from; d > 1.5 && !p; d -= .7) { const q = { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }; if (z.free(q.x, q.y, .4) && z.sight(x, y, q.x, q.y)) p = q; } f(p || { x, y }, i); } }
  hunt(x, y) {
    const w = this.w, z = w.zone, lvl = z.def.lvl, kinds = z.def.mobs, many = 5 + w.inZone().length * 2, here = () => w.zone === z && w.owner && w.red === this && this.phase === 'on';
    const send = (type, p, rar) => { w.attack(['a', R(p.x), R(p.y), .9, 700, Math.round(mobDmg(lvl) * .6), lvl, 'fire']); w.after(.7, () => here() && w.summon(type, p.x, p.y, lvl, rar)); };
    this.ring(x, y, many, 6, p => send('drip', p, 0)); w.after(2.2, () => here() && this.ring(x, y, 1, 5, p => send('redcoat', p, 2))); w.after(6.5, () => { const who = w.targets(); if (!here() || !who.length) return; const p = who.reduce((a, b) => dist(a.x, a.y, x, y) < dist(b.x, b.y, x, y) ? a : b); this.ring(p.x, p.y, 4, 6, (q, i) => send(i ? 'drip' : kinds[Math.random() * kinds.length | 0], q, i ? 0 : 1)); });
  }
  heard(m, from) {
    const w = this.w; if (m[1] === 'p' && Number.isInteger(m[2])) { this.put = Math.max(this.put, Math.min(HEARTS, m[2])); this.beat(); }
    else if (m[1] === 'h' && w.owner && Number.isFinite(m[2] + m[3]) && w.time - (this.asked[from] ?? -99) > 12) { this.asked[from] = w.time; this.hunt(m[2], m[3]); }
    else if (m[1] === 'r' && w.owner && !this.boss && w.time - (this.calledT ?? -99) > 15) this.call();
  }
  call() { const w = this.w; this.calledT = w.time; this.put = 0; this.rose = 0; w.summon('scarlet', this.basin.x, this.basin.y + .1, w.zone.def.lvl + 1, 3); }
  get state() { return [this.put, this.rose ? 1 : 0]; }
  follow(v) { if (!Array.isArray(v)) return; if (!this.rose && Number.isInteger(v[0])) this.put = Math.max(0, Math.min(HEARTS, v[0])); }
  // ---------- time ----------
  step(dt) {
    const w = this.w, z = w.zone, me = w.me, r = this.my;
    if (me.dead && !this.down) { this.down = true; const n = Math.floor(r.p / 2); this.heat = 0; if (n && this.phase === 'on') { r.p -= n; this.heap = { x: me.x, y: me.y, n: n + (this.heap && dist(this.heap.x, this.heap.y, me.x, me.y) < 3 ? this.heap.n : 0) }; w.say(`${n} of your red pearls are lying where you fell`, 'bad'); } } else if (!me.dead) this.down = false;
    if (this.heap && !me.dead && dist(this.heap.x, this.heap.y, me.x, me.y) < 1.1) { r.p += this.heap.n; w.say(`You have your ${this.heap.n} red pearls back`, 'good'); w.fx.push({ t: 'sfx', k: 'pick' }); this.heap = null; }
    if (this.phase === 'on') {
      const left = this.left; for (const [k, s, t] of [[2, 300, 'Five minutes, and the red goes out'], [1, 60, 'One minute. Spend what you have']]) if (left <= s && this.warned > k) { this.warned = k; if (left > s - 30) w.say(t, 'bad'); }
      if (hourNow() !== this.h) { this.phase = 'over'; r.p = 0; r.hs = 0; this.heap = null; this.heat = 0; w.say('The red goes out with the hour. It is only water now', 'chat'); w.fx.push({ t: 'sfx', k: 'peal' }, { t: 'redout' }, { t: 'save' }); }
    }
    if (this.rose && w.time > this.rose) { this.rose = 0; this.put = 0; if (w.owner) this.call(); else w.after(2.5, () => w.red === this && this.phase === 'on' && !this.boss && w.send(['rd', 'r'])); }
    this.boss = null; for (const m of w.mobs.values()) { if (m.def.herself && !m.dead) this.boss = m; if (m.add && m.dead && w.time - (m.deadT || 0) > 20) w.mobs.delete(m.id); }
    if (!w.owner || this.phase !== 'on' || (this.due -= dt) > 0) return; this.due = 1.6; this.refill();
  }
  // Whoever runs the monsters keeps the place as full as it was, where nobody is looking.
  refill() {
    const w = this.w, z = w.zone, homes = this.homes ||= z.mobs.filter(m => m.id && !m.def?.boss), folk = [w.me, ...w.inZone()], up = [...w.mobs.values()].filter(m => !m.dead && !m.def.boss); let want = Math.min(4, Math.ceil(homes.length * .9) - up.length);
    for (let i = 0; i < 24 && want > 0; i++) { const h = homes[Math.random() * homes.length | 0]; if (folk.some(p => dist(p.x, p.y, h.x, h.y) < 15) || up.some(m => dist(m.x, m.y, h.x, h.y) < 1)) continue; const q = Math.random(); w.summon(h.type, h.x, h.y, z.def.lvl, q < .03 ? 2 : q < .15 ? 1 : 0); const m = w.mobs.get(w.nextAdd - 1); if (m) { m.awake = false; m.st = 0; up.push(m); } want--; }
  }
}
// ---------- what she does ----------
const C = Math.cos, S = Math.sin;
export const RED_MOVES = {
  // Three threads creep out of her toward you, in beads, each a little behind the last.
  threads(m, { p, ang, mad, rng, A }) { const n = mad ? 5 : 3; for (let i = 0; i < n; i++) { let a = ang + (i - (n - 1) / 2) * .62, x = m.x, y = m.y; const bend = (rng() - .5) * .5; for (let j = 0; j < 8; j++) { a += bend * .55; x += C(a) * 1.45; y += S(a) * 1.45; A(x, y, 1, 700 + j * 120, 1.15); } } return 1.5; },
  // She sinks into her skirts, and then they go out: first near her, then everywhere but near her.
  curtsy(m, { mad, A, after }) { const x = m.x, y = m.y, out = ms => { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; A(x + C(a) * 5.6, y + S(a) * 5.6, 1.55, ms, 1.4); } }; A(x, y, 3.7, 1050, 1.6); after(1.15, () => out(950)); if (mad) after(2.2, () => A(x, y, 3.7, 900, 1.5)); return mad ? 3.2 : 2.3; },
  // One, two, three, one, two, three: she is where the last step landed.
  waltz(m, { p, mad, rng, z, A, jump, after }) { const n = mad ? 5 : 3, turn = rng() < .5 ? 1 : -1, a0 = Math.atan2(m.y - p.y, m.x - p.x); for (let i = 0; i < n; i++) after(i * .8, () => { const a = a0 + turn * (i + 1) * 2.094, d = i === n - 1 ? 0 : 2.6, q = z.nearestFree(p.x + C(a) * d, p.y + S(a) * d, .6); A(q.x, q.y, 2.1, 780, 1.35); after(.74, () => jump(q)); }); return n * .8 + .3; },
  // The basin's rim, all round, with the way out moving.
  rim(m, { mad, rng, A, after }) { const x = m.x, y = m.y, a0 = rng() * 6.283, turn = rng() < .5 ? 1 : -1; for (let k = 0; k < (mad ? 4 : 3); k++) after(k * .75, () => { const r = 8.4 - k * 2.1, n = Math.round(r * 2.2), door = a0 + turn * k * 1.1; for (let i = 0; i < n; i++) { const a = door + (i + .5) / n * 6.283; if (Math.abs(Math.atan2(S(a - door), C(a - door))) * r > 1.9) A(x + C(a) * r, y + S(a) * r, 1.35, 950, 1.3); } }); return mad ? 3.4 : 2.7; },
};
export const RED_COOL = { threads: 7, curtsy: 9, waltz: 10, rim: 13 };
export const herself = () => MONSTERS.scarlet;
