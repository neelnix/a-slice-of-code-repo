// What now? Looks at a character and says what is worth doing next: things ready to be used, the story, whoever has it in
// for you, and then whatever is open and has never been tried. The first line is always the best one.
import { inSeason } from './season.js'; import { AFTER_FROM } from './after.js'; import { PATTERN_FROM } from './patterns.js';
import { FROM } from './cellar.js'; import { LEAST as GATES_FROM, canGates } from './gates.js';
import { SIZES, beaten } from './dine.js'; import { TUB_AFTER, eaten } from './tub.js'; import { BALL_AFTER } from './ball.js'; import { laid, quiltOf, quiltOpen, ready } from './quilt.js';
import { waiting } from './hands.js';
import { held } from './galley.js';
import { pastGoal, pastOf, pastReady } from './past.js'; import { PASTS } from './pasts.js';
import { LOOSE_ZONES, looseCount, looseLeft } from './loose.js';
import { KEEPS, mailWaits, penOf, wantKeep } from './pen.js';
import { ZONES, HIGH, RUNES, SKILLS } from './data.js'; import { toPut } from './marks.js';
import { nextQuest, nextHigh, highId, passivePoints } from './character.js';
import { giftReady } from './almanac.js'; import { HEIR_AFTER, heirloom } from './heirloom.js'; import { STEED_AFTER, TRUST, ate, scraps } from './steed.js'; import { WATCH_AFTER } from './watch.js'; import { WHALE_AFTER } from './whale.js'; import { redOpen, redPlace } from './red.js'; import { lineOpen } from './powder.js'; import { bankOpen } from './bank.js'; import { canLast } from './last.js'; import { countLoads } from './hull.js'; import { HIRE_AFTER } from './mate.js'; import { jarsHeld } from './bottles.js'; import { FALL_AFTER } from './fall.js'; import { SITES, stepsDone, costOf } from './harbour.js'; import { runeSlots, runeFits } from './stats.js'; import { callingPoints } from './callings.js';
const it = (id, title, text, act, main = false) => ({ id, title, text, act, main });
export const looseRune = ch => { for (const sid of ch.bar) { if (!sid) continue; const own = ch.sockets[sid] || []; for (let i = 0; i < runeSlots(ch.lvl); i++) if (!own[i]) { const r = Object.keys(ch.runes).find(r => RUNES[r] && runeFits(r, sid) && !own.includes(r)); if (r) return { sid, r }; } } return null; };
export function whatNow(ch, { day = null, better = 0, keep = new Set() } = {}) {
  const l = [], n = ch.quests.length, q = nextQuest(ch), h = nextHigh(ch), pts = passivePoints(ch), call = callingPoints(ch), rune = looseRune(ch), heir = heirloom(ch);
  // ready to use
  if (inSeason(ch) && ch.season.pick) l.push(it('barn', 'Something is growing on you', 'Three of them, and room for one. Each is a gift with a price.', ['show', 'season'], true));
  if (giftReady(ch, day)) l.push(it('gift', 'There is a parcel for you', 'On the pier, with your name on it. One a day until 2 January.', ['walk', 'gift']));
  if (day?.festival && /-12-31$/.test(day.date)) l.push(it('eve', 'Tonight is the last night of the year', 'Be on the pier at midnight, by your own clock. Bring whoever you like.', null));
  if (day?.festival && !ch.snow?.man) l.push(it('snow', 'Roll a salt-man', 'There is a heap of salt on the pier, by the wayfinder. It throws well, too. Until 2 January.', ['walk', 'snow']));
  if (pts > 0) l.push(it('points', `${pts} point${pts > 1 ? 's' : ''} to spend`, 'Each one makes you stronger for good. The game can pick for you.', ['show', 'tree'], pts > 2));
  if (toPut(ch) > 0) l.push(it('marks', `${toPut(ch)} mark${toPut(ch) > 1 ? 's' : ''} on the doorframe`, 'You are still learning things after level sixty. Each is a small point, and you can move them whenever you like.', ['show', 'marks'], toPut(ch) > 4));
  if (call > 0) l.push(it('calling', ch.calling ? 'A new gift from your calling' : 'Choose a calling', 'Two paths for your class. Each changes how you fight.', ['show', 'calling'], true));
  if (better) l.push(it('gear', 'Better gear in your bag', `${better} thing${better > 1 ? 's' : ''} you carry beat${better > 1 ? '' : 's'} what you wear.`, ['show', 'gear'], true));
  if (rune) l.push(it('rune', 'A rune with nowhere to be', `${RUNES[rune.r].name} fits a skill you use, and there is room for it.`, ['show', 'skills']));
  if (ch.bag.length >= 34) l.push(it('bag', 'Your bag is nearly full', 'Odile buys what you do not need.', ['show', 'gear', 'trader']));
  // the way on
  if (q) { const z = ZONES[q.zone], low = z.lvl - ch.lvl; l.push(it('story', q.title, low > 2 ? `${q.text} It is ${low} levels above you, so try something else on this page first.` : q.text, ch.open.includes(q.zone) ? ['go', q.zone] : null, low <= 2)); }
  else if (h) l.push(it('high', `High Water: ${h.title}`, `${ZONES[HIGH[h.n - 1].zone].name}, with the sea back in it. Two bosses, and a point for holding it.`, ['go', highId(ch, h.n)], true));
  else if (ch.deep) l.push(it('deep', 'Go deeper', `The Soundings never end. You are at tier ${ch.deep}.`, ['show', 'map', 'deep'], true));
  { const i = KEEPS.findIndex((_, j) => wantKeep(ch, j)); if (mailWaits(ch, day)) l.push(it('post', penOf(ch).o ? 'Oona is waiting for an answer' : penOf(ch).n ? 'A letter from Oona' : 'There is a bottle at the end of the pier', penOf(ch).o ? 'Her bottle is at the end of the pier.' : 'With a letter in it. Somebody took trouble over the cork.', ['walk', 'post'])); if (i >= 0) l.push(it('keep', KEEPS[i].look, `In ${ZONES[KEEPS[i].z].name.replace(/^The /, 'the ')}. It is marked on your map there.`, ch.open.includes(KEEPS[i].z) ? ['go', KEEPS[i].z] : null)); }
  if (pastReady(ch)) { const p = pastOf(ch), q = PASTS[ch.cls].who; l.push(it('past', p.on ? `${q.name.replace(/^A /, 'The ')} is waiting to hear` : p.n ? `${q.name.replace(/^A /, 'The ')} has more to say` : 'Somebody at the harbour knows you', p.n ? 'On the west side, by the stairs.' : `${q.name.replace(/^A /, 'The ')}, ${q.what}. On the west side, by the stairs.`, ['show', 'past'], true)); } else { const g = pastGoal(ch); if (g) l.push(it('past', g.z ? 'Somebody from before' : PASTS[ch.cls].deed.title, `${g.text}.`, g.z ? ['go', g.z] : null)); }
  if (ch.grudge) l.push(it('grudge', `${ch.grudge.name} remembers you`, `It waits in ${ZONES[ch.grudge.z]?.name || 'the dark'} with what it took.`, ch.open.includes(ch.grudge.z) ? ['go', ch.grudge.z] : null));
  { const k = waiting(ch)[0]; if (k) l.push(it('way', `${SKILLS[k].name} can go two ways`, 'You have used it enough to make it your own. Pick one. You can change your mind later.', ['show', 'skills', k])); }
  if (!ch.meal && held(ch) > 3) l.push(it('meal', 'You have enough for a meal', `${held(ch)} things to cook. Any three go in the pot, and a good meal lasts twenty minutes.`, ['show', 'pot']));
  const jar = jarsHeld(ch); if (jar.length) l.push(it('jar', 'You have a bottle to open', 'A tiny sea with one odd rule. A couple of minutes, and a boss at the end.', ['show', 'map', 'dares']));
  // open, and never tried
  const fresh = [];
  { const z = LOOSE_ZONES.find(z => looseLeft(ch, z)), c = z && looseLeft(ch, z); if (z && n >= 2 && (looseCount(ch) < 3 || looseCount(ch) >= 9)) l.push(it('loose', `Loose ends in ${ZONES[z].name.replace(/^The /, 'the ')}`, `${c} small thing${c > 1 ? 's' : ''} left to see to there. All three are worth a passive point. The Map has the clues.`, ['show', 'map', 'places'])); }
  if (n >= 1 && !ch.shells) fresh.push(it('shells', 'Play a game of shells', 'There is a table on the pier. Marn is the easy one.', ['show', 'shells']));
  if (n >= HEIR_AFTER && !heir && ch.gear.weapon) fresh.push(it('heir', 'Keep a weapon for good', 'Tap your weapon, then Keep it for good. It grows with you and remembers bosses.', ['show', 'gear']));
  if (n >= STEED_AFTER && ate(ch) < TRUST) { const f = scraps(ch, keep).length; fresh.push(it('crab', ch.crab ? 'The crab is still hungry' : 'There is a very large crab on the pier', f ? `It eats plain gear, and you have ${f} piece${f > 1 ? 's' : ''}. Feed it ten and you may ride it.` : 'It eats plain gear. Feed it ten pieces and you may ride it.', ['show', 'steed'])); }
  if (ch.run) fresh.unshift(it('fall', 'You left a rope hanging', `The Plumb Line, fathom ${ch.run.n}. Go on, or pull it up and take the pay.`, ['show', 'fall'])); else if (n >= FALL_AFTER && !ch.fall) fresh.push(it('fall', 'Go down the Plumb Line', 'Start with nothing, pick a power after every room, see how deep you get. Nothing is lost.', ['show', 'fall']));
  if (n >= 2 && ch.lvl >= 8 && !ch.yard) fresh.push(it('yard', 'Hit a straw man', 'There is a practice yard by the harbour, where somebody counts what you do. Good for trying out a new weapon.', ['go', 'yard']));
  if (n >= STEED_AFTER && !ch.derby) fresh.push(it('derby', 'Race a crab', 'Three laps, five rivals and a bucket of ink. They lend you the crab.', ['show', 'derby']));
  if (n >= HIRE_AFTER && !ch.mate.hired.length) fresh.push(it('mate', 'You could hire some help', 'Ruda knows people who will come along and fight.', ['show', 'crew']));
  if (n >= HIRE_AFTER && ch.mate.hired.length && !ch.coat && !ch.tips?.coat) fresh.push(it('coat', 'Somebody left a coat on the rack', 'It gets up and fights the way its owner did. A different one every day, and your other characters hang theirs there too.', ['show', 'coats']));
  if (n >= TUB_AFTER && !(ch.tub && eaten(ch.tub))) fresh.push(it('tub', 'Something lives in a bucket on the pier', 'Feed it what you do not need. What it eats decides what it grows into, and then it comes along and fights.', ['show', 'tub']));
  if (n >= 2 && ch.bag.length > 24 && !ch.sold) fresh.push(it('stall', 'Leave something at the Honesty Stall', 'Your bag is filling up. Put a thing out for your friends, at a price or for nothing. Two things are left out for you every day.', ['show', 'stall']));
  if (ch.lvl >= PATTERN_FROM && !ch.pats) fresh.push(it('pats', 'Learn a pattern at the tinker\'s bench', 'Break up a find to keep one of its modifiers for good, then stamp it on what you wear.', ['show', 'gear', 'bench']));
  if (ch.lvl >= AFTER_FROM && !ch.after) fresh.push(it('after', 'Say what you are after', 'Pick the modifiers you want on your gear, and finds that have them get a star and a chime.', ['show', 'after']));
  if (n >= 3 && !ch.tips?.card) fresh.push(it('card', 'Send somebody a postcard', 'A picture of you where you stand, with your own words. It is in the menu, and there is a rack for them at the harbour.', ['show', 'rack']));
  if (n >= FROM && !ch.cellar) fresh.push(it('cellars', 'There is a trapdoor on the pier', 'Eight small cellars full of other people\'s ideas, and one of your own to fill with traps for your friends.', ['show', 'cellars']));
  if (n >= 2 && ch.salt >= costOf(ch, SITES[0]) && !stepsDone(ch)) fresh.push(it('town', 'Rebuild something', 'You have the salt for it. Marn has the drawings, and each building helps you.', ['show', 'build']));
  if (n >= 3 && !ch.sky && ch.deaths < n) fresh.unshift(it('sky', 'Go out in worse weather', 'You make this look easy. Rough weather and storms hurt more and pay a good deal better.', ['show', 'map', 'places']));
  if (n >= WATCH_AFTER && !ch.watch) fresh.push(it('watch', 'Keep the far lamp lit', 'The Long Watch: hold a lighthouse against waves, and pick some help between them.', ['show', 'map', 'dares']));
  if (countLoads(ch.hold) >= 6) fresh.unshift(it('hull', 'Marn is waiting for those loads', `You are carrying ${countLoads(ch.hold)} for the ship. Take them to the end of the north pier.`, ['show', 'hull']));
  if (canGates(ch) && ch.lvl >= GATES_FROM && !ch.gates) fresh.push(it('gates', 'Open the Three Gates', 'The biggest fight there is, and best with a friend or two. The first time always finds something you cannot get anywhere else.', ['show', 'map', 'dares']));
  if (canLast(ch) && !ch.last) fresh.unshift(it('last', 'One last go', 'All six of the Second Chance want to fight you in one evening. Then they are on your side.', ['show', 'map', 'dares']));
  if (beaten(ch).length >= SIZES[0].need && n >= 4 && !ch.dine) fresh.push(it('dine', 'You are invited to dinner', 'By the bosses you have beaten. They fight you a course at a time, and the first dinner always finds a unique.', ['show', 'map', 'dares']));
  if (n >= BALL_AFTER && !ch.ball) fresh.push(it('ball', 'They are one short', 'Buoyball: three a side on the sand, first to five. The Harbour Reserves are not very good and know it.', ['show', 'ball']));
  if (quiltOpen(ch)) { const q = ch.quilt; if (!q) fresh.push(it('quilt', 'Sew yourself a place', 'The Patchwork: every boss leaves a patch, every patch is a room, and you decide which goes next to which. Three are waiting.', ['show', 'quilt'])); else if (ready(ch) && laid(quiltOf(ch).b) > 8) l.push(it('quilt', 'Your Patchwork is ready to walk into', `${laid(q.b)} rooms, all your own doing.`, ['show', 'quilt'])); else if (q.p > 2 && !q.d) l.push(it('quilt', `${q.p} patches to sew on`, 'The Patchwork is on the map, under Dares.', ['show', 'quilt'])); }
  if (bankOpen(ch) && !ch.bank?.n) fresh.push(it('bank', 'Everybody\'s savings are still in there', 'The Countinghouse: stay out of the lantern light, open what you can, and walk out of the door with it before the shutters come down. No fighting needed, if you are good.', ['show', 'map', 'dares']));
  if (lineOpen(ch) && !ch.line?.n) fresh.push(it('line', 'A keg of powder with your name on it', 'The Low Field: lay a line of charges past whatever you want out of the ground, then push. You get a keg a day, and bosses carry more.', ['show', 'map', 'dares']));
  if (redOpen(ch) && !ch.red?.t) fresh.push(it('red', `The sea is red in ${ZONES[redPlace(ch)].name}`, 'The Red Hour: a place that never runs out of creatures, clams that open for pearls, and somebody who wants her hearts back. It moves on every hour.', ['show', 'map', 'dares']));
  if (n >= WHALE_AFTER && !ch.whales) fresh.push(it('whale', 'Hunt the whale', 'The Lament. The first hunt always finds a unique.', ['show', 'map', 'dares']));
  if (ch.quests.includes('q12') && !Object.keys(ch.fish || {}).length) fresh.push(it('fish', 'The sea is back, so is the fishing', 'At the end of the pier.', ['show', 'fish']));
  if (n >= 6 && !ch.race) fresh.push(it('race', 'Race the tide', 'The Tide Table: the same run for everybody, new each week, with medals.', ['show', 'tide']));
  l.push(...fresh.slice(0, 3)); const jobs = ch.jobs?.find(j => j.got >= j.n); if (jobs) l.unshift(it('job', 'A bounty is ready to collect', 'The board on the pier pays.', ['show', 'board'], true));
  const first = l.findIndex(x => x.main); if (first > 0) l.unshift(l.splice(first, 1)[0]); return l.slice(0, 7);
}
