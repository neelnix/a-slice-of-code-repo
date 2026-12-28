# Roadmap

Work through this from the top. Tick items when they are done, tested and pushed. Add what you find.

## Next
- [x] Bot stalls: monsters froze behind pools and in corners, and healing rares could not be killed. Fixed, with tests.
- [x] A minion skill (Call the Drowned) and one more skill per class (Drag anchor, Barb trap, King tide).
- [x] First ten minutes: one hint at a time, an arrow to the goal, a sure early weapon, new skills placed for you.
- [x] Party: give items, look at gear, ping the map.
- [x] Difficulty check for parties of 2 to 4 with bots. Bigger parties now face tougher, harder-hitting monsters.
- [x] Breaker in the Abyssal Throne: down from 15 to 20 deaths to 0 to 10, usually 2 or 3.

## Content
- [x] Boss specials recharge while the boss swings, so fights are less slapping and more dodging.
- [x] Act 2: the Weeping Shelf, the Glass Reef and the Brink, seven monsters, three bosses.
- [x] More uniques that change how a skill plays, not only its numbers.
- [x] Events: five kinds of shrine, cursed chests with three waves, a runaway snail full of treasure.
- [x] Town life: more to say from Odile and Wick as the story moves.
- [x] Soundings: wagers, paying to choose the boss, and the Long Dark, which floods the floor.

## Feel
- [x] Heavier hits: hit-stop when alone, and creatures die by what they are made of.
- [x] Sounds by what a monster is made of, and boss music that picks up at half life.
- [x] Gear visible on the character, also to friends.
- [x] Phone performance: the game's own work is about 2 ms a frame with 40 monsters attacking.

## Depth
- [x] Callings: two per class from level 14, five gifts each, four points in the end.
- [x] Panels rebuilt for phones: bag, stats and gear on one screen, sort, upgrade marks, reagents beside the item.
- [x] Skill balance measured with tools/skills.mjs; the Breaker made sturdier (act 2 deaths for bots from 16 to 6).
- [x] Party soak test with lost messages (tools/soak.mjs); two disagreements found and fixed.
- [x] Bounties: a board in town with three small jobs; the zones they send you to have grown to your level; every fifth pays a unique.
- [x] Logbook: every monster and boss, how many you have beaten, a line about each, and marks that find rarer items.
- [x] After the story: tempering (salt makes gear stronger), mystery items at Odile's, and Today's Sounding with a sure unique once a day.
- [x] Endgame wall: with tempering bots reach level 60 and tiers 14 to 17 (was 11 to 12).
- [x] More to find: twelve new uniques in four sets, and a page in the logbook for every unique found.

## Upkeep
- [x] Save compatibility test with a saved character from each released version (add one to test/saves when the format changes).
- [x] A fourth class: the Lamplighter, with lanterns, fire, two callings and a start in the middle of the tree. Melee skills hit harder.

## Act 3: where the sea went
- [x] Three zones past the Brink (the Drain, the Tideworks, the Sea Above), each with its own shape, look and danger, nine monsters, three bosses and an ending.
- [x] Balanced with bots of all four classes (3 to 4 deaths in a whole story); deep Soundings use Act 3 monsters and bosses.
- [x] Balance check for parties again (tools/party.mjs): fights take about as long for four as for one, with a similar number of deaths.

## After Act 3
- [x] Trading: a two-sided table for party members. Tested with random button mashing on a bad line: nothing lost, nothing copied.
- [x] One-life characters: better finds, death is final, and the fallen are listed on the title screen.
- [x] Gamepad support, including the menus and the passive tree (npm run test:pad drives a simulated one).
- [x] Lantern Quay stands on dry seabed until the Moon is beaten. Then the sea is back, with people, boats and fishing (16 fish, 8 letters in bottles).

## The long game
- [x] Looked at all of Act 3 at phone size: it fits.
- [x] Music: a tune for each of the 13 sets plus the harbour's own tune in major once the sea is back; drums come in when monsters do. Levels measured, not heard.
- [x] Hired hands: Bran draws monsters, Fenn shoots, Mother Oake heals. They help a little (bots: 42 minutes a story instead of 48) and stay home when friends are there.
- [x] The Long Watch: keep a lighthouse lit against waves, alone or together, with a choice of help between them (bots last 5 to 10 waves alone, 10 to 15 in a party).
- [x] Save codes: copy a character out as text and bring it back on another phone. Codes are treated as untrusted: every field is rebuilt from known values.

## Fresh eyes
- [x] Rocks and crates block the way at last, and you slip round small ones instead of snagging on them.
- [x] First minutes seen as a newcomer (tools/newcomer.mjs): a clumsy Harpooner drowned within two minutes every time, now 1 in 5. Gentler first levels, readable goal and messages, only your own class's skills announced.
- [x] The same for minutes three to ten: Wear the best, Pick one for me on the passive tree, loot names that never cover each other, the goal steps aside for a boss's name.
- [x] Looked at in the real artifact viewer: party play was refused there (private rooms), so parties now share the page's one room. Lunging monsters can hurt the Long Watch lamp and hired hands.
- [x] High Water: a second story after the Moon. All twelve places flooded, levels 38 to 55, new mixes of monsters, two bosses at once, a tide, 6 uniques found nowhere else (tools/high.mjs).
- [x] Several heavy blows landing in the same instant count for less, so a pack can no longer erase you in one step.
- [x] The Lamp Room, up the stairs on the west pier: a plinth for every boss (gold once its place is held at High Water), a tank with the fish you caught, a shelf of uniques, the far lamp. test/loft.test.mjs.

## After High Water
- [x] Quick signals for parties: eight things to say with one tap, as speech bubbles, with a mark for "Help!" and "Over here"; "Call for help" when drowned. test/signals.test.mjs.
- [x] Speed on a weak phone: four picture steps chosen by themselves (9 to about 50 pictures a second in the worst test), tried again when the slowdown passes; no more than 60 to 90 a second unless asked; a battery setting. render/pace.js, test/pace.test.mjs.
- [x] Easier to see: striped attack warnings, larger text, a calmer picture, all in the menu.
- [x] Bosses have each learned a new move at High Water and in Soundings from tier 10, named on the map. core/highmoves.js; the test walks out of every one of them without dashing.
- [x] Recipes at the tinker's bench: twelve pairs of uniques that make a third, hinted at in pencil, and two of the same welded into a better one. core/recipes.js, test/recipes.test.mjs.
- [x] A fifth class, the Bellringer: rings close up, every fourth ring is a peal, hung bells ring back. Two callings, five skills, two uniques, its own place on the tree. test/bellringer.test.mjs.

## Off the path
- [x] Things to come across: twelve harbour cats (one hidden in each place, they move in at the quay), stones that sing a tune to repeat, torn maps with a cross, and Nib the pedlar. core/finds.js, test/finds.test.mjs.
- [x] The chart table: one mark for each Sounding tier opened (14 at most, 20 places), in four lines: Hoards, Hunts, Strangers, Deeps. Marks that change the place travel in its id. core/chart.js, test/chart.test.mjs.
- [x] The Tide Table: three timed runs a week, the same for everybody (seeded by week), a seal on the boss, medals, and an opt-in shared board. core/race.js, board code in save.js, tools/race.mjs, test/race.test.mjs.
- [x] The Salt Ring: party members fight, first to three rounds, two or more at once, evened out so gear hardly counts, nothing lost. core/duel.js, test/duel.test.mjs.
- [x] Worn things show: gloves, boots, belts, amulets, better weapons and every unique change how you look; your figure stands in the gear screen. render/worn.js, test/worn.test.mjs.
- [x] A fourth act, the far shore: the Long Raft, the Dead Letter Office, the Other Quay; nine creatures, three bosses with a new move each, four uniques, three cats, a third ending, and Corrie comes home. test/act4.test.mjs.

## Deeper water
- [x] Pack leaders with powers that change the fight: shielding, splitting, trailing cold, flickering, grieving, crackling, dragging, gilded. Each can be seen before it hurts.
- [x] Runes that change what a skill does, not only its numbers.
- [x] Set pieces on the way through a place: something to defend, chase, ring or outrun, two or three to a map.
- [x] An opening scene and a picture between the acts.
- [x] Balance: Bellringer dies most (about 7 times), Breaker's last boss fights run past four minutes.

## Something to look forward to
- [x] A great skill for each class at level 20: rare, slow to come back, and worth stopping to watch.
- [x] The three far-shore bosses get a harder move of their own deep in the Soundings.

## Together
- [x] Afflictions react: fire on something chilled, cold on something shocked and so on, stronger when two players do it between them.
- [x] The Whale: a hunt for something too big for the screen, fought in parts, best with friends.
- [x] Dyes, so two Breakers in one party need not look the same.

## A reason to come back
- [x] The harbour changes with the days: visitors, small events and a festival week, all worked out from the date.
- [x] Clumsy players past the start: a newcomer check for levels 10 to 25, with fixes for whatever drowns them.
- [x] Bots stop for set pieces, so their balance is measured too.

## Next
- [x] A place in the Lamp Room for the whale.
- [x] Two more kinds of set piece, so the first three do not wear out.
- [x] Spring tide in the Tide Table is paced unlike the other two. Measure it and bring it into line.
- [x] The Bellringer's last boss fight runs long. Find out why.
- [x] Visitors at the harbour who come and go with the kind of day.

## Feel
- [x] Things that break: crates, jars and barrels along the walls, with something in them now and then.
- [x] Weather in every place: salt on the wind, rain, spores, embers, drifting paper.
- [x] Kill streaks that pay a little for tearing through a crowd.
- [x] One of your harbour cats comes along and fetches salt and glass for you.
- [x] A page of feats, with something to show for them.

## Coming home
- [x] Grudges: whatever drowned you gets a name, grows on it, and waits for you somewhere.
- [x] Rebuild the harbour with salt: buildings you can see go up, each with a small lasting help.
- [x] A fifth act: three new places, their creatures and bosses, and what the sea wanted.
- [x] First ten minutes on a phone, played again from nothing with fresh eyes.

## Small wonders
- [x] Ships in bottles: eight tiny seas, each with one odd rule, from rare monsters and bosses. A rack in the Lamp Room for the ships.
- [x] Something to ride: a crab, once you have earned its trust. Faster across the big places, and it kicks.
- [x] An heirloom: one weapon that is yours for good, grows as you do, and remembers what it did.
- [x] A table game on the pier, against the harbour folk or your friends.
- [x] More surprises on the way: a lamp that still turns, an otter with three pots, and falling stars.

## Settling in
- [x] Opens faster on a phone: every file asked for at once, and a loading line from the first half second.
- [x] What now? One page that says what is ready, what comes next and what you have not tried.
- [x] The Plumb Line: a rope, a deep hole, two skills and a plain weapon. A power after every room, two holes to choose from, a boss every fifth fathom. Alone or with friends, and a hole of the day that is the same for everybody.
- [x] Every page looked at again on a phone: the Map, Skills and Logbook were up to sixteen screens long, now they have tabs and folded parts.
- [x] Monsters that behave like themselves: sleepers (the first blow counts double), patrols, ambushes under the floor, ones that run for help.

## Next tides
- [x] Bosses that remember your last fight: a line for you, a different opening, hardened to what beat them and soft elsewhere, a new move for old friends, and better drops each time.
- [x] A shared room for a party: the galley on the pier. Creatures leave food, any three things go in the pot, eighteen dishes to find, meals shared with whoever is in the room, and a mug on the wall for everyone you have fought, eaten or been picked up beside.
- [x] The Breaker was slow in the late places. Now each blow cracks what it hits, up to eight cracks, and late bosses fall as fast as for anybody else.
- [x] Listen to every sound as numbers. `node tools/listen.mjs` plays every sound and tune into a buffer and measures loudness, length and how much a phone can play; `tune music` levels them. Hits and warnings were nearly silent under the music, thuds vanished on a phone, and one sound did not exist.

## Your own hands
- [x] Watched the bot play on film (phone and desktop) and tidied what it showed: loot names in a pile no longer cover each other, salt adds up in one message, "Evaded" is said once a second, and burning creatures no longer stay white.
- [x] Practice: a skill you use splits two ways after enough kills, 70 ways in all, and is second nature after many more. Measured with `node tools/ways.mjs`.
- [x] Under the floor: hatches in every place, eight small rooms with one rule each (a logic puzzle, steam jets, rotten boards, your own shadow, sleepers, a model village, a dance floor, five lamps), a logbook page and a key for all eight.
- [x] Saved builds: three pegs, each with gear, skills, runes and passive tree, free to change at the harbour.

## Lines and hooks
- [x] A sixth class, the Longliner: hooks that stay in the floor and come home through whatever is in between, lines strung between them, nets, and a dash along your own line. Two callings, three uniques, all skills with two ways.
- [x] A random tapper (`node tools/monkey.mjs`) that looks for errors on every page. It found "What now?" breaking when a skill was ready to split.

## Big things
- [x] Eighteen sights, one enormous thing in every place, always beside the way through. Take in the view and the camera pulls out, the whole map fills in, and a picture postcard goes in the Logbook. Two feats.
- [x] Random tapping in parties of two and three (`PAIR=2 node tools/monkey.mjs 60 5 save.json`).

## The Second Chance
- [x] A rival crew of six, one for each class, who fight with player-style skills, dodge, drink a flask and talk back. They turn up by the sights, first alone and then in pairs. Beat somebody three times and they become a friend who walks along with you when asked. Page in the Logbook, two feats, `node tools/crew.mjs` to measure them.
- [x] Keep every outlined label as a small picture instead of drawing it anew each frame. On a slowed-down phone the wide view went from 86 ms a frame to 8, and busy places in ordinary play about halved. `node tools/frames.mjs` measures it.
- [x] Patrols, set pieces and big sights no longer get in each other's way: nobody is sent at a wall, and a sluice gives time for the real way round.
- [x] A slate by every sight. Leave a line of chalk made of set words for whoever comes past later; read theirs, thank them, and be paid in salt when somebody thanks you. The harbour and the rival crew have already written on all eighteen.

## Worse weather
- [x] Choose the weather at the harbour: Fair, Rough or Storm. It is yours alone, so friends can mix. Worse weather hurts more, sends lightning after you (which hits monsters too), and pays better. Each boss beaten in a storm leaves a sure unique once. `node tools/sky.mjs <0|1|2>` plays the story in it: 2 to 16 drownings in rough weather, 2 to 43 in a storm.

## Next
- [x] Something to build together over several days: the Whole Lot, a ship on the north pier that everybody adds loads to, and a voyage on her once she is done (three stretches, leaks, guns, boarders, the Undertow). `core/hull.js`, `core/voyage.js`, `render/ship.js`, `tools/sail.mjs`.
- [x] A seventh look at the last three places in a storm: it was the orchard's rare scarecrows, one blow from full life to none. No single blow does that any more, anywhere; scarecrows and goats hit a little softer. Orchard drownings per storm run went from about 4 to 2.
- [x] More for the rival crew: they bring more people when you bring a friend and go for you together; once all six are won over they ask you to what is left of their ship (three pairs, then everybody), and then any of them can be hired for nothing. Hired hands patch leaks at sea. `core/last.js`, `tools/last.mjs`.
- [x] Play the first act again with every class and time how long until something new happens (`tools/first.mjs`): each place showed all its creatures at the door. Five new ones now live further in, each with a trick: powder monkey, sexton, turnkey, stoker, chandelier. The otter, the stars and the lamp turn up from the foundry on. Line of sight no longer skips a wall's corner, so aim never picks somebody a shot cannot reach.

## The Last Resort
- [x] A sixth act: a seaside town where it has been the thirty-first of August for as long as anybody remembers. The pier, the grand hotel and the beach (levels 51 to 57), twelve creatures, Mr. Punch, the Night Manager and the Last of August, five uniques, three giant sights, two foods and two dishes, and Dot, who opens a tea van at the harbour when it is over. `core/resort.js`, `render/resort.js`.
- [x] Fresh eyes on the first ten minutes at phone size. Level-ups and advice were lost among trinkets in the corner: a level is one line now, what is said stays long enough to read, and things picked up make room. The skills page says where a skill is and puts the next one in the first empty slot. A weak phone gets the simpler picture within three seconds and remembers it (7 to 20 pictures a second in the first place, slowed down four times).
- [x] The slow wide view at the big wheel was only the first thing measured, on a cold page: it is as quick as the rest. The chandelier really did catch on corners and land beside its own warning; it comes down from above now. The fetching cat passed 60 times out of 60.
- [x] The act six places in a storm: Mr. Punch and the rare deckchairs drowned bots more than anything else late in the game; both hit softer now.

## On the pier
- [x] The Penny Arcade: a hall off the harbour with four machines to really play (penny falls, claw, strength bell, crab tap). Pennies are only found, never bought; tickets buy hats friends can see, and rockets; the claw is stocked with whoever you have beaten. Nothing in it makes anybody stronger. `core/arcade.js`, `ui/arcade.js`, `render/arcade.js`.
- [x] Down the Side: ask Winkle often enough and there is a way into the Penny Falls. Three lots of soft toys, a shelf that shoves everybody along, pennies the size of tables, then the Claw, which fishes for you. A hat that is not for sale, two uniques, a feat. `core/slot.js`, `tools/slot.mjs` for bots.
- [x] Three tests that failed once in a hundred runs, looked into. Two real faults behind them: a slate beside a lamp hid the lamp's button, and a hired hand round a corner ignored whoever was fighting you. Both fixed; the rest was the tests' own bad luck.
- [x] The whole story again with bots of every class: the Bellringer drowned about six times a run where the rest drowned nought to two, mostly in long duels. Tougher beside a bell they hung and harder on bosses: about three now. The Last of August is down from as much as four minutes to about two.

- [x] The rival crew: when there are two and you are alone, the second waits its turn, and they keep away from a rare pack. Four runs of the story per class: eight drownings to rivals before, six after, four of them one Tidecaller's.
- [x] The bandstand on the pier: six tunes, six instruments, three lanes. Each friend takes one, crabs play the rest, and everybody in the harbour hears it. Stars open tunes, pay pennies and salt. `core/band.js`, `ui/band.js`, `render/band.js`.
- [x] Letters: Oona Threadgold, a long way inland, has had a small sea in her back field for eleven years and writes to ask whose it is. Nine letters, one a day, drawings in the margin; what you answer is in what she writes next. Three things of her brother's to find in the first three places. At the end she comes, with him, and with a sheep. `core/pen.js`, `ui/pen.js`, `render/pen.js`.

## Next
- [x] Two or three more things to find in each of the first three places on a second visit, so that going back is worth it.
- [x] The Tidecaller drowned most of the six in bot stories (about five times each). Their ward now bursts when it breaks: about two, the same as the Lamplighter.
- [x] Lantern Week: the salt comes down like snow. Throw it at everybody, roll a salt-man and dress it, see your friends' ones, and count the bell in at midnight on the 31st.
- [x] The Harpooner had no trick of their own. Now harpoons stay in what they hit, and a dodge rips them all out; a full six hits harder and gives the dodge back. Bots drown as often as before.
- [x] The Cellars: everybody has one under the pier. Lay it out with traps, creatures and false jars, get to the jar yourself, then open it, and other people try it whenever they like, with your ghost ahead of them. Eight of the harbour's to start with.
- [x] Nothing new to learn between level 20 and 57. Now one more skill for each class at level 26 (core/late.js): throw a creature at the others, shoot while you run, a waterspout that hunts, burning moths, a ring of quiet that saves up your bells, and a bucket that brings something up through the floor. Two ways each with practice.
- [x] Postcards (core/card.js): a picture of you where you stand, with your own words, a stamp and a postmark. Save it as a picture, or hang it on the harbour rack for everybody. What is shared is only the place and who stood where; each device draws it again.
- [x] Nine more loose ends (core/odds.js): the Catacombs, the Foundry and the Throne have three each, once their boss is beaten. A warder to creep up on, a prisoner to walk out, bowls to count, a tune on anvils, a blade to strike while it is yellow, scales, a full cup, a dance floor and a bust.
- [x] Twists: from the second tier every Sounding has a rule of its own that you can turn to your own ends (eight of them, two from tier 10, one more as a wager). core/twist.js, render/twist.js, test/twist.test.mjs.
- [x] The Long Table: every boss you have beaten, asked to dinner. Supper (3), dinner (6) or the whole table, courses of one, two and three at once, three napkins, a dish between courses, three uniques. Bots measured at five stages of the story (tools/dine.mjs).
- [x] One more skill for every class at level 40, each about what that class does already: Stand fast, Swing shot, Black ice, The sweep, Change ringing, Splice.
- [x] Sea glass: eleven kinds of piece that go in eight settings in the passive tree and change every node in reach. Three sizes, polish, a fish eye that needs no path. core/glass.js, test/glass.test.mjs.
- [x] Finds that change a rule, from level 50: one for every place you can wear something, one weapon for each class. core/laws.js, test/laws.test.mjs.
- [x] Corks: each flask takes one, and drinking then does something else as well. Eleven kinds, three ranks, found from level 6. core/corks.js, test/corks.test.mjs.
- [x] Nine more loose ends (core/ends.js, render/ends.js, test/ends.test.mjs): the Weeping Shelf, the Glass Reef and the Brink have three each. A crab without a shell, five leaks, a statue that walks when nobody looks, three mirrors, a twin on the ice, a wrong reflection, a trombone in the mud, a tangle of ropes and a pile of stones.
- [x] The whole story again with bots of every class: with corks, sea glass and the level-40 skills nobody drowned any more (two in six stories). Creatures hit up to 16% harder from the third place on, the bosses of the middle places last half as long again, and the Harpooner and the Bellringer do more to bosses, whose late fights went on for minutes. Now about two drownings a story, and bosses of 25 to 60 seconds in the middle.
- [x] A runaway snail wedged in a corner finds another way out.
- [x] A seventh class, the Dredger: whatever dies leaves a mound, and hands get up out of mounds, or the mounds go off. Nine skills with two ways each, two callings, four spades (one that changes a rule), its own place on the tree.
- [x] The last nine loose ends (core/farends.js, render/farends.js, test/farends.test.mjs): the Drain, the Tideworks and the Sea Above. A paper boat, a bath for a diver, something under a grating, three cogs, a boiler to keep in the green, dented tins, a picture to draw in one go, a hatful of stars, and yourself two seconds ago. Thirty-six in all.
- [x] The map's button that takes you to a friend works again. The workbench had a button of the same name. test/names2.test.mjs now looks for doubled names, and the browser test travels by the button.
- [x] A check that plays with two people by pressing the buttons (`npm run test:pair`): party, chat, signals, gear, trade, gifts, shells, travel, map marks, picking up, the ring, races, the whale, the plumb line, a voyage, the light, deep places, High Water, dinner, the second chance, cellars and the bandstand. It found that Call for help also got you up at the entrance. Friends are now listed on every tab of the map.
- [x] The same for one player (`npm run test:solo`): every menu on a phone screen, by its buttons. It found that the creatures page of the logbook broke for anyone who had beaten the Undertow; it has a portrait there now.

## While you were out
- [x] The coat rack (core/coats.js, ui/coats.js, render/coats.js, test/coats.test.mjs): a coat remembers how its owner fights, and an empty one comes along when you play alone. Your other characters', a friend's who lends it, or one left behind that day. Every class has a trick and something bigger. Your own characters learn from it; friends are paid when theirs helps.
- [x] The Honesty Stall (core/stall.js, ui/stall.js, render/stall.js, test/stall.test.mjs): leave up to four things out for friends, at a price or for nothing, and find the salt in the tin later. Nobody has to be there at the same time. Two people after one thing: the first by the clock has it. Two things are left out for everybody every day.
- [x] What you are after (core/after.js, ui/after.js, test/after.test.mjs): pick up to eight modifiers and how many a find must have. Those finds get a star, a chime and a beam, come past the loot filter and are never sold with the rest or fed to the crab. The locker has drawers, a sort button and a button for everything starred.
- [x] A bottle opened after a visit to the Maw could lead nowhere: it was used up and nothing happened. Fixed.
- [x] Two people after one thing at the stall, or its owner taking it back at that moment, could both end up with it on a slow line. Now a claim is written, waited on and looked at again. Tested under load.
- [x] The pattern book (core/patterns.js, ui/patterns.js, test/patterns.test.mjs): break up a find at the bench to learn one of its modifiers for good, then stamp it on something else. One stamp an item, up to 90% of the best there is.
- [x] The Crab Derby: four courses, three speeds, five rivals with their own habits, floats that hold a trick, slack water behind another crab, a flying start, medals, cloths for your crab, and the same race for a whole party.
- [x] The pattern book measured with bots: about eight parts in a hundred more life at the end of a story, no fewer deaths, no faster bosses. Left as it is.
- [x] A transfer code left things behind: the pattern book, what you are after, the coat, the crab, bottles, dinners, the Plumb Line and a few counts. It carries all of it now, and a test compares the two lists.
- [x] An eighth class, the Selkie (core/skins.js, render/skins.js, test/selkie.test.mjs): the dodge changes skins, and every skill does one thing on two feet and another as a seal. Nine skills with two ways each, two callings, net knives (four uniques, one that changes a rule), its own place on the tree, and hats that fit a seal.
- [x] The wardrobe (core/looks.js, ui/looks.js, test/looks.test.mjs): wear the look of any unique you have found over what you have on, or leave a piece undrawn. Only the picture changes.
- [x] What did it (core/recap.js): when you drown, who hit you in the last seconds, with what, and one thing that would have helped. Every blow now knows whose it is, also on a friend's screen.
- [x] Phone buttons on the left for left-handers, and in three sizes.
- [x] `tools/film.mjs`: a bot plays the real page and takes pictures, so a whole place can be looked over in a minute.
- [x] Seasons (core/season.js, core/honour.js, ui/season.js, test/season.test.mjs): somebody new can join one when they are made. The first is the Barnacle Winter, until 31 January: twenty barnacles, each a gift with a price, chosen one of three, up to three rings each. Twenty-four things to do, and six things they open for all your characters. A shared board for those who want it. Bots with barnacles finish about a fifth sooner and drown as often.
- [x] The Long Odds (core/wagers.js, test/wagers.test.mjs), the season for February and March: Evens waits inside every place with a boss and bets you cannot do one of three things (thirteen in all). Marks on his slate make finds better; a lost bet rubs out half. Its own page of things to do, colours, names, a hat and rosettes. The two seasons take turns after that.

## Easier on the eye
- [x] Names on the ground stay on the screen, heaps of the same small thing are said once, and a phone shows only what sort of thing a plain blue find is. Numbers stack instead of covering each other, and the smallest go first when there are too many.
- [x] The first minutes at the harbour are quieter: only the names a newcomer needs are shown from afar, and the calendar's messages wait until the first job is done.
- [x] `tools/worth.mjs`: every unique, rune and keystone fought with against the same hero in good ordinary gear. About fifty uniques were weaker than a decent rare, every lamp among them, and have been brought up. Heavy shot now slows spells as well.

## The outer branches
- [x] Eight branches past the old rim of the passive tree (core/outer.js, test/outer.test.mjs), one leaning toward each class and open to all: sixteen notables and eight keystones that ask you to play another way (one skill above the rest, never the same skill twice, nothing unique, never be hit, let your helpers do it, no ailments, spend from the top, stay in the crowd). A list of every keystone with how far away it is. Older nodes keep their numbers.
- [x] The test bot hangs a bell before it rings one. It used to leave them in the bag, which made the Bellringer look twice as slow as everybody else.
- [x] Pictures are let go of (render/store.js, test/store.test.mjs): the game kept every monster and prop it had ever drawn, up to 180 MB after a long tour, which can make a phone close the page. Now 25 to 50 MB in ordinary play. `tools/phone.mjs` measures every place on a slowed-down phone.

## Knowing how hard you hit
- [x] The practice yard (core/yard.js, render/yard.js, test/yard.test.mjs): through a gate on the east side of the harbour. One straw man, a crowd, one on wheels or a big one, as tough as real monsters your level. Damage a second while you hit, which skill did what, how long a boss would last, and a mark to beat after changing something. Each player has their own.

## Who you were
- [x] A story of your own for every class (core/pasts.js, core/past.js, render/past.js, ui/past.js, test/past.test.mjs): from level 8 somebody at the harbour knows you. Do the thing only your class does, follow a person nobody else can see (from level 20), and meet whoever taught you (from level 34). Two ways to end each, with a small gift that you can swap. `tools/past.mjs` measures the fights with bots.

## Next
- [x] A friend can come through the door to the last fight of your story: a door stands where you went in, they fight beside you, and they hear what you said (core/past.js `follow`, `aloud`, `heard`).
- [x] The long bench (core/bench.js, test/bench.test.mjs): whoever was at the end of a finished story sits at the harbour, two a day, thirty-six conversations over all eight classes, counted across all your characters.
- [x] The practice yard says what a change did, skill by skill, and what you changed since the mark.
- [x] Pages where somebody talks are only as wide as the words on a wide screen.
- [x] The whole story again with bots of every class. Everything added since the last time had made everybody stronger: careful bots never drowned, clumsy ones about once a story, and Rough weather was no rougher than Fair used to be. Creatures now hit harder from level 17 on (up to 56% over the plain curve at 44 to 62), Rough hurts 60% more. After: clumsy bots 1 to 17 drownings in Fair, careful ones 2 to 18 in Rough and 1 to 44 in a Storm. Measure again after anything that makes people stronger: `tools/clumsy.mjs`, `tools/sky.mjs`.
- [x] High Water keeps up with you (`high3.60`). Its levels stopped at 55 while the story now ends at 60, so its two bosses fell in ten seconds. About forty now.
- [x] The Selkie and the Lamplighter drown more than the rest in a storm: looked at every drowning, and it is a few big ordinary blows on the two with the least armour. Left as it is; a storm is a choice.
- [x] Soundings, the watch, the whale, the voyage, the crew and the big dinner with bots at 60 (`tools/late.mjs`). Whoever dodged or hid at the wrong moment made the whale leave, and made dinner guests and the crew heal: nobody could be seen, so everybody was taken for drowned. Fixed (`someoneUp`), and the whale and the late dinner made tougher to match.
- [x] The Red Hour (core/red.js, render/red.js, test/red.test.mjs, tools/red.mjs): every hour the sea goes red in one place you have been through. Creatures never run out and leave red pearls, pearls open seven clams, the more you take the sooner somebody is sent after you, and three of their hearts in the basin call Scarlet, a new boss with four finds of her own. Alone or in a party. Bots: 850 to 1,750 pearls and one to three Scarlets in fifteen minutes.
- [x] The Low Field (core/powder.js, render/powder.js, test/powder.test.mjs, tools/powder.mjs): lay seven charges in a line past graves, crates, jars, stones with a rule on them and a whole ship, push the plunger and fight for what comes up. A keg a day, more from bosses, shared with a party. Bots: 21 to 116 seconds, 0 to 2 drownings at 60.
- [x] The Countinghouse (core/bank.js, render/bank.js, test/bank.test.mjs, tools/bank.mjs): a break-in, from 7 quests. Twenty-five rooms, eight lanterns on their rounds by a shared clock, light that walls stop. Stand still to open boxes, safes and desks; two keys open the vault and bring the shutters down in 40 seconds. Only what is carried out of the door counts; gilt buys four kinds of kit, three ranks each. Clerks come at each quarter of the alarm, the Head Cashier at the end. 3 uniques, 3 feats, the crew shares sack, keys and alarm.
- [x] A ninth class, the Cardsharp (core/cards.js, render/cards.js, test/cards.test.mjs): every card thrown is dealt to you too, and five make a poker hand. Calling it lands as hard as the hand is good, in nine ways. The dodge changes the cards that do nothing. Nine skills with two ways each, two callings, decks of cards (four uniques, one that changes a rule), a ninth outer branch, its own story about a house won with three queens, and nine more conversations on the long bench.
- [x] The Harpooner drowned in the first four minutes about four times as often as anybody else when played by a beginner: takes 6% less harm now (33% of beginners down to 8%).
- [x] A list of everybody at the harbour on the map (core/walk.js, test/walk.test.mjs): pick a name, or tap the map, and you walk there and talk. Names over heads are short from a distance and fade, so thirty of them can share a pier.
- [x] The bucket (core/tub.js, core/tubgift.js, render/tub.js, ui/tub.js, test/tub.test.mjs): from the third quest something small lives in a bucket on the pier. It eats what you do not need; weapons, clothes or trinkets and their element decide which of twelve things it grows into. It comes along like a hired hand, has a trick and a small bonus of its own, picks up a little of the last unique it ate, grows five sizes, and can be let go for a present and a page in the book. Also: net knives have a picture in the bag.
- [x] The Patchwork (core/quilt.js, render/quilt.js, ui/quilt.js, test/quilt.test.mjs, tools/quilt.mjs): from the fifth quest every boss leaves a patch of cloth. Pick one of three and sew it on a board of twelve; nine kinds of room, four cloths, and what each pays depends on its neighbours. Walk in with five or more, alone or with friends: the board is the zone's name. The Unpicker, a pair of scissors, ends it. Three uniques, three feats. Bots: a full board takes two to four minutes, and a third of visits cost a drowning.
- [x] Buoyball (core/ball.js, render/ball.js, ui/ball.js, test/ball.test.mjs, tools/ball.mjs): from the third quest, three a side on the sand, first to five. Tap to pass, hold to shoot, slide to take it, hop over a slide. Three teams, crab keepers, a tide and a gull; friends on one side or against each other. Stand-ins come on when somebody leaves, late friends at the next kick-off.
- [x] Dares in three groups with a picture each (ui/dares.js, render/darepics.js, test/dares.test.mjs): the ones you have never tried say New, the shut ones go last, and once you know a place it says less.
- [x] Lamps that light while the game loads, with a percentage on slow connections; a file lost on the way is asked for again up to four times instead of leaving you at the door.
- [x] The hunters of the Red Hour always find a way to you (about one time in sixty they had a wall in the way and never came).
- [x] Blows look like what they are (render/blast.js): dust and cracks, flame and smoke, splinters of ice, sparks, and a swing with a bright edge. Several on one spot share their light, so a fight no longer goes white.
- [x] Borrow a hero (core/lend.js, core/lent.js, test/lend.test.mjs, tools/lend.mjs): one of every class at level 32 or so, played there by a bot, for whoever wants to see the later places tonight. What they carry stays with them.
- [x] Places look lived in (render/dress.js, test/dress.test.mjs): shade where walls meet the floor, worn patches, moss and drifts in the corners, a picture laid in the floor of sixteen places, and things set into the walls (stained glass, candles, skulls, furnace grates, pipes, icicles, portholes), some of them giving light. Painted once, so no slower.
- [x] Act seven, Home Before Dark (core/homeward.js, render/homeward.js, test/act7.test.mjs): Wick's wife, whom he has mentioned through six acts and nobody has asked about. Nowhere Halt, where the express keeps to the rails and nothing else does; the Fallow Wood, where it is always nearly dark; and a small house remembered from when somebody was smaller. Twelve creatures (a signal that points, heaps of leaves that come up beside you, a clock that strikes twelve), three bosses with a new move each and one more at High Water, five uniques, three cats, three tunes, two dishes, a guest at the galley and four pictures at the end.
- [x] A new hero can start at level 1, 32 or 60 (core/lentlate.js, `node tools/lend.mjs all late`): the last is borrowed too, has finished six acts and stands at the door of the seventh. The classes sit three across on a phone, so the whole choice fits one screen.
- [x] The drowned do what their card says: calling them again no longer makes them quicker, the bosun stays one however large the crew (more crew make him stronger), and the card counts the whole crew.
- [x] The Lamplighter has a trait of their own like everybody else (core/lamplit.js): a dodge leaves a lantern burning for five seconds, and in the light of their lanterns less gets through to them and what it falls on is hit harder. The pool of light is drawn. Bots drowned 5-6 times per playthrough before, 1-2 after.
- [x] A borrowed hero is no longer paid for feats somebody else did.
- [x] One-thumb play (core/onethumb.js, test/onethumb.test.mjs, tools/onethumb.mjs): an Auto button by the skills (Z on a keyboard). You walk, your hero fights and drinks; walk away and they stop and run; a flick dodges; the big one stays yours. Bots that only walk and dodge finish nine places with every class, drowning 0 to 3 times.
- [x] A tap on a skill while the last blow is still landing is kept for a moment instead of being lost.
- [x] A tap that the browser swallows right after a swipe is pressed for you (`keepTaps` in ui/input.js).
- [x] You can find yourself in a crowd (render/findme.js): whatever stands in front of you goes thin, you are drawn once more over the flames, a small mark hangs over your head, and words and numbers keep off you. Blows on one creature add up into one number (`tally` in render/tidy.js), and the same word is not said twice in one place.
- [x] They go alone (core/ownway.js): press Auto twice in a place whose boss you have beaten and your hero walks, fights, opens, picks up and moves on to the next beaten place. New places, one-life heroes and anything with a clock stay yours. Choosier as the bag fills, sits down when it is full or after three drownings. `tools/ownway.mjs [class] [place] [how many]` sends them out.
- [x] Put the phone down in a party (core/ownway.js): press Auto twice with a friend about, anywhere, and your hero stays by them, helps with whatever is near, gets them up when they drown and follows them through the way out. Your friend sees "Away, but fighting" under your name. `tools/follow.mjs [class] [class] [first place] [how many]`: beside them more than nine tenths of the time in all places tried.
- [x] Watch one (ui/stage.js, test/stage.test.mjs): on the new-character page a small window shows the class you picked out fighting, for real, at level 32 or 60. It is the game itself with a borrowed hero on their own; silent, nothing kept, with a pause, and still for anybody who asked for less movement.
- [x] See it done (core/tryout.js, `Trial` in ui/stage.js): on the Skills page a small window shows the skill you are looking at, done by you, with your own gear and runes, on six salt husks that cannot hurt anybody. Two buttons show either of its ways before you have earned them, and skills you do not know yet are shown at their level. Whatever has to come first (hooks, mounds, a hand of cards, the other skin) is done first. Nothing comes back out of it.
- [x] One of them always goes where you point (`fan` in core/rng.js, test/fan.test.mjs): with an even number of shots none used to fly straight, so "+1 projectile" made harpoons, brine and cards miss anything small beyond five steps, and the Longliner's Handful missed for ever. Now one is always dead ahead, and the odd one out goes left and right by turns.
- [x] Runes keep their word (`endOld` in core/rng.js, `thicker` in core/stats.js, test/noworse.test.mjs): every rune was fought with on every skill and compared with an empty socket. Echo used to put out the first moths, sweep, open grave or court and take up a lantern's place; Volley never reached lanterns, Rain, Strafe or Swing shot; Riptide pulled things on top of you. All mended. Nine ways of doing a skill that measured weaker than choosing nothing are stronger.
- [x] Two at this screen (core/second.js, ui/second.js, test/second.test.mjs): somebody beside you comes in as a borrowed hero of any class at your own level, with a gamepad or the arrow keys, or only walking while the fighting goes by itself. They have a whole world of their own joined to yours through memory, so parties, the Salt Ring, Buoyball, the ship and the whale all work. The picture opens up between you, whoever is left behind is fetched, what they knock loose is yours. Places for one leave them waiting outside.
- [x] One phone between two (ui/second.js, test/thumbs.mjs): with no gamepad about, the left half of the glass walks you and the right half walks them. Everything else goes by itself for both; a flick dodges, two taps are the great skill, one tap strikes in the ring and at football.
- [x] A flick shoots (core/ball.js `flick`): on glass, a flick with the ball at your feet is a shot that way, for one thumb or two people. "Two at this screen" has a card on the Dares page, and its own page starts the Salt Ring or Buoyball against each other.
- [x] Shanties (core/shanty.js, ui/shanty.js, test/shanty.test.mjs): twelve of them, taught by bosses as the story goes. Each holds part of your mana for as long as you keep it up, and does its good to you and to every friend within 14 steps; the same one twice counts once, so a party divides them up. Three quarters of your mana is the most. A tenth branch of the passive tree and one ring are for singers. Silent in the ring, at football, on crabs and on the rope.
- [x] Racing together (core/second.js `tow`): the Crab Derby works for two at this screen. The picture holds both of you, and whoever drops out of it is set down behind the other, who scores a point.
- [x] The derby drew nothing from the day classes got their own stories: two kinds of drawing shared the number 41, and the game swallows its own drawing errors. Mended, and `npm run test:places` now opens every kind of place in a browser and listens for errors.
- [x] Leaving a beaten bottle by its way out: the button never came up, because a bottle has nowhere next. test/wayout.test.mjs stands at every way out there is.
- [x] Every kind of place, two at a time: `npm run test:duo` (over the net, all nine classes in pairs, both must see the same creatures) and `npm run test:beside` (one phone).
- [x] A creature that chased you, gave up and went home unhurt is still sent to your friend, who used to see it where it gave up (test/gonehome.test.mjs).
- [x] The Plumb Line for two at this screen (core/second.js, `chooser` in core/fall.js): the powers come up for one and then the other, whoever goes down gets up when the room is quiet, and the rope pays the one whose hero it is. Bots alone get to fathom 10 or so, in pairs to 15.
- [x] Down the Side takes two at this screen, and a borrowed guest is never paid for a first time (slot, last, dine, bottles, whales): what they find is yours, so it would have paid you again every evening.
- [x] Damage numbers and words no longer print over each other when several creatures are hit at once (`spread` in render/tidy.js).
- [x] A new player who followed the arrow was offered the practice yard, not the flats, and the hint never let go of the straw man. The way out wins when you stand at it, and the yard waits until the first kill.
- [x] "What now?" takes you to the parcel, the letter and the salt-man instead of only telling you about them.
- [x] Open parties (core/calls.js, `npm run test:open`): one tap opens a party for anybody with this page, others hear of it at the harbour and join from the menu. Off unless you ask for it, and the paper goes when you leave.
- [x] The Three Gates (core/gates.js, render/gates.js), a fight made for two to four: keepers who must fall together, wheels held all at once, blows to share or carry off, and water. Possible alone. `node tools/gates.mjs [level] [runs] [most players]` sends bots.
- [x] Two at this screen on an upright phone: in the Salt Ring the picture goes back far enough to show both, and the messages at the side keep to two so nobody stands behind them.
- [x] The Three Gates change every week: two of six things wrong with the place (stiff wheels, leaks, rising water, crabs, no lamps, quicker keepers), the same for everybody until Monday, a sure find the first time each week, a feat for five different weeks, and a button that calls for company and says what for.
- [x] Act eight, Off the Map (core/offmap.js, render/offmap.js): the Paper Coast, Here Be Dragons and the White Part, twelve creatures, three bosses with a second move each at height, five uniques, three tunes, an ending, and Wren at the harbour. Somebody has been drawing the map one place ahead of you.
- [x] Perrin had nothing to say (his number pointed past the end of the list). Everybody at the harbour is now asked in test/act8.test.mjs.
- [x] The doorframe (core/marks.js, ui/marks.js): past level sixty experience used to stop dead. Now it makes pencil lines on a doorframe, two hundred of them, each a small point in one of eight rows, free to move.
- [x] Act eight measured with eight classes and made fairer: fewer in the dragons' sea, winds that land one breath instead of three on somebody standing close, and softer rubbers and pencils.
- [x] A tenth class, the Boilermaker (core/steam.js, render/steam.js, test/steam.test.mjs): a lit boiler on their back. Every blow builds pressure, past seventy you are quicker and hit harder, opening the valve lets all of it out at whoever is in front, and at a hundred it lets itself out. A gauge at your feet, a train on rails nobody laid, tea, a story in three chapters, two callings, an outer branch and four uniques. One-thumb play knows how to work the valve.
- [x] The name and Begin stay at the bottom of the screen while a new character is chosen: with ten classes they had slipped a page and a half down on a phone.
- [x] The Selkie kept up with nobody after level sixty (twice as long on every boss, the most deaths). A harder bite, a thicker hide and a better mend on changing skins.
- [x] The Boilermaker's needle explains itself, once each: the first time in the red, the first burst, the first full head let out.
- [x] The Cardsharp and the Boilermaker start with the one skill they are built on already on the bar. Both had to be found on the Skills page before.
- [x] Found by playing the first seven minutes as somebody new on a phone: the game said "put a rune into a skill" and the page it opened showed no runes. They are now under the picture of the skill, with a button that fits every empty slot (core/advise.js `fitRunes`, test/fit.test.mjs); a skill ready to go one of two ways says so before its numbers; and three or more passive points can be spent at once.
- [x] The same message twice refreshes the one on screen instead of standing on it. Choosing a gift on the Season page was silent (no such sound): now every sound the code can ask for is checked, both sides of a choice too.
- [x] Two copies on the real room service fight in one party for a while and see the same creatures in the same places; the Three Gates opened for both.
- [x] The ten-minute tour (core/tour.js, ui/tour.js): one button on the title, ten heroes at level sixty in ten places worth seeing (a crowd, the Moon, a crab race, the whale, the rope, a ball game, dinner with bosses, the pencil), a card before each, nothing saved. `node tools/tour.mjs` times every stop with a bot: 25 seconds to about two minutes.
- [x] Act nine, "Lost Property": the Left Luggage, the Long Attic and The Bottom of the Well (core/lost.js, render/lost.js), after the end of act eight for anybody who has finished it. Twelve creatures, three bosses (one is something else under the sheet each time you look, one gets bigger every time it is told), five uniques, three quests, an ending in four pictures, one more at the harbour. Soundings turn it up from tier twenty-six.
- [x] A ring or fan of shots let off by somebody you are standing on lands two hits at most (test/volley.test.mjs). All fourteen could land in the same moment before, on twenty-one bosses; it was the likeliest way for anybody who fights close to die.
- [x] The Map page groups places by act and folds the finished ones, so what is next is near the top on a phone. The chart table and the tally board had lost their layout to a newer page with the same style names; a test now looks for that
- [x] The end of the game keeps going. Everything that dropped below Sounding 24 asked for a level above 60, so nobody could wear it, and every class stalled there. Now it can be worn, it rolls a little higher the deeper it came from, the slope is gentler after 20, and each Sounding from the third has three ways down with their own boss, twists and creatures. Bots of all ten classes keep climbing for five hours, to 27 to 40 (test/deeper.test.mjs)
- [x] "Keep at it" at the bench: say which modifiers a thing must have, see how likely that is, and it rolls until they turn up or the reagents run out, at the same price as by hand. Ten spare tide glass, shells or lye change into one pearl (core/keepat.js, ui/keepat.js, test/keepat.test.mjs)
- [x] The Logbook names the right place for every unique: 25 of them said the Long Dark and came from somewhere else (whereFrom in core/items.js, test/where.test.mjs)
- [x] A clear passive tree: names never lie on a node or on each other, and only your own class's beginning is drawn large (ui/names.js, test/names.test.mjs)
- [x] An eleventh class, the Rigger (core/rope.js, render/rope.js, test/rope.test.mjs): pins in the ground, ropes between them that trip and cut, three pins make a ring and whoever is inside is hurt more, then heave. Two callings, a weapon, four uniques, a story, and a stop on the tour
- [x] About half the plain weapons you find are ones your class is built round (`forHands` in core/items.js, test/arms.test.mjs), two of the shop's three as well; the ready-made heroes hold their own kind and use their own skills
- [x] Mrs. Cuttle's lodging house (core/inn.js, render/inn.js, ui/inn.js, test/inn.test.mjs): from the fourth boss on, some of what you beat is only tired; offer it a room at the harbour. 103 lodgers with two wishes each about neighbours, floor and noise; rent for every boss beaten; two good nights make a regular, who signs the guest book and will come along with you
- [x] A twelfth class, the Kitewright (core/kite.js, render/kite.js, test/kite.test.mjs): a kite on a string that hangs behind you and swings round when you turn, and hits harder the faster it is going, so walking is half the attack. Swoops, loops, lightning down the string, a train of small ones, one let go to hunt by itself, and a dragon. Two callings, a weapon, four uniques, a story, and a stop on the tour. Borrowed heroes come with their passive points spent
- [x] Act ten, "Brought Back", the end of the story: Eleven Nights Before, A Moonlight Flit and Where You Went In (core/back.js, render/back.js, test/act10.test.mjs). Twelve creatures, three bosses, five uniques, three quests, somebody new at the harbour with the milk, three cats, and how you really came to be on Wick's step, in five pictures. In the last fight a line comes down three times: hold on to it and it mends you. Soundings turn it up from tier thirty
- [x] Everybody at the harbour looks like themselves (render/folk.js, test/folk.test.mjs): forty people with their own hair, clothes, face and something in their hands, instead of one figure in different coats. They blink, shift their feet and wave when you come up; what they say comes up on a card with their portrait, and their pages have it beside the title. Wick looks the same in the story pictures. Nobody stands in anybody's way
- [x] The first place of act ten is kinder to whoever comes badly dressed: weathercocks and shutters that stand close together take it in turns
- [x] A boss makes an entrance (`meet` in main.js): the picture looks its way, and a band comes in with what it looks like, its name, what is said of it and how you stand with it; another when it is beaten. Shorter for old acquaintances. The searchlight now rests while you run a sluice, which it could make impossible
- [x] The first nine bosses are somebody (render/firsts.js, core/firsts.js, test/firsts.test.mjs): drawn as themselves instead of as large versions of ordinary creatures, with a second look from half life on, something to say at that moment, and a move of their own for the second half that can be walked out of and leaves them out of breath. Fights of the first two acts are a little longer; bots drown no more than before
- [x] The next nine bosses, acts three to five, the same way (render/middles.js, core/middles.js): Halloran with his plug, a Moon with another side, a proper frog. Eighteen bosses now change at half life
- [x] The last sixteen, acts six to ten and the Long Dark (render/lasts.js, core/lasts.js): a second look over the first, a line, and a move kept for the second half. Every story boss has one now
- [x] On a phone, a big boss standing above you has its head behind its own name bar: lean the camera towards the boss in a fight (renderer.js, where `glance` is), portrait first
- [x] Faces for whoever is still drawn plainly: Pip, Nib, the derby riders, the ball players, the hired crew, everybody out of your past. The Rigger and the Kitewright have hats like the other ten
- [x] A mirror (core/face.js, ui/mirror.js, test/face.test.mjs): choose skin, hair, colour, look, beard, one thing more and whether the hat stays off, when you begin or later in How you look. Friends see it. Every class has a face of its own until you do.
- [x] Knots (core/knots.js, ui/knots.js, render/knots.js, test/knots.test.mjs): three runes that belong together on one skill tie one of twenty-four knots, each with a power of its own. Riddles in the Logbook, a word on the skills page when two ends are right, one tap to tie one you know.
- [x] The ninth wave (core/ninth.js, ui/ninth.js, test/ninth.test.mjs): bosses from level 28 leave it in a bottle. At the bench, one thing can be given to the sea, once: it comes back wet, with a gift no bench can give, swollen, as something else, or not at all. The odds are on the page.
- [x] What stands about in the first five acts, drawn as itself (render/commons.js): twenty-seven creatures that used to share one plain figure, robe, blob, bird or eel.
- [x] The Toll Road (core/pike.js, render/pike.js, ui/pike.js, test/pike.test.mjs, tools/pike.mjs): creatures walk a winding road out of the sea and nobody is on the gate. Six machines at three sizes on sixteen stone rings, one purse for the party, ten waves told beforehand, and as many more as you dare. Six roads, one a day. Bots hold ten waves with every class tried and give out between twelve and twenty.
- [x] Six runes that change who does the work (core/rigs.js, render/rigs.js, test/rigs.test.mjs): Homeward, Stand-in, Tripwire, In the round, Skipping stone and Carousel, with a knot for each. Friends see scarecrows, tripwires and rings of shots. The three that ask you to fight another way are never fitted for you.
- [x] A painted picture for every thing you can own (render/goods.js, render/goods2.js, ui/goods.js, test/goods.test.mjs): twenty-six kinds in four grades and one of its own for each of the 179 uniques, in the bag, the shop, the stall, the Logbook, on the ground and in the pick-up list. A card the first time you find a unique.
- [x] What a blow looks like (render/strikes.js, test/strikes.test.mjs): the plain white ring that twenty-eight skills and bosses shared is now broken floor, a breaking wave, a running flame, lightning, or a bell you can see. Dashes, blinks, lightning, shots and falling harpoons redrawn too.
- [x] A small painting for each skill (render/deeds.js, test/deeds.test.mjs), on the buttons, the skills page and everywhere a skill is named; the thirty runes as carved pebbles and the six pieces for the bench as themselves (render/stones.js), in the lists, on the ground and in the pick-up list.
- [x] The passive tree with pictures: seventy paintings for the named nodes and twenty-three plain marks for the small ones (render/nodes.js), on the tree, in its box and in the list of great nodes.
- [x] The case book (core/cases.js, ui/cases.js): Constable Tench has somebody on his bench who lies every time they speak. Small made-up whodunnits, the same for everybody by number, each with exactly one answer, two clues to win out in the world, and a reason in words for everybody who did not do it.
- [x] The world on paper (render/chart.js, ui/world.js): a sea chart that unrolls from the harbour, a painted landmark for each of the thirty-four places, a dotted route, seals where a boss is beaten, pins for you and your friends, and a card for whatever you tap.
- [x] The early places repainted: pink salt cliffs and turquoise brine on the Salt Flats, flowers and toadstools in Wreckwood, window light on the Chapel floor, a second colour for the Catacombs, Foundry, Throne, Shelf, Brink, Drain and Tideworks (test/colours.test.mjs keeps floor, wall and danger marks apart).
- [x] Something down there (render/deepsea.js): whales and rays, sunken masts with their lamps lit, steeples and jellyfish, kelp and eyes, rivers of fire, arms uncurling, clockwork, the shelves of the Dead Letter Office, all moving at half your pace past the edge of the ground in acts one to four. Phones in light mode go without.
- [x] See Them Home (core/escort.js, render/escort.js, ui/escort.js): Mrs Dray (94, handbag), Button Lowe (6, runs ahead) or Mr Bray (a tuba) wants walking home down a dark lane, one of six a day. They only walk while you are near. Things in the hedge take the shopping, twelve things drawn one by one, and give it back if you catch them. Five stops on the way, a house at the end, a tall shape that has been behind you since the first bend, three uniques, for one or a party (tools/lane.mjs plays it).
- [x] Snow at the harbour that looks like snow: heaps with a blue foot and a white top in place of grey smudges (render/snow.js).
- [x] The firework bench on the pier (core/spark.js, render/spark.js, ui/spark.js), after two bosses: rockets of up to three bursts, sixteen shapes, twelve colours, three sizes, four tails. Twelve people want to see a certain one and pay with a new shape. All three go up over every boss you beat, friends see them, and a show sets them to 24 beats. Lantern Week and the last night of the year use them too.
- [x] Number Nine, dinner in a house that will not keep still (core/house.js, core/latch.js, render/house.js, ui/house.js), after six chapters: twenty-five rooms, a crank in each that sends its whole row or column along by one with everybody in it. Join five guests to the dining room by open doors and they walk to the table. Beside a crank the plan shows what turning it would do. One of eight plans a day, all proved solvable, then nine rooms become one for Mrs. Latch. Three uniques, alone or in a party (tools/house.mjs plays it).
- [x] Scenery that does not repeat (render/scenery.js): boats, anchors, crates, bells, pillars, coffins, masts, lamps and twenty-one more repainted in four versions each, the other kinds turned about and sized differently, and the versions dealt out so that neighbours differ. Looks only, no place has moved.
- [x] Bosses of the dares keep their heads clear of their names too, and the ninth wave shows you the thing that came back.
- [x] In a crowd the names of the big monsters stay off your own hero and off each other.
- [x] The Drowned Playhouse (core/playhouse.js, boards.js, understudy.js, render/playhouse.js, playset.js, ui/playhouse.js; bots: node tools/playhouse.mjs [level] [class] [nights]). Three scenes picked by star from six, an audience whose applause goes up for variety, the limelight and near misses, roses and tomatoes, scenery that comes down on a full house, and the Understudy in three masks. Eight bills, one a day. Bots get 2 to 5 stars. Three treasures, three feats.
- [x] **The Night Mail** (dare, after five chapters): a mail train that has not stopped since the flood. Fight up over the roofs of five wagons (a different train each day, eight in all) from the guard's van to the engine; pull the pin behind you and that wagon drops away with whoever is on it; get into a hole for low bridges, to one side for signals; stand where the post passes to catch mail; every minute counts towards up to five stars. Clinker the Fireman, three treasures, three feats, works for a party.
- [x] Bodies have weight (render/bearing.js, test/bearing.test.mjs): everybody breathes when standing, leans into a run, turns round instead of flipping, draws back before a blow and goes with it, gives when hit and bends on landing; dust under running feet; a quiet footstep for every kind of floor. Less movement in the settings turns it all off. The painted shadows of twenty bosses are no longer cut off in a straight line, and nothing that reaches wide or tall is cut by its picture's edge.
- [x] The Promenade (render/promenade.js, core/helter.js, test/promenade.test.mjs): the harbour had thirty-five people and things on one deck and half of them stood in front of the other half. A second deck at the end of the pier for everything that is only for fun, with an arch of bulbs and a helter skelter you can go down on a mat (friends see you do it).
- [x] Long remarks take turns on a narrow phone (ui/feed.js, test/feed.test.mjs) in place of standing over the bottom left of the fight four at a time.
- [x] Five ways to strike (stroke in render/sprites.js, wayOf in render/bearing.js, test/strokes.test.mjs): cuts go to and fro, shots go straight, spells go up with both arms, and the heavy ones come down over the head. It was one arm swing for everything.
- [x] Crazy golf on the Promenade (core/golf.js, render/golf.js, ui/golf.js, tools/golf.mjs, test/golf.test.mjs): nine holes drawn in letters, pull back and let go, everybody at once with their own ball, one trick a hole and each class has its own. A lighthouse with a door, crabs, a hill, a gun, three pipes, a whale, a roundabout and a fish.
- [x] The Quay Gazette: a paper a day about your own hero (what you did since the last one, engraved in dots), what is new at the harbour told once, what is on, letters and small notices. A folded sheet turns up in the corner at the quay, and there is a rack on the Promenade.
- [x] Packs that fight together (core/pack.js, render/pack.js, test/pack.test.mjs): brawlers come round the sides, shooters move between shots, and from the second place on some packs have a caller with a pennant. It lifts a horn, a ring runs out, and the rest charge, fire together or drop in all round you. Take a quarter of its life first and they stand there seeing stars. Kill it and the plain ones back off. Bots: no more deaths than before.
- [x] Closing credits (core/cast.js, render/cast.js, ui/show.js, test/cast.test.mjs): after the last picture of the story all thirty-three bosses and everybody at the harbour walk home along the beach three at a time while it gets light, say what became of them and bow. Your own hero comes last, and then there is a group photograph. In the list of old stories afterwards.
- [x] Ways to go (render/goes.js, test/goes.test.mjs): what is left of a creature depends on what finished it. Frozen ones break in pieces, burnt ones crumble to a heap of ash, lightning shows the bones for a moment, and a critical blow sends the small ones off end over end with one bounce.
- [x] Quick ground (core/quick.js, render/quick.js, test/quick.test.mjs): dry weed or loose paper burns and hands the fire on, a puddle carries lightning to everything in it or freezes over and holds them, oil goes up all at once. Set off by burning, shocking or chilling something that stands in it. Never hurts a hero.
- [x] The Little Fishes’ Night (core/shoal.js, render/shoal.js, ui/shoal.js, tools/shoal.mjs, test/shoal.test.mjs): a seven-minute night for one thumb. You only walk, ten kinds of tackle strike by themselves, hundreds of small fish come at your lamp, and at dawn they make themselves into one. Ten made things, a tackle box that stays filled, six spring tides after the first dawn. A game of its own on its own canvas; the world waits underneath. Friends in a party walk the same bank: everybody has their own fishes, side by side both hit 25% harder, and whoever goes down can be got up.
- [x] Voices (voice.js, test/voice.test.mjs, tools/voices.mjs): everybody at the harbour and every boss mumbles the line on the screen in their own way. One tone shaped into its vowels, with a breath or a tap for the consonants; questions go up. Off in Settings.
- [x] The Blue Hole: the one place the sea did not leave. Down on a rope with a chestful of air, a net to fill, clams, trunks and currents, ten more fathoms whenever you dare, the Tenant every fifty, and twenty things for the shelf at home (`core/dive.js`, `ui/dive.js`, `render/dive.js`, `render/haul.js`, `tools/dive.mjs`)
- [x] The dares page: pictures to choose from instead of nine screens of text, each opening where it stands, 'Pick one for me', and What now? and the Gazette open the right one (`ui/dares.js`)
- [x] Shorter pages: Feats went from 18 phone screens to 2 (nearest ones first, names as buttons, the rest folded), the Logbook's creatures and uniques are portraits that open where they stand (`ui/ui.js`)
- [x] The dive of the day: one hole the same for everybody, a new one each day, the first net up pays double, and a board of who brought up the most (`core/dive.js`, `save.js`, papers at `dives/uid`)
- [x] A scratch crew: when nobody is about, up to three of twelve helpers come out with you as full heroes, through the same code as real friends: they follow, fight, dodge, hold wheels, set off elements with you and get you up (`core/shipmates.js`, `ui/scratch.js`)
- [x] Look closer: pinch or mouse wheel brings the camera nearer or further, and it stays that way (`render/renderer.js`, `ui/input.js`)
- [x] A phone held sideways: nothing covers anything, and `npm run test:places` now checks that on six phone shapes for both hands
- [x] The scratch crew have stories: beat things together and each of the twelve tells you something, asks one favour (a named foe that only turns up with them along), gives you a keepsake to carry, and ends as an old friend (`core/bonds.js`, `ui/bonds.js`)
- [x] Out of a contest at the Harbour Games you throw wet fish from the bench at whoever is still in
- [x] A tap on a skill shorter than one picture is no longer lost
- [x] The Harbour Games: eight party contests on a raft (Hot Kettle, Thin Ice, Musical Barrels, Mind the Boom, Practice Shots, King of the Crate, Dropped Chips, What Time Is It Mr. Pinch), five a go, up to eight friends, harbour folk for the rest
- [x] The menu in three tabs (Play, Settings, Controls) in place of one long page, and a larger display on big monitors
- [x] Checked: knots, ninth-wave gifts and keepsakes together make a hero 1.5 to 2.3 times stronger, and the Soundings still stop everybody between 31 and 47 after five hours
- [x] Loot names on plates, the best with an edge; tap a name and your hero walks over and takes it (`fetchIt`). Chests and dug-up crates are never empty
- [x] The pretend network can be late (`lag`, `wobble`, `HUBLAG=.2 npm test`); a party of three agrees on every kill at 1.5 s of delay (`node tools/lag.mjs`)
- [x] The other side: be any boss you have beaten while the scratch crew, or your friends, come through the door (`core/villain.js`, `ui/villain.js`, `node tools/villain.mjs`). A gift between parties, borrowed moves, a best night for each boss
- [x] A table at the Anchor: liar's dice against the twelve of the scratch crew, who think only with their own dice and what has been said, each with a way of talking when they make it up, and a notebook that keeps count (`core/dice.js`, `ui/dice.js`, `render/anchor.js`, `node tools/dice.mjs`)
- [x] The Tug: two crews of four and one boat on rollers; stand by it and it comes your way. Twenty rival crews on a ladder, or a real party split in two (`core/tug.js`, `core/tugmind.js`, `render/tug.js`, `ui/tug.js`, `node tools/tug.mjs`)
- [x] Friends' skills are drawn fainter than your own, so a crowded fight can be read (a switch in Settings, `render/quieter.js`)
- [x] Tips that rest: a tip shows for nine seconds at most, then leaves you alone for a while
- [x] Pot Luck: five creatures in five pots, ten coins a morning, and a fight every evening that needs no hand on it. 25 creatures, meets the lines of friends (`core/potluck.js`, `render/pots.js`, `ui/luck.js`, `tools/potluck.mjs`)
- [x] The page of things to do no longer shows the same three untried things for ever: two of them change every day (`offer` in `core/now.js`)
- [x] Packed for a slow connection: what goes online is three files and 1.3 MB in place of 342 files and 1.7 MB. `public/` still runs as it is (`npm run pack`, `npm run test:packed`)
- [x] Lost Property: hide and seek in a warehouse, where whoever hides turns into a crate, a jar or an anchor. Three rounds, up to eight friends, harbour folk make it six. Dust makes everybody sneeze, wrong guesses cost more each time (`core/hide.js`, `render/hide.js`, `ui/hide.js`, `tools/hide.mjs`)
- [x] Wet Chalk: one draws with a finger, the others choose from twelve words what it is supposed to be. Seventy-two doodles the harbour folk draw stroke by stroke, and they judge yours by its shape. Up to eight friends (`core/wet.js`, `core/doodles.js`, `render/slate.js`, `ui/wet.js`, `tools/wet.mjs`)
- [x] This evening: with friends about, every picture on the dares list has "Ask them to play this", they get a slip with Come and Not now, and a board keeps who won what. Whoever is ahead wears a paper crown (`core/evening.js`, `ui/evening.js`)
- [x] Companies: friends sign one name, draw one flag with a finger, and everything any of them does counts for all, whether or not they are on at the same time. Ten ranks, a crate for each. The flag stands where you come in (`core/company.js`, `render/flag.js`, `ui/company.js`, `save.js`)
- [x] The Big One: every week a boss you know, enormous. One life and two and a half minutes a go; what any of the company takes off it stays off, so it shrinks through the week until it falls, and then there is a share for everybody who had a go (`core/giant.js`, `ui/giant.js`, `tools/giant.mjs`)
- [x] The Leak: seven aboard a steamer with thirteen things to mend, and one of them is on the side of the sea. Lamps that go out, wet footprints, a bell, a meeting where the harbour folk say what they saw, and a vote (`core/leak.js`, `ui/leak.js`, `render/leak.js`, `tools/leak.mjs`)
- [x] Bosses have a balance: heavy blows, shoves and fresh chills, shocks and burns wear it down, more so together, and then they are off their feet for a few seconds (`core/topple.js`, a thin line under the boss's life)
- [x] The Old Mine: one has the mine, the others the book, and they have to talk. Six kinds of part, ten sizes, and a new book every time (`core/fuse.js`, `ui/fuse.js`)
- [x] The snail's house: a runaway snail that is caught sometimes leaves its shell with the door open, and inside is a spiral of everything it took, forty-two seconds deep (`core/hoard.js`)
- [x] A bingo card every week: sixteen squares out of thirty-six, drawn, each something the game already counts, ten lines that pay (`core/bingo.js`, `ui/bingo.js`, `render/bingopics.js`)
- [x] The Dead Man's Sale: an auction of seven lots, four bidders with habits you can read, friends may walk in (`core/sale.js`, `ui/sale.js`, `render/salepics.js`, `tools/sale.mjs`)
- [x] Quiz Night: ten questions made out of the game's own creatures, places, labels and lines, three regulars, friends may walk in (`core/quiz.js`, `ui/quiz.js`)
- [x] A second weapon on your back: change with a button or B, or just press a skill that needs it; the first attack after a change hits harder (`core/spare.js`)
- [x] The sketchbook: draw a monster with a finger, choose its size, gait, three tricks and what it is made of, and it gets up and fights; friends can join in or fight the page you let out (`core/sketch.js`, `render/sketch.js`, `ui/sketch.js`)
- [x] A drawing you have beaten can come along as a pet, and friends see it (`core/stray.js`)
- [x] Two screens compared in every place: `node tools/twoscreens.mjs [seconds] [loss]`; anything that arrives is always reported to friends
- [x] A skill of your own from level 10: eight shapes, four elements, ten twists (two at a time), up to three kept; the id is the recipe, so friends see it (`core/ownskill.js`, `ui/ownskill.js`, `render/ownpic.js`)
- [x] Rubbish from a broken or hostile player harms nobody: `node tools/nonsense.mjs [seconds] [place,…] [seed]`
- [x] A home-made skill earns a third twist after 300 kills, its weather falls as embers, hail or lightning, and a friend can start from a recipe they have seen in use
- [x] A drawing you have beaten sometimes gets out of the book and turns up at large, on the map, in ordinary places; friends see the same drawing (`core/loosepage.js`)
- [x] Find: type a word and it takes you to the person, place, game, skill, page or thing of yours, or says what the word means (`core/finder.js`, `ui/finder.js`, key `/`)
- [x] The last few seconds: the game always keeps four of them, puts a boss falling (or you falling) by, and turns them into a looping picture to save (`render/lately.js`, `render/gif.js`, `ui/lately.js`)
- [x] Out of a one-life fight you watch whoever is still in it, change to another with a tap, and cheer for a little life and mana (`core/onlook.js`)
- [x] Spin a Yarn: write a story in one to three parts (place, creatures, who talks, what has to be done, who is in the way and what they shout), walk through it with friends, put it on a shelf for everybody and be paid for readers. Four from the harbour to begin with (`core/yarn.js`, `core/yarns.js`, `ui/yarn.js`, `render/yarn.js`, `node tools/yarn.mjs`)
- [x] Calmer floors in the Paper Coast, the dragons' street and the Long Attic: compasses and gramophones take turns, shorter lanes. A warning that is always on warns of nothing
- [x] People: hide somebody and see none of their words, signs, drawings, stories or notes; from settings, their card, or beside what they made (`core/hid.js`, `ui/people.js`)
- [x] The teller: in a yarn one person can be the quill instead of a hero, with ink for creatures, traps, darkness, mending and treasure, marked on frights and not on deaths. Alone, three strangers walk through it; with nobody at it, the harbour's own tellers join in (`core/teller.js`, `ui/teller.js`, `node tools/teller.mjs`)
- [x] More than one device: stories, company, crates, hidden people and crew go to the account with the heroes; a page looks before it writes, so a tab left open cannot wipe out a newer hero (both are kept, `core/twice.js`); coming back to a page carries on from wherever you got to
- [x] Somebody who may only look: the shelf, companies, lines and sheets say so instead of pretending, their hero is kept in their own browser, and joining a party without an invitation says what is missing (`may` in `save.js`)
- [x] The Book of You: Constable Tench keeps a page on every hero (`core/saga.js`), with a drawing for each chapter (`render/saga.js`), and friends in the same party can read each other's
- [x] Choose your own keys: every job on any key, busy keys trade places, and every hint names the key you chose, as it is printed on your keyboard (`core/keys.js`)
- [x] Parcels: stories, monsters, skills, cellars, coats and books as a text for any chat, so friends who are not invited to play live can still swap things (`core/parcel.js`)
- [x] Shove Off: a board game with rules of its own, against five people at the harbour, live with a friend, or by text message a move at a time (`core/shove.js`). Fair to both sides and better play wins, measured with bots
- [x] A problem a day for Shove Off: win in two, one right answer, 420 of them graded Monday to Sunday (`core/shoveday.js`)
- [x] The books of one-life heroes who are gone, to read on the title page, with a last page of their own
- [x] Monsters you have met can be looked up in Find, and what a boss says no longer hides behind the phone's map
- [x] Likenesses: send your hero as a text and they fight a friend in the Salt Ring, the way you are built (`core/likeness.js`, `core/ringmind.js`). Twelve of the usual people step in too, and so can your own likeness
- [x] The Salt Ring weighs everybody by what really lands instead of what a skill promises (`core/ringweigh.js`). Before, a Sharp won every round and a Harpooner none; now most classes win between a third and two thirds
- [x] The Tug weighs people the same fair way; its ladder is as steep as it was
- [x] A skill's page says what it really takes from one enemy and from five, measured with your own hero while you look, and what each mastery would change (`core/measure.js`). The figure worked out on paper missed anything that hits more than once
- [x] Try every rune: the Skills page puts each rune you own into the slot, fires away with your own hero and says what it changes, on one and on five (`ui/measure.js`)
- [x] An item in your bag, in the shop or in the locker is tried on: under "If you wear it" it says what your main attack really does with it, unique effects included
- [x] The Salt Cup: a knock-out of eight in the ring, a new draw every day, with up to three likenesses friends sent you in it. The others fight it out among themselves (`core/cup.js`)
- [x] Race a friend: a run of a minute or two on the same map with the same boss, each at your own level, sent as a text of about 1,300 characters. Their ghost runs beside you with their name over it. One run a day is the same for everybody (`core/chase.js`)
- [x] Unpick a unique at the workbench and keep one odd thing it did, then sew that on any rare from level 30: 38 of them, a little weaker than they were, one working at a time. Each was measured on all twelve classes and the ones that did too much were turned down (`core/stitch.js`)
- [x] After a boss with friends, a small card says who did how much, with one line for each of you (`core/whodid.js`)
- [x] The Selkie is as tough as the other two who fight up close: about 5 drownings in a whole story with bots, where it was 12
- [x] A wet patch: in about half of all places from level 7 there is a puddle that moves with no wind. Touch it and a piece of the sea comes back with everybody in it; every one you send home keeps it open and lets it spread, and it pulls harder the longer it goes on. Bots send home from 10 to 100 in 20 to 45 seconds (`core/seep.js`)
- [x] A wake: in about a quarter of places from level 12 there are three rings of unlit candles. Light one and everybody you killed round there gets up again, and at the next ring they come too. They leave regards, and a cloth on the ground has six things on it that only regards will buy. One can be kept back for the next wake, for less (`core/wake.js`)
- [x] A fifth line on the chart table, Old Water: always a moving puddle, a stronger undertow, always three rings of candles, kinder regards, and a sure unique from both. Still fourteen marks, now over twenty-five places. With bots at Sounding 8 the whole line is worth one or two uniques a dive (`core/chart.js`)
- [x] Whoever gets up again looks it: they climb out of the floor, with a small flame over them at a ring of candles or ripples round their feet in a wet patch
- [x] A plan: how a hero is built (skills, runes, masteries, every passive in the order it was taken), sent as a text of about 500 characters. A friend of the same class sees it ringed on their tree and takes it a point at a time, and one button sets up the skills and runes they already have (`core/plan.js`)
- [x] Two plans for every class, for anybody with nobody to ask: a steady one from Wick and a bolder one from Marn. `tools/plans.mjs` grew them, tried the runes for real and sent bots to Soundings 4 and 12 with each; `tools/follow.mjs` then followed them from level 1 through fourteen places. Wick's never drowns more than half a time on average
- [x] The main attack can never be left empty, by a plan or by hand, and a save where it is gets it back
- [x] All twelve classes at Sounding 20 with equally good gear and the same care over their builds. The Breaker was the frailest of them, about 13 drownings a dive where most have 3 to 8; now about 5: a good deal more life, and tougher the more of them stand close
- [x] Two great skills at once: use yours within three seconds of a friend using theirs, close by, and the two become one bigger thing. Five kinds of great skill, so fifteen of them, each with a name, a look and an effect (`core/duet.js`). The gold button is lit while there is time, a star by a friend's name says theirs is ready, and the scratch crew know how
- [x] From the drowned screen, "See it again, slowly": the last four seconds at half speed, with what did it
- [x] Somebody in the salt: in about half of places from level 5, somebody stands in a pillar of it. You see who, their tricks and the very thing they hold before you break them out. Rub salt in, up to three times, and they come out worse with one more line of it as good as it gets (`core/pillar.js`)
- [x] A stronger Kitewright: with the same gear they drowned more than anybody else and did a third of the harm; now they are in the middle of the pack
- [x] Every ready-made plan measured with the same gear: a sturdier Lamplighter and Dredger, and the Cardsharp's "Call it" plan now deals with its main attack, so there is a hand to call
- [x] Viewpoints no longer hide the button of a ring of candles, a puddle or a pillar beside them
- [x] The Crack: from level 9 a split in the floor that runs when you stand on it. Keep up, see to what climbs out before it closes, and it runs on, three times, paying more at each stop (`core/rift.js`)
- [x] Pawn slips: a way to go after one unique in particular. 106 of them were pawned, a few in each place of the story; choose one to look out for, find its slips there, and collect it. Friends see what each other are after and can hand slips over. A collected one comes with every line at its highest. The page says which would suit you (`core/pawn.js`, `core/suits.js`)
- [x] People you know in the crew: a friend's likeness, or one of your own other heroes, comes out with you as they are built. One tap leaves yours with a friend who is here, and what it does for them is paid to you when you next meet (`core/oldhands.js`). Helpers now make a hard level quicker instead of harder: each counts for less than half a friend when creatures are toughened
- [x] The crew look after you: when you are nearly done for and one of them is near, they throw you a flask, each only now and then. A slower player goes down about half as often with them as alone (`core/shipmates.js`)
