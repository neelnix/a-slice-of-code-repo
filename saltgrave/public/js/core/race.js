// The Tide Table: three runs a week against the clock, the same map, monsters and boss for everybody. The boss is
// sealed in until enough of what lives there is dead. A party shares one clock: whoever has been there longest sets it.
import { CLASSES, DEEP_MODS, MONSTERS, RARE_MODS, ZONES } from './data.js';
import { makeItem } from './items.js';
import { Rng, hash } from './rng.js';
// boss: seconds a good fight takes for each point of the boss's life. soft: less of that life, where fights ran too long.
export const DEPTHS = [
  { name: 'Ebb', deep: 1, tier: 3, lvl: 31, boss: .9, slow: 1, sets: ['flats', 'wreck', 'chapel', 'crypt'], bosses: ['pinch', 'morrow', 'bishop', 'gaoler'] },
  { name: 'Slack water', deep: 6, tier: 6, lvl: 37, boss: 1.15, slow: 1, sets: ['foundry', 'throne', 'shelf', 'glass'], bosses: ['crucible', 'fathom', 'anglermother', 'saint', 'bishop'] },
  { name: 'Spring tide', deep: 10, tier: 9, lvl: 44, boss: 1.9, soft: .65, slow: 1.2, sets: ['brink', 'drain', 'works', 'above'], bosses: ['returning', 'halloran', 'tidewinder', 'moon', 'fathom'] },
];
export const MEDALS = ['', 'Bronze', 'Silver', 'Gold'], SHARE = .6;
export const weekNow = (now = Date.now()) => Math.floor((now / 864e5 + 3) / 7); // turns over on Monday, at midnight UTC, for everyone
export const weekLeft = (now = Date.now()) => (weekNow(now) + 1) * 7 * 864e5 - 3 * 864e5 - now;
export const raceId = (d, w = weekNow()) => `race${d}w${w}`;
export function raceDef(id) {
  const m = /^race([1-3])w(\d{1,5})$/.exec(id); if (!m) return null; const d = DEPTHS[m[1] - 1], rng = new Rng('race' + id), src = ZONES[rng.pick(d.sets)], mods = rng.shuffle(Object.keys(DEEP_MODS).filter(k => k !== 'hexed' && !(k === 'grim' && d.tier > 8))).slice(0, 2);
  const eff = { hp: 1 + d.tier * .06, dmg: 1 + d.tier * .035, spd: 1, packs: 1, rares: 1, bonus: 20 + d.tier * 5, dark: false }; for (const k of mods) { const q = DEEP_MODS[k]; for (const x of ['hp', 'dmg', 'spd', 'packs', 'rares']) if (q[x]) eff[x] *= q[x]; if (q.dark) eff.dark = true; if (q.bossHp) eff.bossHp = 1.35; } if (d.soft) eff.bossHp = (eff.bossHp || 1) * d.soft;
  const mobs = rng.shuffle(Object.keys(MONSTERS).filter(k => !MONSTERS[k].boss && !MONSTERS[k].treasure && !MONSTERS[k].late)).slice(0, 4);
  return { ...src, name: `${d.name}, the Tide Table`, race: +m[1], week: +m[2], seed: hash(id) >>> 1 || 1, lvl: d.lvl, top: d.lvl + 1, mobs, boss: rng.pick(d.bosses), with: null, next: 'quay', prev: 'quay', mods, eff, blurb: mods.map(k => DEEP_MODS[k].name).join('. ') };
}
const weigh = m => m.add || m.def.boss || m.def.treasure ? 0 : [1, 1.5, 4][m.rar] || 0;
// Seconds for gold, silver and bronze, from how much there is to kill and how far there is to walk.
export function pars(z) {
  const d = DEPTHS[z.def.race - 1] || { boss: 1, slow: 1 }; let w = 0; for (const m of z.mobs) if (!MONSTERS[m.type].boss) w += MONSTERS[m.type].hp * [1, 1.9, 4.5][m.rar] * (m.mods || []).reduce((v, k) => v * (RARE_MODS[k].hp || 1), 1); const walk = Math.hypot(z.bossAt.x - z.spawn.x, z.bossAt.y - z.spawn.y);
  const gold = Math.round((d.boss * MONSTERS[z.def.boss].hp * (z.def.eff.bossHp || 1) / (d.soft || 1) + w * SHARE * .5 * z.def.eff.hp * d.slow + walk * 1.1) / 5) * 5; return [gold, Math.round(gold * .3) * 5, Math.round(gold * .44) * 5];
}
export const medalFor = (t, p) => t <= p[0] ? 3 : t <= p[1] ? 2 : t <= p[2] ? 1 : 0;
export const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export class Race {
  constructor(w) { this.w = w; this.t = 0; this.open = this.over = false; this.pars = pars(w.zone); this.need = [...w.mobs.values()].reduce((v, m) => v + weigh(m), 0) * SHARE; this.got = 0; this.scan = 0; }
  get fill() { return Math.min(1, this.got / this.need); }
  get medal() { return medalFor(this.t, this.pars); }
  step(dt) {
    if (this.over) return; const w = this.w; this.t += dt; for (const p of w.inZone()) if (p.fresh && p.rt > this.t && p.rt < 36000) this.t = p.rt;
    if (this.open || (this.scan -= dt) > 0) return; this.scan = .2; this.got = 0; for (const m of w.mobs.values()) if (m.dead) this.got += weigh(m);
    if (this.got >= this.need) { this.open = true; w.say(`The seal is off ${w.mobs.get(0).def.name}`, 'good'); w.fx.push({ t: 'sfx', k: 'wave' }); }
  }
  win(m) {
    if (this.over) return; this.over = this.open = true; const w = this.w, d = w.zone.def, r = finishRace(w.ch, d.race, d.week, this.t, this.medal, w.inZone().length + 1), here = (o, u) => w.drop([{ k: 'item', item: makeItem({ lvl: m.lvl, rar: 3 }) }], m.x, m.y);
    for (let i = 0; i < r.uniques; i++) here(); w.after(2.6, () => w.fx.push({ ...r, t: 'raceover', time: r.t, d: d.race })); w.refresh();
  }
}
const fresh = w => ({ w, t: [0, 0, 0], m: [0, 0, 0], p: [1, 1, 1] });
export const raceRow = (ch, w = weekNow()) => ch.race?.w === w ? ch.race : fresh(w);
// The first finish at each depth pays, and so does each medal the first time you reach it that week.
export function finishRace(ch, d, week, t, medal, party = 1) {
  t = Math.round(t * 10) / 10; const out = { t, medal, party, uniques: 0, pearls: 0, teeth: 0, best: 0, first: false }; if (week < weekNow() - 1 || week > weekNow() || ch.race?.w > week) return out; const r = ch.race = ch.race?.w === week ? ch.race : fresh(week), i = d - 1; out.best = r.t[i]; out.first = !r.t[i];
  if (out.first) { out.uniques++; out.pearls += 3; } for (let k = r.m[i] + 1; k <= medal; k++) { ch.medals[k - 1]++; if (k === 1) out.pearls += 2; if (k === 2) out.uniques++; if (k === 3) out.teeth++; }
  r.m[i] = Math.max(r.m[i], medal); if (!r.t[i] || t < r.t[i]) { r.t[i] = t; r.p[i] = Math.min(9, party); } for (const c of ['making', 'chaos']) ch.cur[c] = (ch.cur[c] || 0) + out.pearls; ch.teeth = (ch.teeth || 0) + out.teeth; return out;
}
const num = (v, a, b, or) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : or;
export const safeRace = v => v && Number.isInteger(v.w) && v.w > 0 && v.w < 1e5 ? { w: v.w, t: [0, 1, 2].map(i => num(v.t?.[i], 0, 36000, 0)), m: [0, 1, 2].map(i => Math.round(num(v.m?.[i], 0, 3, 0))), p: [0, 1, 2].map(i => Math.round(num(v.p?.[i], 1, 9, 1))) } : null;
export const safeMedals = v => [0, 1, 2].map(i => Math.round(num(v?.[i], 0, 9999, 0)));
// ---------- the board ----------
// One line for each depth: the best of your characters this week. Lines from other people are rebuilt field by field.
export const myLines = (chars, w = weekNow()) => [0, 1, 2].map(i => { let b = null; for (const c of chars) { const r = raceRow(c, w); if (r.t[i] && (!b || r.t[i] < b.t)) b = { n: String(c.name).slice(0, 16), c: c.cls, l: c.lvl, t: r.t[i], m: r.m[i], p: r.p[i] }; } return b; });
export function safeLine(v) { return v && typeof v === 'object' && typeof v.n === 'string' && v.n.trim() && Object.hasOwn(CLASSES, v.c) && Number.isFinite(v.t) && v.t >= 5 && v.t < 36000 ? { n: v.n.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g, '').slice(0, 16), c: v.c, l: Math.round(num(v.l, 1, 60, 1)), t: v.t, m: Math.round(num(v.m, 0, 3, 0)), p: Math.round(num(v.p, 1, 9, 1)) } : null; }
