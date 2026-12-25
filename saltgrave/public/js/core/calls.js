// Who has a party open for anybody on this page to join. One paper per person, written only when they say so, refreshed while
// they play and taken down when they stop. A paper nobody has touched for four minutes means they closed the page.
import { CLASSES } from './data.js'; import { cleanName } from './character.js';
// What a party may say it is for.
export const ERRANDS = { gates: 'for the Three Gates' };
export const FRESH = 240e3, EACH = 60e3;
export const partyId = name => 'p-' + String(name).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
export const partyNameFor = name => `${cleanName(name).slice(0, 12).trim()}'s party`;
// Anything can be on somebody else's paper: only a clean name, a party that can be joined and small numbers come off it.
export function safeCall(v) {
  if (!v || typeof v !== 'object' || typeof v.p !== 'string' || !Number.isFinite(v.at)) return null; const p = v.p.replace(/[^\p{L}\p{N} '_-]/gu, '').trim().slice(0, 20); if (partyId(p) === 'p-') return null;
  return { n: cleanName(v.n), p, c: Object.hasOwn(CLASSES, v.c) ? v.c : 'breaker', l: Math.max(1, Math.min(99, v.l | 0)), m: Math.max(1, Math.min(8, v.m | 0)), w: typeof v.w === 'string' ? v.w.replace(/[^\p{L}\p{N} ',.-]/gu, '').slice(0, 40) : '', ...(Object.hasOwn(ERRANDS, v.f) ? { f: v.f } : {}), at: v.at };
}
// One line for each party, whoever in it is calling, the liveliest first. Your own paper is not news to you.
export function openParties(rows, me, now = Date.now()) {
  const by = new Map(); for (const r of rows) { if (r.id === me || now - r.at > FRESH || r.at - now > FRESH) continue; const k = partyId(r.p), q = by.get(k) || { k, p: r.p, who: [], l: r.l, w: r.w, f: r.f, m: 0, at: 0 }; q.who.push(r.n); q.m = Math.max(q.m, r.m, q.who.length); if (r.at > q.at) { q.at = r.at; q.w = r.w; q.l = r.l; q.f = r.f; } by.set(k, q); }
  return [...by.values()].sort((a, b) => b.m - a.m || b.at - a.at).slice(0, 12);
}
