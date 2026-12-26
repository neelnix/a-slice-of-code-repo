# Saltgrave

A 2D isometric action RPG for the browser, in the tradition of Diablo and Path of Exile. Play alone or with friends in a live party. Everything, art and sound included, is made by code; there is no build step.

## Play

- **Published page:** open it, choose Menu, Play together, and type the same party name as your friends.
- **At one screen:** Menu, Play together, Two at this screen. Somebody beside you joins with a gamepad or the arrow keys, as a borrowed hero of your level. On a phone it takes no gamepad: a thumb each, left half and right half.
- **Your own server:** `npm install && npm start`, then open http://localhost:8080. Friends on the same network open your machine's address.

Works with one thumb if you like (the Auto button: you walk, your hero fights; press it again in a place you have beaten and they go alone), with touch, or mouse and keyboard (WASD, mouse aim, 1 to 4, Space, E, F and G, I K P M; Menu, Controls, Change the keys).

## What is in it

Twelve classes with two callings each, 108 skills that each split two ways, 24 runes, twelve shanties to share with a party, a 230-node passive tree with 22 keystones, thirteen outer branches and eight settings for sea glass, which changes the nodes round it, 29 item bases, 35 modifiers, 176 uniques (nineteen of them change a rule) and 4 item sets, 11 corks that change what a flask does, 6 crafting reagents, 137 kinds of creature (bosses included) and a quest line through 30 quests in ten acts, with an endless endgame called the Soundings and two hundred small marks to earn past level 60.

Each class also has a story of its own in three chapters, about who you were before, with an ending you choose.

Every month or two a season: a new character can join it, with a rule of its own, things to do, and prizes for all your characters.

Round it, mostly at the harbour: a bandstand, a penny arcade, a galley, duels, races, a lamp room with a trophy for everything, a whale, a ship everybody builds together, a lighthouse to hold, a rope to climb down with nothing, hired help, a practice yard that counts how hard you hit, a rival crew, letters from somebody far away, trap cellars you lay out for other people, and postcards.

## How it fits together

| Folder | What it does |
| --- | --- |
| `public/js/core` | The whole game with no drawing: data, items, stats, zones, monsters, world. Runs in Node too. |
| `public/js/net` | Reliable messages over shared state, and the ways to connect (page room, relay, tabs, in-memory). |
| `public/js/render`, `ui` | Canvas renderer, code-drawn sprites, interface, input. |
| `server/relay.mjs` | Static files plus a small message relay for self-hosting. |
| `tools` | A bot that can finish the game, and a balance report built on it. |

New content usually means editing only `public/js/core/data.js`.

**Who decides what in a party.** You own your character: movement, dodging, life and loot. The player who has been in a zone longest runs its monsters and hands over if they leave. Zones are rebuilt from a shared seed, so no maps are sent.

## Check it

```
npm test                 # rules, zones, items, co-op with packet loss
node tools/soak.mjs 1    # random party play with lost messages, looks for crashes and disagreements
node tools/worth.mjs      # is every unique worth wearing (FIGHT=8 to fight with them; also: runes, stones)
node tools/skills.mjs 20 # how fast each skill clears a pack and a tough enemy at level 20
npm run test:monkey      # random tapping for a minute, looks for errors on the page
npm run test:thumbs      # two people on one phone, a thumb each
npm run test:places      # opens every kind of place and listens for drawing errors
npm run test:duo         # two people over the net, through every place
npm run test:beside      # two people on one phone, through every place
npm run test:browser     # two real pages: party, fight, loot, save, reload
npm run test:solo        # one person on a phone pressing the buttons of every menu
npm run test:pair        # two people doing everything two people can, by pressing the buttons
npm run balance 4 breaker  # four bot playthroughs of the campaign with one class
```
