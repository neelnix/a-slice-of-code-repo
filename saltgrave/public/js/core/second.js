// Somebody else on the same screen. They are a whole hero with a world of their own, joined to yours through memory instead of the net,
// so everything that works between friends works here, without the wait. What they carry is made for your level each time you go somewhere.
import { MemoryHub, soloRoom } from '../net/transports.js'; import { World } from './world.js'; import { borrow } from './lend.js'; import { SKILLS, SLOTS } from './data.js'; import { itemReq, makeItem } from './items.js';
import { passivePoints } from './character.js'; import { strength } from './advise.js'; import { oneThumb, sips } from './onethumb.js';
export const APART = .9, BACKUP = 7, HOLD = 1.3; // seconds out of the picture before they are fetched; seconds on the floor; how long it takes to get you up
const H = Math.hypot, dist = (a, b) => H(a.x - b.x, a.y - b.y);
// A borrowed hero cut to size: as many levels and points as you have, and gear to match.
export async function guestHero(cls, name, host) { const ch = await borrow(cls, name, host.lvl > 32 ? 2 : 1); if (!ch) return null; ch.full = { tree: ch.tree, bar: ch.bar, gear: ch.gear }; ch.calling0 = ch.calling; return fit(ch, host); }
export function fit(ch, host) {
  const L = host.lvl; ch.lvl = L; ch.xp = 0; ch.quests = [...host.quests]; ch.open = [...host.open]; ch.salt = 0; ch.bag = []; ch.deep = host.deep; ch.mate = { now: null, hired: [] }; ch.one = false; if (L < 15) ch.calling = null; else ch.calling = ch.calling0;
  ch.tree = ch.full.tree.slice(0, Math.max(0, passivePoints({ ...host, tree: [] }))); const own = Object.keys(SKILLS).filter(k => ch.full.bar.includes(k)), spare = ['swing', 'harpoon', 'brine'];
  ch.bar = ch.full.bar.map(k => k && SKILLS[k].lvl <= L ? k : null); if (!ch.bar[0]) ch.bar[0] = own.find(k => SKILLS[k].lvl <= L && !SKILLS[k].tags.includes('travel') && !SKILLS[k].tags.includes('buff')) || spare[0]; ch.gear = {};
  for (const s of SLOTS) { const was = ch.full.gear[s]; if (!was || L < 3 && s !== 'weapon') continue; const rar = L < 6 ? 1 : 2; let best = null, bv = -1; for (let i = 0; i < 5; i++) { const it = makeItem({ lvl: L, rar, base: was.base, seed: L * 131 + i * 7 + s.length * 1009 + s.charCodeAt(0) }); if (itemReq(it) > L) continue; ch.gear[s] = it; const v = strength(ch); if (v > bv) { bv = v; best = it; } } if (best) ch.gear[s] = best; else delete ch.gear[s]; } return ch;
}
// Places for one: they put their feet up until you are back.
export const alone = d => !!(d.fall || d.past || d.yard || d.cellar || d.loft || d.galley || d.arcade || d.derby || d.under || d.slot);
export class Second {
  constructor(a, ch) { this.a = a; this.hub = new MemoryHub(); this.room = a.room = this.hub.join('here'); a.netT = 0; this.b = new World(ch, this.hub.join('here')); this.b.id2 = 1; this.far = this.down = this.up = 0; this.push = { x: 0, y: 0, l: 0 }; this.view = { w: 640, h: 380 }; this.z = 1; this.auto = false; this.out = false; }
  get ok() { return this.a.room === this.room; }
  // One moment for both, after yours has passed. drive(world) is whoever holds the other controls.
  step(dt, drive) {
    const { a, b } = this; if (!this.ok) return false; const me = b.me, z = a.zone; a.netT = Math.min(a.netT, 0); b.netT = 0;
    const out = alone(z.def); if (out !== this.out) { this.out = out; b.hidden = out; b.publish(); a.receive(); } if (out) { a.focus = null; b.fx.length = 0; b.time += dt; return true; }
    if (b.zone.id !== z.id || b.zone.seed !== z.seed) { a.publish(); b.receive(); if (b.peers.get(a.id)?.zone !== z.id) return true; if (b.ch.lvl !== a.ch.lvl) { fit(b.ch, a.ch); b.refresh(); } b.ch.quests = [...a.ch.quests]; if (me.dead) this.rise(1); b.enter(z.id, { near: a.me }); this.beside(); this.far = 0; }
    this.mirror(); me.mx = me.my = 0; if (!me.dead) { drive?.(b); if (this.auto) this.fight(); sips(b, 'all'); } b.tick(dt); this.rules(dt); this.mirror(); this.show(dt);
    for (const f of b.fx) if (f.t === 'num' && !f.me || f.t === 'heal') a.fx.push(f); b.fx.length = 0; this.share(); return true;
  }
  fight() { const { b } = this, me = b.me, n = H(me.mx, me.my), q = oneThumb(b, 'all', { x: n ? me.mx / n : 0, y: n ? me.my / n : 0, l: Math.min(1, n) }); if (!q) return; if (q.step !== undefined) { me.mx = Math.cos(q.step); me.my = Math.sin(q.step); } else b.cast(q.slot, q.x, q.y); }
  // What you see is where things are, for both of you.
  mirror() { const { a, b } = this; if (a.owner && a.zone.id === b.zone.id) for (const m of b.mobs.values()) { const o = a.mobs.get(m.id); if (o && !o.dead && !m.dead) { m.x = m.tx = o.x; m.y = m.ty = o.y; } } }
  show(dt) {
    const { a, b } = this, p = a.peers.get(b.id), me = b.me; if (!p) return; const v = H(me.x - (this.px ?? me.x), me.y - (this.py ?? me.y)); this.px = me.x; this.py = me.y; p.x = p.tx = me.x; p.y = p.ty = me.y; p.face = me.face; p.moving = me.moving; if (v < 1) p.walk = me.walk; if (me.left !== undefined) p.left = me.left; p.life = me.life / b.st.maxLife; p.dead = me.dead;
    // The picture sits between you and opens up a little as you part.
    const dx = me.x - a.me.x, dy = me.y - a.me.y, X = Math.abs(dx - dy) * 32, Y = Math.abs(dx + dy) * 16, need = Math.max((X / 2 + 90) / this.view.w, (Y / 2 + 100) / this.view.h), want = Math.max(.7, Math.min(1, 1 / need)); this.z += (want - this.z) * Math.min(1, dt * 3); this.lost = need > 1 / .7 + .02; a.focus = { x: a.me.x + dx / 2, y: a.me.y + dy / 2, z: this.z }; if (this.lost) a.focus = { x: a.me.x, y: a.me.y, z: this.z };
  }
  beside() { const { a, b } = this, at = a.zone.nearestFree(a.me.x - .8, a.me.y + .8); if (a.zone.sight(a.me.x, a.me.y, at.x, at.y)) Object.assign(b.me, { x: at.x, y: at.y }); else Object.assign(b.me, { x: a.me.x, y: a.me.y }); b.me.dash = b.me.act = null; b.me.safe = Math.max(b.me.safe, .8); this.px = b.me.x; this.py = b.me.y; }
  rise(k) { const { b } = this; Object.assign(b.me, { dead: false, life: b.st.maxLife * k, mana: b.st.maxMana * k, safe: 2, heal: 0 }); this.down = 0; }
  rules(dt) {
    const { a, b } = this, me = b.me; if (a.duel) return; if (me.dead) { this.down += dt; if (this.down > BACKUP && !a.me.dead) { this.rise(.5); this.beside(); a.fx.push({ t: 'ring', x: me.x, y: me.y, r: 1.6, el: 'heal' }); } return; } this.down = 0;
    if (this.lost) { this.far += dt; if (this.far > APART) { a.fx.push({ t: 'pop', x: me.x, y: me.y, el: 'cold', r: 1 }); this.beside(); a.fx.push({ t: 'pop', x: me.x, y: me.y, el: 'cold', r: 1 }); this.far = 0; } } else this.far = 0;
    const pal = b.peers.get(a.id); if (a.me.dead && !a.ch.fallen && pal && dist(me, a.me) < 1.8) { this.up += dt; if (this.up > HOLD) { this.up = 0; b.interact({ k: 'revive', p: pal }); } } else this.up = 0;
  }
  // What they knock loose lies there for you, and the salt they pick up is yours.
  share() { const { a, b } = this; if (b.ground.some(g => g.item && !g.star || g.k === 'salt')) { for (const g of b.ground) if (!g.taken && (g.item && !g.star || g.k === 'salt')) a.ground.push(g); b.ground = b.ground.filter(g => !(g.item && !g.star || g.k === 'salt')); } if (b.ch.salt) { a.ch.salt += b.ch.salt; b.ch.salt = 0; } b.ch.bag.length = 0; }
  leave() { const { a, b } = this; b.room.leave(); if (!this.ok) return; const own = a.owner || a.zone.def.town; a.receive(); a.room = soloRoom(); a.peers.clear(); a.inbox.clear(); a.claims.clear(); a.focus = null; if (own) a.owner = true; else if (!a.owner) a.takeOver(true); }
}
