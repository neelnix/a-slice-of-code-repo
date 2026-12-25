// Callings: from level 14 a character leans one way or the other. Four points in the end, five gifts to choose from.
export const CALL_LEVELS = [14, 19, 24, 29];
export const CALLINGS = {
  anchorite: { cls: 'breaker', name: 'Anchorite', icon: 'drag', blurb: 'Pick a spot. Let them come. Let them regret it.', perks: [
    ['Rooted', { rooted: 32 }], ['Barnacle hide', { thornsLife: 11, armourInc: 25 }], ['Not yet', { undying: 1, lifeRegen: 8 }], ['Dead reckoning', { lifeToDmg: 13, lifeInc: 8 }], ['Lee of the rock', { dr: 7, resAll: 14 }]] },
  reaver: { cls: 'breaker', name: 'Reaver', icon: 'whirl', blurb: 'Every fall makes the next one quicker.', perks: [
    ['Red tide', { rage: 3, lifeKill: 14 }], ['Clean cut', { finish: 14 }], ['Big game', { bossDmg: 26 }], ['Wide water', { areaSize: 20, areaInc: 25 }], ['Bleeding out', { lowDmg: 35, leech: 3 }]] },
  powder: { cls: 'harpooner', name: 'Powder monkey', icon: 'keg', blurb: 'There is no problem a keg cannot make louder.', perks: [
    ['Chain reaction', { powder: 13 }], ['Short fuse', { dashKeg: 1, cdr: 12 }], ['Everything burns', { asFire: 18, ailment: 45 }], ['Loud arguments', { critBlast: 30, crit: 25 }], ['Stoked', { scorched: 28 }]] },
  stalker: { cls: 'harpooner', name: 'Gale stalker', icon: 'slip', blurb: 'They hear the harpoon after it has left.', perks: [
    ['First blood', { firstBlood: 65 }], ['Riposte', { riposte: 1, evasionInc: 45 }], ['Long view', { farDmg: 26 }], ['Second barb', { proj: 1, pierce: 1 }], ['Nothing but wind', { move: 9, crit: 45, critMult: 15 }]] },
  captain: { cls: 'tidecaller', name: 'Drowned captain', icon: 'drowned', blurb: 'The crew never signed off. Neither did you.', perks: [
    ['Full crew', { minions: 3 }], ['Press gang', { raise: 22 }], ['Hard masters', { minionMore: 60 }], ['Human shield', { sacrifice: 30 }], ['Going down together', { minionBurst: 260 }]] },
  stormpriest: { cls: 'tidecaller', name: 'Storm priest', icon: 'arc', blurb: 'The sky still answers, if you shout.', perks: [
    ['Said twice', { repeat: 22 }], ['Brittle', { frostbite: 26, ailment: 20 }], ['Offering', { wardKill: 9, ward: 30 }], ['Forked tongue', { chain: 2, stormInc: 45 }], ['Pearl and thunder', { wardToDmg: 9, wardInc: 25 }]] },
  lighthouse: { cls: 'lamplighter', name: 'Lighthouse keeper', icon: 'lantern', blurb: 'One light keeps a ship off the rocks. You have several.', perks: [
    ['Another light', { lamps: 1 }], ['Trimmed wicks', { lampHaste: 32 }], ['Bright glass', { lampMore: 34 }], ['In the beam', { nearLamp: 24 }], ['Long watch', { regenPct: 1.2, lifeInc: 8, resAll: 10 }]] },
  firebug: { cls: 'lamplighter', name: 'Firebug', icon: 'wildfire', blurb: 'You only meant to light the one.', perks: [
    ['It spreads', { spread: 1, ailment: 40 }], ['Stoked', { scorched: 28 }], ['Accelerant', { fireInc: 35, areaSize: 18 }], ['Flash point', { critBlast: 28, crit: 30 }], ['Heat haze', { move: 8, castSpeed: 14, dr: 5 }]] },
  gillnetter: { cls: 'longliner', name: 'Gillnetter', icon: 'landing', blurb: 'Set it, leave it, come back for what is in it.', perks: [
    ['Fine twine', { strungMore: 45 }], ['Left in the floor', { snag: 60 }], ['Full hold', { haulHeal: 1.5 }], ['Wide water', { areaSize: 20, areaInc: 25 }], ['Slack line', { dr: 7, evasionInc: 40 }]] },
  hooksmith: { cls: 'longliner', name: 'Hooksmith', icon: 'castoff', blurb: 'One good hook is worth ten. You have brought eleven.', perks: [
    ['One more', { hooks: 1 }], ['Barbs', { haulMore: 32 }], ['Long haul', { farHaul: 45 }], ['Quick hands', { atkSpeed: 15 }], ['Whetstone', { crit: 50, critMult: 20 }]] },
  gang: { cls: 'dredger', name: 'Gangmaster', icon: 'getup', blurb: 'You have never lost a man. You know where every one of them is buried.', perks: [
    ['One more pair', { minions: 2 }], ['Piece work', { minionMore: 45 }], ['Good boots', { handLife: 60 }], ['You go first', { sacrifice: 28 }], ['Shovels up', { castSpeed: 10, dr: 6, lifeInc: 8 }]] },
  resurrect: { cls: 'dredger', name: 'Resurrectionist', icon: 'disturb', blurb: 'Strictly speaking it is not robbing if they come with you.', perks: [
    ['Shallow work', { graveMore: 45 }], ['Grave goods', { graveHeal: 2.5 }], ['No rest', { raise: 25 }], ['Parting gift', { minionBurst: 320 }], ['Heavy clay', { areaSize: 18, armourInc: 25, resAll: 8 }]] },
  beach: { cls: 'selkie', name: 'Beachmaster', icon: 'colony', blurb: 'It is your beach. You have the scars to prove it, and so does everybody else.', perks: [
    ['Bull weight', { sealMore: 26 }], ['Blubber', { sealDr: 14, lifeInc: 10 }], ['Bigger family', { pups: 2 }], ['Teeth', { leech: 2, bossDmg: 22 }], ['Room to turn round', { areaSize: 20, areaInc: 25 }]] },
  chief: { cls: 'fitter', name: 'Chief Engineer', icon: 'valve', blurb: 'You know what every dial means, and what every noise means, and which ones to worry about.', perks: [
    ['A good seal', { keepSteam: 25 }], ['Full bore', { ventMore: 26 }], ['Bleed the pipes', { ventHeal: 4, lifeInc: 8 }], ['Wide bore', { areaSize: 18, areaInc: 25 }], ['Regular servicing', { dr: 8, bossDmg: 18 }]] },
  runaway: { cls: 'fitter', name: 'Runaway', icon: 'fullsteam', blurb: 'The brakes came off a while ago. You have been meaning to mention it.', perks: [
    ['More coal', { stoke: 30, atkSpeed: 6 }], ['It does that', { burstMore: 60, burstHeal: 5 }], ['Red is a colour like any other', { redMore: 20 }], ['No brakes', { move: 9, cdr: 12 }], ['Cast iron', { armourInc: 45, lifeInc: 12, thorns: 30 }]] },
  spider: { cls: 'rigger', name: 'Spider', icon: 'peg', blurb: 'You do not go to them. You have never had to go to them.', perks: [
    ['Good tarred hemp', { ropeMore: 28 }], ['One more for luck', { pegUp: 1 }], ['Come into the parlour', { fenceMore: 20 }], ['Mind your step', { tripHeal: 2, lifeInc: 8 }], ['Everybody out', { heaveMore: 26, areaSize: 8 }]] },
  bosun: { cls: 'rigger', name: 'Bosun', icon: 'boom', blurb: 'You have a very loud voice and a very short rope.', perks: [
    ['The short end', { meleeInc: 40, atkSpeed: 6 }], ['Sea legs', { evasionInc: 40, move: 8 }], ['All hands', { heaveMore: 30 }], ['Room to swing it', { areaSize: 18, areaInc: 25 }], ['Tough as old rope', { dr: 8, lifeInc: 10, bossDmg: 15 }]] },
  aeronaut: { cls: 'kiter', name: 'Aeronaut', icon: 'updraft', blurb: 'The ground is somewhere you go to buy more string.', perks: [
    ['Another forty yards', { stringInc: 20 }], ['Hardly touching it', { move: 9, evasionInc: 30 }], ['Round and round', { kiteMore: 45 }], ['Sea air', { liftHeal: .6, lifeInc: 8 }], ['Getting the hang of it', { dr: 8, bossDmg: 18 }]] },
  stormchaser: { cls: 'kiter', name: 'Stormchaser', icon: 'kitekey', blurb: 'You have been struck eleven times. You are starting to look forward to it.', perks: [
    ['Straight down', { swoopMore: 24 }], ['One more on the end', { tailUp: 1 }], ['Struck again', { stormInc: 45 }], ['A wider wing', { areaSize: 18, areaInc: 25 }], ['Rubber boots', { resAll: 8, lifeInc: 12 }]] },
  croupier: { cls: 'sharp', name: 'The House', icon: 'cardhouse', blurb: 'You are not lucky. You own the table.', perks: [
    ['The house edge', { callMore: 24 }], ['Up the sleeve', { sleeve: 2 }], ['Drinks are free', { callHeal: 6, lifeInc: 10 }], ['A bigger table', { areaSize: 20, areaInc: 25 }], ['Nobody storms out', { dr: 8, bossDmg: 18 }]] },
  mountebank: { cls: 'sharp', name: 'Mountebank', icon: 'riffle', blurb: 'Watch the hands. Not that one.', perks: [
    ['Second deal', { drawTwo: 40 }], ['Flick of the wrist', { atkSpeed: 16 }], ['One behind the other', { proj: 1 }], ['Marked backs', { crit: 45, critMult: 20 }], ['Gone by morning', { evasionInc: 45, move: 7, cdr: 12 }]] },
  tears: { cls: 'selkie', name: 'Tidewalker', icon: 'pelt', blurb: 'You never could stay one thing for very long.', perks: [
    ['Still wet', { molt: 55 }], ['Cold comes off you', { moltWave: 130 }], ['In and out', { cdr: 22, moltHeal: 3 }], ['Quick on land', { feetMore: 18, atkSpeed: 8 }], ['Slippery', { evasionInc: 45, dr: 6, move: 6 }]] },
  carillon: { cls: 'bellringer', name: 'Carillonneur', icon: 'hang', blurb: 'One bell is a warning. Three is a conversation.', perks: [
    ['Third voice', { bells: 1 }], ['Good bronze', { bellMore: 40 }], ['Under the bells', { nearBell: 22 }], ['Overtones', { repeat: 20 }], ['Long rope', { castSpeed: 10, lifeInc: 8, resAll: 8 }]] },
  sexton: { cls: 'bellringer', name: 'Sexton', icon: 'hours', blurb: 'Somebody has to count them out.', perks: [
    ['Waltz time', { quick: 1 }], ['Heavy clapper', { pealMore: 45 }], ['Passing bell', { pealHeal: 5 }], ['Last rites', { finish: 12, bossDmg: 10 }], ['Thick walls', { dr: 7, armourInc: 30 }]] },
};
export const callingPoints = ch => CALL_LEVELS.filter(l => ch.lvl >= l).length - (ch.calling?.perks.length || 0);
export const callingCost = ch => ch.lvl * 40;
export const callingStats = ch => { const c = CALLINGS[ch.calling?.id]; return c && c.cls === ch.cls ? ch.calling.perks.map(i => c.perks[i]?.[1] || {}) : []; };
export function chooseCalling(ch, id) { if (ch.calling || ch.lvl < CALL_LEVELS[0] || CALLINGS[id]?.cls !== ch.cls) return false; ch.calling = { id, perks: [] }; return true; }
export function takePerk(ch, i) { const c = CALLINGS[ch.calling?.id]; if (!c?.perks[i] || callingPoints(ch) < 1 || ch.calling.perks.includes(i)) return false; ch.calling.perks.push(i); return true; }
export function leaveCalling(ch) { if (!ch.calling || ch.salt < callingCost(ch)) return false; ch.salt -= callingCost(ch); ch.calling = null; return true; }
export function safeCalling(raw, cls, lvl) { const c = CALLINGS[raw?.id]; if (!c || c.cls !== cls || lvl < CALL_LEVELS[0]) return null; return { id: raw.id, perks: [...new Set(Array.isArray(raw.perks) ? raw.perks : [])].filter(i => c.perks[i]).slice(0, CALL_LEVELS.filter(l => lvl >= l).length) }; }
