// Loose ends. Once the boss of an early place is down there are three small things left to see to there, each with its own
// trick and a line that says a little less than you would like. They are your own: friends see to theirs.
// w.loose is what is left in the place you are in; ch.loose is what you have done, a bit for each.
import { Rng, dist } from './rng.js';
import { QUESTS, RUNES, xpNeed } from './data.js';
import { makeItem } from './items.js';
import { WIDE } from './ends.js';
import { KINDS, ODDS, oddNear, placeOdd, stepOdd, useOdd } from './odds.js';
export const LOOSE = {
  flats: [
    { k: 'gull', name: 'The shoe', hint: 'Old Pinch had eight legs and one good shoe. A gull has it now. It is quick, but it tires.', done: 'The shoe fits nobody. You left it by the water, in case.' },
    { k: 'castle', name: 'The castle', hint: 'Somebody built a sandcastle out there, before there was a sea to knock it down. Stand by it, and keep still.', done: 'The king of it came out, looked you over, and saluted.' },
    { k: 'prints', name: 'The footprints', hint: 'A line of footprints starts in the middle of nowhere. Go where they go.', done: 'They stop in the middle of nowhere too. Whoever it was put down their bag and looked up.' },
  ],
  wreck: [
    { k: 'parrot', name: 'The purser\'s parrot', hint: 'There is a parrot in Wreckwood who knows where the purser hid it. He only knows three words.', done: 'It was biscuits. The parrot feels that this was worth it.' },
    { k: 'cannon', name: 'The last gun', hint: 'The last gun of the fleet was never fired. Somebody has walked off with the ball.', done: 'It went off. So did a good part of the wall.' },
    { k: 'crates', name: 'Not a crate', hint: 'One of the crates is not a crate. Turn your back on them and see.', done: 'A stowaway. He asked if they had sailed yet. You said soon.' },
  ],
  chapel: [
    { k: 'candles', name: 'Five candles', hint: 'Five candles, and a very short sexton. He lit the lowest first.', done: 'All five. For a moment there was singing, and it was quite good.' },
    { k: 'booth', name: 'The listener', hint: 'There is still somebody in the confessional. Nobody has told them.', done: 'You said it. The little door closed very gently.' },
    { k: 'hide', name: 'Hide and seek', hint: 'Somebody small has been counting to eight for years. Get behind something.', done: 'She looked everywhere. She says you can be It next time.' },
  ],
  ...ODDS,
};
export const LOOSE_ZONES = Object.keys(LOOSE), ALL = 7, SITS = 5, STILL = 5, COUNT = 8;
const bossOf = z => QUESTS.find(q => q.zone === z)?.id;
export const looseDone = (ch, z, i) => !!((ch.loose?.[z] || 0) >> i & 1);
export const looseOpen = (ch, z) => !!LOOSE[z] && ch.quests.includes(bossOf(z));
export const looseLeft = (ch, z) => looseOpen(ch, z) ? LOOSE[z].filter((_, i) => !looseDone(ch, z, i)).length : 0;
export const tidied = ch => LOOSE_ZONES.filter(z => ch.loose?.[z] === ALL).length; // each is worth a passive point
export const looseCount = ch => LOOSE_ZONES.reduce((n, z) => n + LOOSE[z].filter((_, i) => looseDone(ch, z, i)).length, 0);
export function safeLoose(v) { const o = {}; for (const z of LOOSE_ZONES) { const n = (v?.[z] | 0) & ALL; if (n) o[z] = n; } return Object.keys(o).length ? o : undefined; }
// ---------- where they are ----------
export function placeLoose(w) {
  const z = w.zone, id = z.id; w.loose = []; if (!looseLeft(w.ch, id)) return; const rng = new Rng(`loose:${id}:${z.seed}`), reach = z.flood(z.spawn.x, z.spawn.y), cells = []; for (let i = 0; i < reach.length; i++) if (reach[i] > 9 && z.free(i % z.w + .5, (i / z.w | 0) + .5, .5)) cells.push(i);
  const at = c => ({ x: c % z.w + .5, y: (c / z.w | 0) + .5 }), taken = [z.bossAt, ...z.chests, ...z.shrines, ...z.finds, ...(z.scenes || []), ...(z.exit ? [z.exit] : [])], front = p => z.free(p.x + 1, p.y + 1, .4);
  let roomy = false; const pick = (test, list = cells) => { let last = null; for (const gap of [7, 4, 2]) for (let i = 0; i < 260 && list.length; i++) { const c = rng.pick(list), p = at(c); if (z.vista && dist(p.x, p.y, z.vista.x, z.vista.y) < gap + .5 || taken.some(o => dist(p.x, p.y, o.x, o.y) < Math.min(gap, roomy ? 6.5 : 4)) || w.loose.some(o => dist(p.x, p.y, o.x, o.y) < Math.max(gap * 1.6, roomy ? 6 : 0))) continue; if (!test || test(p, c)) return p; last ||= p; } return test ? null : last || at(rng.pick(cells)); };
  const ring = (p, r) => { for (let i = 0; i < 12; i++) if (!z.free(p.x + Math.cos(i * .524) * r, p.y + Math.sin(i * .524) * r, .4)) return false; return true; };
  LOOSE[id].forEach((d, i) => {
    let o = null; roomy = WIDE.has(d.k); if (KINDS.has(d.k)) o = placeOdd(d.k, { z, rng, pick, cells, at, front, ring }); else if (d.k === 'gull') { const p = pick(front); o = p && { ...p, hops: 0, up: 0 }; } else if (d.k === 'castle' || d.k === 'booth') { const p = pick(q => front(q) && ring(q, 1.2)) || pick(front); o = p && { ...p, still: 0 }; }
    else if (d.k === 'prints') { for (let t = 0; t < 40 && !o; t++) { const a = pick(front); if (!a) break; const f = z.flood(a.x, a.y), b = pick(front, cells.filter(c => f[c] >= 26 && f[c] <= 40)); if (b) { const l = trail(z, f, b); o = { ...a, l, n: 0 }; } } }
    else if (d.k === 'parrot') { for (let t = 0; t < 40 && !o; t++) { const a = pick(front); if (!a) break; const f = z.flood(a.x, a.y), b = pick(front, cells.filter(c => f[c] >= 12 && f[c] <= 20)); if (b) o = { ...a, tx: b.x, ty: b.y, sayT: 0 }; } }
    else if (d.k === 'cannon') { for (let t = 0; t < 40 && !o; t++) { let hx = 0, hy = 0; const a = pick(q => { if (!front(q)) return false; const s = rng.int(0, 7); for (let j = 0; j < 8; j++) { const e = (j + s) % 8 * .7854, x = q.x + Math.cos(e) * 4.6, y = q.y + Math.sin(e) * 4.6; if (z.free(x, y, .7) && z.free(x + 1, y + 1, .3) && z.sight(q.x, q.y, x, y)) { hx = x; hy = y; return true; } } return false; }); if (!a) break; const f = z.flood(a.x, a.y), b = pick(front, cells.filter(c => f[c] >= 10 && f[c] <= 20)); if (b) o = { ...a, hx, hy, bx: b.x, by: b.y, has: false, fuse: 0 }; } }
    else if (d.k === 'crates') { const p = pick(q => ring(q, 2.6)) || pick(q => ring(q, 2.1)) || pick(front); o = p && { ...p, live: rng.int(0, 4), run: 0, base: rng.range(0, 6.28) }; }
    else if (d.k === 'candles') { const p = pick(q => ring(q, 2)) || pick(front); o = p && { ...p, h: rng.shuffle([0, 1, 2, 3, 4]), lit: 0, on: [false, false, false, false, false] }; }
    else if (d.k === 'hide') { for (let t = 0; t < 60 && !o; t++) { const a = pick(front); if (!a) break; const f = z.flood(a.x, a.y), n = cells.filter(c => { if (f[c] < 0 || f[c] > 12) return false; const p = at(c); return !z.sight(a.x, a.y, p.x, p.y); }).length; if (n > 6) o = { ...a, t: 0 }; } }
    if (o) { o.k = d.k; o.i = i; o.sx = o.x; o.sy = o.y; o.gone = looseDone(w.ch, id, i); if (!o.gone) { w.loose.push(o); if (WIDE.has(o.k)) z.props = z.props.filter(q => q.solid || dist(q.x, q.y, o.x, o.y) > 2.7); } }
  });
}
export function trail(z, f, b) { const l = [{ x: b.x, y: b.y }]; let c = (b.x | 0) + (b.y | 0) * z.w; while (f[c] > 0) { const n = [1, -1, z.w, -z.w].map(o => c + o).find(q => f[q] === f[c] - 1); if (n === undefined) break; c = n; l.push({ x: c % z.w + .5, y: (c / z.w | 0) + .5 }); } return l.reverse().filter((_, i, a) => i % 3 === 0 || i === a.length - 1); }
export const crateAt = (l, i) => { const a = l.base + i * 1.2566 + (i === l.live ? Math.sin(l.run) * .42 : 0); return { x: l.x + Math.cos(a) * 2.1, y: l.y + Math.sin(a) * 2.1 }; };
export const candleAt = (l, i) => ({ x: l.x + (i - 2) * .75, y: l.y - (i - 2) * .75 });
// ---------- what the button does ----------
export function looseNear(w) {
  const m = w.me, d = (x, y) => dist(m.x, m.y, x, y), r = (l, label, j) => ({ k: 'loose', l, j, label });
  for (const l of w.loose || []) {
    if (l.gone) continue; if (KINDS.has(l.k)) { const n = oddNear(w, l); if (n) return r(l, n.label, n.j); continue; } const at = d(l.x, l.y);
    if (l.k === 'gull' && !l.fly && at < 1.3) return r(l, 'Take the shoe'); if (l.k === 'parrot' && !l.on && at < 1.8) return r(l, 'Ask the parrot'); if (l.k === 'parrot' && l.on && d(l.tx, l.ty) < 1.2) return r(l, 'Dig here'); if (l.k === 'booth' && at < 1.8) return r(l, 'Sit down'); if (l.k === 'hide' && !l.t && at < 1.8) return r(l, 'Play'); if (l.k === 'prints' && l.n >= l.l.length - 1 && d(l.l.at(-1).x, l.l.at(-1).y) < 1.6) return r(l, 'Look in the bag');
    if (l.k === 'cannon' && !l.fuse) { if (!l.has && d(l.bx, l.by) < 1.4) return r(l, 'Pick up the cannonball'); if (at < 1.7) return r(l, l.has ? 'Load it and light it' : 'No ball. It must be near here'); }
    if (l.k === 'crates' && !(l.wait > w.time)) for (let i = 0; i < 5; i++) { const p = crateAt(l, i); if (d(p.x, p.y) < 1.15) return r(l, 'Knock on this one', i); } if (l.k === 'candles' && !(l.wait > w.time)) { let b = -1, bd = 1.1; for (let i = 0; i < 5; i++) { const p = candleAt(l, i), q = d(p.x, p.y); if (!l.on[i] && q < bd) { b = i; bd = q; } } if (b >= 0) return r(l, 'Light this one', b); }
  }
  return null;
}
const say = (w, l, t) => { l.said = t; l.saidT = w.time; };
export function useLoose(w, { l, j }) {
  if (l.gone) return; const fx = (...a) => w.fx.push(...a); if (KINDS.has(l.k)) return useOdd(w, l, j, finish);
  if (l.k === 'gull' || l.k === 'prints') return finish(w, l); if (l.k === 'booth') return fx({ t: 'booth' });
  if (l.k === 'parrot') { if (l.on) return finish(w, l); l.on = true; l.was = dist(w.me.x, w.me.y, l.tx, l.ty); l.sayT = w.time + 1.6; say(w, l, 'Warmer!'); fx({ t: 'sfx', k: 'leap' }); return w.say('He goes where you go. Mind what he says', 'good'); }
  if (l.k === 'hide') { l.t = COUNT; l.n = COUNT + 1; say(w, l, 'Hide! No going far!'); fx({ t: 'sfx', k: 'shrine' }); return; }
  if (l.k === 'cannon') { if (!l.has) { if (dist(w.me.x, w.me.y, l.bx, l.by) < 1.4) { l.has = true; fx({ t: 'sfx', k: 'pick' }); w.say('Heavy. The gun is not far', 'good'); } return; } l.fuse = 1.5; fx({ t: 'sfx', k: 'shrine' }); return; }
  if (l.k === 'crates') { if (j === l.live) return finish(w, l); l.wait = w.time + 1; const p = crateAt(l, j); fx({ t: 'pop', x: p.x, y: p.y, el: 'phys', r: .6 }, { t: 'sfx', k: 'hit' }); w.say(['That one is a crate', 'Also a crate', 'A crate. You are nearly sure'][j % 3]); return; }
  if (l.k === 'candles') { const next = l.h.indexOf(l.lit), p = candleAt(l, j); if (j === next) { l.on[j] = true; l.lit++; fx({ t: 'pop', x: p.x, y: p.y, el: 'fire', r: .5 }, { t: 'sfx', k: 'shrine' }); if (l.lit > 4) finish(w, l); } else { l.lit = 0; l.on = l.on.map(() => false); l.wait = w.time + .7; fx({ t: 'sfx', k: 'crack' }, { t: 'pop', x: l.x, y: l.y, el: 'cold', r: 1 }); w.say('They all go out, politely'); } }
}
// ---------- a moment at a time ----------
export function stepLoose(w, dt) {
  const m = w.me; if (m.dead) return; for (const l of w.loose || []) {
    if (l.gone) continue; if (KINDS.has(l.k)) { stepOdd(w, l, dt, finish); continue; } const z = w.zone, d = dist(m.x, m.y, l.x, l.y); if (l.k !== 'parrot' && d > 40) continue;
    if (l.k === 'gull') {
      if (l.fly) { const f = l.fly; f.t += dt / f.s; const k = Math.min(1, f.t); l.x = f.x + (f.tx - f.x) * k; l.y = f.y + (f.ty - f.y) * k; l.up = Math.sin(k * Math.PI) * 70; l.left = f.tx - f.x - (f.ty - f.y) < 0; if (k >= 1) { l.fly = null; l.up = 0; l.hops++; l.rest = w.time + .5 + l.hops * .25; } continue; }
      const nerve = Math.max(0, 4.4 - l.hops * .75); if (l.hops >= SITS || d > nerve || m.dash && d < 1.6 || l.rest > w.time && l.hops > 2) continue; // tired birds let you come close
      let best = null, bs = -1e9; for (let i = 0; i < 16; i++) { const a = i * .3927, r = 6.5 - l.hops * .5, x = l.x + Math.cos(a) * r, y = l.y + Math.sin(a) * r; if (!z.free(x, y, .5) || !z.sight(l.x, l.y, x, y)) continue; const s = dist(x, y, m.x, m.y) - dist(x, y, l.sx, l.sy) * .25 + Math.random(); if (s > bs) { bs = s; best = { x, y }; } }
      if (!best) { l.hops = SITS; continue; } l.fly = { x: l.x, y: l.y, tx: best.x, ty: best.y, t: 0, s: .85 }; w.fx.push({ t: 'sfx', k: 'leap', x: l.x, y: l.y }); if (l.hops === 0) w.say('It has the shoe! After it', 'good'); if (l.hops === 3) w.say('It is getting tired');
    } else if (l.k === 'castle') { if (d < 1.9 && !m.moving && !m.act && !m.dash) { l.still += dt; if (l.still > STILL) finish(w, l); } else l.still = Math.max(0, l.still - dt * 3); }
    else if (l.k === 'prints') { while (l.n < l.l.length - 1 && dist(m.x, m.y, l.l[l.n].x, l.l[l.n].y) < 1.7) { l.n++; w.fx.push({ t: 'sfx', k: 'rustle' }); if (l.n === 1) w.say('They go this way'); } }
    else if (l.k === 'parrot' && l.on) { l.x += (m.x - .5 - l.x) * Math.min(1, dt * 4); l.y += (m.y - .5 - l.y) * Math.min(1, dt * 4); if (w.time > l.sayT) { const n = dist(m.x, m.y, l.tx, l.ty), go = l.was - n; l.sayT = w.time + (Math.abs(go) > .8 ? 1.5 : 2.4); if (n < 2.6) say(w, l, 'HOT!'); else if (go > .5) say(w, l, 'Warmer!'); else if (go < -.5) say(w, l, 'Cold!'); if (n < 2.6 || Math.abs(go) > .5) w.fx.push({ t: 'sfx', k: 'ping' }); l.was = n; } }
    else if (l.k === 'crates') { if (d < 10) { const p = crateAt(l, l.live), a = Math.atan2(p.y - m.y, p.x - m.x) - m.face; if (Math.cos(a) < .25) { l.run += dt * 3; l.legs = w.time; } } }
    else if (l.k === 'cannon' && l.fuse) { l.fuse -= dt; if (l.fuse <= 0) { w.fx.push({ t: 'sfx', k: 'boom' }, { t: 'ring', x: l.hx, y: l.hy, r: 2.4, el: 'fire', heavy: true }, { t: 'ring', x: l.x, y: l.y, r: 1.2, el: 'fire' }, { t: 'shake', v: .8 }); finish(w, l); } }
    else if (l.k === 'hide' && l.t) { l.t -= dt; const n = Math.ceil(l.t); if (n > 0 && n !== l.n) { l.n = n; say(w, l, `${COUNT + 1 - n}...`); w.fx.push({ t: 'sfx', k: 'ping' }); } if (l.t <= 0) { l.t = 0; if (d > 15) say(w, l, 'That is OUTSIDE. Again!'); else if (z.sight(l.x, l.y, m.x, m.y)) { say(w, l, 'Found you! Again!'); w.fx.push({ t: 'sfx', k: 'crack' }); } else { say(w, l, 'Where... oh, you are GOOD'); finish(w, l); } } }
  }
}
export function finish(w, l) {
  if (l.gone) return; l.gone = true; if (l.k === 'cup') Object.assign(l, { has: false }); l.goneT = w.time; const ch = w.ch, id = w.zone.id, d = LOOSE[id][l.i], end = l.k === 'prints' ? l.l.at(-1) : l.k === 'cannon' ? { x: l.hx, y: l.hy } : l.k === 'parrot' || l.k === 'cup' || l.k === 'weeper' ? { x: l.tx, y: l.ty } : l.k === 'crates' ? crateAt(l, l.live) : l, lvl = Math.max(w.zone.def.lvl, ch.lvl), left = Object.keys(RUNES).filter(r => !ch.runes[r]);
  (ch.loose ||= {})[id] = (ch.loose[id] || 0) | 1 << l.i; const all = ch.loose[id] === ALL; w.fx.push({ t: 'pop', x: end.x, y: end.y, el: 'heal', r: .9 }, { t: 'sfx', k: all ? 'unique' : 'quest' }, { t: 'save' }); w.say(d.done, 'good'); w.xp(xpNeed(ch.lvl) * .045, ch.lvl);
  const at = w.zone.nearestFree(end.x, end.y), items = [{ k: 'salt', n: 40 + lvl * 16 }, { k: 'item', item: makeItem({ lvl, rar: 2 }) }]; if (all) { ch.extra++; w.refresh(); items.push(left.length ? { k: 'rune', id: left[Math.random() * left.length | 0] } : { k: 'item', item: makeItem({ lvl, rar: 3 }) }); w.after(2.2, () => w.say(`Nothing left undone in ${w.zone.def.name.replace(/^The /, 'the ')}. One passive point`, 'good')); } w.drop(items, at.x, at.y);
}
// The confessional. n is how many creatures you have beaten.
export const OWN_UP = [
  { ask: n => `I have hit ${n.toLocaleString('en')} things.`, hear: 'A pause. "Did they start it?" Mostly. "Well then."' },
  { ask: () => 'I took salt that was not mine.', hear: '"It is all the sea\'s," says the voice. "She never counts it."' },
  { ask: () => 'I have been talking to the crabs.', hear: '"What do they say?" Not much. "No," says the voice. "They never do."' },
];
