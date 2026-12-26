// Things worth telling people about. Reached once and kept; each one pays salt and gives you a name to go by.
import { doneCount } from './spark.js';
import { golds } from './derby.js'; import { raised } from './tub.js';
import { mayBe, seasonTitle } from './honour.js';
import { folkDone } from './cellar.js';
import { looseCount } from './loose.js';
import { allStars, played } from './band.js';
import { MONSTERS, UNIQUES, MAX_LEVEL } from './data.js'; import { marksOf } from './marks.js';
import { SITES, stepOf } from './harbour.js';
import { ORDER, beaten } from './shells.js';
import { MEMORIES, heirloom } from './heirloom.js';
import { KINDS } from './bottles.js';
import { wins } from './rematch.js';
import { DISHES, shared } from './galley.js';
import { mastered } from './hands.js';
import { ROOM_IDS } from './under.js';
import { SIGHT_IDS } from './sights.js';
import { STORM_BOSSES, stormed } from './sky.js';
import { CREW_IDS, beatenAll, isFriend } from './crew.js';
import { FISH, LETTERS } from './fish.js';
import { twistsSeen } from './twist.js';
import { working } from './glass.js';
const t = (ch, k) => ch.tally?.[k] || 0, q = (ch, id) => ch.quests.includes(id) ? 1 : 0;
// [id, what you are called, what it took, how far you are, how far it is]
export const FEATS = [
  ['act1', 'the Unmoored', 'Finish the first act', ch => q(ch, 'q6'), 1], ['act2', 'the Glasswalker', 'Finish the second act', ch => q(ch, 'q9'), 1], ['act3', 'the Moonlit', 'Finish the third act', ch => q(ch, 'q12'), 1], ['act4', 'the Far Traveller', 'Finish the fourth act', ch => q(ch, 'q15'), 1], ['act5', 'the Downstream', 'Finish the fifth act', ch => q(ch, 'q18'), 1], ['act6', 'the Late Checkout', 'Finish the sixth act', ch => q(ch, 'q21'), 1], ['act7', 'Home Before Dark', 'Finish the seventh act', ch => q(ch, 'q24'), 1], ['act8', 'Off the Map', 'Finish the eighth act', ch => q(ch, 'q27'), 1], ['act9', 'Lost and Found', 'Finish the ninth act', ch => q(ch, 'q30'), 1], ['act10', 'Brought Back', 'Finish the tenth act', ch => q(ch, 'q33'), 1],
  ['dry', 'the Dry', 'Finish the first act without drowning once', ch => q(ch, 'q6') && !ch.deaths ? 1 : 0, 1], ['once', 'Who Went Once', 'Finish the first act on a single life', ch => ch.one && !ch.fallen ? q(ch, 'q6') : 0, 1], ['top', 'the Tidemaster', `Reach level ${MAX_LEVEL}`, ch => ch.lvl, MAX_LEVEL], ['mark1', 'the Measured', 'Make ten marks on the doorframe', ch => marksOf(ch), 10], ['mark2', 'Who Kept Growing', 'Make a hundred marks on the doorframe', ch => marksOf(ch), 100], ['pattern', 'the Pattern Maker', 'Learn twenty patterns at the bench', ch => Object.keys(ch.pats || {}).length, 20], ['shelf', 'the Shopkeeper', 'Leave ten things at the Honesty Stall', ch => ch.sold || 0, 10], ['drown', 'the Often Drowned', 'Drown twenty-five times and come back', ch => ch.deaths, 25],
  ['knot1', 'the Knotted', 'Tie a knot out of three runes', ch => ch.knots?.length || 0, 1], ['knot12', 'the Rigged', 'Tie twelve different knots', ch => ch.knots?.length || 0, 12],
  ['kills', 'the Harbour Broom', 'Beat 2,500 creatures', ch => ch.kills, 2500], ['kills2', 'the Low Tide', 'Beat 20,000 creatures', ch => ch.kills, 20000], ['book', 'the Naturalist', 'Meet every creature in the Logbook', ch => Object.keys(MONSTERS).filter(k => ch.book[k]).length, Object.keys(MONSTERS).length],
  ['streak1', 'the Undertow', 'Beat 25 in a row', ch => t(ch, 'streak'), 25], ['streak2', 'the Flood', 'Beat 100 in a row', ch => t(ch, 'streak'), 100],
  ['smash1', 'the Clumsy', 'Break 100 things', ch => t(ch, 'smash'), 100], ['smash2', 'Terror of Jars', 'Break 2,000 things', ch => t(ch, 'smash'), 2000],
  ['scene1', 'the Helpful', 'Finish 5 set pieces: bells, lost boys, sluices, winches, embers', ch => t(ch, 'scene'), 5], ['scene2', 'the Dependable', 'Finish 50 set pieces', ch => t(ch, 'scene'), 50], ['jobs', 'the Hired Hand', 'Finish 30 bounties', ch => ch.jobN, 30],
  ['cork1', 'the Cork Collector', 'Find eight different corks', ch => Object.keys(ch.corks?.have || {}).length, 8],
  ['glass1', 'the Glass Picker', 'Find 20 pieces of sea glass', ch => ch.glass?.n || 0, 20], ['glass2', 'the Window', 'Have sea glass at work in six settings', ch => working(ch).length, 6],
  ['twist1', 'the Contrary', 'Beat a Sounding with a twist', ch => twistsSeen(ch), 1], ['twist8', 'Who Reads the Rules', 'Beat a Sounding with each of the eight twists', ch => twistsSeen(ch), 8],
  ['grudge1', 'the Unforgiving', 'Settle a grudge', ch => t(ch, 'grudge'), 1], ['grudge2', 'Who Keeps a List', 'Settle fifteen grudges', ch => t(ch, 'grudge'), 15],
  ['cook1', 'the Cook', 'Find six dishes at the pot', ch => ch.menu?.length || 0, 6], ['cook2', 'Who Feeds Everybody', 'Find every dish there is', ch => ch.menu?.length || 0, DISHES.length], ['host', 'the Good Host', 'Share ten meals with friends', ch => shared(ch), 10],
  ['under1', 'Downstairs', 'Finish a room under the floor', ch => Object.keys(ch.under || {}).length, 1], ['under8', 'the Cellarman', 'Finish all eight rooms under the floor', ch => Object.keys(ch.under || {}).length, ROOM_IDS.length], ['underp', 'Spotless', 'Finish five rooms without a mistake', ch => Object.values(ch.under || {}).filter(q => q.p).length, 5],
  ['sight1', 'the Sightseer', 'Take in six views', ch => ch.sights?.length || 0, 6], ['sight2', 'Who Saw It All', 'Take in the view from every sight', ch => ch.sights?.length || 0, SIGHT_IDS.length],
  ['sky1', 'the Soaked', 'Beat a boss in a storm', ch => Math.min(1, stormed(ch)), 1], ['sky2', 'Stormborn', 'Beat every boss of the story in a storm', stormed, STORM_BOSSES.length],
  ['crew1', 'the Rival', 'Beat somebody from the Second Chance', ch => Math.min(1, beatenAll(ch)), 1], ['crew2', 'Captain of Both', 'Win over the whole crew of the Second Chance', ch => CREW_IDS.filter(k => isFriend(ch, k)).length, CREW_IDS.length],
  ['hand1', 'the Practised', 'Take a way for three skills', ch => Object.values(ch.hand || {}).filter(h => h.v).length, 3], ['hand2', 'Second Nature', 'Make four skills second nature', ch => Object.keys(ch.hand || {}).filter(k => mastered(ch, k)).length, 4],
  ['foe1', 'the Familiar', 'Beat the same boss three times', ch => wins(ch), 1], ['foe2', 'Old Friend', 'Beat eight bosses three times each', ch => wins(ch), 8],
  ['build1', 'the Builder', 'Finish a building at the harbour', ch => SITES.filter(k => stepOf(ch, k) > 2).length, 1], ['build2', 'the Harbourmaster', 'Finish all six buildings', ch => SITES.filter(k => stepOf(ch, k) > 2).length, 6],
  ['cats', 'the Cat Keeper', 'Find all thirty-three harbour cats', ch => ch.cats.length, 33], ['fetch', 'Owned by a Cat', 'Have a cat fetch 500 things', ch => t(ch, 'fetch'), 500], ['met', 'Good Company', 'Meet all nine harbour visitors', ch => ch.met?.k.length || 0, 9],
  ['fish', 'the Patient', 'Catch every kind of fish', ch => FISH.filter(f => ch.fish[f.id]).length, FISH.length], ['mail', 'the Well Read', 'Find every letter in a bottle', ch => ch.letters.length, LETTERS.length],
  ['find1', 'the Beachcomber', 'Find ten unique items', ch => ch.found.length, 10], ['find2', 'the Hoarder', 'Find forty unique items', ch => ch.found.length, 40], ['findall', 'Who Has It All', 'Find every unique item', ch => ch.found.length, UNIQUES.length],
  ['watch', 'the Lamplit', 'Keep the Long Watch for fifteen waves', ch => ch.watch, 15], ['deep1', 'the Sounder', 'Open Sounding 10', ch => ch.deep, 10], ['deep2', 'the Fathomless', 'Open Sounding 40', ch => ch.deep, 40], ['high', 'the High Water', 'Hold all twelve of High Water', ch => ch.high, 12],
  ['jar1', 'the Uncorked', 'Come back out of a bottle', ch => Object.keys(ch.jars?.done || {}).length, 1], ['jar8', 'Who Fits in a Bottle', 'Empty all eight kinds of bottle', ch => Object.keys(ch.jars?.done || {}).length, KINDS.length],
  ['crab1', 'the Crabwise', 'Ride Cartwright for 3,000 paces', ch => t(ch, 'ride'), 3000], ['crab2', 'the Provider', 'Feed Cartwright 250 pieces of gear', ch => ch.crab?.ate || 0, 250],
  ['heir1', 'the Loyal', 'Keep one weapon until 1,000 have fallen to it', ch => heirloom(ch)?.h.k || 0, 1000], ['heir2', 'the Long Memory', 'Have an heirloom that remembers every boss', ch => heirloom(ch)?.h.b.length || 0, Object.keys(MEMORIES).length],
  ['shell1', 'Who Beat the Cat', 'Beat everyone at shells, the cat included', ch => beaten(ch), ORDER.length],
  ['fall1', 'the Plumb', 'Clear ten fathoms on the Plumb Line', ch => ch.fall?.best || 0, 10], ['fall2', 'Who Let Go', 'Clear twenty fathoms on the Plumb Line', ch => ch.fall?.best || 0, 20],
  ['sail', 'Able Seaman', 'Bring the Whole Lot home', ch => ch.sails || 0, 1], ['sail2', 'the Captain', 'Bring the Whole Lot home ten times', ch => ch.sails || 0, 10],
  ['last', 'of the Second Chance', 'Beat all six of the crew in one evening', ch => ch.last || 0, 1],
  ['dine', 'the Well Fed', 'Sit out ten dinners at the Long Table', ch => ch.dine?.n || 0, 10], ['dine2', 'Whom They All Know', 'Put the whole table down in one evening', ch => ch.dine?.won[2] || 0, 1], ['dine3', 'the Spotless', 'Finish a dinner of six or more without using a napkin', ch => ch.dine?.clean || 0, 2],
  ['ball1', 'Good in the Air', 'Win a match of Buoyball', ch => ch.ball?.w || 0, 1], ['ball2', 'the Striker', 'Score fifty goals yourself', ch => ch.ball?.g || 0, 50], ['ball3', 'Player of the Match', 'Beat the Fairground Eleven', ch => ch.ball?.m?.[3] || 0, 1],
  ['quilt1', 'Handy with a Needle', 'Walk a Patchwork to the end', ch => ch.quilt?.w || 0, 1], ['quilt2', 'the Unpicked', 'Walk ten Patchworks to the end', ch => ch.quilt?.w || 0, 10], ['quilt3', 'Bespoke', 'Have one Patchwork pay 60 in all', ch => ch.quilt?.best || 0, 60],
  ['tub1', 'Bucket Keeper', 'Raise something out of the bucket', ch => Math.max(raised(ch), ch.tub?.g !== undefined ? 1 : 0), 1], ['tub2', 'the Aquarium', 'Raise all twelve things the bucket can grow', ch => raised(ch), 12],
  ['bank1', 'Light-fingered', 'Carry something out of the Countinghouse', ch => ch.bank?.n || 0, 1], ['bank2', 'the Withdrawal', 'Open the vault and get out with it', ch => ch.bank?.v || 0, 1], ['bank3', 'Overdrawn', 'Carry out 60 in one night', ch => ch.bank?.best || 0, 60],
  ['spark1', 'the Bright Side', 'Send up what somebody asked for', ch => ch.sparks ? doneCount(ch.sparks) : 0, 1], ['spark2', 'All Twelve Skies', 'Give everybody the firework they wanted', ch => ch.sparks ? doneCount(ch.sparks) : 0, 12],
  ['golf1', 'the Clubhouse Bore', 'Go round the Promenade Nine', ch => ch.golf?.n || 0, 1], ['golf2', 'Hole in One', 'Three holes in one', ch => ch.golf?.aces || 0, 3], ['golf3', 'Under Par', 'Go round in nineteen or fewer', ch => ch.golf?.best && ch.golf.best <= 19 ? 1 : 0, 1],
  ['mail1', 'the Fireman\'s Mate', 'Bring the Night Mail to a stop', ch => ch.nightmail?.n || 0, 1], ['mail2', 'Ahead of Time', 'Bring the Night Mail in four minutes early', ch => ch.nightmail?.early || 0, 4], ['mail3', 'Post Haste', 'Catch five sacks of mail in one night', ch => ch.nightmail?.sacks || 0, 5],
  ['play1', 'the Leading Part', 'Play all three scenes and the finale at the Playhouse', ch => ch.play?.n || 0, 1], ['play2', 'Five Stars', 'Get five stars out of five at the Playhouse', ch => ch.play?.best || 0, 5], ['play3', 'House Down', 'Bring the house down three times in one night', ch => ch.play?.downs || 0, 3], ['nine1', 'the Dinner Guest', 'Get five people to the table at Number Nine', ch => ch.house?.n || 0, 1], ['nine2', 'Good With Cranks', 'Do it with ten slides or fewer', ch => ch.house?.best && ch.house.best <= 10 ? 1 : 0, 1],
  ['walk1', 'the Company', 'See somebody home in the dark', ch => ch.walks?.n || 0, 1], ['walk2', 'Every Last Egg', 'See somebody home with all twelve things', ch => ch.walks?.best || 0, 12], ['walk3', 'Sees Them All Home', 'See Mrs Dray, Button and Mr Bray home', ch => [1, 2, 4].filter(b => (ch.walks?.who || 0) & b).length, 3],
  ['pike1', 'the Toll Keeper', 'See the Toll Road through its ten waves', ch => ch.pike?.won || 0, 1], ['pike2', 'Not One Got By', 'Finish the Toll Road with the gate untouched', ch => ch.pike?.best || 0, 20], ['pike3', 'Open All Hours', 'Get to the end of wave 20 on the Toll Road', ch => ch.pike?.w || 0, 20],
  ['line1', 'the Sapper', 'Bring up 15 things with one line of powder', ch => ch.line?.best || 0, 15], ['line2', 'Shipraiser', 'Dig a whole ship out of the Low Field', ch => ch.line?.b || 0, 1], ['line3', 'the Unburier', 'Dig up 200 things in the Low Field', ch => ch.line?.n || 0, 200],
  ['gate1', 'the Lock-keeper', 'Open the Three Gates', ch => ch.gates?.n || 0, 1], ['gate2', 'the Dry-shod', 'Open the Three Gates without drowning once', ch => ch.gates?.clean || 0, 1], ['gate3', 'Pulling Together', 'Open the Three Gates with three friends', ch => ch.gates?.most || 0, 4], ['gate4', 'Who Mends It', 'Open the Three Gates in five different weeks, whatever was wrong', ch => ch.gates?.weeks || 0, 5],
  ['red1', 'Red-handed', 'Open ten clams in the Red Hour', ch => ch.red?.o || 0, 10], ['red2', 'the Heartless', 'Give Scarlet her hearts back', ch => ch.red?.n || 0, 1], ['red3', 'the Spring Tide', 'Take 1,000 red pearls in one hour', ch => ch.red?.best || 0, 1000],
  ['whale', 'Who Sang Back', 'Hunt Old Lament', ch => ch.whales || 0, 1], ['whale2', 'the Whaler', 'Hunt Old Lament ten times', ch => ch.whales || 0, 10], ['gold', 'the Punctual', 'Earn three golds on the Tide Table', ch => ch.medals[2], 3], ['duel', 'the Quarrelsome', 'Win ten duels', ch => ch.duels, 10],
  ['derby', 'the Sideways', 'Win a crab race', ch => ch.derby?.w || 0, 1], ['derby2', 'the Jockey', 'Win six golds in the Crab Derby', ch => golds(ch.derby), 6], ['derby3', 'of the Winning Post', 'Win gold on every course at every speed', ch => golds(ch.derby), 12], ['derby4', 'the Dirty Rider', 'Throw a hundred tricks in the Crab Derby', ch => ch.tally?.trick || 0, 100],
  ['cases', 'the Nosy', 'Close five of the constable\'s cases', ch => ch.law?.ok || 0, 5], ['allcases', 'the Detective', 'Close twenty-five of the constable\'s cases', ch => ch.law?.ok || 0, 25], ['cleancases', 'Never Wrong Yet', 'Close eight cases running without a wrong name', ch => ch.law?.run || 0, 8],
  ['lodgers', 'No Vacancies', 'Let every room at Mrs. Cuttle\'s, all eighteen', ch => ch.inn?.r.filter(Boolean).length || 0, 18], ['regulars', 'Knows Everybody', 'Twenty-five regulars in the guest book', ch => Object.keys(ch.inn?.b || {}).length, 25], ['guestbook', 'Room for Everyone', 'Everybody there is, in the guest book', ch => Object.keys(ch.inn?.b || {}).length, 115],
  ['strong', 'Strong as a Whale', 'Ring the bell in the Penny Arcade ten times', ch => ch.arcade?.rung || 0, 10], ['ends', 'No Loose Ends', 'See to nine loose ends', ch => looseCount(ch), 9], ['tidy', 'Nothing Left Undone', 'See to eighteen loose ends', ch => looseCount(ch), 18], ['thrice', 'Who Went Back', 'See to twenty-seven loose ends', ch => looseCount(ch), 27], ['tied', 'Who Tied the Bow', 'See to all thirty-six loose ends', ch => looseCount(ch), 36], ['past', 'Who Went to Ask', 'Hear your own story to the end', ch => ch.past?.n || 0, 3], ['heard', 'Good Listener', 'Overhear ten conversations on the long bench', ch => ch.heard?.length || 0, 10], ['cards', 'Who Did Write', 'Hang five postcards on the rack', ch => ch.sent || 0, 5], ['landlord', 'the Landlord', 'Open your cellar to everybody', ch => ch.cellar?.own || 0, 1], ['cellars', 'Good Down There', 'Get out of all eight of the harbour\'s cellars', ch => folkDone(ch), 8], ['snowball', 'the Snowball', 'Hit forty people with salt in Lantern Week', ch => ch.snow?.n || 0, 40], ['saltman', 'Who Made a Friend', 'Roll a salt-man in Lantern Week', ch => ch.snow?.men || 0, 1], ['eve', 'Who Saw It In', 'Be at the harbour when the year turns', ch => ch.snow?.eves || 0, 1], ['busker', 'the Busker', 'Earn twenty stars on the bandstand', ch => allStars(ch), 20], ['oneband', 'One-Person Band', 'Earn a star on all six instruments', ch => played(ch), 6], ['company', 'In Good Company', 'Finish five tunes with a friend in the band', ch => ch.band?.duo || 0, 5], ['notoy', 'Nobody\'s Toy', 'Go down the side of the Falls and beat the Claw', ch => ch.arcade?.deep || 0, 1], ['cuddly', 'the Cuddly', 'Win twelve different toys from the Claw', ch => ch.arcade?.toys.length || 0, 12],
].map(([id, title, text, have, need]) => ({ id, title, text, have, need }));
const byId = new Map(FEATS.map(f => [f.id, f]));
export const isDone = (ch, id) => !!ch.feats?.includes(id);
export const safeFeats = v => { const l = [...new Set(Array.isArray(v) ? v : [])].filter(k => byId.has(k)); return l.length ? l : undefined; };
export const safeTitle = (v, ch) => typeof v === 'string' && (isDone(ch, v) || mayBe(ch, v)) ? v : undefined;
export const titleOf = id => typeof id === 'string' && byId.get(id)?.title || seasonTitle(id);
export const fullName = ch => ch.title ? `${ch.name} ${titleOf(ch.title)}` : ch.name;
export const featPay = ch => 60 + ch.lvl * 25;
// What somebody else did before you borrowed them: theirs already, and nobody is paid for it.
export const settleFeats = ch => { ch.feats = [...new Set([...(ch.feats || []), ...FEATS.filter(f => f.have(ch) >= f.need).map(f => f.id)])]; };
// A few times a minute is plenty. Anything reached before this page existed is counted quietly, all at once.
export function checkFeats(w) {
  const ch = w.ch, first = !ch.feats, fresh = FEATS.filter(f => !isDone(ch, f.id) && f.have(ch) >= f.need); if (!fresh.length) { if (first && ch.lvl > 1) ch.feats = []; return; }
  ch.feats = (ch.feats || []).concat(fresh.map(f => f.id)); const pay = featPay(ch) * fresh.length; ch.salt += pay; w.fx.push({ t: 'save' }, { t: 'sfx', k: 'quest' });
  if (fresh.length > 2) w.say(`${fresh.length} feats, from what you have already done. ${pay.toLocaleString('en')} salt. See the Logbook`, 'good'); else for (const f of fresh) w.say(`Feat: ${f.text}. You may be called "${f.title}". ${featPay(ch)} salt`, 'good');
}
