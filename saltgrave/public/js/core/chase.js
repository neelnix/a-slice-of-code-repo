// A run against somebody who is not here. The same map, the same creatures and the same boss for both of you, each at your own level; their shape runs beside you, where they were at that moment.
// It is a timed run like the Tide Table's: thin out what lives there, the seal comes off the boss, and the clock stops when it falls.
import { CLASSES, MONSTERS, ZONES } from './data.js'; import { Race } from './race.js'; import { Rng, hash } from './rng.js'; import { trailAt } from './cellar.js'; import { words } from './yarn.js';
const SETS = ['flats', 'wreck', 'chapel', 'crypt', 'foundry', 'throne', 'shelf', 'glass'], BOSS = ['pinch', 'morrow', 'bishop', 'gaoler', 'crucible', 'fathom', 'anglermother', 'saint'], KIND = [...new Set(SETS.slice(0, 5).flatMap(k => ZONES[k].mobs))];
export const STEP = .3, LONG = 480, CHASE_FROM = 1, KEEP_RUNS = 5, SEED = /^[0-9a-z]{1,7}$/;
const p2 = v => Math.max(0, Math.min(1295, Math.round(v * 10))).toString(36).padStart(2, '0');
export const chaseId = (seed, lvl) => `race.${seed}.${Math.max(2, Math.min(60, lvl | 0))}`;
export const todaySeed = (d = new Date()) => (hash(`run ${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`) >>> 0).toString(36);
export const newSeed = () => (Math.random() * 2 ** 32 >>> 0).toString(36);
export function chaseDef(id) {
  const m = /^race\.([0-9a-z]{1,7})\.([1-9]\d?)$/.exec(id); if (!m || m[2] > 60) return null; const rng = new Rng('chase' + m[1]), set = rng.pick(SETS), lvl = +m[2];
  return { ...ZONES[set], base: undefined, name: `A run through ${ZONES[set].name.replace(/^The /, 'the ')}`, race: 4, chase: m[1], seed: hash('chase' + m[1]) >>> 1 || 1, lvl, top: lvl + 1, mobs: rng.shuffle([...KIND]).slice(0, 3), boss: rng.pick(BOSS), with: null, within: null, next: 'quay', prev: 'quay', mods: [], eff: { hp: .8, dmg: .8, spd: 1, packs: .7, rares: .6, bonus: 0, dark: false, bossHp: .4 }, blurb: 'Thin them out and the seal comes off. Then the boss.' };
}
export const placeOf = seed => ZONES[new Rng('chase' + seed).pick(SETS)].name;
/** Somebody's run, checked: who they are, how long it took, where they were and how far they had got. */
export function safeRun(v) {
  if (!v || typeof v !== 'object' || typeof v.s !== 'string' || !SEED.test(v.s) || typeof v.c !== 'string' || !Object.hasOwn(CLASSES, v.c) || !Number.isFinite(v.t) || v.t < 5 || v.t > LONG || typeof v.g !== 'string' || typeof v.f !== 'string') return null;
  const n = Math.ceil(v.t / STEP) + 2; if (!/^([0-9a-z]{4})+$/.test(v.g) || v.g.length > n * 4 || v.g.length < (n - 5) * 4 || !/^[0-9a-z]*$/.test(v.f) || v.f.length > LONG) return null;
  const told = Array.isArray(v.told) && typeof v.told[0] === 'string' && Number.isFinite(v.told[1]) && v.told[1] >= 5 && v.told[1] <= LONG ? [words(v.told[0], 16) || 'Somebody', Math.round(v.told[1] * 10) / 10] : null;
  return { s: v.s, n: words(v.n, 16) || 'Somebody', c: v.c, l: Math.max(1, Math.min(60, Math.round(+v.l) || 1)), k: typeof v.k === 'string' ? v.k.slice(0, 200) : '', t: Math.round(v.t * 10) / 10, g: v.g, f: v.f, ...(told ? { told } : {}) };
}
export function safeRuns(v) { const out = []; for (const q of Array.isArray(v) ? v : []) { if (typeof q?.s !== 'string' || !SEED.test(q.s) || out.some(o => o.s === q.s)) continue; const me = safeRun(q.me), them = safeRun(q.them), o = { s: q.s, me: me?.s === q.s ? me : null, them: them?.s === q.s ? them : null, last: Number.isFinite(q.last) && q.last >= 5 && q.last < 36000 ? q.last : 0 }; if (o.me || o.them || o.last) out.push(o); } return out.slice(0, KEEP_RUNS); }
export const safeChased = v => { if (!v || typeof v !== 'object') return undefined; const n = x => Math.max(0, Math.min(99999, Math.floor(+x) || 0)); return { n: n(v.n), b: n(v.b) }; };
export class Chase extends Race {
  constructor(w) { super(w); this.them = w.rival || null; w.rival = null; this.g = ''; this.f = ''; this.next = 0; this.at = null; }
  /** Where they were, and how far they had got, at this moment of their own run. */
  ghost() { return this.them && !this.over ? trailAt(this.them.g, this.t, STEP) : null; }
  get theirs() { const f = this.them?.f; return f ? this.t >= this.them.t ? 2 : parseInt(f[Math.min(f.length - 1, this.t | 0)], 36) / 35 : 0; }
  step(dt) {
    if (this.over) return; super.step(dt); const m = this.w.me; if (this.t < LONG) { while (this.next <= this.t) { this.g += p2(m.x) + p2(m.y); this.next += STEP; } while (this.f.length <= this.t) this.f += Math.min(35, Math.floor(this.fill * 35)).toString(36); }
    const q = this.ghost(); if (q) { const e = this.at ||= { x: q.x, y: q.y, face: 0, walk: 0 }; if (q.moving) { e.face = Math.atan2(q.dy, q.dx); e.walk += Math.min(1, Math.hypot(q.x - e.x, q.y - e.y)); } e.x = q.x; e.y = q.y; e.moving = q.moving; e.over = q.over; } else this.at = null;
    if (this.them && !this.told && this.t >= this.them.t) { this.told = true; this.w.say(`${this.them.n} is done`, 'bad'); }
  }
  win() { if (this.over) return; this.over = this.open = true; const w = this.w, t = Math.round(this.t * 10) / 10; w.after(1.4, () => w.fx.push({ t: 'chaseover', time: t, s: w.zone.def.chase, g: this.g, f: this.f, them: this.them })); w.refresh(); }
}
