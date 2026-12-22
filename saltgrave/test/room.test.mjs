import test from 'node:test'; import assert from 'node:assert/strict';
import { claudeRoom } from '../public/js/net/transports.js'; import { World } from '../public/js/core/world.js'; import { newCharacter } from '../public/js/core/character.js';
// A stand-in for the page's one live room. Private rooms are refused, as they are in some views.
const page = (all, id, up = true) => ({ use: async () => ({
  join: async () => { throw Object.assign(new Error('named rooms are not available'), { code: 'not_permitted' }); }, connected: () => up,
  presence: async p => { const m = all.get(id); for (const k in p) if (p[k] === null) delete m[k]; else m[k] = JSON.parse(JSON.stringify(p[k])); },
  peers: () => [...all].map(([peer, presence]) => ({ peer, presence, sameTab: peer === id, kind: 'viewer' })) }) });
const enter = async (all, id, party) => { all.set(id, {}); globalThis.window = { claude: page(all, id) }; try { return await claudeRoom(party); } finally { delete globalThis.window; } };
test('a party meets in the shared room, and strangers stay out', async () => {
  const all = new Map(), a = await enter(all, 'a', 'p-sharks'), b = await enter(all, 'b', 'p-sharks'), c = await enter(all, 'c', 'p-crabs');
  const ws = [a, b, c].map((r, i) => new World(newCharacter('W' + i, 'breaker'), r)); for (let i = 0; i < 40; i++) for (const w of ws) w.tick(.05);
  assert.deepEqual(ws.map(w => [...w.peers.values()].map(p => p.name)), [['W1'], ['W0'], []]);
  for (const m of all.values()) assert.ok(JSON.stringify(m).length <= 4096);
  b.leave(); assert.deepEqual(all.get('b'), {}); assert.equal(a.peers().length, 1);
});
test('moving to another party leaves the first one clean', async () => {
  const all = new Map(), a = await enter(all, 'a', 'p-sharks'), old = await enter(all, 'b', 'p-sharks'); a.set({ v: 1 }); old.set({ v: 1, evs: [1] }); assert.equal(a.peers().length, 2);
  old.leave(); old.set({ v: 2 }); globalThis.window = { claude: { use: async () => ({ ...(await page(all, 'b').use()) }) } }; const b = await claudeRoom('p-crabs'); delete globalThis.window; b.set({ v: 3 });
  assert.equal(a.peers().length, 1); assert.deepEqual(all.get('b'), { v: 3, pn: 'p-crabs' });
});
test('no connection is reported in plain words', async () => { globalThis.window = { claude: page(new Map([['a', {}]]), 'a', false) }; await assert.rejects(claudeRoom('p-x'), /Could not connect/); delete globalThis.window; });
