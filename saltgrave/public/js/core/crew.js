// The crew of the Second Chance: six people after the same things you are, one for each trade, with your own sort of
// skills. They turn up beside the sights, alone at first and then in pairs. Beat somebody three times and they have had
// enough of losing: next time they stand there and wait for you, and come along if you ask.
import { MONSTERS, CLASSES } from './data.js';
import { rollLoot, makeItem } from './items.js';
import { dist } from './rng.js';
export const CREW_SHIP = 'the Second Chance', WON = 3, FROM = 4;
const person = (cls, name, el, d, look, code, hi, lose, mate) => ({ cls, name, el, d, look, code, hi, lose, mate });
export const CREW = {
  nettie: person('longliner', 'Nettie Grapnel', 'phys', { hp: 1.7, spd: 3.1, range: 7, ranged: true }, { f: 'nettie', coat: '#3f6a8a', trim: '#f0d9a6', skin: '#8a5a3c' }, 'reel.2.bodyE.1', ['You are on my list. Bottom of page one.', 'Page two now. Well done, you.', 'I have run out of list.'], ['Crossing that out. Writing it again.', 'Fine. That is twice. I counted.', 'All right. How do YOU do it?'],
    { share: .3, every: 1, reach: 6.5, say: { enter: ['Right. I have made a list. Item one: stay alive.'], boss: ['That was not on the list.'], won: ['Tick.', 'And tick.'], rare: ['Somebody named that one. Somebody was wrong.'], down: ['Moving me to page two.'], up: ['Where were we. Item four.'], low: ['Item one! Item ONE!'], idle: ['I captained a boat once. It is over there. And there.', 'You walk like somebody without a plan.'] } }),
  hob: person('breaker', 'Hob Dunnage', 'phys', { hp: 2.4, spd: 2.9, range: 1.7 }, { f: 'hob', coat: '#6d5a8a', trim: '#e2c48a', skin: '#d8a27c' }, 'maul.2.bodyA.1', ['Sorry about this!', 'Sorry! Again!', 'I really thought I had it this time. Sorry!'], ['No, no. That was fair.', 'Ow. Good one. Ow.', 'Can we just be friends? My arm hurts.'],
    { life: 1.6, share: .24, every: 1.1, reach: 1.1, pull: .75, say: { enter: ['Sorry in advance for the noise.'], boss: ['Oh, they are big. Hello! Sorry!'], won: ['Sorry! Oh. They cannot hear me.', 'We did it. You did it. I helped.'], rare: ['That one had a nice hat.'], down: ['Do not mind me.'], up: ['Up I get. Sorry.'], low: ['You are bleeding! Sorry, is that rude?'], idle: ['Do you think crabs know they are crabs?', 'I packed two lunches. One is yours.'] } }),
  isla: person('harpooner', 'Isla Farrow', 'phys', { hp: 1.5, spd: 3.5, range: 8, ranged: true }, { f: 'isla', coat: '#8a3f3a', trim: '#e8dcc4', skin: '#e2b696' }, 'launcher.2.bodyE.1', ['I do not miss.', 'Last time was wind.', 'There is no wind today. I checked.'], ['The wind. Obviously.', 'My boot was loose.', 'I missed. There. I said it.'],
    { life: .85, share: .32, every: .9, reach: 7.5, say: { enter: ['Tell me if I miss. Actually, do not.'], boss: ['Even I could not miss that. I mean, I never do.'], won: ['One shot. The others were for show.', 'You may clap.'], rare: ['Right between the lamps.'], down: ['I slipped.'], up: ['Nobody saw that. You saw nothing.'], low: ['Duck! No. The other duck.'], idle: ['I once hit a gull I could not see.', 'You are standing in my wind.'] } }),
  perpetua: person('tidecaller', 'Perpetua Slack', 'cold', { hp: 1.5, spd: 2.7, range: 7, ranged: true }, { f: 'perpetua', coat: '#5a4a86', trim: '#cfe6ea', skin: '#7a4b33' }, 'staff.2.bodyW.1', ['Oh. It is one of those people.', 'You again. How tidal.', 'I have a paper due. Be quick.'], ['Interesting. Wrong, but interesting.', 'I shall need to redo the sums.', 'I should like to study you. As a friend.'],
    { share: .3, every: 1.2, reach: 6.5, say: { enter: ['I am only here to take notes.'], boss: ['Fascinating. Run.'], won: ['As I predicted. Roughly.', 'I shall write that down as a yes.'], rare: ['A variant! Was a variant.'], down: ['Ibid.'], up: ['Correction.'], low: ['Your insides are a primary source. Keep them in.'], idle: ['Did you know the sea is mostly absence now?', 'I have eleven degrees and two warm socks.'] } }),
  wim: person('lamplighter', 'Wim Tallow', 'fire', { hp: 1.6, spd: 2.8, range: 7, ranged: true }, { f: 'wim', coat: '#9a5a2b', trim: '#fff1c9', skin: '#c98e66' }, 'lamp.2.bodyW.1', ['Please stand well back.', 'I did ask you to stand back.', 'There is a line painted there for a REASON.'], ['This is why we have rules.', 'I will be writing to someone about this.', 'You were safer than I was. Teach me.'],
    { share: .3, every: 1.1, reach: 6, say: { enter: ['Exits are behind us. One exit. Oh dear.'], boss: ['That is not up to code.'], won: ['Nobody hurt! Nobody that matters!', 'I shall sweep up.'], rare: ['Highly flammable, that one. Was.'], down: ['I have become a trip hazard.'], up: ['Incident logged.'], low: ['You are over the safe limit of holes!'], idle: ['When did you last check your lamp?', 'I carry sand. In both pockets. For fires.'] } }),
  audrey: person('bellringer', 'Dame Audrey Knell', 'storm', { hp: 2.3, spd: 2.7, range: 1.9 }, { f: 'audrey', coat: '#2f6b63', trim: '#e6b84a', skin: '#a96f4b' }, 'handbell.2.bodyA.1', ['SPEAK UP. NO? THEN STAND STILL.', 'OH, IT IS THE QUIET ONE AGAIN.', 'I REMEMBER YOU. YOU WERE SHORTER.'], ['WHAT? I LOST? SAY IT LOUDER.', 'I HEARD THAT ONE.', 'WELL RUNG. WALK WITH ME.'],
    { life: 1.5, share: .26, every: 1.2, reach: 1.3, pull: .8, say: { enter: ['LOVELY AND QUIET IN HERE.'], boss: ['WHO IS YOUR LARGE FRIEND?'], won: ['THAT RANG TRUE.', 'WAS THAT IT?'], rare: ['HE HAD A FACE LIKE A DROPPED BELL.'], down: ['I AM RESTING MY EARS.'], up: ['WHO TURNED THAT OFF?'], low: ['YOU LOOK FLAT, DEAR. B FLAT.'], idle: ['I WAS TOLD I SHOUT. I SAID, WHAT?', 'NICE WEATHER. WHAT?'] } }),
};
export const CREW_IDS = Object.keys(CREW), typeOf = k => 'crew' + k;
// Known to the game but in none of its lists: no Logbook page of the usual kind, no bounty, no deep place full of them.
for (const k of CREW_IDS) { const c = CREW[k]; if (!MONSTERS[typeOf(k)]) Object.defineProperty(MONSTERS, typeOf(k), { enumerable: false, value: { name: c.name, crew: k, hp: c.d.hp * 2.1, dmg: 1.6, spd: c.d.spd, r: .38, range: c.d.range, wind: .45, rest: .35, ai: c.d.ranged ? 'ranged' : 'melee', el: c.el === 'phys' ? undefined : c.el, body: 'human', weapon: CLASSES[c.cls].weapon, col: [c.look.coat, '#22343a', c.look.trim] } }); }
const DOES = { nettie: 'Fires hooks from a little way off. Keeps count.', hob: 'Stands in front, and things go for him first.', isla: 'Shoots a long way, hard and often.', perpetua: 'Cold from a distance, with footnotes.', wim: 'Fire from a distance, safely.', audrey: 'Stands in front and rings anything that comes close.' };
export const GUESTS = Object.fromEntries(CREW_IDS.map(k => [k, { job: CLASSES[CREW[k].cls].name, does: DOES[k], name: CREW[k].name.replace(/^Dame /, '').split(' ')[0], look: [CREW[k].cls, CREW[k].look, CREW[k].code], ...CREW[k].mate }]));
export const safeCrew = v => { const o = {}; for (const k of CREW_IDS) { const n = Math.min(999, Math.floor(+v?.[k]) || 0); if (n > 0) o[k] = n; } return Object.keys(o).length ? o : undefined; };
export const winsOver = (ch, k) => ch.crew?.[k] || 0, isFriend = (ch, k) => winsOver(ch, k) >= WON, beatenAll = ch => CREW_IDS.reduce((n, k) => n + Math.min(WON, winsOver(ch, k)), 0);
const plain = d => !d.town && !d.yarn && !d.watch && !d.whale && !d.sail && !d.ring && !d.race && !d.fall && !d.jar && !d.under && !d.red && d.gen !== 'arena', pick = l => l[Math.random() * l.length | 0];

// Said when you turn up with a friend, by whoever wakes first.
const MANY = { nettie: 'Two of you? I will need more paper.', hob: 'Oh good, everybody is here! Sorry!', isla: 'More targets. Lovely.', perpetua: 'A larger sample. At last.', wim: 'One at a time, please!', audrey: 'YOU BROUGHT A CHOIR.' };
// When more than one of them is up, now and then they all go for the same person at once.
export function together(w, up, every) {
  if (up.length < 2) { w.togT = null; return; } if (w.togT == null || w.togT < w.time - 5) { w.togT = w.time + every * .6; return; } if (w.time < w.togT) return; w.togT = w.time + every; const all = w.targets(); if (!all.length) return;
  const p = all[Math.random() * all.length | 0], near = up.filter(m => dist(m.x, m.y, p.x, p.y) < 13); if (near.length < 2) return; w.bubbles.set('crew' + near[0].def.crew, { text: 'Together!', t: w.time, m: near[0] }); w.fx.push({ t: 'sfx', k: 'ping' });
  near.forEach((m, i) => { m.big = Math.max(m.big ?? 0, 2.5); w.attack(['b', R(m.x), R(m.y), R(Math.atan2(p.y - m.y, p.x - m.x)), 14, 1.1, 1000 + i * 200, Math.round(m.dmg * 1.15), m.lvl, m.def.el || 'phys']); });
}
// Whoever runs the monsters decides, once for every time somebody walks in.
export function stepCrew(w) {
  for (const m of w.mobs.values()) if (m.def.crew && m.awake && !m.dead && !m.spoke && w.time > (w.crewSay ?? -9)) { w.crewSay = w.time + 2.4; m.spoke = true; const k = m.def.crew; w.bubbles.set('crew' + k, { text: w.inZone().length ? MANY[k] : CREW[k].hi[Math.min(2, winsOver(w.ch, k))], t: w.time, m }); }
  if (w.owner && !w.last && w.zone.vista) together(w, [...w.mobs.values()].filter(m => m.def.crew && m.awake && !m.dead && !m.turn), 12);
  const z = w.zone, ch = w.ch, v = z.vista; // crewT: when they last came, so they are not everywhere
  if (w.crewAsked || !v || !w.owner || w.time < w.enteredAt + 1.2) return; w.crewAsked = true; if (!plain(z.def) || z.def.lvl < FROM || !ch.quests.length || w.time - (w.crewT ?? -1e9) < 150) return;
  const all = beatenAll(ch), first = !all && !ch.crew, foes = CREW_IDS.filter(k => !isFriend(ch, k)), pals = CREW_IDS.filter(k => isFriend(ch, k)); if (!first && Math.random() > .42) return;
  if (dist(w.me.x, w.me.y, v.x, v.y) < 9) return; if ([...w.mobs.values()].some(m => !m.dead && m.rar === 2 && !m.def.crew && dist(m.x, m.y, v.x, v.y) < 11)) return; w.crewT = w.time; const at = i => z.nearestFree(v.x + [2.4, -2.2, 1.2][i], v.y + [1.1, 2.4, 2.5][i]);
  if (pals.length && !w.inZone().length && (!foes.length || Math.random() < .5)) { const k = pick(pals), c = CREW[k], p = at(0); z.npcs.push({ k: 'crewmate', who: k, name: c.name, cls: c.cls, look: c.look, code: c.code, x: p.x, y: p.y }); w.say(`${c.name} is here somewhere, waiting for you`, 'good'); return; }
  const pool = foes.length ? foes : CREW_IDS, a = first ? 'nettie' : pick(pool), rest = CREW_IDS.filter(k => k !== a && (foes.includes(k) || !foes.length)).sort(() => Math.random() - .5), pack = w.inZone().length, two = [a, ...rest.slice(0, Math.min(2, (all >= 2 ? 1 : 0) + (pack ? 1 : 0)))], lvl = Math.max(z.def.lvl, Math.min(z.def.top + 1, ch.lvl));
  two.forEach((k, i) => { const p = at(i); w.summon(typeOf(k), p.x, p.y, lvl, 2, `${CREW[k].name}||1`); }); if (two.length > 1 && !pack) { const m = [...w.mobs.values()].filter(m => m.def.crew === two[1]).pop(); if (m) m.turn = POLITE; } w.say(first ? `Somebody from ${CREW_SHIP} got here before you` : `${two.length > 2 ? 'Three of the Second Chance' : two.map(k => CREW[k].name).join(' and ')} got here first`, 'bad'); w.fx.push({ t: 'sfx', k: 'ping' });
}
// Two against one is not fair and they know it: the second stands and watches until the first has had a go.
const POLITE = 9, AFTER = { nettie: 'Item two. That is me.', hob: 'Is it my turn? Sorry!', isla: 'Move over. I will do it.', perpetua: 'I have seen enough. My turn.', wim: 'Next, please!', audrey: 'RIGHT. MY TURN.' };
function watching(w, m, p, dt) { if (!(m.turn > 0)) return false; m.turn -= dt; const pal = [...w.mobs.values()].find(o => o !== m && o.def.crew && !o.dead); if (m.turn > 0 && m.hp > .97 && pal && pal.hp > .5 && !w.inZone().length) { m.st = 1; m.left = (p.x - m.x) - (p.y - m.y) < 0; return true; } m.turn = 0; w.bubbles.set('crew' + m.def.crew, { text: AFTER[m.def.crew], t: w.time, m }); return false; }
// They do not die. They give up, say something, and go.
export function crewBeaten(w, m) {
  if (w.last) return w.last.beat(m); const ch = w.ch, k = m.def.crew, c = CREW[k], n = (ch.crew ||= {})[k] = Math.min(999, winsOver(ch, k) + 1); w.bubbles.set('crew' + k, { text: c.lose[Math.min(2, n - 1)], t: w.time, x: m.x, y: m.y }); w.fx.push({ t: 'sfx', k: 'level' }, { t: 'save' });
  w.drop([{ k: 'item', item: n === WON ? makeItem({ lvl: m.lvl, rar: 3 }) : makeItem({ lvl: m.lvl + 1, rar: 2, base: CLASSES[c.cls].weapon }) }, { k: 'salt', n: Math.round(15 + m.lvl * 8) }], m.x, m.y); w.drop(rollLoot({ lvl: m.lvl, rank: 2, rarity: w.st.rarity, bonus: 30 }), m.x, m.y);
  if (n === WON) w.say(`${c.name} has had enough of losing to you. Look for them by the sights, and ask them along`, 'good'); if (n === WON && CREW_IDS.every(q => isFriend(ch, q))) w.after(4, () => w.say('All six of them want one last go. See the map, under Dares', 'good')); else if (n < WON) w.say(`${c.name} gives up. ${n} of ${WON}`, 'good');
}
export function joinUp(w, n) { w.zone.npcs = w.zone.npcs.filter(q => q !== n); w.guest = n.who; w.mate = null; w.fx.push({ t: 'sfx', k: 'quest' }); w.say(`${n.name} comes along until you leave here`, 'good'); }

// ---------- how they fight ----------
const R = v => Math.round(v * 100) / 100;
const BIG = {
  // Hooks land all round you, and then they all come home.
  nettie(w, m, p, D) { const n = 5, o = Math.random() * 6.28, at = Array.from({ length: n }, (_, i) => ({ x: p.x + Math.cos(o + i / n * 6.283) * 3, y: p.y + Math.sin(o + i / n * 6.283) * 3 })); for (const q of at) w.attack(['a', R(q.x), R(q.y), .8, 650, D(.7), m.lvl, 'phys']); later(w, m, .95, () => { for (const q of at) { const a = Math.atan2(m.y - q.y, m.x - q.x); w.attack(['b', R(q.x), R(q.y), R(a), R(dist(q.x, q.y, m.x, m.y)), .75, 750, D(1.1), m.lvl, 'phys']); } }); return 1.9; },
  // Up, and down where you were, with the floor breaking away behind you.
  hob(w, m, p, D) { const q = w.zone.nearestFree(p.x, p.y, .4), a = Math.atan2(q.y - m.y, q.x - m.x); w.attack(['a', R(q.x), R(q.y), 2.1, 850, D(1.5), m.lvl, 'phys']); later(w, m, .83, () => { w.attack(['j', m.id, R(q.x), R(q.y)]); for (let i = 1; i < 5; i++) w.attack(['a', R(q.x + Math.cos(a) * (1.4 + i * 1.3)), R(q.y + Math.sin(a) * (1.4 + i * 1.3)), 1, 380 + i * 130, D(.9), m.lvl, 'phys']); }); return 1.7; },
  // Three long shots, each aimed at where you are by then.
  isla(w, m, p, D) { for (let i = 0; i < 3; i++) later(w, m, i * .55, () => w.attack(['b', R(m.x), R(m.y), R(Math.atan2(p.y - m.y, p.x - m.x)), 11, .8, 700, D(1.25), m.lvl, 'phys'])); return 2; },
  perpetua(w, m, p, D) { w.attack(['w', R(p.x), R(p.y), 3.9, 1500, D(1.5), m.lvl, 'cold']); later(w, m, 1.5, () => w.attack(['p', R(m.x), R(m.y), R(Math.random() * 6), 12, 6.283, 5, D(.7), m.lvl, 'cold'])); return 1.7; },
  // Lamps, and then the lamps go.
  wim(w, m, p, D) { const o = Math.random() * 6.28; for (let i = 0; i < 6; i++) { const r = i ? 2.4 : 0; w.attack(['a', R(p.x + Math.cos(o + i * 1.257) * r), R(p.y + Math.sin(o + i * 1.257) * r), 1.35, 1000 + i * 190, D(1.05), m.lvl, 'fire']); } return 1.2; },
  // One, two, three, and the fourth is the big one. Stand off for it.
  audrey(w, m, p, D) { for (let i = 0; i < 4; i++) later(w, m, i * .5, () => w.attack(['a', R(m.x), R(m.y), i === 3 ? 4.3 : 1.7 + i * .25, i === 3 ? 850 : 480, D(i === 3 ? 1.6 : .8), m.lvl, 'storm'])); return 2.5; },
};
Object.assign(BIG, {
  // Three rows of graves open, each nearer than the last.
  dredger(w, m, p, D) { const a = Math.atan2(p.y - m.y, p.x - m.x); for (let r = 0; r < 3; r++) for (let i = -2; i < 3; i++) { const d = dist(m.x, m.y, p.x, p.y) + 2.4 - r * 2.4, x = m.x + Math.cos(a) * d - Math.sin(a) * i * 1.9, y = m.y + Math.sin(a) * d + Math.cos(a) * i * 1.9; w.attack(['a', R(x), R(y), .95, 650 + r * 480, D(1.05), m.lvl, 'phys']); } return 2; },
  // Three breaths of it, turning after you, and then the whole boiler. Stand well back.
  fitter(w, m, p, D) { const a = Math.atan2(p.y - m.y, p.x - m.x), s = Math.sin(a * 7) > 0 ? 1 : -1; for (let i = 0; i < 3; i++) w.attack(['b', R(m.x), R(m.y), R(a + s * (i - 1) * .55), 6.2, 1.15, 650 + i * 320, D(1), m.lvl, 'fire']); later(w, m, 1.5, () => w.attack(['w', R(m.x), R(m.y), 4.2, 950, D(1.3), m.lvl, 'fire'])); return 2.9; },
  // Three ropes go up round you, one after the other. Then they are pulled in.
  rigger(w, m, p, D) { const x = p.x, y = p.y, a = Math.atan2(y - m.y, x - m.x); for (let i = 0; i < 3; i++) { const b = a + i * 2.094, cx = x + Math.cos(b) * 2.2, cy = y + Math.sin(b) * 2.2; w.attack(['b', R(cx - Math.cos(b + 1.571) * 3.4), R(cy - Math.sin(b + 1.571) * 3.4), R(b + 1.571), 6.8, .8, 700 + i * 260, D(.9), m.lvl, 'phys']); } later(w, m, 1.45, () => w.attack(['a', R(x), R(y), 2.3, 1200, D(1.3), m.lvl, 'phys'])); return 2.9; },
  // It comes at you from three sides, and then somebody lets the lightning down it.
  kiter(w, m, p, D) { for (let i = 0; i < 3; i++) later(w, m, i * .5, () => { const a = Math.random() * 6.28; w.attack(['b', R(p.x - Math.cos(a) * 4.5), R(p.y - Math.sin(a) * 4.5), R(a), 9, .85, 800, D(1), m.lvl, 'phys']); }); later(w, m, 1.7, () => w.attack(['a', R(p.x), R(p.y), 2.4, 1300, D(1.35), m.lvl, 'storm'])); return 3; },
  // A straight, all the way to you, and then a full house round where you ran to.
  sharp(w, m, p, D) { const a = Math.atan2(p.y - m.y, p.x - m.x), far = dist(m.x, m.y, p.x, p.y) + 1.6; for (let i = 0; i < 5; i++) w.attack(['a', R(m.x + Math.cos(a) * far * (i + 1) / 5), R(m.y + Math.sin(a) * far * (i + 1) / 5), 1.15, 600 + i * 130, D(1.1), m.lvl, 'phys']); later(w, m, 1.15, () => { for (let i = 0; i < 5; i++) { const b = i * 1.257 + 1, r = i > 2 ? 0 : 0, k = r + 2.2; w.attack(['a', R(p.x + Math.cos(b) * k), R(p.y + Math.sin(b) * k), 1.2, 800, D(1.1), m.lvl, i % 2 ? 'fire' : 'cold']); } }); return 2.2; },
  // Through you, and back through you, and then the splash.
  selkie(w, m, p, D) { for (let i = 0; i < 2; i++) later(w, m, i * .95, () => { const a = Math.atan2(p.y - m.y, p.x - m.x), l = Math.min(8, dist(m.x, m.y, p.x, p.y) + 2.6), q = w.zone.nearestFree(m.x + Math.cos(a) * l, m.y + Math.sin(a) * l, .4); w.attack(['b', R(m.x), R(m.y), R(a), R(l), .95, 620, D(1.15), m.lvl, 'phys']); later(w, m, .6, () => w.attack(['j', m.id, R(q.x), R(q.y)])); }); later(w, m, 1.9, () => w.attack(['w', R(m.x), R(m.y), 3.4, 800, D(1.2), m.lvl, 'cold'])); return 2.8; },
});
function later(w, m, s, f) { if (s <= 0) f(); else w.after(s, () => { if (!m.dead && w.owner && m.awake) f(); }); }
export function crewThink(b, m, p, d, dt, rate) {
  const w = b.w, z = w.zone, def = m.def, k = def.crew || def.as, see = z.sight(m.x, m.y, p.x, p.y), ang = Math.atan2(p.y - m.y, p.x - m.x), D = q => Math.round(m.dmg * q), far = def.ai === 'ranged';
  if (m.turn && watching(w, m, p, dt)) return; m.big = (m.big ?? 2.2) - dt * rate; m.cd = (m.cd ?? .6) - dt * rate; m.roll = (m.roll ?? 1) - dt; m.left = Math.cos(ang) - Math.sin(ang) < 0;
  if (m.hp < .4 && !m.drank) { m.drank = true; m.st = 2; m.t = .7; m.act = () => { m.hp = Math.min(1, m.hp + .22); w.attack(['u', R(m.x), R(m.y), R(m.x), R(m.y)]); }; return; }
  if (m.quiet < .15 && m.roll <= 0) { m.roll = 4 + Math.random() * 2; for (const s of Math.random() < .5 ? [1, -1] : [-1, 1]) { const a = ang + s * (far ? 1.9 : 1.2), x = m.x + Math.cos(a) * 2.6, y = m.y + Math.sin(a) * 2.6; if (z.clear(m.x, m.y, x, y, .4)) { m.dash = { t: .2, vx: Math.cos(a) * 13, vy: Math.sin(a) * 13 }; return; } } }
  if (m.big <= 0 && see && d < 9) { m.big = 7.5 + Math.random() * 2; m.cd = Math.max(m.cd, .5); m.st = 2; m.act = null; m.t = BIG[k](w, m, p, D); return; }
  if (k === 'perpetua' && d < 2.4 && m.roll <= 1.5) { m.roll = 5; const q = z.nearestFree(m.x - Math.cos(ang) * 5, m.y - Math.sin(ang) * 5, .4); if (z.sight(m.x, m.y, q.x, q.y)) { w.attack(['j', m.id, R(q.x), R(q.y)]); return; } }
  if (far) {
    if (m.cd <= 0 && see && d < def.range) { m.cd = { isla: 1.3, nettie: 1.7, perpetua: 1.7, wim: 1.6, dredger: 1.6, sharp: 1.5 }[k]; m.st = 2; m.t = def.wind; const el = def.el || 'phys'; m.act = k === 'wim' ? () => w.attack(['a', R(p.x), R(p.y), 1.3, 750, D(.95), m.lvl, 'fire']) : () => w.attack(['p', R(m.x), R(m.y), R(Math.atan2(p.y - m.y, p.x - m.x)), k === 'isla' ? 1 : 3, k === 'isla' ? 0 : .5, k === 'isla' ? 11 : 7.5, D(k === 'isla' ? 1 : .7), m.lvl, el]); return; }
    if (d < 3.4) return b.walk(m, p, d, dt, true); if (!see || d > 6.2) return b.walk(m, p, d, dt);
    m.side ||= Math.random() < .5 ? 1 : -1; const x = m.x, y = m.y, s = m.spd * .55 * dt * (m.chill > 0 ? .62 : 1); z.move(m, -Math.sin(ang) * m.side * s, Math.cos(ang) * m.side * s, .38); m.st = 1; if (dist(x, y, m.x, m.y) < s * .3) m.side *= -1; return;
  }
  if (d < def.range + m.r * .5 && see) { m.st = 2; m.t = def.wind; m.act = null; w.attack(['m', m.id, Math.round(def.wind / rate * 1000), R(def.range + .45), D(1), m.lvl, def.el || 'phys']); return; }
  b.walk(m, p, d, dt);
}
