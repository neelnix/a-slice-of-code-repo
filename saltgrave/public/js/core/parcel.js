// Parcels: something you made, turned into a text you can send in any chat. A friend pastes it into their own copy of the game and
// there it is. Nobody has to be online, or invited, or allowed to write anything. Whatever comes in is checked like anything else from outside.
import { planName, safePlan } from './plan.js'; import { safeLikeness, whoIs } from './likeness.js'; import { pipe, sum } from './code.js'; import { words, safeYarn } from './yarn.js'; import { safeBeast } from './sketch.js'; import { readOwn } from './ownskill.js'; import { nameOf, unpack, wrong } from './cellar.js'; import { safeSaga } from './saga.js'; import { safeGame } from './shove.js'; import { safeCoat } from './coats.js'; import { CLASSES } from './data.js'; import { placeOf, safeRun } from './chase.js'; import { clock } from './race.js'; import { hash } from './rng.js';
export const HEAD = 'SALTP', LIMIT = 24000, MOST = 8;
/** What each kind is called, what must be true of it, and what it goes by. */
export const KINDS = {
  y: { a: 'a story', ok: safeYarn, name: d => d.t },
  s: { a: 'a monster', ok: d => { const b = safeBeast(d); return b && { n: b.n, how: b.how, s: b.s }; }, name: d => d.n },
  k: { a: 'a skill', ok: d => d && typeof d === 'object' && readOwn(d.k) ? { k: d.k, n: words(d.n, 20) } : null, name: d => d.n || 'One of their own' },
  c: { a: 'a cellar full of traps', ok: d => { const c = typeof d?.c === 'string' && d.c.length < 400 ? unpack(d.c) : null; return c && !wrong(c.g) ? { c: d.c } : null; }, name: d => nameOf(unpack(d.c)) },
  b: { a: 'a book', ok: d => { if (!d || typeof d !== 'object' || typeof d.cls !== 'string' || !Object.hasOwn(CLASSES, d.cls)) return null; const saga = safeSaga({ l: d.l }), n = v => Number.isFinite(v) ? Math.max(0, Math.min(1e9, Math.round(v))) : 0; return saga?.l.length ? { name: words(d.name, 16) || 'Nameless', cls: d.cls, lvl: Math.min(99, n(d.lvl)) || 1, code: typeof d.code === 'string' ? d.code.slice(0, 200) : '', played: n(d.played), deaths: n(d.deaths), quests: (Array.isArray(d.quests) ? d.quests : []).filter(q => typeof q === 'string' && /^\w{1,8}$/.test(q)).slice(0, 60), l: saga.l } : null; }, name: d => `The book of ${d.name}` },
  g: { a: 'their move in Shove Off', ok: safeGame, name: d => d.m.length > 2 ? `Move ${d.m.length / 2}` : 'A new game' },
  h: { a: 'their likeness, to fight', ok: safeLikeness, name: whoIs },
  r: { a: 'a run to beat', ok: safeRun, name: d => `${placeOf(d.s)} in ${clock(d.t)}` },
  p: { a: 'a plan to build a hero by', ok: safePlan, name: planName },
  w: { a: 'a coat', ok: d => { const c = safeCoat(d); return c && { n: c.n, c: c.c, l: c.l, k: c.k, o: c.o }; }, name: d => `${d.n}'s coat` },
};
export function safeParcel(v) { if (!v || typeof v !== 'object' || typeof v.k !== 'string' || !Object.hasOwn(KINDS, v.k)) return null; let d = null; try { d = KINDS[v.k].ok(v.d); } catch { /* not a thing we know */ } return d ? { k: v.k, n: words(v.n, 16) || 'Somebody', d } : null; }
export const titleOf = p => KINDS[p.k].name(p.d), parcelKey = p => (hash(p.k + JSON.stringify(p.d)) >>> 0).toString(36);
/** Everything you have been sent, the newest first. */
export function safeParcels(v) { const seen = new Set(), out = []; for (const q of Array.isArray(v) ? v : []) { const p = safeParcel(q); if (!p || p.k === 'g' || p.k === 'h' || p.k === 'r' || out.length >= MOST) continue; const k = parcelKey(p); if (!seen.has(k)) { seen.add(k); out.push(p); } } return out; }
/** No underscores, stars or squiggles in it: chat apps turn those into slanted and struck-out letters. */
export async function wrap(k, d, n) {
  const p = safeParcel({ k, d, n }); if (!p) return null; const z = await pipe(new TextEncoder().encode(JSON.stringify(p)), new CompressionStream('deflate-raw')); let s = ''; for (let i = 0; i < z.length; i += 4096) s += String.fromCharCode(...z.subarray(i, i + 4096)); const b = btoa(s).replace(/\+/g, '-').replace(/\//g, '.').replace(/=+$/, '');
  return `${p.n} sends you ${KINDS[k].a}: ${titleOf(p)}\n\nTo open it, copy this whole message. In Saltgrave, open the menu, choose Parcels and paste it there.\n\n${HEAD}:${b}:${sum(b)}:`;
}
export async function unwrap(text) {
  const t = String(text ?? '').slice(0, LIMIT * 2).replace(/\s+/g, ''), m = /SALTP:([A-Za-z0-9.-]+):([a-z0-9]{1,8}):/.exec(t); if (!m) return { error: /SALT1\./.test(t) ? 'That is a whole hero, not a parcel. Use it on the first page, where you choose who goes out.' : /SALTP/.test(t) ? 'The end of it is missing. Copy the whole message.' : 'There is no parcel in that. Copy the whole message somebody sent you.' };
  if (sum(m[1]) !== m[2] || m[1].length > LIMIT) return { error: 'Part of it is missing or changed. Copy it again.' };
  try { const z = Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/\./g, '/')), c => c.charCodeAt(0)), p = safeParcel(JSON.parse(new TextDecoder().decode(await pipe(z, new DecompressionStream('deflate-raw'), LIMIT * 3)))); return p ? { p } : { error: 'This version of the game cannot open that one.' }; } catch { return { error: 'This version of the game cannot open that one.' }; }
}
