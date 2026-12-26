// Bounties and the logbook: reasons to go back.
import { CLASSES, ZONES, ZONE_ORDER, QUESTS, MONSTERS, CURRENCY, RUNES, DEEP_MODS, BASES, xpNeed } from './data.js';
import { Rng } from './rng.js';
import { makeItem } from './items.js';
import { gainXp, BAG } from './character.js';

const pick = a => a[Math.random() * a.length | 0], int = (a, b) => a + (Math.random() * (b - a + 1) | 0);
export const RUN = 5; // every fifth bounty pays with a unique
const many = n => { n = n.toLowerCase(); return /(fry|drowned)$/.test(n) ? n : n + 's'; };
// kind -> how many, what to say
const KINDS = {
  slay: { n: () => int(12, 20), text: j => `Kill ${j.n} ${many(MONSTERS[j.type].name)}`, mult: 1 },
  lead: { n: () => 3, text: j => 'Kill 3 rare leaders', mult: 1.2 },
  boss: { n: () => 1, text: j => `Kill ${MONSTERS[ZONES[j.z].boss].name} again`, mult: 1.6 },
  chest: { n: () => 3, text: j => 'Open 3 chests', mult: 1.1 },
  shrine: { n: () => 2, text: j => 'Pray at 2 shrines', mult: .9 },
};
export const jobText = j => KINDS[j.k].text(j);
export const jobZone = j => `${j.z}+${j.lvl}`;
export const jobsOpen = ch => ch.quests.length > 0;
const places = ch => ZONE_ORDER.filter(z => QUESTS.some(q => q.zone === z && ch.quests.includes(q.id)));
export function makeJob(ch, not = []) {
  const zs = places(ch), free = zs.filter(z => !not.some(j => j.z === z)), z = pick(free.length ? free : zs), used = not.map(j => j.k), k = pick(Object.keys(KINDS).filter(k => !used.includes(k))), lvl = Math.min(99, Math.max(ZONES[z].lvl, ch.lvl)), m = KINDS[k].mult;
  const j = { k, z, lvl, n: KINDS[k].n(), got: 0, salt: Math.round((50 + lvl * 22) * m), xp: Math.round(xpNeed(lvl) * .1 * m) }; if (k === 'slay') j.type = pick(ZONES[z].mobs);
  const r = Math.random(); if (r < .45) { j.cur = pick(['making', 'chaos', 'growth', 'lye']); j.cn = j.cur === 'lye' ? 3 : j.cur === 'growth' ? 1 : 2; } else if (r < .62) j.rune = pick(Object.keys(RUNES)); else j.rare = 1;
  return j;
}
// Keeps three on the board, and brings untouched ones up to your level.
export function fillJobs(ch) { if (!jobsOpen(ch)) return; ch.jobs = ch.jobs.filter(j => j.got > 0 || ch.lvl - j.lvl < 3); while (ch.jobs.length < 3) ch.jobs.push(makeJob(ch, ch.jobs)); }
export function progress(ch, def, k, type) {
  const out = []; for (const j of ch.jobs || []) if (j.k === k && j.got < j.n && (def.base || def.id) === j.z && def.lvl >= j.lvl - 2 && (k !== 'slay' || j.type === type)) { j.got++; out.push(j); } return out;
}
export const swapCost = ch => 20 + ch.lvl * 8;
export function swapJob(ch, i) { if (!ch.jobs[i] || ch.salt < swapCost(ch)) return false; ch.salt -= swapCost(ch); const rest = ch.jobs.filter((_, x) => x !== i); ch.jobs[i] = makeJob(ch, [...rest, ch.jobs[i]]); return true; }
// Pays out. Returns { ups, item, sure } or null when it cannot be claimed.
export function claimJob(ch, i) {
  const j = ch.jobs[i]; if (!j || j.got < j.n) return null; const sure = (ch.jobN + 1) % RUN === 0, wants = (j.rare ? 1 : 0) + (sure ? 1 : 0); if (ch.bag.length + wants > BAG) return { full: true };
  ch.jobN++; ch.salt += j.salt; const items = []; if (j.cur) ch.cur[j.cur] = (ch.cur[j.cur] || 0) + j.cn; if (j.rune) ch.runes[j.rune] = Math.min(10, (ch.runes[j.rune] || 0) + 1); if (j.rare) items.push(makeItem({ lvl: j.lvl + 1, rar: 2 })); if (sure) items.push(makeItem({ lvl: j.lvl + 2, rar: 3 }));
  ch.bag.push(...items); const ups = gainXp(ch, j.xp); ch.jobs.splice(i, 1); fillJobs(ch); return { ups, items, sure };
}
export const jobReward = j => [`${j.salt} salt`, j.cur ? `${j.cn} ${CURRENCY[j.cur].name.toLowerCase()}` : j.rune ? `the rune ${RUNES[j.rune].name}` : 'a rare item'].join(', ');
export function safeJobs(raw) { return (Array.isArray(raw) ? raw : []).filter(j => j && KINDS[j.k] && ZONES[j.z] && !ZONES[j.z].town && Number.isFinite(j.lvl + j.n + j.got + j.salt + j.xp) && (j.k !== 'slay' || MONSTERS[j.type]) && (!j.cur || CURRENCY[j.cur]) && (!j.rune || RUNES[j.rune])).slice(0, 3); }

// ---------- today's Sounding ----------
// The same boss and wagers for everyone on a given day, at a depth that suits you. The first win of the day pays.
export const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export function daily(ch, day = today()) {
  const rng = new Rng('daily' + day), boss = rng.pick(['pinch', 'morrow', 'bishop', 'gaoler', 'crucible', 'fathom', 'anglermother', 'saint', 'returning']), mods = rng.shuffle(Object.keys(DEEP_MODS)).slice(0, 2), tier = Math.max(1, Math.min(ch.deep || 1, Math.floor((ch.lvl - 20) / 2)));
  const tail = `.${mods.map(k => k[0]).sort().join('')}.${boss}`; return { id: `deep${tier}${tail}`, tail, tier, boss, mods, done: ch.day === day, day };
}
export function winDaily(ch, zoneId, lvl) {
  const d = daily(ch); if (d.done || !zoneId.endsWith(d.tail) || parseInt(zoneId.slice(4)) < d.tier - 1) return null; ch.day = d.day; ch.cur.making = (ch.cur.making || 0) + 3; ch.cur.chaos = (ch.cur.chaos || 0) + 3; return makeItem({ lvl, rar: 3 });
}
// ---------- Odile's mystery items ----------
export const mysteryCost = ch => 30 + ch.lvl * 40;
export function mystery(ch, slot) {
  if (ch.salt < mysteryCost(ch) || ch.bag.length >= BAG) return null; ch.salt -= mysteryCost(ch); const r = Math.random(), rar = r < .05 ? 3 : r < .4 ? 2 : 1, fam = CLASSES[ch.cls].fam;
  const it = makeItem({ lvl: ch.lvl + 1, rar, slot, base: slot === 'weapon' && rar < 3 ? pick(BASES.filter(b => b.slot === 'weapon' && b.fam === fam)).id : undefined }); ch.bag.push(it); return it;
}

// ---------- logbook ----------
export const STEPS = { mob: [20, 150, 600], boss: [1, 5, 20], once: [1, 3, 10] };
const stepsFor = t => MONSTERS[t].hoard || MONSTERS[t].treasure ? STEPS.once : MONSTERS[t].boss ? STEPS.boss : STEPS.mob;
export const starsOf = (t, n) => stepsFor(t).filter(s => n >= s).length;
export const nextStep = (t, n) => stepsFor(t).find(s => n < s) || null;
export const stars = ch => { let s = 0; for (const t in ch.book || {}) if (MONSTERS[t]) s += starsOf(t, ch.book[t]); return s; };
export const STAR_RARITY = 1;
export const safeBook = raw => Object.fromEntries(Object.entries(raw && typeof raw === 'object' ? raw : {}).filter(([k, v]) => MONSTERS[k] && Number.isFinite(v) && v > 0));
export const LORE = { sketch: 'Somebody drew it. It has never forgiven the pencil.',
  husk: 'They walked out after the tide and forgot to stop.', crab: 'Grew fat on what the sea left. Then it ran out of that.', gull: 'It knows your name. It will not say how.', deckhand: 'Still waiting for the order to abandon ship.', netter: 'Best shot in the fleet. Nobody told him the fleet is gone.', wisp: 'A lamp with no lamp.', bloat: 'Do not let it finish the thought.', acolyte: 'Knows eight verses by heart.', knight: 'The armour grew. The man did not.', eel: 'Lives in the walls, and in the people in the walls.', jelly: 'The last weather there is.', smith: 'Makes swords for an army of fish.', fry: 'Hatched in the furnace. Thinks it is the sun.', monkey: 'Has the run of the ship and the key to the powder. Nobody has put those two together.', sexton: 'He digs. Lately he has been digging in the other direction.', turnkey: 'One key fits every door. He will not say which door is yours.', stoker: 'Nobody has told him the furnace is out. He takes it personally.', chandelier: 'It fell once, years ago. It got a taste for it.', seer: 'Saw all this coming. Said so. Often.',
  urchin: 'Holds a grudge on every side.', shellback: 'Three men live in there. They take turns.', angler: 'It is not a lantern. It has never been a lantern.', siren: 'Sang until her voice went. Kept going.', prism: 'Look into it for a while and it looks like you, but patient.', shade: 'Someone you nearly were.', swell: 'The sea, going for a walk.', snail: 'Carries everything it ever loved. Runs surprisingly well.',
  diver: 'Air for one hour. That was in spring.', leech: 'It is not hungry. It is just very fond of you.', sump: 'Everything the harbour ever poured away.', cog: 'Nobody has noticed what stopped working.', winder: 'Paid by the turn.', boiler: 'Under a lot of pressure. Would rather not talk about it.', ray: 'Took a wrong turn upwards and liked it.', pilgrim: 'Walked here. There is no road.', fallen: 'Somebody wished on it. Too hard.',
  halloran: 'He only wanted to see the bottom.', tidewinder: 'Twice a day for four billion years, and not one thank you.', moon: 'She has watched all of it. She only wanted to hold some.',
  rat: 'First on. Not leaving.', figurehead: 'She led the way for thirty years and would like to see where to.', bottle: 'It says: wish you were here. It means it.', clerk: 'Knows where everything goes. Nothing goes.', parcel: 'Handle with care. It will not return the favour.', postmark: 'Tuesday. Everything he touches is Tuesday.',
  moth: 'There is one light on this shore and it is in your hand.', unlit: 'Somebody was supposed to come round at dusk.', stayed: 'The boat was full. They said they would wait.',
  scarlet: 'She only wants back what she lent out, and she lent it out a very long time ago.',
  unpicker: 'It has never made anything. It is very sure about what other people have made.',
  grasp: 'It never wanted the ship. It wanted somebody to hold.',
  whale: 'The sea left without it. It has been singing for somebody to come back ever since.',
  quartermaster: 'Eight arms, one pencil. He has never once been out by a biscuit.', postmistress: 'She read every one. Somebody ought to.', farkeeper: 'He kept a lamp for the people on the other side. So did they.',
  frog: 'Second tenor. Very sure of it.', heron: 'Has not moved since spring. Has not needed to.', reedman: 'Go in far enough and the reeds go with you.', wasp: 'Drunk since September.', windfall: 'One of these does spoil the rest.', hedge: 'It was a peacock once. Nobody has been round with the shears.', scarecrow: 'He was only ever told to stand still. He has had a think about that.', hare: 'You will hear it after it has been.', snowman: 'Somebody gave him a hat. Then nobody came back.', goat: 'It is not lost. You are.',
  bellow: 'He sings the low part. He saw everything, and nobody asked.', beekeeper: 'You have to tell the bees when somebody leaves. There was a lot of telling.', longwinter: 'It only meant to stay the one night.',
  chipgull: 'It has never bought a chip in its life.', horse: 'Round and round for years, and then somebody left the gate open.', grabber: 'It always lets go at the last moment. Not today.', candy: 'Mostly air. The rest will not come off.', bellhop: 'Everybody gets a seat. Everybody gets a seat behind you.', sheet: 'Do Not Disturb was on the door.', teapot: 'Two sugars, and it is still furious.', trunk: 'Whoever packed it is still inside it, folded.', deckchair: 'Nobody has ever sat down in one the first time.', castle: 'It will not last the tide. It knows. It has a flag up anyway.', cone: 'It has been melting since the thirty-first, which is today.', sunburn: 'Only shut his eyes for five minutes.',
  punch: 'He does all the voices. All of them are his.', nightman: 'Very good, sir. There is no morning, sir. Will that be all?', august: 'It asked for one more day. It was such a nice day.',
  signal: 'It has been warning people about this for years.', leftbrolly: 'Nobody ever came back for it, and it minds.', inspector: 'He will need to see that. He will need to see all of it.', stationbird: 'It knows which train. It is not telling.', fox: 'She was only going home. You are in the way of it.', toadstool: 'Pretty, and it knows, and do not.', leafheap: 'Somebody raked it up very neatly and never came back to burn it.', hedgehog: 'Round at both ends when it wants to be.', dustbunny: 'There is always one more behind the piano.', clock: 'It stopped once, and nobody has let it forget.', coatstand: 'In the dark it was always a person.', slippers: 'They are by the fire. They are by the door. They are behind you.',
  paperboat: 'It has never been in the water. It has been told about it.', foldbird: 'Fold here, here and here. Do not let go.', bearing: 'It always knows where it is. It is insufferable about it.', paperweight: 'Its whole life is stopping one thing from blowing away.', bluster: 'Blows from the top left corner, and has done since 1540.', loopworm: 'You only ever see every other bit of it.', triton: 'He is not wearing the fish. They have an arrangement.', spoutfish: 'Drawn by somebody who had been told about a fish.', scribble: 'Somebody was on the telephone.', rubber: 'It is not angry. It is just very thorough.', pencil: 'Those are not her teeth marks.', firstdraft: 'It is you, more or less. The hands are wrong.',
  ninefourty: 'It has never been late, and nobody has ever been waiting.', asker: 'It only wants to know who. It has only ever wanted to know who.', halfknown: 'A blue coat. A way of standing. It is on the tip of his tongue.',
  surveyor: 'He has measured the whole coast twice, and it came out different.', margin: 'They put it in the corner so that nobody would sail there. It has been very lonely in the corner.', drawing: 'She only meant to stay up until it was finished.',
  suitcase: 'It has been round the carousel eleven thousand times. It has seen things. They were mostly the carousel.', oddsock: 'There is another one exactly like it, somewhere, looking for this.', barrow: 'One wheel wants to go the other way. It always wins.', housekeys: 'Four of them open something. The fifth one just likes the company.', dummy: 'Size twelve. It has never once complained about a fitting.', jackbox: 'He knows you know. He enjoys that part.', gramophone: 'It only has the one record, and it is scratched, and you will be humming it on Thursday.', tinsoldier: 'There were twenty-five of them. They still leave the gap.', rollpenny: 'Heads, it comes back. Tails, it comes back.', tipbucket: 'It came up empty once, and has been trying to make up for it.', echoer: 'It is only what you said. It has had a while to think about it.', wishseed: 'Blown off a clock at half past four. Whoever blew it meant you.',
  lostclerk: 'He writes down the weather on every label, in case it helps them to remember.', undersheet: 'You can put a sheet over a thing. It does not stop being the shape it is.', gotaway: 'Every boat in the harbour has had it on the line. No two of them agree about the eyes.',
  shutter: 'It bangs. Somebody says that they will see to it. It bangs.', hatblown: 'Last seen going over the chapel, doing about thirty.', weathercock: 'It has pointed out the wind for ninety years, and the wind has never once thanked it.', strayboat: 'Everybody else was going. Nobody had told it that it could not.', wardrober: 'It tried a shell, once. There was nowhere to hang anything.', pianocrab: 'The other crab said mind the step, and then there was a step.', lampeel: 'It will not have the big light on.', teaset: 'Service for six. There are five and a half.',
  coldcreep: 'You get used to it. That is the bad part.', bootfull: 'You can hear it coming. You can hear it for days.', halfword: 'It was on the tip of somebody\'s tongue. Then it was not.', lastbubble: 'It was being saved.', seawall: 'Put up to keep the sea out. Nobody thought to tell it what to do about somebody going the other way.', lastout: 'Lights. Windows. Gas. Keys. Lights.', thepull: 'It does not mean anything by it. It is only the way that everything goes.',
  pinch: 'Older than the harbour. Took the first stone of it, and the second mason.', morrow: 'Went down with his ship. Then, in the morning, back up.', bishop: 'He has been holding one breath for nine years.', gaoler: 'The cells are empty. He is very proud of that.', crucible: 'Somebody asked it for a better harbour.', fathom: 'She did not steal the sea. She asked, and it came.', anglermother: 'All those little lights are hers. She is counting them.', saint: 'Pray to it and it answers in your own voice.', returning: 'It only went to fetch the rest of itself.', longdark: 'Before the sea there was this. It did not mind the sea.',
  cashier: 'Everything in the house is his, and he would like it counted again.', ebb: 'She lets go of things. She has always been the one who lets go.', flow: 'He takes it all back. He has never been any good at waiting.', sluice: 'It opens for nobody. It is thinking of making an exception.', seaside: 'Three times a day, whether or not anybody comes.', tenant: 'The diver moved out years ago. It has done a lot with the place.', clinker: 'He put in the coal, and then the chairs, and then the timetable.', understudy: 'Learnt every part there is, in case. Forty years, and nobody was ever ill.', latch: 'She has a key for every room, and has never once told anybody which is which.', behind: 'It has been walking behind you for years. It lives next door.', theclaw: 'It has had eleven thousand goes at this. It only needs one.',
};
