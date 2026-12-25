import { test } from 'node:test'; import assert from 'node:assert/strict';
import { whereFrom } from '../public/js/core/items.js'; import { MONSTERS, UNIQUES } from '../public/js/core/data.js'; import { zoneDef } from '../public/js/core/zone.js';
test('the Logbook sends you to the right place for every unique', () => { const by = Object.fromEntries(UNIQUES.map(u => [u.id, whereFrom(u)]));
  for (const id of MONSTERS.longdark.hoard) assert.equal(by[id], 'the Long Dark'); assert.equal(Object.values(by).filter(t => t === 'the Long Dark').length, MONSTERS.longdark.hoard.length);
  for (const [id, z] of [['lament1', 'whale60'], ['under1', 'sail60'], ['bank1', 'bank40'], ['line1', 'line.wreck.40'], ['last1', 'last40'], ['gate1', 'gate40'], ['slot1', 'slot40']]) assert.equal(by[id], zoneDef(z).name); for (const id of MONSTERS.scarlet.hoard) assert.equal(by[id], 'The Red Hour'); });
