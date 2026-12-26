// The Honesty Stall: leave things out for anybody who has the game, at a price or for nothing, and fetch the salt later.
// Nobody has to be there. Everyone writes only on their own paper: what they have out, and what they have taken from whom.
// Whoever took a thing first by the clock has it, and the owner is paid when they next look.
import { makeItem, safeItem, sellValue } from './items.js';
import { hash } from './rng.js';
export const STALL = { k: 'stall', name: 'The Honesty Stall', x: 12, y: 29.6 }, STALL_FROM = 1, LOTS = 4, TOP = 5e6, TAKEN = 60;
const whole = (v, top) => Math.max(0, Math.min(top, Math.floor(+v) || 0)), ID = /^[a-z0-9]{4,14}$/, name = v => String(v || '').replace(/[^\p{L}\p{N} '_-]/gu, '').trim().slice(0, 16) || 'Nameless';
export const newLot = (item, price, note = 0) => ({ k: 'l' + Math.random().toString(36).slice(2, 11), p: whole(price, TOP), w: whole(note, NOTES.length - 1), i: item });
// The label is one of these, so nobody has to read anything they would rather not.
export const NOTES = ['', 'Worn twice.', 'Too small for me.', 'Somebody will love it.', 'It was in the way.', 'Never let me down.', 'I am going back to crabs.', 'Take it. Please.', 'Smells of the sea.', 'Lucky for me.', 'Not lucky for me.'];
export function safeStall(v) {
  const l = [], b = {}, seen = new Set(); for (const q of Array.isArray(v?.l) ? v.l : []) { const i = q && ID.test(q.k) && !seen.has(q.k) && safeItem(q.i); if (i && l.length < LOTS) { seen.add(q.k); l.push({ k: q.k, p: whole(q.p, TOP), w: whole(q.w, NOTES.length - 1), i }); } }
  for (const [k, t] of Object.entries(v?.b && typeof v.b === 'object' ? v.b : {}).slice(-TAKEN)) if (/^[\w-]{1,80}:[a-z0-9]{4,14}$/.test(k) && Number.isFinite(t)) b[k] = whole(t, 1e14); return { n: name(v?.n), l, b };
}
export const keyFor = (who, lot) => `${who}:${lot}`;
// Who has it: the first to take it by the clock. Two in the same instant are told apart by their papers' names.
export function whoHas(rows, key) { let at = Infinity, id = null; for (const r of rows) { const t = r.b[key]; if (t !== undefined && (t < at || t === at && r.id < id)) { at = t; id = r.id; } } return id; }
export const outFor = (rows, me) => rows.filter(r => r.id !== me).flatMap(r => r.l.map(q => ({ ...q, by: r.id, n: r.n })).filter(q => !whoHas(rows, keyFor(r.id, q.k)))).slice(0, 80);
export const mineOut = (rows, me) => { const r = rows.find(r => r.id === me); return r ? r.l.map(q => ({ ...q, to: whoHas(rows.filter(o => o.id !== me), keyFor(me, q.k)) })) : []; };
// Marks of things that are gone from their owner's paper have done their work.
export const tidy = (b, rows) => Object.fromEntries(Object.entries(b).filter(([k]) => { const [who, lot] = [k.slice(0, k.lastIndexOf(':')), k.slice(k.lastIndexOf(':') + 1)], r = rows.find(r => r.id === who); return !r || r.l.some(q => q.k === lot); }));
export const fairPrice = it => { const v = sellValue(it) * [2, 3, 6, 12][it.rar]; return v < 100 ? Math.max(5, Math.round(v / 5) * 5) : Math.round(v / 10 ** (String(Math.round(v)).length - 2)) * 10 ** (String(Math.round(v)).length - 2); };
// Two things the harbour itself has left out today, so there is always something.
const FROM = ['Pell', 'Marn', 'Wick', 'Ruda', 'Sister Anse', 'Odile\'s cousin', 'Nobody', 'A crab'];
export function leftOut(date, lvl, got) { const h = hash('stall:' + date), l = Math.max(2, lvl); return [0, 1].map(i => { const s = (h >>> (i * 7)) + i * 977, i2 = makeItem({ lvl: l, rar: i ? 2 : s % 5 === 0 ? 3 : 1, seed: s % 2147483 + 1 }); return { k: 'day' + i, by: 'day', n: FROM[(s >>> 3) % FROM.length], p: i && s % 3 === 0 ? 0 : fairPrice(i2), w: 1 + (s >>> 5) % (NOTES.length - 1), i: i2, gone: got?.d === String(date) && got.b.includes(i) }; }); }
export const safeGot = v => { if (!v || typeof v !== 'object') return undefined; return { d: String(v.d || '').slice(0, 12), b: [0, 1].filter(i => Array.isArray(v.b) && v.b.includes(i)) }; };
