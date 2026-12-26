// Somebody has to tell it. In a yarn one friend may stay out of the fight and be the teller: a quill that flies over the walls,
// and whatever they play lands under it. A drop of ink comes every few seconds. They are marked on frights, which is
// people who nearly went down and did not. With nobody at it, whoever runs the monsters lets the harbour's own teller do it.
import { nameHid } from './hid.js'; import { MONSTERS, mobDmg } from './data.js'; import { rollLoot } from './items.js';
export const INK = 10, DROP = 1.7, NEAR = 4.2, REACH = 20, CROWD = 14, LOW = .4, WELL = .6, DARK = 8, MANY = 3;
export const CARDS = [
  { k: 'few', n: 'A few of them', s: 'Few', ink: 3, t: 'Four of whoever lives here' }, { k: 'big', n: 'A big one', s: 'Big', ink: 5, t: 'One, with a name' },
  { k: 'trap', n: 'A loose board', s: 'Trap', ink: 2, t: 'A red ring, and then the floor goes' }, { k: 'dark', n: 'Lights out', s: 'Dark', ink: 4, t: 'They see a few paces, for eight seconds' },
  { k: 'kind', n: 'A kind word', s: 'Mend', ink: 3, t: 'Everybody near it feels better' }, { k: 'shine', n: 'Something shiny', s: 'Loot', ink: 6, t: `For all of them. ${MANY} in a part` }];
const card = k => CARDS.find(c => c.k === k), dist = (a, b, c, d) => Math.hypot(a - c, b - d), R = v => Math.round(v * 100) / 100, one = l => l[Math.random() * l.length | 0], num = v => Number.isFinite(+v) ? +v : 0;
export const SAID = {
  few: ['And they were not alone.', 'That was when the others came.', 'Now, I said there were some. There were more.', 'You will have noticed the noise by now.', 'I left some people out. Here they are.', 'Nobody had told them it was a quiet bit.'],
  big: ['And then the big one got up.', 'There was one more. There is always one more.', 'This one had a name, which is never good.', 'I was hoping not to have to mention this one.'],
  trap: ['The floor there was never much good.', 'Mind that board.', 'Somebody had been meaning to fix that.', 'It creaked. Then it stopped creaking.'],
  dark: ['And at that moment the lamp went out.', 'It got dark, the way it does in stories.', 'Then they could not see a thing.', 'I will just turn this down a little.'],
  kind: ['But I am not going to end it there.', 'And somebody had left the kettle on.', 'Sit down a second. There.', 'It was not as bad as it looked.'],
  shine: ['And there, on the ground, of all things.', 'Somebody had dropped something.', 'I nearly forgot. There was treasure.', 'It had been there all along, under a leaf.'],
};
const NAMES = ['Big Maud', 'The Landlord', 'Uncle Pilchard', 'Old Trouble', 'The Tall One', 'Somebody\'s Cousin', 'Number Four', 'The Reason', 'Bad Weather', 'Mr. Next'];
export class Teller {
  constructor(y) { this.y = y; this.w = y.w; this.me = !!this.w.telling && this.w.telling.k === y.q.k; this.sum = this.me ? this.w.telling : { f: 0, d: 0 }; this.hold = this.me ? 25 : 0; this.ink = 5; this.frights = 0; this.falls = 0; this.marks = new Map(); this.shines = 0; this.plays = 0; this.dark = 0; this.think = 6; this.calm = 0; this.last = 0; this.took = {}; this.done = false; if (!this.me && !this.w.scratch) this.w.telling = null; }
  /** Whoever is in it, on their feet or not, without the one telling it. */
  heroes() { const { w } = this, l = []; if (!this.me) l.push({ id: w.id, x: w.me.x, y: w.me.y, life: w.me.life / (w.st.maxLife || 1), dead: w.me.dead }); for (const p of w.inZone()) if (!p.tl) l.push(p); return l; }
  /** The person at it, if there is one: true for you. */
  get who() { return this.me || this.w.inZone().find(p => p.tl) || null; }
  fly(dt) {
    const { w } = this, me = w.me, z = w.zone, l = Math.hypot(me.mx, me.my); me.moving = false; if (l > .12) { const v = 9 * dt / Math.max(1, l); me.x += me.mx * v; me.y += me.my * v; me.face = Math.atan2(me.my, me.mx); }
    const h = this.heroes().filter(q => !q.dead).sort((a, b) => dist(a.x, a.y, me.x, me.y) - dist(b.x, b.y, me.x, me.y))[0]; if (h) { const d = dist(h.x, h.y, me.x, me.y); if (d > REACH) { const k = Math.min(1, dt * 4) * (d - REACH) / d; me.x += (h.x - me.x) * k; me.y += (h.y - me.y) * k; } }
    me.x = Math.max(1, Math.min(z.w - 1, me.x)); me.y = Math.max(1, Math.min(z.h - 1, me.y));
  }
  /** Why it cannot be played here just now, or ''. */
  why(k, x, y) {
    const c = card(k), { w } = this, z = w.zone; if (!c || !this.heroes().some(q => !q.dead)) return 'Nobody to tell it to'; if (this.ink < c.ink) return 'Not enough ink yet'; if (k === 'dark' && this.dark > 0) return 'It is dark already'; if (k === 'shine' && this.shines >= MANY) return 'That is all the treasure in this part';
    if (k === 'dark') return ''; const p = z.nearestFree(x, y, .4); if (dist(p.x, p.y, x, y) > 2.5) return 'There is no floor there'; if (k === 'few' || k === 'big') { if (this.heroes().some(q => dist(q.x, q.y, p.x, p.y) < NEAR)) return 'Too close to them. Give them a chance'; let n = 0; for (const m of w.mobs.values()) if (!m.dead && m.awake) n++; if (n > CROWD) return 'There are plenty of them already'; } return '';
  }
  play(k, x, y, text) {
    const { w } = this, no = this.why(k, x, y); if (no) return no; this.ink -= card(k).ink; this.plays++; this.last = w.time; const p = k === 'dark' ? { x, y } : w.zone.nearestFree(x, y, .4); x = R(p.x); y = R(p.y);
    if (k === 'few' || k === 'big') { if (w.owner) this.spawn(k, x, y); else w.send(['yn', '*', 'T', this.y.q.k, k, x, y]); } else if (k === 'trap') w.attack(['a', x, y, 2, 1150, Math.round(mobDmg(w.zone.def.lvl) * 1.9), w.zone.def.lvl, 'phys']); else { w.send(['yn', '*', 'K', this.y.q.k, k, x, y]); this.land(k, x, y); }
    this.tell(text || one(SAID[k])); return '';
  }
  tell(text, own) { const { w } = this; w.send(['yn', '*', 'L', this.y.q.k, text]); w.fx.push({ t: 'told', text, who: this.me ? w.ch.name : this.voice, own }); }
  /** Who is telling it when nobody here is. */
  get voice() { return this.y.part?.w || this.y.y?.n || 'Odile'; }
  /** One of the six buttons. */
  use(slot) { const c = CARDS[slot], { w } = this; if (!c || w.time - (this.pressed ?? -9) < .5) return false; this.pressed = w.time; const no = this.play(c.k, w.me.x, w.me.y); if (no) { w.say(no, 'bad'); w.fx.push({ t: 'sfx', k: 'click' }); } return !no; }
  spawn(k, x, y) {
    const { w } = this, z = w.zone, l = (z.def.mobs || []).filter(t => MONSTERS[t] && !MONSTERS[t].boss), put = (t, px, py, rar, tag) => { const id = w.nextAdd; w.summon(t, px, py, z.def.lvl + 2, rar, tag); const m = w.mobs.get(id); if (m) m.awake = true; w.fx.push({ t: 'ring', x: px, y: py, r: .9, el: 'dark' }); }; if (!l.length) return;
    if (k === 'big') return put(one(l), x, y, 2, `${one(NAMES)}||1`); const t = one(l), a = Math.random() * 6.28; for (let i = 0; i < 4; i++) { const p = z.nearestFree(x + Math.cos(a + i * 1.6) * 1.1, y + Math.sin(a + i * 1.6) * 1.1, .4); put(t, p.x, p.y, 0); }
  }
  land(k, x, y) {
    const { w } = this, me = w.me; if (k === 'dark') { this.dark = DARK; w.fx.push({ t: 'sfx', k: 'curse' }); return; } if (k === 'kind') { w.fx.push({ t: 'ring', x, y, r: 3.2, el: 'heal' }, { t: 'sfx', k: 'gulp', x, y }); if (!this.me && !me.dead && dist(me.x, me.y, x, y) < 3.2) { me.life = Math.min(w.st.maxLife, me.life + w.st.maxLife * .4); me.mana = Math.min(w.st.maxMana, me.mana + w.st.maxMana * .4); } return; }
    if (k === 'shine') { this.shines++; w.fx.push({ t: 'ring', x, y, r: 1.4, el: 'holy' }, { t: 'sfx', k: 'rare', x, y }); if (!this.me) w.drop(rollLoot({ lvl: w.zone.def.lvl, rank: 2, rarity: w.st.rarity + 30, bonus: 0 }).slice(0, 3), x, y); }
  }
  /** From the one telling it, or from whoever runs the monsters when nobody is. Nobody else is believed. */
  heard(p, op, k, x, y) {
    const { w } = this, t = w.time, soon = (id, s) => { if (t - (this.took[id] ?? -99) < s) return true; this.took[id] = t; return false; }; if (!(p.tl || p.ow && !this.who)) return;
    if (op === 'L') { if (typeof k !== 'string' || p.tl && nameHid(p.name) || soon('L', .8)) return; w.fx.push({ t: 'told', text: k.replace(/[<>]/g, '').slice(0, 90), who: p.tl ? p.name : this.voice }); return; }
    x = num(x); y = num(y); if (dist(x, y, p.x, p.y) > 40 && p.tl || x < 0 || y < 0 || x > w.zone.w || y > w.zone.h) return; if (op === 'T' && p.tl && w.owner && (k === 'few' || k === 'big') && !soon('T', 2.5)) this.spawn(k, x, y); else if (op === 'K' && (k === 'dark' || k === 'kind' || k === 'shine') && !soon(k, k === 'shine' ? 5 : 4) && !(k === 'shine' && this.shines >= MANY)) this.land(k, x, y);
  }
  step(dt) {
    const { w } = this; if (this.dark > 0) this.dark -= dt; if (this.hold > 0) { this.hold -= dt; w.me.safe = 2; return; } const l = this.heroes(), up = l.filter(q => !q.dead); this.ink = Math.min(INK, this.ink + dt / DROP * (1 + .2 * Math.max(0, up.length - 1)) * (this.me ? 1 : .5));
    for (const q of l) { const m = this.marks.get(q.id) || { low: false, dead: q.dead }; this.marks.set(q.id, m); if (q.dead && !m.dead) { this.falls++; this.sum.d++; m.low = false; } else if (!q.dead && q.life < LOW) m.low = true; else if (m.low && q.life > WELL && !q.dead) { m.low = false; this.frights++; this.sum.f++; if (this.me) { w.fx.push({ t: 'sfx', k: 'peal' }); w.say(`A fright. ${q.name} will remember that`, 'good'); } } m.dead = q.dead; }
    if (this.me) { w.me.safe = Math.max(w.me.safe, 1); w.me.life = w.st.maxLife; return this.along(l, up); } if (w.owner && !this.who && this.y.y && !this.y.over) this.own(dt, up);
  }
  // The teller goes where they go. With only hired hands in it, it is the teller who turns the page.
  along(l, up) {
    const { w } = this; if (!l.length) { const on = [...w.peers.values()].find(p => p.fresh && !p.tl && (p.zone || '').startsWith('yarn.') && p.zone.split('.')[2] === this.y.q.k && +p.zone.split('.')[3][0] > this.y.q.i); // forwards only: they may still be on their way after you
      if (on) w.enter(on.zone); return; }
    const last = this.y.q.i + 1 >= this.y.q.n; if (this.y.ready && !this.done && up.some(q => dist(q.x, q.y, w.zone.exit.x, w.zone.exit.y) < 2.4) && (last || l.every(q => q.sc))) { this.done = true; w.fx.push({ t: 'yarn', k: 'close' }); }
  }
  // Nobody is at it, so it tells itself: something when it has been quiet, a kindness when it is going badly, the lamp when the boss is half done.
  own(dt, up) {
    const { w } = this, z = w.zone, near = q => [...w.mobs.values()].some(m => !m.dead && m.awake && dist(m.x, m.y, q.x, q.y) < 11), fight = up.some(near); this.calm = fight ? 0 : this.calm + dt; if ((this.think -= dt) > 0 || !up.length || w.time - this.last < 15 || this.plays >= 6) return; this.think = 1;
    const weak = up.reduce((a, b) => a.life < b.life ? a : b), q = one(up), b = this.y.boss, big = b && !b.dead && b.awake; if (dist(q.x, q.y, z.spawn.x, z.spawn.y) < 8) return;
    const spot = (lo, hi) => { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, d = lo + Math.random() * (hi - lo), p = z.nearestFree(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, .4), e = dist(p.x, p.y, q.x, q.y); if (e >= lo - .5 && e <= hi + 1 && z.clear(p.x, p.y, q.x, q.y, .3)) return p; } return null; }, go = (k, p) => p && !this.play(k, p.x, p.y);
    if (weak.life < .3 && this.ink >= 3) return go('kind', weak); if (big) { if (b.hp < .55 && !this.dimmed && this.ink >= 4) { this.dimmed = true; go('dark', q); } return; }
    if (this.calm > 7 && this.ink >= 6 && this.shines < 1 && Math.random() < .5) return go('shine', spot(3, 6)); if (this.calm > 6 && this.ink >= 5 && Math.random() < .3) return go('big', spot(6, 9)); if (this.calm > 4 && this.ink >= 3) return go(Math.random() < .25 ? 'trap' : 'few', spot(5, 9));
  }
}
/** What to call somebody who told one: by frights, and a fall costs one. */
export const markOf = (f, d) => { const n = f - d; return n >= 8 ? 'They will not sleep' : n >= 5 ? 'A proper teller' : n >= 2 ? 'They leaned in' : f ? 'There was one good bit' : d ? 'Everybody drowned. The end' : 'A nice quiet story'; };
