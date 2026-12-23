import test from 'node:test'; import assert from 'node:assert/strict';
import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { newCharacter, gainXp } from '../public/js/core/character.js';
const at = () => { const ch = newCharacter('T', 'lamplighter'); gainXp(ch, 1.2e5); const w = new World(ch, soloRoom()); w.enter('flats'); w.me.safe = 0; w.me.ward = 0; w.me.life = w.st.maxLife; return w; };
test('one blow never takes you from well to drowned, but the next one can', () => { const w = at(); w.hurt(1e9, 'phys', 50, false); assert.ok(!w.me.dead); assert.ok(w.me.life > 0 && w.me.life < w.st.maxLife * .1); w.hurt(1e9, 'phys', 50, false); assert.ok(w.me.dead); });
test('somebody already hurt gets no such luck', () => { const w = at(); w.me.life = w.st.maxLife * .7; w.hurt(1e9, 'fire', 50, false); assert.ok(w.me.dead); });
