import { safePawn } from './pawn.js'; import { safePil } from './pillar.js'; import { safeDuets } from './duet.js'; import { safeFollow } from './plan.js'; import { safeWake } from './wake.js'; import { safeRift } from './rift.js'; import { safeSeep } from './seep.js'; import { safeSews } from './stitch.js'; import { safeChased } from './chase.js'; import { safeCup } from './cup.js'; import { safeRing } from './ringed.js'; import { safeShove } from './shove.js'; import { safeSaga } from './saga.js'; import { safeYarns } from './yarn.js'; import { safeOwn } from './ownskill.js';
import { safeVillain } from './villain.js'; import { refund, safeDice } from './dice.js'; import { safeLuck } from './potluck.js'; import { kept as hasKeep, safeBonds } from './bonds.js'; import { safeSparks } from './spark.js';
import { safeWave } from './ninth.js';
import { safeKnots } from './knots.js';
import { safeFace } from './face.js';
import { safeSong } from './shanty.js';
import { safeTug } from './tug.js'; import { safeTub, safeTubs } from './tub.js'; import { safeInn } from './inn.js'; import { safeLaw } from './cases.js'; import { safeQuilt } from './quilt.js'; import { safeBall } from './ball.js';
import { safeDine } from './dine.js'; import { safeGates } from './gates.js'; import { measure, safeMarks } from './marks.js';
import { safeDye } from './dyes.js';
import { safeLooks } from './looks.js';
import { join, safeSeason } from './season.js'; import { safeHon } from './honour.js';
import { safeGift } from './almanac.js';
import { safeMet } from './visitors.js';
import { safeTown } from './harbour.js';
import { safeGrudge } from './grudge.js';
import { safeFoes } from './rematch.js';
import { safeHand } from './hands.js';
import { safeUnder } from './under.js';
import { safeSights } from './sights.js';
import { safeArcade } from './arcade.js';
import { safeBand } from './band.js';
import { safePen } from './pen.js';
import { safeCellar } from './cellar.js';
import { safeLoose } from './loose.js';
import { safeSnow } from './snow.js';
import { safeCrew } from './crew.js';
import { safeSky } from './sky.js';
import { safePegs } from './sets.js';
import { safeHold } from './hull.js';
import { safeLarder, safeMeal, safeMenu, safeMugs } from './galley.js';
import { safeFeats, safeTitle } from './feats.js';
import { safeShells } from './shells.js';
import { safeHeir } from './heirloom.js';
import { safeCrab } from './steed.js'; import { safePast } from './past.js'; import { safeHeard } from './bench.js'; import { safeRed } from './red.js'; import { safeLine } from './powder.js'; import { safePike } from './pike.js'; import { safeDive } from './dive.js'; import { safeWalks } from './escort.js'; import { safeHouse } from './house.js'; import { safePlay } from './playhouse.js'; import { safeMail } from './nightmail.js'; import { safeBank } from './bank.js'; import { safeGolf } from './golf.js'; import { safeGames } from './games.js'; import { safeHide } from './hide.js'; import { safeWet } from './wet.js'; import { safeFuse } from './fuse.js'; import { safeBingo } from './bingo.js'; import { safeSale } from './sale.js'; import { safeQuiz } from './quiz.js'; import { safeSketch } from './sketch.js'; import { safeLeak } from './leak.js'; import { safeGiant } from './giant.js'; import { safeShoal } from './shoal.js'; import { safePaper } from './gazette.js';
import { safeDerby } from './derby.js';
import { safeJars } from './bottles.js'; import { safeRun, safeFall } from './fall.js';
import { safePet } from './stray.js';
import { safeTally } from './smash.js';
import { safeTwists } from './twist.js';
import { CLASSES, SKILLS, QUESTS, HIGH, highLvl, ZONES, ZONE_ORDER, MAX_LEVEL, RUNES, SLOTS, xpNeed, kept } from './data.js';
import { safeFish, safeLetters } from './fish.js';
import { safeRace, safeMedals } from './race.js';
import { safeChart } from './chart.js';
import { safeCats, safeMap } from './finds.js';
import { safeMate } from './mate.js';
import { makeItem, safeItem, slotOf, itemReq, sellValue, uniqueById } from './items.js';
export const findUnique = (ch, it) => { if (it?.rar === 3 && it.u && !ch.found.includes(it.u)) { ch.found.push(it.u); return true; } return false; };
import { startNode, canTake, canRefund, rooted } from './passives.js';
import { eyesOf, safeGlass } from './glass.js';
import { safeCorks } from './corks.js'; import { safeCoat } from './coats.js'; import { safeGot } from './stall.js'; import { safeAfter } from './after.js'; import { safePats } from './patterns.js';
import { runeSlots, runeFits } from './stats.js';
import { safeCalling } from './callings.js';
import { safeJobs, safeBook } from './jobs.js';

export const BAG = 40, STASH = 120, VERSION = 1;
export const ONE_LIFE = { rarity: 25, xpInc: 10 }; // what a one-life character gets for the risk
export function newCharacter(name, cls, one = false, season = false) {
  const c = CLASSES[cls];
  const ch = {
    v: VERSION, id: Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36), name: cleanName(name), cls, lvl: 1, xp: 0, salt: 0,
    gear: {}, bag: [], tree: [], extra: 0, bar: [c.skills[0], null, null, null, 'slip'], sockets: {}, runes: {}, cur: { turning: 2 },
    open: ['quay', 'flats'], quests: [], deep: 0, teeth: 0, kills: 0, deaths: 0, played: 0, filter: 0, tips: {}, calling: null, jobs: [], jobN: 0, book: {}, day: '', found: [], fish: {}, letters: [], mate: { now: null, hired: [] }, watch: 0, high: 0, cats: [], map: null, chart: [], race: null, medals: [0, 0, 0], duels: 0,
  };
  if (one) ch.one = true; if (season) join(ch);
  if (cls === 'tidecaller') ch.bar[4] = 'blink'; if (c.travel) ch.bar[4] = c.travel; // a hand is no use without calling it, nor a boiler without a valve
  if (SKILLS[c.skills[1]].lvl === 1) ch.bar[1] = c.skills[1];
  ch.gear.weapon = makeItem({ lvl: 1, base: c.weapon, seed: 7 });
  ch.gear.body = makeItem({ lvl: 1, base: c.body || ['bodyA', 'bodyE', 'bodyW'][c.start] || 'bodyW', seed: 8 });
  return ch;
}
export const cleanName = n => String(n || '').replace(/[^\p{L}\p{N} '_-]/gu, '').trim().slice(0, 16) || 'Nameless';
// Brings an older save up to date, so republishing never costs anyone a character.
export function loadCharacter(raw) {
  if (!raw || !CLASSES[raw.cls]) return null;
  const base = newCharacter(raw.name, raw.cls);
  const ch = { ...base, ...raw, v: VERSION };
  ch.tips = raw.tips || (raw.lvl > 3 ? Object.fromEntries(['flask', 'move', 'pier', 'attack', 'gear', 'tree', 'rune', 'exit', 'sell', 'gift'].map(k => [k, 1])) : {});
  ch.own = safeOwn(raw.own, cleanName); if (!ch.own) delete ch.own;
  ch.bar = Array.from({ length: 5 }, (_, i) => SKILLS[raw.bar?.[i]] && !SKILLS[raw.bar[i]].great ? raw.bar[i] : null); if (!ch.bar[0]) { const s = CLASSES[ch.cls].skills[0], at = ch.bar.indexOf(s); if (at > 0) ch.bar[at] = null; ch.bar[0] = s; } fitGreat(ch);
  for (const it of [...ch.bag, ...Object.values(ch.gear)]) if (it?.rar === 3 && !it.u) { it.rar = 2; it.nm ||= 'Nameless find'; } // a bounty once paid with a unique that was not one
  ch.found = (Array.isArray(raw.found) ? raw.found : []).filter(u => uniqueById[u]); if (ch.spare && (!safeItem(ch.spare) || slotOf(ch.spare) !== 'weapon')) delete ch.spare; for (const it of [...ch.bag, ...Object.values(ch.gear), ...ch.spare ? [ch.spare] : []]) findUnique(ch, it); ch.looks = safeLooks(ch, raw.looks); if (!ch.looks) delete ch.looks;
  ch.high = Math.max(0, Math.min(HIGH.length, raw.high | 0)); ch.watch = Math.max(0, Math.min(999, raw.watch | 0)); if (raw.yard) ch.yard = 1; ch.past = safePast(raw.past, raw.cls); if (!ch.past) delete ch.past; if (raw.heard) ch.heard = safeHeard(raw.heard); ch.red = safeRed(raw.red); if (!ch.red) delete ch.red; ch.line = safeLine(raw.line); if (!ch.line) delete ch.line; ch.pike = safePike(raw.pike); if (!ch.pike) delete ch.pike; ch.dive = safeDive(raw.dive); if (!ch.dive) delete ch.dive; ch.house = safeHouse(raw.house); if (!ch.house) delete ch.house; ch.play = safePlay(raw.play); if (!ch.play) delete ch.play; ch.nightmail = safeMail(raw.nightmail); if (!ch.nightmail) delete ch.nightmail; ch.walks = safeWalks(raw.walks); ch.sparks = safeSparks(raw.sparks); if (!ch.sparks) delete ch.sparks; if (!ch.walks) delete ch.walks; ch.bank = safeBank(raw.bank); if (!ch.bank) delete ch.bank; ch.quilt = safeQuilt(raw.quilt); if (!ch.quilt) delete ch.quilt; ch.gates = safeGates(raw.gates); if (!ch.gates) delete ch.gates; ch.marks = ch.lvl >= MAX_LEVEL ? safeMarks(raw.marks) : null; if (!ch.marks) delete ch.marks; ch.paper = safePaper(raw.paper); if (!ch.paper) delete ch.paper; ch.shoal = safeShoal(raw.shoal); if (!ch.shoal) delete ch.shoal; ch.golf = safeGolf(raw.golf); if (!ch.golf) delete ch.golf; ch.games = safeGames(raw.games); if (!ch.games) delete ch.games; ch.hide = safeHide(raw.hide); if (!ch.hide) delete ch.hide; ch.leak = safeLeak(raw.leak); if (!ch.leak) delete ch.leak; ch.wet = safeWet(raw.wet); if (!ch.wet) delete ch.wet; ch.fuse = safeFuse(raw.fuse); if (!ch.fuse) delete ch.fuse; ch.ringed = safeRing(raw.ringed); if (!ch.ringed) delete ch.ringed; ch.cup = safeCup(raw.cup); if (!ch.cup) delete ch.cup; ch.chased = safeChased(raw.chased); if (!ch.chased) delete ch.chased; ch.shove = safeShove(raw.shove); if (!ch.shove) delete ch.shove; ch.saga = safeSaga(raw.saga); if (!ch.saga) delete ch.saga; ch.yarn = safeYarns(raw.yarn); if (!ch.yarn) delete ch.yarn; ch.sketch = safeSketch(raw.sketch); if (!ch.sketch) delete ch.sketch; ch.quiz = safeQuiz(raw.quiz); if (!ch.quiz) delete ch.quiz; ch.sale = safeSale(raw.sale); if (!ch.sale) delete ch.sale; ch.bingo = safeBingo(raw.bingo); if (!ch.bingo) delete ch.bingo; ch.giant = safeGiant(raw.giant); if (!ch.giant) delete ch.giant; ch.ball = safeBall(raw.ball); if (!ch.ball) delete ch.ball; ch.bonds = safeBonds(raw.bonds); if (!ch.bonds) delete ch.bonds; delete ch.beside; if (!hasKeep(ch).includes(ch.keep)) delete ch.keep; ch.villain = safeVillain(raw.villain); if (!ch.villain) delete ch.villain; ch.dice = safeDice(raw.dice); if (!ch.dice) delete ch.dice; else refund(ch); ch.luck = safeLuck(raw.luck); if (!ch.luck) delete ch.luck; ch.tug = safeTug(raw.tug); if (!ch.tug) delete ch.tug; if (raw.whales > 0) ch.whales = Math.min(9999, raw.whales | 0); if (raw.sails > 0) ch.sails = Math.min(9999, raw.sails | 0); else delete ch.sails; if (raw.last > 0) ch.last = Math.min(9999, raw.last | 0); else delete ch.last; { const d = safeDine(raw.dine); if (d?.n) ch.dine = d; else delete ch.dine; } ch.mate = safeMate(raw.mate); ch.tub = safeTub(raw.tub); if (!ch.tub) delete ch.tub; ch.tubs = safeTubs(raw.tubs); if (!ch.tubs) delete ch.tubs; ch.fish = safeFish(raw.fish); ch.jars = safeJars(raw.jars); ch.crab = safeCrab(raw.crab); { const d = safeDerby(raw.derby); if (d) ch.derby = d; else delete ch.derby; } safeHeir(ch); ch.fall = safeFall(raw.fall); if (!ch.fall) delete ch.fall; ch.run = safeRun(raw.run, raw.cls); if (!ch.run) delete ch.run; ch.shells = safeShells(raw.shells); ch.letters = safeLetters(raw.letters); ch.cats = safeCats(raw.cats); ch.map = safeMap(raw.map); ch.duels = Math.max(0, Math.min(99999, raw.duels | 0)); ch.race = safeRace(raw.race); ch.medals = safeMedals(raw.medals); ch.chart = safeChart(raw.chart, ch.deep);
  ch.song = safeSong(raw.song, ch); if (!ch.song) delete ch.song;
  ch.jobs = safeJobs(raw.jobs); ch.day = raw.day || ''; ch.jobN = raw.jobN | 0; ch.book = safeBook(raw.book); ch.calling = safeCalling(raw.calling, raw.cls, ch.lvl);
  ZONE_ORDER.forEach((z, i) => { const q = QUESTS.find(q => q.zone === z), n = ZONE_ORDER[i + 1]; if (q && n && ch.quests.includes(q.id) && !ch.open.includes(n)) ch.open.push(n); });
  ch.season = safeSeason(raw.season); if (!ch.season) delete ch.season; ch.hon = safeHon(raw.hon); if (!ch.hon) delete ch.hon; if (raw.crust === 1 || raw.crust === 2) ch.crust = raw.crust; else delete ch.crust;
  ch.one = raw.one === true || undefined; if (raw.lent === 1) ch.lent = 1; else delete ch.lent; ch.fallen = ch.one && raw.fallen && typeof raw.fallen === 'object' ? { at: +raw.fallen.at || 0, z: String(raw.fallen.z || '').slice(0, 40) } : undefined;
  ch.runes = Object.fromEntries(Object.entries(ch.runes || {}).filter(([k]) => RUNES[k]));
  ch.law = safeLaw(raw.law); if (!ch.law) delete ch.law; ch.wave = safeWave(raw.wave); if (ch.wave === undefined) delete ch.wave; ch.knots = safeKnots(raw.knots); if (!ch.knots) delete ch.knots; ch.face = safeFace(raw.face); if (!ch.face) delete ch.face; ch.town = safeTown(raw.town); if (!ch.town) delete ch.town; ch.grudge = safeGrudge(raw.grudge); if (!ch.grudge) delete ch.grudge; ch.foes = safeFoes(raw.foes); if (!ch.foes) delete ch.foes; for (const [k, f] of [['larder', safeLarder], ['menu', safeMenu], ['meal', safeMeal], ['mugs', safeMugs], ['hand', safeHand], ['under', safeUnder], ['pegs', safePegs], ['sights', safeSights], ['crew', safeCrew], ['sky', safeSky], ['hold', safeHold], ['arcade', safeArcade], ['band', safeBand], ['pen', safePen], ['loose', safeLoose], ['snow', safeSnow], ['cellar', safeCellar], ['twists', safeTwists], ['glass', safeGlass], ['corks', safeCorks], ['coat', safeCoat], ['got', safeGot], ['after', safeAfter], ['inn', safeInn], ['pats', safePats], ['sews', safeSews], ['seep', safeSeep], ['wake', safeWake], ['plan', safeFollow], ['duets', safeDuets], ['pil', safePil], ['rift', safeRift], ['pawn', safePawn]]) { ch[k] = f(raw[k]); if (!ch[k]) delete ch[k]; } { const n = Math.floor(raw.coatXp); if (n > 0) ch.coatXp = Math.min(1e9, n); else delete ch.coatXp; const s = Math.floor(raw.sold); if (s > 0) ch.sold = Math.min(9999, s); else delete ch.sold; const p = Math.floor(raw.stamps); if (p > 0) ch.stamps = Math.min(9999, p); else delete ch.stamps; } const sent = Math.floor(raw.sent); if (sent > 0) ch.sent = Math.min(9999, sent); else delete ch.sent; ch.feats = safeFeats(raw.feats); if (!ch.feats) delete ch.feats; ch.title = safeTitle(raw.title, ch); if (!ch.title) delete ch.title; ch.pet = safePet(raw.pet, ch.cats); if (ch.pet === undefined) delete ch.pet; ch.tally = safeTally(raw.tally); if (!ch.tally) delete ch.tally; ch.met = safeMet(raw.met); if (!ch.met) delete ch.met; ch.gift = safeGift(raw.gift); if (!ch.gift) delete ch.gift; { const d = safeDye(ch, raw.dye); if (d) ch.dye = d; else delete ch.dye; } return ch;
}
export const startOf = ch => startNode(CLASSES[ch.cls].start);
export const passivePoints = ch => ch.lvl - 1 + ch.extra - ch.tree.length;
export function gainXp(ch, amount) {
  if (ch.lvl >= MAX_LEVEL) { measure(ch, amount); return 0; } // see marks.js
  ch.xp += Math.round(amount);
  let ups = 0;
  while (ch.lvl < MAX_LEVEL && ch.xp >= xpNeed(ch.lvl)) { ch.xp -= xpNeed(ch.lvl); ch.lvl++; ups++; }
  if (ups) fitGreat(ch); return ups;
}
export const xpFactor = (plvl, mlvl) => { const d = Math.abs(plvl - mlvl) - 3; return d <= 0 ? 1 : Math.max(.05, 1 - d * .13); };
export function takeNode(ch, id) { if (passivePoints(ch) < 1 || !canTake(ch.tree, startOf(ch), id, eyesOf(ch))) return false; ch.tree.push(id); return true; }
// After glass has been moved: whatever has nothing to hold on to any more is given back.
export const looseFrom = ch => tree => rooted(tree, startOf(ch), eyesOf(ch));
export const refundCost = ch => 10 + ch.lvl * 5;
export function refundNode(ch, id) {
  if (ch.salt < refundCost(ch) || !canRefund(ch.tree, startOf(ch), id, eyesOf(ch))) return false;
  ch.salt -= refundCost(ch); ch.tree = ch.tree.filter(x => x !== id); const g = ch.glass?.in[id]; if (g) { delete ch.glass.in[id]; ch.glass.have.push(g); } return true;
}
export function equip(ch, itemId, want) {
  const i = ch.bag.findIndex(x => x.id === itemId); if (i < 0) return 'missing';
  const it = ch.bag[i]; if (itemReq(it) > ch.lvl) return 'level';
  let slot = slotOf(it);
  if (slot === 'ring') slot = want || (!ch.gear.ring1 ? 'ring1' : !ch.gear.ring2 ? 'ring2' : 'ring1');
  const old = ch.gear[slot];
  (ch.tips ||= {}).wore = 1; ch.gear[slot] = it; ch.bag.splice(i, 1); if (old) ch.bag.splice(i, 0, old);
  return 'ok';
}
export function unequip(ch, slot) { if (!ch.gear[slot] || ch.bag.length >= BAG) return false; ch.bag.push(ch.gear[slot]); delete ch.gear[slot]; return true; }
export function sell(ch, ids) {
  let got = 0; const set = new Set(ids);
  ch.bag = ch.bag.filter(it => { if (!set.has(it.id) || it.lock) return true; got += sellValue(it); return false; });
  ch.salt += got; return got;
}
export function setSkill(ch, slot, sid) {
  if (sid && (ch.lvl < SKILLS[sid].lvl || SKILLS[sid].great) || slot > 4) return false;
  const at = ch.bar.indexOf(sid); if (!sid && slot === 0 || sid && at === 0 && !ch.bar[slot]) return false; /* the main attack is never left empty */ if (sid && at >= 0) ch.bar[at] = ch.bar[slot];
  ch.bar[slot] = sid; return true;
}
export function socket(ch, sid, i, rid) {
  if (i >= runeSlots(ch.lvl) || (rid && (!ch.runes[rid] || !runeFits(rid, sid)))) return false;
  const s = ch.sockets[sid] ||= [];
  while (s.length <= i) s.push(null);
  if (rid) { const at = s.indexOf(rid); if (at >= 0) s[at] = null; }
  s[i] = rid || null; return true;
}
export function finishQuest(ch, boss) {
  const q = QUESTS.find(x => x.boss === boss); if (!q || ch.quests.includes(q.id)) return null;
  ch.quests.push(q.id); ch.extra += q.points; if (q.rune) ch.runes[q.rune] = (ch.runes[q.rune] || 0) + 1;
  const next = ZONES[q.zone]?.next; if (next && !ch.open.includes(next)) ch.open.push(next);
  if (boss === 'fathom' && ch.deep < 1) ch.deep = 1;
  return q;
}
// The second story opens once the first is done, one place after another.
export const highOpen = ch => ch.quests.includes('q12') ? Math.min(HIGH.length, ch.high + 1) : 0;
// Its places keep up with you, so it is never a walk through something you have outgrown.
export const highId = (ch, n) => { const l = Math.min(99, ch.lvl - (n < 7 ? 1 : 0)); return l > highLvl(n) ? `high${n}.${l}` : 'high' + n; };
export const nextHigh = ch => highOpen(ch) && ch.high < HIGH.length ? { ...HIGH[ch.high], n: ch.high + 1 } : null;
export function finishHigh(ch, n) { if (n !== highOpen(ch) || ch.high >= n) return null; ch.high = n; ch.extra++; return { title: HIGH[n - 1].title, points: 1 }; }
export const nextQuest = ch => QUESTS.find(q => !ch.quests.includes(q.id)) || null;
export { SLOTS };
// The skills worth telling this class about. Anyone may still pick any other they can use.
// The sixth place on the bar is not yours to fill: it opens by itself.
export const greatOf = cls => Object.keys(SKILLS).find(s => SKILLS[s].great === cls);
export function fitGreat(ch) { ch.bar.length = 5; ch.bar[5] = ch.lvl >= 20 ? greatOf(ch.cls) : null; return ch; }
export const ownSkill = (cls, s) => { const k = SKILLS[s], likes = CLASSES[cls].likes; if (k.great) return k.great === cls; return likes ? likes.includes(s) : kept(k) ? false : k.tags.includes('attack') || k.tags.includes('travel') || k.tags.includes('buff') && k.el === 'phys'; };
