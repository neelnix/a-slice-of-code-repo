// Practice. A skill you use gets better at being yours: after enough kills it splits two ways and you pick one,
// and after a great many more it is second nature. You may change your mind about the way whenever nothing is after you.
import { SKILLS } from './data.js';
// sk: what the way changes about the skill itself. st: added like a rune. way: one of the rune ways. sk.x: something world.js does.
const F = (name, text, sk = {}, st = {}, way) => ({ name, text, sk, st, way }), M = moreDmg => ({ moreDmg });
export const FORKS = {
  swing: [F('Full circle', 'Swings all the way round you, a little softer.', { arc: 3.15 }, M(-10)), F('Heavy hand', 'A narrow blow, much harder, that throws them back.', { arc: .75, knock: .8 }, M(38))],
  slam: [F('Aftershock', 'The ground answers a moment later, wider.', { x: 'after' }, M(-8)), F('Pile driver', 'All of it lands on one small spot.', { r: 1.5, knock: 0 }, M(50))],
  whirl: [F('Riptide', 'The spin drags them in with you.', {}, M(4), 'pull'), F('Long spin', 'Goes on and on: eight strikes for the one price.', { ticks: 8, time: 1.7 }, M(8))],
  leap: [F('Skipping stone', 'Shorter hops, twice as often.', { cd: 1.7, range: 5 }, M(-34)), F('Belly flop', 'Everything for a long way round notices.', { r: 3.7, cd: 4.6 }, M(28))],
  shanty: [F('Marching song', 'The feet get most of it: far faster on them.', { buff: { id: 'shanty', dur: 10, stats: { dmgInc: 18, speed: 12, move: 32 } } }), F('Drinking song', 'It also puts blood back in you.', { buff: { id: 'shanty', dur: 8, stats: { dmgInc: 30, speed: 12, move: 5, regenPct: 3 } } })],
  harpoon: [F('On a line', 'What it hits comes back towards you, and it goes through more.', { pierce: 4 }, M(0), 'pull'), F('Two at once', 'Two harpoons side by side.', { n: 2, spread: .13 }, M(-38))],
  broadside: [F('Full battery', 'Nine bolts, very nearly everywhere.', { n: 9, spread: 1.7 }, M(-14)), F('One barrel', 'All five down the same narrow lane, and further.', { spread: .2, life: .95 }, M(6))],
  keg: [F('Cluster', 'It throws three small kegs when it goes.', { x: 'cluster' }, M(-14)), F('Short fuse', 'Goes off almost at once, and there is always another.', { delay: .3, cd: .8, r: 2.2 }, M(-34))],
  rain: [F('Downpour', 'Falls on a great deal more floor.', { r: 4.2 }, M(-6)), F('Nails', 'Falls on one spot, and holds back whatever stands in it.', { r: 2, x: 'slow' }, M(48))],
  slip: [F('Skipping', 'Shorter, and ready again almost at once.', { cd: 1.2, range: 3.3 }), F('Hard to hold', 'For two seconds after, you are quicker and hard to hit.', { then: { id: 'slip', dur: 2.2, stats: { move: 25, evasionInc: 90 } } })],
  brine: [F('Hail', 'Three small bolts for one large.', { n: 3, spread: .34, splash: 1 }, M(-53)), F('Iceberg', 'Slow, very large, and it bursts like it.', { size: .55, speed: 7.5, splash: 2.3, time: .68, life: 1.5 }, M(26))],
  arc: [F('Ladder', 'Climbs through twice as many of them.', { chains: 9 }, M(-10)), F('One finger', 'Touches one thing, and does not let go of it.', { chains: 0 }, M(85))],
  ghostfire: [F('Slow burn', 'The floor stays alight after it.', {}, M(-14), 'glow'), F('Close heat', 'A smaller ring, and far hotter.', { r: 2.7 }, M(32))],
  maelstrom: [F('Twins', 'Two pools, side by side.', { x: 'twins', r: 2.3 }, M(-4)), F('The deep one', 'Wide, long and slow to come back.', { r: 4.1, dur: 5.6, cd: 5 }, M(22))],
  blink: [F('Far mirror', 'The mirror is a good deal further off.', { range: 9.5 }), F('Broken mirror', 'Cold glass bursts where you leave and where you land.', {}, {}, 'wake')],
  saltward: [F('Crust', 'Most of it goes into your ward.', { buff: { id: 'saltward', dur: 7, stats: { dr: 10, resAll: 15 }, ward: .8 } }), F('Stand fast', 'Shorter, and very nearly a wall.', { buff: { id: 'saltward', dur: 5, stats: { dr: 42, resAll: 25 }, ward: .3 } })],
  drowned: [F('Full crew', 'Six of them, none very good.', { count: 6 }, M(-42)), F('The bosun', 'One, and he is worth it. More crew make him stronger.', { count: 1, x: 'bosun' }, M(210))],
  drag: [F('Two anchors', 'One each way.', {}, M(-6), 'mirror'), F('Long chain', 'Further and wider.', { range: 11.5, width: 2.5 }, M(22))],
  trap: [F('Minefield', 'Eight at once, quicker to set.', { max: 8, cd: .25, time: .28 }, M(-46)), F('Bear trap', 'Two at once. What it catches stays caught for three seconds.', { max: 2, x: 'pin' }, M(42))],
  flare: [F('Sheet', 'Twice as wide.', { arc: 1.25 }, M(-8)), F('Jet', 'A thin line of fire that reaches a long way.', { arc: .3, r: 5.8 }, M(18))],
  lantern: [F('String of lights', 'Five at once.', { max: 5, count: 5, cd: .35 }, M(-30)), F('Lighthouse', 'One, that sees further and never stops.', { max: 1, count: 1, every2: .4, reach: 10 }, M(70))],
  wildfire: [F('Bonfire', 'A great round heap of it instead of a wall.', { x: 'circle' }, M(-6)), F('Slow match', 'Burns twice as long.', { dur: 8 }, M(-22))],
  beacon: [F('Hearth', 'All warmth. You heal nearly twice as fast.', { buff: { id: 'beacon', dur: 8, stats: { regenPct: 6.2, eleInc: 10 } } }), F('Signal fire', 'All light. No healing, and everything burns.', { buff: { id: 'beacon', dur: 8, stats: { crit: 60, eleInc: 55 } } })],
  sun: [F('Noon', 'Stays where you put it, and is much larger.', { speed: 0, r: 3, x: 'there' }, M(-36)), F('Comet', 'Goes a long way very fast.', { speed: 5.4, dur: 2.6, r: 2.4, every: .17 }, M(34))],
  tide: [F('Three waves', 'Three, spread wide.', { n: 3, spread: 1, size: .95 }, M(-54)), F('Tall wave', 'Twice the wave at a walking pace.', { size: 2, speed: 6, life: 1.7 }, M(6))],
  toll: [F('Far bell', 'It carries.', { r: 3.8 }, M(-10)), F('Hand bell', 'Quicker, and closer.', { time: .37, r: 2.2 }, M(-14))],
  knell: [F('Both ends', 'The bell shouts behind you as well.', {}, M(-6), 'mirror'), F('Clapper', 'Very narrow, very far, very loud.', { arc: .24, r: 7 }, M(34))],
  hang: [F('Carillon', 'Four bells, each a little smaller.', { max: 4, count: 4, r: 2.4, cd: .5 }, M(-42)), F('Tenor', 'One great one, heard right across the room.', { max: 1, count: 1, r: 4.3 }, M(36))],
  vespers: [F('Quickstep', 'Everybody faster, on their feet and with their hands.', { buff: { id: 'vespers', dur: 8, stats: { speed: 24, move: 18, areaSize: 20 } } }), F('Slow air', 'Nobody hurries, and nobody falls.', { buff: { id: 'vespers', dur: 9, stats: { dr: 27, areaSize: 30, regenPct: 1.5 } } })],
  hours: [F('Midnight', 'Five rings instead of three, each still wider.', { ticks: 5, r: 3.6 }, M(-32)), F('One o\'clock', 'One ring, with all of it in.', { ticks: 1, r: 8.2 }, M(185))],
  ship: [F('The whole fleet', 'Three smaller ships in a row.', { x: 'fleet', r: 3 }, M(-48)), F('The flagship', 'There was a larger one. It takes longer to arrive.', { r: 6.2, delay: 1.7 }, M(8))],
  longshot: [F('Three lines', 'Three harpoons, spread like fingers.', { x: 'fan', width: 2 }, M(-45)), F('Drawn thin', 'Narrow, longer still, and it hits like a mast.', { width: 1.5, range: 19 }, M(40))],
  spring: [F('Six waves', 'Six lower ones, one behind the other.', { ticks: 6 }, M(-42)), F('The one wave', 'You know which one.', { ticks: 1, width: 14 }, M(170))],
  daybreak: [F('Long summer', 'Ten seconds of it.', { dur: 10 }, M(-38)), F('High noon', 'Closer in, and hard to look at.', { r: 5 }, M(26))],
  castoff: [F('Handful', 'Six small ones, spread wide.', { n: 6, spread: 1.15 }, M(-44)), F('The gaff', 'One great hook. It goes a good deal further.', { n: 1, reach: 10, size: .5 }, M(155))],
  haul: [F('Heave', 'Whatever they catch comes some of the way with them.', {}, M(6), 'pull'), F('Barbed', 'The first hook into anything does most of the work.', { x: 'first' }, M(6))],
  strung: [F('Cat\'s cradle', 'A line from every hook to every other.', { x: 'cradle' }, M(-24)), F('Piano wire', 'Half as long. You would not want to walk into it.', { dur: 2.4, every: .3 }, M(62))],
  sealegs: [F('Wide stance', 'Less quick, and much harder to knock over.', { buff: { id: 'sealegs', dur: 8, stats: { evasionInc: 50, dr: 16, regenPct: 1.5 } } }), F('Following sea', 'Everything is downhill.', { buff: { id: 'sealegs', dur: 8, stats: { evasionInc: 50, move: 28, speed: 14 } } })],
  landing: [F('Fine mesh', 'What it catches stays caught for three seconds.', { x: 'pin' }, M(-8)), F('Purse seine', 'Much wider, with ten hooks on it.', { r: 3.9, hooks: 10, cd: 4.4 }, M(28))],
  reelin: [F('Slack line', 'Shorter hops, and ready again almost at once.', { cd: 1.4, range: 3.4 }), F('Boarding party', 'You arrive swinging: three seconds of quicker hands.', { then: { id: 'reelin', dur: 3, stats: { atkSpeed: 28, dmgInc: 15 } } })],
  heave: [F('Skittles', 'It bounces, and comes down once more further on.', { x: 'bounce' }, M(-10)), F('The big one', 'You find something heavier. It takes a while to find another.', { r: 3.6, cd: 5.6 }, M(80))],
  strafe: [F('Both barrels', 'Never the same one twice running, if there is anybody else.', { x: 'both', ticks: 18 }, M(-12)), F('Steady hands', 'Seven shots, each one meant.', { ticks: 7, pierce: 3 }, M(92))],
  spout: [F('Three little ones', 'They do not stay together.', { x: 'three', r: 1.05 }, M(-52)), F('It likes you', 'It goes round and round you instead, for ten seconds.', { x: 'near', dur: 10, cd: 9 }, M(-6))],
  moths: [F('A cloud of them', 'Twenty, and rather small.', { count: 20, every2: .17, r: 1 }, M(-36)), F('Hawkmoths', 'Five. You can hear them.', { count: 5, r: 1.7, every2: .55 }, M(95))],
  hush: [F('The long quiet', 'It lasts almost twice as long, so there is more to put by.', { dur: 4.2 }, M(-6)), F('Library', 'The quiet goes where you go.', { x: 'walk', r: 3.4 }, M(12))],
  chum: [F('Twice', 'It comes back for the bucket.', { x: 'twice' }, M(-36)), F('A bigger one', 'Slower to arrive. You will know.', { r: 3.7, delay: 1.5, cd: 6.5 }, M(26))],
  brace: [F('Parry', 'Barely a moment. But if something does land in it, it comes back doubled.', { x: 'parry', dur: .65, cd: 3.6 }, M(-12)), F('Bulkhead', 'Three seconds, and friends near you are half covered too.', { x: 'all', dur: 3, cd: 9 }, M(-8))],
  swinger: [F('All the way round', 'A whole turn, and twice as many shots.', { turn: 2, ticks: 18, time: 1.8, cd: 8 }, M(-18)), F('Short line', 'A quarter turn, and ready again soon.', { turn: .5, ticks: 6, time: .5, cd: 3.2 }, M(4))],
  ice: [F('Thin ice', 'It breaks after carrying ten blows, and there is more under it.', { x: 'thin', cd: 6 }, M(42)), F('The rink', 'Half as wide again, for nine seconds.', { r: 5, dur: 9, cd: 10 }, M(-20))],
  sweep: [F('Two lights', 'One beam each way.', { x: 'two' }, M(-38)), F('It has seen you', 'It finds somebody and stays on them.', { x: 'stay' }, M(-4))],
  carillon: [F('Full peal', 'Fourteen of them, a little lighter.', { ticks: 14, every2: .13 }, M(-42)), F('All for one', 'Every bell on the same head, for as long as it is there.', { x: 'one' }, M(-6))],
  splice: [F('Daisy chain', 'Everybody on one line, up to twelve. They all meet in the middle.', { x: 'all' }, M(-10)), F('And again', 'Half a second later, whoever is left gets tied to somebody else.', { x: 'again' }, M(-34))],
  turn: [F('Trench', 'Narrow and a good deal deeper.', { arc: .42, r: 3.6 }, M(34)), F('Quick spade', 'Every second one turns something up.', { x: 'often' }, M(2))],
  getup: [F('Big lads', 'Half as many of them. Look at the size of that one, though.', { x: 'few' }, M(6)), F('Day labour', 'Three more than you ought to have, none of them very good.', { x: 'many' }, M(-30))],
  orders: [F('Dig in', 'Whatever they land on stays where it is for a bit.', { x: 'dig' }, M(-10)), F('Chop chop', 'Ready again in half the time.', { cd: 1.7 }, M(-34))],
  overtime: [F('Tea break', 'Everybody sits down for a second. It heals you, for longer.', { buff: { id: 'overtime', dur: 11, stats: { minionMore: 20, dr: 14, regenPct: 2.5 } } }), F('Double time', 'Five seconds of it, and no talking.', { buff: { id: 'overtime', dur: 5, stats: { minionMore: 95, speed: 18 } } })],
  disturb: [F('All of them', 'Ten mounds instead of five.', { x: 'all', cd: 1.7 }, M(26)), F('Up you come', 'A hand is left standing in every hole, for a little while.', { x: 'rise' }, M(-10))],
  under: [F('Leave a man', 'Somebody gets up where you went down, and covers for you.', { x: 'man' }), F('The deep way', 'You come up a long way off.', { range: 8.5, cd: 4.6 })],
  cutbite: [F('Longer knife', 'You reach further. As a seal you do too, which is worse for them.', { r: 2.8, seal: { r: 3 } }, M(-6)), F('Worry it', 'Quicker cuts. As a seal, three of them bitten instead of one.', { x: 'worry', time: .4, seal: { x: 'worry', time: .56 } }, M(-14))],
  tailheel: [F('Twice round', 'Again, a moment later, and wider.', { x: 'after', cd: .8 }, M(4)), F('Your back into it', 'Slower. Much harder.', { time: .85, seal: { time: 1.05 } }, M(48))],
  roughsea: [F('And back', 'A fourth cut. As a seal, you come back the way you went.', { ticks: 4, seal: { x: 'back', ticks: undefined } }, M(-8)), F('Long swell', 'Longer steps, and a longer roll.', { step: 1.3, r: 2.6, seal: { range: 9 } }, M(6))],
  haulout: [F('All day', 'It lasts half as long again, and you are in no hurry.', { buff: { id: 'haulout', dur: 13, stats: { atkSpeed: 12, crit: 45, move: 5 } }, seal: { buff: { id: 'haulout', dur: 13, stats: { dr: 16, regenPct: 2.4 } } } }), F('Both sides', 'Some of each, whichever you happen to be.', { buff: { id: 'haulout', dur: 8, stats: { atkSpeed: 12, crit: 35, dr: 12, regenPct: 1.8 } }, seal: { buff: { id: 'haulout', dur: 8, stats: { atkSpeed: 12, crit: 35, dr: 12, regenPct: 1.8 } } } })],
  selksong: [F('A cold verse', 'It chills them as well, and carries further.', { x: 'hush', r: 6.6, seal: { r: 6 } }, M(-8)), F('Short and loud', 'Ready again much sooner.', { cd: 1.9 }, M(-18))],
  pelt: [F('Splash', 'Whatever is near when you change gets some of it.', { x: 'splash' }), F('Further out', 'You go half as far again.', { range: 7.4, cd: 3, seal: { range: 8 } })],
  colony: [F('The old bull', 'One. He is enormous.', { x: 'old', count2: 1, r: 1.9, seal: { r: 3.1, x: 'pile' } }, M(45)), F('Cousins came too', 'Two more than you called.', { count2: 5 }, M(-24))],
  ninth: [F('And the tenth', 'There is another one behind it.', { x: 'tenth' }, M(-8)), F('Spring tide', 'Wider, and it takes longer to come round.', { r: 4.3, cd: 8, seal: { r: 2.3 } }, M(16))],
  foreman: [F('Two of them', 'Smaller, and they do not get on.', { x: 'two' }, M(4)), F('A voice like that', 'Hands within earshot of him hit a third harder.', { x: 'shout' }, M(-15))],
  opengrave: [F('Family plot', 'Half as wide again.', { r: 4.3 }, M(-20)), F('No bottom', 'Small things that are nearly done for do not come out.', { x: 'gulp' }, M(4))],
  dealt: [F('Two at a time', 'Two cards, side by side, and both are dealt to you.', { n: 2, spread: .15, deal: 2 }, M(-45)), F('Paper cut', 'Thrown hard and flat. It goes through a whole row of them.', { pierce: 5, speed: 20 }, M(12))],
  callit: [F('Small stakes', 'A pair pays like three of a kind. Nothing pays more than a full house.', { x: 'small' }, M(-4)), F('Slow roll', 'You take your time turning them over. Wider, and much harder.', { delay: .7, r: 2.7, time: .5 }, M(30))],
  riffle: [F('All the way round', 'Eight cards, one for everybody.', { n: 8, spread: 6.283 }, M(40)), F('From the bottom', 'Three. All of them are dealt to you, and you are ready again sooner.', { n: 3, spread: .3, deal: 3, cd: .9 }, M(8))],
  ante: [F('All in', 'A quarter of your life, and the next hand lands twice as hard.', { stake: .25, up: 2 }), F('Small blind', 'It costs nothing and is ready sooner. The next hand is only a quarter harder.', { stake: 0, up: 1.25, cd: 6 })],
  cardhouse: [F('With a balcony', 'A bigger one. It takes longer to get your breath back.', { r: 3.3, cd: 6 }, M(20)), F('Two bungalows', 'Two up at once, and small.', { max: 2, cd: 2.6, r: 2.2 }, M(-28))],
  cutdeck: [F('Burn and turn', 'What goes back in the deck goes by way of whoever is nearest.', { x: 'burn' }), F('A long way off', 'You go half as far again.', { range: 7.4, cd: 3 })],
  court: [F('In session', 'They stay nearly twice as long.', { dur: 14, cd: 11 }, M(-6)), F('Off with his head', 'Five seconds, close in, and in a very bad mood.', { dur: 5, out: 1.4 }, M(72))],
  pickup: [F('And the other deck', 'Seven more of them come down.', { ticks: 17, cd: 8 }, M(-16)), F('All in one place', 'A much smaller mess.', { r: 2.1 }, M(36))],
  clout: [F('Both hands', 'Slower, wider, and a good deal harder. It shoves.', { time: .68, r: 2.6, arc: 1.4, knock: .6, coal: 12 }, M(42)), F('Tap, tap, tap', 'Quick and light. The pressure climbs much faster.', { time: .36, coal: 9 }, M(-22))],
  valve: [F('Out of both ends', 'Behind you as well.', { x: 'both' }, M(-14)), F('Through a pinhole', 'Half as wide, half as far again.', { arc: .28, r: 6.2 }, M(24))],
  coals: [F('The whole scuttle', 'Nine lumps, all over the place.', { n: 9, spread: 2.2 }, M(-22)), F('One big one', 'It is still a shovelful.', { n: 1, r: 2.1 }, M(75))],
  brew: [F('Good and strong', 'The spoon stands up in it. You hit harder and quicker instead.', { x: 'strong', sip: .06 }), F('Out of the pot', 'Ready sooner, and uses half the steam.', { cd: 8, spend: 15, sip: .09 })],
  radiator: [F('The one in the hall', 'Wider, and it stays longer.', { r: 3.3, dur: 13 }, M(-12)), F('Everybody round it', 'It is cold out. They come and stand near it.', { x: 'hold' }, M(-10))],
  backfire: [F('Properly blocked', 'Twice the steam, twice the cloud.', { spend: 40, r: 2.4 }, M(45)), F('A long way off', 'You go half as far again.', { range: 7.4, cd: 3 })],
  train: [F('Excursion special', 'Six coaches on. It takes a while to go past.', { cars: 7, cd: 9 }), F('Light engine', 'No coaches, no waiting, and nothing to slow it down.', { cars: 1, delay: .25, v: 22, cd: 5.5 }, M(28))],
  knockoff: [F('Half day', 'Not as loud, and twice as often.', { cd: 4.5 }, M(-32)), F('Heard in town', 'Half as far again.', { r: 7.2 }, M(-8))],
  fullsteam: [F('Weld it shut', 'Four seconds longer.', { buff: { id: 'fullsteam', dur: 13, stats: { speed: 8, dr: 8 } } }, M(-14)), F('Hold my coat', 'Only five seconds, much quicker and much harder to hurt.', { buff: { id: 'fullsteam', dur: 5, stats: { speed: 26, dr: 20 } } }, M(20))],
  housewins: [F('Late licence', 'Your luck lasts five seconds longer.', { buff: { id: 'housewins', dur: 14, stats: { speed: 8, dr: 8 } } }, M(-14)), F('One last hand', 'It leaves you holding a straight flush. Your luck does not last.', { x: 'last', buff: { id: 'housewins', dur: 4, stats: { speed: 10, dr: 8 } } })],
  bothskins: [F('A long cry', 'Four seconds more, and it heals you.', { x: 'long', buff: { id: 'bothskins', dur: 13, stats: { speed: 8, dr: 10 } } }, M(-30)), F('One big sob', 'The sea comes up a great deal harder. It does not stay as long.', { buff: { id: 'bothskins', dur: 6, stats: { speed: 16, dr: 10 } } }, M(70))],
  shift: [F('Management', 'Three foremen instead of eight hands.', { x: 'boss' }), F('Clocking off', 'Each of them goes off when the shift ends.', { x: 'goes' }, M(-14))],
  longline: [F('The whole box', 'Six rings of them.', { ticks: 6, r: 7.6 }, M(-46)), F('One with a name', 'Four hooks a ring, each meant for something you could describe.', { per: 4 }, M(60))],
  greatbell: [F('Twelve strokes', 'Midnight, all of it.', { ticks: 12 }, M(-42)), F('The cracked bell', 'Three strokes. You hear them for a week.', { ticks: 3, r: 7.5 }, M(95))],
};
const dealt = sk => !!(sk.eff || sk.base);
export const steps = sid => { const sk = SKILLS[sid]; return sk.great ? [25, 200] : dealt(sk) ? [60, 600] : [30, 250]; }; // the first opens the ways, the second makes it second nature
export const MASTER = 12; // percent more, or that much sooner for skills that deal none
const made = {};
// The skill as you do it.
export const skillOf = (sid, v, seal) => {
  const s = SKILLS[sid], w = v && FORKS[sid]?.[v - 1]; if (seal && s?.seal) return made[sid + (w ? v : 0) + 'seal'] ||= { ...s, ...w?.sk, ...s.seal, ...w?.sk?.seal }; // a few skills are something else again in a sealskin
  return w ? made[sid + v] ||= { ...s, ...w.sk } : s;
};
export const wayOf = (ch, sid) => { const h = ch.hand?.[sid]; return h?.v && h.n >= steps(sid)[0] ? h.v : 0; };
export const mastered = (ch, sid) => (ch.hand?.[sid]?.n || 0) >= steps(sid)[1];
export const waiting = ch => Object.keys(ch.hand || {}).filter(k => ch.hand[k].n >= steps(k)[0] && !ch.hand[k].v);
export function practise(ch, sid, by = 1) { // returns 1 when the ways open, 2 when it becomes second nature
  if (!FORKS[sid]) return 0; const h = (ch.hand ||= {})[sid] ||= { n: 0, v: 0 }, [a, b] = steps(sid), was = h.n; h.n = Math.min(99999, h.n + by); return was < a && h.n >= a ? 1 : was < b && h.n >= b ? 2 : 0;
}
export function takeWay(ch, sid, v) { const h = ch.hand?.[sid]; if (!h || h.n < steps(sid)[0] || !FORKS[sid][v - 1]) return false; h.v = v; return true; }
export function safeHand(raw) { const o = {}; for (const k in FORKS) { const h = raw?.[k], n = Math.min(99999, Math.floor(+h?.n) || 0); if (n > 0) o[k] = { n, v: n >= steps(k)[0] && (h.v === 1 || h.v === 2) ? h.v : 0 }; } return Object.keys(o).length ? o : undefined; }
