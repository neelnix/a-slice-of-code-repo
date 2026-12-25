// "Watch one": a small window on the new-character page where the class you picked is out fighting, for real, on their own.
// It is the game itself with a borrowed hero. Nothing in it is kept, it makes no sound, and it stops when you look away.
import { CLASSES } from '../core/data.js'; import { LEND_LVL, LATE_LVL, borrow } from '../core/lend.js'; import { ownWay } from '../core/ownway.js'; import { Tryout } from '../core/tryout.js'; import { SKILLS } from '../core/data.js'; import { World } from '../core/world.js'; import { soloRoom } from '../net/transports.js'; import { Renderer } from '../render/renderer.js';
// Where each of them looks their best: early enough that they are winning.
export const PLACES = { breaker: ['foundry', 'raft'], harpooner: ['shelf', 'post'], tidecaller: ['glass', 'spring'], lamplighter: ['crypt', 'orchard'], bellringer: ['chapel', 'farquay'], longliner: ['wreck', 'reeds'], dredger: ['flats', 'orchard'], selkie: ['brink', 'raft'], sharp: ['throne', 'pier'], fitter: ['works', 'foundry'], rigger: ['wreck', 'raft'], kiter: ['flats', 'raft'] };
// Puts the hero where something is about to happen: beside the largest crowd that can be walked to.
export function crowd(w) {
  const z = w.zone, f = z.flood(w.me.x, w.me.y), at = q => f[(q.x | 0) + (q.y | 0) * z.w], ms = [...w.mobs.values()].filter(m => !m.dead && !m.def.boss && m.id && at(m) > 0); let best = null, bn = 0;
  for (const m of ms) { const n = ms.filter(o => Math.hypot(o.x - m.x, o.y - m.y) < 4.5).length; if (n > bn && n < 13) { bn = n; best = m; } } if (!best) return; let p = null, pd = 1e9;
  for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const q = { x: (best.x | 0) + x + .5, y: (best.y | 0) + y + .5 }, d = Math.hypot(q.x - best.x, q.y - best.y), v = at(q); if (d < 5 || d > 7 || !(v > 0) || !z.free(q.x, q.y) || !z.sight(q.x, q.y, best.x, best.y)) continue; const s = Math.abs(d - 5.5) - (q.x < best.x && q.y > best.y ? 1 : 0); if (s < pd) { pd = s; p = q; } }
  if (p) { w.me.x = p.x; w.me.y = p.y; }
}
export class Stage {
  constructor(id = 'stage') { this.id = id; this.el = null; this.world = null; this.want = ''; this.off = false; }
  build() {
    this.el = document.createElement('div'); this.el.id = this.id; this.el.className = 'stage'; this.el.innerHTML = '<canvas aria-hidden="true"></canvas><p></p><button type="button" aria-pressed="false">Pause</button>'; this.cv = this.el.firstChild; this.say = this.el.querySelector('p'); this.btn = this.el.lastChild;
    this.btn.onclick = () => { this.off = !this.off; this.label(); };
  }
  label() { this.btn.textContent = this.off ? 'Play' : 'Pause'; }
  // Called whenever the page is drawn anew. late is true for the hero who has been through six acts.
  show(at, cls, late, set) {
    if (!this.el) { this.build(); this.off = !!set.calm || matchMedia('(prefers-reduced-motion: reduce)').matches; this.label(); } at.replaceWith(this.el); const want = cls + (late ? 2 : 1); this.set = set; if (this.r && this.r.W !== (this.cv.clientWidth || this.r.W)) this.r.resize(); if (want === this.want) return; this.want = want; this.world = null; this.el.classList.remove('on');
    this.say.textContent = `A ${CLASSES[cls].name} at level ${late ? LATE_LVL : LEND_LVL}`; clearTimeout(this.soon);
    this.soon = setTimeout(async () => { const ch = await borrow(cls, '', late ? 2 : 1).catch(() => null); if (!ch || this.want !== want || !this.el.isConnected) return; this.start(ch, PLACES[cls][late ? 1 : 0]); }, this.r ? 60 : 500);
  }
  start(ch, place) {
    const w = new World(ch, soloRoom()); w.crewT = 1e9; w.ownFree = true; ch.weather = 0; w.enter(place); w.me.flask = w.me.flask.map(() => 3); crowd(w); w.fx.length = 0; this.open(w);
  }
  open(w) {
    this.age = this.idle = 0; if (!this.r) { this.r = new Renderer(this.cv); this.r.pace.step = () => false; } else this.r.reset(); this.r.settings({ ...this.set, picture: this.set.picture === 'save' ? 'save' : 'auto', big: false }); this.r.resize(); this.world = w; this.first = 3;
  }
  // One picture. Quiet for long, drowned or finished: somewhere else in the same place.
  frame(dt) {
    const w = this.world; if (!w || !this.el.isConnected || this.off && !this.first || document.hidden) return; const box = this.cv.getBoundingClientRect(); if (box.bottom < 0 || box.top > innerHeight) return;
    // Too much for this phone: simpler first, then a still picture. The page comes before the show.
    if (this.age > 1) { this.lag = (this.lag || 0) * .96 + (dt > .06 ? .04 : 0); if (this.lag > .6) { this.lag = 0; if (this.r.pace.level < 3) { this.r.pace.level = 3; this.r.resize(); } else { this.off = true; this.label(); return; } } }
    if (this.first) { this.first--; if (!this.first) this.el.classList.add('on'); } this.age += dt; const q = this.turn(w, dt); for (const f of w.fx.splice(0)) this.r.handle(f, w); w.bubbles.clear(); this.r.draw(w, dt); this.after(w, dt, q);
  }
  turn(w, dt) { const q = ownWay(w, dt); if (q?.use && q.use.k !== 'exit') w.interact(q.use); w.tick(dt); return q; }
  after(w, dt, q) {
    this.idle = w.own?.to?.k === 'foe' ? 0 : this.idle + dt; if (q?.stop || q?.use?.k === 'exit' || this.age > 100) { const c = w.ch; this.start(c, w.zone.id); } else if (this.idle > 2.2) { this.idle = 0; crowd(w); this.r.snap = true; }
  }
  stop() { clearTimeout(this.soon); this.want = ''; this.world = null; if (this.r) { this.r.reset(); this.cv.width = this.cv.height = 1; this.r = null; this.el.remove(); this.el = null; } }
}
// "See it done", on the Skills page: the skill you are looking at, done by you. One hand on the world, one on the page.
export class Trial extends Stage {
  constructor() { super('trial'); this.way = 0; }
  show(at, ch, sid, set) {
    if (!this.el) { this.build(); this.off = !!set.calm || matchMedia('(prefers-reduced-motion: reduce)').matches; this.label(); } at.replaceWith(this.el); this.set = set; if (this.r && this.r.W !== (this.cv.clientWidth || this.r.W)) this.r.resize();
    const want = JSON.stringify([sid, this.way, ch.lvl, ch.sockets[sid], ch.hand?.[sid]?.v, ch.gear.weapon?.id, ch.tree.length, ch.runes]); if (want === this.want) return; const same = this.sid === sid; this.want = want; this.sid = sid; if (!same) this.el.classList.remove('on'); this.world = null; clearTimeout(this.soon);
    this.soon = setTimeout(() => { if (this.want !== want || !this.el?.isConnected) return; this.demo = new Tryout(ch, sid, this.way); this.say.textContent = ch.lvl < SKILLS[sid].lvl ? `At level ${SKILLS[sid].lvl}` : this.demo.lent ? `With a ${this.demo.lent === 'melee' ? 'cleaver' : 'launcher'}` : ''; this.world = this.demo.w; this.open(this.world); }, 90);
  }
  turn(w, dt) { this.demo.step(dt); }
  after() {}
  stop() { super.stop(); this.demo = null; this.sid = null; this.way = 0; }
}
