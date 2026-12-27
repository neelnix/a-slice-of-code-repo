// Who did what, once a boss is down and there were two or more of you. Everybody counts their own part and tells the others;
// each gets one line for whatever they did more of than anybody else, so nobody is only last on a list.
import { nameHid } from './hid.js';
const int = (v, hi) => Number.isFinite(v) ? Math.max(0, Math.min(hi, Math.round(v))) : 0; export const WAIT = 1.1, SHOW = 9;
const mine = w => w.did ||= { d: 0, big: 0, took: 0, up: 0, down: 0 };
export function dealt(w, m, v) { if (!m.def.boss || m.add || m.straw || m.duel || !w.peers.size) return; const q = mine(w), x = Math.min(v, Math.max(0, m.hp) * w.mobMax(m)); q.d += x; if (x > q.big) q.big = x; }
export function took(w, v) { if (w.peers.size && w.mobs.get(0)?.awake && !w.bossDead) mine(w).took += v; }
export function helpedUp(w) { if (w.peers.size) mine(w).up++; }
export function wentDown(w) { if (w.peers.size) mine(w).down++; }
/** The boss is down. */
export function tellAll(w) {
  const with_ = w.inZone().filter(p => !p.tl && !p.sc); if (!with_.length || w.duel) { w.did = null; return; } const q = mine(w), row = [int(q.d, 1e12), int(q.big, 1e12), int(q.took, 1e9), int(q.up, 99), int(q.down, 99)]; w.did = null;
  w.send(['bd', ...row]); (w.didBy ||= new Map()).set(w.id, row); const z = w.zone; w.after(WAIT, () => { const l = w.didBy; w.didBy = null; if (w.zone !== z || !l) return; const rows = tell([...l].map(([id, r]) => ({ id, r, name: id === w.id ? w.ch.name : nameHid(w.peers.get(id)?.name) ? 'Somebody' : w.peers.get(id)?.name || 'Somebody', cls: id === w.id ? w.ch.cls : w.peers.get(id)?.cls }))); if (rows.length > 1) w.fx.push({ t: 'whodid', rows }); });
}
export function heardDid(w, p, v) { if (p.tl || p.sc) return; (w.didBy ||= new Map()).set(p.id, [int(v[0], 1e12), int(v[1], 1e12), int(v[2], 1e9), int(v[3], 99), int(v[4], 99)]); if (!w.bossDead) w.after(4, () => { if (!w.bossDead) w.didBy = null; }); } // they can be a moment ahead of you
/** Shares and one line each. The rarer thing to have done is given out first. */
export function tell(l) {
  const sum = l.reduce((s, q) => s + q.r[0], 0); if (!sum) return []; const out = l.map(q => ({ id: q.id, name: q.name, cls: q.cls, pct: Math.round(q.r[0] / sum * 100), say: '' })), free = i => !out[i].say;
  const top = (n, need = 1) => { let b = -1; l.forEach((q, i) => { if (q.r[n] >= need && (b < 0 || q.r[n] > l[b].r[n])) b = i; }); return b >= 0 && l.filter(q => q.r[n] === l[b].r[n]).length === 1 ? b : -1; };
  const give = (i, s) => { if (i >= 0 && free(i)) out[i].say = s; };
  { const i = top(3); if (i >= 0) give(i, l[i].r[3] > 1 ? `Picked people up ${l[i].r[3]} times` : 'Picked somebody up'); } give(top(0), 'Did most of it'); give(top(2), 'Took the worst of it'); { const i = top(1); if (i >= 0) give(i, 'Hit it hardest'); }
  l.forEach((q, i) => { if (free(i) && !q.r[2] && q.r[0]) give(i, 'Was never touched'); }); { const i = top(4); if (i >= 0) give(i, l[i].r[4] > 1 ? `Went down ${l[i].r[4]} times and came back` : 'Went down and came back'); } l.forEach((q, i) => { if (free(i)) give(i, q.r[0] ? 'Did their part' : 'Kept an eye on things'); });
  return out.sort((a, b) => b.pct - a.pct).slice(0, 6);
}
