// Two great skills at once. When somebody beside you uses theirs, yours is lit for three seconds; use it in time and the two become one bigger thing.
// There are five kinds of great skill, so fifteen things they can become. Whoever comes second aims it, works out what it hits, and tells the rest, who see the same.
import { SKILLS } from './data.js'; import { dist } from './rng.js'; import { rollLoot } from './items.js';
export const KINDS = { heavy: 'something falls', line: 'something is pulled tight', tide: 'the sea comes', light: 'something burns', crowd: 'there are suddenly more of you' };
const KIND = { ship: 'heavy', greatbell: 'heavy', bigone: 'heavy', longshot: 'line', longline: 'line', rigging: 'line', spring: 'tide', bothskins: 'tide', daybreak: 'light', fullsteam: 'light', shift: 'crowd', housewins: 'crowd' }, ORDER = Object.keys(KINDS);
export const kindOf = sid => Object.hasOwn(KIND, sid) ? KIND[sid] : null, keyOf = (a, b) => ORDER.indexOf(a) <= ORDER.indexOf(b) ? `${a}.${b}` : `${b}.${a}`;
/** Who has a great skill of this kind. */
export const whoHas = kind => Object.keys(KIND).filter(s => KIND[s] === kind).map(s => SKILLS[s].great);
const D = (name, el, text) => ({ name, el, text });
export const DUETS = {
  'heavy.heavy': D('Twice as heavy', 'phys', 'One thing comes down, and before anybody has got up, so does the other'),
  'heavy.line': D('Dropped anchor', 'phys', 'Everybody within ten paces is dragged to one spot, and then the anchor lands on it'),
  'heavy.tide': D('The ship comes in', 'cold', 'It lands, and the water it lands in goes out in all directions'),
  'heavy.light': D('The burning ship', 'fire', 'It comes down alight and goes on burning for six seconds'),
  'heavy.crowd': D('The whole fleet', 'phys', 'Eight small ones, one after another, wherever there is somebody to land on'),
  'line.line': D('Drawn tight', 'phys', 'Everybody near is tied to everybody else, and then somebody pulls'),
  'line.tide': D('The long undertow', 'cold', 'A hole in the water that turns for four seconds and lets nobody out'),
  'line.light': D('Lit fuses', 'fire', 'A fuse runs to each of them, up to twelve, and you know what is at the end of a fuse'),
  'line.crowd': D('Everybody on the rope', 'storm', 'Lightning goes down the rope and through everybody holding it, four times'),
  'tide.tide': D('The sea comes back', 'cold', 'Three walls of water, the whole way round'),
  'tide.light': D('Steam', 'fire', 'A bank of it, for six seconds. It scalds them and does you a power of good'),
  'tide.crowd': D('All hands lost', 'cold', 'Everybody who ever went down off this coast walks through, once, on their way home'),
  'light.light': D('Broad day', 'fire', 'It is noon for five seconds. Friends get four tenths of their life back at once'),
  'light.crowd': D('Fireworks', 'fire', 'Fourteen rockets, and every one of them has somebody in mind'),
  'crowd.crowd': D('Twice as many', 'phys', 'For eight seconds you and your friends do 40% more damage and are a good deal quicker'),
};
export const DUET_KEYS = Object.keys(DUETS), WINDOW = 3, FAR = 16, COUNT = 9; // COUNT: how many seconds of the second one's main attack it is worth
export const safeDuets = v => { if (!v || typeof v !== 'object') return undefined; const n = Math.max(0, Math.min(1e6, Math.floor(+v.n) || 0)), k = [...new Set(Array.isArray(v.k) ? v.k : [])].filter(q => typeof q === 'string' && Object.hasOwn(DUETS, q)); return n || k.length ? { n: Math.max(n, k.length), k } : undefined; };
/** What your great skill makes with each of the five kinds. */
export const mine = cls => { const k = KIND[Object.keys(KIND).find(s => SKILLS[s].great === cls)]; return ORDER.map(o => { const key = keyOf(k, o); return { key, ...DUETS[key], with: whoHas(o) }; }); };
/** For the others to see beside your name. */
export const greatReady = w => { const s = w.body.bar[5]; return !!s && !w.me.dead && !(w.me.cds[s] > 0); };
const R = v => Math.round(v * 100) / 100, ok = v => typeof v === 'number' && Number.isFinite(v);
export class Duet {
  constructor(w) { this.w = w; this.call = null; this.own = null; }
  /** Somebody beside you has just used theirs, and there is still time. */
  get open() { const { w } = this, c = this.call; if (!c || w.time - c.at > WINDOW || w.duel) return null; const p = w.peers.get(c.id); return p && p.zone === w.zone.id && !p.dead && dist(p.x, p.y, w.me.x, w.me.y) < FAR ? c : null; }
  /** Open, and yours is ready: what the button is lit for. */
  get lit() { const c = this.open, { w } = this, sid = w.body.bar[5]; return c && sid && kindOf(sid) && !w.me.dead && !(w.me.cds[sid] > 0) ? { ...DUETS[keyOf(c.kind, kindOf(sid))], who: c.name, left: 1 - (w.time - c.at) / WINDOW } : null; }
  /** Just after one, the echoes of the two that made it do not begin another. */
  get tired() { return this.w.time - (this.last ?? -99) < 8; }
  /** Yours went off. */
  cast(sid, x, y) { const kind = kindOf(sid), { w } = this; if (!kind || w.duel || this.tired) return; const c = this.open; if (c) return this.make(c, kind, x, y); this.own = { kind, x, y, at: w.time }; }
  make(c, kind, x, y) { const { w } = this, key = keyOf(c.kind, kind), seed = Math.random() * 1e6 | 0; this.call = this.own = null; this.last = w.time; w.send(['dt', DUET_KEYS.indexOf(key), R(x), R(y), c.id, seed]); this.count(key, x, y, c.name); this.play(key, x, y, seed, true); }
  /** Theirs went off. If yours did in the same blink neither of you knew, so the one whose name comes first makes it. */
  heard(p, sid) { const { w } = this, kind = kindOf(sid); if (!kind || w.duel || this.tired) return; const o = this.own; if (o && w.time - o.at < .4 && dist(p.x, p.y, w.me.x, w.me.y) < FAR) { this.own = null; if (w.id < p.id) this.make({ id: p.id, kind, name: p.name }, o.kind, o.x, o.y); return; } this.call = { id: p.id, name: p.name, kind, at: w.time }; if (this.lit) w.fx.push({ t: 'sfx', k: 'ping' }); }
  /** Two others, or somebody and you. */
  told(p, m) { const { w } = this, key = Number.isInteger(m[1]) && DUET_KEYS[m[1]]; if (!key || !ok(m[2]) || !ok(m[3]) || dist(m[2], m[3], p.x, p.y) > 40 || w.time - (p.duetAt ?? -99) < 5) return; p.duetAt = w.time; this.call = null; if (m[4] === w.id) this.last = w.time; if (m[4] === w.id) { this.own = null; this.count(key, m[2], m[3], p.name); } const go = () => this.play(key, m[2], m[3], (ok(m[5]) ? m[5] : 0) | 0, false); m[4] === w.id ? go() : w.asPal(go); }
  count(key, x, y, who) { const { w } = this, { ch } = w, d = ch.duets ||= { n: 0, k: [] }; d.n++; if (!d.k.includes(key)) { d.k.push(key); w.drop([...rollLoot({ lvl: Math.max(1, w.zone.def.lvl || ch.lvl), rank: 2, rarity: w.st.rarity, bonus: 60 }), { k: 'salt', n: 40 + ch.lvl * 6 }], w.me.x, w.me.y); w.after(1.6, () => w.say(`${DUETS[key].name}, with ${who}. ${d.k.length} of ${DUET_KEYS.length} found`, 'good')); } w.fx.push({ t: 'save' }); }
  play(key, x, y, seed, own) {
    const { w } = this, d = DUETS[key], b = own ? w.num(w.body.bar[0] || 'swing') : null, P = own ? (b.dps || 1) * COUNT : 0, el = d.el, z = w.zone, here = () => w.zone === z, rnd = i => { const v = Math.sin(seed * .37 + i * 12.9898) * 43758.5453; return v - Math.floor(v); };
    const hit = (m, k, o) => { if (P) w.hit(m, { dmg: { phys: 0, fire: 0, cold: 0, storm: 0, [o?.el || el]: P * k }, total: P * k, crit: 0, critMult: 1, el: o?.el || el, ailment: 1, bare: true }, { fx: x, fy: y, ...o }); }, all = r => w.near(x, y, r).filter(m => !m.def.straw), after = (t, f) => w.after(t, () => { if (here()) f(); });
    const field = (dur, r, more) => w.fields.push({ k: 'duet', d: key, x, y, r, t: 0, dur, el, seed, ...more }), fx = (...l) => w.fx.push(...l), thud = (X, Y, r, e = el) => fx({ t: 'ring', x: X, y: Y, r, el: e, heavy: true }, { t: 'boom', x: X, y: Y, r: r * .8, el: e }, { t: 'shake', v: .6 }, { t: 'sfx', k: 'slam', x: X, y: Y });
    fx({ t: 'word', x, y: y - .6, v: `${d.name}!`, el, both: true }, { t: 'ring', x, y, r: 3.4, el, slow: true }, { t: 'sfx', k: 'unique' });
    const drop = (at, X, Y, r, k, o) => { w.marks.push({ k: 'ship', x: X, y: Y, r, t: 0, dur: at, el, a: 0 }); after(at, () => { thud(X, Y, r); if (own) for (const m of w.near(X, Y, r)) hit(m, k, { knock: 1.2, ...o, fx: X, fy: Y }); }); };
    switch (key) {
      case 'heavy.heavy': drop(.8, x, y, 6, .55, { pin: true, knock: 0 }); after(.55, () => drop(.8, x + .6, y - .6, 6, .6, { pin: true })); break;
      case 'heavy.line': field(1.3, 10); if (own) for (let i = 1; i < 7; i++) after(i * .12, () => { for (const m of all(10)) hit(m, .01, { pull: 1.7 }); }); after(1, () => { thud(x, y, 4.6); if (own) for (const m of all(4.6)) hit(m, 1, { pin: true }); }); break;
      case 'heavy.tide': drop(.8, x, y, 5, .5); after(.8, () => this.wave(x, y, 11, el, own && (m => hit(m, .5, { knock: 1.6, chill: true })))); break;
      case 'heavy.light': drop(.8, x, y, 5, .45); after(.8, () => { field(6, 5.4); if (own) for (let i = 1; i <= 12; i++) after(i * .5, () => { for (const m of all(5.4)) hit(m, .065); }); }); break;
      case 'heavy.crowd': for (let i = 0; i < 8; i++) after(i * .3, () => { const l = own ? w.near(x, y, 9) : [], m = l[Math.random() * l.length | 0], a = rnd(i) * 6.283, q = 1.5 + rnd(i + 20) * 5, X = m ? m.x : x + Math.cos(a) * q, Y = m ? m.y : y + Math.sin(a) * q; field(.7, 2.6, { x: X, y: Y }); after(.6, () => { thud(X, Y, 2.6); if (own) for (const o of w.near(X, Y, 2.6)) hit(o, .2, { knock: .4, fx: X, fy: Y }); }); }); break;
      case 'line.line': field(1.4, 9); if (own) { after(.7, () => { for (const m of all(9)) hit(m, .35, { pull: 3 }); }); after(1.05, () => { for (const m of all(9)) hit(m, .6, { pull: 3, pin: true }); }); } after(1.05, () => thud(x, y, 3)); break;
      case 'line.tide': field(4.2, 7); if (own) for (let i = 1; i <= 8; i++) after(i * .5, () => { for (const m of all(7)) hit(m, .13, { pull: 1.5, chill: true }); }); break;
      case 'line.light': { const to = w.near(x, y, 11).slice(0, 12).map(m => [m.x, m.y, m]); field(1, 11, { to }); after(.95, () => { for (const q of to) { const X = q[2].dead ? q[0] : q[2].x, Y = q[2].dead ? q[1] : q[2].y; fx({ t: 'boom', x: X, y: Y, r: 2, el }, { t: 'ring', x: X, y: Y, r: 2, el }); if (own) for (const m of w.near(X, Y, 2)) hit(m, m === q[2] ? .55 : .15); } fx({ t: 'shake', v: .5 }, { t: 'sfx', k: 'boom', x, y }); }); break; }
      case 'line.crowd': for (let i = 0; i < 4; i++) after(.15 + i * .42, () => { const l = w.near(x, y, 11).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y)).slice(0, 9); let p = [x, y]; const pts = [p]; for (const m of l) { p = [m.x, m.y]; pts.push(p); if (own) hit(m, .26); } if (pts.length > 1) fx({ t: 'bolt', pts, el: 'storm' }, { t: 'sfx', k: 'nova', x, y }); }); break;
      case 'tide.tide': for (let i = 0; i < 3; i++) after(i * .75, () => this.wave(x, y, 12, el, own && (m => hit(m, .35, { knock: 1.4, chill: true })))); break;
      case 'tide.light': field(6, 6.5); for (let i = 1; i <= 12; i++) after(i * .5, () => { if (own) for (const m of all(6.5)) hit(m, .075); this.mend(x, y, 6.5, .025); }); break;
      case 'tide.crowd': field(3.4, 10); if (own) for (let i = 1; i <= 4; i++) after(i * .7, () => { for (const m of all(10)) hit(m, .24, { chill: true }); }); break;
      case 'light.light': field(5, 8); this.mend(x, y, 14, .4); if (own) for (let i = 1; i <= 10; i++) after(i * .5, () => { for (const m of all(8)) hit(m, .1); }); break;
      case 'light.crowd': for (let i = 0; i < 14; i++) after(i * .2, () => { const l = own ? w.near(x, y, 11) : [], m = l[Math.random() * l.length | 0], a = rnd(i) * 6.283, q = 1 + rnd(i + 20) * 7, X = m ? m.x : x + Math.cos(a) * q, Y = m ? m.y : y + Math.sin(a) * q; field(.55, 2, { to: [[X, Y]], hue: i }); after(.5, () => { fx({ t: 'boom', x: X, y: Y, r: 2, el: ['fire', 'storm', 'cold'][i % 3] }, { t: 'sfx', k: 'boom', x: X, y: Y }); if (own) for (const o of w.near(X, Y, 2)) hit(o, .16, { el: ['fire', 'storm', 'cold'][i % 3] }); }); }); break;
      case 'crowd.crowd': field(1.6, 8); if (own) after(.3, () => { for (const m of all(6)) hit(m, .4, { knock: 1.2 }); }); if (!w.me.dead && dist(w.me.x, w.me.y, x, y) < FAR) w.buff({ id: 'duet', dur: 8, stats: { moreDmg: 40, speed: 15 } }); break;
    }
  }
  mend(x, y, r, k) { const { w } = this, me = w.me; if (!me.dead && dist(me.x, me.y, x, y) < r) me.life = Math.min(w.st.maxLife, me.life + w.st.maxLife * k); }
  /** A ring of water going out from a point; everybody it passes is hit once. */
  wave(x, y, r, el, hit) { const { w } = this, dur = r / 10, seen = new Set(), z = w.zone; w.fields.push({ k: 'duet', d: 'wave', x, y, r, t: 0, dur, el }); w.fx.push({ t: 'sfx', k: 'proj', el, x, y }, { t: 'shake', v: .3 }); if (hit) for (let q = .06; q < dur; q += .06) w.after(q, () => { if (w.zone !== z) return; for (const m of w.near(x, y, q * 10 + .4)) if (!seen.has(m)) { seen.add(m); hit(m); } }); }
}
