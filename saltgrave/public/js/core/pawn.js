// Pawn slips. Before the sea went, everybody who was short left their best thing with the same man and got a slip of paper for it. He is long
// gone and the shop went with him, but the slips are good. Every place in the story has a few things that were pawned by people from there;
// enough slips for one of them and it is yours. Say which one you are looking out for, and in its own place you find no other kind.
import { UNIQUES, ZONES, ZONE_ORDER } from './data.js';
import { makeItem, uniqueById } from './items.js';
import { plain } from './ownway.js';
export const FROM = 3, NEAR = 12, EACH = 4, KEEN = .45, KEPT = 110, ODDS = [.0012, .01, .055, .55];
const num = (v, a, b) => { v = +v; return v >= a ? Math.min(b, v) : a; };
/** What can be pawned: anything that is not somebody's, or part of something, or from one place only. */
export const PAWNED = UNIQUES.filter(u => !(u.only || u.made || u.cat || u.high || u.from || u.set));
/** place: the things pawned there, a few each, the easiest first. */
export const SHELF = {};
export const PLACE_OF = Object.create(null);
{ const left = PAWNED.slice().sort((a, b) => a.lvl - b.lvl || (a.id < b.id ? -1 : 1)), put = (z, u) => { (SHELF[z] ||= []).push(u.id); PLACE_OF[u.id] = z; }, places = ZONE_ORDER.filter(z => !ZONES[z].town && ZONES[z].lvl >= FROM); places.forEach((z, i) => { const last = i === places.length - 1; for (let n = 0; left.length && (n < EACH || last) && (left[0].lvl <= ZONES[z].lvl + 2 || last); n++) put(z, left.shift()); }); }
export const needs = id => { const l = uniqueById[id]?.lvl || 1; return l < 20 ? 3 : l < 45 ? 4 : 6; };
export const slipsOf = (ch, id) => ch.pawn?.s[id] || 0;
export const ready = ch => Object.keys(ch.pawn?.s || {}).filter(id => slipsOf(ch, id) >= needs(id));
/** What is written on a slip found here: the one you look out for if this is its place, else one of the ones that belong here. */
export function slipFor(ch, base, lvl, rnd = Math.random) {
  const want = ch.pawn?.p, own = SHELF[base]; if (own) return want && own.includes(want) ? want : own[rnd() * own.length | 0]; const l = PAWNED.filter(u => u.lvl <= lvl); if (!l.length) return null; return want && uniqueById[want]?.lvl <= lvl && rnd() < KEEN ? want : l[rnd() * l.length | 0].id;
}
/** Somebody fell. Only creatures anywhere near your own level had anything worth pawning. */
export function rollSlip(w, m, rnd = Math.random) {
  const { ch } = w, d = w.zone.def; if (!plain(w) || m.add || m.def.part || m.lvl < FROM || m.lvl < Math.min(ch.lvl, 68) - NEAR || rnd() > ODDS[m.def.boss ? 3 : m.rar] * (1 + (w.st.rarity || 0) / 400)) return null; return slipFor(ch, d.deep ? '' : d.base || w.zone.id, m.lvl, rnd);
}
export const pawnable = id => typeof id === 'string' && !!PLACE_OF[id];
/** One fewer: it is going to a friend. */
export function dropSlip(ch, id) { if (!slipsOf(ch, id)) return false; if (--ch.pawn.s[id] < 1) delete ch.pawn.s[id]; return true; }
export function gainSlip(ch, id) { if (!pawnable(id)) return 0; const p = ch.pawn ||= { s: {}, n: 0 }; return p.s[id] = Math.min(99, (p.s[id] || 0) + 1); }
/** The thing itself, at your level and as good as they come: nobody has worn it since. Takes the slips. */
export function redeem(ch, id) { const n = needs(id); if (slipsOf(ch, id) < n || !PLACE_OF[id]) return null; const p = ch.pawn; if ((p.s[id] -= n) < 1) delete p.s[id]; p.n++; if (p.p === id) delete p.p; return { ...makeItem({ lvl: Math.max(uniqueById[id].lvl, Math.min(100, ch.lvl)), rar: 3, unique: id }), q: KEPT }; }
export function lookOut(ch, id) { const p = ch.pawn ||= { s: {}, n: 0 }; if (id && PLACE_OF[id] && p.p !== id) p.p = id; else delete p.p; return p.p; }
/** Its place, at a level where the creatures there still have some. */
export const placeFor = (ch, id) => { const z = PLACE_OF[id], l = Math.min(99, ch.lvl); return l > ZONES[z].lvl + 4 ? `${z}+${l}` : z; };
export const safePawn = v => { if (!v || typeof v !== 'object') return undefined; const s = {}; if (v.s && typeof v.s === 'object') for (const [k, n] of Object.entries(v.s)) if (Object.hasOwn(PLACE_OF, k) && +n >= 1) s[k] = num(n, 1, 99) | 0; const o = { s, n: num(v.n, 0, 1e6) | 0 }; if (typeof v.p === 'string' && Object.hasOwn(PLACE_OF, v.p)) o.p = v.p; return o; };
