// A simple player that can finish the game. Used by the co-op tests and the balance report.
import { planFit, planNext } from '../public/js/core/plan.js'; import * as DV from '../public/js/core/dive.js'; import * as H9 from '../public/js/core/house.js'; import * as PH from '../public/js/core/playhouse.js'; import * as NM from '../public/js/core/nightmail.js';
import { gauge } from '../public/js/core/steam.js';
import { spread } from '../public/js/core/marks.js';
import { WHEELS } from '../public/js/core/gates.js';
import { handOf, rankOf } from '../public/js/core/cards.js';
import { handsMax } from '../public/js/core/graves.js';
import { GUNS } from '../public/js/core/voyage.js';
import { potPos } from '../public/js/core/solos.js';
import { World } from '../public/js/core/world.js';
import { soloRoom } from '../public/js/net/transports.js';
import { CALLINGS, callingPoints, chooseCalling, takePerk } from '../public/js/core/callings.js';
import { ownSkill, newCharacter, equip, sell, passivePoints, startOf, looseFrom, takeNode, setSkill, socket } from '../public/js/core/character.js';
import { SETTINGS, TREE, pathTo } from '../public/js/core/passives.js';
import { eyesOf, setGlass } from '../public/js/core/glass.js'; import { putCork } from '../public/js/core/corks.js';
import { computeStats, skillNumbers, usable, runeFits, runeSlots } from '../public/js/core/stats.js';
import { SKILLS, CLASSES, RUNES, ZONES, CURRENCY } from '../public/js/core/data.js';
import { hooksOf } from '../public/js/core/hooks.js';
import { takeWay, waiting } from '../public/js/core/hands.js';
import { slotOf, itemReq, craft, baseOf } from '../public/js/core/items.js';
import { accept } from '../public/js/core/wagers.js'; import { join, setClock, take } from '../public/js/core/season.js';
import { PATTERN_FROM, fitting, learn, lessons, stamp, stampCost } from '../public/js/core/patterns.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const FAM = Object.fromEntries(Object.entries(CLASSES).map(([k, c]) => [k, c.fam]));
export class Bot {
  // Which crank next at Number Nine: tries every short run of turns from here and keeps the one that joins the most guests. [turn it?, next place to stand]
  crank(q) {
    const here = H9.posOf(q.w.me.x, q.w.me.y), key = q.n + ':' + here; if (this.planned?.key === key) return this.planned.go; const start = { o: q.o, me: here, g: q.guests.map(s => s.st === 2 ? -1 : H9.posOf(s.x, s.y)), first: null, d: 0 }, need = s => { const on = H9.joined(s.o); return s.g.filter(p => p >= 0 && !on.has(p)).length; }, had = need(start);
    let l = [start], best = null; const seen = new Set(); for (let d = 0; d < 3 && !best; d++) { const next = []; for (const s of l) { const can = H9.joined(s.o, s.me); for (const p of can.keys()) { const o = H9.slide(s.o, p); if (!o) continue; const k = o.d === 1 || o.d === 2 ? 1 : 4, mv = v => { const i = o.line.indexOf(v); return i < 0 ? v : o.line[(i + k) % 5]; }, n = { o, me: mv(p), g: s.g.map(mv), first: s.first ?? p, d: d + 1 }, id = o.board.join() + o.turns.join() + n.me; if (seen.has(id)) continue; seen.add(id); n.need = need(n); if (n.need < had && (!best || n.need < best.need)) best = n; next.push(n); } } l = next.sort((a, b) => a.need - b.need).slice(0, 1500); }
    const f = best ? best.first : l.length ? l[Math.random() * l.length | 0].first : null; let go = null; if (f !== null) { if (f === here) go = [true, here]; else { go = [false, H9.joined(q.o, f).get(here)]; } }
    this.planned = { key, go }; return go;
  }
  constructor(cls, room = soloRoom(), { reaction = .25, name = 'Bot', calling } = {}) { this.calling = calling ?? Object.keys(CALLINGS).filter(k => CALLINGS[k].cls === cls)[Math.random() * 2 | 0]; this.ch = newCharacter(name, cls); if (process.env.SEASON) { if (process.env.SEASON === 'odds') setClock(() => Date.UTC(2027, 1, 5)); join(this.ch); } this.w = new World(this.ch, room); this.think = 0; this.reaction = reaction; this.log = []; this.stuck = 0; this.tune(); }
  power(ch) { const s = computeStats(ch), main = ch.bar[0], n = skillNumbers(main, ch, s); const ehp = (s.maxLife + s.maxWard) * (1 + s.armourT / 700) * (1 + s.evasionT / 900) * (1 + (s.rFire + s.rCold + s.rStorm) / 400); return (usable(main, s) ? n.dps : 0) ** .62 * ehp ** .5; }
  tune() { spread(this.ch);
    const ch = this.ch; let again = true;
    while (again) { again = false; const now = this.power(ch); for (const it of [...ch.bag]) { if (itemReq(it) > ch.lvl) continue; const slot = slotOf(it); if (slot === 'weapon' && baseOf(it).fam !== FAM[ch.cls]) continue; for (const k of slot === 'ring' ? ['ring1', 'ring2'] : [slot]) if (this.power({ ...ch, gear: { ...ch.gear, [k]: it } }) > now * 1.01) { equip(ch, it.id, k); again = true; break; } if (again) break; } }
    // What is about to be sold teaches first, and what helps most is stamped on what is worn. BOOK=0 leaves the pattern book shut.
    if (process.env.BOOK !== '0' && ch.lvl >= PATTERN_FROM) {
      for (const it of ch.bag.filter(i => itemReq(i) <= ch.lvl)) { const l = lessons(ch, it).filter(q => q.news).sort((p, q) => q.v / (ch.pats?.[q.a] || .1) - p.v / (ch.pats?.[p.a] || .1))[0]; if (l) learn(ch, it, l.i); }
      for (let go = 0; go < 4; go++) { const now = this.power(ch); let best = null; for (const k in ch.gear) for (const q of fitting(ch, ch.gear[k])) { if (stampCost(ch.gear[k]) > ch.salt) continue; const n = stamp({ ...ch }, ch.gear[k], q.id), v = this.power({ ...ch, gear: { ...ch.gear, [k]: n } }) / now; if (v > 1.03 && (!best || v > best.v)) best = { v, k, id: q.id }; } if (!best) break; ch.gear[best.k] = stamp(ch, ch.gear[best.k], best.id); this.stamps = (this.stamps || 0) + 1; }
    }
    sell(ch, ch.bag.filter(i => itemReq(i) <= ch.lvl).map(i => i.id));
    for (const c of ['turning', 'making', 'chaos']) for (const k in ch.gear) if (ch.cur[c] > 0 && CURRENCY[c].from.includes(ch.gear[k].rar) && c !== 'chaos') { ch.cur[c]--; const n = craft(ch.gear[k], c); if (n && this.power({ ...ch, gear: { ...ch.gear, [k]: n } }) > this.power(ch) * .98) ch.gear[k] = n; }
    if (ch.corks) for (const i of [0, 1]) { const l = Object.keys(ch.corks.have); putCork(ch, i, l[Math.random() * l.length | 0]); }
    if (ch.glass?.have.length) { // put each piece where it does most, walking to a setting if there are points for it
      for (let go = true; go;) { go = false; let best = null; const now = this.power(ch); for (const at of SETTINGS) { const path = pathTo(ch.tree, startOf(ch), at, eyesOf(ch)); if (!path || path.length > passivePoints(ch)) continue; ch.glass.have.forEach((g, i) => { if (g.k === 'fish') return; const v = (this.power({ ...ch, tree: [...ch.tree, ...path], glass: { ...ch.glass, in: { ...ch.glass.in, [at]: g } } }) / now - 1) / (1 + path.length * .5); if (v > .004 && (!best || v > best.v)) best = { v, at, i, path }; }); } if (best && best.path.every(id => takeNode(ch, id)) && setGlass(ch, best.at, best.i, looseFrom(ch))) go = !!ch.glass.have.length; this.set = (this.set || 0) + (best ? 1 : 0); if (this.set > 60) break; }
    }
    if (ch.plan) for (let i; passivePoints(ch) > 0 && (i = planNext(ch)) !== null && takeNode(ch, i);); // somebody else's plan, where there is one
    while (passivePoints(ch) > 0) { let best = null; for (const n of TREE) { if (n.kind === 'small' || n.kind === 'start' || n.kind === 'keystone' || n.kind === 'setting' || ch.tree.includes(n.id)) continue; const p = pathTo(ch.tree, startOf(ch), n.id, eyesOf(ch)); if (!p) continue; const gain = this.power({ ...ch, tree: [...ch.tree, ...p] }) / this.power(ch); const v = (gain - 1) / p.length; if (!best || v > best.v) best = { v, p }; } if (!best || !takeNode(ch, best.p[0])) break; }
    if (this.calling && callingPoints(ch) > 0) { chooseCalling(ch, this.calling); for (let i = 0; i < 5; i++) takePerk(ch, i); }
    const s = computeStats(ch), opts = Object.keys(SKILLS).filter(k => ch.lvl >= SKILLS[k].lvl && usable(k, s) && SKILLS[k].exec !== 'buff' && !SKILLS[k].great && !SKILLS[k].tags.includes('travel') && ownSkill(ch.cls, k)).sort((a, b) => this.worth(b) - this.worth(a));
    ch.bar = [ch.bar[0], null, null, null, ch.bar[4], ch.bar[5]]; let i = 1; for (const o of opts) if (i < 4 && o !== ch.bar[0]) setSkill(ch, i++, o);
    for (const k of ch.bar) if (k) { let j = 0; for (const r of ['brute', 'gale', 'reach', 'volley', 'ember', 'static', 'rime', 'leeching', 'keen']) if (ch.runes[r] && runeFits(r, k) && j < runeSlots(ch.lvl)) socket(ch, k, j++, r); }
    if (ch.plan) { const f = { skill: (i, k) => setSkill(ch, i, k), rune: (k, i, r) => socket(ch, k, i, r) }; planFit(ch, ch.plan, f); planFit(ch, ch.plan, f); for (const k in ch.plan.way) if (waiting(ch).includes(k)) takeWay(ch, k, ch.plan.way[k]); }
    for (const k of waiting(ch)) takeWay(ch, k, 1 + (Math.random() * 2 | 0)); this.w.nums = {}; this.w.refresh();
  }
  reach(k) { const s = this.w.num(k).sk; return s.exec === 'proj' ? s.speed * s.life * .9 : ['nova', 'spin', 'arc', 'hours', 'hush', 'clout', 'valve', 'knockoff', 'ropesend', 'boom', 'rigging', 'looper', 'bigkite'].includes(s.exec) ? s.r * .9 : s.exec === 'strafe' ? s.speed * s.life * .8 : s.exec === 'moths' ? 6 : s.great ? s.exec === 'dawn' || s.exec === 'great' ? s.r * .8 : 8 : s.exec === 'slam' ? s.reach + s.r * .7 : s.range || 99; }
  // Hauling is worth it once enough lines run through something; stringing once there are corners to string.
  hooked(k, t) { const e = SKILLS[k].exec, w = this.w, me = w.me; if (e !== 'haul' && e !== 'string') return true; const l = hooksOf(w, me); if (e === 'string') return l.filter(q => dist(q, t) < 5).length >= 3; const foes = [...w.mobs.values()].filter(m => !m.dead && dist(m, me) < 9); let n = 0; for (const q of l) { const L = dist(q, me) || 1, ux = (q.x - me.x) / L, uy = (q.y - me.y) / L; for (const m of foes) { const f = (m.x - me.x) * ux + (m.y - me.y) * uy, s = Math.abs((m.x - me.x) * uy - (m.y - me.y) * ux); if (f > 0 && f < L && s < .45 + m.r) n++; } } return n >= 4; }
  worth(k) { const n = this.w.num(k); return n.dps * (n.sk.tags.includes('area') ? 2 : 1); }
  // SEASON=best takes whichever makes it strongest, anything else takes what comes.
  barnacle() { const ch = this.ch, l = ch.season.pick, now = id => this.power({ ...ch, season: { ...ch.season, barn: { ...ch.season.barn, [id]: (ch.season.barn[id] || 0) + 1 } } }); take(ch, process.env.SEASON === 'best' ? [...l].sort((a, b) => now(b) - now(a))[0] : l[0]); this.w.refresh(); }
  // SEASON=odds takes a bet everywhere, whatever comes first, and keeps count.
  wager() { const w = this.w, log = Bot.bets ||= {}; if (w.bets) { const k = w.bets[0]; accept(w, k); this.riding = w.bet; } const b = this.riding; if (b?.done) { this.riding = null; const l = log[b.id] ||= [0, 0], n = this.ch.season.won || 0; l[n > (this.hadWon || 0) ? 0 : 1]++; this.hadWon = n; (Bot.marks ||= []).push(this.ch.season.marks || 0); } }
  step(dt) {
    const w = this.w, me = w.me; this.think -= dt; w.fx.length = 0; if (this.ch.season?.pick) this.barnacle(); if (this.ch.season) this.wager();
    if (me.dead) { this.deadT = (this.deadT || 0) + dt; if (this.deadT > 2) { this.deadT = 0; w.respawn(); this.tune(); } w.tick(dt); return; }
    if (this.think <= 0) { this.think = this.reaction; this.dest = null; this.plan(); } if (this.dest) this.toward(this.dest);
    w.tick(dt);
  }
  toward(t) { const w = this.w, z = w.zone, me = w.me; if (dist(me, t) < 6 && z.clear(me.x, me.y, t.x, t.y)) { const l = dist(me, t) || 1; me.mx = (t.x - me.x) / l; me.my = (t.y - me.y) / l; if (z.free(me.x + me.mx * .4, me.y + me.my * .4)) return; }
    const key = (t.x | 0) + (t.y | 0) * z.w + (w.house ? w.house.n * 1e5 : 0); if (this.fk !== key || this.fz !== z) { this.fk = key; this.fz = z; this.f = z.flood(t.x, t.y); } const cx = me.x | 0, cy = me.y | 0; let bv = this.f[cx + cy * z.w]; if (bv < 0) bv = 1e4; let bx = 0, by = 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = this.f[cx + i + (cy + j) * z.w]; if (v >= 0 && v < bv) { bv = v; bx = cx + i + .5 - me.x; by = cy + j + .5 - me.y; } } const l = Math.hypot(bx, by) || 1; me.mx = bx / l; me.my = by / l; }
  // Set pieces: take them on when nothing is about, and see them through. Two tries each.
  errand(t) {
    const w = this.w, me = w.me, z = w.zone, log = this.jobs ||= {}, now = z.scenes.find(s => s.phase === 1 && !(s.k === 'walk' && w.time - (s.saidT ?? w.time) > 90)), /* a bot can dither for ever between Pip and something just out of reach */ note = (s, k) => { const l = log[s.k] ||= { tried: 0, done: 0, drowned: 0 }; l[k]++; };
    for (const s of z.scenes) if (s.phase === 2 && s.mine) { s.mine = false; note(s, 'done'); }
    if (now?.k === 'pots') { if (now.stage !== 'pick') { if (dist(now, me) > 1.6) this.dest = now; return !t; } const j = Math.random() < .75 ? now.pearl : (now.pearl + 1) % 3, p = potPos(now, j); if (dist(p, me) > 1.2) { this.dest = p; return true; } w.interact({ k: 'scene', s: now, take: j + 1 }); return true; }
    if (now?.k === 'stars') { const q = now.list.find(q => !q.end); this.dest = q || now; return true; }
    if (now) { const g = now.k === 'sluice' ? { x: now.gx, y: now.gy } : now, d = dist(g, me); if (now.k === 'sluice') { if (d < 1.6) w.interact({ k: 'scene', s: now }); else this.dest = g; return true; } if (now.k === 'winch') { if (now.p < 1) { if (d > (t ? 5 : 1.4)) { this.dest = now; return true; } return false; } const greedy = now.n < 3 && me.life > w.st.maxLife * .6, at = greedy ? now : { x: now.bx, y: now.by }; if (dist(at, me) < 1) w.interact({ k: 'scene', s: now, take: !greedy }); else this.dest = at; return true; } if (now.k === 'ember') { this.dest = { x: now.gx, y: now.gy }; return dist(this.dest, me) > 1 && !(t && dist(t, me) < 3); } if (now.k === 'bell' ? d > 2.7 : d > (t ? 5 : 2)) { this.dest = g; return true; } return false; }
    if (t || me.life < w.st.maxLife * .7) return false; const f = z.flood(me.x, me.y), s = z.scenes.filter(s => !s.phase && (s.tries || 0) < 2 && f[(s.x | 0) + (s.y | 0) * z.w] >= 0).sort((a, b) => f[(a.x | 0) + (a.y | 0) * z.w] - f[(b.x | 0) + (b.y | 0) * z.w])[0]; if (!s || f[(s.x | 0) + (s.y | 0) * z.w] > 26) return false;
    if (dist(s, me) > 1.3) { this.dest = s; if (s.since === undefined) s.since = w.time; if (w.time - s.since > 40) s.tries = 9; return true; } s.tries = (s.tries || 0) + 1; s.mine = true; note(s, 'tried'); w.interact({ k: 'scene', s }); return true;
  }
  plan() {
    const w = this.w, me = w.me, st = w.st, z = w.zone, ch = this.ch; me.mx = me.my = 0;
    if (z.def.town) return; if (me.life < st.maxLife * .5) w.drink(0); if (me.mana < st.maxMana * .25) w.drink(1);
    // step out of telegraphs
    for (const k of w.marks) if (k.k === 'flood') { const s = k.spots.slice().sort((a, b) => dist(a, me) - dist(b, me))[0]; if (s) { if (dist(s, me) > 1) this.dest = s; return; } }
    for (const k of w.marks) if (k.k === 'share' && k.who !== w.id) { const o = w.whereIs(k.who); if (o && dist(o, me) > 1) { this.dest = o; return; } } else if (k.k === 'part' && k.who !== w.id) { const o = w.whereIs(k.who); if (o && dist(o, me) < 3.4) { const a = dist(o, me) > .2 ? Math.atan2(me.y - o.y, me.x - o.x) : Math.random() * 6.28; me.mx = Math.cos(a); me.my = Math.sin(a); return; } }
    for (const k of w.marks) if (k.k === 'whirl' && dist(k, me) < k.core + 1.6 && k.t > .3) { const a = dist(k, me) > .2 ? Math.atan2(me.y - k.y, me.x - k.x) : Math.random() * 6.28; me.mx = Math.cos(a); me.my = Math.sin(a); if (k.dur - k.t < 1) w.cast(4, me.x + Math.cos(a) * 5, me.y + Math.sin(a) * 5); return; }
    for (const k of w.marks) if (k.foe && k.dur - k.t < .7) { if (k.k === 'circle' && dist(k, me) < k.r + .3) { const a = Math.atan2(me.y - k.y, me.x - k.x); me.mx = Math.cos(a); me.my = Math.sin(a); if (k.r > 2) w.cast(4, me.x + Math.cos(a) * 4, me.y + Math.sin(a) * 4); return; } if (k.k === 'strip') { const dx = me.x - k.x, dy = me.y - k.y, s = -dx * Math.sin(k.a) + dy * Math.cos(k.a), f = dx * Math.cos(k.a) + dy * Math.sin(k.a); if (f > -.5 && f < k.len + .5 && Math.abs(s) < k.w / 2 + .4) { const q = s >= 0 ? 1 : -1; me.mx = -Math.sin(k.a) * q; me.my = Math.cos(k.a) * q; return; } } }
    const near = z.flood(me.x, me.y); let t = null, bd = 1e9; for (const m of w.mobs.values()) if (!m.dead && m.awake && dist(m, me) < (w.voyage ? 30 : 12)) { const fl = near[(m.x | 0) + (m.y | 0) * z.w], d = z.sight(me.x, me.y, m.x, m.y) && dist(m, me) < 6 ? dist(m, me) : fl < 0 || fl > (w.voyage ? 40 : 22) ? 1e9 : Math.max(fl, dist(m, me)); if (d < bd) { bd = d; t = m; } } if (t) bd = Math.min(bd, dist(t, me));
    if (w.train && w.train.phase !== 'won') { // The Night Mail: get out of the way first, then catch the mail, then fight, then let go and move up
      const q = w.train, o = q.over, left = o ? NM.reaches(me.y) - o.t : -1, go = p => { const a = Math.atan2(p.y - me.y, p.x - me.x); me.mx = Math.cos(a); me.my = Math.sin(a); }, car = NM.carOf(me.y);
      if (left > 0 && left < 1.8) { if (o.side) { if ((me.x - NM.MIDX) * o.side > -.5) { go({ x: NM.MIDX - o.side * 2, y: me.y }); return; } } else { const h = NM.hatches(car).sort((a, b) => dist(a, me) - dist(b, me))[0]; if (dist(h, me) > .5) go(h); else me.mx = me.my = 0; return; } }
      const s = q.sack; if (s && s.t < NM.LEAD && !(left > 0)) { const h = NM.Mail.hook(s); if (dist(h, me) > .8 && dist(h, me) < 7) { go(h); return; } }
      if (q.phase === 'ride' && (this.rush || !t || bd > 7)) { const n = q.near(); if (n) { if (!this.rush && q.wave > 0 && q.live.some(m => NM.carOf(m.y) === q.cut)) return; w.interact(n); return; } if (car <= q.cut) { this.dest = { x: NM.MIDX, y: NM.carAt(car + 1).b - 1.5 }; if (this.rush || !t) { if (!this.rush && q.woken === car && car && !(q.swept >> car & 1)) return; } else return; } else this.dest = NM.pinAt(q.cut + 1); }
    }
    if (w.drama && !t && w.drama.phase !== 'won') { const q = w.drama, n = q.near(); if (n) { w.interact(n); return; } this.dest = q.phase === 'choose' ? PH.STARS[q.turn % 2] : q.phase === 'scene' ? PH.MID : { x: PH.MID.x + 1, y: PH.MID.y + 3 }; }
    if (w.dive && !w.dive.over) { // The Blue Hole: nearest thing worth having, a breath when there is one, and home while there is air for it
      const q = w.dive, f = z.flood(me.x, me.y), at = p => { const n = z.nearestFree(p.x, p.y); const v = f[(n.x | 0) + (n.y | 0) * z.w]; return v < 0 ? 1e9 : v; }, pace = st.moveT * q.slow * .62, secs = n => n / pace * q.burn, home = secs(at(z.spawn)), left = q.air, go = p => { this.dest = p; }, vent = q.vents.filter(v => v.left > 6).sort((a, b) => at(a) - at(b))[0], n = q.near(), hit = t && bd < 2.2;
      if (q.job) { me.mx = me.my = 0; return; } if (q.at && left < DV.AIR - 6) { if (hit) { w.cast(0, t.x, t.y); } return; }
      if (q.boss?.awake && dist(q.boss, me) < 13) { if (left < 24 && vent) return go(vent); if (left < 12) return go(z.spawn); t = q.boss; bd = dist(t, me); }
      else { if (n?.what === 'take' && !n.short) { w.interact(n); return; } if (n?.what === 'take' && !hit) return; const want = q.d < (this.want || 3) && q.down; if (n?.what === 'down' && want) { w.interact(n); return; } const l = q.things.filter(o => !q.took.has(o.i)).sort((a, b) => at(a) - at(b))[0], next = want ? z.bossAt : z.spawn;
        if (hit) { /* get it off you */ } else if (vent && left < secs(at(vent)) + 16 && left > secs(at(vent)) + 2) return go(vent); else if (l && left > secs(at(l)) + home + 16) return go(l); else if (want && left > secs(at(z.bossAt)) + 14) return go(z.bossAt); else { if (n?.what === 'up') { w.interact(n); return; } return go(z.spawn); } void next; }
    }
    if (w.house && w.house.phase !== 'won' && w.house.phase !== 'boss') { // Number Nine: finish the room, then work out the next crank worth turning and go there by the open doors
      const q = w.house; if (t && dist(t, me) > 6) t = null; if (!t) { if (q.cool > 0) return; const aim = this.crank(q); if (!aim) return; const m = H9.middle(aim[1]); if (aim[0] && dist(me, m) < 1) { const n = q.near(); if (n) { w.interact(n); this.planned = null; } return; } this.dest = m; }
    }
    if (w.lane && w.lane.phase !== 'won') { // seeing somebody home: stay by them, go for whoever has the shopping, do what the stop wants
      const q = w.lane, off = [...q.carry.keys()].map(i => w.mobs.get(i)).filter(m => m && !m.dead && dist(m, me) < 13).sort((a, b) => dist(a, me) - dist(b, me))[0], s = q.stop; if (off) { t = off; bd = dist(off, me); } else if (t && q.phase !== 'boss' && dist(t, q.at) > 7.5) t = null; if (!t || s?.k === 'dark' && q.phase === 'stop' && dist(t, me) > 2.5) { const n = q.near(); if (n) return void w.interact(n); const g = s?.k === 'find' ? s.at.find((a, i) => !(q.mask >> i & 1)) : s?.post || q.at; if (dist(g, me) > 1.2) this.dest = g; if (!t) return; }
    }
    if (w.last?.gates) { const v = w.last; if (v.n === 0 && v.up.length > 1) { const o = v.up.slice().sort((a, b) => b.hp - a.hp)[0]; if (o.hp > v.up[0].hp + .12 || o.hp > v.up[1].hp + .12) { t = o; bd = dist(o, me); } } else if (v.n < 2 && v.up.length) { t = v.open > 0 || !v.n ? v.up[0] : t?.def.gate ? null : t; if (t) bd = dist(t, me); } if (v.wheels.length) { const i = [w.id, ...w.inZone().filter(p => !p.dead).map(p => p.id)].sort().indexOf(w.id), [x, y] = WHEELS[v.wheels[i % v.wheels.length]]; if (dist({ x, y }, me) > 1) this.dest = { x, y }; else if (t) w.cast(0, t.x, t.y); return; } }
    if (z.scenes?.length && this.errand(t)) return;
    if (w.voyage) { const v = w.voyage; if (v.choice) { v.pick(v.choice[Math.random() * v.choice.length | 0]); if (ch.bag.length > 25 || passivePoints(ch) > 0) this.tune(); }
      const by = [...w.mobs.values()].filter(m => !m.dead && m.add && dist(m, me) < 2.6).length, l = v.leaks.slice().sort((a, b) => dist(a, me) - dist(b, me))[0]; if (l && by < 4 && me.life > st.maxLife * .35) { if (dist(l, me) > 1) this.dest = l; else if (t) w.cast(0, t.x, t.y); return; }
      if (v.foe && by < 3 && !(t && bd < 2)) { const g = GUNS.map((g, i) => ({ ...g, i, w: v.guns[i] })).filter(g => g.s === v.foe.s).sort((a, b) => Math.abs(a.x - v.foe.x) + a.w * 2 - Math.abs(b.x - v.foe.x) - b.w * 2)[0], at = { x: g.x, y: g.y - g.s * 1.3 }; if (dist(at, me) > .7) { this.dest = at; return; } if (v.canFire(g.i) && Math.abs(v.foe.x - g.x) < 3.8) w.interact({ k: 'gun', i: g.i }); if (!t) return; }
      if (v.phase === 'grasp' && !v.up) { const g = GUNS.map((g, i) => ({ ...g, i, at: { x: g.x, y: g.y - g.s * 1.3 } })).filter(g => v.canFire(g.i) && v.arms.some(a => (a.y - 23) * g.s > 0 && Math.abs(a.x - g.x) < 4 && a.hp > .15)).sort((a, b) => dist(a.at, me) - dist(b.at, me))[0]; if (g && dist(g.at, me) < 6) { if (dist(g.at, me) < .8) w.interact({ k: 'gun', i: g.i }); else { this.dest = g.at; return; } } }
      if (!t) { const q = w.ground.find(q => !q.taken && dist(q, me) < 14 && (q.k !== 'item' || ch.bag.length < 38)); this.dest = q || null; return; } }
    if (!t && w.watch) { const q = w.watch; if (q.choice) q.pick(q.choice[Math.random() * q.choice.length | 0]); const g = w.ground.find(g => !g.taken && dist(g, me) < 12 && (g.k !== 'item' || ch.bag.length < 38)); if (ch.bag.length > 25 || passivePoints(ch) > 0) this.tune(); this.dest = g || (dist(q, me) > 3 ? { x: q.x + 1.6, y: q.y + 1.6 } : null); return; }
    if (!t) { // nothing awake: commit to the closest sleeper on foot
      if (!this.goal || this.goal.dead || this.goalZ !== z || Math.random() < .004) { const f = z.flood(me.x, me.y); let best = 1e9; this.goal = null; this.goalZ = z; for (const m of w.mobs.values()) { const v = f[(m.x | 0) + (m.y | 0) * z.w]; if (!m.dead && v >= 0 && v + (m.def.boss ? 200 : 0) < best) { best = v + (m.def.boss ? 200 : 0); this.goal = m; } } }
      t = this.goal; if (t) bd = dist(t, me);
    }
    if (bd > 9) {
      if (!this.loot || this.loot.taken || !w.ground.includes(this.loot) || w.time > this.lootBy) { if (this.loot && !this.loot.taken && w.time > this.lootBy) for (const g of w.ground) if (dist(g, this.loot) < 3) g.skip = true; /* could not get there: nor to the rest of the pile */ this.loot = w.ground.find(g => (g.k !== 'item' || ch.bag.length < 38) && dist(g, me) < 9 && z.flood(me.x, me.y)[(g.x | 0) + (g.y | 0) * z.w] >= 0 && !g.skip); this.lootBy = w.time + 8; if (this.loot) this.loot.skip = true; }
      if (this.loot) { this.dest = this.loot; return; }
      if (ch.bag.length > 25) this.tune(); if (passivePoints(ch) > 0) this.tune(); }
    if (!t) return; const melee = ['breaker', 'bellringer', 'selkie'].includes(ch.cls), range = melee ? 1.6 : Math.min(5, this.reach(ch.bar[0]) - 1), d = dist(t, me), see = z.sight(me.x, me.y, t.x, t.y);
    if (d < range + (melee ? t.r : 1) && see) {
      if (st.barbs && t.brb > 5 && me.mana > 8 && w.cast(4, me.x * 2 - t.x, me.y * 2 - t.y)) return;
      if (ch.cls === 'selkie' && w.time - (me.turned ?? -9) > 2.4 && d < 3 && w.cast(4, t.x, t.y)) return; // in and out
      const opts = [1, 2, 3, 5].filter(i => ch.bar[i] && !(ch.bar[i] === 'valve' && gauge(w).p < (t.hp < .25 && !t.def.boss ? 45 : 82)) && !(ch.bar[i] === 'brew' && me.life > st.maxLife * .7) && !(ch.bar[i] === 'coals' && gauge(w).p > 80) && !(ch.bar[i] === 'callit' && !(rankOf(handOf(w)) > 1 || handOf(w).length > 4 && (t.hp < .5 || Math.random() < .02))) && this.hooked(ch.bar[i], t) && !(i === 5 && t.hp < .3) && !(SKILLS[ch.bar[i]].exec === 'summon' && w.minions.length > 1) && !(SKILLS[ch.bar[i]].exec === 'getup' && w.minions.filter(o => o.kind === 1 && !o.extra && o.t > 5).length >= handsMax(ch.lvl, st, w.num('getup').sk.x)) && !(SKILLS[ch.bar[i]].exec === 'bell' && w.lamps.filter(q => q.own && q.t < q.dur - 2 && dist(q, me) < 6).length > 1) && d < this.reach(ch.bar[i]) + t.r).sort((a, b) => (b === 5) - (a === 5) || (SKILLS[ch.bar[b]].exec === 'bell') - (SKILLS[ch.bar[a]].exec === 'bell') || this.worth(ch.bar[b]) - this.worth(ch.bar[a])); for (const i of opts) if (me.mana > w.num(ch.bar[i]).mana + st.maxMana * .1 && w.cast(i, t.x, t.y)) return; w.cast(0, t.x, t.y);
      if (!melee && d < 3) { me.mx = me.x - t.x; me.my = me.y - t.y; }
    } else this.dest = t;
    const p = this.last || me; if (dist(p, me) < .05 && !me.act) { if (++this.stuck > 6) { me.mx = Math.random() - .5; me.my = Math.random() - .5; } } else this.stuck = 0; this.last = { x: me.x, y: me.y };
  }
}
export function playthrough(cls, { zones = ['flats', 'wreck', 'chapel', 'crypt', 'foundry', 'throne', 'shelf', 'glass', 'brink', 'drain', 'works', 'above', 'raft', 'post', 'farquay', 'reeds', 'orchard', 'spring', 'pier', 'hotel', 'sands', 'halt', 'fallow', 'house', 'paper', 'dragons', 'blank', 'luggage', 'attic', 'well', 'thatnight', 'flit', 'wentin'], limit = 1500, dt = 1 / 20, mate = null, keep = {}, Make = Bot } = {}) {
  const b = keep.bot = new Make(cls), rows = [];
  for (const id of zones) {
    if (mate && b.ch.quests.length > 1) b.ch.mate = { now: mate, hired: [mate] }; b.w.enter(id); b.tune(); const d0 = b.ch.deaths, l0 = b.ch.lvl; let t = 0, bossAt = null, bossT = 0;
    while (t < limit && !(b.w.bossDead && [...b.w.mobs.values()].filter(m => !m.dead).length < 25)) { b.step(dt); t += dt; const boss = b.w.mobs.get(0); if (boss.awake && !boss.dead) bossT += dt; if (boss.dead && bossAt === null) bossAt = t; }
    const s = b.w.st, n = b.w.num(b.ch.bar[0]); rows.push({ zone: id, lvlIn: l0, lvlOut: b.ch.lvl, mins: +(t / 60).toFixed(1), deaths: b.ch.deaths - d0, boss: b.w.bossDead ? 'dead' : 'ALIVE', bossSecs: Math.round(bossT), left: [...b.w.mobs.values()].filter(m => !m.dead).length, life: s.maxLife, ward: s.maxWard, dps: Math.round(n.dps), best: b.ch.bar.slice(1, 4).join('/'), res: [s.rFire, s.rCold, s.rStorm].join('/') });
    if (!b.w.bossDead) break;
  }
  return rows;
}
