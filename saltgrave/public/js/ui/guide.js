// First-steps hints. One at a time, only when it matters, and never again once done.
import { nameOf } from '../core/keys.js'; import { SKILLS, CLASSES, kept } from '../core/data.js';
import { passivePoints, equip } from '../core/character.js';
import { callingPoints } from '../core/callings.js';
import { baseOf, itemReq, slotOf } from '../core/items.js';
import { mayRoam } from '../core/ownway.js';
import { computeStats, skillNumbers, runeSlots, usable } from '../core/stats.js';

const scorer = ch => { const sid = ch.bar[0]; return s => (sid && usable(sid, s) ? skillNumbers(sid, ch, s).dps : 0) * 3 + s.maxLife + s.maxWard + s.armourT * .3 + s.evasionT * .3; };
export function isBetter(ch, st, it, score = scorer(ch), now = score(st)) {
  if (ch.gear.weapon?.h && slotOf(it) === 'weapon') return false; // an heirloom stays in your hand until you take it out
  if (itemReq(it) > ch.lvl) return false; const k = slotOf(it), slot = k === 'ring' ? (ch.gear.ring1 ? 'ring2' : 'ring1') : k; if (k === 'weapon' && baseOf(it).fam !== st.weapon.fam) return false;
  return !ch.gear[slot] || score(computeStats({ ...ch, gear: { ...ch.gear, [slot]: it } })) > now * 1.04;
}
// Puts on every upgrade in the bag, best first. Each step must make the character stronger, so it always ends.
export function wearBest(ch) { let n = 0, st = computeStats(ch); const score = scorer(ch); for (let i = 0; i < 40; i++) { const now = score(st); let best = null; for (const it of ch.bag) { if (!isBetter(ch, st, it, score, now)) continue; for (const k of slotOf(it) === 'ring' ? ['ring1', 'ring2'] : [slotOf(it)]) { const v = score(computeStats({ ...ch, gear: { ...ch.gear, [k]: it } })) + (ch.gear[k] ? 0 : now * .002 * (1 + it.rar)); if (v > now * 1.0001 && (!best || v > best.v)) best = { v, it, k }; } } if (!best || equip(ch, best.it.id, best.k) !== 'ok') break; st = computeStats(ch); n++; } return n; }
export const betterItem = (ch, st) => { const score = scorer(ch), now = score(st); return ch.bag.find(it => isBetter(ch, st, it, score, now)) || null; };
export const betterIds = (ch, st) => { const score = scorer(ch), now = score(st); return new Set(ch.bag.filter(it => isBetter(ch, st, it, score, now)).map(it => it.id)); };
export const likesSkill = (cls, sid) => { const l = CLASSES[cls].likes; return l ? l.includes(sid) : !SKILLS[sid].tags.includes('spell') && !kept(SKILLS[sid]); };
// Skills a class would want on an empty slot the moment they open.
export function autoSlot(ch, st, sid) {
  const sk = SKILLS[sid], i = [1, 2, 3].find(k => !ch.bar[k]); if (i === undefined || ch.bar.includes(sid) || sk.tags.includes('travel') || !usable(sid, st)) return -1;
  const likes = CLASSES[ch.cls].likes; if (likes ? !likes.includes(sid) || sk.tags.includes('buff') && ['longliner', 'dredger', 'selkie', 'sharp', 'fitter', 'rigger', 'kiter'].includes(ch.cls) : sk.tags.includes('spell') || kept(sk) || sid === 'saltward' || sid === 'beacon' || sid === 'vespers') return -1; ch.bar[i] = sid; return i;
}
const STEPS = [
  { id: 'flask', pad: 'You are hurt. Press LB to drink.', any: true, when: w => !w.zone.def.town && !(w.bet && !w.bet.done && (w.bet.id === 'dry' || w.bet.id === 'shot')) && w.me.life < w.st.maxLife * .45 && w.me.flask[0] >= 1, done: w => w.me.heal > 0, el: '.flask.f0', text: t => t ? 'You are hurt. Tap the red flask.' : `You are hurt. Press ${nameOf('red')} to drink.` },
  { id: 'move', pad: 'Walk with the left stick.', when: () => true, done: w => w.me.walk > 3, text: t => t ? 'Drag anywhere on the screen to walk.' : `Walk with ${nameOf('up')}, ${nameOf('left')}, ${nameOf('down')} and ${nameOf('right')}.` },
  { id: 'pier', when: w => w.zone.def.town && w.ch.kills === 0, done: w => !w.zone.def.town && !w.yard, text: () => 'Follow the arrow to the east pier.' },
  { id: 'attack', pad: 'Hold RT to attack. It aims for you, or use the right stick.', any: true, when: w => !w.zone.def.town && [...w.mobs.values()].some(m => !m.dead && m.awake), done: w => w.ch.kills > 0 || w.yard?.last?.hits > 5 || w.yard?.bout?.hits > 5, el: '.skill.k0', text: t => t ? 'Hold the big button to attack. It aims for you.' : 'Aim with the mouse and hold the left button.' },
  { id: 'gear', pad: 'You found something better to wear. Press left on the d-pad.', slow: true, when: w => !w.fall && !!w.better, done: w => w.ch.tips.wore, el: '#b-gear', text: t => 'You found something better to wear. Open your bag.' },
  { id: 'tree', pad: 'You levelled up. Press down on the d-pad to spend a passive point.', slow: true, when: w => !w.fall && passivePoints(w.ch) > 0, done: w => w.ch.tree.length > 0, el: '#b-tree', text: () => 'You levelled up. Spend a passive point.' },
  { id: 'calling', slow: true, when: w => !w.fall && callingPoints(w.ch) > 0, done: w => !!w.ch.calling?.perks.length, el: '#b-tree', text: () => 'You can choose a calling now. Open the passive tree.' },
  { id: 'rune', slow: true, when: w => !w.fall && runeSlots(w.ch.lvl) > 0 && Object.keys(w.ch.runes).length > 0, done: w => Object.values(w.ch.sockets).some(s => s.some(Boolean)), el: '#b-skills', text: () => 'You have a rune. Put it into a skill to change it.' },
  { id: 'auto', slow: true, when: (w, touch) => touch && !w.fall && w.ch.kills >= 40 && !w.zone.def.town, done: w => w.ch.kills > 110, el: '#auto', text: () => 'Only one thumb free? Tap Auto. You walk, they fight.' },
  { id: 'alone', slow: true, when: w => w.ch.kills >= 150 && mayRoam(w) && !w.exitOpen(), done: w => w.ch.kills > 9000, el: '#auto', text: t => `You have beaten this place. ${t ? 'Tap Auto' : `Press ${nameOf('auto')}`} twice and they go alone.` },
  { id: 'exit', when: w => !w.zone.def.town && w.exitOpen(), done: w => w.ch.open.length > 2, text: () => 'The way onward is open. Follow the arrow.' },
  { id: 'sell', slow: true, when: w => !w.fall && w.ch.bag.length >= 28 && !w.zone.def.town, done: w => w.zone.def.town && w.ch.bag.length >= 20, el: '#home', text: () => 'Your bag is filling up. Go home and sell to Odile.' },
];
export function guide(w, touch, pad) {
  const tips = w.ch.tips; let busy = false; for (const m of w.mobs.values()) if (m.awake && !m.dead && Math.hypot(m.x - w.me.x, m.y - w.me.y) < 9) { busy = true; break; }
  let show = null; for (const s of STEPS) { if (tips[s.id]) continue; if (s.done(w)) { tips[s.id] = 1; continue; } if (!show && !(busy && !s.any) && s.when(w, touch)) show = { id: s.id, el: s.el, text: pad && s.pad || s.text(touch) }; }
  return show;
}
// Where the arrow points, if anywhere.
export function goal(w) {
  const ping = w.pings.at(-1); if (ping) return { x: ping.x, y: ping.y, k: 'ping', label: ping.name };
  if (w.villain) return null; for (const p of w.inZone()) if (p.dead && p.fresh && !p.lost) return { x: p.x, y: p.y, k: 'down', label: `${p.name} is down` };
  const z = w.zone; if (w.yarn) { const g = w.yarn.goal(); return g ? { x: g.x, y: g.y, k: w.yarn.ready ? 'exit' : 'yarn' } : null; } if (z.exit && (z.def.town ? w.ch.open.length <= 2 && !w.ch.quests.length : w.exitOpen())) return { x: z.exit.x, y: z.exit.y, k: 'exit' };
  if (w.race?.open && !w.race.over) { const b = w.mobs.get(0); return { x: b.x, y: b.y, k: 'exit', label: b.def.name }; }
  return lead(w);
}
// Nothing about for a while: point along the way to the boss, round the corners, not through them. Soon in the first place, later everywhere else.
export function lead(w) {
  const z = w.zone, b = w.mobs.get(0); if (z.def.town || !z.bossAt || !b?.def.boss || b.dead || w.race) return null;
  if (w.leadZone !== z) { w.leadZone = z; w.quietAt = w.time; w.leadAt = 0; w.leadTo = null; }
  if (w.time < w.leadAt) return w.leadTo; w.leadAt = w.time + .3;
  for (const m of w.mobs.values()) if (!m.dead && m.awake && Math.hypot(m.x - w.me.x, m.y - w.me.y) < 11) { w.quietAt = w.time; return w.leadTo = null; }
  if (w.time - w.quietAt < (z.def.lvl === 1 ? 5 : 18)) return w.leadTo = null;
  const f = z.toBoss ||= z.flood(z.bossAt.x, z.bossAt.y); let x = w.me.x | 0, y = w.me.y | 0, v = f[x + y * z.w]; if (v < 5) return w.leadTo = null; // off the map, or as good as there
  for (let i = 0; i < 13 && v > 0; i++) { let to = null; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = f[x + i + (y + j) * z.w]; if (n >= 0 && n < v) { v = n; to = [x + i, y + j]; } } if (!to) break; [x, y] = to; }
  return w.leadTo = { x: x + .5, y: y + .5, k: 'lead' };
}
