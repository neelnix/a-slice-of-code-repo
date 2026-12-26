// An heirloom: one weapon a character keeps for good. It grows as they do, and every boss it helps bring down leaves
// it a memory. A few of those can be woken at a time, more as it is used. It cannot be sold, given away or fed to a crab.
import { AFFIXES, MONSTERS } from './data.js';
export const HEIR_AFTER = 4, WAKE = [1, 200, 800, 2500, 7000]; // beaten with it, for each memory it can hold awake
export const MEMORIES = {
  pinch: ['Hard shell', { armourInc: 30, thorns: 12 }], morrow: ['Forty years at sea', { dmgInc: 28 }], bishop: ['The long sermon', { manaRegen: 45, castSpeed: 8 }], gaoler: ['A ring of keys', { speed: 10 }], crucible: ['Still warm', { fireInc: 38, asFire: 4 }], fathom: ['Deep breath', { lifeInc: 14 }],
  anglermother: ['A small light', { crit: 45 }], saint: ['Glass bones', { critMult: 32 }], returning: ['It came back', { areaSize: 16 }], halloran: ['Drained', { leech: 1.4 }], tidewinder: ['Wound tight', { speed: 7, cdr: 10 }], moon: ['The pull', { coldInc: 30, ailment: 18 }],
  quartermaster: ['Everything counted', { rarity: 30 }], postmistress: ['Return to sender', { stormInc: 38 }], farkeeper: ['Kept lit', { regenPct: 1 }], bellow: ['Mud in the works', { dr: 7 }], beekeeper: ['Temper', { rage: 1 }], longwinter: ['Cold hands', { frostbite: 16 }], punch: ['The way to do it', { critMult: 28 }], nightman: ['Every room', { cdr: 11 }], august: ['One more day', { xpInc: 15, rarity: 15 }], ninefourty: ['On time', { move: 9, cdr: 6 }], asker: ['Never blinks', { crit: 40 }], halfknown: ['Her name', { lifeInc: 12 }], surveyor: ['To the inch', { areaSize: 14 }], margin: ['Here it is', { bossDmg: 14 }], drawing: ['Room on the page', { all: 22 }], lostclerk: ['Nothing missing', { rarity: 20, all: 12 }], undersheet: ['Kept for best', { wardInc: 45 }], gotaway: ['Bigger every time', { areaInc: 38 }], seawall: ['One job', { armourInc: 45 }], lastout: ['Gas, lights, keys', { fireInc: 38, cdr: 5 }], thepull: ['The other end of a rope', { life: 90, regenPct: .6 }], longdark: ['What it was before', { moreDmg: 10 }],
};
const ORDER = Object.keys(MEMORIES);
export const heirloom = ch => Object.values(ch.gear).concat(ch.bag, ch.spare || []).find(it => it?.h) || null;
export const wakeRoom = h => h.b.length ? WAKE.filter(n => h.k >= n || n === 1).length : 0;
export const nextWake = h => WAKE.find(n => n > 1 && h.k < n) || 0;
export const canKeep = (ch, it) => !!it && !it.h && !heirloom(ch) && ch.quests.length >= HEIR_AFTER;
export const heirName = s => String(s || '').replace(/[^\p{L}\p{N} ,.'!?-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 28);
export function keep(ch, it, name) { if (!canKeep(ch, it)) return false; it.h = { n: heirName(name) || 'Old Faithful', k: 0, b: [], m: [], at: ch.lvl }; it.lock = true; tend(ch); return true; }
export function release(it) { delete it.h; delete it.lock; }
const fit = lvl => Math.min(1.15, Math.max(.02, lvl / 50));
// Up to your level, or to the level of the hardest boss it has met. What is written on it grows by the same measure.
export function tend(ch, lvl = 0) {
  const it = heirloom(ch); if (!it) return 0; const to = Math.max(it.lvl, ch.lvl, Math.min(200, lvl | 0)); if (to <= it.lvl) return 0; const by = fit(to) / fit(it.lvl);
  for (const m of it.mods) { const a = AFFIXES.find(x => x.id === m.a), top = a ? a.hi * (a.wm || 1) * 1.15 : Infinity; m.v = Math.min(Math.max(m.v, top), Math.round(m.v * by * 100) / 100); } const up = to - it.lvl; it.lvl = to; return up;
}
export const heirStats = it => { const o = {}; for (const b of it.h?.m || []) for (const [k, v] of Object.entries(MEMORIES[b][1])) o[k] = (o[k] || 0) + v; return o; };
export function toggleMemory(it, b) { const h = it.h, i = h.m.indexOf(b); if (i >= 0) h.m.splice(i, 1); else if (h.b.includes(b) && h.m.length < wakeRoom(h)) h.m.push(b); else return false; return true; }
// Something died while you had it in your hand.
export function witness(w, m, mine) {
  const it = w.ch.gear.weapon, h = it?.h; if (!h || m.add) return; const room = wakeRoom(h); if (mine) h.k++;
  if (m.def.boss) { tend(w.ch, m.lvl); w.refresh(); if (MEMORIES[m.type] && !h.b.includes(m.type)) { h.b.push(m.type); if (h.m.length < wakeRoom(h)) { h.m.push(m.type); w.refresh(); w.say(`${h.n} will remember ${m.def.name}: ${MEMORIES[m.type][0]}`, 'good'); } else w.say(`${h.n} has a new memory. Wake it from its card`, 'good'); return; } }
  if (h.b.length && wakeRoom(h) > room) w.say(`${h.n} can hold another memory awake`, 'good');
}
export function safeHeir(ch) { let one = false; for (const it of Object.values(ch.gear).concat(ch.bag)) if (it && it.h !== undefined) { const r = it.h; if (one || !r || typeof r !== 'object') { delete it.h; continue; } one = true; const b = ORDER.filter(k => Array.isArray(r.b) && r.b.includes(k)), h = { n: heirName(r.n) || 'Old Faithful', k: Math.max(0, Math.min(9999999, r.k | 0)), b, m: [], at: Math.max(1, Math.min(99, r.at | 0)) }; for (const k of new Set(Array.isArray(r.m) ? r.m : [])) if (b.includes(k) && h.m.length < wakeRoom(h)) h.m.push(k); it.h = h; it.lock = true; } }
export const deeds = h => `${h.k.toLocaleString('en')} beaten with it. ${h.b.length ? `It remembers ${h.b.length} of ${ORDER.length} bosses.` : 'No memories yet: a boss has to fall to it.'}`;
export const memoryOf = b => ({ name: MEMORIES[b][0], who: MONSTERS[b].name, stats: MEMORIES[b][1] });
