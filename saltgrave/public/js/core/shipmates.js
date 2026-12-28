// A scratch crew: up to three people who come out with you when there is nobody else to ask. Each is a whole hero in a world of their own,
// joined to yours through memory, so they fight, fall, get up and hold wheels exactly as a friend would. They follow you, and they own nothing:
// what you find is yours, and nobody's name goes in a book for having been about.
import { linesOf } from './oldlines.js'; import { STORY, earn, stepFavour } from './bonds.js'; import { MemoryHub, soloRoom } from '../net/transports.js'; import { World } from './world.js'; import { wits } from './villain.js'; import { fit, guestHero } from './second.js';
import { flinch, ownWay, roams, steer, toward } from './ownway.js'; import { sips } from './onethumb.js'; import { WHEELS } from './gates.js'; import { tugMind } from './tugmind.js'; import { ringMind } from './ringmind.js'; import { ORDER, rivalsOf } from './tug.js'; import { safeFace } from './face.js'; import { CLASSES } from './data.js';
export const MOST = 3, FROM = 1, DOWN = 9, APART = 19, LIFT = 1.1, QUIET = 24, SPARE = { at: .4, gives: .45, wait: 22, between: 5, reach: 11 };
const H = Math.hypot, dist = (a, b) => H(a.x - b.x, a.y - b.y), one = l => l[Math.random() * l.length | 0];
// Everything they say has to fit in a small bubble.
const HERE = ['Drink this!', 'Here! Catch!', 'You look awful. Drink.', 'Take mine!'];
export const FOLK = {
  breaker: { dye: [0, 3], face: [3, 8, 2, 1, 0, 2, 1], hat: 0, n: 'Big Ines', about: 'Goes in first. Has never once asked what is in there.', say: { hi: ['Right. Who is it?'], enter: ['After me, then.', 'I will knock.'], boss: ['Mine. Well. Ours.', 'Oh, he is a big lad.'], won: ['Did you see that? Did you?'], down: ['Just resting.'], lift: ['Up. Come on. Up.'] } },
  harpooner: { dye: [9, 6], face: [1, 7, 4, 2, 0, 1, 0], hat: 2, n: 'Tamsin Flint', about: 'Stands at the back and does not miss.', say: { hi: ['I brought my own string.'], enter: ['I count nine. No, ten.', 'Duck when I say duck.'], boss: ['Hold it still, somebody.'], won: ['That last one was me.'], down: ['Ow. Who aimed that?'], lift: ['You owe me a harpoon.'] } },
  tidecaller: { dye: [14, 11], face: [6, 4, 9, 0, 0, 0, 1], hat: 0, n: 'Moss', about: 'Talks to water. The water has started answering.', say: { hi: ['The tide said you would ask.'], enter: ['It is damp here. Good.', 'Hush. It is listening.'], boss: ['It is afraid. I am too.'], won: ['Back to the sea with you.'], down: ['I meant to float.'], lift: ['Breathe out first.'] } },
  lamplighter: { dye: [5, 13], face: [4, 2, 5, 3, 2, 3, 0], hat: 0, n: 'Ambrose', about: 'Carries four lamps and worries about all of them.', say: { hi: ['Have you got a light? I do.'], enter: ['Mind the step. All of them.', 'Who left it this dark?'], boss: ['Is that its real size?'], won: ['And nobody caught fire.'], down: ['Save the lamps!'], lift: ['There. Good as new-ish.'] } },
  bellringer: { dye: [4, 15], face: [7, 12, 6, 4, 7, 6, 0], hat: 12, n: 'Old Tolly', about: 'Rang the chapel bell for forty years. Hears about half of what you say.', say: { hi: ['Eh? Out? Now?'], enter: ['What did it say?', 'Lovely echo in here.'], boss: ['Speak up, monster!'], won: ['Ding.'], down: ['Was that the bell?'], lift: ['Not your time. I would know.'] } },
  longliner: { dye: [2, 8], face: [2, 5, 6, 1, 0, 6, 0], hat: 0, n: 'Hettie Lines', about: 'Has a hook for everything and a story about the hook.', say: { hi: ['Something is biting.'], enter: ['Watch your feet. Hooks.', 'Lines out.'], boss: ['We will need more rope.'], won: ['I have landed bigger.'], down: ['Tangled. Give me a minute.'], lift: ['Got you. Reeling in.'] } },
  dredger: { dye: [1, 18], face: [8, 1, 1, 4, 1, 7, 0], hat: 0, n: 'Mudlark Jem', about: 'Digs. Will not say what for.', say: { hi: ['I was in a hole. Coming.'], enter: ['Good soil, this.', 'Something is under us.'], boss: ['I have dug one that size.'], won: ['I will bury it. No charge.'], down: ['Comfy, actually.'], lift: ['Not this deep. Out.'] } },
  selkie: { dye: [11, 10], face: [5, 11, 0, 2, 0, 1, 1], hat: 0, n: 'Sorrel', about: 'Seal on her mother\'s side. Do not mention fish.', say: { hi: ['Fine. Is there a swim in it?'], enter: ['It used to be nicer wet.', 'I smell herring.'], boss: ['Bite the ankles.'], won: ['Arf. Pardon me.'], down: ['Roll me somewhere damp.'], lift: ['Up you get. Flippers.'] } },
  sharp: { dye: [7, 0], face: [3, 2, 0, 1, 3, 4, 0], hat: 11, n: 'Lucky Dace', about: 'Has not lost a hand all year, and it is nearly over.', say: { hi: ['Deal me in.'], enter: ['Five to one we live.', 'I like these odds. Mostly.'], boss: ['All in, then.'], won: ['Read them and weep.'], down: ['Fold.'], lift: ['Double or nothing. Up.'] } },
  fitter: { dye: [18, 6], face: [6, 6, 7, 4, 0, 3, 0], hat: 0, n: 'Spanner Kit', about: 'Comes with a boiler. The boiler comes with opinions.', say: { hi: ['Pressure is up. Let us go.'], enter: ['That noise is normal.', 'Stand back when it whistles.'], boss: ['I can take that apart.'], won: ['Some assembly required.'], down: ['Lost pressure.'], lift: ['Turn it off and on again.'] } },
  rigger: { dye: [16, 3], face: [7, 9, 0, 0, 0, 5, 0], hat: 0, n: 'Topsail Bea', about: 'Happiest forty feet up. There is nothing forty feet up any more.', say: { hi: ['Any masts where we go?'], enter: ['Rope. Everywhere. Lovely.', 'I will make us a fence.'], boss: ['Tie its laces together.'], won: ['Shipshape.'], down: ['Fell off the flat ground.'], lift: ['One, two, heave.'] } },
  kiter: { dye: [17, 19], face: [0, 3, 4, 4, 0, 2, 0], hat: 8, n: 'Gusty', about: 'Follows the wind, and says it follows back.', say: { hi: ['Wind is with us!'], enter: ['Feel that? North by a bit.', 'No trees. Perfect.'], boss: ['Bigger than my big kite!'], won: ['Up, up and gone.'], down: ['The wind dropped me.'], lift: ['Catch the breeze. Up!'] } },
};
/** Where they will go. Ordinary places, and the big fights that want company. Anything against a clock or a rival is yours. */
export const comes = w => { const d = w.zone.def; return !!d.town && !w.yard || !!d.tug || !!d.villain || !!d.yarn || !!(d.gates || d.last || d.watch || d.whale || d.high) && !w.duel || roams(w); };
/** What they wear: their own colours and their own face, over whatever gear they were given. */
export const dress = ch => { const f = FOLK[ch.cls]; ch.dye = [...f.dye]; ch.face = [...f.face]; ch.arcade = { p: 0, t: 0, day: '', toys: [], hats: [], best: 0, rung: 0, ...f.hat && { hat: f.hat } }; return ch; };
export const picture = k => { const f = FOLK[k]; return `${CLASSES[k].weapon}.0.bodyA.0..0.....0..${f.dye.join('-')}.${f.hat || ''}..${f.face.map(v => v.toString(36)).join('')}`; };
export const mayCall = ch => ch.quests.length >= FROM && !ch.one;
export class Shipmates {
  constructor(a, heroes) {
    this.a = a; this.hub = new MemoryHub(); this.room = a.room = this.hub.join('here'); a.netT = 0; this.turn = 0; this.saidAt = -99; this.met = null;
    this.all = []; for (const ch of heroes) this.take(ch); this.greet = heroes.length ? 1.6 : 0;
  }
  get ok() { return this.a.room === this.room; }
  take(ch, more = {}) { const { a } = this, { pal } = ch; if (pal) { delete ch.pal; more = { ...more, pal }; } const i = more.i ?? this.all.length, b = new World(ch, this.hub.join('here')); b.id2 = 1; b.scratch = true; b.along = a.id; b.berth = i; b.ownFree = true; b.leaves = () => true; const m = { b, i, cls: ch.cls, acc: 0, late: .1 + i * .5, down: 0, up: 0, far: 0, out: false, ...more }; this.all.push(m); return m; }
  /** The people on the other side, and anybody standing in on yours: only for as long as the match lasts. */
  match(foes, extra, q) { extra.forEach(ch => this.take(ch, { hired: true })); foes.forEach((ch, i) => this.take(ch, { foe: true, i, wits: q.wits, power: q.power })); this.foes = q; }
  part() { const go = this.all.filter(m => m.foe || m.hired); if (!go.length) return; if (this.foes?.ring) this.a.partedT = this.a.time; for (const m of go) m.b.room.leave(); this.all = this.all.filter(m => !go.includes(m)); this.foes = null; this.a.receive(); }
  /** One of them at a time, so three cost a frame no more than one does. */
  step(dt) {
    if (!this.ok) return false; const { all } = this; for (const m of all) { m.acc += dt; if (m.late > 0) m.late -= dt; } if (!all.length) return true; const ring = !!this.foes?.ring && !!this.a.zone.def.ring; if (ring && this.a.duel) this.a.duel.alone = true; if (this.foes && this.a.zone.def.tug === undefined && !this.a.zone.def.villain && !ring && this.played) { this.part(); this.played = false; return true; } if (this.foes?.teller && !this.a.yarn?.teller.me) { this.part(); return true; } if (this.a.zone.def.tug || this.a.zone.def.villain || ring) this.played = true;
    const T = this.a.duel; if (T?.tug && this.foes && !T.sort) { T.sort = id => this.all.some(m => m.foe && m.b.id === id) ? 1 : 0; T.expect = all.length + 1; }
    this.trust(dt); let t = 0; for (let k = Math.ceil(all.length / 3); k > 0; k--) { const m = all[this.turn = (this.turn + 1) % all.length]; if (m.acc < .03) continue; t = Math.min(m.acc, .15); m.acc = 0; this.moment(m, t); } if (this.greet > 0 && (this.greet -= t) <= 0) this.say('hi', all.find(q => q.b.zone.id === this.a.zone.id), true); return true;
  }
  moment(m, dt) {
    const { a } = this, { b } = m, me = b.me, z = a.zone, bout = m.foe && z.def.ring && this.foes?.ring, out = !bout && !comes(a); if (out !== m.out) { m.out = out; b.hidden = out; b.publish(); a.receive(); } if (out) { b.time += dt; b.fx.length = 0; return; }
    if (b.zone.id !== z.id || b.zone.seed !== z.seed) { if (m.zone !== z) { m.zone = z; m.late = z.def.town ? .3 + m.i * .3 : .5 + m.i * .45; return; } if (m.late > 0) return; b.receive(); if (b.peers.get(a.id)?.zone !== z.id) return; this.enter(m); }
    if (bout) { if (b.duel) b.duel.power = m.power ?? .8; ringMind(b, dt, m.wits ?? .3); b.tick(dt); this.keep(b); return; }
    if (a.duel?.tug) { const D = b.duel; if (D) D.power = m.power ?? .66; tugMind(b, dt, m.foe ? m.i : m.i + 1, m.wits ?? .15); b.tick(dt); this.keep(b); return; }
    if (a.villain) { me.mx = me.my = 0; if (a.owner) for (const q of b.mobs.values()) { const o = a.mobs.get(q.id); if (o && !o.dead && !q.dead) { q.x = q.tx = o.x; q.y = q.ty = o.y; } } if (!me.dead && a.villain.phase === 'fight') { b.own ||= { think: 0, shun: new Map(), fell: 0, at: null }; const all = b.marks, dull = wits(a.villain.n); for (const k of all) k.miss ??= Math.random() < dull; b.marks = all.filter(k => !k.miss); ownWay(b, dt); if (!b.marks.length) this.room4(m); b.marks = all; } b.tick(dt); this.keep(b); return; }
    if (me.dead) { m.down += dt; if (m.down > DOWN && !a.me.dead) { this.rise(b); if (!a.yarn?.teller.me) this.beside(m); a.fx.push({ t: 'ring', x: me.x, y: me.y, r: 1.4, el: 'heal' }); } } else if (m.down) m.down = 0;
    if (a.owner) for (const q of b.mobs.values()) { const o = a.mobs.get(q.id); if (o && !o.dead && !q.dead) { q.x = q.tx = o.x; q.y = q.ty = o.y; } }
    me.mx = me.my = 0; if (!me.dead) { if (dist(me, a.me) > APART && !a.me.dead && !a.yarn?.teller.me) { if ((m.far += dt) > .8) { this.beside(m); m.far = 0; } } else m.far = 0; this.drive(m, dt); this.share(m, dt); }
    b.tick(dt); this.talk(m); this.keep(b);
  }
  /** You are nearly done for, and somebody close by still has a flask. Each of them only now and then. */
  share(m, dt) {
    const { a } = this, h = a.me; if ((m.flask = (m.flask ?? 0) - dt) > 0 || h.dead || h.heal > 0 || a.zone.def.town || h.life > a.st.maxLife * SPARE.at || a.time - (this.gaveAt ?? -99) < SPARE.between || dist(m.b.me, h) > SPARE.reach || !a.zone.sight(m.b.me.x, m.b.me.y, h.x, h.y)) return;
    m.flask = SPARE.wait; this.gaveAt = a.time; h.heal = a.st.maxLife * SPARE.gives; m.b.me.face = Math.atan2(h.y - m.b.me.y, h.x - m.b.me.x); a.fx.push({ t: 'ring', x: h.x, y: h.y, r: 1.3, el: 'heal' }, { t: 'sfx', k: 'drink' }, { t: 'lob', x: m.b.me.x, y: m.b.me.y, tx: h.x, ty: h.y }); a.bubble(m.b.id, one(HERE)); if (!a.ch.tips.shared) { a.ch.tips.shared = 1; a.say(`${m.b.ch.name} threw you a flask. They will, when you are low and they are near`, 'good'); }
  }
  keep(b) { b.fx.length = 0; b.ground.length = 0; b.ch.bag.length = 0; b.ch.salt = 0; }
  enter(m) {
    const { a } = this, { b } = m; if (b.ch.lvl !== a.ch.lvl && !this.foes?.ring) { fit(b.ch, a.ch); b.refresh(); } b.ch.quests = [...a.ch.quests]; if (b.me.dead) this.rise(b); b.enter(a.zone.id, { near: a.me }); if (a.duel) return; if (a.villain) return void b.villain?.ready(); this.beside(m); if (b.own) b.own.to = null;
    b.me.life = b.st.maxLife; b.me.mana = b.st.maxMana; b.me.flask = [3, 3]; if (m.i === this.all.length - 1 && !a.zone.def.town) this.say('enter', m);
  }
  drive(m, dt) {
    const { a } = this, { b } = m, me = b.me, lead = b.peers.get(a.id); if (!lead || lead.zone !== b.zone.id) return; const o = b.own ||= { think: 0, shun: new Map(), fell: 0, at: null };
    if (b.zone.def.town) { const d = dist(me, a.me), n = b.zone.free(a.me.x, a.me.y, .1); if (d > 4.2 + m.i) m.going = true; else if (d < 2.2 + m.i * .7) m.going = false; if (m.going && n) toward(b, o, a.me); return this.room4(m); }
    sips(b, 'all'); const near = b.marks.filter(k => k.k === 'share' || k.k === 'part');
    for (const k of near) { const t = k.who === b.id ? null : b.whereIs(k.who); if (k.k === 'share' && t && dist(t, me) > 1) return toward(b, o, t); if (k.k === 'part') { const far = t || a.me, d = dist(far, me); if (d < 3.6) { steer(me, me.x - far.x || .5, me.y - far.y || .3); return; } } }
    const g = b.last?.gates ? b.last : null; if (g?.wheels?.length && !flinch(b)) { const free = g.wheels.filter(i => H(WHEELS[i][0] - a.me.x, WHEELS[i][1] - a.me.y) > 2.2), up = this.all.filter(q => !q.b.me.dead), k = up.indexOf(m); if (free.length > k) { const [x, y] = WHEELS[free[k]]; if (H(x - me.x, y - me.y) > .9) toward(b, o, { x, y }); else { const t = [...b.mobs.values()].find(q => !q.dead && dist(q, me) < 5); if (t) b.cast(0, t.x, t.y); } return; } }
    if (a.me.dead && !a.ch.fallen && dist(me, a.me) < 1.7) { if ((m.up += dt) > LIFT) { m.up = 0; b.interact({ k: 'revive', p: lead }); this.say('lift', m, true); } return; } m.up = 0;
    const T = a.yarn?.teller; if (T?.me) { if (T.hold > 0) return; const all = b.marks, miss = T.dark > 0 ? .8 : .45; for (const k of all) k.miss ??= Math.random() < miss; b.marks = all.filter(k => !k.miss); ownWay(b, dt); if (!b.marks.length) this.room4(m); b.marks = all; return; } // nobody dodges everything, and least of all in the dark
    ownWay(b, dt); if (!b.marks.length && !a.me.dead) this.room4(m);
  }
  // Not on your toes, and not on each other's.
  room4(m) {
    const { a } = this, { b } = m, me = b.me; let x = 0, y = 0;
    for (const q of [a.me, ...this.all.filter(q => q !== m && !q.b.me.dead && q.b.zone.id === b.zone.id).map(q => q.b.me)]) { const d = dist(q, me); if (d < 1) { x += (me.x - q.x || (m.i - 1) * .1 + .05) * (1 - d); y += (me.y - q.y || .05) * (1 - d); } }
    if (x || y) { const l = H(x, y), k = H(me.mx, me.my) ? .8 : .6, u = me.mx + x / l * k, v = me.my + y / l * k, n = Math.max(1, H(u, v)); if (b.zone.free(me.x + x / l * .4, me.y + y / l * .4)) { me.mx = u / n; me.my = v / n; } }
  }
  /** Every few seconds: what you have beaten with them about, what your friends' heroes did, and whether the thing they asked you for is here. */
  trust(dt) {
    const { a } = this, ch = a.ch, f = a.favour; if (f?.over && !f.told) { f.told = true; const m = this.all.find(m => m.cls === f.k && !m.pal); if (m) a.bubble(m.b.id, 'That was it. The very one.'); a.say(`${FOLK[f.k].n} wants a word with you`, 'good'); a.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' }); }
    if ((this.trustT = (this.trustT ?? 0) - dt) > 0) return; this.trustT = 2; const about = this.all.filter(m => !m.foe && !m.hired && !m.out && m.b.zone.id === a.zone.id), n = Math.min(60, ch.kills - (this.k0 ?? ch.kills)); this.k0 = ch.kills; const with_ = about.filter(m => !m.pal);
    for (const m of about) if (m.pal?.rec) { const k = m.b.ch.kills, did = Math.min(200, k - (m.k0 ?? k)); m.k0 = k; if (did > 0) { m.pal.rec.e = Math.min(5000, (m.pal.rec.e || 0) + did); this.owe = true; } } // paid for what they do themselves
    if (n > 0) for (const m of with_) if (earn(ch, m.cls, n)) { a.say(`${FOLK[m.cls].n} has something to tell you`, 'good'); a.bubble(m.b.id, 'Have you got a minute?'); a.fx.push({ t: 'sfx', k: 'quest' }); }
    const k = stepFavour(a, with_.map(m => m.cls)); if (k) { a.say(`${STORY[k].foe.n} is here somewhere`, 'bad'); a.bubble(with_.find(m => m.cls === k).b.id, 'This is the place. Careful.'); a.fx.push({ t: 'sfx', k: 'curse' }); }
  }
  /** Whoever is along counts double for what they gave you. */
  known() { const { a } = this, l = this.ok ? this.all.filter(m => !m.foe && !m.hired && !m.pal).map(m => m.cls) : []; if (l.length) a.ch.beside = l; else delete a.ch.beside; if (a.ch.keep) a.refresh(); }
  talk(m) { const { a } = this, { b } = m, q = a.mobs.get(0); if (b.me.dead && !m.fell) { m.fell = true; this.say('down', m, true); } if (!b.me.dead) m.fell = false; if (q?.def.boss) { if (q.awake && !q.dead && this.met !== q) { this.met = q; this.say('boss', one(this.all), true); } if (q.dead && this.met === q && this.won !== q) { this.won = q; for (const o of this.all) if (o.pal?.rec && !o.out && o.b.zone.id === a.zone.id) { o.pal.rec.b = Math.min(50, (o.pal.rec.b || 0) + 1); this.owe = true; } this.say('won', one(this.all), true); } } }
  say(k, m, sure) { const { a } = this; if (!m || m.b.zone.id !== a.zone.id || !sure && a.time - this.saidAt < QUIET || sure && a.time - this.saidAt < 2) return; this.saidAt = a.time; a.bubble(m.b.id, one((m.pal ? linesOf(m.pal) : FOLK[m.cls].say)[k])); }
  beside(m) { const { a } = this, { b } = m, t = 2.1 * (m.i + 1), at = a.zone.nearestFree(a.me.x + Math.cos(t) * 1.3, a.me.y + Math.sin(t) * 1.3), ok = a.zone.sight(a.me.x, a.me.y, at.x, at.y); Object.assign(b.me, ok ? { x: at.x, y: at.y } : { x: a.me.x, y: a.me.y }); b.me.dash = b.me.act = null; b.me.safe = Math.max(b.me.safe, 1); }
  rise(b) { Object.assign(b.me, { dead: false, life: b.st.maxLife * .6, mana: b.st.maxMana * .6, safe: 2, heal: 0 }); }
  leave() { const { a } = this; for (const m of this.all) m.b.room.leave(); if (!this.ok) return; const own = a.owner || a.zone.def.town; a.receive(); a.room = soloRoom(); this.known(); a.peers.clear(); a.inbox.clear(); a.claims.clear(); if (own) a.owner = true; else if (!a.owner) a.takeOver(true); }
}
/** The heroes themselves are only fetched when somebody asks for them. */
export async function hail(classes, host) { const l = []; for (const c of [...new Set(classes)].filter(c => Object.hasOwn(FOLK, c)).slice(0, MOST)) { const ch = await guestHero(c, FOLK[c].n, host); if (ch) l.push(dress(ch)); } return l; }
/** Four from the ladder, dressed alike, and enough of the usual people to make up your own side. */
export async function matchUp(n, host, mine) {
  const q = rivalsOf(n), foes = [], short = Math.max(0, MOST - mine.length), spare = ORDER.filter(c => c !== host.cls && !mine.includes(c)), at = (n * 5) % spare.length, stand = [...spare.slice(at), ...spare.slice(0, at)].slice(0, short);
  for (const f of q.who) { const ch = await guestHero(f.cls, f.name.slice(0, 16), host); if (!ch) return null; ch.dye = [...f.dye]; ch.face = safeFace(f.face); foes.push(ch); } return { q, foes, extra: short ? await hail(stand, host) : [] };
}
