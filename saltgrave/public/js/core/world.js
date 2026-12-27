// The game itself, with no drawing and no DOM, so it runs the same in a browser, a test or a bot.
// Who decides what:
//   - you own your character: position, life, dodging, loot
//   - the zone owner (whoever has been there longest) owns the monsters
//   - your hits are worked out on your screen and sent to the owner as claims
import { dropSlip, gainSlip, needs, pawnable, rollSlip } from './pawn.js'; import { plain } from './ownway.js'; import { pillarHere } from './pillar.js'; import { Duet, greatReady } from './duet.js'; import { wakeHere } from './wake.js'; import { riftHere } from './rift.js'; import { seepHere } from './seep.js'; import { dealt, heardDid, helpedUp, tellAll, took, wentDown } from './whodid.js'; import { Scribe } from './saga.js'; import { nameHid } from './hid.js'; import { Yarn } from './yarn.js'; import { canOnlook, heardCheer } from './onlook.js'; import { learnOwn, sawOwn, threeWays, usedOwn } from './ownskill.js'; import { favourDone } from './bonds.js'; import { HURT, broken as cutShort, fellIn, heardCall, shaken as cutIn } from './pack.js';
import { mount } from './helter.js'; import { Golf, heardGolf } from './golf.js'; import { Games, heardGames } from './games.js'; import { Hide } from './hide.js'; import { Leak } from './leak.js'; import { findWave } from './ninth.js';
import { cleated, hauled, tieNew, tied } from './knots.js'; import { bend, circle, heardRig, homeward, launch, plant, round, skips, stepRigs } from './rigs.js';
import { turning } from './firsts.js';
import { starred } from './after.js'; import { marksOf } from './marks.js';
import { heated } from './within.js';
import { lateCast, ringsBy, stepLate } from './late.js';
import { HAND, SHOWN, blow as handBlow, buried, busy, crowd, dig, done as handDone, mound, raise as raiseHand, stepGraves, stepHand, wear } from './graves.js';
import { braced, iced, stepForty } from './forty.js';
import { rested, before, after as afterCast, ricochet, wentOut, byItself, leaveBehind, chalked, strike, stepLaws, broken, toast, forget } from './laws.js';
import { brims, landing, minded } from './outer.js';
import { gainGlass, glassName, rollGlass } from './glass.js';
import { CORKS, corkText, gainCork, heardSpill, rollCork, stepCorks, throughBrine, uncork } from './corks.js';
import { castOff, haul as haulHooks, hooksOf, lay, longline, net, reelTo, stepHooks, string } from './hooks.js';
import { hearShells, leave, stepTable } from './shells.js';
import { tend, witness } from './heirloom.js';
import { SHELLS, kick, rideSpeed, stepRide } from './steed.js';
import { BOTTLES, breath, emptied, gainJar, jarStats, maybeJar, skid } from './bottles.js';
import { progress, starsOf, winDaily } from './jobs.js';
import { SKILLS, CLASSES, ELEMENTS, MONSTERS, QUESTS, HIGH, UNIQUES, mobXp, CURRENCY, RUNES, SHRINES } from './data.js';
import { makeZone, zoneDef, WALL, VOID } from './zone.js';
import { computeStats, thicker, skillNumbers, usable, mitigate, evadeChance } from './stats.js';
import { Yard } from './yard.js';
import { Past } from './past.js'; import { Bench } from './bench.js';
import { Duel } from './duel.js'; import { Tug } from './tug.js'; import { Villain } from './villain.js'; import { Giant, THICK } from './giant.js'; import { Sketch } from './sketch.js'; import { toppled, unsettle } from './topple.js';
import { Derby, heardRace, paint, CLOTHS } from './derby.js';
import { giftReady, openGift } from './almanac.js';
import { visitorOf } from './visitors.js';
import { Whale } from './whale.js';
import { Last } from './last.js';
import { Slot } from './slot.js'; import { Gates, PART, SHARE } from './gates.js';
import { Dine } from './dine.js';
import { Snow } from './snow.js';
import { LOOSE, looseNear, placeLoose, stepLoose, useLoose } from './loose.js';
import { FAMILY, arrived, keepHere, KEEPS, post, reply } from './pen.js';
import { allStars, heardBand, leave as leaveBand, stepBand } from './band.js';
import { COURSE_IDS, Voyage } from './voyage.js';
import { gainLoads } from './hull.js';
import { SOUNDLY, asleep } from './habits.js';
import { practise, skillOf } from './hands.js';
import { Under, climbOut, shutHatch } from './under.js'; import { Hoard, leaveShell } from './hoard.js'; import { checkBingo } from './bingo.js';
import { Cellar, TRAP } from './cellar.js';
import { forage, gainFood, heardMeal, mealStats, mug, stepMeal } from './galley.js';
import { heard, noteHit, noteLoss, noteWin, wary } from './rematch.js';
import { Fall, chooser, settleRun } from './fall.js';
import { REACT, R_KEYS, react } from './react.js'; import { heardQuick, stepQuick, stir } from './quick.js'; import { heardNight } from './shoal.js';
import { stepStreak, streakKill } from './streak.js';
import { COSTS } from './harbour.js';
import { blow } from './recap.js';
import { takeGrudge, stepGrudge, readTag, settle } from './grudge.js'; import { pageCaught, dressPage, stepPage } from './loosepage.js';
import { checkFeats, titleOf } from './feats.js';
import { checkGoals, grow, inSeason, seed } from './season.js'; import { overBoss, sparkHeard } from './spark.js'; import { arrive, betStats, bossDown, drank, lose, struck, used, watchBet } from './wagers.js';
import { heardTame, stepStrays } from './stray.js';
import { crush } from './smash.js';
import { TWISTS, Twist } from './twist.js';
import { RedHour } from './red.js';
import { Powder, findKeg } from './powder.js'; import { Pike } from './pike.js'; import { Walk } from './escort.js'; import { House } from './house.js'; import { Play } from './playhouse.js'; import { Mail } from './nightmail.js';
import { Bank } from './bank.js';
import { Quilt, findPatch } from './quilt.js'; import { Dive } from './dive.js';
import { Ball, heardLegs } from './ball.js'; import { LENT_WORDS, isLent } from './lend.js'; import { inLight, leaveLamp } from './lamplit.js';
import { findPenny } from './arcade.js'; import { lawKill } from './cases.js'; import { inCode, maybeGuest, night, offerRoom, outCode } from './inn.js';
import { haul, takeUp, snapped, shaken, smelled, sceneNear, useScene, begin, done, pipSays, stepScenes, sceneState, followScenes } from './scenes.js';
import { shieldedBy, SHIELDED, grieve, split } from './powers.js';
const WAYS = ['seek', 'fork', 'mirror', 'glow', 'leash', 'wake', 'long', 'seal', 'ghost', 'back', 'orbit', 'skip']; // rune effects that friends can see too
import { Race } from './race.js'; import { Chase } from './chase.js';
import { charted } from './chart.js';
import { skyBoss, skyStats, skyTake, stepSky } from './sky.js';
import { stepCrew, crewBeaten, joinUp } from './crew.js';
import { sightNear, lookOut, stepView } from './sights.js';
import { findNear, useFind, stepFinds, maybeMap, homeCats } from './finds.js';
import { forHands, rollLoot, itemName, makeItem, safeItem, lookCode, uniqueById } from './items.js';
import { NAMES as SONGBOOK, SHANTIES, holdBack, louder, readSong, songState, songStats, stepSongs } from './shanty.js';
import { gainXp, xpFactor, finishQuest, finishHigh, findUnique, BAG } from './character.js';
import { MobBrain, makeMob, RANK_LIFE } from './mobs.js';
import { Trade, giftName } from './trade.js';
import { played, recut, stepCards } from './cards.js'; import { backfire, stepSteam, stoked } from './steam.js'; import { caught, reaches, swapWeapon } from './spare.js'; import { roped, stepRope, tieOff } from './rope.js'; import { flown, offYouGo, stepKite } from './kite.js'; import { stepBack } from './back.js';
import { SEAL, bodyStats, change, edge, splash, otherSkin, stepSkin, stepSkins } from './skins.js';
import { handOf, Mate } from './mate.js'; import { helped, learnt } from './coats.js';
import { Watch } from './watch.js';
import { SIGNALS, heardSignal } from './signals.js';
import { Outbox, Inbox, packMobs, unpackMobs, packBits, unpackBits } from '../net/link.js';
import { TWIN, clamp, dist, fan, angDiff, randomSeed, Rng } from './rng.js';

const R = v => Math.round(v * 100) / 100, num = v => typeof v === 'number' && isFinite(v) ? v : 0;
/** The ones who keep their distance have a hard first quarter of an hour of it, with nobody to say so. */
const FRAIL = { harpooner: 1 };
const NET = 1 / 15;
const utf8 = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
// How many are at your side: friends within seven steps, three at most, or whoever you brought along.
const besides = w => Math.min(3, w.inZone().filter(p => !p.dead && p.fresh && dist(p.x, p.y, w.me.x, w.me.y) < 7).length + (w.mate?.up && dist(w.mate.x, w.mate.y, w.me.x, w.me.y) < 7 ? 1 : 0));
const PALS = ['fx', 'fields', 'marks', 'shots', 'lamps', 'hooks'];
export const PROTOCOL = 87; // goes up whenever zones or messages change, so mixed versions do not meet

// The Breaker's own: what you keep hitting comes apart. Yours alone, and it closes up if you leave it.
export const CRACKS = 8;
function crack(w, m, each) {
  if (w.time - (m.crkT ?? -9) > 4.5) m.crk = 0; const n = m.crk || 0; m.crkT = w.time; if (n < CRACKS && w.time - (m.crkA ?? -9) > .12) { m.crk = n + 1; m.crkA = w.time; if (m.crk === CRACKS) w.past?.deed('breaker'); if (m.crk === CRACKS && (m.def.boss || m.rar === 2)) { w.fx.push({ t: 'word', x: m.x, y: m.y, v: 'Cracked!', el: 'phys', both: false }, { t: 'sfx', k: 'boom', x: m.x, y: m.y }); if (w.ch.tips && !w.ch.tips.crack) { w.ch.tips.crack = 1; w.say('Keep hitting the same one: it is cracked, and takes 40% more from you', 'good'); } } }
  return 1 + n * each / 100;
}
// The Harpooner's own: a harpoon stays in what it hits. Dodge, any way you like, and every one of them comes out at once.
export const BARBS = 6, BARB_T = 6;
function lodge(w, m, v, each, el) {
  if (w.time - (m.brbT ?? -99) > BARB_T) { m.brb = 0; m.brbD = 0; } if (w.time - (m.brbA ?? -9) < .12) return; m.brbT = w.time; m.brbA = w.time; if (m.brb >= BARBS) { m.brbD = Math.max(m.brbD, v * each / 100 * BARBS); return; }
  m.brb = (m.brb || 0) + 1; m.brbD = (m.brbD || 0) + v * each / 100; m.brbEl = el; if (m.brb === BARBS) { w.fx.push({ t: 'sfx', k: 'ping', x: m.x, y: m.y }); if (w.ch.tips && !w.ch.tips.barb) { w.ch.tips.barb = 1; w.say('Six harpoons in one of them. Dodge: they all come out, and the dodge is ready again', 'good'); } }
}
function tear(w) {
  let n = 0, back = false; for (const m of w.near(w.me.x, w.me.y, 14)) {
    if (!m.brb || w.time - m.brbT > BARB_T) continue; const full = m.brb >= BARBS, v = m.brbD * (full ? 1.5 : 1), el = m.brbEl || 'phys', x = m.x, y = m.y; w.fx.push({ t: 'tear', x, y, tx: w.me.x, ty: w.me.y, n: m.brb }); w.past?.deed('harpooner', m.brb); if (full) back = true; if (full) w.fx.push({ t: 'word', x, y, v: 'Torn!', el: 'phys', both: false }); m.brb = 0; m.brbD = 0; n++;
    w.hit(m, { dmg: { phys: 0, fire: 0, cold: 0, storm: 0, [el]: v }, total: v, crit: 0, critMult: 1, el, ailment: 0, bare: true }, { pull: full ? 1.6 : .7, fx: w.me.x, fy: w.me.y });
  }
  if (back) for (const k in w.me.cds) if (SKILLS[k]?.tags.includes('travel')) w.me.cds[k] = Math.min(w.me.cds[k], .4);
  if (n) w.fx.push({ t: 'sfx', k: 'haul', x: w.me.x, y: w.me.y }); return n;
}
// The Tidecaller's own: when the ward goes, it goes outward. Most of the blow that broke it is lost in the splash, and whatever was close is cold and further off.
export const SURGE = 8;
function surge(w) {
  const m = w.me; w.past?.deed('tidecaller'); w.surgeT = w.time + SURGE; w.fx.push({ t: 'ring', x: m.x, y: m.y, r: 3.2, el: 'cold', heavy: true }, { t: 'boom', x: m.x, y: m.y, r: 1.8, el: 'cold' }, { t: 'sfx', k: 'wave' }); const n = w.num(w.body.bar[0] || 'swing');
  if (n.total) for (const o of w.near(m.x, m.y, 3.2)) w.hit(o, n, { mult: w.st.surge / 100, knock: 1.9, fx: m.x, fy: m.y, chill: true }); if (w.ch.tips && !w.ch.tips.surge) { w.ch.tips.surge = 1; w.say('Your ward broke, and took the wave with it', 'good'); }
}
const z0 = w => w.zone.def.jar;
// A word like 'constructor' finds something in any list it is looked up in. No honest message holds one outside of chat.
const builtin = v => typeof v === 'string' && v in Object.prototype;
/** What one of the crew adds to a creature's life, beside what a friend adds. */
export const HELPER = .4;
export class World {
  constructor(ch, room) {
    this.ch = ch; this.room = room; this.time = 0; this.fx = []; this.scribe = null; this.netT = 0; this.hidden = false;
    this.out = new Outbox(); this.inbox = new Map(); this.peers = new Map(); this.claims = new Map(); this.chat = [];
    this.duet = new Duet(this); this.brain = new MobBrain(this); this.owner = false; this.minions = []; this.graves = []; this.hooks = []; this.traps = []; this.rigs = []; this.pings = []; this.bubbles = new Map(); this.gifts = new Map(); this.looks = new Map();
    this.me = { x: 0, y: 0, face: .8, mx: 0, my: 0, moving: false, life: 1, mana: 1, ward: 0, dead: false, buffs: [], cds: {}, act: null, dash: null, flask: [3, 3], heal: 0, healM: 0, wardT: 0, safe: 0, walk: 0, hurt: 0 };
    this.refresh(); this.me.life = this.st.maxLife; this.me.mana = this.st.maxMana; this.me.ward = this.st.maxWard;
    this.mobs = new Map(); this.enter('quay'); this.scribe = new Scribe(this); if (this.scribe.gone) this.say(`${this.scribe.gone} days. Constable Tench kept your page open: see Your book in the menu`, 'good');
  }
  get id() { return this.room.me; }
  // The kind of day it is. Set by the game, never by tests or bots, and not counted where players are measured against each other.
  setDay(day) { this.today = day; this.refresh(); this.dress(); }
  dress() { if (this.zone?.id !== 'quay' || !this.today) return; this.zone.npcs = this.zone.npcs.filter(n => n.k !== 'post' && !FAMILY.includes(n)); this.zone.npcs.push(...post(this.ch, this.today), ...(arrived(this.ch, this.today) ? FAMILY : [])); const z = this.zone, v = visitorOf(this.today); z.npcs = z.npcs.filter(n => n.k !== 'visitor'); if (v) z.npcs.push(v); z.festive = false; if (!this.today.festival) { this.snow = null; z.npcs = z.npcs.filter(n => n.k !== 'gift'); return; } z.festive = true; this.snow ||= new Snow(this, this.today); z.npcs = z.npcs.filter(n => n.k !== 'gift'); if (giftReady(this.ch, this.today)) z.npcs.push({ k: 'gift', name: 'A parcel with your name on it', x: 12.6, y: 15.4 }); }
  // Down the Plumb Line you are somebody else: same class, nothing else brought along.
  get body() { return this.fall?.body || this.ch; }
  get extras() { return [...this.me.buffs, ...bodyStats(this), ...(this.fall ? this.fall.stats : []), ...(this.boons || []), ...jarStats(this), ...mealStats(this), ...skyStats(this), ...songStats(this), ...betStats(this), ...(this.today?.stats && !this.fall && !this.zone?.def.race && !this.zone?.def.ring ? [this.today] : [])]; }
  refresh() { if (this.body === this.ch) for (const k of tieNew(this.ch)) this.fx.push({ t: 'knot', k }, { t: 'save' }); const extra = this.extras; this.st = computeStats(this.body, extra); { const x = louder(this.st, this.songs); if (x) this.st = computeStats(this.body, [...extra, { stats: x }]); } holdBack(this); this.nums = {}; const m = this.me; m.life = Math.min(m.life, this.st.maxLife); m.mana = Math.min(m.mana, this.st.maxMana); m.ward = Math.min(m.ward, this.st.maxWard); }
  num(sid, seal = !!this.me.seal) { return this.nums[seal ? sid + SEAL : sid] ||= skillNumbers(sid, this.body, this.st, seal); }
  say(text, tone = '') { this.fx.push({ t: 'msg', text, tone }); }
  // src is whoever is behind what is happening now. It goes along with anything put off until later, so a blow knows its owner.
  /** What comes of a friend's cast, now or a little later, is marked as theirs. */
  asPal(fn) { const was = this.palling, l = PALS.map(k => [this[k], this[k].length]); this.palling = true; try { fn(); } finally { this.palling = was; for (const [q, n] of l) for (let i = n; i < q.length; i++) q[i].pal = true; } }
  after(delay, fn) { const src = this.src; if (this.palling) { const f = fn; fn = () => this.asPal(f); } this.timers.push({ at: this.time + delay, fn: src ? () => { this.src = src; fn(); this.src = null; } : fn }); }
  from(src, fn) { const was = this.src; this.src = src; fn(); this.src = was; }

  // ---------- zones ----------
  inZone() { return [...this.peers.values()].filter(p => p.zone === this.zone.id && p.zs === this.zone.seed); }
  enter(id, { resume = false, near = null } = {}) {
    if (!zoneDef(id)) return; if (this.dive && !this.dive.over && !zoneDef(id).dive) { this.dive.up(false); if (id === 'quay') return; } this.view = null; this.derby?.leave(); this.ball?.leave(); this.golf?.leave(); this.golf = null; this.games = null;
    const deep = zoneDef(id)?.fall; if (deep) { if (this.ch.run && this.ch.run.s !== deep.s) { const p = settleRun(this.ch, this.ch.run); this.say(`Your other rope is pulled up. It paid ${p.salt.toLocaleString('en')} salt`, 'good'); } if (this.fall?.run.s !== deep.s || this.fall.over) this.fall = new Fall(this, deep, this.ch.run); this.fall.land(deep); this.minions = []; } else if (this.fall) { if (this.me.dead) this.fall.end(); this.fall = null; this.minions = []; this.me.dead = false; this.me.cds = {}; this.me.buffs = []; this.fx.push({ t: 'bar' }); }
    if (this.zone && !this.zone.def.town && !this.zone.def.under && !this.zone.def.fall && !this.zone.def.watch && !this.zone.def.whale && !this.zone.def.sail && !this.zone.def.last && !this.zone.def.ring && !this.zone.def.yard && !this.zone.def.past && !this.zone.def.line && !this.zone.def.bank && !this.zone.def.quilt && !this.zone.def.dive && !this.zone.def.giant && !this.zone.def.sketch && !this.zone.def.yarn) this.lastInst = { id: this.zone.id, seed: this.zone.seed, pil: this.pillar?.l.map(p => p.n + (p.open ? 4 : 0)), rift: !!this.rift?.st, seep: !!this.seep?.done || !!this.seep?.on, wake: (this.wake?.done || 0) | (this.wake?.at >= 0 ? 1 << this.wake.at : 0), dead: [...this.mobs.values()].filter(m => m.dead && !m.add).map(m => m.id), chests: this.zone.chests.filter(c => c.open).map(c => c.id), shrines: this.zone.shrines.filter(c => c.used).map(c => c.id), x: this.me.x, y: this.me.y, at: this.time, rt: this.race?.t, ro: this.race?.over };
    const friend = [...this.peers.values()].find(p => p.zone === id && p.fresh), li = this.lastInst;
    const back = resume && li?.id === id && this.time - li.at < 900 && (!friend || friend.zs === li.seed);
    this.load(id, friend ? friend.zs : back ? li.seed : zoneDef(id).seed || randomSeed());
    const m = this.me;
    if (near && friend) Object.assign(m, this.zone.nearestFree(near.x, near.y)); else if (back) Object.assign(m, this.zone.nearestFree(li.x, li.y)); else { m.x = this.zone.spawn.x; m.y = this.zone.spawn.y; }
    if (back) { for (const i of li.dead) { const q = this.mobs.get(i); if (q) { q.dead = true; q.gone = true; } } for (const c of this.zone.chests) if (li.chests.includes(c.id)) c.open = true; for (const c of this.zone.shrines) if (li.shrines.includes(c.id)) c.used = true; if (this.race) { this.race.t = li.rt + this.time - li.at; this.race.over = li.ro; if (this.mobs.get(0).dead) this.bossDead = this.race.over = true; } }
    this.part = -1; this.band = null; m.dash = m.act = null; m.safe = 2.5; m.path = null; for (const o of this.minions) Object.assign(o, this.zone.nearestFree(m.x + Math.random() - .5, m.y + Math.random() - .5));
    this.owner = !friend; this.enteredAt = this.time; this.zt = Date.now(); if (this.zone.def.derby) this.derby = new Derby(this); if (this.zone.def.ball) this.ball = new Ball(this); if (this.zone.def.games) this.games = this.zone.def.hide ? new Hide(this) : this.zone.def.leak ? new Leak(this) : new Games(this); if (this.zone.def.golf) this.golf = new Golf(this);
    if (!this.ch.open.includes(id) && !zoneDef(id).deep && !zoneDef(id).base && !zoneDef(id).watch && !zoneDef(id).whale && !zoneDef(id).sail && !zoneDef(id).last && !zoneDef(id).race && !zoneDef(id).jar && !zoneDef(id).ring && !zoneDef(id).yard && !zoneDef(id).past && !zoneDef(id).loft && !zoneDef(id).galley && !zoneDef(id).arcade && !zoneDef(id).under && !zoneDef(id).bank && !zoneDef(id).quilt && !zoneDef(id).dive && !deep) this.ch.open.push(id);
    this.fx.push({ t: 'zone', id, name: this.zone.def.name, blurb: this.zone.def.blurb }); { const i = keepHere(this.ch, id); if (i >= 0) this.after(4, () => this.say(`${KEEPS[i].look}. It is marked on your map`, 'chat')); } placeLoose(this); if (this.zone.def.red) this.red = new RedHour(this); this.past = new Past(this); this.seep = seepHere(this); if (this.seep && back && li.seep) this.seep.done = true; this.pillar = pillarHere(this); this.rift = riftHere(this); if (this.rift && back && li.rift) this.rift = null; if (this.pillar && back && li.pil) this.pillar.l.forEach((p, i) => { p.n = li.pil[i] & 3; if (li.pil[i] & 4) { p.open = true; p.at = -9; } }); this.wake?.leave(); this.wake = wakeHere(this); if (this.wake && back && li.wake) this.wake.done = li.wake; this.bench = this.zone.def.town ? new Bench(this) : null; if (this.past.g || this.past.door) this.after(3, () => this.say(this.past.g ? 'Somebody you know is here, walking about' : 'Somebody you know is through here somewhere. It is on your map', 'good')); { const l = this.loose; if (l.length) { const zn = this.zone; this.after(7, () => { const o = l.find(q => !q.gone); if (this.zone === zn && o) this.say(LOOSE[id][o.i].hint, 'chat'); }); } }
    if (this.twist && !back) for (const [i, k] of this.zone.def.twists.entries()) { const zn = this.zone; this.after(2.2 + i * 2.6, () => this.zone === zn && this.say(TWISTS[k].text, 'chat')); }
    if (this.zone.def.town) { m.life = this.st.maxLife; m.mana = this.st.maxMana; m.flask = [3, 3]; }
    if (deep) this.fall.arrive(); if (this.ch.season || this.bet) arrive(this, back); this.netT = 0;
  }
  load(id, seed) {
    this.zone = makeZone(id, seed, { tide: this.ch.quests.includes('q12'), ch: this.ch }); this.zone.seed = this.zone.def.town ? 0 : seed; this.mobs = new Map(); this.nextAdd = 1000;
    for (const s of this.zone.mobs) this.mobs.set(s.id, makeMob(s, this.zone.def.eff)); this.guards = [...this.mobs.values()].filter(m => m.mods.includes('shielding'));
    forget(this); this.did = this.didBy = null; this.streak = null; this.foe = this.foeT = this.bit = this.style = this.recalled = this.saidT = null; this.served = null; this.bubbles.delete('boss'); this.foeAsked = this.crewAsked = this.looseAsked = false; this.wants = null; this.guest = null; for (const k of this.bubbles.keys()) if (k.startsWith('crew')) this.bubbles.delete(k); this.friend = false; this.mate = null; this.pet = null; this.watch = this.zone.def.watch ? new Watch(this) : null; this.whale = this.zone.def.whale ? new Whale(this) : null; this.voyage = this.zone.def.sail ? new Voyage(this) : null; this.last = null; if (this.zone.def.last) this.last = this.zone.def.gates ? new Gates(this) : this.zone.def.slot ? new Slot(this) : this.zone.def.dine ? new Dine(this) : new Last(this); this.race = this.zone.def.chase ? new Chase(this) : this.zone.def.race ? new Race(this) : null; this.duel = this.zone.def.ring && !this.zone.def.derby && !this.zone.def.ball && !this.zone.def.games && !this.zone.def.golf ? this.zone.def.tug !== undefined ? new Tug(this) : new Duel(this) : null; this.yard = this.zone.def.yard ? new Yard(this) : null; this.under = this.zone.def.cellar ? new Cellar(this) : this.zone.def.hoard ? new Hoard(this) : this.zone.def.under ? new Under(this) : null; shutHatch(this); if (this.boons?.length) { this.boons = []; this.refresh(); } this.boons = []; this.shots = []; this.marks = []; this.fields = []; this.lamps = []; this.hooks = []; this.graves = []; this.traps = []; this.rigs = []; this.pings = []; this.ground = []; this.timers = []; this.claims.clear(); this.brain.fields.clear(); this.bossDead = false; this.event = null; this.synced = false; this.lastK = null;
    this.twist = this.zone.def.twists?.length ? new Twist(this) : null; this.red = null; this.powder = this.zone.def.line ? new Powder(this) : null; this.pike = this.zone.def.pike ? new Pike(this) : null; this.villain = this.zone.def.villain ? new Villain(this) : null; this.giant = this.zone.def.giant ? new Giant(this) : null; this.sketch = this.zone.def.sketch ? new Sketch(this) : null; this.yarn = this.zone.def.yarn ? new Yarn(this) : null; if (!this.yarn) this.telling = null; this.lane = this.zone.def.lane ? new Walk(this) : null; this.house = this.zone.def.house ? new House(this) : null; this.drama = this.zone.def.stage ? new Play(this) : null; this.train = this.zone.def.rail ? new Mail(this) : null; this.bank = this.zone.def.bank ? new Bank(this) : null; this.quilt = this.zone.def.quilt ? new Quilt(this) : null; this.dive = this.zone.def.dive ? new Dive(this, this.dive?.run === this.zone.def.dive.run && !this.dive.over ? this.dive : null) : null; this.held = 1; this.me.slide = null; this.snow = null; this.dress(); this.refresh(); if (this.zone.id === 'quay') { this.zone.finds = homeCats(this.ch); const ch = this.ch; if (!ch.town && ch.salt >= COSTS[0] && !ch.tips.build) { ch.tips.build = 1; this.after(3, () => this.say('Marn at the harbour can build things with that salt', 'good')); } } else if ((this.zone.def.base || id) === this.ch.map && this.zone.finds?.some(f => f.k === 'dig')) this.after(1.5, () => this.say('Your torn map has a cross here. Look at the map', 'good'));
    this.out.dropWhere(m => !/^(t|g!?|lh|wg|i[?!]|tr[-+$]?)$/.test(m[0])); this.seen = new Uint8Array(this.zone.w * this.zone.h); if (this.zone.def.pike || this.zone.def.house || this.zone.def.stage || this.zone.def.rail) this.seen.fill(1); this.derby = this.ball = null;
  }
  // Out of sight for a moment, in a dodge or under a pelt, is not the same as gone.
  get someoneUp() { return !this.me.dead || this.inZone().some(p => !p.dead); }
  targets() {
    const out = []; if (!this.me.dead && this.me.safe <= 0) out.push({ id: this.id, x: this.me.x, y: this.me.y });
    for (const p of this.inZone()) if (!p.dead && p.fresh && !p.tl) out.push(p);
    return out;
  }
  // summoned helpers, everyone's: monsters may go for these instead of you
  decoys() { const out = [...this.minions, ...(this.doubles || [])]; if (this.mate?.up) out.push(this.mate); if (this.watch?.phase === 'fight') out.push(this.watch); for (const p of this.inZone()) if (p.fresh) out.push(...p.minions); return out; }
  /** How many are in it besides one. Whoever is telling a yarn is not in it. */
  /** How many more than one hero the creatures have to reckon with. A helper from the crew counts for less than a friend, and everybody's world must come to the same sum. */
  get others() { const here = this.inZone(); if (this.villain || this.yarn && (this.yarn.teller.me || here.some(p => p.tl))) { const n = here.filter(p => !p.tl).length; return this.yarn?.teller.me ? Math.max(0, n - 1) : n; } let n = this.scratch ? HELPER - 1 : 0; for (const p of here) n += p.sc ? HELPER : 1; return Math.max(0, n); }
  mobMax(m) { return m.base * (1 + .8 * this.others) * (this.villain?.thick ?? 1) * (this.giant ? THICK : 1); }
  // High Water breathes: 0 at low tide, 1 at high. Only for looks and your own mana, so it need not match your friends'.
  get tide() { return this.zone.def.high ? Math.max(0, Math.min(1, .5 - Math.cos(this.time * Math.PI / 19) * .75)) : 0; }
  // The boss's friend comes when half the work is done.
  callFriend() { const d = this.zone.def, b = this.mobs.get(0); if (!d.with || this.friend || !b || b.dead || !b.awake || b.hp > .5) return; this.summon(d.with, b.x + 2.5, b.y + 1, b.lvl, 3); }
  exitOpen() { if (this.yarn) return !!this.zone.exit && this.yarn.ready; return !!this.zone.exit && (this.zone.def.town || this.bossDead || !!this.mobs.get(0)?.dead); }
  // what the interact button would do here
  nearby() {
    if (this.yarn?.teller.me) return null;
    const { me, zone } = this; if (me.dead) return null; if (this.derby) return this.derby.near(); if (this.ball) return this.ball.near(); if (this.games) return this.games.near(); if (this.golf) return this.golf.near();
    if (!this.villain?.mine) for (const p of this.inZone()) if (p.dead && !p.lost && dist(me.x, me.y, p.x, p.y) < 1.8) return { k: 'revive', p, label: `Revive ${p.name}` };
    if (this.served) { if (this.time - this.served.t > 90) this.served = null; else return { k: 'served', label: `Eat what ${this.served.name} made` }; }
    const gun = this.voyage?.near() || this.red?.near() || this.powder?.near() || this.pike?.near() || this.lane?.near() || this.house?.near() || this.drama?.near() || this.train?.near() || this.bank?.near() || this.quilt?.near() || this.dive?.near() || this.past?.near(); if (gun) return gun;
    if (this.snow?.roll) { const q = this.snow.near(); if (q) return q; }
    let by = null, bd = 9; for (const n of zone.npcs) { if (n.k === 'crewsit') continue; const d = dist(me.x, me.y, n.x, n.y) - (n.k === 'cradle' ? .5 : n.k === 'slate' ? -.7 : 0); if (d < 2 && d < bd && !(n.to === 'yard' && zone.def.town && !this.ch.kills)) { bd = d; by = n; } } if (by && zone.def.town && zone.exit && dist(me.x, me.y, zone.exit.x, zone.exit.y) < Math.min(1.8, bd)) by = null; if (by) return by.k === 'slate' && (findNear(this) || sceneNear(this)) || { k: by.k, n: by, label: by.label || by.name };
    for (const c of zone.chests) if (!c.open && dist(me.x, me.y, c.x, c.y) < 1.7 && this.event?.id !== c.id) { const left = c.id === 0 && zone.vault ? zone.vault.filter(i => !this.mobs.get(i)?.dead).length : 0; return left ? { k: 'locked', c, label: `Locked. ${left} keeper${left > 1 ? 's' : ''} left` } : { k: 'chest', c, label: c.cursed ? 'Break the curse' : 'Open chest' }; }
    if (this.watch?.phase === 'rest' && dist(me.x, me.y, this.watch.x, this.watch.y) < 3.2) return { k: 'lamp', label: this.watch.choice ? 'Choose some help' : 'Light the next wave' };
    for (const c of zone.shrines) if (!c.used && dist(me.x, me.y, c.x, c.y) < 1.8) return { k: 'shrine', c, label: SHRINES[c.k].name };
    if (zone.exit && this.exitOpen() && dist(me.x, me.y, zone.exit.x, zone.exit.y) < 1.8) { const d = zone.def; return { k: 'exit', label: d.yarn ? d.yarn.i + 1 < d.yarn.n ? 'Turn the page' : 'The last page' : d.deep || d.base || d.watch || d.whale || d.sail || d.last || d.race || d.ring ? d.slot ? 'Climb out' : 'Return to Lantern Quay' : d.next && zoneDef(d.next) ? `Go to ${zoneDef(d.next).name}` : 'Return to Lantern Quay' }; }
    const found = this.under?.near() || this.snow?.near() || findNear(this) || looseNear(this) || sceneNear(this); if (found) return found;
    if (this.fall?.clear && chooser(this).cards) return { k: 'cards', label: 'Choose a power' };
    if (this.shellAsk) return { k: 'shellask', label: `Play shells with ${this.shellAsk.name}` };
    if (this.asked) return { k: 'trade', label: `Trade with ${this.asked.name}` };
    return sightNear(this) || this.seep?.near() || this.pillar?.near() || this.wake?.near() || null;
  }
  unwrap(at) {
    const ch = this.ch, n = openGift(ch, this.today); if (!n) return; this.zone.npcs = this.zone.npcs.filter(q => q !== at); const lvl = Math.max(2, ch.lvl), list = [{ k: 'salt', n: 40 + lvl * 25 }, { k: 'cur', id: ['turning', 'making', 'chaos'][n % 3], n: 3 }];
    if (n === 7) list.push({ k: 'item', item: makeItem({ lvl, rar: 3 }) }); else if (n % 3 === 2) { const left = Object.keys(RUNES).filter(r => !ch.runes[r]), all = left.length ? left : Object.keys(RUNES); list.push({ k: 'rune', id: all[Math.random() * all.length | 0] }); } else list.push({ k: 'item', item: makeItem({ lvl, rar: 2 }) });
    this.drop(list, at.x, at.y); this.say(n === 7 ? 'The seventh parcel. This one is heavy' : `Parcel ${n} of Lantern Week${n < 7 ? '. The seventh is the good one' : ''}`, 'good'); this.fx.push({ t: 'sfx', k: 'quest' }, { t: 'ring', x: at.x, y: at.y, r: 2, el: 'fire' }, { t: 'save' });
  }
  // An answer goes back down the pier in the same bottle, and what came with the letter is yours.
  writeBack(k) {
    const ch = this.ch, r = reply(ch, this.today, k, allStars(ch) > 0); if (!r) return null; const g = r.gift, lvl = Math.max(2, ch.lvl), l = []; if (g.salt) l.push({ k: 'salt', n: g.salt * (lvl + 6) }); if (g.cur) l.push({ k: 'cur', id: g.cur[0], n: g.cur[1] }); if (g.rune) { const left = Object.keys(RUNES).filter(q => !ch.runes[q]), all = left.length ? left : Object.keys(RUNES); l.push({ k: 'rune', id: all[Math.random() * all.length | 0] }); } if (g.ring) l.push({ k: 'item', item: makeItem({ lvl, rar: 3, unique: 'threadgold' }) });
    if (l.length) this.drop(l, this.me.x + .5, this.me.y - .5); this.dress(); this.fx.push({ t: 'sfx', k: g.ring ? 'unique' : 'quest' }, { t: 'save' }); return r;
  }
  // What the cat leaves on the board, the first time you beat it.
  catGift() { this.drop([{ k: 'item', item: makeItem({ lvl: Math.max(2, this.ch.lvl), rar: 3 }) }], this.me.x + .6, this.me.y + .6); }
  interact(n = this.nearby()) {
    if (n?.k === 'hole') { this.fall?.drop(n.n); return null; } if (n?.k === 'seep') { this.seep?.use(); return null; } if (n?.k === 'pillar') { this.pillar?.use(n.i); return null; } if (n?.k === 'wake') { this.wake?.use(n.i); return null; } if (n?.k === 'red') { this.red?.use(n); return null; } if (n?.k === 'powder') { this.powder?.use(n); return null; } if (n?.k === 'dive') { this.dive?.use(n); return null; } if (n?.k === 'pike') { this.pike?.use(n); return null; } if (n?.k === 'lane') { this.lane?.use(n); return null; } if (n?.k === 'house') { this.house?.use(n); return null; } if (n?.k === 'play') { this.drama?.use(n); return null; } if (n?.k === 'mail') { this.train?.use(n); return null; } if (n?.k === 'bank') { this.bank?.use(n); return null; } if (n?.k === 'quilt') { this.quilt?.use(n); return null; }
    if (!n) return null; if (n.k === 'past') { if (n.what) this.past?.use(n); return null; } if (n.k === 'listen') { this.bench?.start(); return null; } if (n.k === 'derby') { this.derby?.act(); return null; } if (n.k === 'ball') { this.ball?.act(); return null; } if (n.k === 'games' && this.games) { this.games.act(); return null; } if (n.k === 'golf' && this.golf) { this.golf.act(); return null; } if (n.k === 'ladder') { const c = this.zone.def.cellar && this.under; climbOut(this); if (c) { Object.assign(this.me, this.zone.nearestFree(TRAP.x + .4, TRAP.y + 1.3)); if (c.of?.mine) this.fx.push({ t: 'cellarup' }); } return null; } if (n.k === 'under') { this.under?.use(n); return null; } if (n.k === 'scene') { useScene(this, n.s, n.wet, n.take); return null; } if (n.k === 'loose') { useLoose(this, n); return null; } if (n.k === 'snow') { this.snow?.use(n); return null; }
    if (n.k === 'gun') { this.voyage?.fire(n.i); return null; } if (n.k === 'gift') { this.unwrap(n.n); return null; } if (n.k === 'sight') { lookOut(this); return null; } if (n.k === 'crewmate') { joinUp(this, n.n); return null; }
    if (n.k === 'shrine' || n.k === 'chest' && !n.c.cursed) this.job(n.k);
    if (n.k === 'chest' && n.c.cursed) { if (this.event) this.say('One curse at a time', 'bad'); else { this.send(['cu', n.c.id, 1]); this.curse(n.c.id, 1); } }
    else if (n.k === 'shrine') { const s = SHRINES[n.c.k], m = this.me; n.c.used = true; this.say(`${s.name}: ${s.text.toLowerCase()}`, 'good'); this.fx.push({ t: 'sfx', k: 'shrine' }, { t: 'ring', x: n.c.x, y: n.c.y, r: 2.4, el: 'heal' }); if (s.stats) this.buff({ id: 'shrine-' + n.c.k, stats: s.stats, dur: s.dur * (charted(this, 'long') ? 2 : 1) }); else { m.life = this.st.maxLife; m.mana = this.st.maxMana; m.ward = this.st.maxWard; m.flask = [3, 3]; } }
    else if (n.k === 'chest') { n.c.open = true; this.fx.push({ t: 'sfx', k: 'chest' }); if (n.c.line) this.powder?.opened(n.c); const inside = rollLoot({ lvl: this.zone.def.lvl + 1, rank: (n.c.big ? 2 : 1) + (charted(this, 'fat') ? 1 : 0), rarity: this.st.rarity, bonus: this.zone.def.eff?.bonus }); if (!inside.length) inside.push({ k: 'cur', id: 'turning', n: 1 }, { k: 'salt', n: 15 + this.zone.def.lvl * 4 }); /* a chest is never empty */ this.drop(inside, n.c.x, n.c.y);
      const sure = (n.c.id === 0 && this.zone.vault ? 2 : 0) + (charted(this, 'dice') && Math.random() < 1 / 6 ? 1 : 0); for (let i = 0; i < sure; i++) this.drop([{ k: 'item', item: makeItem({ lvl: this.zone.def.lvl + 1, rar: 3 }) }], n.c.x, n.c.y); }
    else if (n.k === 'find') useFind(this, n);
    else if (n.k === 'lamp' && !this.watch.choice) { if (this.owner) this.watch.t = 0; else this.send(['wn', this.watch.wave]); }
    else if (n.k === 'exit' && this.yarn) this.fx.push({ t: 'yarn', k: 'close' }); else if (n.k === 'exit') this.enter(this.zone.def.deep || this.zone.def.jar || this.zone.def.base || this.zone.def.watch || this.zone.def.whale || this.zone.def.sail || this.zone.def.last ? this.zone.def.slot && this.ch.quests.length > 1 ? 'arcade' : 'quay' : this.zone.def.next || 'quay');
    else if (n.k === 'revive') { mug(this.ch, n.p, 'u'); this.send(['r', n.p.id]); helpedUp(this); this.fx.push({ t: 'ring', x: n.p.x, y: n.p.y, r: 2, el: 'heal' }); }
    return n;
  }
  // A cursed chest: three waves, run by the zone owner, then everyone here gets their own share.
  curse(id, wave) {
    const c = this.zone.chests[id]; if (!c || c.open) return; this.event = { id, wave, t: this.time }; this.fx.push({ t: 'sfx', k: 'curse' }, { t: 'ring', x: c.x, y: c.y, r: 5, el: 'storm', heavy: true }); this.say(wave === 1 ? 'The chest was waiting for you' : wave === 3 ? 'The last of them' : 'More are coming', 'bad');
    if (!this.owner) return; const n = 4 + wave * 2 + this.inZone().length * 2, def = this.zone.def, lvl = this.mobs.get(0).lvl - 1; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + wave; this.summon(def.mobs[(i + wave) % Math.min(def.mobs.length, 1 + wave)], c.x + Math.cos(a) * 4.5, c.y + Math.sin(a) * 4.5, lvl, wave === 3 && i < 2 ? 2 : i < wave ? 1 : 0); }
  }
  lifted(id) {
    const c = this.zone.chests[id]; this.event = null; if (!c || c.open) return; c.open = true; this.job('chest'); const lvl = this.mobs.get(0).lvl, bonus = 60 + (this.zone.def.eff?.bonus || 0); this.fx.push({ t: 'sfx', k: 'unique' }); this.say('The curse is broken', 'good');
    this.xp(mobXp(lvl) * 14, lvl); for (const rank of charted(this, 'curse') ? [2, 2, 2, 1] : [2, 2, 1]) this.drop(rollLoot({ lvl, rank, rarity: this.st.rarity, bonus }), c.x, c.y);
  }
  xp(v, lvl) { if (this.fall) return; learnt(this, v); const m = this.me, lines = marksOf(this.ch), ups = gainXp(this.ch, v * xpFactor(this.ch.lvl, lvl) * (1 + (this.st.xpInc || 0) / 100)); if (ups) { tend(this.ch); this.refresh(); m.life = this.st.maxLife; m.mana = this.st.maxMana; this.fx.push({ t: 'level', lvl: this.ch.lvl, x: m.x, y: m.y }); } else if (marksOf(this.ch) > lines) this.fx.push({ t: 'mark', n: marksOf(this.ch), x: m.x, y: m.y }, { t: 'save' }); }
  job(k, type) { if (this.me.dead) return; const d = this.zone.def; for (const j of progress(this.ch, d.base ? d : { ...d, id: this.zone.id }, k, type)) if (j.got >= j.n) { this.say('Bounty done. Collect it at the board in Lantern Quay.', 'good'); this.fx.push({ t: 'sfx', k: 'quest' }, { t: 'save' }); } }
  escape(m) { if (m.dead) return; m.dead = m.gone = true; m.hp = 0; this.fx.push({ t: 'pop', x: m.x, y: m.y, el: 'storm', r: 1 }); if (dist(m.x, m.y, this.me.x, this.me.y) < 25) this.say('The snail got away', 'bad'); }
  recall() { const m = this.me; if (canOnlook(this)) { this.respawn(); return void this.enter('quay'); } if (this.derby || this.ball || this.games || this.golf || this.villain && (this.villain.mine || this.villain.phase === 'end')) return void this.enter('quay'); if (m.dead || m.act || this.zone.def.town) return; m.act = { recall: true, t: 1.5, dur: 1.5 }; this.fx.push({ t: 'sfx', k: 'recall' }); }

  // ---------- you ----------
  practise(sid, by) { if (this.fall || this.duel || this.yard) return; if (SKILLS[sid]?.made) { if (usedOwn(this.ch, sid, by)) { this.say(`${SKILLS[sid].name} has earned a third twist`, 'good'); this.fx.push({ t: 'sfx', k: 'unique' }); } return; } const k = practise(this.ch, sid, by); if (!k) return; this.nums = {}; this.fx.push({ t: 'practice', sid, k }, { t: 'save' }); }
  cast(slot, ax, ay) {
    if (this.derby) return this.derby.tap(); if (this.ball) return this.ball.tap(slot, ax, ay); if (this.games) return this.games.tap(slot, ax, ay); if (this.golf) return this.golf.tap();
    if (this.yarn?.teller.me) return this.yarn.teller.use(slot); if (this.villain?.driving) return this.villain.use(slot, ax, ay); if (this.snow && slot === 0) return !this.me.dead && this.snow.toss(ax, ay);
    const sid = this.body.bar[slot], m = this.me; if (!sid || m.dead || m.act || m.dash || this.zone.def.town && !SKILLS[sid].tags.includes('travel') || this.duel && !this.duel.fighting) return false;
    if ((m.cds[sid] || 0) > 0) return false; this.view = null;
    if (!usable(sid, this.st) && this.body === this.ch && reaches(this.ch, sid)) swapWeapon(this);
    if (!usable(sid, this.st)) { if (this.time - (this.nagT || -9) > 2) { this.nagT = this.time; this.say(SKILLS[sid].tags.includes('melee') ? `${SKILLS[sid].name} needs a melee weapon` : `${SKILLS[sid].name} needs a ranged weapon`, 'bad'); } return false; }
    const n = this.num(sid), sk = n.sk; if (sk.great && this.duel && !this.duel.tug) { this.say('Not in the ring', 'bad'); return false; } if (sk.exec === 'haul' || sk.exec === 'string') { const want = sk.exec === 'haul' ? 1 : 2; if (hooksOf(this, m).length + (this.shots.some(s => s.hook === m) ? 2 : 0) < want) { if (this.time - (this.nagT || -9) > 2) { this.nagT = this.time; this.say(want > 1 ? 'Needs two hooks in the floor' : 'No hooks in the floor. Cast off first', 'bad'); } return false; } }
    const free = rested(this) && !sk.tags.includes('travel'), brim = !free && brims(this, n); if (free); else if (this.st.bloodMagic) { if (m.life <= n.mana + 1) return false; m.life -= n.mana; }
    else { if (m.mana < n.mana) { if (this.time - (this.nagT || -9) > 1.5) { this.nagT = this.time; this.say('Not enough mana', 'bad'); } return false; } m.mana -= n.mana * (brim ? 2 : 1); } kick(this, sk.tags.includes('travel')); this.drama?.cast(sid);
    if (this.bet) used(this, sid, sk.tags.includes('travel')); const a = Math.atan2(ay - m.y, ax - m.x), far = Math.min(sk.range || 99, dist(ax, ay, m.x, m.y));
    ax = m.x + Math.cos(a) * far; ay = m.y + Math.sin(a) * far; m.face = a; if (sk.reel) { const q = reelTo(this, a); ax = q ? q.x : m.x + Math.cos(a) * sk.range; ay = q ? q.y : m.y + Math.sin(a) * sk.range; } m.cds[sid] = n.cd;
    m.act = { sid, t: n.time, dur: n.time, ax, ay, at: n.time * .5, done: false, free: sk.freeMove, rested: free, brim };
    if (sk.exec === 'spin' || sk.exec === 'strafe') this.fire(m.act);
    return true;
  }
  fire(act) {
    const m = this.me; let n = this.num(act.sid); act.done = true; if (n.sk.tags.includes('bell')) n = this.ring(n); if (n.f.wait) { const k = 1 + this.waited(act.sid); n = { ...n, total: n.total * k, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * k])) }; if (k > 1.95) this.fx.push({ t: 'ring', x: m.x, y: m.y, r: 1.1, el: n.el, slow: true }); } (this.lastUse ||= {})[act.sid] = this.time; if (n.sk.tags.includes('travel')) this.dashedAt = this.time; if (n.kn) n = tied(this, n); n = caught(this, stoked(this, act, flown(this, act, roped(this, act, played(this, act, edge(this, minded(this, act, before(this, act, n)))))))); if (this.st.fifth && !n.sk.tags.includes('travel') && (this.nth = (this.nth || 0) + 1) % 5 === 0) this.after(.12, () => { this.fx.push({ t: 'ring', x: m.x, y: m.y, r: 3.4, el: 'cold', heavy: true }, { t: 'sfx', k: 'nova' }); if (n.total) for (const o of this.near(m.x, m.y, 3.4)) this.hit(o, n, { knock: .6, fx: m.x, fy: m.y }); }); const seed = Math.random() * 1e6 | 0; if ((n.f.stand || n.f.trip) && n.total) return void plant(this, act, n, seed);
    const go = (sid = act.sid, x = act.ax, y = act.ay, q = n) => this.play(sid, x, y, q, seed);
    if (this.st.repeat && !n.sk.great && n.sk.tags.includes('spell') && !n.sk.tags.includes('minion') && Math.random() * 100 < this.st.repeat) this.after(.2, () => { if (!this.me.dead) go(); });
    if (!n.total && !n.sk.eff && !n.sk.base) for (const o of this.near(m.x, m.y, 12)) if (o.awake) { this.practise(act.sid, 1); break; }
    go(); if (n.sk.great) this.duet.cast(act.sid, act.ax, act.ay); if (n.f.round) round(this, act, n, seed); afterCast(this, act, n, go); otherSkin(this, act, go); if (n.echo) this.after(Math.min(.28, n.time * .6), () => { if (!this.me.dead) go(); });
  }
  play(sid, x, y, n, seed) { const m = this.me; this.exec(m, sid, x, y, n, true, seed); this.send(['c', sid, R(m.x), R(m.y), R(x), R(y), n.n, R(n.area), ELEMENTS.indexOf(n.el), n.chains, seed, n.pierce, this.waysOf(n), n.v || 0]); }
  waysOf(n) { return WAYS.reduce((v, k, i) => v | (n.f[k] ? 1 << i : 0), 0); }
  waited(sid) { return Math.min(4, this.time - (this.lastUse?.[sid] ?? -9)) / 4; }
  // What a skill leaves burning on the ground. One patch per caster at a time in the same second, so quick skills do not pile them up.
  glow(src, x, y, r, n, own) {
    if (this.time - (src.glowT ?? -9) < .8) return; src.glowT = this.time; const q = { k: 'fire', x, y, r, t: 0, dur: 3, el: n.el }; this.fields.push(q); if (own) for (let i = 1; i <= 6; i++) this.after(i * .48, () => { for (const m of this.near(x, y, r)) this.hit(m, n, { mult: .14 }); });
  }
  // Bells keep time: every fourth ring is a peal, wider and much louder.
  get pealAt() { return Math.max(2, 4 - (this.st.quick || 0)); }
  ring(n) {
    this.beat = (this.beat || 0) + 1; if (this.beat < this.pealAt) return { ...n, beat: this.beat }; this.beat = 0; if (this.near(this.me.x, this.me.y, 8).length) this.past?.deed('bellringer'); const k = 2 * (1 + (this.st.pealMore || 0) / 100);
    return { ...n, peal: true, area: n.area * 1.4, total: n.total * k, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * k])) };
  }
  // The bells you hung answer the one in your hand.
  answer(src, n, own) {
    for (const q of this.lamps) if (q.bell && q.src === src) this.after(.16 + dist(q.x, q.y, src.x, src.y) * .012, () => {
      if (q.t > q.dur) return; const r = q.r * (n.peal ? 1.3 : 1); q.rung = this.time; this.fx.push({ t: 'ring', x: q.x, y: q.y, r, el: q.el, slow: true, brass: true }, { t: 'sfx', k: 'answer', x: q.x, y: q.y });
      if (own) for (const m of this.near(q.x, q.y, r)) this.hit(m, q.n, { mult: n.peal ? 1.5 : 1, fx: q.x, fy: q.y });
    });
  }
  // One skill going off. own = my hits count; otherwise this is a replay of someone else's cast.
  exec(src, sid, ax, ay, n, own, seed) {
    const f = n.f || {}, sk = skillOf(sid, n.v, f.seal); if (sk.three && !n.part) return threeWays(this, src, sid, sk, ax, ay, n, own, seed); const x = src.x, y = src.y, a = Math.atan2(ay - y, ax - x), r = (sk.r || 0) * n.area, el = n.el, rng = new Rng(seed), z = this.zone;
    const bell = sk.tags.includes('bell'); if (sk.made && f.glow && !['arc', 'nova'].includes(sk.exec)) { const d = Math.min(sk.exec === 'drag' || sk.exec === 'proj' ? 3 : sk.range || 5, dist(x, y, ax, ay)); this.after(sk.delay || .12, () => this.glow(src, x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(1.5, r * .8), n, own)); } if (!n.mute) this.fx.push({ t: 'sfx', k: bell && sk.exec !== 'bell' && sk.exec !== 'hush' ? n.peal ? 'peal' : 'toll' + (n.beat || 1) : sk.dig ? 'spade' : sk.under ? 'under' : sk.snd || sk.exec, el, x, y });
    if (bell && sk.exec !== 'hush' && !n.behind) ringsBy(this, src); if (bell && sk.exec !== 'bell' && !n.behind) this.answer(src, n, own); if (n.peal && !n.behind) { this.fx.push({ t: 'ring', x, y, r: Math.max(r, 2.4) * 1.06, el, slow: true, brass: true, heavy: true }); if (own && this.st.pealHeal && sk.exec !== 'bell' && this.near(x, y, r).length) this.me.life = Math.min(this.st.maxLife, this.me.life + this.st.maxLife * this.st.pealHeal / 100); }
    if (f.mirror && !n.behind) this.exec(src, sid, 2 * x - ax, 2 * y - ay, { ...n, behind: true }, own, seed + 1);
    if (f.glow && !n.behind) { const d = Math.min(sk.reach || 9, dist(x, y, ax, ay)); if (sk.exec === 'arc') this.glow(src, x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .6, n, own); else if (sk.exec === 'slam') this.glow(src, x + Math.cos(a) * d, y + Math.sin(a) * d, r * .9, n, own); else if (sk.exec === 'nova' || sk.exec === 'hours') this.glow(src, x, y, r * .75, n, own); }
    const blast = (bx, by, br, opt) => { if (own) crush(this, bx, by, br); if (own) for (const m of this.near(bx, by, br)) this.hit(m, n, { ...opt, fx: bx, fy: by }); };
    if (lateCast(this, sk.exec, src, sk, ax, ay, n, own, r, seed)) return;
    switch (sk.exec) {
      case 'arc': if (sk.dig && !n.behind) dig(this, src, sk, x, y, a, own); if (bell) for (const q of [.45, .72, 1]) this.after(q * .16 - .07, () => this.fx.push({ t: 'slash', x, y, a, r: r * q, arc: sk.arc, el, brass: true })); else this.fx.push({ t: 'slash', x, y, a, r, arc: sk.arc, el }); if (own) crush(this, x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, r * .55); if (own) for (const m of this.near(x, y, r)) if (angDiff(Math.atan2(m.y - y, m.x - x), a) < sk.arc || dist(m.x, m.y, x, y) < .8) this.hit(m, n, f.pull ? { knock: sk.knock, fx: x + Math.cos(a) * 1.5, fy: y + Math.sin(a) * 1.5 } : { knock: sk.knock, fx: x, fy: y }); break; // dragged to just in front of you, where the next one lands
      case 'slam': { const d = Math.min(sk.reach, dist(x, y, ax, ay)), bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d; this.fx.push({ t: 'ring', x: bx, y: by, r, el, heavy: true }); blast(bx, by, r, { knock: sk.knock }); if (sk.x === 'after') this.after(.38, () => { this.fx.push({ t: 'ring', x: bx, y: by, r: r * 1.55, el, slow: true }); if (own) for (const m of this.near(bx, by, r * 1.55)) this.hit(m, n, { mult: .42, fx: bx, fy: by }); }); break; }
      case 'spin': for (let i = 0; i < sk.ticks; i++) this.after(i * (n.time || .7) / sk.ticks, () => { this.fx.push({ t: 'slash', x: src.x, y: src.y, a: i * 1.6, r, arc: 3.1, el }); blast(src.x, src.y, r); }); break;
      case 'leap': case 'dash': case 'blink': this.travel(src, sk, a, dist(x, y, ax, ay), own, () => { if (sk.exec === 'leap') { this.fx.push({ t: 'ring', x: src.x, y: src.y, r, el, heavy: true }); blast(src.x, src.y, r, { knock: .5 }); if (f.glow) this.glow(src, src.x, src.y, r * .9, n, own); } if (f.wake) this.coldWake(src.x, src.y, own); if (own && sk.then) this.buff(sk.then); }); if (f.wake) this.coldWake(x, y, own); break;
      case 'proj': for (const off of fan(n.n, sk.spread || .12 * n.n, seed)) {
        const b = a + off;
        this.shots.push(launch(this, { x, y, vx: Math.cos(b) * sk.speed, vy: Math.sin(b) * sk.speed, life: sk.life, r: sk.size * (sk.size > 1 ? n.area : 1), pierce: n.pierce, el, kind: sk.sprite, own, n, splash: sk.splash && sk.splash * n.area, knock: sk.knock, hitSet: new Set() }, src, n));
      } break;
      case 'castoff': castOff(this, src, sk, a, dist(x, y, ax, ay), n, own, seed); break;
      case 'haul': haulHooks(this, src, sk, n, own); break;
      case 'string': string(this, src, sk, n, own); break;
      case 'net': net(this, src, sk, ax, ay, n, own, r); break;
      case 'longline': longline(this, src, sk, n, own, r); break;
      case 'keg': this.marks.push({ k: 'keg', x: ax, y: ay, sx: x, sy: y, r, t: 0, dur: sk.delay, el }); this.after(sk.delay, () => { this.fx.push({ t: 'boom', x: ax, y: ay, r, el }); blast(ax, ay, r, { knock: .35 }); if (sk.x === 'cluster') for (let i = 0; i < 3; i++) { const b = rng.range(0, 1) + i * 2.09, X = ax + Math.cos(b) * 2.1, Y = ay + Math.sin(b) * 2.1, R2 = r * .62; this.marks.push({ k: 'keg', x: X, y: Y, sx: ax, sy: ay, r: R2, t: 0, dur: .5, el }); this.after(.5, () => { this.fx.push({ t: 'boom', x: X, y: Y, r: R2, el }); if (own) for (const m of this.near(X, Y, R2)) this.hit(m, n, { mult: .42, fx: X, fy: Y }); }); } if (f.glow) this.glow(src, ax, ay, r * .9, n, own); }); break;
      case 'rain': case 'vortex': if (sk.x === 'twins' && !n.twin) { for (const i of [-1, 1]) this.exec(src, sid, ax - Math.sin(a) * i * r * .85, ay + Math.cos(a) * i * r * .85, { ...n, twin: true }, own, seed + i); break; } { const kind = sk.exec; this.fields.push({ k: kind, x: ax, y: ay, r, t: 0, dur: sk.dur, el }); const gap = sk.every / (kind === 'rain' ? thicker(n.n) : 1); for (let i = 0; i * gap < sk.dur - .001; i++) this.after(.2 + i * gap, () => { if (kind === 'rain') this.fx.push({ t: 'barb', ...(sk.made && el !== 'phys' ? { el } : {}), x: ax + rng.range(-r, r) * .7, y: ay + rng.range(-r, r) * .7 }); blast(ax, ay, r, kind === 'vortex' ? { pull: .22, chill: true } : sk.x === 'slow' ? { chill: true } : {}); }); break; }
      case 'chain': { const pts = [[x, y]], seen = new Set(); let cx = x, cy = y;
        for (let i = 0; i <= n.chains; i++) {
          let best = null, bd = 1e9; for (const m of this.near(cx, cy, i ? 4.2 : sk.range)) { if (seen.has(m.id) || !z.sight(cx, cy, m.x, m.y)) continue; const d = dist(m.x, m.y, cx, cy) + (i ? 0 : angDiff(Math.atan2(m.y - y, m.x - x), a) * 4); if (d < bd) { bd = d; best = m; } }
          if (!best || (!i && angDiff(Math.atan2(best.y - y, best.x - x), a) > .9)) break; seen.add(best.id); pts.push([best.x, best.y]); cx = best.x; cy = best.y; if (own) this.hit(best, n, { mult: 1 - i * .07 });
        }
        if (pts.length < 2) pts.push([x + Math.cos(a) * 3.5, y + Math.sin(a) * 3.5]); this.fx.push({ t: 'bolt', pts, el }); if (own) for (const p of pts.slice(1)) crush(this, p[0], p[1], .7); break; }
      case 'hours': for (let i = 0; i < sk.ticks; i++) this.after(i * .34, () => { if (src.dead) return; const q = r * (.5 + .25 * i), X = src.x, Y = src.y; this.fx.push({ t: 'ring', x: X, y: Y, r: q, el, slow: true, brass: true }); if (i) this.fx.push({ t: 'sfx', k: 'answer', x: X, y: Y }); if (own) crush(this, X, Y, q); if (own) for (const m of this.near(X, Y, q)) this.hit(m, n, { fx: X, fy: Y }); }); break;
      case 'bell': { const m = own ? 1 + (this.st.bellMore || 0) / 100 : 1, at = z.nearestFree(ax, ay), mine = this.lamps.filter(o => o.src === src && o.bell); if (mine.length >= sk.max + (own ? this.st.bells || 0 : 3)) mine[0].t = 1e9;
        this.lamps.push({ sid, x: at.x, y: at.y, t: 0, cd: 0, dur: sk.dur, r, sk, src, own, el, bell: true, rung: this.time, n: own ? { ...n, total: n.total * m, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * m])) } : n }); this.fx.push({ t: 'ring', x: at.x, y: at.y, r, el, slow: true, brass: true }); blast(at.x, at.y, r); break; }
      case 'nova': this.fx.push({ t: 'ring', x, y, r, el, slow: true, brass: bell }); if (own) this.after(.15, () => crush(this, x, y, r)); if (own) for (const m of this.near(x, y, r)) this.after(dist(m.x, m.y, x, y) / r * .3, () => { if (!m.dead) this.hit(m, n, { fx: x, fy: y }); }); break;
      case 'summon': this.fx.push({ t: 'ring', x: ax, y: ay, r: 1.8, el }); const lone = sk.x === 'bosun', more = this.st.minions || 0, count = lone ? 1 : sk.count + more; if (own) for (let i = 0; i < count; i++) { const q = z.nearestFree(ax + Math.cos(i * 2.1 + a) * .9, ay + Math.sin(i * 2.1 + a) * .9); this.sailor(q, n, count, i); if (lone) this.minions.at(-1).big = 1 + more / 3; } break;
      case 'drag': { const len = sk.range * n.area, w = sk.width * n.area; this.fx.push({ t: 'streak', x, y, a, len, w: w * .5, el }); if (own) for (let q = .5; q < len; q++) crush(this, x + Math.cos(a) * q, y + Math.sin(a) * q, w / 2); if (own) for (const m of this.near(x, y, len)) { const dx = m.x - x, dy = m.y - y, f = dx * Math.cos(a) + dy * Math.sin(a), s = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (f > 0 && s < w / 2 + m.r && z.sight(x, y, m.x, m.y)) this.hit(m, n, sk.made && !f.pull ? { knock: sk.knock, fx: x, fy: y } : { pull: 6, fx: x, fy: y }); } break; }
      case 'trap': { const mine = this.traps.filter(q => q.src === src); if (mine.length >= sk.max) this.traps.splice(this.traps.indexOf(mine[0]), 1); this.traps.push({ x: ax, y: ay, r, t: 0, dur: sk.dur, n, own, el, src }); break; }
      case 'lamp': { // a lantern stands still and shoots; a little sun drifts and burns
        const sun = !!sk.every, m = own && this.st.lampMore ? 1 + this.st.lampMore / 100 : 1, q = { sid, x: sun && sk.x !== 'there' ? x : ax, y: sun && sk.x !== 'there' ? y : ay, t: 0, cd: .25, dur: sk.dur, r, sk, src, own, el, sun, vx: sun ? Math.cos(a) * sk.speed : 0, vy: sun ? Math.sin(a) * sk.speed : 0, n: m === 1 ? n : { ...n, total: n.total * m, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * m])) }, every: sun ? sk.every : sk.every2 / (1 + (own ? this.st.lampHaste || 0 : 0) / 100) };
        if (!sun) { Object.assign(q, z.nearestFree(ax, ay)); const mine = this.lamps.filter(o => o.src === src && !o.sun && !o.bell && !o.left && !o.twin), mate = mine.at(-1); if (mate && mate.t < TWIN && dist(mate.x, mate.y, q.x, q.y) < 1.2) { q.twin = mate; q.x += .5; q.cd = q.every * .6; } else if (mine.length >= sk.max + (own ? this.st.lamps || 0 : 3)) { mine[0].t = 1e9; for (const o of this.lamps) if (o.twin === mine[0]) o.t = 1e9; } } this.lamps.push(q); this.fx.push({ t: 'ring', x: q.x, y: q.y, r: 1.2, el }); break; }
      case 'wall': { const px = -Math.sin(a), py = Math.cos(a), spots = (sk.x === 'circle' ? [0, 1, 2, 3, 4, 5, 6].map(i => [ax + (i && Math.cos(i * 1.047) * r * 1.4), ay + (i && Math.sin(i * 1.047) * r * 1.4)]) : [-2, -1, 0, 1, 2].map(i => [ax + px * i * r * 1.25, ay + py * i * r * 1.25])).filter(([u, v]) => z.sight(ax, ay, u, v)); for (const [u, v] of spots) this.fields.push({ k: 'fire', x: u, y: v, r, t: 0, dur: sk.dur, el });
        if (own) for (let i = 0; i * sk.every < sk.dur; i++) this.after(.15 + i * sk.every, () => { const seen = new Set(); for (const [u, v] of spots) for (const m of this.near(u, v, r)) if (!seen.has(m)) { seen.add(m); this.hit(m, n); } }); break; }
      // the great ones
      case 'ship': if (sk.x === 'fleet' && !n.twin) { [-1, 0, 1].forEach((i, j) => this.after(j * .22, () => this.exec(src, sid, ax + Math.cos(a) * i * r * 1.1, ay + Math.sin(a) * i * r * 1.1, { ...n, twin: true }, own, seed + i))); break; } this.marks.push({ k: 'ship', x: ax, y: ay, r, t: 0, dur: sk.delay, el, a }); this.after(sk.delay, () => { this.fx.push({ t: 'ring', x: ax, y: ay, r, el, heavy: true }, { t: 'boom', x: ax, y: ay, r: r * .8, el }, { t: 'shake', v: .7 }, { t: 'sfx', k: 'slam', x: ax, y: ay }); this.fields.push({ k: 'wreck', x: ax, y: ay, r, t: 0, dur: 2.6, el, a }); blast(ax, ay, r, { knock: 1.4 }); }); break;
      case 'lance': if (sk.x === 'fan' && !n.twin) { for (const i of [-1, 0, 1]) this.exec(src, sid, x + Math.cos(a + i * .3) * 9, y + Math.sin(a + i * .3) * 9, { ...n, twin: true }, own, seed + i); break; } { const len = sk.range * n.area, wd = sk.width * n.area; this.fields.push({ k: 'lance', x, y, a, len, r: 1, t: 0, dur: .55, el }); this.fx.push({ t: 'streak', x, y, a, len, w: wd * .5, el }, { t: 'shake', v: .4 }); if (own) for (let q = .5; q < len; q++) crush(this, x + Math.cos(a) * q, y + Math.sin(a) * q, wd / 2); if (own) for (const m of this.near(x + Math.cos(a) * len / 2, y + Math.sin(a) * len / 2, len / 2 + wd)) { const dx = m.x - x, dy = m.y - y, fw = dx * Math.cos(a) + dy * Math.sin(a), sd = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (fw > -.6 && fw < len && sd < wd / 2 + m.r) this.after(fw / len * .3, () => this.hit(m, n, { pin: true, fx: x, fy: y })); } break; }
      case 'sweep': { const wide = sk.width * n.area, back = 3, dur = (sk.range + back) / 10; for (let i = 0; i < sk.ticks; i++) this.after(i * .6, () => { const X = src.x, Y = src.y, seen = new Set(); this.fields.push({ k: 'surf', x: X, y: Y, a, back, len: sk.range, w: wide, r: 1.5, t: 0, dur, el }); this.fx.push({ t: 'sfx', k: 'proj', el, x: X, y: Y }, { t: 'shake', v: .25 }); if (own) for (let q = 0; q < dur; q += .07) this.after(q, () => { const f = q * 10 - back, cx = X + Math.cos(a) * f, cy = Y + Math.sin(a) * f; for (const m of this.near(cx, cy, wide / 2 + .8)) { if (seen.has(m)) continue; const dx = m.x - cx, dy = m.y - cy; if (Math.abs(dx * Math.cos(a) + dy * Math.sin(a)) < 1 + m.r && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < wide / 2 + m.r) { seen.add(m); this.hit(m, n, { knock: 1.6, chill: true, fx: m.x - Math.cos(a), fy: m.y - Math.sin(a) }); } } }); }); break; }
      case 'dawn': this.fields.push({ k: 'dawn', x, y, src, r, t: 0, dur: sk.dur, el }); this.fx.push({ t: 'ring', x, y, r, el, slow: true }); for (let i = 1; i * sk.every <= sk.dur; i++) this.after(i * sk.every, () => { if (src.dead) return; if (own) for (const m of this.near(src.x, src.y, r)) this.hit(m, n); const me = this.me; if (!me.dead && dist(me.x, me.y, src.x, src.y) < r) me.life = Math.min(this.st.maxLife, me.life + this.st.maxLife * .035); }); break;
      case 'great': this.fields.push({ k: 'greatbell', x, y, src, r, t: 0, dur: sk.ticks * .85 + .3, el }); for (let i = 0; i < sk.ticks; i++) this.after(.25 + i * .85, () => { if (src.dead) return; this.fx.push({ t: 'ring', x: src.x, y: src.y, r, el, slow: true, brass: true, heavy: true }, { t: 'sfx', k: 'peal', x: src.x, y: src.y }, { t: 'shake', v: .2 }); if (own) for (const m of this.near(src.x, src.y, r)) this.hit(m, n, { knock: .35, fx: src.x, fy: src.y }); }); break;
      case 'buff': this.fx.push({ t: 'ring', x, y, r: 3, el: 'heal' }); if (own || dist(x, y, this.me.x, this.me.y) < sk.r) this.buff(f.long ? { ...sk.buff, dur: sk.buff.dur * 1.67 } : sk.buff); break;
    }
  }
  coldWake(x, y, own) {
    this.fx.push({ t: 'ring', x, y, r: 2.3, el: 'cold', heavy: true }); if (!own) return; const b = this.num(this.body.bar[0] || 'swing'); if (b.total) for (const m of this.near(x, y, 2.3)) this.hit(m, { ...b, f: {}, el: 'cold', dmg: { phys: 0, fire: 0, cold: b.total, storm: 0 } }, { chill: true, knock: .3, fx: x, fy: y });
  }
  travel(src, sk, a, want, own, done) {
    leaveBehind(this, src, own); if (own ? this.st.dropLamp : src.cls === 'lamplighter') leaveLamp(this, src, own, SKILLS.lantern); if (own && this.st.barbs) tear(this);
    if (own && this.st.dashKeg) { const x = src.x, y = src.y, b = this.num(this.body.bar[0] || 'swing'), n = { ...b, echo: 0 }; this.marks.push({ k: 'keg', x, y, sx: x, sy: y, r: 2.4, t: 0, dur: .6, el: 'fire' }); this.after(.6, () => { this.fx.push({ t: 'boom', x, y, r: 2.4, el: 'fire' }); for (const m of this.near(x, y, 2.4)) this.hit(m, n, { mult: 2, knock: .4, fx: x, fy: y }); }); }
    if (sk.cut && own) recut(this, src, sk); if (sk.tie) tieOff(this, src, own); if (sk.lift) offYouGo(this, src, sk); if (sk.puff) backfire(this, src, sk, own); if (sk.pelt) { change(this, src, own); if (sk.x === 'splash') splash(this, src, own); } const max = sk.reel ? clamp(want, 1, 12) : Math.min(sk.range, sk.exec === 'dash' ? sk.range : Math.max(1, want)); let tx = src.x, ty = src.y; const z = this.zone;
    for (let d = .3; d <= max; d += .3) { const nx = src.x + Math.cos(a) * d, ny = src.y + Math.sin(a) * d; if (sk.exec === 'dash' ? !z.free(nx, ny) : [WALL, VOID].includes(z.at(nx, ny))) break; if (z.free(nx, ny)) { tx = nx; ty = ny; } }
    this.fx.push({ t: 'trail', x: src.x, y: src.y, tx, ty, k: sk.under ? 'under' : sk.exec }); if (sk.under) { mound(this, src.x, src.y, src); if (own && sk.x === 'man') raiseHand(this, { x: src.x, y: src.y }, this.num('getup'), { extra: true, dur: 9, max: 3 }); } if (own && sk.exec !== 'blink') for (let q = 0; q <= 1; q += .125) crush(this, src.x + (tx - src.x) * q, src.y + (ty - src.y) * q, .6);
    const dur = sk.exec === 'blink' ? .06 : dist(src.x, src.y, tx, ty) / (sk.exec === 'leap' ? 13 : 17) + .03;
    src.dash = { t: 0, dur, sx: src.x, sy: src.y, tx, ty, leap: sk.exec === 'leap', hide: sk.exec === 'blink', done }; if (own) this.me.safe = Math.max(this.me.safe, dur + .05);
  }
  buff(b) { const m = this.me; m.buffs = m.buffs.filter(q => q.id !== b.id); m.buffs.push({ id: b.id, stats: b.stats, t: b.dur, dur: b.dur, n: b.n }); this.refresh(); if (b.ward) m.ward = Math.min(this.st.maxWard, m.ward + this.st.maxWard * b.ward); }
  sailor(q, n, max, i = 0) { let had = null; while (this.minions.length >= max) had = Math.max(.1, this.minions.shift().cd); // whoever takes over finishes the other one's rest
    this.minions.push({ id: `${this.id}m${this.minionN = (this.minionN || 0) + 1}`, x: q.x, y: q.y, t: SKILLS.drowned.dur, n, cd: had ?? .3 + i * .2, walk: 0, moving: false, left: false, swing: 0, stuck: 0 }); }
  // A plain blast that belongs to no skill, so it cannot crit or set off more of itself.
  blast(x, y, r, v, el, skip) { this.fx.push({ t: 'boom', x, y, r, el }); for (const o of this.near(x, y, r)) if (o !== skip) this.hit(o, { dmg: { phys: 0, fire: 0, cold: 0, storm: 0, [el]: v }, total: v, crit: 0, critMult: 1, el, ailment: 0, bare: true }); }
  near(x, y, r) { const out = []; for (const m of this.mobs.values()) if (!m.dead && Math.abs(m.x - x) < r + m.r && dist(m.x, m.y, x, y) < r + m.r) out.push(m); return out; }
  hit(m, n, { mult = 1, knock = 0, pull = 0, fx, fy, chill, pin } = {}) {
    if (m.dead || !n.total) return; if (this.sealed(m)) { if (this.last?.gates && this.time - (this.dullT ?? -9) > 6) { this.dullT = this.time; this.say(`Iron right through. Hold the ${this.last.want > 1 ? 'marked wheels, all at once' : 'marked wheel'}`, 'bad'); this.fx.push({ t: 'sfx', k: 'clank' }); } return; } if (n.f?.pull && fx !== undefined && !pull) { knock = 0; pull = n.sk.ticks || n.sk.every ? .4 : 1.3; } if (n.f?.sick) m.sick = this.time; if (n.id) m.sid = n.id; const res = m.def.res || {}; let v = 0;
    for (const e of ELEMENTS) v += n.dmg[e] * (1 - (res[e] || 0)) * (m.id ? 1 : wary(this, m, e));
    const st = this.st, crit = !n.bare && (Math.random() * 100 < n.crit || this.sure && !st.noCrit); if (crit) { v *= n.critMult; this.sure = false; m.critT = this.time; }
    if (!n.bare) { let k = 1; if (st.bossDmg && (m.def.boss || m.rar === 2)) k *= 1 + st.bossDmg / 100; if (st.company) k *= 1 + st.company * besides(this) / 100; if (st.firstBlood && m.hp > .9) k *= 1 + st.firstBlood / 100; if (st.farDmg && dist(m.x, m.y, this.me.x, this.me.y) > 5.5) k *= 1 + st.farDmg / 100; if (st.frostbite && m.chill > 0) k *= 1 + st.frostbite / 100; if (st.scorched && m.ign > 0) k *= 1 + st.scorched / 100; if (st.lit && inLight(this, m.x, m.y)) k *= 1 + st.lit / 100; v *= k * landing(this); }
    if (n.kn && !n.bare) v *= hauled(this, m, n, crit);
    if (this.guards?.length && shieldedBy(this, m)) { v *= SHIELDED; if (this.ch.tips && !this.ch.tips.shield) { this.ch.tips.shield = 1; this.say('Shielded. Kill the one in the middle of the ring first'); } } if (m.shock > 0) v *= 1.2; if (m.reel > this.time) v *= HURT; if (n.cull && m.hp < .34) v *= 1 + n.cull / 100;
    if (z0(this) === 'lullaby' && !m.awake) v *= 3; else if (asleep(m)) { v *= SOUNDLY; if (this.ch.tips && !this.ch.tips.nap) { this.ch.tips.nap = 1; this.say('Fast asleep. The first blow counts double', 'good'); } } if (this.whale) v *= this.whale.soften(m); if (this.st.lowDmg && this.me.life < this.st.maxLife / 2) v *= 1 + this.st.lowDmg / 100;
    if (st.cracks && !m.duel && !n.bare && n.sk?.tags.includes('melee')) v *= crack(this, m, st.cracks);
    v *= mult * (.88 + Math.random() * .24); const fin = Math.max(st.finish || 0, crit && !m.duel && m.rar < 3 && n.kn?.finish || 0); if (fin && !m.def.boss && m.hp - v / this.mobMax(m) < fin / 100) v = Math.max(v, m.hp * this.mobMax(m) * 1.01);
    if (n.f?.skip && !n.bare && !m.duel) skips(this, m, v, n); if (this.twist && !m.duel) v = this.twist.struck(m, v, n); iced(this, m, v, n);
    if (crit && st.critBlast && Math.random() * 100 < st.critBlast) { const x = m.x, y = m.y, d = v * .6; this.after(.06, () => this.blast(x, y, 1.9, d, 'fire', m)); }
    if (st.barbs && !m.duel && !n.bare && n.sk?.tags.includes('proj')) lodge(this, m, v, st.barbs, n.el);
    if (m.duel) { const kx = knock || pull ? m.x - fx : 0, ky = knock || pull ? m.y - fy : 0, l = Math.hypot(kx, ky) || 1, d = knock ? knock * 1.6 : -Math.min(pull, Math.max(0, l - 1)); return this.duel.strike(m, v, kx / l * d, ky / l * d, crit, n.el); }
    let f = crit ? 1 : 0; const p = k => Math.random() < (crit ? .5 : .14) * n.ailment * Math.min(1, n.dmg[k] / n.total * 2);
    if (!st.noAil || n.bare) { if (chill || p('cold')) f |= 2; if (n.lights || p('fire')) f |= 4; if (p('storm')) f |= 8; if (n.kn?.all && !n.bare && Math.random() * 100 < n.kn.all) f |= 14; } if (pin) f |= 16;
    if (this.me.life > 0 && n.leech) this.me.life = Math.min(this.st.maxLife, this.me.life + Math.min(v * n.leech / 100, this.st.maxLife * .04));
    this.giant?.took(m, v); dealt(this, m, v); if (m.def.boss && !m.straw) noteHit(this, m, n, v); if (!m.flash || m.flash <= -.14) m.flash = .12; this.fx.push({ t: 'num', x: m.x, y: m.y, v: Math.round(v), crit, el: n.el, id: m.id });
    const kx = knock || pull ? (m.x - fx) : 0, ky = knock || pull ? (m.y - fy) : 0, kl = Math.hypot(kx, ky) || 1, kd = (knock ? knock : -Math.min(pull, Math.max(0, kl - .8))) * (m.def.boss ? 0 : m.rar === 2 ? .4 : 1);
    const px = kx / kl * kd, py = ky / kl * kd;
    if (m.straw) this.yard?.take(m, v, f, n.id && !n.bare ? n.id : 'rest', crit); else if (this.owner) this.applyHit(m, v, f, this.id, px, py);
    else { const c = this.claims.get(m.id) || { d: 0, f: 0, px: 0, py: 0 }; c.d += v; c.f |= f; c.px += px; c.py += py; this.claims.set(m.id, c); m.hp = Math.max(.001, m.hp - v / this.mobMax(m)); }
  }
  reacted(k, x, y, both, by, other, to) { this.send(['rx', R_KEYS.indexOf(k), R(x), R(y), both ? 1 : 0, by, other ?? null, to.slice(0, 3).map(([a, b]) => [R(a), R(b)])]); this.showReact(k, x, y, both, by, other, to); }
  showReact(k, x, y, both, by, other, to = []) {
    const q = REACT[k]; if (!q) return; this.fx.push({ t: 'word', x, y, v: both ? `${q.name}!` : q.name, el: q.el, both }, { t: 'sfx', k: 'boom', x, y }); if (q.r && !q.jumps) this.fx.push({ t: 'ring', x, y, r: q.r, el: 'fire', slow: true }, { t: 'boom', x, y, r: q.r * .6, el: 'cold' }); if (k === 'shatter') this.fx.push({ t: 'ring', x, y, r: 1.5, el: 'cold', heavy: true }); for (const [a, b] of to) this.fx.push({ t: 'bolt', pts: [[x, y], [a, b]], el: 'storm' });
    if (both) { this.fx.push({ t: 'ring', x, y, r: 3, el: q.el, slow: true }); if (by === this.id || other === this.id) { const o = this.peers.get(by === this.id ? other : by); if (this.ch.tips && !this.ch.tips.both) { this.ch.tips.both = 1; this.say(`${q.name} with ${o?.name || 'a friend'}! Two of you together hit more than twice as hard`, 'good'); } } }
  }
  sealed(m) { return m.type === 'sluice' && !!this.last?.shut || !!this.race && !this.race.open && m.id === 0; }
  // Where somebody in this place is, by name of their device, and how many of us are standing in a ring.
  whereIs(id) { return id === this.id ? this.me : this.inZone().find(p => p.id === id) || null; }
  within(x, y, r) { return (!this.me.dead && dist(x, y, this.me.x, this.me.y) < r ? 1 : 0) + this.inZone().filter(p => !p.dead && p.fresh && dist(x, y, p.x, p.y) < r).length; }
  applyHit(m, v, f, by, px = 0, py = 0) { // owner only
    if (m.dead || m.duel || this.sealed(m)) return; if (f === undefined && by === this.id) this.giant?.took(m, v); if (!m.awake && f !== undefined) this.brain.wake(m); if (m.def.boss) unsettle(this, m, v, f, by, !!(px || py));
    if (f & 14 && stir(this, m, v, f, by) && m.dead) return; if (react(this, m, v, f, by) && m.dead) return; const who = m.by ||= {}; if (f & 2) who.chill = by; if (f & 8) who.shock = by; if (f & 4) who.ign = by;
    if (f & 16 && !m.def.boss) m.pin = 3; if (f & 2) m.chill = 2.2; if (f & 8) m.shock = 3; if (f & 4) { m.ign = 3; m.ignD = Math.max(m.ignD * (m.ign > 0 ? 1 : 0), v * .22); m.ignBy = by; }
    if (px || py) this.zone.move(m, clamp(px, -6, 6), clamp(py, -6, 6), .28);
    m.quiet = 0; m.hp -= v / this.mobMax(m); if (m.hp <= 0) this.kill(m, by); else if (m.hpAt !== undefined) cutIn(this, m);
  }
  kill(m, by) { if (m.dead) return; if (m.straw) return void this.yard?.down(m); this.send(['k', m.id, by]); this.onKill(m, by); }
  onKill(m, by) {
    if (m.dead) return; m.dead = true; m.hp = 0; m.deadT = this.time; this.fx.push({ t: 'die', m, x: m.x, y: m.y }); if (this.mate?.up && by !== null) { if (m.def.boss && !m.add) { helped(this); this.mate.bark('won', true); } else if (m.rar === 2 && Math.random() < .4) this.mate.bark('rare'); }
    if (this.giant && m.id === 0) return void this.giant.fell(m); if (this.sketch && m.id === 0) return void this.sketch.fell(m); if (this.yarn && m.id === 0) return void this.yarn.fell(m); if (this.villain) return void this.villain.fell(m); this.red?.fell(m, by); if (by !== null) { this.seep?.fell(m); this.wake?.fell(m); this.pillar?.fell(m); this.rift?.fell(m); } this.quilt?.fell(m); this.dive?.beat(m); this.pike?.fell(m); this.lane?.fell(m); this.house?.fell(m); this.drama?.fell(m, by); this.train?.fell(m); fellIn(this, m); this.twist?.fell(m, by); buried(this, m, by);
    if (m.def.thorn && this.owner && by !== null) this.from(m.type, () => this.after(.25, () => this.attack(['p', R(m.x), R(m.y), R(m.id), 6, 6.283, 4.5, Math.round(m.dmg * .5), m.lvl, 'phys']))); // urchins let go of their spines
    if (m.burst && this.owner) this.from(m.type, () => this.attack(['a', R(m.x), R(m.y), 2.2, 800, Math.round(m.dmg * 1.3), m.lvl, 'fire']));
    if (this.owner && by !== null) { grieve(this, m); if (m.mods.includes('splitting') && !m.add) this.after(.2, () => this.owner && split(this, m)); } if (m.mods.includes('shielding')) this.guards = this.guards.filter(g => g !== m);
    const ch = this.ch, st = this.st, self = this.me;
    if (m.def.boss && !m.add) { this.bossDead = true; tellAll(this); this.grit = null; for (const o of this.mobs.values()) if (o.add && !o.dead && this.owner) this.kill(o, by); }
    if (by === null && m.def.ai === 'bomber') return; if (by !== null) streakKill(this, m);
    if (!self.dead) { if (ch.season && seed(m) && dist(m.x, m.y, self.x, self.y) < 24 && inSeason(ch) && grow(ch, seed(m))) this.fx.push({ t: 'grown' }); if (by === this.id) { ch.kills++; if (this.lamps.some(q => q.own && !q.bell && dist(q.x, q.y, m.x, m.y) < 6.5)) this.past?.deed('lamplighter'); strike(this); cleated(this, m); if (m.sid) this.practise(m.sid, m.def.boss ? 15 : m.rar === 2 ? 5 : m.rar ? 2 : 1); { const x = m.x, y = m.y, max = this.mobMax(m); if (st.spread && m.ign > 0) this.after(.12, () => { this.fx.push({ t: 'ring', x, y, r: 2.4, el: 'fire' }); const v = max * .05; for (const o of this.near(x, y, 2.4)) this.hit(o, { dmg: { phys: 0, fire: v, cold: 0, storm: 0 }, total: v, crit: 0, critMult: 1, el: 'fire', ailment: 0, bare: true, lights: true }); }); if (st.burst) this.after(.07, () => this.blast(x, y, 2.2, max * st.burst / 100, 'cold')); if (m.sick && this.time - m.sick < 1.5) this.after(.09, () => this.blast(x, y, 2, max * .1, 'phys')); if (st.powder) this.after(.1, () => this.blast(x, y, 2.2, max * st.powder / 100, 'fire')); if (z0(this) === 'powder' && !m.def.boss) this.after(.16, () => this.blast(x, y, 2.6, max * .55, 'fire')); if (st.raise && Math.random() * 100 < st.raise) this.after(.3, () => { if (this.body.cls === 'dredger') raiseHand(this, { x, y }, this.num('getup'), { extra: true, dur: 14, max: 5 + (st.minions || 0) }); else this.sailor({ x, y }, this.num('drowned'), SKILLS.drowned.count + 2 + (st.minions || 0)); this.fx.push({ t: 'ring', x, y, r: 1.2, el: 'cold' }); }); }
      if (st.rage) { const n = Math.min(10, (self.buffs.find(b => b.id === 'rage')?.n || 0) + 1); this.buff({ id: 'rage', n, dur: 5, stats: { speed: st.rage * n, move: st.rage * n * .7 } }); } if (st.wardKill) self.ward = Math.min(this.st.maxWard, self.ward + this.st.maxWard * st.wardKill / 100); self.life = Math.min(st.maxLife, self.life + (st.lifeKill || 0)); self.mana = Math.min(st.maxMana, self.mana + (st.manaKill || 0)); } self.flask[0] = Math.min(3, self.flask[0] + [.09, .2, .7, 3][m.rar]); self.flask[1] = Math.min(3, self.flask[1] + [.09, .2, .7, 3][m.rar]); }
    if (!self.dead && !m.add && findWave(ch, m, Math.random())) this.fx.push({ t: 'got', text: 'The ninth wave, in a bottle', cur: 1 }, ...(ch.wave === 1 && !ch.tips?.wave ? [{ t: 'msg', text: 'The bottle is for the tinker\'s bench: give one thing to the sea, once, and see what comes back', tone: 'good' }] : []));
    if (!self.dead && !m.def.part && !m.add) { const n = findPenny(ch, !!m.def.boss, Math.random()); if (n) this.fx.push({ t: 'got', text: n > 1 ? `${n} old pennies` : 'An old penny', cur: 1 }); }
    if (!self.dead) witness(this, m, by === this.id); if (m.def.part) { this.whale?.broke(m); this.voyage?.cut(m); } if (!self.dead && !m.def.part && !m.def.crew && !m.def.secret) { const had = ch.book[m.type] || 0; ch.book[m.type] = had + 1; if (starsOf(m.type, had + 1) > starsOf(m.type, had)) { this.say(had ? `Logbook: ${m.def.name}, ${had + 1} beaten` : `New in the logbook: ${m.def.name}`, 'good'); this.refresh(); } }
    if (m.add && m.rar === 3 && this.zone.def.chart?.includes('T') && by !== null) this.drop(rollLoot({ lvl: m.lvl, rank: 3, rarity: st.rarity, bossLoot: m.def.loot, bonus: this.zone.def.eff?.bonus }), m.x, m.y);
    if (this.fall) { if (!m.add) this.fall.killed(m); return; }
    if (m.def.past) { this.xp(mobXp(m.lvl) * 24, m.lvl); this.past?.won(m); return; }
    if (m.tag) { this.xp(mobXp(m.lvl) * 8, m.lvl); if (m.def.crew) { if (by !== null) crewBeaten(this, m); } else { favourDone(this, m); settle(this, m); pageCaught(this, m); } return; } if (m.add) { if (this.last?.dine && m.def.boss) this.last.beat(m); if (this.watch || this.pike || (this.lane || this.house || this.drama || this.train) && !m.def.boss || (this.red || this.powder || this.bank || this.quilt) && !m.def.boss || this.last?.slot && !m.def.boss || this.voyage && !m.def.arm) { this.xp(mobXp(m.lvl) * .45, m.lvl); if (m.rar === 2 || Math.random() < .05) this.drop(rollLoot({ lvl: m.lvl, rank: m.rar === 2 ? 1 : 0, rarity: st.rarity }), m.x, m.y); } return; } this.job('slay', m.type); if (!self.dead && (m.rar === 2 || m.def.boss)) { maybeMap(this, m); maybeJar(this, m); findKeg(this, m); findPatch(this, m); } if (!self.dead && !m.def.part) { const g = rollGlass(ch, m.lvl, m.def.boss ? 3 : m.rar, Math.random, this.zone.def.deep || 0); if (g) this.drop([{ k: 'glass', g }], m.x, m.y); const sl = rollSlip(this, m); if (sl) this.drop([{ k: 'slip', id: sl }], m.x, m.y); const q = rollCork(ch, m.lvl, m.def.boss ? 3 : m.rar); if (q && !this.fall) this.drop([{ k: 'cork', id: q }], m.x, m.y); } forage(this, m); gainLoads(this, m); if (m.rar === 2) this.job('lead'); if (m.def.boss) this.job('boss');
    if (ch.tips && !ch.tips.gift && ch.kills >= 5) { ch.tips.gift = 1; this.drop([{ k: 'item', item: makeItem({ lvl: 2, rar: 1, base: CLASSES[ch.cls].weapon }) }], m.x, m.y); } // a sure first upgrade
    this.xp(mobXp(m.lvl) * [1, 1.8, 5, 24][m.rar] * (this.zone.def.eff?.xp || 1), m.lvl); if (m.def.treasure) { for (const rank of [2, 2, 2]) this.drop(rollLoot({ lvl: m.lvl, rank, rarity: st.rarity, bonus: 80 }), m.x, m.y); leaveShell(this, m); }
    if (m.mods.includes('gilded')) { this.drop(rollLoot({ lvl: m.lvl, rank: 2, rarity: st.rarity + 60, bonus: 60 }), m.x, m.y); this.drop([{ k: 'salt', n: Math.round(20 + m.lvl * 14) }], m.x, m.y); this.fx.push({ t: 'sfx', k: 'unique' }); }
    if (this.race && m.def.boss) this.race.win(m);
    if (this.zone.def.deep) this.spoils(m);
    if (m.def.whale && !self.dead) { ch.whales = (ch.whales || 0) + 1; this.fx.push({ t: 'sfx', k: 'whalesong' }); for (const rank of [2, 2]) this.drop(rollLoot({ lvl: m.lvl, rank, rarity: st.rarity, bonus: 40 }), m.x, m.y); }
    if (m.def.hoard && (!m.def.whale || ch.whales === 1 && !this.id2 || Math.random() < .4)) this.drop([{ k: 'item', item: makeItem({ lvl: m.lvl, unique: m.def.hoard[Math.random() * m.def.hoard.length | 0], seed: randomSeed() }) }], m.x, m.y);
    if (z0(this) === 'payday' && m.rar < 3) this.drop([{ k: 'salt', n: Math.round((4 + m.lvl * 2.4) * [1, 2, 9][m.rar]) }], m.x, m.y); else this.drop(rollLoot({ lvl: m.lvl, rank: m.rar, rarity: st.rarity, bossLoot: m.rar === 3 ? m.def.loot : null, bonus: this.zone.def.eff?.bonus }), m.x, m.y); if (this.zone.def.jar && m.def.boss && !self.dead) emptied(this, m);
    maybeGuest(this, m); { const q = lawKill(ch, this.zone.id.split('+')[0]); if (q) { this.fx.push({ t: 'got', text: `For the constable: ${q[3].replace(/^./, c => c.toLowerCase())}`, rune: true }, { t: 'save' }); this.say(q[4], 'good'); } } if (m.def.boss && !self.dead) night(ch);
    if (m.def.boss) {
      noteWin(this, m); skyBoss(this, m); overBoss(this); if (this.bet) bossDown(this, m); if (!self.dead) for (const p of this.inZone()) if (p.fresh) mug(ch, p, 'b'); if (this.zone.def.deep) { this.twist?.won(m); const prize = winDaily(ch, this.zone.id, m.lvl); if (prize) { this.drop([{ k: 'item', item: prize }], m.x, m.y); this.say('Today\'s Sounding is done', 'good'); } if (ch.deep <= this.zone.def.deep) { ch.deep = this.zone.def.deep + (charted(this, 'skip') && ch.deep === this.zone.def.deep ? 2 : 1); this.say(`Sounding ${ch.deep} is open`, 'good'); } if (this.zone.def.deep > 4 && Math.random() < (.3 + this.zone.def.deep * .015) * (charted(this, 'tooth') ? 2 : 1)) { ch.teeth = (ch.teeth || 0) + 1; this.say(`You found a black tooth. You have ${ch.teeth}.`, 'good'); this.fx.push({ t: 'sfx', k: 'unique' }); } }
      else if (this.zone.def.high) {
        const n = this.zone.def.high, q = finishHigh(ch, n); if (q || Math.random() < .2) { const all = UNIQUES.filter(u => u.high), left = all.filter(u => !ch.found.includes(u.id)), u = (left.length ? left : all)[Math.random() * (left.length || all.length) | 0]; this.drop([{ k: 'item', item: makeItem({ lvl: m.lvl, unique: u.id, seed: randomSeed() }) }], m.x, m.y); }
        if (q) { this.fx.push({ t: 'quest', q }); this.refresh(); if (n === HIGH.length) this.after(4, () => this.fx.push({ t: 'highend' })); }
      } else { const q = finishQuest(ch, m.type); if (q) { this.fx.push({ t: 'quest', q }); this.refresh(); { const k = SONGBOOK.find(k => SHANTIES[k].need === ch.quests.length); if (k) this.after(6, () => { this.say(`A new shanty: ${SHANTIES[k].name}. It is on the skills page`, 'good'); this.fx.push({ t: 'shanty', k, soft: true }); }); } { const k = { q6: 'act1', q9: 'act2' }[q.id]; if (k) this.after(4, () => this.fx.push({ t: 'story', k })); } if (q.id === 'q12') this.after(4, () => this.fx.push({ t: 'end' })); if (q.id === 'q15') this.after(4, () => this.fx.push({ t: 'end2' })); if (q.id === 'q18') this.after(4, () => this.fx.push({ t: 'end3' })); if (q.id === 'q21') this.after(4, () => this.fx.push({ t: 'end4' })); if (q.id === 'q24') this.after(4, () => this.fx.push({ t: 'end5' })); if (q.id === 'q27') this.after(4, () => this.fx.push({ t: 'end6' })); if (q.id === 'q30') this.after(4, () => this.fx.push({ t: 'end7' })); if (q.id === 'q33') this.after(4, () => this.fx.push({ t: 'end8' })); } }
      this.fx.push({ t: 'save' });
    }
  }
  // What the marks on your chart add to a kill in a Sounding.
  spoils(m) {
    const more = rank => this.drop(rollLoot({ lvl: m.lvl, rank, rarity: this.st.rarity, bonus: this.zone.def.eff?.bonus }), m.x, m.y); if (m.rival) { this.drop([{ k: 'item', item: makeItem({ lvl: m.lvl, rar: 3 }) }], m.x, m.y); this.say('The nameless captain is dead. Again', 'good'); }
    if (m.rar === 2) { if (charted(this, 'spoils')) more(2); if (charted(this, 'teeth') && Math.random() < 1 / 30) { this.ch.teeth = (this.ch.teeth || 0) + 1; this.say(`You found a black tooth. You have ${this.ch.teeth}.`, 'good'); this.fx.push({ t: 'sfx', k: 'unique' }); } }
    if (m.def.boss) { if (charted(this, 'spare')) more(2); if (charted(this, 'maps')) maybeMap(this, m, true); }
  }
  drop(list, x, y) { list.forEach((d, i) => { if (d.k === 'item' && !d.sure) d = { ...d, item: forHands(d.item, this.ch.cls) }; const a = i * 2.4 + Math.random(), q = Math.min(1.9, .4 + i * .16), p = this.zone.nearestFree(x + Math.cos(a) * q, y + Math.sin(a) * q, .2); this.ground.push({ ...d, x: p.x, y: p.y, fx: x, fy: y, t: 0, uid: Math.random(), ...(d.k === 'item' && starred(this.ch, d.item) ? { star: true } : {}) }); if (d.k === 'item' && this.ground.at(-1).star) this.fx.push({ t: 'sfx', k: 'wished' }); else if (d.k === 'item' && d.item.rar >= 2) this.fx.push({ t: 'sfx', k: d.item.rar === 3 ? 'unique' : 'rare' }); }); }
  pickup(g, forced) {
    const ch = this.ch;
    if (g.k === 'item') { if (!forced && g.item.rar < ch.filter && !g.star) return false; if (ch.bag.length >= BAG) { if (this.time - (this.fullT || -9) > 4) { this.fullT = this.time; this.say('Your bag is full', 'bad'); } return false; } ch.bag.push(g.item); if (findUnique(ch, g.item)) this.fx.push({ t: 'found', it: g.item }); this.fx.push({ t: 'got', text: itemName(g.item), rar: g.item.rar, star: g.star, it: g.item }); }
    else if (g.k === 'cur') { ch.cur[g.id] = (ch.cur[g.id] || 0) + g.n; this.fx.push({ t: 'got', text: CURRENCY[g.id].name, cur: true, pic: g.id }); }
    else if (g.k === 'salt') { if (this.today?.salt && !g.dayd) { g.n *= this.today.salt; g.dayd = true; } ch.salt += g.n; this.fx.push({ t: 'got', text: `${g.n} salt`, salt: g.n }); }
    else if (g.k === 'food') gainFood(this, g.id);
    else if (g.k === 'guest') { if (!offerRoom(this, g)) return false; this.fx.push({ t: 'got', text: `${MONSTERS[g.id].name}: will come and see the room`, rune: true }, { t: 'save' }); if (!ch.tips.guest) { ch.tips.guest = 1; this.say('Off to Mrs. Cuttle\'s, at the harbour. Go and find them a room when you are back', 'good'); } }
    else if (g.k === 'cork') { const first = !ch.corks, r = gainCork(ch, g.id); this.fx.push({ t: 'got', text: r ? `${CORKS[g.id].name}${r > 1 ? `, better: ${r} of 3` : ''}. ${corkText(g.id, r)}` : 'A cork you have three of already', rune: true }); if (first) this.say('A cork for your flask. It is in already: drink, and see. You can change it from your bag', 'good'); }
    else if (g.k === 'glass') { const s = gainGlass(ch, g.g); this.fx.push({ t: 'got', text: s ? `${glassName(g.g)}, ground down for ${s} salt` : `Sea glass: ${glassName(g.g)}`, rune: true }); if (!ch.tips.glass) { ch.tips.glass = 1; this.say('Sea glass. Set it in the passive tree and it changes everything round it', 'good'); } }
    else if (g.k === 'slip') { const n = gainSlip(ch, g.id), of = needs(g.id); this.fx.push({ t: 'got', text: `Pawn slip: ${uniqueById[g.id].name}, ${n} of ${of}`, rune: true }, { t: 'save' }); if (!ch.tips.slip) { ch.tips.slip = 1; this.say('A pawn slip. Enough of the same one and the thing on it is yours. They are in your logbook, under Uniques', 'good'); } else if ([...this.peers.values()].some(p => p.fresh && p.pw === g.id && ch.pawn.p !== g.id)) this.say(`${[...this.peers.values()].find(p => p.fresh && p.pw === g.id).name} is looking out for that. You can hand it over from Pawn slips`, 'good'); else if (n === of) this.say(`That is all the slips for ${uniqueById[g.id].name}. Collect it from the logbook, under Uniques`, 'good'); }
    else if (g.k === 'jar') { gainJar(ch, g.id); this.fx.push({ t: 'got', text: `A bottle: ${BOTTLES[g.id].name}`, rune: true }); if (!ch.tips.jar) { ch.tips.jar = 1; this.say('There is a sea in this bottle. Uncork it from the Map, at the harbour', 'good'); } }
    else if (g.k === 'rune') { ch.runes[g.id] = Math.min(10, (ch.runes[g.id] || 0) + 1); this.fx.push({ t: 'got', text: `Rune: ${RUNES[g.id].name}${ch.runes[g.id] > 1 ? ` rank ${ch.runes[g.id]}` : ''}`, rune: true, pic: g.id }); this.refresh(); }
    this.fx.push({ t: 'sfx', k: 'pick' }); g.taken = true; return true;
  }
  drink(i) { const m = this.me; if (m.dead || m.flask[i] < 1) return; m.flask[i]--; const v = (i ? this.st.maxMana : this.st.maxLife) * .5 * (1 + (this.st.flask || 0) / 100); if (i) m.healM = v; else m.heal = v; this.fx.push({ t: 'sfx', k: 'drink' }); toast(this); if (this.bet) drank(this); uncork(this, i); }
  /** Something cut a leap short over water. Nobody can walk out of that, so after a moment you are on the bank. */
  dryLand(dt) { const m = this.me; if (m.dash || m.dead || this.zone.free(m.x, m.y, .06)) { m.wetT = 0; return; } if ((m.wetT = (m.wetT || 0) + dt) < .2 || !plain(this)) return; m.wetT = 0; const q = this.zone.nearestFree(m.x, m.y); m.x = q.x; m.y = q.y; }
  hurt(amount, el, mlvl, canEvade) {
    const m = this.me, s = this.st; if (m.dead || m.safe > 0) return; if (!ELEMENTS.includes(el)) el = 'phys';
    if (canEvade && Math.random() < evadeChance(s, mlvl)) { if (this.time - (this.slipT ?? -9) > .9) { this.slipT = this.time; this.fx.push({ t: 'num', x: m.x, y: m.y, v: 'Evaded', me: true, slip: true }); } if (s.riposte) this.sure = true; return; }
    // The first few levels are gentler while you learn.
    let v = mitigate(amount * (.9 + Math.random() * .2), el, s); if (this.body.lvl < 8) v *= (.44 + this.body.lvl * .07) * (FRAIL[this.ch.cls] && this.body.lvl < 6 ? .62 + this.body.lvl * .06 : 1); v *= 1 - this.learned * .1; v *= skyTake(this); if (this.twist) v = this.twist.taken(v); if (s.sealDr && m.seal) v *= 1 - s.sealDr / 100; if (s.shelter && besides(this)) v *= 1 - s.shelter / 100; v = chalked(this, braced(this, v)); if (s.thick) v *= 1 - Math.min(5, this.near(m.x, m.y, 2.6).reduce((n, o) => n + (o.def.boss ? 3 : 1), 0)) * s.thick / 100; if (s.nearBell && this.lamps.some(q => q.bell && q.own && dist(q.x, q.y, m.x, m.y) < 3.2)) v *= 1 - s.nearBell / 100; if (s.nearLamp && inLight(this, m.x, m.y)) v *= 1 - s.nearLamp / 100; if (s.rooted && m.still > .35) v *= 1 - s.rooted / 100; if (s.sacrifice && this.minions.length) { const o = this.minions[Math.random() * this.minions.length | 0]; o.t -= v * s.sacrifice / 100 / s.maxLife * 40; v *= 1 - s.sacrifice / 100; }
    // A whole pack landing in the same instant should hurt, not erase you: each further heavy blow within .35 s counts for less.
    if (v > s.maxLife * .12) { if (this.time - (m.blowT ?? -9) > .35) { m.blows = 0; m.blowT = this.time; } v *= [1, .5, .3][m.blows++] ?? .2; } m.wardT = 3; m.hurt = .25; this.hurtAt = this.time;
    // And no single blow takes anybody from well to drowned: it leaves a breath to do something about it.
    if (v >= m.life + m.ward && m.life + m.ward >= s.maxLife * .8) v = m.life + m.ward - s.maxLife * .08;
    v = throughBrine(this, v); let spill = v - Math.min(m.ward, v); if (s.surge && spill > 0 && m.ward > 0 && this.time >= (this.surgeT || 0)) { spill *= .4; v = m.ward + spill; surge(this); }
    m.ward = spill > 0 ? 0 : m.ward - v; m.life -= spill; took(this, v); blow(this, v, el); if (v > s.maxLife * .02) { shaken(this); broken(this); } if (this.bet) struck(this); this.fx.push({ t: 'num', x: m.x, y: m.y, v: Math.round(v), me: true, el }, { t: 'sfx', k: 'hurt' });
    if (v > s.maxLife * .2) this.fx.push({ t: 'shake', v: Math.min(1, v / s.maxLife) });
    const thorn = (s.thorns || 0) * (1 + this.body.lvl * .05) + s.maxLife * (s.thornsLife || 0) / 100; if (thorn) for (const o of this.near(m.x, m.y, 1.6).slice(0, 3)) this.hit(o, { dmg: { phys: thorn, fire: 0, cold: 0, storm: 0 }, total: thorn, crit: 0, critMult: 1, el: 'phys', ailment: 0, bare: true });
    this.fell();
  }
  fell() {
    const m = this.me, s = this.st; if (m.life <= 0 && s.undying && this.time >= (this.undyT || 0)) { this.undyT = this.time + 60; m.life = s.maxLife * .34; m.safe = 1.2; this.say('Not yet'); this.fx.push({ t: 'ring', x: m.x, y: m.y, r: 3, el: 'cold', heavy: true }, { t: 'sfx', k: 'nova' }); }
    if (m.life <= 0) this.die();
  }
  // Drown to the same boss again and again and you learn how it hits: a tenth less harm each time, four at most, until it is dead.
  get teacher() { const d = this.zone.def, b = this.mobs.get(0); return !d.fall && !d.deep && !d.race && !d.ring && !d.watch && !d.town && !this.ch.one && b?.def.boss && b.awake && !b.dead ? b : null; }
  get learned() { const b = this.grit && this.teacher; return b && this.grit.k === b.type ? this.grit.n : 0; }
  die() { if (this.giant) return this.giant.down(); if (this.sketch) return this.sketch.down(); if (this.villain) return this.villain.down(); if (this.fall) return this.fall.fell(); if (this.under?.fell) return this.under.fell(); if (this.dive) return this.dive.fell(); const m = this.me, ch = this.ch; if (this.bet) lose(this); noteLoss(this); if (this.teacher) this.grit = { k: this.teacher.type, n: Math.min(4, this.learned + 1) }; m.life = 0; m.dead = true; m.act = m.dash = null; m.buffs = []; if (!this.zone.free(m.x, m.y, .2)) { const q = this.zone.nearestFree(m.x, m.y); m.x = q.x; m.y = q.y; } /* over water, in the middle of a leap: come down somewhere a friend can reach */ this.minions = []; ch.deaths++; wentDown(this); if (this.zone.def.deep) { const k = this.zone.def.deep + this.zone.def.way; (this.beatBy ||= {})[k] = (this.beatBy[k] || 0) + 1; } if (ch.one) { ch.fallen = { at: Date.now(), z: this.zone.def.name }; ch.lost = 0; } else if (ch.lvl > 9) { ch.lost = Math.round(ch.xp * .08); ch.xp -= ch.lost; } else ch.lost = 0; this.grudgeText = takeGrudge(this); this.refresh(); this.fx.push({ t: 'dead' }, { t: 'save' }); }
  respawn(town) { const m = this.me; if (!m.dead || this.ch.fallen) return; if (town && this.fall) return this.fall.end(); if (!town && this.last?.dine && !this.last.fell()) town = true; m.dead = false; forget(this); m.life = this.st.maxLife; m.mana = this.st.maxMana; m.ward = this.st.maxWard; m.flask = [3, 3]; m.safe = 3; if (town) this.enter('quay'); else { m.x = this.zone.spawn.x; m.y = this.zone.spawn.y; if (this.watch?.phase === 'fight') { if (this.owner) this.watch.dim(.15); else this.send(['wd']); } } this.fx.push({ t: 'alive' }); }

  // ---------- monster attacks: everyone draws them, each player checks only themselves ----------
  attack(e) { if (this.villain?.driving) this.villain.sharpen(e); if (this.src) e = [...e, '@' + this.src]; this.send(e); this.onAttack(e); }
  onAttack(e) { const by = e.at(-1); this.from(typeof by === 'string' && by[0] === '@' ? by.slice(1, 30) : null, () => this.struck(e)); }
  struck(e) {
    const [k, ...v] = e, me = this.me;
    if (k === 'm') { const [id, ms, range, dmg, lvl, el] = v, m = this.mobs.get(id); if (!m) return; m.swing = { t: 0, dur: ms / 1000 }; this.fx.push({ t: 'go', m, x: m.x, y: m.y }); this.after(ms / 1000, () => { if (m.dead) return; if (m.tgt === 'lamp' && this.watch) this.watch.hurt(num(dmg)); if (m.tgt === 'mate' || m.tgt === undefined) this.mateHit((x, y) => dist(m.x, m.y, x, y) < range + .15, dmg, false); if (dist(m.x, m.y, me.x, me.y) < range + .15) { this.bit = { id, t: this.time }; this.hurt(num(dmg), el, lvl, true); } }); }
    else if (k === 'p') { const [x, y, a, n, spread, sp, dmg, lvl, el] = v, one = { hits: 0 }; for (let i = 0; i < Math.min(40, n); i++) { const b = a + (n > 1 ? (i / (spread > 6 ? n : n - 1) - .5) * spread : 0); this.shots.push({ x, y, vx: Math.cos(b) * sp, vy: Math.sin(b) * sp, life: 10 / sp + .3, r: .24, foe: true, dmg: num(dmg), lvl, el, kind: 'orb', by: this.src, one }); } this.fx.push({ t: 'sfx', k: 'foe', x, y }); }
    else if (k === 'a') { const [x, y, r, ms, dmg, lvl, el] = v, dur = ms / 1000; this.marks.push({ k: 'circle', x, y, r, t: 0, dur, el, foe: true }); this.after(dur, () => { this.fx.push({ t: 'boom', x, y, r, el, foe: true }); this.mateHit((a, b) => dist(x, y, a, b) < r + .15, dmg); if (this.watch && dist(x, y, this.watch.x, this.watch.y) < r + .5) this.watch.hurt(num(dmg) * .5, .015); if (dist(x, y, me.x, me.y) < r + .15) this.hurt(num(dmg), el, lvl); }); }
    else if (k === 'w') { const [x, y, r, ms, dmg, lvl, el] = v, dur = ms / 1000, core = r * .42; this.marks.push({ k: 'whirl', x, y, r, core, t: 0, dur, el, foe: true }); this.fx.push({ t: 'sfx', k: 'whirl', x, y }); this.after(dur, () => { this.fx.push({ t: 'boom', x, y, r: core, el, foe: true }); this.mateHit((a, b) => dist(x, y, a, b) < core + .1, dmg); if (dist(x, y, me.x, me.y) < core + .1) this.hurt(num(dmg), el, lvl); }); }
    else if (k === 'j') { const [id, x, y] = v, m = this.mobs.get(id); if (!m || m.dead) return; this.fx.push({ t: 'pop', x: m.x, y: m.y, el: m.def.el || 'cold', r: 1 }, { t: 'pop', x, y, el: m.def.el || 'cold', r: 1 }); m.x = m.tx = num(x); m.y = m.ty = num(y); }
    else if (k === 'hc') heardCall(this, v[0], v[1], v[2]); else if (k === 'hb') cutShort(this, v[0]); else if (k === 'ht') toppled(this, v[0]);
    else if (k === 'y') heated(this, v[0], v[1], v[2], v[3]);
    else if (k === 'u') { const [x, y, x2, y2] = v; this.fx.push({ t: 'bolt', pts: [[x, y], [x2, y2]], el: 'heal' }, { t: 'ring', x: x2, y: y2, r: 1.1, el: 'heal' }); }
    else if (k === 'z') { const [safe, ms, dmg, lvl, el] = v, dur = ms / 1000, spots = []; if (!Array.isArray(safe)) return; for (let i = 0; i + 1 < safe.length; i += 2) spots.push({ x: num(safe[i]), y: num(safe[i + 1]) }); if (!this.told && !this.villain?.mine) { this.told = 1; this.say('Stand in the light', 'bad'); } this.marks.push({ k: 'flood', spots, r: 1.7, t: 0, dur, el, foe: true }); this.fx.push({ t: 'sfx', k: 'curse' }); this.after(dur, () => { this.fx.push({ t: 'ring', x: me.x, y: me.y, r: 9, el, heavy: true }, { t: 'sfx', k: 'boom' }); this.mateHit((a, b) => !spots.some(s => dist(s.x, s.y, a, b) < 1.8), dmg); if (!spots.some(s => dist(s.x, s.y, me.x, me.y) < 1.8)) this.hurt(num(dmg), el, lvl); }); }
    else if (k === 'gs') { const [who, ms, dmg, lvl, el] = v, dur = Math.max(.3, Math.min(9, num(ms) / 1000)), o = this.whereIs(who); if (!o) return; const all = this.within(o.x, o.y, 99), q = { k: 'share', who, x: o.x, y: o.y, r: SHARE, t: 0, dur, el, all, foe: true }; if (!this.toldShare) { this.toldShare = 1; this.say(who === this.id ? 'It is too much for one. Let the others stand with you' : 'It is too much for one. Go and stand with them', 'bad'); } this.marks.push(q); this.fx.push({ t: 'sfx', k: 'curse' }); this.after(dur, () => { const p = this.whereIs(who); if (p) { q.x = p.x; q.y = p.y; } this.fx.push({ t: 'boom', x: q.x, y: q.y, r: SHARE, el, foe: true }); const n = Math.max(1, this.within(q.x, q.y, SHARE + .15)); if (dist(q.x, q.y, me.x, me.y) < SHARE + .15) this.hurt(num(dmg) / n, el, lvl); }); }
    else if (k === 'gp') { const [ms, dmg, lvl, el] = v, dur = Math.max(.3, Math.min(9, num(ms) / 1000)), l = [...(me.dead ? [] : [{ id: this.id, x: me.x, y: me.y }]), ...this.inZone().filter(p => !p.dead && p.fresh)]; if (!this.toldPart) { this.toldPart = 1; this.say('Everybody has one. Get away from each other', 'bad'); } this.fx.push({ t: 'sfx', k: 'curse' }); for (const o of l) { const q = { k: 'part', who: o.id, x: o.x, y: o.y, r: PART, t: 0, dur, el, foe: true }; this.marks.push(q); this.after(dur, () => { const p = this.whereIs(o.id); if (p) { q.x = p.x; q.y = p.y; } this.fx.push({ t: 'boom', x: q.x, y: q.y, r: PART * .8, el, foe: true }); if (dist(q.x, q.y, me.x, me.y) < PART) this.hurt(num(dmg) * (o.id === this.id ? .3 : 1), el, lvl); }); } }
    else if (k === 'b') { const [x, y, a, len, wd, ms, dmg, lvl, el] = v, dur = ms / 1000; this.marks.push({ k: 'strip', x, y, a, len, w: wd, t: 0, dur, el, foe: true }); this.after(dur, () => {
      const on = (px, py, more = 0) => { const dx = px - x, dy = py - y, f = dx * Math.cos(a) + dy * Math.sin(a), s = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); return f > -.4 && f < len + .3 + more && s < wd / 2 + .15 + more; }; this.fx.push({ t: 'streak', x, y, a, len, w: wd, el });
      this.mateHit((px, py) => on(px, py), dmg); if (this.watch && on(this.watch.x, this.watch.y, .4)) this.watch.hurt(num(dmg) * .35, .008); if (on(me.x, me.y)) this.hurt(num(dmg), el, lvl); }); }
  }
  summon(type, x, y, lvl, rar = 0, tag) { const id = this.nextAdd++, e = ['s', id, type, R(x), R(y), lvl, rar]; if (tag) e.push(tag); this.send(e); this.addMob(e); }
  addMob([, id, type, x, y, lvl, rar, tag]) { if (this.mobs.has(id) || !MONSTERS[type]) return; const p = this.zone.nearestFree(x, y), boss = MONSTERS[type].boss && rar === 3, m = makeMob({ id, type, x: p.x, y: p.y, lvl, rar: rar === 1 || rar === 2 || boss ? rar : 0, add: true, mods: readTag(tag)?.mods, nm: readTag(tag)?.nm || (rar === 2 ? MONSTERS[type].hunter ? MONSTERS[type].name : (this.zone.def.red ? 'Reddened ' : this.zone.def.line ? 'Unburied ' : this.zone.def.pike ? 'Hurried ' : this.zone.def.stage ? 'Stagestruck ' : this.zone.def.rail ? 'Ticketless ' : this.zone.def.house ? 'Dusty ' : this.zone.def.lane ? 'Hungry ' : 'Cursed ') + MONSTERS[type].name.toLowerCase() : '') }, this.zone.def.eff); m.awake = !tag; m.roused = true; m.st = tag ? 0 : 1; if (tag) { m.tag = tag; m.fed = readTag(tag).n; m.base *= .9 + m.fed * .2; } if (type === 'loosepage') { dressPage(this, m); if (m.dead) return; } if (boss) { if (this.zone.def.with === type) { this.friend = true; this.say(`${MONSTERS[type].name} has come to help`, 'bad'); this.fx.push({ t: 'sfx', k: 'curse' }, { t: 'ring', x: p.x, y: p.y, r: 4, el: 'cold', heavy: true }); } m.base *= .55; m.cds = Object.fromEntries(m.def.moves.map((k, i) => [k, 2 + i * 2])); } this.pike?.born(m); this.mobs.set(id, m); this.nextAdd = Math.max(this.nextAdd, id + 1); this.fx.push({ t: 'ring', x: p.x, y: p.y, r: 1, el: 'cold' }); }

  // ---------- party ----------
  // The giver keeps hold of the item until the other side says it arrived.
  give(p, item, key) {
    const ch = this.ch, i = ch.bag.indexOf(item); if (i < 0 || item.lock || item.h || !p.fresh) return false;
    ch.bag.splice(i, 1); this.gifts.set(item.id, { item, name: p.name, t: this.time }); this.send(['g', p.id, item, key]); return true;
  }
  giveSalt(p, salt, key) { const id = 'salt' + Math.random().toString(36).slice(2, 10); this.ch.salt -= salt; this.gifts.set(id, { salt, name: p.name, t: this.time }); this.send(['g', p.id, { id, salt }, key]); }
  /** A slip for something they are after. Only one at a time, and only if you have it. */
  giveSlip(p, id) { if (!p?.fresh || isLent(this.ch) || !dropSlip(this.ch, id)) return false; const k = 'slip' + Math.random().toString(36).slice(2, 10); this.gifts.set(k, { slip: id, name: p.name, t: this.time }); this.send(['g', p.id, { id: k, slip: id }]); this.fx.push({ t: 'save' }); return true; }
  takeBack(g) { if (g.slip) gainSlip(this.ch, g.slip); else if (g.salt) this.ch.salt += g.salt; else this.ch.bag.push(g.item); }
  // ask someone to trade, or sit down at the table they have set
  startTrade(p) { if (!p || !p.fresh) return false; if (isLent(this.ch)) { this.say(LENT_WORDS, 'chat'); return false; } if (this.trade?.id === p.id) return true; this.endTrade(); const q = this.asked?.id === p.id ? this.asked : null; this.asked = null; this.trade = new Trade(this, p); if (q) this.trade.heard(q.rev, q.items, q.salt); this.trade.say(); return true; }
  endTrade(why) { const t = this.trade; if (!t) return; this.trade = null; this.send(['tr-', t.id]); if (why) this.say(why, 'bad'); this.fx.push({ t: 'party' }); }
  look(p) { this.looks.set(p.id, {}); this.send(['i?', p.id]); }
  ping(x, y) { this.pings = this.pings.filter(q => q.name !== 'You').concat({ x, y, t: 0, name: 'You' }); this.send(['pi', R(x), R(y)]); this.fx.push({ t: 'sfx', k: 'ping' }); }
  returnGifts() { this.endTrade(); for (const g of this.gifts.values()) this.takeBack(g); this.gifts.clear(); }
  stepParty(dt) {
    stepTable(this);
    for (const [id, b] of this.bubbles) if (this.time - b.t > 4) this.bubbles.delete(id);
    for (const q of this.pings) q.t += dt; if (this.pings.some(q => q.t > 8)) this.pings = this.pings.filter(q => q.t <= 8);
    for (const [id, g] of this.gifts) if (this.time - g.t > 7) { this.gifts.delete(id); this.takeBack(g); this.say(`${giftName(g)} came back. ${g.name} could not be reached.`, 'bad'); this.fx.push({ t: 'save' }, { t: 'party' }); }
    const t = this.trade, q = t && this.peers.get(t.id); if (t && !q?.fresh) this.endTrade(`${t.name} left the table`); else if (t && this.time - t.t > 3) { t.t = this.time; t.say(); if (t.ok) this.send(['tr+', t.id, t.rev, t.theirRev]); } // said again now and then, in case it was lost
    if (this.asked && (this.time - this.asked.t > 20 || !this.peers.get(this.asked.id)?.fresh)) this.asked = null;
  }
  hearTrade(p, m) {
    const k = m[0], t = this.trade?.id === p.id ? this.trade : null, rev = num(m[2]);
    if (k === 'tr' && isLent(this.ch)) return; if (k === 'tr') { if (!t) { if (!this.asked || this.asked.id !== p.id) { this.say(`${p.name} wants to trade`, 'good'); this.fx.push({ t: 'sfx', k: 'ping' }); } this.asked = { id: p.id, name: p.name, rev, items: m[3], salt: m[4], t: this.time }; } else if (rev > t.theirRev) { const first = !t.theirRev; t.heard(rev, m[3], m[4]); this.fx.push({ t: 'party' }); if (first) t.say(); } }
    else if (k === 'tr+') { if (t && rev === t.theirRev && m[3] === t.rev && !t.theirOk) { t.theirOk = true; if (!t.settle()) this.fx.push({ t: 'party' }); } }
    else if (k === 'tr$') this.lateDeal(p, m[2]);
    else if (k === 'tr-') { if (this.asked?.id === p.id) this.asked = null; if (t) { this.trade = null; this.say(`${p.name} left the table`, 'bad'); this.fx.push({ t: 'party' }); } }
  }
  // They have settled, so they saw us agree. If we have not heard their yes yet, this is it.
  lateDeal(p, key) { if (this.settled && this.settled.key === key && this.settled.id === p.id) return true; const t = this.trade; if (t?.id === p.id && t.ok && t.key === key) { t.theirOk = true; return t.settle(); } return false; }
  hearParty(p, m) {
    const ch = this.ch, k = m[0], mine = m[1] === this.id;
    if (k === 'sv') { if (mine) this.fx.push({ t: 'shove', p: { id: p.id, name: p.name }, m: m.slice(2) }); return; } if (k === 'rb') { if (mine) this.fx.push({ t: 'book', p: { id: p.id, name: p.name, cls: p.cls, lvl: p.lvl, wep: p.wep }, m: m.slice(2) }); return; }
    if (k === 'lh' || k === 'wg') { if (mine) this.fx.push({ t: 'pal', p: { id: p.id, name: p.name, cls: p.cls }, m: m.slice() }); return; }
    if (k === 'lk') { this.fx.push({ t: 'luck', p: { id: p.id, name: p.name }, m }); return; }
    if (k === 'ev') { if (mine || m[1] === '*') this.fx.push({ t: 'evening', p: { id: p.id, name: p.name }, m: m.slice(2) }); return; }
    if (k === 'wc') { if (mine || m[1] === '*') this.fx.push({ t: 'wet', p: { id: p.id, name: p.name, cls: p.cls }, m: m.slice(2) }); return; }
    if (k === 'qz') { if (mine || m[1] === '*') this.fx.push({ t: 'quiz', p: { id: p.id, name: p.name }, m: m.slice(2) }); return; }
    if (k === 'au') { if (mine || m[1] === '*') this.fx.push({ t: 'sale', p: { id: p.id, name: p.name }, m: m.slice(2) }); return; }
    if (k === 'fu') { if (mine || m[1] === '*') this.fx.push({ t: 'fuse', p: { id: p.id, name: p.name }, m: m.slice(2) }); return; }
    if (k === 'dc') { if (mine || m[1] === '*') this.fx.push({ t: 'dice', p: { id: p.id, name: p.name, cls: p.cls }, m: m.slice(2) }); return; }
    if (k === 'pi') { if (p.zone === this.zone.id && p.zs === this.zone.seed) { this.pings = this.pings.filter(q => q.name !== p.name).concat({ x: num(m[1]), y: num(m[2]), t: 0, name: p.name }); this.fx.push({ t: 'sfx', k: 'ping' }); } }
    else if (k[0] === 't') { if (mine) this.hearTrade(p, m); }
    else if (k === 'sh' || k === 'sh?' || k === 'sh-') { if (mine) hearShells(this, p, m); }
    else if (k === 'g' && mine && m[2]?.slip) { const id = m[2].slip, n = typeof id === 'string' && !isLent(ch) ? gainSlip(ch, id) : 0; this.send(['g!', p.id, m[2].id, n ? 1 : 0]); if (n) { this.say(`${p.name} gave you a pawn slip for ${uniqueById[id].name}, ${n} of ${needs(id)}`, 'good'); this.fx.push({ t: 'sfx', k: 'rare' }, { t: 'save' }, { t: 'party' }); } }
    else if (k === 'g' && mine && m[2]?.salt) { const v = Math.max(0, Math.min(1e9, Math.floor(num(m[2].salt)))), yes = !m[3] || this.lateDeal(p, m[3]); this.send(['g!', p.id, m[2].id, yes ? 1 : 0]); if (yes) { ch.salt += v; this.say(`${p.name} gave you ${v.toLocaleString('en')} salt`, 'good'); this.fx.push({ t: 'save' }, { t: 'party' }); } }
    else if (k === 'g' && mine && m[3] && !this.lateDeal(p, m[3])) this.send(['g!', p.id, m[2]?.id, 0]); // part of a deal we are not in
    else if (k === 'g' && mine) { const it = safeItem(m[2]), full = ch.bag.length >= BAG; this.send(['g!', p.id, m[2]?.id, it && !full ? 1 : 0]); if (it && !full) { ch.bag.push(it); this.say(`${p.name} gave you ${itemName(it)}`, 'good'); this.fx.push({ t: 'sfx', k: 'rare' }, { t: 'save' }, { t: 'party' }); } else if (full) this.say(`${p.name} tried to give you something, but your bag is full`, 'bad'); }
    else if (k === 'g!' && mine) { const g = this.gifts.get(m[2]); if (!g) return; this.gifts.delete(m[2]); if (m[3]) this.say(`${g.name} has your ${giftName(g)}`, 'good'); else { this.takeBack(g); this.say(`${giftName(g)} came back from ${g.name}`, 'bad'); } this.fx.push({ t: 'save' }, { t: 'party' }); }
    else if (k === 'i?' && mine) { for (const s in ch.gear) if (ch.gear[s]) this.send(['i!', p.id, s, ch.gear[s]]); }
    else if (k === 'i!' && mine) { const l = this.looks.get(p.id), it = safeItem(m[3]); if (l && it && /^[a-z]+\d?$/.test(m[2])) { l[m[2]] = it; this.fx.push({ t: 'party' }); } }
  }

  // ---------- time ----------
  tick(dt) {
    dt = Math.min(dt, .25); this.netT -= dt; if (this.netT <= 0) { this.netT = NET; this.receive(); this.publish(); } dt = breath(this, dt); stepSongs(this, dt); turning(this); this.scribe?.step(dt);
    while (dt > 0) { const s = Math.min(dt, .034); this.step(s); dt -= s; }
  }
  step(dt) {
    this.time += dt; const m = this.me, s = this.st, z = this.zone; this.ch.played += dt; m.safe -= dt; m.hurt -= dt;
    for (const k in m.cds) if (m.cds[k] > 0) m.cds[k] -= dt;
    if (!m.dead) {
      m.mana = Math.min(s.maxMana, m.mana + s.manaReg * (this.tide > .5 ? 2 : 1) * dt); m.life = Math.min(s.maxLife, m.life + s.lifeReg * dt);
      if (m.heal > 0) { const v = Math.min(m.heal, s.maxLife * .5 * dt / .8); m.heal -= v; m.life = Math.min(s.maxLife, m.life + v); } if (m.healM > 0) { const v = Math.min(m.healM, s.maxMana * .5 * dt / .8); m.healM -= v; m.mana = Math.min(s.maxMana, m.mana + v); }
      m.wardT -= dt; if (m.wardT <= 0) m.ward = Math.min(s.maxWard, m.ward + s.maxWard * .3 * dt);
      let lost = false; for (const b of m.buffs) { b.t -= dt; if (b.t <= 0) lost = true; } if (lost) { m.buffs = m.buffs.filter(b => b.t > 0); this.refresh(); }
      if (m.act) { const a = m.act; a.t -= dt; if (a.recall) { if (m.moving) m.act = null; else if (a.t <= 0) { m.act = null; this.enter('quay'); return; } } else { if (!a.done && a.t <= a.dur - a.at) this.fire(a); if (a.t <= 0) m.act = null; } }
      m.moving = false;
      if (this.yarn?.teller.me) this.yarn.teller.fly(dt); else if (!m.dash && z.def.jar === 'ice') skid(this, dt); else if (!m.dash && this.dive) this.dive.swim(dt); else if (!m.dash && !this.derby && !this.ball && !this.games && !this.golf) { let l = Math.hypot(m.mx, m.my); if (l > .12) { l = Math.max(1, l); const v = s.moveT * rideSpeed(this) * (m.act && !m.act.free ? .45 : 1) * dt; m.side = z.slip(m, m.mx / l * v, m.my / l * v, m.side); m.moving = true; m.walk += v; if (!m.act || m.act.free) m.face = Math.atan2(m.my, m.mx); } }
      for (const g of this.ground) if (!g.taken && g.t > .45 && !this.leaves?.(g) && dist(g.x, g.y, m.x, m.y) < (g.k === 'item' ? 1 : 2.1)) this.pickup(g);
    }
    stepMeal(this, dt); stepRide(this, dt); m.still = m.moving || m.dash ? 0 : (m.still || 0) + dt; this.dash(m, dt);
    for (const g of this.ground) g.t += dt; if (this.ground.some(g => g.taken || g.t > 240)) this.ground = this.ground.filter(g => !g.taken && g.t <= 240);
    for (const p of this.peers.values()) { if (p.zone !== z.id) continue; if (p.dash) this.dash(p, dt); else { const ox = p.x, oy = p.y, k = Math.min(1, dt * 11); if (dist(p.x, p.y, p.tx, p.ty) > 5) { p.x = p.tx; p.y = p.ty; } else { p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; } const v = dist(ox, oy, p.x, p.y); p.moving = v > dt * .5; p.walk += v; } if (p.act) { p.act.t -= dt; if (p.act.t <= 0) p.act = null; } }
    if (this.under) { this.under.step(dt); if (this.zone !== z) return; } if (this.streak) stepStreak(this, dt); this.race?.step(dt); this.seep?.step(dt); this.wake?.step(dt); this.pillar?.step(dt); this.rift?.step(dt); this.dryLand(dt); this.duel?.step(dt); this.villain?.step(dt); this.giant?.step(dt); this.sketch?.step(dt); this.yarn?.step(dt); this.yard?.step(dt); this.past?.step(dt); this.bench?.step(); this.derby?.step(dt); this.ball?.step(dt); this.games?.step(dt); this.golf?.step(dt); if (z.scenes?.length) stepScenes(this, dt); if (this.loose?.length) stepLoose(this, dt); this.snow?.step(dt); if (z.quick) stepQuick(this); if (this.owner && !z.def.town && !this.duel && !this.yard) { this.brain.step(dt); this.callFriend(); const e = this.event; if (e && this.time - e.t > 1.2 && ![...this.mobs.values()].some(m => m.add && !m.dead)) { if (e.wave < 3) { this.send(['cu', e.id, e.wave + 1]); this.curse(e.id, e.wave + 1); } else { this.send(['cd', e.id]); this.lifted(e.id); } } }
    for (const o of this.mobs.values()) { if (o.dead) continue; if (o.habit === 'lurk' && o.awake && !o.rose) { o.rose = true; if (dist(o.x, o.y, m.x, m.y) < 14) this.fx.push({ t: 'rise', x: o.x, y: o.y }); } o.flash -= dt; if (o.swing) { o.swing.t += dt; if (o.swing.t > o.swing.dur + .15) o.swing = null; } if (!this.owner) { const ox = o.x, k = Math.min(1, dt * 11); if (dist(o.x, o.y, o.tx, o.ty) > 4) { o.x = o.tx; o.y = o.ty; } o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; } if (o.st === 1) o.walk += dt * o.spd; }
    for (let i = 0; i < this.timers.length; i++) { const t = this.timers[i]; if (t.at <= this.time) { this.timers.splice(i--, 1); t.fn(); if (this.zone !== z) return; } }
    for (const k of this.marks) { k.t += dt; if (k.k === 'whirl' && !m.dead && !m.dash && m.safe <= 0) { const q = dist(k.x, k.y, m.x, m.y); if (q < k.r && q > .3) z.move(m, (k.x - m.x) / q * 2.1 * dt, (k.y - m.y) / q * 2.1 * dt); } } this.marks = this.marks.filter(k => k.t < k.dur); for (const f of this.fields) { f.t += dt; if (f.src) { f.x = f.src.x; f.y = f.src.y; } } stepLate(this, dt); stepGraves(this, dt); stepSkins(this, dt); stepSkin(this); stepCards(this, dt); stepSteam(this, dt); stepRope(this, dt); stepKite(this, dt); stepBack(this, dt); stepForty(this, dt); stepLaws(this, dt); stepCorks(this, dt); if (this.zone !== z) return; this.fields = this.fields.filter(f => f.t < f.dur);
    if (s.moonpull && !m.dead && (this.moonT = (this.moonT || 0) - dt) <= 0) { const near = this.near(m.x, m.y, 7).filter(o => o.awake); this.moonT = near.length ? 4 : .3; if (near.length) { this.fx.push({ t: 'ring', x: m.x, y: m.y, r: 7, el: 'cold', slow: true }); const n = { dmg: { phys: 0, fire: 0, cold: 5 + this.body.lvl, storm: 0 }, total: 5 + this.body.lvl, crit: 0, critMult: 1, el: 'cold', ailment: 0, bare: true }; for (const o of near) this.hit(o, n, { pull: 5, chill: true, fx: m.x, fy: m.y }); } }
    this.stepParty(dt); stepView(this, dt); stepCrew(this); stepBand(this); stepSky(this, dt); if (this.bet) watchBet(this, dt); this.flyShots(dt); this.stepMinions(dt); this.stepMate(dt); stepStrays(this, dt); if ((this.featT = (this.featT ?? 2) - dt) < 0) { this.featT = 3; checkFeats(this); checkBingo(this); if (this.ch.season) for (const g of checkGoals(this.ch)) this.fx.push({ t: 'goal', g }); } if (this.ch.grudge) stepGrudge(this); if (this.ch.sketch || this.wants) stepPage(this, dt); this.watch?.step(dt); this.fall?.step(dt); this.whale?.step(dt); this.voyage?.step(dt); this.last?.step(dt); if (this.zone !== z) return; this.twist?.step(dt); this.red?.step(dt); this.powder?.step(dt); this.pike?.step(dt); this.dive?.step(dt); this.lane?.step(dt); this.house?.step(dt); this.drama?.step(dt); this.train?.step(dt); this.bank?.step(dt); this.quilt?.step(dt); this.stepTraps(dt); stepRigs(this, dt); stepHooks(this, dt); this.stepLamps(dt); stepFinds(this); this.reveal();
  }
  // The hired hand comes along only when no friend is here.
  stepMate(dt) {
    const now = this.guest || this.ch.mate.now, k = now === 'coat' && !this.ch.coat || now === 'tub' && !this.ch.tub || now === 'lodger' && !handOf('lodger', this.ch) ? null : now, alone = !this.inZone().length && !this.duel && !this.yard && !this.derby && !this.ball && !this.games && !this.golf && !this.fall; if (this.mate && (!k || !alone || this.mate.k !== k)) { if (k && !alone && !this.duel && !this.derby && !this.ball && !this.games && !this.golf) this.say(`${this.mate.def.name} waits at the quay. You have company.`); this.mate = null; }
    if (k && alone && !this.mate && !this.me.dead && this.time - this.enteredAt > .3) { this.mate = new Mate(this, k); this.fx.push({ t: 'ring', x: this.mate.x, y: this.mate.y, r: .9, el: 'heal' }); if (!this.zone.def.town) this.mate.bark('enter', Math.random() < .6); }
    const m = this.mate; if (!m) return; m.step(dt); const b = this.mobs.get(0); if (b?.def.boss && b.awake && !b.dead && !m.met) { m.met = true; m.bark('boss', true); }
  }
  // Attacks that would have caught them hurt them too. They cannot die, only sit down for a bit.
  mateHit(caught, dmg, area = true) { wear(this, caught, num(dmg), area); const m = this.mate; if (m?.up && caught(m.x, m.y)) m.hurt(num(dmg), area); }
  stepMinions(dt) {
    const me = this.me, z = this.zone, on = crowd(this);
    for (const o of this.minions) {
      o.t -= dt; o.cd -= dt; o.swing -= dt; if (o.kind && stepHand(this, o, dt)) continue; let t = null, bd = 8; if (!z.def.town) for (const m of this.mobs.values()) if (!m.dead && (m.awake || dist(m.x, m.y, me.x, me.y) < 6)) { const d = dist(m.x, m.y, o.x, o.y) + (o.kind ? busy(on, o, m) : 0); if (d < bd && z.sight(o.x, o.y, m.x, m.y)) { bd = d; t = m; } } o.at = t;
      const home = dist(o.x, o.y, me.x, me.y); if (home > 11 || o.stuck > 1.2) { Object.assign(o, z.nearestFree(me.x + Math.random() - .5, me.y + Math.random() - .5)); o.stuck = 0; continue; }
      const g = t || (home > 1.8 ? me : null); o.moving = false; if (!g) continue; const d = dist(g.x, g.y, o.x, o.y) || 1; o.left = (g.x - o.x) - (g.y - o.y) < 0;
      if (t && d < .95 + t.r) { if (o.cd <= 0) handBlow(this, o, t); } else { const ox = o.x, oy = o.y; z.move(o, (g.x - o.x) / d * 4.9 * dt, (g.y - o.y) / d * 4.9 * dt, .25); const v = dist(ox, oy, o.x, o.y); o.walk += v; o.moving = true; o.stuck = v < dt ? o.stuck + dt : 0; }
    }
    for (let i = 0; i < this.minions.length; i++) for (let j = 0; j < i; j++) { const a = this.minions[i], b = this.minions[j], dx = a.x - b.x || .01, dy = a.y - b.y, d = Math.hypot(dx, dy); if (d < .6) z.move(a, dx / d * dt * 2, dy / d * dt * 2, .25); }
    if (this.minions.some(o => o.t <= 0)) { for (const o of this.minions) if (o.t <= 0) handDone(this, o); this.minions = this.minions.filter(o => o.t > 0); }
    for (const p of this.peers.values()) for (const o of p.minions) { o.age += dt; const k = Math.min(1, dt * 11), far = dist(o.x, o.y, o.tx, o.ty) > 4, ox = o.x, oy = o.y; o.x = far ? o.tx : o.x + (o.tx - o.x) * k; o.y = far ? o.ty : o.y + (o.ty - o.y) * k; const v = dist(ox, oy, o.x, o.y); o.moving = !far && v > dt * .5; if (o.moving) { o.walk += v; o.left = (o.x - ox) - (o.y - oy) < 0; } }
  }
  stepLamps(dt) {
    const z = this.zone; for (const q of this.lamps) {
      q.t += dt; q.cd -= dt; if (q.sun) { const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt; if ([WALL, VOID].includes(z.at(nx, ny))) q.vx = q.vy = 0; else { q.x = nx; q.y = ny; } } if (q.n.f?.leash && !q.sun) { const i = this.lamps.indexOf(q), a = i * 2.1, tx = q.src.x + Math.cos(a) * 1.5, ty = q.src.y + Math.sin(a) * 1.5, d = dist(tx, ty, q.x, q.y); if (d > .4) z.move(q, (tx - q.x) / d * Math.min(5.5, d * 3) * dt, (ty - q.y) / d * Math.min(5.5, d * 3) * dt, .2); } byItself(this, q, dt); if (q.bell || q.cd > 0 || q.t > q.dur) continue;
      if (q.sun) { q.cd = q.every; if (q.own) for (const m of this.near(q.x, q.y, q.r)) this.hit(m, q.n); continue; }
      let best = null, bk = 1e9; const all = q.n.n > 1 ? [] : null; for (const m of this.mobs.values()) if (!m.dead && (m.awake || asleep(m))) { const d = dist(m.x, m.y, q.x, q.y), k = m.awake ? d : d + 99; if (d < q.sk.reach && (all || k < bk) && z.sight(q.x, q.y, m.x, m.y)) { all?.push([k, m]); if (k < bk) { bk = k; best = m; } } } if (!best) { q.cd = .1; continue; } q.cd = q.every; all?.sort((a, b) => a[0] - b[0]);
      const a = Math.atan2(best.y - q.y, best.x - q.x); const side = fan(q.n.n, .3 * (q.n.n - 1), q.turn = (q.turn || 0) + 1).sort((a, b) => Math.abs(a) - Math.abs(b)); for (let i = 0; i < q.n.n; i++) { const o = all?.[i]?.[1], b = o ? Math.atan2(o.y - q.y, o.x - q.x) : a + side[i]; /* one for each of them, and what is left over beside the nearest */ this.shots.push({ x: q.x, y: q.y, vx: Math.cos(b) * q.sk.speed, vy: Math.sin(b) * q.sk.speed, life: q.sk.life, r: q.sk.size, pierce: q.n.pierce, el: q.el, kind: 'bolt', own: q.own, n: q.n, hitSet: new Set() }); }
    }
    if (this.lamps.some(q => q.t > q.dur)) { for (const q of this.lamps) if (q.t > q.dur && q.t < 1e8) this.fx.push({ t: 'pop', x: q.x, y: q.y, el: q.el, r: .6 }); for (const q of this.lamps) if (q.t > q.dur) wentOut(this, q); this.lamps = this.lamps.filter(q => q.t <= q.dur); }
  }
  stepTraps(dt) {
    for (const q of this.traps) { q.t += dt; if (q.t > .4 && this.near(q.x, q.y, q.r * .5).length) { q.t = 1e9; this.fx.push({ t: 'boom', x: q.x, y: q.y, r: q.r, el: q.el }); if (q.own) for (const m of this.near(q.x, q.y, q.r)) this.hit(m, q.n, { chill: true, pin: q.n.sk?.x === 'pin', fx: q.x, fy: q.y }); } }
    if (this.traps.some(q => q.t > q.dur)) this.traps = this.traps.filter(q => q.t <= q.dur);
  }
  dash(o, dt) { const d = o.dash; if (!d) return; d.t += dt; const k = Math.min(1, d.t / d.dur); o.x = d.sx + (d.tx - d.sx) * k; o.y = d.sy + (d.ty - d.sy) * k; if (k >= 1) { o.dash = null; if (o.tx !== undefined) { o.tx = o.x; o.ty = o.y; } d.done?.(); } }
  flyShots(dt) {
    const me = this.me, z = this.zone;
    for (const s of this.shots) {
      if (s.orb) { circle(this, s, dt); continue; } if (s.home) { bend(s); if (s.dead) continue; } this.twist?.drift(s, dt); const n = Math.max(1, Math.ceil(Math.hypot(s.vx, s.vy) * dt / .3)); if (s.n?.f?.seek && !s.foe) this.steer(s, dt);
      for (let i = 0; i < n && !s.dead; i++) {
        const ox = s.x, oy = s.y; s.x += s.vx * dt / n; s.y += s.vy * dt / n; const v = z.at(s.x, s.y);
        if (s.own && z.smash?.length) crush(this, s.x, s.y, Math.max(.2, s.r)); // never in the way
        if (v === WALL || v === VOID) { if (this.twist?.rebound(s, ox, oy) || ricochet(this, s, ox, oy) || homeward(this, s, null, ox, oy)) break; s.dead = true; if (s.hook) { const l = Math.hypot(s.vx, s.vy); s.x -= s.vx / l * .45; s.y -= s.vy / l * .45; } else this.pop(s); if (s.own && s.splash) crush(this, s.x, s.y, s.splash); break; }
        if (s.foe) { const l = this.watch; if (l && l.phase === 'fight' && dist(s.x, s.y, l.x, l.y) < s.r + .55) { s.dead = true; this.pop(s); l.hurt(s.dmg * .4, .008); continue; } const q = this.mate; if (q?.up && dist(s.x, s.y, q.x, q.y) < s.r + .25) { s.dead = true; this.pop(s); q.hurt(s.dmg, false); continue; } if (!me.dead && dist(s.x, s.y, me.x, me.y) < s.r + .3) { if (me.safe <= 0) { s.dead = true; this.pop(s); if (s.one && ++s.one.hits > 2) continue; } this.from(s.by, () => this.hurt(s.dmg, s.el, s.lvl, true)); } }
        else for (const m of this.near(s.x, s.y, s.r)) { if (s.hitSet.has(m.id)) continue; s.hitSet.add(m.id); if (s.splash) { this.pop(s); if (s.own) crush(this, s.x, s.y, s.splash); if (s.own) for (const o of this.near(s.x, s.y, s.splash)) this.hit(o, s.n, { mult: o === m ? 1 : .6 }); } else if (s.own) { const shove = s.knock && !(this.time - m.shoved < .45); if (shove) m.shoved = this.time; this.hit(m, s.n, shove ? { knock: s.knock, fx: s.x - s.vx, fy: s.y - s.vy } : s.home && s.n.kn?.home ? { mult: 1 + s.n.kn.home / 100 } : {}); } if (s.n?.f?.fork && !s.half) this.fork(s); if (s.pierce-- <= 0) { if (homeward(this, s, m)) break; s.dead = true; if (!s.splash) this.pop(s); break; } }
      }
      s.life -= dt; if (s.life <= 0 && !s.dead && !ricochet(this, s) && !homeward(this, s)) { if (s.own && this.st.returning && !s.back && !s.hook && s.kind !== 'wave') { const a = Math.atan2(me.y - s.y, me.x - s.x), v = Math.hypot(s.vx, s.vy); s.back = true; s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; s.life = dist(me.x, me.y, s.x, s.y) / v + .1; s.hitSet.clear(); s.pierce = s.n.pierce; } else s.dead = true; }
    }
    if (this.forks?.length) { this.shots.push(...this.forks); this.forks = []; } if (this.shots.some(s => s.dead)) for (const s of this.shots) if (s.dead && s.hook) lay(this, s.hook, s.x, s.y, s.n, s.own); if (this.shots.some(s => s.dead)) this.shots = this.shots.filter(s => !s.dead);
  }
  // Bend towards the nearest thing ahead that this shot has not hit yet.
  steer(s, dt) { const a = Math.atan2(s.vy, s.vx); let best = null, bd = 5; for (const m of this.near(s.x, s.y, 5)) { if (s.hitSet.has(m.id)) continue; const d = dist(m.x, m.y, s.x, s.y), off = angDiff(Math.atan2(m.y - s.y, m.x - s.x), a); if (off < 1.5 && d + off < bd) { bd = d + off; best = m; } } if (!best) return; let t = Math.atan2(best.y - s.y, best.x - s.x) - a; t = Math.atan2(Math.sin(t), Math.cos(t)); const b = a + clamp(t, -7 * dt, 7 * dt), v = Math.hypot(s.vx, s.vy); s.vx = Math.cos(b) * v; s.vy = Math.sin(b) * v; }
  fork(s) { s.half = true; const a = Math.atan2(s.vy, s.vx), v = Math.hypot(s.vx, s.vy); this.forks ||= []; for (const o of [-.55, .55]) this.forks.push({ ...s, vx: Math.cos(a + o) * v, vy: Math.sin(a + o) * v, life: .55, pierce: 0, half: true, dead: false, hitSet: new Set(s.hitSet) }); }
  pop(s) { this.fx.push({ t: 'pop', x: s.x, y: s.y, el: s.el, r: s.splash || .4 }); }
  reveal() { const { me, zone: z } = this, k = (me.x | 0) + (me.y | 0) * z.w; if (k === this.seenAt && this.seenZ === z) return; this.seenAt = k; this.seenZ = z; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (i * i + j * j < 70) { const x = (me.x | 0) + i, y = (me.y | 0) + j; if (x >= 0 && y >= 0 && x < z.w && y < z.h) this.seen[x + y * z.w] = 1; } }

  // ---------- network ----------
  send(m) { if (this.room.kind !== 'solo') this.out.push(m, this.time); }
  talk(text) { text = String(text).slice(0, 140).trim(); if (!text) return; this.send(['t', text]); this.fx.push({ t: 'chat', who: this.ch.name, text, me: true }); if (this.yarn?.teller.me) this.fx.push({ t: 'told', text, who: this.ch.name, own: true }); else this.bubble(this.id, text); }
  // One tap instead of typing. Not more than one a second.
  signal(k) { const s = SIGNALS[k]; if (!s || this.time - (this.sigT ?? -9) < 1) return false; this.sigT = this.time; this.send(['sg', k, R(this.me.x), R(this.me.y)]); if (s.ping) this.pings = this.pings.filter(q => q.name !== 'You'); this.fx.push({ t: 'chat', who: this.ch.name, text: s.text, me: true }); this.bubble(this.id, s.text); return true; }
  hearSignal(p, m) { const s = Object.hasOwn(SIGNALS, m[1]) ? SIGNALS[m[1]] : null; if (!s || this.time - (p.sigT ?? -9) < .5) return; p.sigT = this.time; const here = p.zone === this.zone.id && p.zs === this.zone.seed; this.fx.push({ t: 'chat', who: p.name, text: heardSignal(p.name, m[1], here ? '' : zoneDef(p.zone)?.name) }, { t: 'sfx', k: 'ping' }); this.bubble(p.id, s.text); if (here && s.ping) this.pings = this.pings.filter(q => q.name !== p.name).concat({ x: num(m[2]), y: num(m[3]), t: 0, name: p.name, bad: !!s.bad }); }
  bubble(id, text) { this.bubbles.set(id, { text: text.length > 28 ? text.slice(0, 27) + '…' : text, t: this.time }); }
  receive() {
    if (this.room.kind === 'solo') return; const seen = new Set();
    for (const { id, me, data: d } of this.room.peers()) {
      if (me || !d || d.v !== PROTOCOL || !CLASSES[d.c]) continue; seen.add(id); let p = this.peers.get(id);
      if (!p) { p = { id, x: num(d.x), y: num(d.y), walk: 0, tick: -1, at: this.time, fresh: true, minions: [] }; this.peers.set(id, p); this.inbox.set(id, new Inbox()); this.fx.push({ t: 'join', name: String(d.n).slice(0, 16) }); }
      if (d.i !== p.tick) { p.tick = d.i; p.at = this.time; } p.fresh = this.time - p.at < 3 && !d.hid;
      const moved = p.zone !== d.z || p.zs !== d.zs;
      Object.assign(p, { rd: Number.isInteger(d.rd) && SHELLS[d.rd - 1] ? d.rd : 0, name: String(d.n).slice(0, 16), cls: d.c, lvl: num(d.l), zone: d.z, zs: d.zs, zt: num(d.zt), ow: !!d.ow, tx: num(d.x), ty: num(d.y), face: num(d.f), life: clamp(num(d.h), 0, 1), dead: !!d.de, sc: d.sc === 1, gr: d.gr === 1, pw: pawnable(d.pw) ? d.pw : '', tl: d.tl === 1, lost: d.de === 2, rt: num(d.rt), dr: heardRace(d.dr), bf: heardLegs(d.bf), gp: heardGames(d.gp), tn: num(d.tn), bl: num(d.bl), gf: heardGolf(d.gf), cc: CLOTHS[d.cc] ? d.cc : 0, dh: Array.isArray(d.dh) ? [num(d.dh[0]), clamp(num(d.dh[1]), 0, 1)] : null, seal: String(d.wp || '').endsWith(SEAL), wep: String(d.wp || '').slice(0, 160).replace(SEAL, ''), acks: d.ak || {}, ct: d.ct, sk: typeof d.sk === 'string' ? d.sk.slice(0, 9) : '', title: titleOf(d.tt), inn: outCode(d.in) ? d.in : '', al: d.al === 1, song: readSong(d.sh), kill: num(d.ki), sn: Snow.read(d.sn) }); const mn = Array.isArray(d.mn) ? d.mn.slice(0, SHOWN * 3) : []; p.minions.length = Math.min(p.minions.length, mn.length / 3 | 0); for (let i = 0; i + 2 < mn.length; i += 3) { const o = p.minions[i / 3] ||= { id: `${id}m${i}`, x: num(mn[i]), y: num(mn[i + 1]), walk: 0, moving: false, left: false, swing: 0, age: 0 }; const kind = clamp(num(mn[i + 2]) | 0, 0, 2); if (o.kind !== kind) { o.kind = kind; o.age = 0; } o.tx = num(mn[i]); o.ty = num(mn[i + 1]); } if (moved) { p.x = p.tx; p.y = p.ty; p.dash = null; }
      const here = p.zone === this.zone.id && p.zs === this.zone.seed;
      for (const m of this.inbox.get(id).take(d.q)) { if (!Array.isArray(m) || m[0] !== 't' && m.some(builtin)) continue; if (/^(t|sg|ey)$/.test(m[0]) && nameHid(p.name)) continue; if (m[0] === 't') { this.fx.push({ t: 'chat', who: p.name, text: String(m[1]).slice(0, 140) }); if (p.tl && this.yarn && p.zone === this.zone.id) this.fx.push({ t: 'told', text: String(m[1]).slice(0, 140), who: p.name }); else this.bubble(p.id, String(m[1])); continue; } if (m[0] === 'sg') { this.hearSignal(p, m); continue; } if (/^(pi|g!?|i[?!]|tr[-+$]?|sh[-?]?|dc|lk|lh|wg|wc|fu|au|qz|ev|rb|sv)$/.test(m[0])) { try { this.hearParty(p, m); } catch (e) { console.warn('bad message', m, e); } continue; } if (here) try { this.hear(p, m); } catch (e) { console.warn('bad message', m, e); } }
      if (here && p.zone === this.zone.id && p.ow && !this.owner && this.duel) this.duel.follow(d.du); else if (here && p.zone === this.zone.id && p.ow && !this.owner && this.derby) this.derby.follow(d.dv); else if (here && p.zone === this.zone.id && p.ow && !this.owner && this.ball) this.ball.follow(d.bg); else if (here && p.zone === this.zone.id && p.ow && !this.owner && this.games) this.games.follow(d.gs); else if (here && p.zone === this.zone.id && p.ow && !this.owner && typeof d.s === 'string') { this.snapshot(d); if (this.watch) this.watch.follow(d.wt); if (this.whale) this.whale.follow(d.wh); if (this.red) this.red.follow(d.rd); if (this.powder) this.powder.follow(d.pw); if (this.pike) this.pike.follow(d.pk); if (this.villain) this.villain.follow(d.vl); if (this.giant) this.giant.follow(d.gn); if (this.sketch) this.sketch.follow(d.sf); if (this.yarn) this.yarn.follow(d.yn); if (this.lane) this.lane.follow(d.wh); if (this.house) this.house.follow(d.nh); if (this.drama) this.drama.follow(d.ph); if (this.train) this.train.follow(d.nm); if (this.bank) this.bank.follow(d.bk); if (this.quilt) this.quilt.follow(d.qu); if (this.voyage) this.voyage.follow(d.vy); if (this.last) this.last.follow(d.ls); this.twist?.follow(d.tw); if (Array.isArray(d.sc)) followScenes(this, d.sc); if (Array.isArray(d.ev) && !this.event && this.zone.chests[d.ev[0]]) this.event = { id: d.ev[0], wave: num(d.ev[1]), t: this.time }; else if (this.event && !d.ev && this.time - this.event.t > 3) { if (this.event.wave > 2) this.lifted(this.event.id); else this.event = null; } else if (d.ev && this.event && num(d.ev[1]) > this.event.wave) { this.event.wave = num(d.ev[1]); this.event.t = this.time; } } // after messages, so kills pay out first
    }
    for (const [id, p] of this.peers) if (!seen.has(id)) { this.peers.delete(id); this.inbox.delete(id); this.fx.push({ t: 'left', name: p.name }); }
    this.elect();
  }
  hear(p, m) {
    const k = m[0];
    if ('mpabzwjuy'.includes(k) || k === 'gs' || k === 'gp' || k === 'hc' || k === 'hb' || k === 'ht') { if (p.ow) this.onAttack(m); }
    else if (k === 'ck') heardSpill(this, m); else if (k === 'ey') heardCheer(this, p, m); else if (k === 'yn') { if (m[1] === '*' || m[1] === this.id) this.yarn?.heard(p, m.slice(2)); } else if (k === 'hs') { if (this.zone.id === 'quay' && p.zone === 'quay') mount(this, p, false); } else if (k === 'pe') this.past?.heard(p, m[1]);
    else if (k === 'c') { if (learnOwn(m[1])) sawOwn(m[1], p.name); const sk = SKILLS[m[1]]; if (!sk) return; if (m[14]) return heardRig(this, p, m, num(m[14]) | 0, { n: clamp(num(m[6]), 1, 24), area: clamp(num(m[7]), .2, 4), el: ELEMENTS[m[8]] || 'phys', chains: clamp(num(m[9]), 0, 14), pierce: num(m[11]), time: .7, total: 0, v: [0, 1, 2].includes(m[13]) ? m[13] : 0, f: Object.fromEntries(WAYS.map((k, i) => [k, num(m[12]) >> i & 1])) }); if (sk.great) this.duet.heard(p, m[1]); p.act = { sid: m[1], t: .3, dur: .3 }; p.face = Math.atan2(num(m[5]) - num(m[3]), num(m[4]) - num(m[2])); if (sk.seal || sk.tags.includes('skin')) p.seal = !!(num(m[12]) >> 7 & 1) !== !!(num(m[12]) >> 8 & 1); if (dist(p.x, p.y, num(m[2]), num(m[3])) > .3) { p.x = num(m[2]); p.y = num(m[3]); } const cast = f => this.duel && !(this.duel.tug && this.duel.sideOf(p.id) === this.duel.side) ? f() : this.asPal(f); cast(() => this.exec(p, m[1], num(m[4]), num(m[5]), { n: clamp(num(m[6]), 1, 24), area: clamp(num(m[7]), .2, 4), el: ELEMENTS[m[8]] || 'phys', chains: clamp(num(m[9]), 0, 14), pierce: num(m[11]), time: .7, total: 0, v: [0, 1, 2].includes(m[13]) ? m[13] : 0, f: Object.fromEntries(WAYS.map((k, i) => [k, num(m[12]) >> i & 1])) }, false, num(m[10]))); }
    else if (k === 'h' && this.owner) for (let i = 1; i + 4 < m.length + 0; i += 5) { const o = this.mobs.get(m[i]); if (o) this.applyHit(o, Math.max(0, num(m[i + 1])), m[i + 2] | 0, p.id, num(m[i + 3]), num(m[i + 4])); }
    else if (k === 'k') { const o = this.mobs.get(m[1]); if (o) this.onKill(o, m[2]); }
    else if (k === 's') this.addMob(m);
    else if (k === 'ul') this.under?.heard(num(m[1]));
    else if (k === 'ub' || k === 'uf') this.twist?.heard(m, num); else if (k === 'rd') this.red?.heard(m, p.id); else if (k === 'pl') this.powder?.heard(m); else if (k === 'pk') this.pike?.heard(m); else if (k === 'wh') this.lane?.heard(m); else if (k === 'nh') this.house?.heard(m); else if (k === 'ph') this.drama?.heard(m); else if (k === 'nm') this.train?.heard(m); else if (k === 'sk') sparkHeard(this, m); else if (k === 'bk') this.bank?.heard(m);
    else if (k === 'ml') heardMeal(this, p, m[1]);
    else if (k === 'bl' || k === 'bs' || k === 'ba') heardBand(this, p, m);
    else if (k === 'sb' || k === 'sbh') this.snow?.heard(p, m);
    else if (k === 'rm') { if (p.ow) heard(this, m); }
    else if (k === 'dh') { if (m[1] === this.id) this.duel?.struck(p, num(m[2]), num(m[3]), num(m[4]), m[5]); }
    else if (k === 'ds' || k === 'dg') this.derby?.heard(m); else if (k === 'bt' || k === 'bx' || k === 'bc') this.ball?.heard(m, p.id); else if (k === 'gv' || k === 'gc' || k === 'gf' || k === 'gl' || k === 'hw') this.games?.heard(m, p.id);
    else if (k === 'do') { if (this.duel?.felled) this.duel.felled(p, String(m[1])); else if (this.duel && m[1] === this.id) this.say(`You knocked out ${p.name}`, 'good'); }
    else if (k === 'sn' || k === 'su') heardNight(this, p, m);
    else if (k === 'dw') { if (m[1] === '*' || m[1] === this.id) { if (m[2] === 'k!' && nameHid(p.name)) return; if (m[2] === 'k?' || m[2] === 'k!') heardTame(this, p, m.slice(2)); else this.sketch?.heard(p, m.slice(2)); } }
    else if (k === 'gk') { if (p.ow) heardQuick(this, m[1], m[2], m[3]); }
    else if (k === 'rx') { if (p.ow && R_KEYS[m[1]]) this.showReact(R_KEYS[m[1]], num(m[2]), num(m[3]), !!m[4], m[5], m[6], (Array.isArray(m[7]) ? m[7] : []).slice(0, 3).map(q => [num(q?.[0]), num(q?.[1])])); }
    else if (k === 'sw') { const s = this.zone.scenes?.[m[1]]; if (m[2]) takeUp(this, s); else haul(this, s); } else if (k === 'sz') { if (p.ow) snapped(this, this.zone.scenes?.[m[1]]); } else if (k === 'se') smelled(this, this.zone.scenes?.[m[1]], num(m[2]), num(m[3]));
    else if (k === 'sc') begin(this, this.zone.scenes?.[m[1]]); else if (k === 'sd') { if (p.ow) done(this, this.zone.scenes?.[m[1]], num(m[2])); } else if (k === 'sy') pipSays(this, this.zone.scenes?.[m[1]], num(m[2])); else if (k === 'sq') { const s = this.zone.scenes?.[m[1]]; if (s && s.phase === 1) s.phase = s.p = 0; }
    else if (k === 'cu') { if (!this.event || p.ow) this.curse(m[1], clamp(num(m[2]), 1, 3)); }
    else if (k === 'wn') { if (this.owner && this.watch?.phase === 'rest' && num(m[1]) === this.watch.wave) this.watch.t = 0; }
    else if (k === 'vc') { if (this.owner) this.voyage?.pick(COURSE_IDS[m[1]]); }
    else if (k === 'vg') { if (this.owner) this.voyage?.shoot(num(m[1]) | 0); }
    else if (k === 'wm') { if (this.owner) this.watch?.mend(num(m[1])); }
    else if (k === 'dt') this.duet.told(p, m); else if (k === 'sp') this.seep?.heard(p, m); else if (k === 'wa') this.wake?.heard(p, m); else if (k === 'ps') this.pillar?.heard(p, m); else if (k === 'cr') this.rift?.heard(p, m); else if (k === 'bd') heardDid(this, p, m.slice(1)); else if (k === 'wd') { if (this.owner && this.watch) this.watch.dim(.15); }
    else if (k === 'cd') { if (p.ow) this.lifted(m[1]); }
    else if (k === 'x') { const o = this.mobs.get(m[1]); if (o && p.ow) this.escape(o); }
    else if (k === 'r' && m[1] === this.id && this.me.dead && !this.ch.fallen) { const s = this.me; s.dead = false; s.life = this.st.maxLife * .5; s.mana = this.st.maxMana * .5; s.safe = 2; mug(this.ch, p, 'u'); this.say(`${p.name} got you back up`, 'good'); this.fx.push({ t: 'alive' }); }
  }
  snapshot(d) {
    for (const s of unpackMobs(d.s)) { const m = this.mobs.get(s.id); if (!m || m.dead) continue; m.tx = s.x; m.ty = s.y; const pend = this.claims.get(m.id); m.hp = Math.max(.001, s.hp - (pend ? pend.d / this.mobMax(m) : 0)); m.st = s.flags & 3; m.chill = s.flags & 4 ? .3 : 0; m.ign = s.flags & 8 ? .3 : 0; m.shock = s.flags & 16 ? .3 : 0; m.left = !!(s.flags & 32); m.awake = !(s.flags & 64); m.roused = true; m.run = s.flags & 128 ? m.run || {} : null; }
    if (d.k && d.k !== this.lastK) { this.lastK = d.k; for (const id of unpackBits(d.k)) { const m = this.mobs.get(id); if (m && !m.dead) { if (this.synced) this.onKill(m, undefined); else { m.dead = true; m.gone = true; } } } if (this.mobs.get(0)?.dead) this.bossDead = true; }
    this.synced = true;
    if (Array.isArray(d.ad)) for (const a of d.ad) if (Array.isArray(a)) this.addMob(['s', ...a]);
  }
  // Exactly one player runs the monsters. The current owner keeps the job until they leave.
  elect() {
    if (this.zone.def.town) return; const here = this.inZone().filter(p => p.fresh), old = here.filter(p => p.ow);
    const key = p => [p.zt, p.id], less = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]), mine = [this.zt, this.id];
    if (this.hidden && here.length) { this.owner = false; return; }
    if (old.length) { this.ownerless = 0; if (this.owner && old.some(p => less(key(p), mine))) this.takeOver(false); }
    else if (!this.owner) { this.ownerless = (this.ownerless || 0) + NET; if (this.ownerless > .6 && !here.some(p => less(key(p), mine))) this.takeOver(true); }
    // two people opened the same zone at once with different seeds: the later one moves over
    const clash = [...this.peers.values()].find(p => p.zone === this.zone.id && p.zs !== this.zone.seed && p.fresh && this.time - this.enteredAt < 2 && less(key(p), mine));
    if (clash) { this.load(this.zone.id, clash.zs); this.owner = false; Object.assign(this.me, this.zone.spawn, { dash: null, act: null, safe: 2.5 }); for (const o of this.minions) Object.assign(o, this.zone.nearestFree(this.me.x + Math.random() - .5, this.me.y + Math.random() - .5)); }
  }
  /** This page has been asleep without being told: whoever carried on meanwhile knows better what is alive and what is not. */
  woke() { if (this.owner && this.inZone().length) { this.takeOver(false); this.ownerless = -2; } }
  takeOver(on) { this.owner = on; this.ownerless = 0; for (const m of this.mobs.values()) { m.act = null; m.dash = null; if (m.st > 1) { m.st = 1; m.t = 0; } m.tx = m.x; m.ty = m.y; if (m.def.boss && !Object.keys(m.cds).length) m.cds = Object.fromEntries(m.def.moves.map((k, i) => [k, 2 + i * 2])); } }
  publish() {
    if (this.room.kind === 'solo') return; const { me, ch, zone: z, st } = this; this.ticks = (this.ticks || 0) + 1;
    if (this.claims.size) { let m = ['h']; for (const [id, c] of this.claims) { m.push(id, Math.round(c.d * 10) / 10, c.f, R(c.px), R(c.py)); if (m.length > 90) { this.send(m); m = ['h']; } } if (m.length > 1) this.send(m); this.claims.clear(); }
    const near = [...this.peers.values()].filter(p => p.fresh); const acked = near.length ? Math.min(...near.map(p => num(p.acks[this.id]))) : Infinity; this.out.trim(this.time, acked);
    const ak = {}; for (const [id, b] of this.inbox) if (b.last !== null) ak[id] = b.last;
    const d = { v: PROTOCOL, ...greatReady(this) && { gr: 1 }, ...ch.pawn?.p && { pw: ch.pawn.p }, ...this.scratch && { sc: 1 }, ...!this.scratch && this.time - (this.ownAt ?? -9) < 1 && { al: 1 }, n: ch.name, c: ch.cls, l: this.body.lvl, z: z.id, zs: z.seed, zt: this.zt, x: R(me.x), y: R(me.y), f: R(me.face), h: R(me.life / st.maxLife), de: me.dead ? ch.fallen ? 2 : 1 : 0, rt: this.race && !this.race.over ? R(this.race.t) : 0, i: this.ticks, ow: this.owner && !z.def.town ? 1 : 0, wp: lookCode(ch) + (me.seal ? SEAL : ''), hid: this.hidden ? 1 : 0, ki: ch.kills, ct: ch.pet ?? -1, sk: ch.sketch?.pet || '', rd: me.ride ? 1 + (ch.crab?.shell || 0) : 0, cc: paint(ch.derby), tt: ch.title || '', in: z.id === 'quay' && ch.inn ? inCode(ch.inn) : '', sh: songState(this), sn: this.snow ? this.snow.state : 0, mn: this.minions.length ? this.minions.slice(0, SHOWN).flatMap(o => [R(o.x), R(o.y), o.kind || 0]) : null, ak, s: null, k: null, ad: null, ev: null };
    if (this.owner) { const b = this.mobs.get(0); if (b?.bal > .01 && !b.dead) d.bl = Math.round(b.bal * 100) / 100; }
    if (this.sketch && this.owner) d.sf = this.sketch.state; if (this.yarn && this.owner) d.yn = this.yarn.state; if (this.yarn?.teller.me) d.tl = 1;
    if (this.giant) { d.tn = this.giant.tons; if (this.owner) d.gn = this.giant.state; }
    if (this.duel) { d.dh = [this.duel.hpN, Math.round(this.duel.hp * 1000) / 1000]; if (d.ow) d.du = this.duel.state; } else if (this.derby) { d.dr = this.derby.mine; if (d.ow) d.dv = this.derby.state; } else if (this.ball) { d.bf = this.ball.mine; if (d.ow) d.bg = this.ball.state; } else if (this.games) { d.gp = this.games.mine; if (d.ow) d.gs = this.games.state; } else if (this.golf) { d.gf = this.golf.mine; } else if (d.ow) {
      const all = this.inZone().concat(me), list = [], add = [];
      for (const m of this.mobs.values()) if (!m.dead && !m.straw && (m.roused ||= m.awake || !!m.beat || m.hp < 1 || !!m.tag)) { const dd = Math.min(...all.map(p => dist(p.x, p.y, m.x, m.y))); if (dd < 22) list.push({ m, d: dd - (m.def.boss ? 50 : m.awake ? 0 : -9) }); if (m.add) add.push([m.id, m.type, R(m.x), R(m.y), m.lvl, m.rar, ...(m.tag ? [m.tag] : [])]); }
      list.sort((a, b) => a.d - b.d); d.s = packMobs(list.slice(0, 90).map(({ m }) => ({ id: m.id, x: m.x, y: m.y, hp: m.hp, flags: m.st & 3 | (m.chill > 0 ? 4 : 0) | (m.ign > 0 ? 8 : 0) | (m.shock > 0 ? 16 : 0) | (m.left ? 32 : 0) | (m.awake ? 0 : 64) | (m.run ? 128 : 0) })));
      d.k = packBits([...this.mobs.values()].filter(m => m.dead && !m.add).map(m => m.id)); if (add.length) d.ad = add.length > 10 ? Array.from({ length: 10 }, (_, i) => add[(this.ticks * 10 + i) % add.length]) : add; if (this.watch) d.wt = this.watch.state; if (this.whale) d.wh = this.whale.state; if (this.red) d.rd = this.red.state; if (this.powder) d.pw = this.powder.state; if (this.pike) d.pk = this.pike.state; if (this.villain) d.vl = this.villain.state; if (this.lane) d.wh = this.lane.state; if (this.house) d.nh = this.house.state; if (this.drama) d.ph = this.drama.state; if (this.train) d.nm = this.train.state; if (this.bank) d.bk = this.bank.state; if (this.quilt) d.qu = this.quilt.state; if (this.voyage) d.vy = this.voyage.state; if (this.last) d.ls = this.last.state; if (this.twist?.lamp || this.twist?.dir !== undefined) d.tw = this.twist.state; { const sc = sceneState(this); if (sc.length) d.sc = sc; } if (this.event) d.ev = [this.event.id, this.event.wave];
    }
    const size = o => utf8 ? utf8.encode(JSON.stringify(o)).length : JSON.stringify(o).length;
    d.q = this.out.pack(Math.max(200, 3900 - size(d))); this.room.set(d);
  }
}
