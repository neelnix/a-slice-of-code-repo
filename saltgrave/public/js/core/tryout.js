// "See it done": your own hero, with your own gear and runes, showing one skill to a few salt husks that cannot hurt anybody.
// It is the real thing in a world of its own. Whatever happens in it, nothing comes back out.
import { mound } from './graves.js'; import { steps } from './hands.js'; import { makeItem } from './items.js'; import { CLASSES, SKILLS } from './data.js'; import { loadCharacter } from './character.js'; import { usable } from './stats.js'; import { World } from './world.js'; import { soloRoom } from '../net/transports.js';
export const PACK = 6, GAP = .55, WAVE = 11; // creatures at once, seconds between two goes, and how long one lot lasts
const H = Math.hypot, FAM = { melee: 'cleaver', ranged: 'launcher' };
// Some skills are nothing without another one first: hooks in the floor, a hand of cards, somebody to give orders to.
export const FIRST = { haul: ['castoff', 2], strung: ['castoff', 2], reelin: ['castoff', 1], chum: ['castoff', 1], callit: ['dealt', 5], cutdeck: ['dealt', 4], ante: ['dealt', 3], orders: ['getup', 2], overtime: ['getup', 2], sweep: ['lantern', 1], moths: ['lantern', 1], hush: ['hang', 1], valve: ['clout', 8], brew: ['clout', 3], heaveho: ['peg', 3], hammock: ['ropesend', 3] };
const MOUNDS = new Set(['getup', 'orders', 'overtime', 'disturb', 'foreman', 'shift']);
// How soon it may be done again here, however long you would have to wait outside. Long ones are left to finish.
export const again = sk => sk.great ? 10.5 : sk.exec === 'buff' || sk.exec === 'ante' || sk.exec === 'brew' || sk.exec === 'hammock' || sk.exec === 'tandem' || sk.exec === 'letgo' ? 7 : sk.exec === 'foreman' ? 9 : sk.exec === 'summon' || sk.exec === 'getup' ? 6 : ['spout', 'moths', 'ice', 'tower', 'court', 'opengrave', 'hush', 'radiator'].includes(sk.exec) ? 6 : sk.exec === 'lamp' ? 2.6 : sk.exec === 'bell' ? 3 : sk.exec === 'trap' ? 1.1 : Math.min(3.4, sk.cd || 0);
// What comes first for this one. A Selkie changes skins before every go, so both sides of it are seen in turn.
export const first = sid => FIRST[sid] || (SKILLS[sid].sealDesc ? ['pelt', 1] : null);
const between = sk => sk.exec === 'buff' || sk.exec === 'ante' || sk.exec === 'summon' || sk.tags.includes('travel') || sk.exec === 'song' || sk.exec === 'foreman' || sk.exec === 'court' || sk.exec === 'brew' || sk.exec === 'hammock' || sk.exec === 'tandem' || sk.exec === 'peg' || sk.exec === 'radiator' || sk.exec === 'bothskins'; // something to do meanwhile, so that it can be seen to help
const short = sk => ['nova', 'spin', 'arc', 'hours', 'hush', 'dance', 'brace', 'song', 'great', 'dawn', 'longline', 'bothskins', 'clout', 'valve', 'knockoff', 'fullsteam', 'ropesend', 'boom', 'rigging', 'looper', 'bigkite'].includes(sk.exec) || sk.exec === 'slam';
const reach = sk => sk.exec === 'slam' ? sk.reach + sk.r * .5 : short(sk) ? Math.min(3.4, (sk.r || 2) * .75) : sk.exec === 'bell' ? 2 : 6.5;
// A copy of you that knows the skill, whether or not you do yet. way: 0 as you have it, 1 or 2 for one of its two ways.
export function stand(ch, sid, way = 0) {
  const c = loadCharacter(JSON.parse(JSON.stringify(ch))), sk = SKILLS[sid]; if (!c) return null; c.lvl = Math.max(c.lvl, sk.lvl); c.season = null; c.bag = []; if (c.mate) c.mate.now = null; c.weather = 0; c.run = null; delete c.grudge; delete c.meal;
  if (way) (c.hand ||= {})[sid] = { n: Math.max(c.hand[sid]?.n || 0, steps(sid)[0]), v: way };
  const main = c.bar[0] || CLASSES[c.cls].skills?.[0] || 'swing', q = first(sid)?.[0]; c.bar = sk.great ? [main, q || null, null, null, null, sid] : [main, sid, q || null, null, null, null]; return c;
}
export class Tryout {
  constructor(ch, sid, way = 0) {
    const c = stand(ch, sid, way), w = this.w = new World(c, soloRoom()); this.sid = sid; this.sk = SKILLS[sid]; this.slot = this.sk.great ? 5 : 1; this.pre = first(sid); this.preSlot = this.sk.great ? 1 : 2;
    if (!usable(sid, w.st)) { const fam = this.sk.tags.includes('melee') ? 'melee' : 'ranged'; c.gear.weapon = makeItem({ lvl: Math.max(1, c.lvl - 1), rar: 1, base: FAM[fam], seed: 7 }); w.refresh(); this.lent = fam; if (!usable(c.bar[0], w.st)) c.bar[0] = sid; }
    // The picture stays on the middle of the floor, with you on the left of it.
    w.crewT = 1e9; w.enter('flats'); w.crewT = 1e9; const z = w.zone; for (const m of [...w.mobs.values()]) if (m.id) w.mobs.delete(m.id); else { m.dead = true; m.x = m.y = -99; } z.scenes = []; z.finds = []; z.chests = []; z.shrines = []; w.loose = []; w.ground.length = 0;
    const mid = Tryout.spot(z); z.props = z.props.filter(q => H(q.x - mid.x, q.y - mid.y) > 6); this.home = { x: mid.x - 1.7, y: mid.y + 1.7 }; w.me.x = this.home.x; w.me.y = this.home.y; this.mid = mid; w.focus = { x: mid.x, y: mid.y }; this.t = this.rest = 0; this.waveT = 0; this.done = 0; this.ready = this.pre?.[1] || 0; this.wave(); w.fx.length = 0;
  }
  // The widest open floor there is.
  static spot(z) {
    let b = z.spawn, bv = -1; for (let y = 6; y < z.h - 6; y += 2) for (let x = 6; x < z.w - 6; x += 2) { if (!z.free(x + .5, y + .5, .4)) continue; let v = 0; for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) if (i * i + j * j < 50 && z.free(x + i + .5, y + j + .5, .3)) v++; if (v > bv) { bv = v; b = { x: x + .5, y: y + .5 }; } } return b;
  }
  foes() { return [...this.w.mobs.values()].filter(m => m.show && !m.dead); }
  wave() {
    const w = this.w, me = w.me, a = -.785, at = this.home, d = short(this.sk) ? 3.6 : 4.3, n = w.num(this.sid), main = w.num(w.ch.bar[0]), hit = n.total ? n.avg : main.avg; this.waveT = 0;
    for (const m of [...w.mobs.values()]) if (m.show && m.dead) w.mobs.delete(m.id);
    for (let i = this.foes().length; i < PACK; i++) { const s = (i % 3 - 1) * .33 + (i > 2 ? .16 : 0), D = d + (i / 3 | 0) * 1.1, id = w.nextAdd; w.summon('husk', at.x + Math.cos(a + s) * D, at.y + Math.sin(a + s) * D, w.ch.lvl); const m = w.mobs.get(id); if (!m) continue; m.show = true; m.dmg = m.dmg0 = 0; m.spd *= .55; m.base *= Math.max(1, hit) * (['ship', 'lance', 'riffle'].includes(this.sk.exec) ? .8 : this.sk.great ? ['housewins', 'sweep'].includes(this.sk.exec) ? 1.2 : 2.4 : 3.4) / w.mobMax(m); }
    if (MOUNDS.has(this.sid)) for (let i = 0; i < 4; i++) mound(w, at.x + Math.cos(a + i * .5 - .75) * 3, at.y + Math.sin(a + i * .5 - .75) * 3);
  }
  step(dt) {
    const w = this.w, me = w.me, st = w.st; this.t += dt; this.waveT += dt; me.life = st.maxLife; me.mana = st.maxMana; me.dead = false; w.ground.length = 0; for (const k in me.cds) me.cds[k] = Math.min(me.cds[k], again(SKILLS[k])); me.mx = me.my = 0; const home = H(me.x - this.home.x, me.y - this.home.y);
    let l = this.foes(); if (!l.length || this.waveT > WAVE && l.length < 3 || this.waveT > WAVE * 2) { this.gone = (this.gone || 0) + dt; if (this.gone > (home > 1 ? 1.6 : .7)) { this.gone = 0; this.wave(); l = this.foes(); } }
    const t = l.sort((a, b) => H(a.x - me.x, a.y - me.y) - H(b.x - me.x, b.y - me.y))[0], go = (x, y) => { const d = H(x - me.x, y - me.y) || 1; me.mx = (x - me.x) / d; me.my = (y - me.y) / d; };
    if (!t) { if (home > .5) go(this.home.x, this.home.y); } else if (!me.act) {
      const d = H(t.x - me.x, t.y - me.y), want = reach(this.sk), mid = l.slice(0, 4).reduce((s, m, i, q) => ({ x: s.x + m.x / q.length, y: s.y + m.y / q.length }), { x: 0, y: 0 }), at = short(this.sk) ? t : mid; this.rest -= dt;
      if (home > 4.6) go(this.home.x, this.home.y); else if (d > want) go(t.x, t.y); else if (this.rest <= 0) {
        const trip = this.sk.tags.includes('travel'), aim = trip ? { x: me.x + (mid.x - me.x) * 1.8, y: me.y + (mid.y - me.y) * 1.8 } : at;
        if (this.ready > 0 && !(me.cds[this.pre[0]] > 0)) { if (w.cast(this.preSlot, mid.x, mid.y)) { this.ready--; this.rest = .12; } }
        else if (this.ready <= 0 && !(me.cds[this.sid] > 0) && this.t >= (this.next || 0)) { if (w.cast(this.slot, aim.x, aim.y)) { this.done++; this.next = this.t + again(this.sk); this.rest = GAP; this.ready = this.pre?.[1] || 0; } }
        else if (between(this.sk) && this.sid !== w.ch.bar[0]) { if (w.cast(0, t.x, t.y)) this.rest = .1; }
      }
    }
    w.tick(dt); const dx = me.x - this.mid.x, dy = me.y - this.mid.y, k = Math.max(0, 1 - 2.7 / (H(dx, dy) || 1)); w.focus.x = this.mid.x + dx * k; w.focus.y = this.mid.y + dy * k; // it gives a little when you run off
  }
}
