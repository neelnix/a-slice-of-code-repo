// What stops a flask gets into what is in it. One cork to a flask, found out there, each with a second effect when you drink.
// Finding the same one again makes it better, up to three times over. Kept as { have: { kind: rank }, on: [life, mana] }.
import { ELEMENTS, SKILLS } from './data.js';
import { crush } from './smash.js';
const H = Math.hypot, R = v => Math.round(v * 100) / 100;
export const FROM_CORK = 6, RANKS = 3, SPILL = 4.5;
// v: what it does at each rank. dur: how long, for those that last.
export const CORKS = {
  still:  { name: 'Stillwater', col: '#8fb8d8', v: [18, 24, 30], dur: 4, text: v => `${v}% less harm taken for four seconds`, stats: v => ({ dr: v }) },
  quick:  { name: 'Quicksilver', col: '#d8dee6', v: [22, 30, 38], dur: 4, text: v => `${v}% quicker on your feet and with your hands for four seconds`, stats: v => ({ move: v, speed: v * .5 }) },
  keen:   { name: 'Gull\'s eye', col: '#ffe27a', v: [60, 85, 110], dur: 5, text: v => `${v}% increased critical chance, and criticals hit harder, for five seconds`, stats: v => ({ crit: v, critMult: v * .35 }) },
  hot:    { name: 'Red pepper', col: '#ff7a4c', v: [14, 19, 24], dur: 5, text: v => `${v}% of your damage again as fire for five seconds`, stats: v => ({ asFire: v }) },
  lucky:  { name: 'Clover', col: '#6fcf9a', v: [40, 60, 80], dur: 8, text: v => `${v}% rarer finds for eight seconds`, stats: v => ({ rarity: v }) },
  burst:  { name: 'Shaken up', col: '#ffb36a', v: [160, 220, 280], text: v => `It goes off all round you, for ${v}% of your first skill` },
  rime:   { name: 'Ice in it', col: '#bff3ff', v: [4, 4.8, 5.6], text: v => `Everything within ${v} paces is pushed away and chilled` },
  briny:  { name: 'Salted', col: '#f3f1ee', v: [18, 25, 32], text: v => `Ward worth ${v}% of your life, even if you wear none` },
  ready:  { name: 'Spring heel', col: '#b38cff', v: [2, 3, 4], text: v => `Your travel skill is ready at once, and the others ${v} seconds sooner` },
  pool:   { name: 'Slops', col: '#6fd0c0', v: [10, 13, 16], text: v => `Some goes on the floor. Anybody standing in it gets ${v}% of their life back over ${SPILL} seconds` },
  bottomless: { name: 'Bottomless', col: '#5f6da6', v: [22, 30, 38], text: v => `${v}% of the time the flask is as full as it was` },
};
export const CORK_KINDS = Object.keys(CORKS);
const box = ch => ch.corks ||= { have: {}, on: [null, null] };
export const corkOn = (ch, i) => { const k = ch.corks?.on[i]; return k && ch.corks.have[k] ? k : null; };
export const corkRank = (ch, k) => ch.corks?.have[k] || 0;
export const corkText = (k, rank) => CORKS[k].text(CORKS[k].v[Math.max(0, Math.min(RANKS, rank) - 1)]);
export const corkBuff = id => id.startsWith('cork-') ? CORKS[id.slice(5)]?.name : null;
// One to a flask, and never the same one in both. An empty k takes it out.
export function putCork(ch, i, k) { if (i !== 0 && i !== 1) return false; const b = box(ch); if (!k) { b.on[i] = null; return true; } if (!Object.hasOwn(CORKS, k) || !b.have[k]) return false; if (b.on[1 - i] === k) b.on[1 - i] = b.on[i]; b.on[i] = k; return true; }
export const allCorks = ch => CORK_KINDS.every(k => corkRank(ch, k) >= RANKS);
export function gainCork(ch, k) { const b = box(ch); if (!Object.hasOwn(CORKS, k) || (b.have[k] || 0) >= RANKS) return 0; b.have[k] = (b.have[k] || 0) + 1; if (b.have[k] === 1) { const i = b.on.indexOf(null); if (i >= 0) b.on[i] = k; } return b.have[k]; }
// The first boss from the second place on always has one in its pocket. New ones come before better ones.
export function rollCork(ch, lvl, rank, rnd = Math.random) {
  if (lvl < FROM_CORK || allCorks(ch)) return null; const n = Object.keys(ch.corks?.have || {}).length; if (!(rank === 3 && !n) && rnd() >= [.0008, .004, .03, .3][rank]) return null;
  const l = CORK_KINDS.filter(k => !corkRank(ch, k)), m = CORK_KINDS.filter(k => corkRank(ch, k) && corkRank(ch, k) < RANKS), from = l.length && (!m.length || rnd() < .7) ? l : m; return from[Math.min(from.length - 1, rnd() * from.length | 0)];
}
export function safeCorks(v) {
  if (!v || typeof v !== 'object' || !v.have || typeof v.have !== 'object') return undefined; const have = {}; for (const k of CORK_KINDS) if (Object.hasOwn(v.have, k) && Number.isInteger(v.have[k]) && v.have[k] > 0) have[k] = Math.min(RANKS, v.have[k]);
  if (!Object.keys(have).length) return undefined; const on = [0, 1].map(i => typeof v.on?.[i] === 'string' && Object.hasOwn(have, v.on[i]) ? v.on[i] : null); if (on[0] && on[0] === on[1]) on[1] = null; return { have, on };
}
// ---------- drinking ----------
export function uncork(w, i) {
  const k = !w.fall && !w.race && corkOn(w.ch, i); if (!k) return; const C = CORKS[k], v = C.v[corkRank(w.ch, k) - 1], m = w.me, x = m.x, y = m.y; w.fx.push({ t: 'cork', x, y, col: C.col });
  if (C.stats) return w.buff({ id: 'cork-' + k, dur: C.dur, stats: C.stats(v) });
  if (k === 'burst') { const n = { ...w.num(w.body.bar[0] || 'swing'), echo: 0 }; w.fx.push({ t: 'boom', x, y, r: 3, el: n.el }, { t: 'sfx', k: 'boom' }); crush(w, x, y, 3); for (const o of w.near(x, y, 3)) w.hit(o, n, { mult: v / 100, knock: .5, fx: x, fy: y }); }
  else if (k === 'rime') { const t = 4 + w.body.lvl, n = { dmg: Object.fromEntries(ELEMENTS.map(e => [e, e === 'cold' ? t : 0])), total: t, crit: 0, critMult: 1, el: 'cold', ailment: 0, bare: true }; w.fx.push({ t: 'ring', x, y, r: v, el: 'cold', heavy: true }, { t: 'sfx', k: 'shatter' }); for (const o of w.near(x, y, v)) w.hit(o, n, { chill: true, knock: 2.2, fx: x, fy: y }); }
  else if (k === 'briny') { m.brine = Math.max(m.brine || 0, w.st.maxLife * v / 100); m.brineT = 8; }
  else if (k === 'ready') { for (const s in m.cds) m.cds[s] = SKILLS[s]?.tags.includes('travel') ? 0 : Math.max(0, m.cds[s] - v); }
  else if (k === 'pool') { spill(w, x, y, v); w.send(['ck', R(x), R(y), v]); }
  else if (k === 'bottomless' && Math.random() * 100 < v) { m.flask[i] = Math.min(3, m.flask[i] + 1); w.fx.push({ t: 'word', x, y, v: 'Still full', el: 'cold' }); }
}
export const spill = (w, x, y, v) => { w.fields.push({ k: 'spill', x, y, r: 2.2, t: 0, dur: SPILL, el: 'heal', v }); w.fx.push({ t: 'splat', x, y, n: 10, up: 8 }); };
export function heardSpill(w, m) { const [x, y, v] = [m[1], m[2], m[3]].map(Number); if (![x, y, v].every(Number.isFinite) || w.fields.filter(f => f.k === 'spill').length > 7) return; spill(w, x, y, Math.max(0, Math.min(16, v))); }
// Several pools under your feet count once: the best of them.
export function stepCorks(w, dt) {
  const m = w.me; let best = 0; for (const f of w.fields) if (f.k === 'spill' && !m.dead && H(f.x - m.x, f.y - m.y) < f.r) best = Math.max(best, f.v); if (best) m.life = Math.min(w.st.maxLife, m.life + w.st.maxLife * best / 100 / SPILL * dt);
  if (m.brineT > 0) { m.brineT -= dt; if (m.brineT <= 0 || m.dead) { m.brine = 0; m.brineT = 0; } } else m.brine = 0;
}
// Salt in the flask is spent before anything else, and what is left over goes on through.
export function throughBrine(w, v) { const m = w.me; if (!(m.brine > 0)) return v; const k = Math.min(m.brine, v); m.brine -= k; if (m.brine <= 0) w.fx.push({ t: 'sfx', k: 'crack' }); return v - k; }
