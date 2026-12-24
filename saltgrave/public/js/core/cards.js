// The Cardsharp. Every card thrown is also dealt to whoever threw it, up to five, and five cards are a poker hand. A full hand
// keeps getting better: a sixth card only stays if it helps. Calling spends the lot, and how hard that lands, and how it looks,
// is up to the hand. Waiting always makes a better hand, and there is always something with teeth that would rather you did not.
// Only the one holding the cards knows them. Friends hear the hand when it is called, in the place where a storm arc says how far it jumps.
import { fan } from './rng.js';
import { ELEMENTS } from './data.js';
import { crush } from './smash.js';
import { WALL, VOID } from './zone.js';
const H = Math.hypot, C = Math.cos, S = Math.sin;
export const SUIT_EL = ['phys', 'fire', 'cold', 'storm'], SUIT_NAME = ['anchors', 'lamps', 'tides', 'sparks'], TOP = 8, FULL = 5;
// How many straights could still be made without this one.
const ways = (l, x) => { const have = new Set(l.filter(c => c !== x).map(c => c.r)); let v = 0; for (let a = 1; a <= TOP - 4; a++) if ([0, 1, 2, 3, 4].filter(i => have.has(a + i)).length > 3) v++; return v; };
export const HANDS = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'], PAYS = [.7, 1.6, 2.3, 3, 4, 4.4, 5, 6.5, 9];
export const HOW = ['Nothing goes with anything', 'Two of a number', 'Two and two', 'Three of a number', 'Five in a row', 'Five of a suit', 'Three and two', 'Four of a number', 'Five in a row, all one suit'];
export const SMALL = [.7, 3, 3, 3, 4, 4.4, 5, 5, 5];
export const CARDS = { callit, riffle, ante, cardhouse, court, pickup, housewins };
const times = (n, k) => ({ ...n, total: n.total * k, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * k])) });
const suited = (n, el) => ({ ...n, el, ...n.dmg && { dmg: Object.fromEntries(ELEMENTS.map(e => [e, e === el ? n.total : 0])) } }); // a card hurts the way its suit does
// ---------- what a hand is worth ----------
const tally = (l, k) => { const o = {}; for (const c of l) o[c[k]] = (o[c[k]] || 0) + 1; return o; }, most = o => Math.max(0, ...Object.values(o));
const rows = l => { let b = 0; const have = new Set(l.map(c => c.r)); for (let a = 1; a <= TOP - 4; a++) { let n = 0; for (let i = 0; i < 5; i++) if (have.has(a + i)) n++; b = Math.max(b, n); } return b; }; // the most cards that could be part of one straight
export function rankOf(l) {
  const n = Object.values(tally(l, 'r')).sort((a, b) => b - a), full = l.length === FULL, one = full && most(tally(l, 's')) === FULL, run = full && rows(l) === FULL;
  return one && run ? 8 : n[0] === 4 ? 7 : n[0] === 3 && n[1] === 2 ? 6 : one ? 5 : run ? 4 : n[0] === 3 ? 3 : n[0] === 2 && n[1] === 2 ? 2 : n[0] === 2 ? 1 : 0;
}
// The same, with a little for what it might turn into.
export const worthOf = l => { const s = most(tally(l, 's')), q = rows(l); return rankOf(l) * 100 + (s > 3 ? 40 : s * 3) + (q > 3 ? 34 : q * 2) + l.reduce((v, c) => v + c.r, 0) * .05; };
export const better = l => { if (l.length <= FULL) return l; let b = null, bv = -1; for (let i = 0; i < l.length; i++) { const q = l.filter((_, j) => j !== i), v = worthOf(q); if (v > bv) { bv = v; b = q; } } return b; };
// The cards that are doing nothing for it.
export function loose(l) {
  const k = rankOf(l); if (k > 3) return []; const n = tally(l, 'r'); if (k) return l.filter(c => n[c.r] === 1); const s = tally(l, 's'), top = Object.keys(s).find(q => s[q] > 3); if (top !== undefined) return l.filter(c => c.s !== +top);
  if (rows(l) > 3) return [l.reduce((b, c) => ways(l, c) > ways(l, b) ? c : b)]; return [...l].sort((a, b) => a.r - b.r).slice(0, Math.max(0, Math.min(3, l.length - 1)));
}
const in32 = Array.from({ length: 32 }, (_, i) => ({ s: i & 3, r: 1 + (i >> 2) })), holds = (l, c) => l.some(o => o.s === c.s && o.r === c.r);
export const isLucky = w => w.me.buffs.some(b => b.id === 'housewins');
export function draw(w) { const l = handOf(w), left = in32.filter(c => !holds(l, c)); if (!isLucky(w)) return { ...left[Math.random() * left.length | 0] }; let b = left[0], bv = -1; for (const c of left) { const v = worthOf(better([...l, c])) + Math.random() * .04; if (v > bv) { bv = v; b = c; } } return { ...b }; }
// ---------- your hand ----------
export const handOf = w => w.me.cards ||= [];
export function take(w, c) { const m = w.me, was = rankOf(handOf(w)), l = [...m.cards, { ...c, at: w.time }]; m.cards = better(l); const k = rankOf(m.cards); if (k > was && k > 1) w.fx.push({ t: 'sfx', k: 'goodhand' }); return c; }
const busy = w => w.near(w.me.x, w.me.y, 13).length > 0;
// Something is about to leave your hand. What it is, and what you were holding, go into the numbers here, before anybody is told.
export function played(w, act, n) {
  const sk = n.sk; if (!sk.tags.includes('card')) return n; const m = w.me, st = w.st;
  if (sk.deal) { let first = null; const extra = Math.random() * 100 < (st.drawTwo || 0) ? 1 : 0, on = busy(w); for (let i = 0; i < sk.deal + extra; i++) { const c = draw(w); first ||= c; if (on) take(w, c); } return sk.exec === 'proj' ? suited(n, SUIT_EL[first.s]) : n; }
  if (sk.exec !== 'callit') return n;
  if (!handOf(w).length) take(w, draw(w)); const l = handOf(w), was = rankOf(l), k = Math.min(HANDS.length - 1, was + (st.handUp || 0)), up = m.buffs.find(b => b.id === 'ante'), s = tally(l, 's'), el = SUIT_EL[+Object.keys(s).sort((a, b) => s[b] - s[a])[0] || 0];
  if (up) { m.buffs = m.buffs.filter(b => b !== up); w.refresh(); } if (st.callHeal && k) m.life = Math.min(w.st.maxLife, m.life + w.st.maxLife * st.callHeal / 100); if (k > 2 && w.near(m.x, m.y, 12).length) w.past?.deed('sharp');
  const keep = st.sleeve ? [...l].sort((a, b) => tally(l, 'r')[b.r] - tally(l, 'r')[a.r] || b.r - a.r).slice(0, st.sleeve) : []; m.cards = keep; m.called = { k, t: w.time, l }; w.calls = (w.calls || 0) + 1;
  return { ...times(suited(n, el), (sk.x === 'small' ? SMALL : PAYS)[k] * (up ? up.n || 1.5 : 1) * (1 + (st.callMore || 0) / 100)), chains: k };
}
// The dodge: whatever is doing nothing goes back in the deck, and you get as many again.
export function recut(w, src, sk) {
  const m = w.me, out = loose(handOf(w)); if (!busy(w)) return; m.cards = m.cards.filter(c => !out.includes(c)); for (let i = 0; i < Math.max(1, out.length); i++) take(w, draw(w));
  if (sk.x !== 'burn' || !out.length) return; const n = w.num(w.body.bar[0] || 'dealt'), l = w.near(src.x, src.y, 8).filter(o => w.zone.sight(src.x, src.y, o.x, o.y)).sort((a, b) => H(a.x - src.x, a.y - src.y) - H(b.x - src.x, b.y - src.y)); if (n.total) out.forEach((c, i) => { const o = l[i % (l.length || 1)]; if (o) flick(w, src, Math.atan2(o.y - src.y, o.x - src.x), 16, .55, n.sk.tags.includes('card') ? suited(n, SUIT_EL[c.s]) : n, true, 1); });
}
const flick = (w, src, a, v, life, n, own, pierce) => w.shots.push({ x: src.x, y: src.y, vx: C(a) * v, vy: S(a) * v, life, r: .26, pierce, el: n.el, kind: 'card', own, n, hitSet: new Set() });
// ---------- the skills ----------
// Five cards down on the table, face up.
function callit(w, src, sk, ax, ay, n, own, r) {
  const k = Math.max(0, Math.min(8, n.chains | 0)), sx = src.x, sy = src.y, a = Math.atan2(ay - sy, ax - sx), px = -S(a), py = C(a), t0 = sk.delay; w.fields.push({ k: 'showdown', x: ax, y: ay, sx, sy, r, t: 0, dur: t0 + .75, land: t0, rank: k, el: n.el, a, cards: own && src.called?.l?.length ? src.called.l : null });
  const hit = (dx, dy, R, mult, o = {}, once) => { const x = ax + C(a) * dx + px * dy, y = ay + S(a) * dx + py * dy; w.fx.push({ t: 'ring', x, y, r: R, el: n.el, heavy: k > 2 }, { t: 'pop', x, y, el: n.el, r: R * .5 }); if (!own) return; crush(w, x, y, R); for (const m of w.near(x, y, R)) if (!once || !once.has(m)) { once?.add(m); w.hit(m, n, { mult, fx: x, fy: y, ...o }); } };
  const at = (t, f) => w.after(t0 + t, f), thud = v => w.fx.push({ t: 'shake', v }, { t: 'sfx', k: 'showdown', x: ax, y: ay });
  if (k === 0) at(0, () => { thud(.05); hit(0, 0, r, 1); });
  else if (k === 1) for (const i of [-1, 1]) at(i > 0 ? .13 : 0, () => { thud(.1); hit(0, i * r * .3, r, .5); });
  else if (k === 2) for (let i = 0; i < 4; i++) at(i * .1, () => { thud(.1); hit((i & 1 ? 1 : -1) * r * .3, (i & 2 ? 1 : -1) * r * .3, r, .25); });
  else if (k === 3) for (let i = 0; i < 3; i++) at(i * .14, () => { thud(.15); hit(C(i * 2.09) * r * .35, S(i * 2.09) * r * .35, r * 1.1, 1 / 3, { knock: i === 2 ? .8 : 0 }); });
  else if (k === 4) { const once = new Set(), far = H(ax - sx, ay - sy); for (let i = 0; i < 5; i++) at(i * .07, () => { thud(.12); hit(-far + 1.4 + i * (far + 1.6) / 4, 0, r, 1, { pin: true }, once); }); }
  else if (k === 5) at(0, () => { thud(.3); hit(0, 0, r * 1.25, .7, { chill: n.el === 'cold' }); w.fields.push({ k: 'fire', x: ax, y: ay, r: r * 1.15, t: 0, dur: 3, el: n.el }); if (own) for (let i = 1; i < 7; i++) w.after(i * .45, () => { for (const m of w.near(ax, ay, r * 1.15)) w.hit(m, n, { mult: .06 }); }); });
  else if (k === 6) { at(0, () => { thud(.35); hit(0, 0, r * 1.2, .6, { pin: true }); }); at(.4, () => { thud(.35); hit(0, 0, r * 1.35, .4, { knock: 1.2 }); }); }
  else if (k === 7) { at(0, () => { thud(.2); hit(0, 0, r * 1.8, .2, { pull: 2.6 }); }); for (let i = 1; i < 5; i++) at(.14 + i * .09, () => { thud(.2); hit(0, 0, r * 1.2, .2, { pin: i === 1 }); }); }
  else { at(0, () => { thud(.4); hit(0, 0, r * 2, .3, { pull: 2, pin: true }); }); at(.35, () => { w.fx.push({ t: 'boom', x: ax, y: ay, r: r * 2.2, el: n.el }, { t: 'sfx', k: 'housewins' }); thud(.8); hit(0, 0, r * 2.2, .7, { knock: 1.6 }); }); }
}
// A fan of them, one of each suit and then round again.
function riffle(w, src, sk, ax, ay, n, own, r, seed = 0) {
  const a = Math.atan2(ay - src.y, ax - src.x), N = n.n, to = fan(N, sk.spread, seed, sk.spread > 5); for (let i = 0; i < N; i++) { const b = a + to[i], el = SUIT_EL[(Math.abs(seed | 0) + i) % 4]; flick(w, src, b, sk.speed, sk.life, own ? suited(n, el) : { ...n, el }, own, n.pierce); }
}
// Something of yours goes on the table. Whoever is with you likes to watch.
function ante(w, src, sk, ax, ay, n, own) {
  w.fx.push({ t: 'ring', x: src.x, y: src.y, r: 2.4, el: 'fire', slow: true }); const m = w.me; if (own) { m.life = Math.max(1, m.life - m.life * sk.stake); w.buff({ id: 'ante', dur: sk.dur, stats: { atkSpeed: 14, crit: 20 }, n: sk.up }); } else if (H(m.x - src.x, m.y - src.y) < sk.r) w.buff({ id: 'watching', dur: 6, stats: { dmgInc: 12 } });
}
// It takes a steady hand to put up, and somebody has to go and look at it.
function cardhouse(w, src, sk, ax, ay, n, own, r) {
  const at = w.zone.nearestFree(ax, ay), id = (own ? w.id : src.id) + 'h', mine = (w.doubles || []).filter(o => o.house && o.src === src); w.doubles ||= []; if (mine.length >= sk.max) mine[0].due = 0;
  w.houses = (w.houses || 0) + 1; w.doubles.push({ id: id + w.houses, src, own, house: true, x: at.x, y: at.y, face: 0, t: 0, dur: sk.dur + .1, pull: .5, r, n, el: n.el, due: sk.dur, near: 0, two: sk.x === 'two' }); w.fx.push({ t: 'ring', x: at.x, y: at.y, r: 1.2, el: 'phys', slow: true });
}
function falls(w, o) { o.dur = 0; o.fell = true; const { x, y, r, n } = o; w.fields.push({ k: 'fallen', x, y, r, t: 0, dur: .8, el: o.el }); w.fx.push({ t: 'ring', x, y, r, el: o.el, heavy: true }, { t: 'shake', v: .25 }, { t: 'sfx', k: 'housefall', x, y }); if (!o.own) return; crush(w, x, y, r); for (const m of w.near(x, y, r)) w.hit(m, n, { knock: .6, fx: x, fy: y }); }
// A jack, a queen and a king, walking round you, being rude to people.
function court(w, src, sk, ax, ay, n, own, r) { const old = w.fields.find(f => f.k === 'court' && f.who === src); if (old) old.t = old.dur; w.fields.push({ k: 'court', x: src.x, y: src.y, r, t: 0, dur: sk.dur, el: n.el, who: src, own, n, sk, cd: .2, turn: 0 }); }
export const courtAt = (f, i, t = f.t) => { const a = i * 2.094 + t * 1.9; return { x: f.x + C(a) * f.sk.out, y: f.y + S(a) * f.sk.out, a }; };
// Up in the air, all of them. They come down edge first.
function pickup(w, src, sk, ax, ay, n, own, r) {
  w.fields.push({ k: 'shower', x: ax, y: ay, r, t: 0, dur: .4 + sk.ticks * .12 + .3, el: 'phys' }); for (let i = 0; i < sk.ticks; i++) w.after(.4 + i * .12, () => { const el = SUIT_EL[i % 4]; if (i % 3 === 0) w.fx.push({ t: 'sfx', k: 'card', x: ax, y: ay }); if (!own) return; if (!i) crush(w, ax, ay, r); const q = suited(n, el); for (const m of w.near(ax, ay, r)) w.hit(m, q); });
  if (own) w.after(.4 + sk.ticks * .12, () => { if (w.me.dead) return; for (let i = 0; i < FULL + 2; i++) take(w, draw(w)); });
}
// It always does. For once you are it.
function housewins(w, src, sk, ax, ay, n, own, r) {
  const x = src.x, y = src.y; w.fields.push({ k: 'spiral', x, y, r, t: 0, dur: 1.1, el: 'phys', who: src }); w.after(.45, () => { w.fx.push({ t: 'ring', x, y, r, el: 'fire', heavy: true }, { t: 'boom', x, y, r: r * .6, el: 'fire' }, { t: 'shake', v: .5 }); if (!own) return; crush(w, x, y, r); for (const m of w.near(x, y, r)) w.hit(m, n, { knock: .7, fx: x, fy: y }); });
  if (!own) return; w.buff(sk.buff); w.me.cds.callit = 0; if (sk.x === 'last') { const s = Math.random() * 4 | 0, a = 1 + (Math.random() * 4 | 0); w.me.cards = [0, 1, 2, 3, 4].map(i => ({ s, r: a + i, at: w.time + i * .06 })); }
}
// ---------- every tick ----------
export function stepCards(w, dt) {
  for (const o of w.doubles || []) if (o.house && !o.fell) { const by = w.near(o.x, o.y, 1.5).filter(m => m.awake).length; o.near = by ? o.near + dt * Math.min(2, .6 + by * .4) : 0; if (o.near > .55 || o.t >= o.due) falls(w, o); }
  for (const f of w.fields) if (f.k === 'court') { f.x = f.who.x; f.y = f.who.y; if (f.who.dead) f.t = f.dur; if (!f.own || (f.cd -= dt) > 0 || f.t > f.dur - .05) continue; f.cd += f.sk.every; const seen = new Set(); for (let i = 0; i < 3; i++) { const p = courtAt(f, i), n = suited(f.n, SUIT_EL[i + 1]); crush(w, p.x, p.y, f.r * .6); for (const m of w.near(p.x, p.y, f.r)) if (!seen.has(m)) { seen.add(m); w.hit(m, n, { knock: i === 2 ? .35 : 0, chill: i === 1, fx: f.x, fy: f.y }); } } }
}
