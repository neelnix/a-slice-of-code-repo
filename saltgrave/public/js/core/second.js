// Somebody else on the same screen. They are a whole hero with a world of their own, joined to yours through memory instead of the net,
// so everything that works between friends works here, without the wait. What they carry is made for your level each time you go somewhere.
import { MemoryHub, soloRoom } from '../net/transports.js'; import { World } from './world.js'; import { borrow } from './lend.js'; import { SKILLS, SLOTS } from './data.js'; import { itemReq, makeItem, uniqueById } from './items.js';
import { passivePoints } from './character.js'; import { strength } from './advise.js'; import { oneThumb, sips } from './onethumb.js';
export const TOWED = .55, APART = .9, BACKUP = 7, HOLD = 1.3; // seconds out of the picture before they are fetched; seconds on the floor; how long it takes to get you up
const H = Math.hypot, dist = (a, b) => H(a.x - b.x, a.y - b.y);
// A borrowed hero cut to size: as many levels and points as you have, and gear to match.
export async function guestHero(cls, name, host) { const ch = await borrow(cls, name, host.lvl > 32 ? 2 : 1); if (!ch) return null; ch.full = { tree: ch.tree, bar: ch.bar, gear: ch.gear }; ch.calling0 = ch.calling; return fit(ch, host); }
/** Somebody who came with things of their own keeps what they could wear at this level. A unique grows with them. */
export function asWorn(it, L) { if (it.rar === 3 && it.u) { const u = uniqueById[it.u]; if (!u || u.lvl > L) return null; const q = { ...it, lvl: Math.max(u.lvl, L) }; return itemReq(q) <= L ? q : null; } return itemReq(it) <= L && it.lvl <= L + 3 && it.lvl >= L - 8 ? it : null; }
export function fit(ch, host) {
  const L = host.lvl; ch.lvl = L; ch.xp = 0; ch.quests = [...host.quests]; ch.open = [...host.open]; ch.salt = 0; ch.bag = []; ch.deep = host.deep; ch.mate = { now: null, hired: [] }; ch.one = false; if (L < 15) ch.calling = null; else ch.calling = ch.calling0;
  ch.tree = ch.full.tree.slice(0, Math.max(0, passivePoints({ ...host, tree: [] }))); const own = Object.keys(SKILLS).filter(k => ch.full.bar.includes(k)), spare = ['swing', 'harpoon', 'brine'];
  ch.bar = ch.full.bar.map(k => k && SKILLS[k].lvl <= L ? k : null); if (!ch.bar[0]) ch.bar[0] = own.find(k => SKILLS[k].lvl <= L && !SKILLS[k].tags.includes('travel') && !SKILLS[k].tags.includes('buff')) || spare[0]; ch.gear = {};
  for (const s of SLOTS) { const was = ch.full.gear[s]; if (!was || L < 3 && s !== 'weapon') continue; const own = ch.full.worn && asWorn(was, L); if (own) { ch.gear[s] = own; continue; } const rar = L < 6 ? 1 : 2; let best = null, bv = -1; for (let i = 0; i < 5; i++) { const it = makeItem({ lvl: L, rar, base: was.base, seed: L * 131 + i * 7 + s.length * 1009 + s.charCodeAt(0) }); if (itemReq(it) > L) continue; ch.gear[s] = it; const v = strength(ch); if (v > bv) { bv = v; best = it; } } if (best) ch.gear[s] = best; else delete ch.gear[s]; } return ch;
}
// Places for one: they put their feet up until you are back.
export const alone = d => !!(d.past || d.yard || d.cellar || d.loft || d.galley || d.arcade || d.under || d.tug !== undefined || d.villain || d.hide || d.leak || d.chase);
export class Second {
  constructor(a, ch) { this.a = a; this.hub = new MemoryHub(); this.room = a.room = this.hub.join('here'); a.netT = 0; this.b = new World(ch, this.hub.join('here')); this.b.id2 = 1; /* a guest: nothing is their first time */ a.pal = this.b; this.far = this.down = this.up = 0; this.push = { x: 0, y: 0, l: 0 }; this.view = { w: 640, h: 380 }; this.z = 1; this.auto = false; this.out = false; }
  get ok() { return this.a.room === this.room; }
  // One moment for both, after yours has passed. drive(world) is whoever holds the other controls.
  step(dt, drive) {
    const { a, b } = this; if (!this.ok) return false; const me = b.me, z = a.zone; a.netT = Math.min(a.netT, 0); b.netT = 0;
    const out = alone(z.def); if (out !== this.out) { this.out = out; b.hidden = out; b.publish(); a.receive(); } if (out) { a.focus = null; b.fx.length = 0; b.time += dt; return true; }
    if (b.zone.id !== z.id || b.zone.seed !== z.seed) { a.publish(); b.receive(); if (b.peers.get(a.id)?.zone !== z.id) return true; if (b.ch.lvl !== a.ch.lvl) { fit(b.ch, a.ch); b.refresh(); } b.ch.quests = [...a.ch.quests]; if (me.dead && !z.def.fall) this.rise(1); if (b.ch.run && b.ch.run.s !== z.def.fall?.s && z.def.fall) delete b.ch.run; b.enter(z.id, { near: a.me }); this.beside(); this.far = 0; }
    this.mirror(); me.mx = me.my = 0; if (!me.dead) { drive?.(b); if (this.auto) this.fight(); sips(b, 'all'); } b.tick(dt); this.rules(dt); this.mirror(); this.show(dt);
    for (const f of b.fx) if (f.t === 'num' && !f.me || f.t === 'heal') a.fx.push(f); b.fx.length = 0; if (b.fall) b.ch.salt = 0; this.share(); return true;
  }
  fight() { const { b } = this, me = b.me, n = H(me.mx, me.my), q = oneThumb(b, 'all', { x: n ? me.mx / n : 0, y: n ? me.my / n : 0, l: Math.min(1, n) }); if (!q) return; if (q.step !== undefined) { me.mx = Math.cos(q.step); me.my = Math.sin(q.step); } else b.cast(q.slot, q.x, q.y); }
  // What you see is where things are, for both of you.
  mirror() { const { a, b } = this; if (a.owner && a.zone.id === b.zone.id) for (const m of b.mobs.values()) { const o = a.mobs.get(m.id); if (o && !o.dead && !m.dead) { m.x = m.tx = o.x; m.y = m.ty = o.y; } } }
  show(dt) {
    const { a, b } = this, p = a.peers.get(b.id), me = b.me; if (!p) return; const v = H(me.x - (this.px ?? me.x), me.y - (this.py ?? me.y)); this.px = me.x; this.py = me.y; p.x = p.tx = me.x; p.y = p.ty = me.y; p.face = me.face; p.moving = me.moving; if (v < 1) p.walk = me.walk; if (me.left !== undefined) p.left = me.left; p.life = me.life / b.st.maxLife; p.dead = me.dead;
    // The picture sits between you and opens up a little as you part.
    a.pals = a.derby && b.derby ? [[a.me, a.derby.me.item], [me, b.derby.me.item]] : null;
    // At football the ball has to be in it too, and in a race it looks a little way ahead.
    const D = a.derby, in2 = [a.me, me], race = !!D && D.phase === 'race'; if (race && !!D.me.done !== !!b.derby?.me.done) in2.splice(D.me.done ? 0 : 1, 1); const pts = in2.map(q => [(q.x - q.y) * 32, (q.x + q.y) * 16]), spread = l => { const X = l.map(q => q[0]), Y = l.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); return { X: (x0 + x1) / 2, Y: (y0 + y1) / 2, need: Math.max(((x1 - x0) / 2 + 90) / this.view.w, ((y1 - y0) / 2 + (race ? 70 : 100)) / this.view.h) }; };
    if (a.games) pts.push([0, a.zone.bossAt.x * 32 - 20]); // the raft itself, so that both can see where to go
    const least = D ? .66 : a.duel ? .46 : a.games ? .5 : .7, most = a.games ? .66 : D || a.ball ? .86 : 1; let at = spread(pts); this.lost = at.need > 1 / least + .02; if (a.ball && !this.lost) { const q = a.ball.spot(), all = spread([...pts, [(q.x - q.y) * 32, (q.x + q.y) * 16]]); if (all.need <= 1 / least) at = all; } if (this.lost && !race) at = spread(pts.slice(0, 1)); const want = Math.max(least, Math.min(most, 1 / at.need)); this.z += (want - this.z) * Math.min(1, dt * 3);
    let { X, Y } = at; if (race) { const on = [D, b.derby].filter(q => q && !q.me.done).sort((p, q) => q.me.prog - p.me.prog)[0] || D; X += (on.me.vx - on.me.vy) * 32 * .22; Y += (on.me.vx + on.me.vy) * 16 * .26; const k = Math.min(1, dt * 7); X = this.cam ? this.cam.X + (X - this.cam.X) * k : X; Y = this.cam ? this.cam.Y + (Y - this.cam.Y) * k : Y; this.cam = { X, Y }; } else this.cam = null; a.focus = { x: (X / 32 + Y / 16) / 2, y: (Y / 16 - X / 32) / 2, z: this.z };
  }
  beside() { const { a, b } = this, at = a.zone.nearestFree(a.me.x - .8, a.me.y + .8); if (a.zone.sight(a.me.x, a.me.y, at.x, at.y)) Object.assign(b.me, { x: at.x, y: at.y }); else Object.assign(b.me, { x: a.me.x, y: a.me.y }); b.me.dash = b.me.act = null; b.me.safe = Math.max(b.me.safe, .8); this.px = b.me.x; this.py = b.me.y; }
  rise(k) { const { b } = this; Object.assign(b.me, { dead: false, life: b.st.maxLife * k, mana: b.st.maxMana * k, safe: 2, heal: 0 }); this.down = 0; }
  rules(dt) {
    const { a, b } = this, me = b.me; if (a.duel) return; if (a.derby) return this.tow(dt); if (me.dead && a.fall) { this.down = this.up = 0; return; } if (me.dead) { this.down += dt; if (this.down > BACKUP && !a.me.dead) { this.rise(.5); this.beside(); a.fx.push({ t: 'ring', x: me.x, y: me.y, r: 1.6, el: 'heal' }); } return; } this.down = 0;
    if (this.lost) { this.far += dt; if (this.far > APART) { a.fx.push({ t: 'pop', x: me.x, y: me.y, el: 'cold', r: 1 }); this.beside(); a.fx.push({ t: 'pop', x: me.x, y: me.y, el: 'cold', r: 1 }); this.far = 0; } } else this.far = 0;
    const pal = b.peers.get(a.id); if (a.me.dead && !a.ch.fallen && pal && dist(me, a.me) < 1.8) { this.up += dt; if (this.up > HOLD) { this.up = 0; b.interact({ k: 'revive', p: pal }); } } else this.up = 0;
  }
  // In a race whoever drops out of the picture is set down behind the other, and the one in front scores a point for it.
  tow(dt) {
    const { a, b } = this, D = a.derby, E = b.derby; if (!E || D.phase !== 'race' || D.out || E.out || D.race !== E.race) { if (D.phase === 'count') this.points = [0, 0]; this.far = 0; return; } this.points ||= [0, 0]; if (D.me.done || E.me.done || !this.lost) { this.far = 0; return; }
    this.far += dt; if (this.far < TOWED) return; this.far = 0; const first = D.me.prog >= E.me.prog, [F, B] = first ? [D, E] : [E, D], T = D.track, p = F.me, i = (p.i - 7 + T.N) % T.N, q = T.P[i], m = B.w.me; for (const k of [0, 1]) a.fx.push({ t: 'pop', x: k ? q.x : m.x, y: k ? q.y : m.y, el: 'cold', r: 1 });
    Object.assign(m, { x: q.x, y: q.y }); const v = Math.hypot(p.vx, p.vy) * .85; Object.assign(B.me, { i, lap: p.lap - (i > p.i ? 1 : 0), vx: q.tx * v, vy: q.ty * v, spin: 0, brine: 0, draft: 0, boost: .5, face: Math.atan2(q.ty, q.tx) }); B.me.prog = B.me.lap + i / T.N; B.lapSaid = Math.max(B.lapSaid ?? 0, B.me.lap); if (B === E) { this.px = m.x; this.py = m.y; } this.points[first ? 0 : 1]++; a.say(`${F.w.ch.name} leaves ${B.w.ch.name} behind`, first ? 'good' : 'bad'); a.fx.push({ t: 'sfx', k: 'dash' });
  }
  // What they knock loose lies there for you, and the salt they pick up is yours.
  share() { const { a, b } = this; if (b.ground.some(g => g.item && !g.star || g.k === 'salt')) { for (const g of b.ground) if (!g.taken && (g.item && !g.star || g.k === 'salt')) a.ground.push(g); b.ground = b.ground.filter(g => !(g.item && !g.star || g.k === 'salt')); } if (b.ch.salt) { a.ch.salt += b.ch.salt; b.ch.salt = 0; } b.ch.bag.length = 0; }
  leave() { const { a, b } = this; b.room.leave(); if (!this.ok) return; const own = a.owner || a.zone.def.town; a.receive(); a.room = soloRoom(); a.peers.clear(); a.inbox.clear(); a.claims.clear(); a.focus = a.pals = a.pal = null; if (own) a.owner = true; else if (!a.owner) a.takeOver(true); }
}
