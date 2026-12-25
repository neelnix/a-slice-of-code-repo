// Sea glass. Eight places in the passive tree hold a piece of it, and each kind changes whatever is in its reach.
// ch.glass = { have: [{ k, s, p }], in: { [node]: { k, s, p } }, n } : kind, size 0 to 2, polish 1 to 5, how many ever found.
import { SETTINGS, TREE, within } from './passives.js';
import { CLASSES } from './data.js';
export const REACH = [132, 168, 206], SIZES = [['A chip of', 1.25], ['', 1], ['A slab of', .8]], HOLD = 24, POLISH = 5, FROM = 14; // the smaller it is, the stronger
const el = (name, col, e, stat) => ({ name, col, w: 8, per: [1.6, 1.9, 2.2, 2.5, 2.8], text: v => `For every node you have in its reach, ${v}% of your damage again as ${e}.`, each: stat });
export const GLASS = {
  clear: { name: 'bottle-white', col: '#dcefee', w: 24, per: [80, 95, 110, 125, 140], text: v => `Small nodes you have in its reach give ${v}% more.` },
  green: { name: 'bottle-green', col: '#58b07c', w: 22, per: [36, 42, 48, 54, 60], text: v => `You get ${v}% of every small node in its reach that you have not taken.` },
  heart: { name: 'barnacled glass', col: '#c98f7a', w: 16, per: [12, 15, 18, 21, 24], text: v => `${v} life for every node you have in its reach.`, each: 'life' },
  port: el('port light', '#e2523f', 'fire', 'asFire'), ice: el('ice blue', '#8fd4f0', 'cold', 'asCold'), mast: el('masthead light', '#f4e27a', 'storm', 'asStorm'),
  burning: { name: 'burning glass', col: '#ffb347', w: 12, per: [55, 68, 81, 94, 107], text: v => `The bigger, named nodes you have in its reach give ${v}% more.` },
  bent: { name: 'bent glass', col: '#b48be0', w: 12, per: [0, 8, 16, 24, 32], text: (v, ch) => `Whatever in its reach is meant for somebody else is turned to suit a ${CLASSES[ch?.cls]?.name.toLowerCase() || 'sailor'}${v ? `, and ${v}% more of it` : ''}.` },
  smoke: { name: 'smoked glass', col: '#77736d', w: 8, per: [170, 195, 220, 245, 270], text: v => `Named nodes in its reach give nothing. Small ones give ${v}% more.` },
  blind: { name: 'the blind eye', col: '#3f7fd0', w: 6, per: [44, 53, 62, 71, 80], text: v => `The great nodes in its reach ask ${v}% less of you in return.` },
  fish: { name: 'a fish eye', col: '#46d0c0', w: 5, per: [0, 8, 16, 24, 32], text: v => `You can take anything in its reach without a way to it. Nothing further on can be reached through those.${v ? ` It reaches ${v}% further.` : ''}` },
};
export const KINDS = Object.keys(GLASS);
const FLAT = new Set(['bent', 'fish']); // what these do does not depend on their size
export const valueOf = g => { const v = GLASS[g.k].per[g.p - 1] * (FLAT.has(g.k) ? 1 : SIZES[g.s][1]); return v < 5 ? Math.round(v * 10) / 10 : Math.round(v); };
export const reachOf = g => REACH[g.s] * (g.k === 'fish' ? 1 + valueOf(g) / 100 : 1);
export const glassName = g => { const n = GLASS[g.k].name, s = SIZES[g.s][0], t = s ? `${s} ${n.replace(/^(the|a) /, '')}` : n; return (t[0].toUpperCase() + t.slice(1)) + (g.p > 1 ? `, polished ${['', '', 'once', 'twice', 'three times', 'four times'][g.p]}` : ''); };
export const glassText = (g, ch) => GLASS[g.k].text(valueOf(g), ch);
export const grindPrice = (g, lvl) => Math.round((30 + lvl * 9) * (1 + (g.p - 1) * .6));
// What suits whom, for bent glass: damage, speed, element, attribute, defence.
const GROUPS = [['meleeInc', 'projInc', 'spellInc'], ['atkSpeed', 'castSpeed'], ['physInc', 'eleInc', 'fireInc', 'coldInc', 'stormInc'], ['str', 'dex', 'int'], ['armourInc', 'evasionInc', 'wardInc']];
export const SUITS = { breaker: ['meleeInc', 'atkSpeed', 'physInc', 'str', 'armourInc'], harpooner: ['projInc', 'atkSpeed', 'physInc', 'dex', 'evasionInc'], tidecaller: ['spellInc', 'castSpeed', 'eleInc', 'int', 'wardInc'], lamplighter: ['spellInc', 'castSpeed', 'fireInc', 'int', 'wardInc'], bellringer: ['spellInc', 'castSpeed', 'physInc', 'int', 'armourInc'], longliner: ['projInc', 'atkSpeed', 'physInc', 'dex', 'evasionInc'], dredger: ['spellInc', 'castSpeed', 'physInc', 'int', 'evasionInc'], selkie: ['meleeInc', 'atkSpeed', 'physInc', 'dex', 'evasionInc'], sharp: ['projInc', 'atkSpeed', 'physInc', 'dex', 'evasionInc'], fitter: ['meleeInc', 'atkSpeed', 'fireInc', 'str', 'armourInc'], rigger: ['meleeInc', 'atkSpeed', 'physInc', 'dex', 'evasionInc'], kiter: ['meleeInc', 'atkSpeed', 'physInc', 'dex', 'evasionInc'] };
const WHOLE = new Set(['pierce', 'noCrit', 'noEvade', 'bloodMagic', 'wardToDmg', 'noAil', 'hooks', 'lamps', 'minions']), COSTS = new Set(['lessLife', 'manaCost', 'restLess', 'sameLess', 'ownLess', 'aloneLess']);
const r1 = v => Math.round(v * 10) / 10;
// The pieces at work: in a setting, and the setting taken.
export const working = ch => !ch.glass ? [] : Object.entries(ch.glass.in).filter(([at, g]) => g && ch.tree.includes(+at)).map(([at, g]) => ({ ...g, at: +at, v: valueOf(g), r: reachOf(g), over: within(+at, reachOf(g)) }));
export const eyesOf = ch => ch.glass ? Object.entries(ch.glass.in).filter(([, g]) => g?.k === 'fish').map(([at, g]) => ({ at: +at, r: reachOf(g) })) : undefined;
// What one node gives with the glass round it, and which pieces had a hand in it.
export function nodeNow(id, on, cls) {
  const n = TREE[id], by = on.filter(g => g.over.has(id)); let st = n.stats, more = 0; if (!by.length) return { stats: st, by: [] }; const did = [];
  for (const g of by) {
    if (g.k === 'bent' && n.kind !== 'keystone') { const out = {}, suit = SUITS[cls] || SUITS.breaker; let turned = false; for (const k in st) { const i = GROUPS.findIndex(l => l.includes(k)), to = i < 0 ? k : suit[i], v = to === k ? st[k] : r1(st[k] * (1 + g.v / 100)); turned ||= to !== k; out[to] = (out[to] || 0) + v; } if (turned) { st = out; did.push(g); } }
    else if (n.kind === 'small' && (g.k === 'clear' || g.k === 'smoke')) { more += g.v; did.push(g); } else if (n.kind === 'notable' && g.k === 'burning') { more += g.v; did.push(g); }
    else if (n.kind === 'notable' && g.k === 'smoke') return { stats: {}, by: [g] };
    else if (n.kind === 'keystone' && g.k === 'blind') { const out = {}; let less = false; for (const k in st) { const cost = !WHOLE.has(k) && (st[k] < 0 || COSTS.has(k)); less ||= cost; out[k] = cost ? r1(st[k] * (1 - g.v / 100)) : st[k]; } if (less) { st = out; did.push(g); } }
  }
  if (more) st = Object.fromEntries(Object.entries(st).map(([k, v]) => [k, WHOLE.has(k) ? v : r1(v * (1 + more / 100))])); return { stats: st, by: did };
}
// Everything the tree gives, as tables to add up.
export function treeStats(ch) {
  const on = working(ch); if (!on.length) return ch.tree.map(id => TREE[id].stats); const own = new Set(ch.tree), out = ch.tree.map(id => nodeNow(id, on, ch.cls).stats);
  for (const g of on) if (g.k === 'green') { for (const id of g.over) if (!own.has(id) && TREE[id].kind === 'small') out.push(Object.fromEntries(Object.entries(TREE[id].stats).map(([k, v]) => [k, r1(v * g.v / 100)]))); } else if (GLASS[g.k].each) out.push({ [GLASS[g.k].each]: r1(g.v * [...g.over].filter(id => own.has(id)).length) });
  return out;
}
// How many nodes a piece would work on, so that nobody has to count.
export function worksOn(ch, at, g) {
  const l = [...within(at, reachOf(g))].map(id => TREE[id]), own = new Set(ch.tree), mine = l.filter(n => own.has(n.id)), of = (a, k) => a.filter(n => n.kind === k).length;
  return { clear: () => of(mine, 'small'), smoke: () => of(mine, 'small'), green: () => of(l, 'small') - of(mine, 'small'), burning: () => of(mine, 'notable'), blind: () => of(mine, 'keystone'), fish: () => l.length - mine.length, bent: () => { const s = SUITS[ch.cls]; return mine.filter(n => n.kind !== 'keystone' && Object.keys(n.stats).some(k => { const i = GROUPS.findIndex(q => q.includes(k)); return i >= 0 && s[i] !== k; })).length; } }[g.k]?.() ?? mine.length;
}
const box = ch => ch.glass ||= { have: [], in: {}, n: 0 };
export function gainGlass(ch, g) { const b = box(ch); b.n = Math.min(9999, b.n + 1); if (b.have.length >= HOLD) { const s = grindPrice(g, ch.lvl); ch.salt += s; return s; } b.have.push({ k: g.k, s: g.s, p: g.p }); return 0; }
// Taking glass out can leave nodes with nothing to hold on to. They come back as points.
function settle(ch, loose) { const was = ch.tree.length; ch.tree = loose(ch.tree); return was - ch.tree.length; }
export function setGlass(ch, at, i, loose) {
  const b = ch.glass, g = b?.have[i]; if (!g || !SETTINGS.includes(at) || !ch.tree.includes(at)) return null; const old = b.in[at]; b.have.splice(i, 1); b.in[at] = g; if (old) b.have.push(old); return { back: settle(ch, loose) };
}
export function takeGlass(ch, at, loose) { const b = ch.glass, g = b?.in[at]; if (!g || b.have.length >= HOLD) return null; delete b.in[at]; b.have.push(g); return { back: settle(ch, loose) }; }
// Rub two of a kind together: the one you point at comes out better, whatever size the other was.
export const mateFor = (ch, i) => { const l = ch.glass?.have || [], g = l[i]; if (!g || g.p >= POLISH) return -1; let best = -1; l.forEach((o, j) => { if (j !== i && o.k === g.k && (best < 0 || o.p < l[best].p)) best = j; }); return best; };
export function polish(ch, i) { const j = mateFor(ch, i); if (j < 0) return null; const g = ch.glass.have[i]; g.p++; ch.glass.have.splice(j, 1); return g; }
export function grind(ch, i) { const g = ch.glass?.have[i]; if (!g) return 0; const s = grindPrice(g, ch.lvl); ch.salt += s; ch.glass.have.splice(i, 1); return s; }
// The first boss from the Foundry on always leaves a piece, a plain good one. After that it is luck.
export function rollGlass(ch, lvl, rank, rnd = Math.random, tier = 0) {
  if (lvl < FROM) return null; if (rank === 3 && !ch.glass?.n) return { k: 'clear', s: 1, p: 1 }; if (rnd() >= [.0012, .006, .03, .24][rank]) return null;
  let all = KINDS.reduce((s, k) => s + GLASS[k].w, 0) * rnd(), k = KINDS[0]; for (const q of KINDS) { all -= GLASS[q].w; if (all <= 0) { k = q; break; } } const z = rnd(); return { k, s: z < .3 ? 0 : z < .75 ? 1 : 2, p: 1 + (rnd() < tier * .03 ? 1 : 0) };
}
const okGlass = g => g && typeof g === 'object' && typeof g.k === 'string' && Object.hasOwn(GLASS, g.k) && [0, 1, 2].includes(g.s) && Number.isInteger(g.p) && g.p >= 1 && g.p <= POLISH ? { k: g.k, s: g.s, p: g.p } : null;
export function safeGlass(v) {
  if (!v || typeof v !== 'object') return undefined; const have = (Array.isArray(v.have) ? v.have : []).map(okGlass).filter(Boolean).slice(0, HOLD), into = {}; for (const at of SETTINGS) { const g = okGlass(v.in?.[at]); if (g) into[at] = g; }
  const n = Math.max(have.length + Object.keys(into).length, Math.min(9999, v.n | 0)); return n > 0 ? { have, in: into, n } : undefined;
}
export { SETTINGS };
