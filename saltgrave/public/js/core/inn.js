// Mrs. Cuttle's: rooms by the week. Some of what you beat is only tired, and there is a house behind the bakery with beds in it.
// Everybody has two wishes about their room, and most of them are about who is next door. A night passes for every boss you beat
// and for every day you come back. Whoever has had two nights with both wishes met is a regular, and a regular will come along.
import { MONSTERS, ZONES, ZONE_ORDER } from './data.js';
import { today } from './jobs.js';
import { purse } from './arcade.js';
export const INN_AFTER = 4, WIDE = 3, FLOORS = 6, QUEUE = 4, SPOT = { x: 9.4, y: 8.5 }, HOUSE = { x: 6.9, y: 6.9 }, COST = [0, 400, 1200, 3000, 7000, 14000], MOST = 6, SETTLED = 2;
export const WISHES = {
  warm: ['Somebody warm next door', 'warm'], cool: ['Somebody cold next door', 'cold'], quiet: ['Nobody loud next door', 'quiet'], lively: ['Somebody loud next door', 'loud'], top: ['The top floor', 'top'], ground: ['The ground floor', 'ground'],
  sea: ['The side with the sea', 'sea'], middle: ['A room in the middle', 'middle'], own: ['Somebody from home next door', 'home'], space: ['One neighbour at most', 'space'], crowd: ['Three neighbours or more', 'crowd'],
};
// two wishes, what the landlady says about them, and an L if you can hear them through the wall
const G = (w, t, l) => ({ w: w.split(' '), t, l: !!l });
export const GUESTS = {
  husk: G('quiet ground', 'Leaves a little pile of salt wherever he sits. Apologises to it.'), crab: G('sea own', 'Goes up the stairs sideways. Comes down them faster, and all at once.'), gull: G('top lively', 'Has eaten the doorbell.', 1),
  deckhand: G('own crowd', 'Says "aye" to anything you ask him. We have a great deal of porridge now.'), netter: G('sea space', 'Mends everybody\'s socks with a netting needle. Very strong socks. You cannot get them off.'), wisp: G('top quiet', 'Will not use the lamp. Says it would only be showing off.'),
  bloat: G('ground space', 'We ask people not to make him jump.'), acolyte: G('quiet cool', 'Says grace before meals, to the soup.'), knight: G('ground warm', 'Takes off one piece of armour a night. We are all looking forward to Thursday.', 1),
  eel: G('ground cool', 'Lives in the pipes. Comes out of whichever tap you were about to use.'), monkey: G('top crowd', 'Not allowed matches. Not allowed to ask why.', 1), sexton: G('ground quiet', 'Has dug up the garden. There was nothing in it. There is now.'),
  turnkey: G('middle own', 'Locks everybody in at ten and lets them out at seven. Nobody asked for this.'), stoker: G('ground lively', 'The hot water has never been so hot. Nobody has been near it.', 1), chandelier: G('top crowd', 'Took a room, and then took the ceiling. Dinner has been much better lit.'),
  jelly: G('cool space', 'Does not really do anything. Everybody finds it very restful, except the cat.'), smith: G('ground lively', 'Fixed the gate. Then fixed the fence, the pump, and a gentleman\'s leg.', 1), fry: G('warm crowd', 'Sleeps in the toast rack.'),
  seer: G('top quiet', 'Knew the room number before I had decided on it.'), urchin: G('middle space', 'Please look at the chair before you sit down. Please look at every chair.'), shellback: G('quiet space', 'Brought a house of its own, and has put it inside this one. Pays for both.'),
  angler: G('ground quiet', 'Reads in bed all night by her own light. Always the same page.'), siren: G('top lively', 'Is saving her voice. Has been saving it since Tuesday, out loud.', 1), prism: G('sea own', 'The whole landing goes green at about four o\'clock. People come up to see it.'),
  shade: G('cool quiet', 'You can see straight through him to the wallpaper. He says that is a nice change.'), swell: G('ground sea', 'The carpet is wet. The carpet will always be wet. We do not talk about the carpet.'), diver: G('quiet warm', 'Will not take the helmet off for meals. We post the toast in through the little window.'),
  leech: G('warm crowd', 'Very affectionate.'), sump: G('ground cool', 'Gargles.', 1), cog: G('own lively', 'Goes round and round the landing all night. Somewhere, something has stopped working.', 1),
  winder: G('middle quiet', 'Has wound every clock in the house. One of them was a barometer.'), boiler: G('ground space', 'Offered to see to the hot water. I said it was seen to. It hissed.', 1), ray: G('top space', 'Lies on the roof with its face to the sky. Comes in when it rains. Does not see the joke.'),
  pilgrim: G('top cool', 'Only stopping one night, on the way to the Moon. That was some time ago.'), fallen: G('top own', 'Asked for a view of where it used to live.'), rat: G('ground crowd', 'Booked for one. There are eleven of him.'),
  figurehead: G('sea space', 'Leans out of the front window all day, looking ahead. The house has not moved yet.'), bottle: G('sea quiet', 'There is a message inside. It is the bill from the last place.'), clerk: G('own quiet', 'Has sorted the other guests by weight.'),
  parcel: G('middle quiet', 'We do not know what is in it. It does not know either. It is hoping for slippers.'), postmark: G('ground lively', 'Stamps everything that leaves the house, and everybody.', 1), moth: G('warm top', 'Has eaten the curtains, and now stands very close to the lamp, pretending to be curtains.'),
  unlit: G('warm crowd', 'Nobody has ever managed to light it. Everybody has gone in and had a try.'), stayed: G('sea quiet', 'All the others went home. Unpacks a little more each day.'), frog: G('cool lively', 'Sings bass. Sings it at four in the morning. It is very good bass.', 1),
  heron: G('quiet space', 'Has been standing in the bath since Monday. We think it has seen something.'), reedman: G('own ground', 'Rustles when he breathes. You get used to it, and then you cannot sleep without it.'), wasp: G('warm lively', 'Perfectly nice, if nobody does anything.', 1),
  windfall: G('ground crowd', 'Has a bad side. Keeps it to the wall, and thinks we have not noticed.'), hedge: G('ground space', 'I did say that guests may bring a plant.'), scarecrow: G('top quiet', 'The pigeons moved out the day he came. He took it personally.'),
  hare: G('cool ground', 'Is late. Will not say for what. Has been late for nine days.'), snowman: G('cool top', 'Has asked us not to light the fire, or say the word.'), goat: G('top space', 'Is on the roof. We did not put it there, and there is no way up.'),
  chipgull: G('sea crowd', 'Says the breakfast was his. It was not his.', 1), horse: G('middle lively', 'Goes up and down on the landing all evening. The little ones may have a ride if they ask nicely.', 1), grabber: G('middle own', 'Very nearly picks things up.'),
  candy: G('cool space', 'Has stuck to the bed, and the bed has stuck to the door. We pass her tea in through the window.'), bellhop: G('ground crowd', 'Keeps carrying people\'s bags out into the street. He says that is how it works.'), sheet: G('warm quiet', 'We changed the bed. The bed changed back.'),
  teapot: G('warm crowd', 'Always full. Nobody has ever filled it. We have decided not to wonder.', 1), trunk: G('ground middle', 'Came with no luggage, which I thought was odd, until I looked again.'), deckchair: G('sea space', 'Do not try to help. It knows how it goes.'),
  castle: G('sea quiet', 'Worries about the tide. Has dug a moat round the bed, to be on the safe side.'), cone: G('cool own', 'Would like the room furthest from the kitchen. Leaves drips on the stairs.'), sunburn: G('cool space', 'Fell asleep on the first day. We have turned him over twice.'),
  signal: G('top own', 'Waves to the lighthouse. The lighthouse has started waving back.'), leftbrolly: G('ground own', 'Will not unpack. Somebody is coming back for it any minute.'), inspector: G('middle lively', 'Asks to see your ticket on the stairs. People have begun to make their own.'),
  stationbird: G('crowd ground', 'Comes down to breakfast on foot.'), fox: G('quiet ground', 'Out all night. Wipes her feet when she comes in, which is more than some.'), toadstool: G('ground cool', 'Came up in the corner overnight. Was very surprised to get a bill.'),
  leafheap: G('own space', 'Somebody swept it up. It would like a word with them.'), hedgehog: G('quiet ground', 'Not to be woken before March. Has put up a small sign.'), dustbunny: G('quiet own', 'Under the bed. Please do not sweep. It has a family.'),
  clock: G('middle crowd', 'Strikes the quarters. Strikes the halves. Struck the milkman.', 1), coatstand: G('ground crowd', 'Everybody hangs a coat on him on the way in. He has never been so happy.'), slippers: G('warm quiet', 'Walk about at night by themselves. One of them limps.'),
  paperboat: G('warm space', 'Asked if the roof leaks. Asked again.'), foldbird: G('own top', 'Was a letter once. You can still read a bit of it, if it holds its wing out.'), bearing: G('top middle', 'Points at the pudding. Has never been wrong.'),
  paperweight: G('ground quiet', 'Sat down. Has not seen any reason to get up.'), bluster: G('top space', 'Slams every door in the house, and then asks who did that.', 1), loopworm: G('sea own', 'Is in her room, the next room, and a bit of the pantry.'),
  triton: G('sea own', 'Takes his hat off indoors, to be polite. The hat does not like it.'), spoutfish: G('cool top', 'Waters the window boxes without being asked. And whoever is walking under them.'), scribble: G('own crowd', 'Nobody remembers letting it in. It is all over the wallpaper.'),
  rubber: G('quiet space', 'Cleaned its room. It really is very clean. There used to be a door.'), pencil: G('quiet own', 'Is writing a book about us. Chews himself when he is stuck.'), firstdraft: G('quiet middle', 'Has asked us not to look at him yet.'),
  suitcase: G('ground own', 'Has been everywhere, and seen the inside of a cupboard in each.'), oddsock: G('warm crowd', 'Came about the other one.'), barrow: G('ground lively', 'One wheel squeaks. We have oiled it. It squeaks on purpose.', 1),
  housekeys: G('middle crowd', 'Opens every door in the house but its own.', 1), dummy: G('quiet middle', 'Stands in the dress I was making. It has never hung so well. I have asked it to stay.'), jackbox: G('top lively', 'We all know he is in there. We all know he is going to do it. We all still scream.', 1),
  gramophone: G('lively crowd', 'Only has the one record. We have all learnt to dance to it.', 1), tinsoldier: G('own ground', 'Guards the butter.'), rollpenny: G('ground space', 'Paid for the room with himself, and then wanted change.'),
  tipbucket: G('cool top', 'Stands under the leak. There was no leak before it came.'), echoer: G('quiet space', 'Says good morning after you do. Says good morning after you do.'), wishseed: G('own quiet', 'Somebody wished for it, and then forgot. We have told it that it can stay.'),
  shutter: G('quiet own', 'Bangs. Is very sorry about it. Bangs.', 1), hatblown: G('top space', 'Will not have the window open. Will not say why.'), weathercock: G('top sea', 'Points at whoever took the last of the marmalade.'), strayboat: G('sea crowd', 'Has asked to be tied to something. The bedpost will do.'),
  wardrober: G('ground quiet', 'Brought its own wardrobe. Lives in it. Has paid for the bed all the same.'), pianocrab: G('ground lively', 'It plays. Only the low half. It has not got the other half up the stairs yet.', 1), lampeel: G('middle warm', 'Reads until all hours, with its own light. No trouble at all.'), teaset: G('warm crowd', 'Comes down to breakfast, and is breakfast.'),
  coldcreep: G('cool own', 'Stands in the hall. We thought that somebody had left the door open.'), bootfull: G('ground sea', 'We do ask guests to leave their boots at the door.'), halfword: G('quiet middle', 'Was going to tell me something, and then the bell went.'), lastbubble: G('top quiet', 'Has been holding itself since Tuesday. Will not hear of letting go.'),
  snail: G('ground space', 'Paid in advance, in gold, out of breath, looking behind him.'),
};
export const KINDS = Object.keys(GUESTS);
const HOME = {}; for (const k of KINDS) HOME[k] = ZONE_ORDER.find(z => ZONES[z].mobs?.includes(k) || ZONES[z].within === k) || ''; // the first place on the way where they live
export const homeOf = k => HOME[k], homeName = k => HOME[k] ? ZONES[HOME[k]].name : 'all over the place';
export const NAMES = ['Arthur', 'Beryl', 'Clement', 'Dot', 'Edmund', 'Florrie', 'Gideon', 'Hettie', 'Ignatius', 'Joan', 'Kenneth', 'Lavinia', 'Maurice', 'Norah', 'Osbert', 'Peg', 'Quentin', 'Rosalind', 'Stanley', 'Thora', 'Ursula', 'Vernon', 'Winifred', 'Xavier', 'Yolande', 'Zachary', 'Basil', 'Constance', 'Desmond', 'Enid', 'Francis', 'Gladys', 'Humphrey', 'Iris', 'Jocelyn', 'Kitty', 'Leopold', 'Mabel', 'Nora', 'Otto', 'Phyllis', 'Reginald', 'Sybil', 'Tobias', 'Una', 'Violet', 'Walter', 'Alma', 'Bertram', 'Cecily', 'Douglas', 'Effie', 'Frederick', 'Gertrude', 'Harold', 'Ivy', 'Jasper', 'Maud', 'Percival', 'Olive'];
export const nameOf = g => NAMES[g.n] || NAMES[0];
export const warmth = k => ({ fire: 1, cold: -1 }[MONSTERS[k].el] || 0), loud = k => GUESTS[k].l;
// ---------- the house ----------
export const innOpen = ch => (ch.quests?.length || 0) >= INN_AFTER;
export const innOf = ch => ch.inn ||= { f: 1, r: [], w: [], b: {}, n: 0, d: '', m: 0 };
export const roomsOf = i => i.f * WIDE, let_ = i => i.r.filter(Boolean).length;
export const at = r => ({ x: r % WIDE, f: r / WIDE | 0 });
export const beside = (i, r) => { const { x, f } = at(r), out = []; if (x) out.push(r - 1); if (x < WIDE - 1) out.push(r + 1); if (f) out.push(r - WIDE); if (f < i.f - 1) out.push(r + WIDE); return out; };
// Would this wish come true for that guest in that room? `r0` is where they are now, which stands empty once they have moved.
export function granted(i, k, r, wish, swap) {
  const { x, f } = at(r), who = beside(i, r).map(q => swap && q === swap.from ? swap.back : i.r[q]).filter(Boolean).map(g => g.k);
  return { warm: () => who.some(o => warmth(o) > 0), cool: () => who.some(o => warmth(o) < 0), quiet: () => !who.some(loud), lively: () => who.some(loud), top: () => f === i.f - 1, ground: () => f === 0, sea: () => x === 0, middle: () => x === 1, own: () => who.some(o => HOME[o] && HOME[o] === HOME[k]), space: () => who.length <= 1, crowd: () => who.length >= 3 }[wish]();
}
export const metIn = (i, k, r, swap) => GUESTS[k].w.filter(q => granted(i, k, r, q, swap)).length;
export const met = (i, r) => i.r[r] ? metIn(i, i.r[r].k, r) : 0;
export const has = (i, k) => i.r.some(g => g?.k === k) || i.w.some(g => g.k === k);
export const regulars = ch => Object.keys(ch.inn?.b || {}).length;
// Put somebody somewhere: from the queue (`from` counts below nought: -1 is the first) or from another room, and change places if it is let.
export function lodge(ch, from, to) {
  const i = innOf(ch); if (!(to >= 0 && to < roomsOf(i))) return false; const q = from < 0, g = q ? i.w[-from - 1] : i.r[from]; if (!g || from === to) return false; const was = i.r[to] || null;
  while (i.r.length < roomsOf(i)) i.r.push(null); i.r[to] = g; if (q) { i.w.splice(-from - 1, 1); if (was) i.w.push(was); } else i.r[from] = was; return true;
}
export function goodbye(ch, r) { const i = innOf(ch), g = r < 0 ? i.w.splice(-r - 1, 1)[0] : i.r[r]; if (r >= 0) i.r[r] = null; if (g && ch.mate?.now === 'lodger' && i.out === g.k) { delete i.out; ch.mate.now = null; } return g || null; }
export function addFloor(ch) { const i = innOf(ch), c = COST[i.f]; if (i.f >= FLOORS || ch.salt < c) return false; ch.salt -= c; i.f++; return true; }
// Who lies there afterwards with stars round their head: kinds you have not met yet, mostly, and sooner if it has been a while.
export function maybeGuest(w, m, rnd = Math.random) {
  const ch = w.ch; if (!innOpen(ch) || !Object.hasOwn(GUESTS, m.type) || m.rar === 3 || w.zone.def.town || w.me.dead) return false; const i = innOf(ch); if (i.w.length >= QUEUE || has(i, m.type) || w.ground.some(g => g.k === 'guest')) return false;
  const known = i.b[m.type], first = !let_(i) && !i.w.length && !regulars(ch), dry = Math.min(3, (w.time - (w.innT ?? w.time)) / 120); w.innT ??= w.time; if (rnd() > (first ? .25 : known ? .003 : [.022, .05, .2][m.rar] * (1 + dry))) return false;
  w.innT = w.time; w.drop([{ k: 'guest', id: m.type, n: rnd() * NAMES.length | 0 }], m.x, m.y); w.fx.push({ t: 'sfx', k: 'yawn' }); if (first) w.after(1, () => w.say('That one is not dead, only tired. Go over and tell it about the rooms at the harbour', 'good')); return true;
}
export function offerRoom(w, g) { const i = innOf(w.ch); if (i.w.length >= QUEUE) { if (w.time - (w.innFull ?? -9) > 5) { w.innFull = w.time; w.say(`${QUEUE} are waiting for a room already. Mrs. Cuttle, at the harbour`, 'bad'); } return false; } if (has(i, g.id)) return true; i.w.push({ k: g.id, n: g.n, h: 0 }); return true; }
// ---------- nights ----------
export function night(ch, n = 1) { if (ch.inn && innOpen(ch)) ch.inn.n = Math.min(MOST, ch.inn.n + n); }
export function newDay(ch, d = today()) { if (!ch.inn || ch.inn.d === d) return; if (ch.inn.d) night(ch, 2); ch.inn.d = d; }
export const rentOf = (ch, r) => Math.round((4 + ch.lvl * 1.5) * [.5, 1, 2][met(ch.inn, r)]);
export const rentDue = ch => ch.inn ? ch.inn.n * ch.inn.r.reduce((v, g, r) => v + (g ? rentOf(ch, r) : 0), 0) : 0;
const PRESENT = { fire: ['churn', 2], cold: ['growth', 1], storm: ['turning', 3], none: ['making', 1] };
export const MILES = [[3, 'a rune'], [8, 'something with a name'], [15, 'a nightcap'], [25, 'something with a name'], [40, 'a rune and ten white pearls'], [60, 'two things with names'], [80, 'three things with names'], [103, 'two things with names'], [KINDS.length, 'three more with names, and a rune']];
// The morning: rent, and whoever is settled signs the book and leaves you something.
export function morning(ch) {
  const i = innOf(ch), n = i.n, out = { nights: n, salt: rentDue(ch), signed: [], cur: {}, miles: [] }; if (!n) return out; ch.salt += out.salt; i.n = 0;
  i.r.forEach((g, r) => { if (!g || met(i, r) < 2) return; g.h = Math.min(99, (g.h || 0) + n); if (g.h < SETTLED || i.b[g.k]) return; i.b[g.k] = 1; out.signed.push(g); const [c, v] = PRESENT[MONSTERS[g.k].el] || PRESENT.none; ch.cur[c] = (ch.cur[c] || 0) + v; out.cur[c] = (out.cur[c] || 0) + v; });
  while (i.m < MILES.length && regulars(ch) >= MILES[i.m][0]) { out.miles.push(i.m); if (i.m === 2) { const a = purse(ch); if (!a.hats.includes('nightcap')) a.hats.push('nightcap'); } if (i.m === 4) ch.cur.making = (ch.cur.making || 0) + 10; i.m++; } return out;
}
// ---------- one of them along ----------
export const mayCome = (ch, k) => !!ch.inn?.b[k];
const rush = (w, m, t) => { const p = w.zone.nearestFree(t.x + (m.x - t.x) * .25, t.y + (m.y - t.y) * .25, .25); w.fx.push({ t: 'streak', x: m.x, y: m.y, a: Math.atan2(p.y - m.y, p.x - m.x), len: Math.hypot(p.x - m.x, p.y - m.y), w: .3, el: 'phys' }); m.x = p.x; m.y = p.y; };
const near = (w, x, y, r) => w.near(x, y, r).filter(o => o.awake), el = k => MONSTERS[k].el || 'phys';
const WAYS = {
  throws: { does: 'Throws whatever is to hand, at up to four of them.', reach: 6.5, every: 5, go: k => (w, m, t, n) => near(w, m.x, m.y, 7.5).slice(0, 4).forEach((o, i) => w.after(i * .12, () => { w.fx.push({ t: 'streak', x: m.x, y: m.y, a: Math.atan2(o.y - m.y, o.x - m.x), len: Math.hypot(o.x - m.x, o.y - m.y), w: .2, el: el(k) }); w.hit(o, n, { mult: 1.3 }); })) },
  charges: { does: 'Goes straight at somebody, and everybody standing near them.', every: 5.5, go: k => (w, m, t, n) => { rush(w, m, t); w.fx.push({ t: 'ring', x: m.x, y: m.y, r: 1.9, el: el(k) }); for (const o of near(w, m.x, m.y, 1.9)) w.hit(o, n, { mult: 1.7, knock: .5, fx: m.x, fy: m.y }); } },
  bursts: { does: 'Goes off, in a small way, wherever they are thickest.', reach: 4.5, every: 6, go: k => (w, m, t, n) => { w.fx.push({ t: 'boom', x: t.x, y: t.y, r: 2.4, el: el(k) }); for (const o of near(w, t.x, t.y, 2.4)) w.hit(o, n, { mult: 1.8, chill: el(k) === 'cold' }); } },
  stands: { does: 'Stands in front of you. Things go for it first.', every: 7, pull: .74, life: 1.5, go: k => (w, m, t, n) => { w.fx.push({ t: 'ring', x: m.x, y: m.y, r: 3.4, el: el(k), slow: true }); for (const o of near(w, m.x, m.y, 3.4)) w.hit(o, n, { mult: 1.2, pin: true }); } },
};
export const wayOf = k => { const d = MONSTERS[k]; return ['nova', 'bomber', 'heap', 'chime', 'grooves', 'pour', 'thump', 'stoke', 'spring', 'semaphore'].includes(d.ai) ? 'bursts' : d.hp >= 1.7 ? 'stands' : ['ranged', 'caster', 'keg', 'echo', 'rose', 'scrawl', 'mender'].includes(d.ai) ? 'throws' : 'charges'; };
const SAY = { hired: ['(has already got its coat)', '(leaves the key on the hook)'], enter: ['(looks round. It used to live somewhere like this.)', '(waves at somebody. They do not wave back.)', '(has packed sandwiches)'], boss: ['(knows this one. Never liked it.)', '(gets behind you, and then in front of you)'], won: ['(is going to tell the whole landing about this)', '(takes a small souvenir)'], rare: ['(raises a hand, or something like one)'], down: ['(sits down for a moment)', '(asks if it is Thursday)'], up: ['(is much better, thank you)'], low: ['(points at you, and then at your flask)'], idle: ['(hopes somebody is watering its plant)', '(wonders what is for supper)', '(is humming something from the landing)', '(counts the stairs, though there are none)', '(would like to send Mrs. Cuttle a card)'] };
export function lodgerDef(ch) { const k = ch.inn?.out; if (!k || !mayCome(ch, k)) return null; const g = ch.inn.r.find(q => q?.k === k) || { k, n: ch.inn.on | 0 }, way = WAYS[wayOf(k)]; return { name: `${nameOf(g)}, ${MONSTERS[k].name.toLowerCase()}`, does: way.does, share: .19, every: 1.1, reach: way.reach || 1.15, life: way.life || 1.05, pull: way.pull, lodger: k, tricks: [{ every: way.every, go: way.go(k) }], say: SAY }; }
export function takeOut(ch, k) { if (k && !mayCome(ch, k)) return false; const i = innOf(ch); if (!k) { delete i.out; if (ch.mate.now === 'lodger') ch.mate.now = null; return true; } const g = i.r.find(q => q?.k === k); i.out = k; i.on = g?.n || 0; ch.mate.now = 'lodger'; return true; }
// ---------- what is said, and what is kept ----------
export const CUTTLE = ['Breakfast is at seven. It is always the same breakfast. That is what breakfast is.', 'I do not ask what they did before. I ask if they wipe their feet, or whatever it is they have.', 'My husband went to sea. The sea came back without him. I have forgiven one of them.', 'There is no such thing as a bad guest. There is only the wrong side of the landing.', 'I had a room to let and nobody to put in it, and then you started leaving people lying about.', 'If you hear singing after ten, that is the frog. If you hear singing before ten, that is me.'];
export const inCode = i => i.r.map(g => g ? KINDS.indexOf(g.k).toString(36).padStart(2, '0') : '--').join('');
export const outCode = s => typeof s === 'string' && s.length <= FLOORS * WIDE * 2 && /^([a-z0-9]{2}|--)*$/.test(s) ? s.match(/../g)?.map(q => q === '--' ? null : KINDS[parseInt(q, 36)] ? { k: KINDS[parseInt(q, 36)], n: 0 } : null) || [] : null;
export function safeInn(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined; const seen = new Set(), int = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0)), one = g => { if (!g || typeof g !== 'object' || !Object.hasOwn(GUESTS, String(g.k)) || seen.has(g.k)) return null; seen.add(g.k); return { k: g.k, n: int(g.n, 0, NAMES.length - 1), h: int(g.h, 0, 99) }; };
  const f = int(raw.f, 1, FLOORS), r = (Array.isArray(raw.r) ? raw.r : []).slice(0, f * WIDE).map(one), w = (Array.isArray(raw.w) ? raw.w : []).slice(0, QUEUE).map(one).filter(Boolean), b = {}; for (const k of Object.keys(raw.b && typeof raw.b === 'object' ? raw.b : {})) if (Object.hasOwn(GUESTS, k)) b[k] = 1;
  const o = { f, r, w, b, n: int(raw.n, 0, MOST), d: /^\d{4}-\d{1,2}-\d{1,2}$/.test(raw.d) ? raw.d : '', m: int(raw.m, 0, MILES.length) }; if (b[raw.out]) { o.out = raw.out; o.on = int(raw.on, 0, NAMES.length - 1); } return o;
}
