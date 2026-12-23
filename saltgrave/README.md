# Saltgrave

A 2D isometric action RPG for the browser, in the tradition of Diablo and Path of Exile. Play alone or with friends in a live party. Everything, art and sound included, is made by code; there is no build step.

## Play

- **Published page:** open it, choose Menu, Play together, and type the same party name as your friends.
- **Your own server:** `npm install && npm start`, then open http://localhost:8080. Friends on the same network open your machine's address.

Works with touch, or mouse and keyboard (WASD, mouse aim, 1 to 4, Space, E, F and G, I K P M).

## What is in it

Six classes with two callings each, 42 skills that each split two ways, 24 runes, a 137-node passive tree with 9 keystones, 22 item bases, 35 modifiers, 65 uniques and 4 item sets, 6 crafting reagents, 44 kinds of monster (bosses included), 12 generated zones in three acts, with an ending, shrines and cursed chests, a town, a quest line, and an endless endgame called the Soundings.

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
node tools/skills.mjs 20 # how fast each skill clears a pack and a tough enemy at level 20
npm run test:browser     # two real pages: party, fight, loot, save, reload
npm run balance 4 breaker  # four bot playthroughs of the campaign with one class
```
