// The Leak: seven aboard the steamer Perpetua, thirteen things that want mending, and one of the seven is on the side of the sea.
// It stands on the legs of the Harbour Games (core/games.js). The harbour folk only ever say what they saw, except the one who does not.
import { Rng, clamp, dist } from './rng.js'; import { Games } from './games.js'; import { LADS } from './ball.js';
const C = Math.cos, S = Math.sin, TAU = Math.PI * 2, R = v => Math.round(v * 100) / 100, PH = ['wait', 'show', 'play', 'meet', 'tell', 'end'], num = Number.isFinite, WHO = Object.keys(LADS);
export const LSIZE = 33, LFULL = 7, LEAK_AFTER = 3, EACH = 9, WORK = 4, SHOW = 5.5, MEET = 45, TELLS = 6, SOAK = 1.35, DRY = 15, WETFEET = 5, LAMPS = 38, DARK = 9, PACE = 4.5, FAR = 8.5;
export const ROOMS = [['boiler', 'the boiler room', 2, 2, 9, 7], ['galley', 'the galley', 12, 2, 9, 7], ['wheel', 'the wheelhouse', 22, 2, 9, 7], ['passage', 'the passage', 2, 10, 29, 3], ['cabins', 'the cabins', 2, 14, 9, 7], ['mess', 'the mess', 12, 14, 9, 7], ['pumps', 'the pump room', 22, 14, 9, 7]].map(([k, name, x, y, w, h]) => ({ k, name, x, y, w, h }));
/** Where you stand, what it is, and what you do to it. All against a back wall, so the thing can be seen. */
export const JOBS = [[4.5, 3.4, 'boiler', 'Shovel coal'], [8.5, 3.4, 'gauge', 'Let off steam'], [14.5, 3.4, 'stove', 'Stir the soup'], [18.5, 3.4, 'plates', 'Dry the plates'], [24.5, 3.4, 'helm', 'Hold her steady'], [28.5, 3.4, 'chart', 'Mark the chart'], [3.4, 11.5, 'glass', 'Tap the glass'], [3.4, 16.5, 'bunk', 'Make the bed'], [3.4, 19.5, 'trunk', 'Rope the trunk'], [13.4, 19.5, 'lamp', 'Trim the lamp'], [23.4, 16.5, 'pump', 'Pump'], [23.4, 19.5, 'patch', 'Plug the hole'], [26.5, 15.4, 'valve', 'Turn the valve']].map(([x, y, k, does]) => ({ x, y, k, does }));
export const BELL = { x: 16.5, y: 17.5 };
export const leakDef = id => id === 'leak' ? { name: 'The Leak', ring: true, games: true, leak: true, seed: 1, lvl: 1, top: 1, set: 'raft', gen: 'arena', size: LSIZE, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'Aboard the Perpetua, taking on water', eff: null } : null;
export function makeShip(z, def, FLOOR, WALL, VOID) {
  Object.assign(z, { def, seed: 1, mobs: [], chests: [], shrines: [], finds: [], scenes: [], smash: [], props: [], lights: [], npcs: [], exit: null }); for (let y = 0; y < LSIZE; y++) for (let x = 0; x < LSIZE; x++) z.set(x, y, x > 0 && y > 0 && x < 32 && y < 22 ? WALL : VOID);
  const open = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) z.set(x + i, y + j, FLOOR); }; for (const r of ROOMS) open(r.x, r.y, r.w, r.h); for (const x of [5, 15, 25]) { open(x, 9, 3, 1); open(x, 13, 3, 1); } for (const x of [11, 21]) { open(x, 5, 1, 2); open(x, 17, 1, 2); }
  z.spawn = { x: BELL.x + 1, y: BELL.y + 1.5 }; z.bossAt = { ...BELL }; for (const r of ROOMS) z.lights.push({ x: r.x + r.w / 2, y: r.y + r.h / 2, r: 6.5, k: 'candles' }); z.area = 460; return z;
}
/** Rooms, and doorways belong to whichever is nearer. */
export function roomAt(x, y) { let best = 3, bd = 99; for (let i = 0; i < ROOMS.length; i++) { const r = ROOMS[i], dx = Math.max(r.x - x, 0, x - r.x - r.w), dy = Math.max(r.y - y, 0, y - r.y - r.h), d = dx + dy; if (d < bd) { bd = d; best = i; } } return best; }
/** Nine of the thirteen, a different nine for everybody. */
export const listOf = (id, seed) => new Rng(`leak${seed}${id}`).shuffle(JOBS.map((_, i) => i)).slice(0, EACH);
export function safeLeak(v) { if (!v || typeof v !== 'object') return undefined; const int = q => clamp(Math.floor(+q) || 0, 0, 99999), o = { n: int(v.n), w: int(v.w), d: int(v.d), dw: int(v.dw), k: int(v.k), r: int(v.r) }; o.w = Math.min(o.w, o.n); o.d = Math.min(o.d, o.n); o.dw = Math.min(o.dw, o.d); return o.n ? o : undefined; }
/** What may be said about somebody. How much it weighs if you believe it. */
export const SAID = { did: 5, wet: 3, near: 1.7, with: -1.6, none: 0 }; const KIND = Object.keys(SAID);
export function saying(s, name) { const n = s[2] ? name(s[2]) : '', at = ROOMS[s[3]]?.name || 'the passage'; return { did: `${n} did it. I saw it done.`, wet: `${n} has wet feet. I saw the prints.`, near: `I saw ${n} in ${at}, just before.`, with: `${n} was with me, in ${at}.`, none: `I was in ${at}. I saw nobody.` }[s[1]] || ''; }

export class Leak extends Games {
  constructor(w) { super(w); this.leak = true; this.rounds = 1; this.order = []; this.wet = ''; this.bodies = []; this.votes = {}; this.says = []; this.prog = 0; this.darkTill = 0; this.call = null; this.sent = null; this.over = null; this.notes = new Map(); this.prints = []; this.flows = new Map(); this.fresh(); }
  fresh() { this.me = { vx: 0, vy: 0, slide: 0, cd: 0, walk: 0, v: 0, out: 0, moving: false, job: -1, work: 0, list: [], did: [], bell: 1, lamps: 14, soaked: -99 }; }
  // ---------- who is who ----------
  get on() { return this.phase === 'show' || this.phase === 'play'; } get in() { return this.order.includes(this.w.id); } get alive() { return this.phase === 'play' && this.in; }
  damp(id) { return !!id && id === this.wet; } gone_(id) { return !!this.outs[id]; } get ghost() { return this.gone_(this.w.id); } get dark() { return this.phase === 'play' && this.gone < this.darkTill; }
  ids() { return this.order; }
  all() {
    const w = this.w, out = this.men.map(id => { if (id === w.id) return { id, me: true, x: w.me.x, y: w.me.y, moving: this.me.moving, job: this.me.job, done: this.me.did.length }; const p = w.peers.get(id), g = Array.isArray(p?.gp) ? p.gp : []; return p && p.zone === w.zone.id ? { id, man: p, x: p.x, y: p.y, moving: !!g[3], job: num(g[0]) ? g[0] : -1, done: clamp(num(g[1]) ? g[1] : 0, 0, EACH) } : null; }).filter(Boolean);
    return out.concat(this.lads.map(l => ({ id: l.id, lad: l, x: l.x, y: l.y, moving: l.moving, job: l.job, done: l.did.length }))).map(o => ({ ...o, out: this.outs[o.id] ? 1 : 0 }));
  }
  up() { return this.all().filter(o => !o.out); }
  /** Whether somebody at one place sees another. In the dark only the damp one does. */
  sees(id, a, b) { const d = dist(a.x, a.y, b.x, b.y); if (d > FAR || this.dark && !this.damp(id) && d > 2.3) return false; return roomAt(a.x, a.y) === roomAt(b.x, b.y) || this.w.zone.sight(a.x, a.y, b.x, b.y); }
  hidden(id) { if (id === this.w.id || this.phase === 'wait' || this.phase === 'end' || this.phase === 'meet' || this.phase === 'tell' || !this.in) return false; if (this.gone_(id)) return !this.ghost; if (this.ghost || this.phase === 'show') return false; const l = this.lads.find(l => l.id === id) || this.w.peers.get(id); return !!l && !this.sees(this.w.id, this.w.me, l); } veils(id) { return this.hidden(id); }
  // ---------- the running order ----------
  start(seed = Math.random() * 1e6 | 0, wet = null) {
    const w = this.w; if (!w.owner || this.phase !== 'wait' && this.phase !== 'end') return; this.seed = seed; this.men = [w.id, ...this.others().map(p => p.id)].sort().slice(0, 8); const r = new Rng('leak' + seed), l = [...WHO]; this.lads = []; while (this.men.length + this.lads.length < LFULL) { const k = l.splice(r.int(0, l.length - 1), 1)[0]; this.lads.push(this.lad(k, r.range(.3, .95))); }
    this.order = r.shuffle([...this.men, ...this.lads.map(l => l.id)]); this.wet = wet ?? r.pick(this.order); this.pts = {}; this.round++; this.go('show', SHOW); for (const l of this.lads) Object.assign(l, this.place(l.id));
  }
  lad(k, sharp) { return { id: '*' + k, k, name: LADS[k].name, x: BELL.x, y: BELL.y, face: 0, sharp, vx: 0, vy: 0, slide: 0, cd: 0, walk: 0, moving: false, to: null, job: -1, work: 0, did: [], list: [], idle: 1 + Math.random() * 3, sus: {}, bell: 1, soaked: -99 }; }
  place(id) { const i = Math.max(0, this.order.indexOf(id)), a = i / Math.max(1, this.order.length) * TAU; return { x: BELL.x + C(a) * 2.3, y: BELL.y + S(a) * 2.3, face: a + Math.PI }; }
  go(phase, t) {
    const was = this.phase, w = this.w, key = this.round * 1e7 + this.seed, again = phase === 'show' && this.shown !== key; this.t = t; if (was === phase && !again) return; this.phase = phase;
    if (phase === 'show') { this.shown = key; this.gone = 0; this.done = false; this.over = null; this.outs = {}; this.bodies = []; this.votes = {}; this.says = []; this.prog = 0; this.darkTill = 0; this.call = null; this.sent = null; this.notes = new Map(); this.prints = []; this.fresh(); this.me.list = listOf(w.id, this.seed); for (const l of this.lads) Object.assign(l, { list: listOf(l.id, this.seed), did: [], job: -1, work: 0, to: null, sus: {}, bell: 1, cd: DRY * .8, soaked: -99, idle: 1 + Math.random() * 3 }); this.me.cd = DRY * .6; this.stand(); w.fx.push({ t: 'games', k: 'show' }, { t: 'sfx', k: this.damp(w.id) ? 'gulp' : 'toll1' }); }
    if (phase === 'play') { this.stop(); this.me.cd = Math.max(this.me.cd, DRY * .6); for (const l of this.lads) l.cd = Math.max(l.cd, DRY * .8); w.fx.push({ t: 'sfx', k: 'peal' }, { t: 'games', k: 'play' }); }
    if (phase === 'meet') { this.votes = {}; this.says = []; this.stand(); this.stop(); w.fx.push({ t: 'sfx', k: 'toll1' }, { t: 'games', k: 'meet' }, { t: 'shake', v: .2 }); if (w.owner) this.gather(); }
    if (phase === 'tell') { w.fx.push({ t: 'sfx', k: this.sent?.[0] ? 'plunk' : 'click' }, { t: 'games', k: 'tell' }); this.bodies = []; this.prints = []; } if (phase === 'end') this.settle();
  }
  stop() { this.me.job = -1; this.me.work = 0; this.me.vx = this.me.vy = 0; }
  stand() { const w = this.w; Object.assign(w.me, this.in ? this.place(w.id) : { x: BELL.x, y: BELL.y + 3 }, { dash: null, act: null }); }
  near() { if (this.phase !== 'wait' && !(this.phase === 'end' && this.t <= 0)) return null; if (!this.w.owner) return null; const n = this.others().length; return { k: 'games', label: this.phase === 'end' ? 'Another crossing' : n ? `Cast off, ${n + 1} of you` : 'Cast off' }; }
  // ---------- the one button ----------
  /** What it would do from here. Whoever is out can still mend things. */
  what(id = this.w.id, at = this.w.me, o = this.me) {
    if (this.phase !== 'play' || !this.order.includes(id)) return null; const ghost = this.gone_(id), damp = this.damp(id);
    if (!ghost && damp && o.cd <= 0) { const v = this.up().filter(q => q.id !== id && dist(q.x, q.y, at.x, at.y) < SOAK).sort((a, b) => dist(a.x, a.y, at.x, at.y) - dist(b.x, b.y, at.x, at.y))[0]; if (v) return { k: 'soak', id: v.id, x: v.x, y: v.y }; }
    if (!ghost) { const b = this.bodies.find(b => dist(b.x, b.y, at.x, at.y) < 2 && this.sees(id, at, b)); if (b) return { k: 'find', id: b.id, x: b.x, y: b.y }; }
    const j = damp && !ghost ? undefined : o.list.find(i => !o.did.includes(i) && dist(JOBS[i].x, JOBS[i].y, at.x, at.y) < 1.15); if (j !== undefined) return { k: 'job', i: j, x: JOBS[j].x, y: JOBS[j].y }; if (ghost) return null;
    if (o.bell > 0 && this.gone > 12 && dist(BELL.x, BELL.y, at.x, at.y) < 1.9) return { k: 'ring', x: BELL.x, y: BELL.y }; if (damp && o.lamps <= 0 && !this.dark) return { k: 'dark' }; return null;
  }
  act() { if (this.phase === 'play') return void this.tap(); this.start(); }
  tap() {
    if (!this.in) return false; if (this.phase !== 'play') return true; const w = this.w, m = this.me, q = this.what(); if (!q) return true;
    if (q.k === 'job') { if (m.job !== q.i) { m.job = q.i; m.work = WORK; w.me.face = Math.atan2(JOBS[q.i].k === 'glass' || q.i > 6 && q.i !== 12 ? 0 : -1, q.i < 6 || q.i === 12 ? 0 : -1); w.fx.push({ t: 'sfx', k: 'click' }); } return true; } this.stop();
    if (q.k === 'soak') this.tell(['k', w.id, q.id, R(q.x), R(q.y)]); if (q.k === 'find') this.tell(['b', w.id, q.id]); if (q.k === 'ring') { m.bell--; this.tell(['b', w.id, '']); } if (q.k === 'dark') { m.lamps = LAMPS; this.tell(['d', w.id]); } return true;
  }
  /** Said to everybody, and done here the same way. */
  tell(a) { this.w.send(['hw', ...a]); this.does(a); }
  does(a) {
    const w = this.w, [k, id, x] = a;
    if (k === 'k') { if (this.phase !== 'play' || !this.damp(id) || this.gone_(id) || this.gone_(x) || !this.order.includes(x) || x === id) return; this.wring(x, a[3], a[4], id); }
    if (k === 'd' && this.phase === 'play' && this.damp(id) && !this.dark) { this.darkTill = R(this.gone + DARK); w.fx.push({ t: 'sfx', k: 'valve' }, { t: 'games', k: 'dark' }); }
    if (k === 'b' && this.phase === 'play' && !this.gone_(id) && this.order.includes(id) && w.owner) { if (x && !this.bodies.some(b => b.id === x)) return; this.call = [id, x || '']; this.go('meet', MEET); }
    if (k === 'v' && this.phase === 'meet' && !this.gone_(id) && this.order.includes(id) && !(id in this.votes) && (x === '' || this.order.includes(x) && !this.gone_(x))) { this.votes[id] = x; w.fx.push({ t: 'sfx', k: 'pin' }); }
    if (k === 's' && this.phase === 'meet' && !this.gone_(id) && this.order.includes(id) && KIND.includes(x) && this.says.length < 40) { const s = [id, x, this.order.includes(a[3]) ? a[3] : '', clamp(a[4] | 0, 0, ROOMS.length - 1)]; if (this.says.filter(q => q[0] === id).length >= 3) return; this.says.push(s); w.fx.push({ t: 'sfx', k: 'snap' }); if (w.owner) this.listen(s); }
  }
  wring(id, x, y, by) {
    const w = this.w, me = id === w.id; if (!num(x) || !num(y)) return; this.outs[id] = Math.max(.01, R(this.gone)); this.bodies.push({ id, x, y, t: this.outs[id], r: roomAt(x, y) }); if (me) { this.stop(); w.fx.push({ t: 'sfx', k: 'hurt' }, { t: 'shake', v: .4 }, { t: 'games', k: 'out' }); }
    const o = by === w.id ? this.me : this.lads.find(l => l.id === by), here = this.all().find(q => q.id === by); if (o) { o.cd = DRY; o.soaked = this.gone; } if (by === w.id) { this.wrung = (this.wrung || 0) + 1; w.fx.push({ t: 'sfx', k: 'gulp' }); } this.feet = R(this.gone + WETFEET); const l = this.lads.find(l => l.id === id); if (l) { l.job = -1; l.to = null; l.cd = 0; }
    if (here) { w.fx.push({ t: 'ring', x, y, r: 1.4, el: 'cold' }); for (const q of this.watchers()) if (q.id !== by && q.id !== id && (this.sees(q.id, q, here) || this.sees(q.id, q, { x, y }))) this.note(q.id, by, { did: this.sees(q.id, q, here) }); }
  }
  heard(m, id) { if (m[0] !== 'hw' || m.length > 7) return; const own = this.w.peers.get(id)?.ow, who = String(m[2]); if (who !== id && !(own && who[0] === '*')) return; this.does([m[1], who, typeof m[3] === 'string' ? m[3] : '', m[4], m[5]]); }
  // ---------- what everybody remembers ----------
  watchers() { return this.up().filter(o => o.me || o.lad && this.w.owner); }
  /** By room, with when it began and when it was last so. */
  note(who, about, more) { const n = this.notes.get(who) || this.notes.set(who, new Map()).get(who), e = n.get(about) || n.set(about, { seg: [], wet: -99, did: -99 }).get(about); if (more?.did) e.did = this.gone; if (more?.wet) e.wet = this.gone; if (more && 'r' in more) { const l = e.seg.at(-1); if (l && l.r === more.r && this.gone - l.b < 1.6) l.b = this.gone; else { e.seg.push({ r: more.r, a: this.gone, b: this.gone }); if (e.seg.length > 7) e.seg.shift(); } } return e; }
  look() { const l = this.up(); for (const o of this.watchers()) for (const q of l) if (q.id !== o.id && this.sees(o.id, o, q)) this.note(o.id, q.id, { r: roomAt(q.x, q.y), wet: this.damp(q.id) && this.gone < (this.feet || 0) && q.moving && dist(o.x, o.y, q.x, q.y) < (o.me ? 5 : 3.4) && (o.me || Math.random() < .3) }); }
  /** The latest you know of somebody, for your own eyes. */
  lastOf(id) { const e = this.notes.get(this.w.id)?.get(id), s = e?.seg.at(-1); if (!e) return null; return { r: s ? s.r : -1, ago: s ? Math.round(this.gone - s.b) : 0, wet: e.wet > this.gone - 40, did: e.did > this.gone - 40 }; }
  // ---------- the meeting ----------
  gather() { this.metT = this.gone; this.said = 0; this.sayAt = 1.4; this.voteAt = new Map(); this.plans = this.lads.filter(l => !this.gone_(l.id)).sort(() => Math.random() - .5).map(l => [l, this.evidence(l)]); for (const l of this.lads) { l.job = -1; l.work = 0; l.to = null; l.vx = l.vy = 0; for (const k in l.sus) l.sus[k] *= .6; Object.assign(l, this.place(l.id)); } for (const [l, s] of this.plans) if (!this.damp(l.id)) this.weigh(l); for (const id of this.order) if (this.gone_(id)) for (const l of this.lads) delete l.sus[id]; }
  /** What one of them knows about the last soaking, for their own reckoning. */
  weigh(l) { const b = this.bodies.at(-1), n = this.notes.get(l.id); if (!n) return; for (const [id, e] of n) { if (this.gone_(id)) continue; let v = 0; if (e.did > -9) v += 12; if (e.wet > (b?.t ?? 1e9) - 1) v += 5; if (b) { if (e.seg.some(s => s.r === b.r && s.b > b.t - 13 && s.a < b.t + 4)) v += 2; if (e.seg.some(s => s.r !== b.r && s.a < b.t - .5 && s.b > b.t + .5)) v -= 5; } l.sus[id] = (l.sus[id] || 0) + v; } }
  evidence(l) {
    const b = this.bodies.at(-1), n = this.notes.get(l.id), here = roomAt(l.x, l.y), live = this.order.filter(id => id !== l.id && !this.gone_(id));
    if (this.damp(l.id)) { if (!b || Math.random() < .35) return [l.id, 'none', '', b && here === b.r ? (here + 1 + (Math.random() * 5 | 0)) % ROOMS.length : here]; const v = live[Math.random() * live.length | 0]; return [l.id, Math.random() < .25 ? 'wet' : 'near', v, b.r]; }
    let best = [0, 'none', '', here]; if (n) for (const [id, e] of n) { if (this.gone_(id)) continue; const add = (v, k, r) => { v += Math.random() * .3; if (v > best[0]) best = [v, k, id, r]; }; if (e.did > -9) add(9, 'did', b?.r ?? here); if (b && e.wet > b.t - 1) add(8, 'wet', b.r); if (b) for (const s of e.seg) { if (s.r === b.r && s.b > b.t - 13 && s.a < b.t + 4) add(4, 'near', b.r); if (s.r !== b.r && s.a < b.t - .5 && s.b > b.t + .5) add(3, 'with', s.r); } } return [l.id, ...best.slice(1)];
  }
  /** Something has been said, and the harbour folk make of it what they can. */
  listen(s) {
    const [who, k, about] = s, b = this.bodies.at(-1); for (const l of this.lads) { if (this.gone_(l.id) || l.id === who || this.damp(l.id)) continue; const n = this.notes.get(l.id), mine = n?.get(about), alibi = b && mine?.seg.some(q => q.r !== b.r && q.a < b.t - .5 && q.b > b.t + .5); if (about === l.id) { if (SAID[k] > 0) l.sus[who] = (l.sus[who] || 0) + 1.6; continue; } if (alibi && SAID[k] > 0) { l.sus[who] = (l.sus[who] || 0) + 3.5; continue; } const trust = clamp(1 - Math.max(0, l.sus[who] || 0) / 7, .1, 1); if (about) l.sus[about] = (l.sus[about] || 0) + SAID[k] * trust * (.65 + l.sharp * .4); }
    if (who[0] !== '*') for (const [id, t] of this.voteAt || []) this.voteAt.set(id, Math.max(t, MEET - this.t + 1.5 + Math.random() * 2));
  }
  meeting(dt) {
    if (this.metT !== this.gone || !this.plans) { const late = this.says.length || Object.keys(this.votes).length || this.t < MEET - 1; if (this.metT !== this.gone || !this.plans) this.gather(); if (late) this.said = this.plans.length; if (late) for (const [l] of this.plans) this.voteAt.set(l.id, MEET - this.t + 1 + Math.random() * 6); } const at = MEET - this.t; if (this.said < this.plans.length && at >= this.sayAt) { const [l, s] = this.plans[this.said++]; this.sayAt = at + 1.5; if (!this.gone_(l.id)) this.tell(['s', ...s]); if (this.said === this.plans.length) for (const [q] of this.plans) this.voteAt.set(q.id, at + 2 + Math.random() * 7); }
    for (const [id, t] of this.voteAt) if (at >= t && !(id in this.votes)) this.tell(['v', id, this.choose(this.lads.find(l => l.id === id))]);
    const here = this.up(), wait = here.filter(o => !(o.id in this.votes)); if (at > 3 && !wait.length && (this.hush = (this.hush || 0) + dt) > 1 || this.t <= 0) { this.hush = 0; this.count(); }
  }
  choose(l) { const live = this.order.filter(id => id !== l.id && !this.gone_(id)); if (this.damp(l.id)) { const n = {}; for (const s of this.says) if (SAID[s[1]] > 0 && s[2] !== l.id) n[s[2]] = (n[s[2]] || 0) + SAID[s[1]]; for (const v of Object.values(this.votes)) if (v && v !== l.id) n[v] = (n[v] || 0) + 1; const best = live.filter(id => n[id]).sort((a, b) => n[b] - n[a])[0]; return best && Math.random() < .85 ? best : ''; } const best = live.map(id => [(l.sus[id] || 0) + Math.random() * (1.6 - l.sharp), id]).sort((a, b) => b[0] - a[0])[0]; return best && best[0] > 4.1 ? best[1] : ''; }
  tallyOf() { const n = {}; for (const v of Object.values(this.votes)) n[v] = (n[v] || 0) + 1; return n; }
  count() { const n = this.tallyOf(), l = Object.entries(n).sort((a, b) => b[1] - a[1]), top = l[0], out = top && top[0] && !(l[1]?.[1] === top[1]) ? top[0] : ''; this.sent = [out, out && this.damp(out) ? 1 : 0]; if (out) { this.outs[out] = Math.max(.01, R(this.gone)); if (!this.damp(out)) for (const l of this.lads) for (const s of this.says) if (s[2] === out && SAID[s[1]] > 0) l.sus[s[0]] = (l.sus[s[0]] || 0) + (s[1] === 'did' ? 6 : 1.3); } this.go('tell', TELLS); }
  // ---------- a moment of it ----------
  step(dt) {
    const w = this.w, me = w.me, m = this.me, play = this.phase === 'play'; me.life = w.st.maxLife; me.dead = false; me.safe = .5; me.dash = null; if (this.t > 0) this.t -= dt; if (play) this.gone += dt; const free = play || this.phase === 'wait' || this.phase === 'end' || !this.in;
    if (m.job >= 0 && (me.mx || me.my)) { m.job = -1; m.work = 0; } this.run(m, me, free && m.job < 0 ? me.mx : 0, free && m.job < 0 ? me.my : 0, dt, this.ghost && play ? PACE * 1.2 : PACE); me.moving = m.moving; me.walk = (me.walk || 0) + (m.moving ? dt * PACE : 0); if (play && this.in) { if (this.damp(w.id) && !this.ghost) this.pretend(m, dt); else this.toil(m, dt, true); }
    for (const l of this.lads) { if (w.owner) { if (play) { this.toil(l, dt); this.mind(l, dt); } const q = play && l.job < 0 ? this.toward(l) : null, d = q ? dist(l.x, l.y, q.x, q.y) : 0; this.run(l, l, d > .08 ? (q.x - l.x) / d : 0, d > .08 ? (q.y - l.y) / d : 0, dt, PACE * .96); } else { const k = 1 - Math.exp(-dt * 11), x = l.x, y = l.y; if (dist(l.x, l.y, l.sx ?? l.x, l.sy ?? l.y) > 4) { l.x = l.sx; l.y = l.sy; } else { l.x += ((l.sx ?? l.x) - l.x) * k; l.y += ((l.sy ?? l.y) - l.y) * k; } const d = dist(x, y, l.x, l.y); l.moving = d > dt * .4; if (l.moving) l.walk += d; } }
    if (play) { if ((this.lookT = (this.lookT || 0) - dt) <= 0) { this.lookT = .22; this.look(); if (this.gone < (this.feet || 0)) { const o = this.up().find(o => this.damp(o.id)); if (o?.moving) this.prints.push({ x: o.x, y: o.y, t: 0, a: o.lad ? o.lad.face : o.me ? me.face : o.man.face || 0 }); } } } for (const q of this.prints) q.t += dt; this.prints = this.prints.filter(q => q.t < 9); if (w.owner) this.lead(dt);
  }
  /** The damp one only has to stand by something to look busy. */
  pretend(m, dt) { m.lamps = Math.max(0, m.lamps - dt); const j = m.moving ? -1 : JOBS.findIndex(j => dist(j.x, j.y, this.w.me.x, this.w.me.y) < 1.15); m.job = j; m.work = j < 0 ? 0 : m.work > 0 ? m.work - dt : WORK; }
  /** Standing at a job until it is done. */
  toil(o, dt, mine) { if ('lamps' in o) o.lamps = Math.max(0, o.lamps - dt); if (o.job < 0) return; if ((o.work -= dt) > 0) return; const i = o.job; o.job = -1; if (!o.did.includes(i)) o.did.push(i); if (mine) this.w.fx.push({ t: 'sfx', k: 'pick' }, { t: 'word', x: JOBS[i].x, y: JOBS[i].y, v: 'Done' }); else o.idle = 1.5 + Math.random() * 7; }
  lead(dt) {
    if (this.phase === 'wait' || this.phase === 'end') return; const w = this.w, here = this.all(), has = new Set(here.map(o => o.id)); for (const id of this.order) if (!has.has(id) && !this.outs[id]) this.outs[id] = .01; if (this.phase === 'show') { if (this.t <= 0) this.go('play', 0); return; } if (this.phase === 'meet') return this.meeting(dt);
    const crew = here.filter(o => !this.damp(o.id)); this.prog = crew.length ? R(crew.reduce((n, o) => n + o.done, 0) / (crew.length * EACH)) : 0; if (this.phase === 'tell' && this.t > 0) return; const live = here.filter(o => !o.out), end = !live.some(o => this.damp(o.id)) ? 'dry' : this.prog >= 1 ? 'mended' : live.length <= 2 ? 'sunk' : null;
    if (end) { this.over = end; this.pts = {}; for (const id of this.order) this.pts[id] = this.damp(id) === (end === 'sunk') ? 1 : 0; return this.go('end', 5); } if (this.phase === 'tell') { this.call = null; this.sent = null; for (const l of this.lads) { l.cd = DRY * .75; l.idle = Math.random() * 2; } this.go('play', 0); }
  }
  // ---------- the harbour folk ----------
  /** The way there, by the tile. Worked out once for each place anybody goes. */
  flow(x, y) { const n = LSIZE, k = (x | 0) + (y | 0) * n, got = this.flows.get(k); if (got) return got; const f = new Int16Array(n * n).fill(-1), q = [k], z = this.w.zone; f[k] = 0; for (let i = 0; i < q.length; i++) { const c = q[i], cx = c % n, cy = c / n | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = cx + dx, y = cy + dy, j = x + y * n; if (x < 0 || y < 0 || x >= n || y >= n || f[j] >= 0 || !z.free(x + .5, y + .5, .1)) continue; f[j] = f[c] + 1; q.push(j); } } if (this.flows.size > 80) this.flows.clear(); this.flows.set(k, f); return f; }
  toward(l) { if (!l.to) return null; if (dist(l.x, l.y, l.to.x, l.to.y) < 1.5 && this.w.zone.sight(l.x, l.y, l.to.x, l.to.y)) return l.to; const f = this.flow(l.to.x, l.to.y), n = LSIZE, cx = l.x | 0, cy = l.y | 0, at = f[cx + cy * n]; let best = null, bs = at < 0 ? 1e9 : at; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = f[cx + dx + (cy + dy) * n]; if (v < 0 || v >= bs) continue; if (dx && dy && (f[cx + dx + cy * n] < 0 || f[cx + (cy + dy) * n] < 0)) continue; bs = v; best = { x: cx + dx + .5, y: cy + dy + .5 }; } return best || l.to; }
  mind(l, dt) {
    const w = this.w, damp = this.damp(l.id), ghost = this.gone_(l.id); if (l.job >= 0 && !damp) { if (!ghost) this.spot(l, dt); return; } if (!ghost && this.spot(l, dt)) return; l.idle -= dt;
    if (damp && !ghost) {
      const near = this.up().filter(o => o.id !== l.id && this.sees(l.id, l, o)), v = near.filter(o => !near.some(q => q.id !== o.id && this.sees(q.id, q, o))).sort((a, b) => dist(a.x, a.y, l.x, l.y) - dist(b.x, b.y, l.x, l.y))[0];
      if (l.cd <= 0 && v) { l.job = -1; l.to = { x: v.x, y: v.y }; if (dist(v.x, v.y, l.x, l.y) < SOAK * .85) { l.arm = (l.arm || 0) + dt; if (l.arm > .35 + (1 - l.sharp) * .7) { l.arm = 0; this.tell(['k', l.id, v.id, R(v.x), R(v.y)]); const a = [0, 1, 2, 4, 5, 6].filter(i => i !== roomAt(l.x, l.y)), r = ROOMS[a[Math.random() * a.length | 0]]; l.to = { x: r.x + 2.5 + (r.w - 5) * Math.random(), y: r.y + 2.5 + (r.h - 5) * Math.random() }; l.away = true; l.lamps0 = this.gone; } } else l.arm = 0; return; }
      if (l.cd < 4 && near.length > 1 && this.gone > (l.nextDark || 25) && Math.random() < dt * .25) { l.nextDark = this.gone + LAMPS + Math.random() * 20; this.tell(['d', l.id]); } if (l.job >= 0) return;
    }
    if (l.to && !l.plan && dist(l.x, l.y, l.to.x, l.to.y) < .5) { l.to = null; l.away = false; } if (l.plan && dist(l.x, l.y, l.to?.x ?? -9, l.to?.y ?? -9) < .3) { l.job = l.plan - 1; l.work = WORK * (1 + (1 - l.sharp) * .5); l.plan = 0; l.to = null; return; }
    if (l.to || l.idle > 0) return; let left = l.list.filter(i => !l.did.includes(i)); if (damp && !left.length) { l.did = []; left = l.list; } if (left.length) { const i = left.map(i => [dist(JOBS[i].x, JOBS[i].y, l.x, l.y) + Math.random() * 13, i]).sort((a, b) => a[0] - b[0])[0][1]; l.plan = i + 1; l.to = { x: JOBS[i].x, y: JOBS[i].y }; } else if (!ghost) { const o = this.up().filter(o => o.id !== l.id); const q = o[Math.random() * o.length | 0]; if (q) l.to = { x: (q.x | 0) + .5, y: (q.y | 0) + .5 }; l.idle = 2 + Math.random() * 4; }
  }
  /** Somebody lying there: after a moment, the bell. Not if you put them there. */
  spot(l, dt) { const b = this.bodies.find(b => this.sees(l.id, l, b) && dist(b.x, b.y, l.x, l.y) < 6.5); if (!b || this.damp(l.id) && Math.random() > dt * .02) { l.shock = 0; return false; } l.shock = (l.shock || 0) + dt; if (l.shock < .5 + (1 - l.sharp) * .7 && !this.damp(l.id)) return false; l.shock = 0; this.tell(['b', l.id, b.id]); return true; }
  // ---------- for whoever has only just come, and at the end ----------
  get mine() { return this.phase === 'wait' ? null : [this.me.job, this.me.did.length, 0, this.me.moving ? 1 : 0]; }
  get state() { return ['l', PH.indexOf(this.phase), R(this.t), this.round, this.seed, R(this.gone), this.men, this.order, this.lads.map(l => [l.k, R(l.x), R(l.y), R(l.face), l.job, l.did.length]), this.wet, this.outs, this.bodies.map(b => [b.id, R(b.x), R(b.y), b.t]), this.votes, this.says, this.prog, this.darkTill, this.call, this.sent, this.over, R(this.feet || 0)]; }
  follow(s) {
    const obj = o => o && typeof o === 'object' && !Array.isArray(o), arr = (a, n) => Array.isArray(a) && a.length <= n; if (!Array.isArray(s) || s[0] !== 'l' || s.length < 20 || !PH[s[1]] || !s.slice(2, 6).every(num) || !arr(s[6], 8) || !arr(s[7], 8) || !arr(s[8], LFULL) || !obj(s[10]) || !arr(s[11], 8) || !obj(s[12]) || !arr(s[13], 40) || !num(s[14]) || !num(s[15])) return;
    this.men = s[6].map(String); this.order = s[7].map(String); this.round = clamp(Math.floor(s[3]), 0, 9999); this.seed = Math.floor(s[4]); this.wet = String(s[9] || ''); if (Math.abs(this.gone - s[5]) > .3) this.gone = s[5]; const keep = [];
    for (const q of s[8]) { if (!Array.isArray(q) || !Object.hasOwn(LADS, q[0]) || !q.slice(1, 6).every(num)) continue; const l = this.lads.find(l => l.k === q[0]) || { ...this.lad(q[0], .5), x: q[1], y: q[2] }, n = clamp(q[5] | 0, 0, EACH); Object.assign(l, { sx: q[1], sy: q[2], face: q[3], job: clamp(q[4] | 0, -1, JOBS.length - 1) }); if (!l.list.length) l.list = listOf(l.id, this.seed); if (l.did.length !== n) l.did = l.list.slice(0, n); keep.push(l); } this.lads = keep;
    const known = id => this.order.includes(id); this.call = arr(s[16], 2) ? s[16].map(String) : null; this.sent = arr(s[17], 2) ? [String(s[17][0]), +s[17][1] ? 1 : 0] : null; this.over = ['dry', 'mended', 'sunk'].includes(s[18]) ? s[18] : null; if (this.over) this.pts = Object.fromEntries(this.order.map(id => [id, this.damp(id) === (this.over === 'sunk') ? 1 : 0])); this.go(PH[s[1]], s[2]); this.prog = clamp(s[14], 0, 1); this.darkTill = s[15]; if (num(s[19])) this.feet = s[19];
    for (const [k, v] of Object.entries(s[10]).slice(0, 8)) if (known(k) && num(v) && !this.outs[k]) { this.outs[k] = v; if (k === this.w.id) this.stop(); } if (this.phase === 'play') { for (const b of s[11]) if (Array.isArray(b) && known(b[0]) && b.slice(1, 4).every(num) && !this.bodies.some(q => q.id === b[0])) this.bodies.push({ id: b[0], x: b[1], y: b[2], t: b[3], r: roomAt(b[1], b[2]) }); }
    if (this.phase === 'meet' || this.phase === 'tell') { for (const [k, v] of Object.entries(s[12]).slice(0, 8)) if (known(k) && !(k in this.votes)) this.votes[k] = known(v) ? v : ''; if (s[13].length > this.says.length) this.says = s[13].filter(q => arr(q, 4) && known(q[0]) && KIND.includes(q[1])).map(q => [q[0], q[1], known(q[2]) ? q[2] : '', clamp(q[3] | 0, 0, ROOMS.length - 1)]); }
  }
  table() { return this.order.map(id => ({ id, name: this.name(id), n: this.pts[id] || 0, me: id === this.w.id, k: this.lads.find(l => l.id === id)?.k })).sort((a, b) => b.n - a.n); }
  /** The logbook: crossings, won, times you were the leak and got away with it, how many you soaked, how often you voted right. */
  mark(ch, place) { const q = ch.leak ||= { n: 0, w: 0, d: 0, dw: 0, k: 0, r: 0 }, up = k => { q[k] = Math.min(99999, q[k] + 1); }; up('n'); if (!place) up('w'); if (this.damp(this.w.id)) { up('d'); if (!place) up('dw'); } q.k = Math.min(99999, q.k + (this.wrung || 0)); q.r = Math.min(99999, q.r + (this.right || 0)); this.wrung = this.right = 0; }
}
