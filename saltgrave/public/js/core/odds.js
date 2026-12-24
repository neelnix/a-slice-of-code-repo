// The second lot of loose ends: the Catacombs, the Foundry and the Throne. Nine small things, no two done the same way.
// loose.js puts them out, asks what the button does, moves them on, and says when one is finished.
import { dist } from './rng.js';
import { ENDS, endNear, placeEnd, stepEnd, useEnd } from './ends.js';
import { FAR, farNear, placeFar, stepFar, useFar } from './farends.js';
export const ODDS = {
  crypt: [
    { k: 'warder', name: 'The night warder', hint: 'A warder is asleep on his feet, with a key on his belt. He looks round now and then. When he does, stand very still.', done: 'You have the key. He checks his belt, and sighs, and goes back to sleep.' },
    { k: 'convict', name: 'The last prisoner', hint: 'One of them never left. The door is open, but he will not go up alone, or past anything with teeth.', done: 'He stood in the light for a while. Then he said thank you, to the light.' },
    { k: 'bowls', name: 'The last count', hint: 'The gaoler counted the supper bowls every night. The last night was never written down. They are all still near the book.', done: 'You signed for him. The book closes by itself.' },
  ],
  foundry: [
    { k: 'anvils', name: 'The night shift', hint: 'Three anvils that still remember a tune. Hit one, listen, and give it back.', done: 'All three ring together. Somewhere below, somebody claps, once.' },
    { k: 'blade', name: 'The blade in the fire', hint: 'Somebody left a blade in the fire. Work the bellows, and strike it while it is yellow. Three times.', done: 'It is a butter knife. It is the best butter knife there has ever been.' },
    { k: 'scales', name: 'The foreman\'s scales', hint: 'The foreman never went home while the scales were crooked. Four weights are lying by them.', done: 'Level. A whistle blows. You may go home.' },
  ],
  throne: [
    { k: 'cup', name: 'The queen\'s cup', hint: 'She asked for water, a long time ago. Fill the cup at the basin and take it to her. No running, and stop when it slops.', done: 'You put it down where her hand would be. In the morning it will be empty.' },
    { k: 'dance', name: 'The dance floor', hint: 'Nine tiles that light up when you step on them. Every one of them once, and none of them twice.', done: 'The whole floor lights. For eight bars you were very good.' },
    { k: 'bust', name: 'The bust that looks back', hint: 'There is a bust that always faces you. There is something on the back of its head.', done: 'It says: made in the Coral Foundry, second quality. It would like you not to tell anybody.' },
  ],
  ...ENDS, ...FAR,
};
const of = l => Object.values(l).flat().map(d => d.k), LATE = new Set(of(ENDS)), LAST = new Set(of(FAR));
export const TILE = 1.15, FULL = 9, SLOP = 3, TAPS = [3, 4, 5], BEAT = .55, HOT = [.62, .86], KINDS = new Set(Object.values(ODDS).flat().map(d => d.k));
const from = (m, p) => dist(m.x, m.y, p.x, p.y), say = (w, l, t) => { l.said = t; l.saidT = w.time; };
// ---------- where they go ----------
export function placeOdd(k, how) {
  if (LAST.has(k)) return placeFar(k, how); if (LATE.has(k)) return placeEnd(k, how); const { z, rng, pick, cells, at, front, ring } = how;
  const pair = (lo, hi, test) => { for (let t = 0; t < 40; t++) { const a = pick(test || front); if (!a) return null; const f = z.flood(a.x, a.y), b = pick(front, cells.filter(c => f[c] >= lo && f[c] <= hi)); if (b) return { ...a, tx: b.x, ty: b.y }; } return null; };
  if (k === 'warder') { const p = pick(q => { if (!front(q)) return false; for (let i = 0; i < 12; i++) { const x = q.x + Math.cos(i * .524) * 7, y = q.y + Math.sin(i * .524) * 7; if (z.free(x, y, .5) && z.clear(q.x, q.y, x, y, .3)) return true; } return false; }) || pick(front); return p && { ...p, n: 0, next: 2, face: .785, ok: true }; }
  if (k === 'convict') { const p = pair(18, 30); return p && { ...p, gx: p.x, gy: p.y, walk: 0 }; }
  if (k === 'cup') { const p = pair(16, 26); return p && { ...p, slop: 0 }; }
  if (k === 'bowls') for (let t = 0; t < 40; t++) { const a = pick(front); if (!a) return null; const f = z.flood(a.x, a.y), near = rng.shuffle(cells.filter(c => f[c] >= 3 && f[c] <= 13 && front(at(c)))), n = rng.int(5, 9), l = []; for (const c of near) { const p = at(c); if (l.every(o => dist(o.x, o.y, p.x, p.y) > 1.5)) l.push(p); if (l.length === n) break; } if (l.length === n) { const lo = n - rng.int(0, 3); return { ...a, l, pick: [0, 1, 2, 3].map(i => lo + i) }; } }
  if (k === 'anvils') { const p = pick(q => ring(q, 2.1)) || pick(front); return p && { ...p, seq: Array.from({ length: TAPS.at(-1) }, () => rng.int(0, 2)), stage: 0, mode: 'idle', hit: [-9, -9, -9] }; }
  if (k === 'blade') { const p = pick(q => front(q) && ring(q, 1.2)) || pick(front); return p && { ...p, heat: 0, n: 0, on: false }; }
  if (k === 'scales') { const p = pick(q => ring(q, 2.1)) || pick(front), w = rng.shuffle([1, 2, 4, 8]); return p && { ...p, w, on: [false, false, false, false], want: rng.pick([3, 5, 6, 7, 9, 10, 11, 13]), tilt: 1 }; }
  if (k === 'dance') { const p = pick(q => ring(q, 2.3)) || pick(q => ring(q, 1.8)); return p && { ...p, lit: 0, last: -1 }; }
  if (k === 'bust') { const p = pick(q => front(q) && ring(q, 1.6)) || pick(front); return p && { ...p, face: .785 }; }
  return null;
}
export const anvilAt = (l, i) => ({ x: l.x + (i - 1) * 1.15, y: l.y - (i - 1) * 1.15 });
export const weightAt = (l, i) => ({ x: l.x + (i - 1.5) * .8 + .9, y: l.y - (i - 1.5) * .8 + .9 });
export const tileAt = (l, i) => ({ x: l.x + (i % 3 - 1) * TILE, y: l.y + ((i / 3 | 0) - 1) * TILE });
export const loadOf = l => l.w.reduce((n, v, i) => n + (l.on[i] ? v : 0), 0);
export const heatOf = l => { const k = l.heat % 2; return k > 1 ? 2 - k : k; }; // up and down again
const yellow = l => { const h = heatOf(l); return h >= HOT[0] && h <= HOT[1]; };
// ---------- what the button does ----------
export function oddNear(w, l) {
  if (LAST.has(l.k)) return farNear(w, l); if (LATE.has(l.k)) return endNear(w, l);
  const m = w.me, d = from(m, l);
  if (l.k === 'warder') return d < 1.4 && l.ok && !l.up ? { label: 'Take the key' } : null;
  if (l.k === 'convict') return d < 1.8 && !l.on ? { label: 'Come on, then' } : null;
  if (l.k === 'bowls') return d < 1.7 && !(l.wait > w.time) ? { label: 'Write down the count' } : null;
  if (l.k === 'anvils') { if (l.mode === 'play') return null; let b = -1, bd = 1.25; for (let i = 0; i < 3; i++) { const q = from(m, anvilAt(l, i)); if (q < bd) { b = i; bd = q; } } return b < 0 ? null : { label: l.mode === 'idle' ? 'Hit it and listen' : 'Hit this one', j: b }; }
  if (l.k === 'blade') return d < 1.8 ? { label: l.on ? 'Strike' : 'Work the bellows' } : null;
  if (l.k === 'scales') { let b = -1, bd = 1; for (let i = 0; i < 4; i++) { const q = from(m, weightAt(l, i)); if (q < bd) { b = i; bd = q; } } return b < 0 ? null : { label: l.on[b] ? 'Take this one off' : 'Put this one on', j: b }; }
  if (l.k === 'cup') return !l.has ? d < 1.5 ? { label: 'Fill the cup' } : null : dist(m.x, m.y, l.tx, l.ty) < 1.5 ? { label: 'Set it down' } : null;
  if (l.k === 'bust') return d < 1.7 && behind(l, m) ? { label: 'Read the back of its head' } : null;
  return null;
}
export const behind = (l, m) => from(m, l) > .7 && Math.cos(Math.atan2(m.y - l.y, m.x - l.x) - l.face) < -.35;
export function useOdd(w, l, j, finish) {
  if (LAST.has(l.k)) return useFar(w, l, j, finish); if (LATE.has(l.k)) return useEnd(w, l, j, finish);
  const fx = (...a) => w.fx.push(...a), play = () => { l.mode = 'play'; l.t = -.6; l.step = 0; };
  if (l.k === 'warder' || l.k === 'bust') return finish(w, l);
  if (l.k === 'convict') { l.on = true; say(w, l, 'You go first'); fx({ t: 'sfx', k: 'pick' }); w.say('He will follow. Lead him to the light', 'good'); return; }
  if (l.k === 'bowls') return fx({ t: 'bowls' });
  if (l.k === 'anvils') {
    if (l.mode === 'play') return; l.hit[j] = w.time; fx({ t: 'sfx', k: 'stone' + j }); if (l.mode === 'idle') return play();
    if (j !== l.seq[l.step]) { fx({ t: 'sfx', k: 'crack' }); w.say('Not quite. Listen again'); return play(); }
    if (++l.step < TAPS[l.stage]) return; if (++l.stage >= TAPS.length) return finish(w, l); w.say(['Good. A bit more of it', 'Once more, all of it'][l.stage - 1], 'good'); return play();
  }
  if (l.k === 'blade') { if (!l.on) { l.on = true; l.heat = 0; fx({ t: 'sfx', k: 'wave' }); return w.say('Wait for yellow', 'good'); } if (l.wait > w.time) return; l.wait = w.time + .35; l.struck = w.time; if (yellow(l)) { l.n++; fx({ t: 'sfx', k: 'stone' + Math.min(3, l.n) }, { t: 'pop', x: l.x, y: l.y, el: 'fire', r: .7 }); l.heat = 0; if (l.n > 2) finish(w, l); } else { const cold = heatOf(l) < HOT[0]; l.n = Math.max(0, l.n - 1); l.heat = 0; fx({ t: 'sfx', k: 'crack' }); w.say(cold ? 'Too cold' : 'Too hot. Yellow, not white'); } return; }
  if (l.k === 'scales') { l.on[j] = !l.on[j]; const n = loadOf(l); fx({ t: 'sfx', k: 'stone' + (n === l.want ? 3 : 0) }); if (n === l.want) finish(w, l); return; }
  if (l.k === 'cup') { if (l.has) return finish(w, l); l.has = true; l.slop = 0; l.life = w.me.life; fx({ t: 'sfx', k: 'splat' }); w.say('Full to the brim. Slowly', 'good'); }
}
// What you wrote in the gaoler's book.
export function countUp(w, l, n, finish) { if (l.gone || l.wait > w.time) return false; if (n === l.l.length) { finish(w, l); return true; } l.wait = w.time + 4; w.fx.push({ t: 'sfx', k: 'crack' }); w.say('The ink runs off the page. Count them again'); return false; }
// ---------- a moment at a time ----------
export function stepOdd(w, l, dt, finish) {
  if (LAST.has(l.k)) return stepFar(w, l, dt, finish); if (LATE.has(l.k)) return stepEnd(w, l, dt, finish);
  const m = w.me, d = from(m, l), z = w.zone, fx = (...a) => w.fx.push(...a), busy = m.moving || m.dash || m.act && !m.act.recall;
  if (l.k === 'warder') {
    if (d > 9) { l.up = false; l.ok = true; return; } l.next -= dt; if (d > 5.5) l.ok = true;
    if (!l.up) { if (l.next < 0) { l.up = true; l.upT = w.time; l.next = 1.4 + Math.random() * .6; l.face = Math.atan2(m.y - l.y, m.x - l.x); if (l.ok) say(w, l, 'Hm?'); fx({ t: 'sfx', k: 'rustle' }); } }
    else { if (l.ok && w.time - l.upT > .4 && busy && d < 5.5 && z.sight(l.x, l.y, m.x, m.y)) { l.ok = false; say(w, l, 'I saw that. Back you go'); fx({ t: 'sfx', k: 'crack' }); } if (l.next < 0) { l.up = false; l.next = 1.5 + Math.random() * 1.6; } }
  } else if (l.k === 'convict' && l.on) {
    if (dist(l.x, l.y, l.tx, l.ty) < 1.6) return finish(w, l); const seen = z.sight(l.x, l.y, m.x, m.y), foe = [...w.mobs.values()].some(q => !q.dead && q.awake && dist(q.x, q.y, l.x, l.y) < 6); if (seen) { l.gx = m.x; l.gy = m.y; } l.moving = false;
    if (foe) { if (!(l.told > w.time)) { l.told = w.time + 5; say(w, l, 'Not while THAT is there'); } return; } const g = dist(l.x, l.y, l.gx, l.gy); if (d > 11) { if (!(l.told > w.time)) { l.told = w.time + 6; say(w, l, 'Wait for me!'); } if (d > 22) return; }
    if (g > (seen ? 1.5 : .3)) { const v = Math.min(g, 4 * dt), dx = (l.gx - l.x) / g * v, dy = (l.gy - l.y) / g * v; l.side = z.slip(l, dx, dy, l.side || 0); l.moving = true; l.walk += v; l.left = dx - dy < 0; }
  } else if (l.k === 'anvils' && l.mode === 'play') {
    const was = l.t; l.t += dt; const i = Math.floor(l.t / BEAT); if (l.t >= 0 && (was < 0 || i > Math.floor(was / BEAT)) && i < TAPS[l.stage]) { const j = l.seq[i]; l.hit[j] = w.time; if (d < 14) fx({ t: 'sfx', k: 'stone' + j }); } if (l.t > TAPS[l.stage] * BEAT + .1) { l.mode = 'yours'; l.step = 0; }
  } else if (l.k === 'anvils' && l.mode === 'yours' && d > 9) l.mode = 'idle';
  else if (l.k === 'blade' && l.on) { l.heat += dt * (.42 + l.n * .16); if (d > 8) { l.on = false; l.heat = 0; } }
  else if (l.k === 'scales') { const want = Math.max(-1, Math.min(1, (l.want - loadOf(l)) / 6)); l.tilt += (want - l.tilt) * Math.min(1, dt * 5); }
  else if (l.k === 'cup' && l.has) {
    const drop = t => { l.has = false; l.slop = 0; fx({ t: 'sfx', k: 'splat' }, { t: 'pop', x: m.x, y: m.y, el: 'cold', r: .6 }); w.say(t); }; if (m.dash) return drop('No running with the queen\'s cup. Back to the basin'); if (m.life < l.life - 1) return drop('Most of it is on the floor. Back to the basin'); l.life = m.life;
    l.slop = m.moving ? l.slop + dt / SLOP : Math.max(0, l.slop - dt * .9); if (l.slop >= 1) drop('It slopped over. Stand still when it gets lively');
  } else if (l.k === 'dance') {
    const cx = Math.round((m.x - l.x) / TILE), cy = Math.round((m.y - l.y) / TILE), off = Math.abs(cx) > 1 || Math.abs(cy) > 1; if (off) { l.last = -1; if (l.lit) { l.lit = 0; if (d < 5) { fx({ t: 'sfx', k: 'crack' }); w.say('Off the floor. From the top'); } } return; }
    const i = cx + 1 + (cy + 1) * 3; if (i === l.last || Math.max(Math.abs(m.x - l.x - cx * TILE), Math.abs(m.y - l.y - cy * TILE)) > TILE * .4) return;
    if (l.lit >> i & 1) { l.lit = 0; l.last = i; l.wrong = w.time; fx({ t: 'sfx', k: 'crack' }); return w.say('Twice on the same one. From the top'); } l.last = i; l.lit |= 1 << i; const n = [...l.lit.toString(2)].filter(c => c === '1').length; fx({ t: 'sfx', k: 'stone' + (n - 1) % 4 }); if (n === FULL) finish(w, l);
  } else if (l.k === 'bust' && d < 6) { const a = Math.atan2(m.y - l.y, m.x - l.x), q = Math.atan2(Math.sin(a - l.face), Math.cos(a - l.face)); if (d < .7) l.face = a; else l.face += Math.sign(q) * Math.min(Math.abs(q), 1.7 * dt); }
}
