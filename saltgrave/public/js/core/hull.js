// The Whole Lot: a ship built on dry land by everybody who can open this game. Bosses and rare creatures leave loads of
// timber, iron and cloth; you carry them to the end of the north pier and they stay carried. Each person only ever adds to
// their own line, and the ship is the sum of the lines, so nobody can undo or overwrite anybody else's work.
import { CLASSES } from './data.js';
export const LOADS = { oak: { name: 'Ship\'s oak', col: '#b98350' }, iron: { name: 'Old iron', col: '#8fa3ad' }, cloth: { name: 'Sailcloth', col: '#efe6cf' } };
export const LOAD_IDS = Object.keys(LOADS), HULL_AFTER = 2, CARRY = 40, REFIT = 30, REFITS = 10;
export const STEPS = [
  { name: 'The keel', need: { oak: 8, iron: 3, cloth: 0 }, done: 'One long piece of wood. Marn has already argued with it.' },
  { name: 'The ribs', need: { oak: 10, iron: 6, cloth: 0 }, done: 'She looks like a thing that died here. That is how they all start.' },
  { name: 'The planks', need: { oak: 16, iron: 8, cloth: 0 }, done: 'She would float, if there were anything to float in.' },
  { name: 'Mast and sails', need: { oak: 6, iron: 3, cloth: 16 }, done: 'The first wind filled them and the whole pier went quiet.' },
  { name: 'Six guns', need: { oak: 4, iron: 14, cloth: 4 }, done: 'Six guns, one cook, no captain. She is ready.' },
];
const cap = v => Number.isFinite(v) && v > 0 ? Math.min(1e5, Math.floor(v)) : 0;
export const safeLoads = v => Object.fromEntries(LOAD_IDS.map(k => [k, cap(v?.[k])]));
export const countLoads = v => LOAD_IDS.reduce((n, k) => n + (v?.[k] || 0), 0);
export const mostOf = (a, b) => Object.fromEntries(LOAD_IDS.map(k => [k, Math.max(a?.[k] || 0, b?.[k] || 0)]));
export const addLoads = (a, b) => Object.fromEntries(LOAD_IDS.map(k => [k, cap((a?.[k] || 0) + (b?.[k] || 0))]));
export const safeHold = v => { const o = {}; for (const k of LOAD_IDS) { const n = Math.min(CARRY, cap(v?.[k])); if (n) o[k] = n; } return Object.keys(o).length ? o : undefined; };
// One person's line, wherever it came from.
export function safeHand(v) { if (!v || typeof v !== 'object' || typeof v.n !== 'string' || !Object.hasOwn(CLASSES, v.c)) return null; const n = v.n.replace(/[^\p{L}\p{N} '_-]/gu, '').trim().slice(0, 16), g = safeLoads(v.g); return n && countLoads(g) ? { n, c: v.c, g } : null; }
export const totalOf = rows => rows.reduce((t, r) => addLoads(t, r.g), safeLoads());
// How far along she is: whole steps, what the current one still wants, and how often she has been refitted since.
export function progressOf(total) {
  const left = safeLoads(total); let step = 0; for (; step < STEPS.length; step++) { const q = STEPS[step].need; if (LOAD_IDS.some(k => left[k] < q[k])) break; for (const k of LOAD_IDS) left[k] -= q[k]; }
  if (step < STEPS.length) { const q = STEPS[step].need; return { step, need: q, have: Object.fromEntries(LOAD_IDS.map(k => [k, Math.min(q[k], left[k])])), refit: 0, spare: 0 }; }
  const n = countLoads(left), refit = Math.min(REFITS, Math.floor(n / REFIT)); return { step, need: null, have: null, refit, spare: refit >= REFITS ? 0 : n % REFIT };
}
export const wantOf = total => { const want = safeLoads(), had = safeLoads(total); let sum = safeLoads(); for (const s of STEPS) sum = addLoads(sum, s.need); for (const k of LOAD_IDS) want[k] = Math.max(0, sum[k] - had[k]); return want; };
const wild = d => !d.town && !d.race && !d.fall && !d.ring && !d.jar && !d.under && !d.watch && !d.sail && !d.last;
// A boss leaves four, a rare creature one now and then. Whatever she is shortest of turns up most.
export function gainLoads(w, m, rnd = Math.random) {
  const ch = w.ch; if (m.add || w.me.dead || !wild(w.zone.def) || ch.quests.length < HULL_AFTER) return 0; const n = m.def.boss ? 4 : m.rar === 2 && rnd() < .5 ? 1 : 0; if (!n) return 0;
  const want = wantOf(w.hull || {}), hold = ch.hold ||= {}, got = {}; for (let i = 0; i < n; i++) { const open = LOAD_IDS.filter(k => (hold[k] || 0) < CARRY); if (!open.length) break; const wt = k => Math.max(.5, want[k] - (hold[k] || 0)); let r = rnd() * open.reduce((s, k) => s + wt(k), 0), k = open[open.length - 1]; for (const q of open) if ((r -= wt(q)) < 0) { k = q; break; } hold[k] = (hold[k] || 0) + 1; got[k] = (got[k] || 0) + 1; }
  if (!countLoads(hold)) delete ch.hold; for (const k in got) w.fx.push({ t: 'got', text: `${got[k] > 1 ? got[k] + ' ' : ''}${LOADS[k].name}`, load: k });
  const sum = countLoads(got); if (sum && !ch.tips.load) { ch.tips.load = 1; w.say('Marn wants that for the ship, at the end of the north pier', 'good'); } else if (!sum) w.say('You cannot carry any more for the ship', 'bad'); return sum;
}
export const BERTH = { x: 14.6, y: 4.1 };
