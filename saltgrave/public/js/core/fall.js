// The Plumb Line. Wick has a rope, a lead weight and a very deep hole. You leave everything you own at the top and go down
// with two skills and a plain weapon. Every room you clear offers three powers, and two holes in the floor: what is under
// each one is written beside it. It ends when you do. The whole room fits in its id, fall.<run>.<fathom>.<kind>, so friends
// can come down after you, and everything you have become fits in the list of powers you picked.
import { CLASSES, MONSTERS, RUNES, SKILLS, ZONES, ZONE_ORDER, mobXp, kept } from './data.js';
import { makeItem } from './items.js'; import { Rng, hash } from './rng.js'; import { newCharacter, gainXp, BAG, findUnique, greatOf } from './character.js'; import { runeFits } from './stats.js'; import { today } from './jobs.js';
export const FALL_AFTER = 2, DEEPEST = 60; // quests before Wick lets you, and the end of the rope
export const DOORS = {
  f: { name: 'Voices', text: 'Monsters, and a power.' }, h: { name: 'Bad water', text: 'Rare monsters. Only strong powers after.' }, s: { name: 'Something small, a lot of it', text: 'A swarm. Five powers to choose from.' },
  r: { name: 'A dry ledge', text: 'Few monsters. Heals you, but no power.' }, b: { name: 'Something large', text: 'A boss. A strong power, and all your life back.' },
};
export const levelAt = n => Math.min(92, 4 + n * 2);
const places = ZONE_ORDER.filter(z => ZONES[z].mobs?.length), bossList = ZONE_ORDER.filter(z => ZONES[z].boss && z !== 'maw');
export function fallDef(id) {
  const m = /^fall\.([0-9a-z]{1,7})\.([1-9]\d?)\.([fhsrb])$/.exec(id); if (!m) return null; const n = +m[2], k = m[3]; if (n > DEEPEST || (n % 5 === 0) !== (k === 'b')) return null;
  const lvl = levelAt(n), rng = new Rng(`fall:${m[1]}:${n}`), near = places.filter(z => ZONES[z].lvl <= lvl + 1), src = ZONES[rng.pick(near.slice(-7))], big = bossList.filter(z => ZONES[z].lvl <= lvl + 2 && ZONES[z].lvl > lvl - 24), late = Math.max(0, n - 12);
  const eff = { hp: .36 * 1.09 ** (n - 1), dmg: Math.min(1.1, .36 + n * .036) * 1.045 ** late, spd: Math.min(1.25, 1 + late * .01), packs: 1, rares: 1, bonus: 0, dark: src.set === 'crypt', bossHp: .34, xp: 1 }; if (k === 's') { eff.hp *= .42; eff.dmg *= .62; eff.scale = .72; }
  return { name: `Fathom ${n}`, blurb: DOORS[k].name, fall: { s: m[1], n, k }, seed: 1 + hash(`${m[1]}:${n}:${k}`) % 2e9, lvl, top: lvl, set: src.set, gen: 'fall', size: 34, packs: { f: 4, h: 3, s: 5, r: 2, b: 0 }[k] + (k !== 'b' ? Math.min(2, n / 8 | 0) : 0), mobs: src.mobs, boss: k === 'b' ? ZONES[(big.length ? big : bossList).length ? rng.pick(big.length ? big : bossList) : 'flats'].boss : null, next: null, prev: 'quay', hazard: null, eff };
}
// Six shapes of room. You land at one end, and whatever lives there has the other.
export function carveFall(z, rng, disc, FLOOR, VOID) {
  const M = 17, box = (x0, y0, x1, y1, t = FLOOR) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) z.set(x, y, t); };
  switch (rng.int(0, 5)) {
    case 0: disc(z, M, M, 11.5); break;
    case 1: box(12, 5, 22, 29); box(5, 12, 29, 22); break;
    case 2: disc(z, M, 9.5, 7); disc(z, M, 24.5, 7); box(14, 10, 20, 24); break;
    case 3: disc(z, M, M, 12.5); for (let y = 12; y < 22; y++) for (let x = 12; x < 22; x++) if (Math.hypot(x + .5 - M, y + .5 - M) < 4) z.set(x, y, VOID); break;
    case 4: box(8, 5, 26, 29); for (const [x, y] of [[12, 11], [20, 11], [12, 20], [20, 20]]) box(x, y, x + 2, y + 2, VOID); break;
    default: box(6, 6, 17, 17); box(14, 11, 28, 28); disc(z, 22, 22, 7.5); box(12, 14, 19, 27);
  }
  return { spawn: z.nearestFree(M, 27.5, .4), boss: z.nearestFree(M, 8.5, .8) };
}
// ---------- powers ----------
// [name, what it does, stats, how many times it can be had, who it is for]. Strong ones come once.
const P = (name, text, stats, max, needs) => ({ name, text, stats, max, needs });
export const COMMON = {
  edge: P('Whetstone', '24% more damage with everything', { moreDmg: 24 }, 9), quick: P('Second cup', 'Strike 14% faster', { speed: 14 }, 5), heart: P('Big supper', '22% more life', { lifeInc: 22 }, 6), keen: P('Good light', 'Crits come much more often and hit harder', { crit: 70, critMult: 25 }, 4),
  legs: P('Dry socks', 'Walk 12% faster', { move: 12 }, 3), wide: P('Long arms', 'Skills reach 20% further around', { areaSize: 20 }, 3), skin: P('Barnacles', '8% less damage taken, more resistance to everything', { dr: 8, resAll: 12 }, 4), sip: P('Leech jar', '2% of damage comes back as life', { leech: 2 }, 3),
  mend: P('Slow stitches', 'Life comes back by itself', { regenPct: .9 }, 3), ink: P('Deep well', 'Much more mana, and it returns faster', { manaInc: 40, manaRegen: 60 }, 2), haste: P('Loose watch', 'Skills are ready 18% sooner', { cdr: 18 }, 3), ward: P('Cold breath', 'A ward that takes blows before your life does', { ward: 60, wardInc: 30 }, 3),
  flame: P('Lamp oil', 'A quarter of your damage again, as fire', { asFire: 25 }, 3), frost: P('Meltwater', 'A quarter of your damage again, as cold', { asCold: 25 }, 3), spark: P('Loose wire', 'A quarter of your damage again, as storm', { asStorm: 25 }, 3), flask: P('Deeper flasks', 'Flasks give 45% more', { flask: 45 }, 2),
};
export const STRONG = {
  twice: P('Say it again', 'Everything you do happens twice, a little softer', { echo: 1, moreDmg: -24 }, 1), burst: P('Cold company', 'What you kill bursts in cold', { burst: 15 }, 1), powder: P('Dry tinder', 'What you kill goes off in flames', { powder: 18 }, 1), blast: P('Glass jaw', 'Your crits explode', { critBlast: 18, crit: 40 }, 1),
  crew: P('Old crew', 'What you kill sometimes gets up and fights for you', { raise: 22, minionMore: 40 }, 1), again: P('Not yet', 'Once a minute, a death does not take', { undying: 1 }, 1), keg: P('Leave a note', 'Every dash leaves a lit keg behind', { dashKeg: 1, move: 8 }, 1), moon: P('Small moon', 'It pulls everything near towards you, over and over', { moonpull: 1, areaSize: 15 }, 1),
  rage: P('Seeing red', 'Every kill makes you faster, ten times over', { rage: 3 }, 1), thorn: P('Urchin coat', 'Whoever hits you wishes they had not', { thorns: 40, thornsLife: 9 }, 1), finish: P('Short work', 'Anything nearly dead is dead', { finish: 9 }, 1), giant: P('Whaler', '45% more damage to bosses', { bossDmg: 45 }, 1), brink: P('Back to the wall', '55% more damage below half life', { lowDmg: 55 }, 1),
  shots: P('Two more', 'Two more shots every time', { proj: 2, moreDmg: -8 }, 2, 'proj'), back: P('Return to sender', 'Your shots come back', { returning: 1 }, 1, 'proj'), jump: P('Loose lightning', 'Lightning jumps three more times', { chain: 3 }, 1, 'arc'), choir: P('Two more voices', 'Two more sailors, and all of them stronger', { minions: 2, minionMore: 35 }, 1, 'drowned'), skins: P('Still dripping', 'The first blow after changing skins is far harder, and changing heals more', { molt: 60, moltHeal: 3 }, 1, 'pelt'), deck: P('A second deck', 'Half your throws deal you two cards, and your hands land harder', { drawTwo: 50, callMore: 30 }, 1, 'card'), ropes: P('Another coil', 'One more pin at a time, and your ropes cut deeper', { pegUp: 1, ropeMore: 35 }, 1, 'rope'), strings: P('Forty yards of it', 'A longer string, and your kite hits far harder on the swing', { stringInc: 20, kiteMore: 50 }, 1, 'kite'), boiler: P('A second boiler', 'Pressure builds much faster, and all of it lands harder', { stoke: 35, ventMore: 30 }, 1, 'steam'), hands: P('Two more pairs', 'Two more hands, and all of them stronger', { minions: 2, minionMore: 35 }, 1, 'getup'), lamps: P('One more lamp', 'One more lantern at a time, and they burn hotter', { lamps: 1, lampMore: 40 }, 1, 'lamp'), peal: P('The big one', 'Your fourth ring hits far harder', { pealMore: 55 }, 1, 'bell'),
  feast: P('Feast', 'Kills give back life and mana', { lifeKill: 14, manaKill: 6 }, 1), glass: P('Thin ice', '70% more damage, but 25% less life', { moreDmg: 70, lessLife: 25 }, 1),
};
const learn = (cls, bar) => Object.keys(SKILLS).filter(s => { const k = SKILLS[s], c = CLASSES[cls]; if (k.great || k.tags.includes('travel') && s !== 'leap' || bar.includes(s)) return false; if (c.likes) return c.likes.includes(s); if (kept(k)) return false; return !k.tags.includes('spell') && !(k.tags.includes('melee') && c.fam !== 'melee') && !(k.tags.includes('proj') && c.fam !== 'ranged'); });
// Who you are down there, from nothing but your class, how deep you are and what you picked.
export function bodyOf(cls, n, picks, name = '') {
  const c = CLASSES[cls], ch = newCharacter(name, cls), lvl = levelAt(n); ch.id = 'fall'; ch.lvl = lvl; ch.gear = { weapon: makeItem({ lvl, rar: 0, base: c.weapon, seed: 7 }), body: makeItem({ lvl, rar: 0, base: c.body || ['bodyA', 'bodyE', 'bodyW'][c.start] || 'bodyW', seed: 8 }) }; ch.bar = [c.skills[0], c.skills[1], null, null, c.skills[2] || 'slip', null]; if (cls === 'tidecaller') ch.bar[4] = 'blink'; ch.sockets = {}; ch.runes = {}; ch.cur = {};
  for (const p of picks) { const [k, a, b] = p.split(':'); if (k === 'skill') { const i = [1, 2, 3].find(i => !ch.bar[i]); if (i) ch.bar[i] = a; } else if (k === 'great') ch.bar[5] = greatOf(cls); else if (k === 'rune') { (ch.sockets[b] ||= []).push(a); ch.runes[a] = Math.min(10, (ch.runes[a] || 0) + 2); } } return ch;
}
export const statsOf = picks => picks.map(p => COMMON[p] || STRONG[p]).filter(Boolean).map(p => ({ stats: p.stats }));
export function describe(p) { const [k, a, b] = p.split(':'); if (k === 'skill') return { name: SKILLS[a].name, text: SKILLS[a].text || SKILLS[a].desc || '', tag: 'New skill', skill: a }; if (k === 'great') return null; if (k === 'rune') return { name: `${SKILLS[b].name}: ${RUNES[a].name}`, text: RUNES[a].text || RUNES[a].desc || '', tag: 'Rune', skill: b }; const q = COMMON[k] || STRONG[k]; return { name: q.name, text: q.text, tag: STRONG[k] ? 'Strong' : '' }; }
const runesFor = (body, sid) => Object.keys(RUNES).filter(r => runeFits(r, sid) && !['thrift', 'wake', 'refrain', 'leash', 'echo'].includes(r) && !(body.sockets[sid] || []).includes(r) && (body.sockets[sid] || []).length < 3);
// What is on offer. The same run, depth and picks always give the same cards, so looking away and back changes nothing.
export function deal(cls, run, name) {
  const n = run.n, picks = run.p, body = bodyOf(cls, n, picks), rng = new Rng(`deal:${run.s}:${name}:${picks.length}:${run.again}:${run.of}`), count = p => picks.filter(q => q === p).length, has = new Set(body.bar.flatMap(s => s ? [s, ...SKILLS[s].tags] : [])), fits = o => Object.keys(o).filter(k => count(k) < o[k].max && (!o[k].needs || has.has(o[k].needs)));
  const skills = body.bar.slice(1, 4).every(Boolean) ? [] : learn(cls, body.bar).filter(s => SKILLS[s].lvl <= levelAt(n) + 4).map(s => 'skill:' + s), runes = body.bar.slice(0, 4).filter(Boolean).flatMap(s => runesFor(body, s).map(r => `rune:${r}:${s}`)), strong = fits(STRONG), common = fits(COMMON), out = [], want = run.of === 's' ? 5 : 3, take = l => { const left = l.filter(p => !out.includes(p) && !(p.startsWith('skill') && out.filter(q => q.startsWith('skill')).length > 1 && picks.length)); if (left.length) out.push(rng.pick(left)); };
  if (!picks.length) { const l = skills.filter(p => SKILLS[p.slice(6)].exec !== 'buff'); for (let i = 0; i < 3; i++) take(l.some(p => !out.includes(p)) ? l : common); } else { if (run.of === 'h' || run.of === 'b') for (let i = 0; i < 3; i++) take(rng.chance(.8) ? strong : runes); else { take(skills.length && rng.chance(.45) ? skills : runes); take(rng.chance(.16) ? strong : common); } }
  while (out.length < want) { const was = out.length; if (run.of === 'h' || run.of === 'b') take([...strong, ...runes]); if (out.length === was) take(rng.chance(.12) ? strong : rng.chance(.4) ? runes : common); if (out.length === was) take([...common, ...runes, ...strong]); if (out.length === was) break; } return rng.shuffle(out);
}
// Two holes, and what is under them. Every fifth fathom there is only one.
export function doorsOf(s, n) { const m = n + 1; if (m > DEEPEST) return []; if (m % 5 === 0) return ['b']; const rng = new Rng(`doors:${s}:${n}`), l = ['f', 'f', 'h', 's', ...(n % 5 > 1 ? ['r'] : [])], a = rng.pick(l); return [a, rng.pick(l.filter(k => k !== a))]; }
export const fallId = (s, n, k) => `fall.${s}.${n}.${k}`;
export const daySeed = (d = new Date()) => (hash('plumb:' + today(d)) % 2e9).toString(36); // the same hole for everybody, for a day
export const newSeed = () => Math.floor(Math.random() * 2e9).toString(36);
const okPick = (p, cls) => { if (typeof p !== 'string') return false; if (COMMON[p] || STRONG[p] || p === 'great') return true; const [k, a, b] = p.split(':'); return k === 'skill' ? learn(cls, []).includes(a) : k === 'rune' && !!RUNES[a] && !!SKILLS[b] && runeFits(a, b); };
export function safeRun(v, cls) { if (!v || typeof v !== 'object' || !fallDef(fallId(v.s, v.n, v.k))) return undefined; const f = (x, a) => Number.isFinite(x) ? Math.max(0, Math.min(a, x)) : a; return { s: v.s, n: v.n, k: v.k, p: (Array.isArray(v.p) ? v.p : []).filter(p => okPick(p, cls)).slice(0, DEEPEST + 5), due: f(v.due, 60) | 0, of: DOORS[v.of] ? v.of : 'f', again: f(v.again, 2) | 0, life: Math.max(.2, f(v.life, 1)), fl: [f(v.fl?.[0], 3), f(v.fl?.[1], 3)], t: Number.isFinite(v.t) ? Math.max(0, v.t) : 0, kills: f(v.kills, 99999) | 0, done: v.done === true }; }
export const safeFall = v => v && typeof v === 'object' ? { best: Math.max(0, Math.min(DEEPEST, v.best | 0)), runs: Math.max(0, Math.min(99999, v.runs | 0)), day: String(v.day || '').slice(0, 10), db: Math.max(0, Math.min(DEEPEST, v.db | 0)) } : undefined;
// ---------- a run ----------
export class Fall {
  constructor(w, d, run) { this.w = w; this.run = run && run.s === d.s ? run : { s: d.s, n: d.n, k: d.k, p: [], due: Math.max(0, d.n - 1), of: 'f', again: 1, life: 1, fl: [2, 2], t: 0, kills: 0 }; this.cards = null; this.over = false; this.pullT = 0; }
  get n() { return this.run.n; }
  get stats() { return statsOf(this.run.p); }
  // Down one more. Called with the room already chosen; the zone is built right after.
  land(d) { const r = this.run, miss = d.n - r.n - (r.done ? 1 : 0); if (miss > 0) { r.due += miss; r.of = 'f'; } if (d.n !== r.n) r.done = false; r.n = d.n; r.k = d.k; this.clear = false; this.total = 0; this.pullT = 0; this.body = bodyOf(this.w.ch.cls, d.n, r.p, this.w.ch.name); this.w.ch.run = r; this.show(); }
  // Life carries over from room to room.
  arrive() { const w = this.w, m = w.me, r = this.run; w.refresh(); m.life = Math.max(1, w.st.maxLife * r.life); m.mana = w.st.maxMana; m.ward = w.st.maxWard; m.flask = r.fl.slice(); m.buffs = []; m.cds = {}; m.dead = false; if (r.done && w.owner) for (const o of w.mobs.values()) { o.dead = o.gone = true; o.hp = 0; } this.total = [...w.mobs.values()].length; w.fx.push({ t: 'bar' }, { t: 'save' }); }
  get left() { let n = 0; for (const m of this.w.mobs.values()) if (!m.dead) n++; return n; }
  show() { const r = this.run; this.cards = r.due > 0 ? deal(this.w.ch.cls, r, this.w.ch.name) : null; }
  pick(p) { if (!this.cards?.includes(p)) return false; const r = this.run, w = this.w; r.p.push(p); r.due--; this.redo(); this.show(); w.fx.push({ t: 'sfx', k: 'shrine' }, { t: 'bar' }, { t: 'save' }); return true; }
  redo() { const w = this.w, was = w.st.maxLife; this.body = bodyOf(w.ch.cls, this.run.n, this.run.p, w.ch.name); w.refresh(); if (w.st.maxLife > was) w.me.life += w.st.maxLife - was; }
  shuffle() { if (!this.cards || this.run.again < 1) return; this.run.again--; this.show(); this.w.fx.push({ t: 'sfx', k: 'pick' }, { t: 'save' }); }
  killed(m) { this.run.kills++; if (m.rar === 3) this.w.me.flask = [3, 3]; }
  step(dt) {
    const w = this.w, m = w.me, r = this.run, mates = w.inZone().filter(p => p.fresh); if (this.over) return; if (!m.dead) r.t += dt; const left = this.left; this.total = Math.max(this.total, left);
    if (!this.clear && !left && w.time - w.enteredAt > .4 && (w.owner || w.synced)) this.done();
    if (m.dead) { if (!mates.some(p => !p.dead) && (this.deadT = (this.deadT || 0) + dt) > 1.6) this.end(); return; } this.deadT = 0;
    // Somebody went on without you: the rope pulls you after them.
    let ahead = null; for (const p of w.peers.values()) { const d = p.fresh && fallDef(p.zone); if (d && d.fall.s === r.s && d.fall.n > r.n && (!ahead || d.fall.n < fallDef(ahead.zone).fall.n)) ahead = p; }
    if (ahead) { if (!this.pullT) w.say(`${ahead.name} has gone down. The rope takes you too`, ''); if ((this.pullT += dt) > 5) w.enter(ahead.zone); } else this.pullT = 0;
    r.life = Math.min(1, m.life / w.st.maxLife); r.fl = [m.flask[0], m.flask[1]];
  }
  done() {
    const w = this.w, r = this.run, k = r.k, z = w.zone, again = r.done; this.clear = true; if (!r.done) { r.done = true; if (k !== 'r') { r.due++; r.of = k; } if (r.n === 10) r.p.push('great'); const f = w.ch.fall ||= { best: 0, runs: 0, day: '', db: 0 }; f.best = Math.max(f.best, r.n); if (r.s === daySeed()) { const d = today(new Date()); if (f.day !== d) { f.day = d; f.db = 0; } f.db = Math.max(f.db, r.n); } }
    if (w.me.dead) { w.respawn(); w.me.life = w.st.maxLife * .3; } this.redo(); const heal = again ? 0 : k === 'r' || k === 'b' ? 1 : .12; w.me.life = Math.min(w.st.maxLife, w.me.life + w.st.maxLife * heal); if (k === 'r') w.me.flask = [3, 3]; else w.me.flask = w.me.flask.map(f => Math.min(3, f + (again ? 0 : .5)));
    const l = doorsOf(r.s, r.n); l.forEach((d, i) => { const at = z.nearestFree(z.bossAt.x + (l.length > 1 ? i * 5 - 2.5 : 0), z.bossAt.y, .6); z.npcs.push({ k: 'hole', x: at.x, y: at.y, kind: d, name: DOORS[d].name, to: fallId(r.s, r.n + 1, d) }); });
    this.show(); w.say(r.n === 10 ? 'Quiet. And you have learned your great skill' : l.length ? 'Quiet. There are holes in the floor' : 'That is the end of the rope', 'good'); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'bar' }, { t: 'save' }); if (!l.length) this.end();
  }
  // Through a hole. Choose first, unless there is nothing to choose.
  drop(at) { const w = this.w; if (this.cards) { w.say('Choose a power first', 'bad'); return false; } this.run.life = Math.min(1, w.me.life / w.st.maxLife); this.run.fl = w.me.flask.slice(0, 2); w.enter(at.to); return true; }
  fell() { const w = this.w, m = w.me, alone = !w.inZone().some(p => p.fresh && !p.dead); m.life = 0; m.dead = true; m.act = m.dash = null; m.buffs = []; w.minions = []; w.fx.push({ t: 'sfx', k: 'dead' }); if (!alone) w.fx.push({ t: 'dead', fall: true }); }
  end() { if (this.over) return; this.over = true; const w = this.w, pay = settleRun(w.ch, this.run); w.fx.push({ t: 'fallover', ...pay }, { t: 'save' }); }
}
// Whose turn it is to choose: yours first, then whoever is at this screen with you.
export const chooser = w => [w.fall, w.pal?.fall].find(f => f?.clear && f.cards) || w.fall;
// What the rope pays: by rooms cleared, at your own level, so nobody outgrows it.
export const cleared = r => r.n - (r.done ? 0 : 1);
export function settleRun(ch, r) {
  const n = cleared(r), f = ch.fall ||= { best: 0, runs: 0, day: '', db: 0 }; f.runs++; delete ch.run; const out = { n, best: f.best, kills: r.kills, time: r.t, salt: Math.round(n * (25 + ch.lvl * 11)), xp: Math.round(mobXp(ch.lvl) * 11 * n * (1 + n * .02)), items: [] };
  for (let i = 0; i < Math.floor(n / 2); i++) out.items.push(makeItem({ lvl: ch.lvl, rar: 2 })); for (const at of [10, 20, 30, 40]) if (n >= at) out.items.push(makeItem({ lvl: ch.lvl, rar: 3 })); out.items = out.items.slice(-14); out.sold = 0;
  for (const it of out.items) if (ch.bag.length < BAG) { ch.bag.push(it); findUnique(ch, it); } else { out.sold++; out.salt += 20 + ch.lvl * 6; } ch.salt += out.salt; out.ups = gainXp(ch, out.xp); out.lvl = ch.lvl; return out;
}
