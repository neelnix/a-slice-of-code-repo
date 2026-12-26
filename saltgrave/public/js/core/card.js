// Postcards. A card is not a picture: it is where you stood, who was there and what you wrote. Whoever looks at it draws it again.
import { CLASSES, MONSTERS, QUESTS, ZONES } from './data.js';
import { SHELLS } from './steed.js';
import { CATS } from './finds.js';
import { safeTown } from './harbour.js';
import { today } from './jobs.js';
export const RACK = { k: 'postrack', name: 'Postcards', x: 20.4, y: 34.2 }, CARD_FROM = 1, PINNED = 4, KEPT = 24, WORDS = 110, VIEWS = 18;
export const POSES = [['stand', 'Standing'], ['stride', 'Off somewhere'], ['swing', 'Showing off'], ['jump', 'Jumping'], ['lie', 'Lying down']];
export const FRAMES = [['white', 'Plain'], ['sun', 'Sunny'], ['ink', 'Night'], ['air', 'Airmail']];
const num = (v, a, b, d = a) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : d, one = v => Math.round(v * 10) / 10, clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ').replace(/ {2,}/g, ' ').trim().slice(0, n);
export const canCard = w => Object.hasOwn(ZONES, w.zone.id) && !w.me.dead && !w.fall && !w.voyage && !w.snow?.on;
const person = (n, c, w, x, y, f, q, r, t) => ({ n: clean(n, 16), c, w, x: one(x), y: one(y), f: one(f), q, ...(r ? { r } : {}), ...(t !== undefined && t >= 0 ? { t } : {}) });
// The place as it is round you this moment.
export function takeCard(w, code) {
  const me = w.me, near = o => Math.abs(o.x - o.y - (me.x - me.y)) < 11 && Math.abs(o.x + o.y - me.x - me.y) < 14, ch = w.ch, z = w.zone;
  return safeCard({ z: z.id, s: z.seed, x: me.x, y: me.y, w: 0, q: QUESTS.filter(k => ch.quests.includes(k.id)).length, tn: z.def.town ? ch.town : undefined, n: ch.name, d: today(), t: '', st: 'husk', fr: 0,
    p: [person(ch.name, ch.cls, code, me.x, me.y, .785, 0, 0, w.pet?.i), ...w.inZone().filter(p => near(p) && !p.dead).slice(0, 3).map(p => person(p.name, p.cls, p.wep, p.x, p.y, p.face, 0, p.rd, p.pet?.i))],
    m: [...w.mobs.values()].filter(m => near(m) && !m.dead && !m.duel && !m.def.part).slice(0, 14).map(m => [m.type, one(m.x), one(m.y), m.rar === 2 ? 2 : 0, m.left ? 1 : 0]) });
}
// Anybody may have written one, so every field is made again from things the game knows.
export function safeCard(v) {
  if (!v || typeof v !== 'object' || !Object.hasOwn(ZONES, v.z)) return null; const x = one(num(v.x, 1, 200)), y = one(num(v.y, 1, 200)), town = !!ZONES[v.z].town;
  const p = (Array.isArray(v.p) ? v.p : []).slice(0, 4).filter(o => o && Object.hasOwn(CLASSES, o.c)).map(o => person(o.n, o.c, /^[\w.#~-]{0,160}$/.test(o.w) ? o.w : '', num(o.x, x - 14, x + 14, x), num(o.y, y - 14, y + 14, y), num(o.f, -7, 7, 0), Math.floor(num(o.q, 0, POSES.length - 1)), Math.floor(num(o.r, 0, SHELLS.length)), Number.isInteger(o.t) && CATS[o.t] ? o.t : -1)); if (!p.length) return null;
  const m = (Array.isArray(v.m) ? v.m : []).slice(0, 14).filter(o => Array.isArray(o) && Object.hasOwn(MONSTERS, o[0]) && !MONSTERS[o[0]].part && !MONSTERS[o[0]].whale && !MONSTERS[o[0]].sail).map(o => [o[0], one(num(o[1], x - 14, x + 14, x)), one(num(o[2], y - 14, y + 14, y)), o[3] === 2 ? 2 : 0, o[4] ? 1 : 0]), tn = town ? safeTown(v.tn) : undefined;
  return { z: v.z, s: Math.floor(num(v.s, 0, 4294967295)), x, y, w: v.w === 1 ? 1 : 0, q: Math.floor(num(v.q, 0, QUESTS.length)), n: clean(v.n, 16) || 'Somebody', d: /^\d{4}-\d{1,2}-\d{1,2}$/.test(v.d) ? v.d : today(), t: clean(v.t, WORDS), st: Object.hasOwn(MONSTERS, v.st) ? v.st : 'husk', fr: Math.floor(num(v.fr, 0, FRAMES.length - 1)), p, m, ...(tn ? { tn } : {}) };
}
export const cardKey = c => [c.z, c.s, c.x, c.y, c.d, c.t, c.st, c.fr, c.w, c.p[0].q].join('|');
export const safeRack = v => ({ l: (Array.isArray(v?.l) ? v.l : []).slice(-PINNED).map(o => { const c = safeCard(o), at = num(o?.at, 0, 4e12); return c && { ...c, at }; }).filter(Boolean) });
// Everybody's, newest first.
export const onRack = rows => rows.flatMap(r => r.l.map((c, i) => ({ ...c, id: r.id, i }))).sort((a, b) => b.at - a.at).slice(0, 60);
export const placeOf = c => ZONES[c.z].name;
