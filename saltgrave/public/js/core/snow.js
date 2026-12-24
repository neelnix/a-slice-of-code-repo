// Lantern Week, when the salt comes down like snow. The attack button throws it, everybody throws it back, there is a salt-man to roll,
// and on the last night of the year the harbour counts the bell in.
// Your own throws are yours to judge against people who live here. Against friends, whoever is hit says so.
import { Rng, clamp, dist } from './rng.js';
import { festYear } from './almanac.js';
import { purse } from './arcade.js';
export const RANGE = 8, MINR = .26, MAXR = .62, STARTR = .17, MINE = { x: 12.8, y: 12.9 }, THEIRS = [{ x: 8.6, y: 12.9 }, { x: 20.6, y: 19 }, { x: 6.4, y: 13.6 }];
export const FACES = ['Pleased', 'Not sure', 'Surprised', 'Asleep'], NOSES = ['A carrot', 'A limpet', 'A cork', 'No nose'], TOPS = ['A bucket', 'Seaweed', 'A captain\'s hat', 'A tea cosy', 'Nothing'], ARMS = ['Sticks', 'Oars', 'Forks', 'One of each'];
export const NAMES = ['Gerald', 'Saltram', 'Lady Brine', 'Old Lumpy', 'Mr. Drift', 'Agnes', 'The Admiral', 'Pudding', 'Uncle', 'Miss Flake', 'Barnaby', 'Somebody'];
const PARTS = [FACES, NOSES, TOPS, ARMS, NAMES];
// A salt-man is eight numbers: three sizes in hundredths, bottom first, then a face, a nose, a hat, arms and a name.
export function safeMan(m) { if (!Array.isArray(m) || m.length !== 8 || !m.every(Number.isInteger)) return null; if (m.slice(0, 3).some(r => r < MINR * 100 || r > MAXR * 100) || PARTS.some((l, i) => m[3 + i] < 0 || m[3 + i] >= l.length)) return null; return m.slice(); }
export function safeSnow(s) {
  if (!s || typeof s !== 'object') return undefined; const o = { y: Number.isInteger(s.y) ? s.y : 0, got: [...new Set(Array.isArray(s.got) ? s.got : [])].filter(k => typeof k === 'string' && /^[a-z]{2,8}\d?$/.test(k)).slice(0, 20), n: clamp(Math.floor(+s.n) || 0, 0, 99999), men: clamp(Math.floor(+s.men) || 0, 0, 999), eves: clamp(Math.floor(+s.eves) || 0, 0, 99) };
  if (s.all) o.all = 1; const m = safeMan(s.man); if (m) o.man = m; const b = Array.isArray(s.balls) ? s.balls.filter(r => Number.isInteger(r) && r >= MINR * 100 && r <= MAXR * 100).slice(0, 2) : []; if (b.length && !m) o.balls = b; return o;
}
// What it has got hold of today. It does not say where from.
export const HELD = ['', 'a cup of tea', 'a lantern', 'a fishing rod', 'a cat', 'somebody\'s letter', 'a very small salt-man', 'a scarf', 'the harbour newspaper'];
export const heldOn = (man, date) => HELD.length > 1 && date ? new Rng(`man${date}${man[7]}`).int(1, HELD.length - 1) : 0;
const LINES = {
  trader: ['That is coming off your next price.', 'I SELL salt. You are throwing my stock.', 'You will pay for that. Everybody pays.'], keeper: ['Oh, very good. Very good. Mind the lamp.', 'I have been hit by weather all my life. This is only small weather.', 'Right in the ear.'],
  builder: ['I can build a wall, you know.', 'Load-bearing hat, this.', 'Oh, you want to do this? You want to do THIS?'], crew: ['I charge extra for that.', 'I have been thrown at by professionals.', 'Good arm. You are hired. No, wait.'],
  folk0: ['In the boat! There is some in the BOAT!', 'I waited nine years for weather and this is what I get.'], folk1: ['I shall forgive you in a moment.', 'Low blow. I sang the low part, so I should know.'], folk2: ['YES! WAR!', 'You missed! You did not miss! AGAIN!'], folk3: ['We have proper snow on the other side. You have been putting up with this?', 'I rowed forty people through worse.'],
  folk4: ['That is frost. No, that is you.', 'The bees will hear about this.'], folk5: ['Oh! Well, now I have to put the kettle on.', 'It is never too late in the year, dear. Here, hold still.'], folk7: ['I have been thrown at by a ram.', 'I will put this in a letter.'], folk8: ['Missed me. No. No, you did not.', 'It gets down the neck, does it not.'],
  visitor: ['Is this a custom here?', 'Mind the lanterns! Mind the LANTERNS!'], any: ['Oi!', 'Right.', 'Who threw that?'],
};
const BACK = ['Here, have it back!', 'My turn.', 'Duck!', 'You started it!'], PEOPLE = ['trader', 'keeper', 'builder', 'crew', 'folk', 'visitor'];
export const keyOf = n => n.k + (n.k === 'folk' ? n.who : '');
export const people = w => w.zone.npcs.filter(n => PEOPLE.includes(n.k));
// Seconds until the year turns, while it is close; seconds since, just after it has. Null the rest of the time.
export function eveClock(d) { const s = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000; return d.getMonth() === 11 && d.getDate() === 31 ? s - 86400 : d.getMonth() === 0 && d.getDate() === 1 ? s : null; }
export const isEve = d => d.getMonth() === 11 && d.getDate() === 31;
export class Snow {
  constructor(w, day) {
    this.w = w; this.day = day; this.balls = []; this.says = []; this.owed = []; this.roll = null; this.flung = -9; this.cold = 0; this.tamT = w.time + 14; this.clock = () => new Date(); const y = festYear(day.date), s = this.s = w.ch.snow ||= { y, got: [], n: 0, men: 0, eves: 0 };
    if (s.y !== y) { s.y = y; s.got = []; delete s.man; delete s.balls; delete s.all; } if (!w.ch.tips.snow && w.ch.quests.length) { w.ch.tips.snow = 1; w.after(5, () => w.snow && w.say('It is salt, not snow. It throws just as well: use your attack button', 'good')); }
  }
  get state() { return [this.roll ? Math.round(this.roll.r * 100) : 0, this.w.time < this.cold ? 1 : 0, ...(this.s.man || [])]; }
  static read(v) { if (!Array.isArray(v)) return null; return { r: clamp(+v[0] || 0, 0, MAXR * 100) / 100, cold: !!v[1], man: safeMan(v.slice(2)) }; }
  // Every salt-man there is: yours in the middle, and up to three of your friends'.
  men() { const l = this.s.man ? [{ ...MINE, man: this.s.man, by: this.w.ch.name, me: true }] : []; [...this.w.peers.values()].filter(p => p.sn?.man && p.zone === 'quay').sort((a, b) => a.id < b.id ? -1 : 1).slice(0, 3).forEach((p, i) => l.push({ ...THEIRS[i], man: p.sn.man, by: p.name })); return l; }
  // Who the button means when nobody is pointed at: the nearest friend first, then the nearest person you have not got yet.
  aim() { const w = this.w, m = w.me; let b = null, bd = 1e9; for (const p of w.inZone()) { const d = dist(p.x, p.y, m.x, m.y); if (d < RANGE && d < bd) { bd = d; b = p; } } if (b) return b; for (const n of people(w)) { const d = dist(n.x, n.y, m.x, m.y) + (this.s.got.includes(keyOf(n)) ? 5 : 0) - (Math.cos(Math.atan2(n.y - m.y, n.x - m.x) - m.face) > .8 ? 3 : 0); if (dist(n.x, n.y, m.x, m.y) < RANGE && d < bd) { bd = d; b = n; } } return b; }
  toss(ax, ay) {
    const w = this.w, m = w.me; if (this.next > w.time || m.dash) return false; this.next = w.time + .42; const a = Math.atan2(ay - m.y, ax - m.x), d = clamp(dist(ax, ay, m.x, m.y), 1.5, RANGE), tx = m.x + Math.cos(a) * d, ty = m.y + Math.sin(a) * d; m.face = a; this.flung = w.time;
    if (this.roll) { const r = this.roll; this.roll = null; w.fx.push({ t: 'splat', x: r.x, y: r.y, n: 14 }, { t: 'sfx', k: 'rustle' }); w.say('You threw a bit of it, and the rest came apart'); }
    this.launch(m.x, m.y, tx, ty, w.id); w.send(['sb', ...[m.x, m.y, tx, ty].map(v => Math.round(v * 100) / 100)]); w.fx.push({ t: 'sfx', k: 'toss' }); return true;
  }
  launch(x, y, tx, ty, by, who) { const d = dist(x, y, tx, ty); if (this.balls.length < 60) this.balls.push({ sx: x, sy: y, x, y, tx, ty, t: 0, dur: .16 + d / 13, up: 30, h: 14 + d * 5, by, who }); }
  heard(p, m) { if (m[0] === 'sb') { const v = m.slice(1, 5).map(Number); if (v.length < 4 || !v.every(Number.isFinite) || dist(v[0], v[1], v[2], v[3]) > RANGE + 1) return; p.flung = this.w.time; this.launch(...v, p.id); } else if (m[0] === 'sbh' && m[1] === this.w.id) { this.s.n++; this.w.say(`Got ${p.name}!`, 'good'); this.w.fx.push({ t: 'sfx', k: 'ping' }); } }
  say(o, text) { this.says = this.says.filter(s => s.o !== o).concat({ o, text, t: this.w.time }); }
  land(b) {
    const w = this.w, m = w.me; w.fx.push({ t: 'splat', x: b.tx, y: b.ty, n: 8 }, { t: 'sfx', k: 'splat', x: b.tx, y: b.ty });
    if (b.by !== w.id && dist(m.x, m.y, b.tx, b.ty) < .72) { this.cold = w.time + 3.5; w.fx.push({ t: 'splat', x: m.x, y: m.y, n: 12, up: 34 }); if (b.who) this.say(b.who, ['Ha!', 'Got you!', 'Sorry! Not sorry.'][Math.random() * 3 | 0]); else w.send(['sbh', b.by]); return; }
    if (b.by !== w.id) return; for (const q of this.men()) if (dist(q.x, q.y, b.tx, b.ty) < .8) { w.say(q.me ? `${NAMES[q.man[7]]} does not mind` : `${NAMES[q.man[7]]}, by ${q.by}, does not mind`); return; }
    let n = null, bd = .95; for (const q of people(w)) { const d = dist(q.x, q.y, b.tx, b.ty); if (d < bd) { bd = d; n = q; } } if (n) this.hit(n);
  }
  hit(n) {
    const w = this.w, k = keyOf(n), l = LINES[k] || LINES.any; this.s.n++; n.cold = w.time + 6; n.hits = (n.hits || 0) + 1; w.fx.push({ t: 'splat', x: n.x, y: n.y, n: 12, up: 34 }); this.say(n, l[(n.hits - 1) % l.length]); if (n.hits > 1 && !this.owed.some(o => o.n === n)) for (let i = 0; i < 2; i++) this.owed.push({ n, t: w.time + 1.3 + i * .9, first: !i });
    if (n.k !== 'visitor' && !this.s.got.includes(k)) this.s.got.push(k); if (!this.s.all && this.left() === 0) { this.s.all = 1; const a = purse(w.ch); if (!a.hats.includes('muffs')) a.hats.push('muffs'); w.fx.push({ t: 'sfx', k: 'unique' }, { t: 'save' }); w.after(1.6, () => w.say('That is everybody. Wick hands you some earmuffs, for your own safety. They are in with your hats, at the Penny Arcade', 'good')); }
  }
  left() { return people(this.w).filter(n => n.k !== 'visitor' && !this.s.got.includes(keyOf(n))).length; }
  // ---------- the salt-man ----------
  near() {
    const m = this.w.me, d = dist(m.x, m.y, MINE.x, MINE.y), n = this.s.balls?.length || 0; if (this.s.man) return d < 1.7 ? { k: 'snow', what: 'dress', label: `See to ${NAMES[this.s.man[7]]}` } : null; if (d > 1.9) return null;
    if (!this.roll) return { k: 'snow', what: 'start', label: ['Roll a salt-man', 'Roll the middle', 'Roll the head'][n] }; return this.roll.r < MINR ? { k: 'snow', what: 'small', label: 'Too small. Roll it about' } : { k: 'snow', what: 'put', label: ['Set it down here', 'Lift it on', 'Put the head on'][n] };
  }
  use(q) {
    const w = this.w, m = w.me; if (q.what === 'start') { this.roll = { r: STARTR, x: m.x + Math.cos(m.face) * .8, y: m.y + Math.sin(m.face) * .8, a: m.face, d: 0, path: [] }; w.say('Walk it round the pier until it is as big as you like, then bring it back', 'good'); w.fx.push({ t: 'sfx', k: 'rustle' }); return; }
    if (q.what === 'put' && this.roll) { const r = Math.round(this.roll.r * 100), b = [...(this.s.balls || []), r]; this.roll = null; w.fx.push({ t: 'sfx', k: 'splat' }, { t: 'splat', x: MINE.x, y: MINE.y, n: 14 }); if (b.length < 3) { this.s.balls = b; w.say(b.length === 1 ? 'That is the bottom. Two more' : 'Now a head', 'good'); } else { delete this.s.balls; this.s.man = [...b, 0, 0, 0, 0, Math.random() * NAMES.length | 0]; this.s.men++; w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'saltman' }); if (this.s.men === 1) w.drop([{ k: 'salt', n: 120 + w.ch.lvl * 24 }], MINE.x + .9, MINE.y + .9); } w.fx.push({ t: 'save' }); }
  }
  dress(i, v) { const m = this.s.man; if (!m || !PARTS[i]) return; m[3 + i] = ((v | 0) + PARTS[i].length) % PARTS[i].length; }
  knockDown() { if (!this.s.man) return; delete this.s.man; this.w.fx.push({ t: 'splat', x: MINE.x, y: MINE.y, n: 24, up: 20 }, { t: 'sfx', k: 'splat' }, { t: 'save' }); }
  step(dt) {
    const w = this.w, m = w.me; for (const b of this.balls) { b.t += dt; const k = Math.min(1, b.t / b.dur); b.x = b.sx + (b.tx - b.sx) * k; b.y = b.sy + (b.ty - b.sy) * k; b.up = 30 * (1 - k * .6) + Math.sin(k * Math.PI) * b.h; if (k >= 1) { b.gone = true; this.land(b); } } this.balls = this.balls.filter(b => !b.gone); this.says = this.says.filter(s => w.time - s.t < 3.4);
    for (const o of this.owed) if (w.time >= o.t) { o.done = true; if (dist(o.n.x, o.n.y, m.x, m.y) > RANGE + 1) continue; if (o.first) this.say(o.n, BACK[Math.random() * BACK.length | 0]); this.launch(o.n.x, o.n.y, m.x, m.y, 'npc', o.n); w.fx.push({ t: 'sfx', k: 'toss' }); } this.owed = this.owed.filter(o => !o.done);
    if (w.time > this.tamT) { const tam = w.zone.npcs.find(n => n.k === 'folk' && n.who === 2); this.tamT = w.time + 1; if (tam && dist(tam.x, tam.y, m.x, m.y) < 7) { this.tamT = w.time + 22; this.say(tam, 'INCOMING!'); this.owed.push({ n: tam, t: w.time + .7 }); } }
    for (const q of this.men()) { const d = dist(q.x, q.y, m.x, m.y), r = .3 + q.man[0] / 200; if (d < r && !m.dash) { const a = d > .01 ? Math.atan2(m.y - q.y, m.x - q.x) : 0, x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r; if (w.zone.free(x, y)) { m.x = x; m.y = y; } } }
    if (this.roll) { const r = this.roll, gone = r.px === undefined ? 0 : dist(m.x, m.y, r.px, r.py); r.px = m.x; r.py = m.y; if (m.mx || m.my) { let e = Math.atan2(m.my, m.mx) - r.a; e = Math.atan2(Math.sin(e), Math.cos(e)); r.a += e * Math.min(1, dt * 9); } if (gone < 1) { r.r = Math.min(MAXR, r.r + gone * .02); r.d += gone / r.r; } r.x = m.x + Math.cos(r.a) * (.42 + r.r); r.y = m.y + Math.sin(r.a) * (.42 + r.r); const l = r.path.at(-1); if (!l || dist(l.x, l.y, r.x, r.y) > .4) { r.path.push({ x: r.x, y: r.y, r: r.r }); if (r.path.length > 26) r.path.shift(); } if (r.r >= MAXR && !r.told) { r.told = true; w.say('That is as big as it goes. Bring it back', 'good'); } }
    this.night(eveClock(this.clock()));
  }
  // The last ten seconds of the year, and the twelve strokes after.
  night(s) {
    if (s === null) return; const w = this.w; if (s < 0 && s >= -10) { const n = Math.ceil(-s); if (n !== this.count && n > 0) { this.count = n; w.fx.push({ t: 'count', n }, { t: 'sfx', k: 'toll1' }); const l = people(w); if (l.length) this.say(l[n % l.length], `${n}!`); } }
    else if (s >= 0 && s < 20 && this.count && !this.rung) { this.rung = true; this.party = w.time + 240; this.s.eves++; const y = this.clock().getFullYear(); w.fx.push({ t: 'newyear', y }, { t: 'save' }); for (let i = 0; i < 12; i++) w.after(i * 1.5, () => w.fx.push({ t: 'sfx', k: 'peal' })); people(w).forEach((n, i) => w.after(.5 + i * .45, () => this.say(n, ['Happy new year!', 'We did it!', 'Another one!', 'And the sea is still here.', 'Happy new year, dear.'][i % 5]))); }
    else if (s < -10 && s > -900 && !this.warned) { this.warned = true; w.say(`${Math.ceil(-s / 60)} minutes to midnight. Stay on the pier`, 'good'); }
  }
}
