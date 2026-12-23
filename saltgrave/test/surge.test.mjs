import test from 'node:test'; import assert from 'node:assert/strict';
import { World, SURGE } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { newCharacter } from '../public/js/core/character.js';
const go = cls => { const ch = newCharacter('T', cls); ch.lvl = 20; const w = new World(ch, soloRoom()); w.enter('flats'); w.refresh(); w.me.life = w.st.maxLife; w.me.ward = w.st.maxWard; w.me.safe = 0; w.fx.length = 0; return w; };
test('a broken ward bursts: the crowd is pushed off, hurt and chilled, and little of the blow gets through', () => {
  const w = go('tidecaller'); assert.ok(w.st.maxWard > 0); const m = [...w.mobs.values()].find(m => !m.def.boss && !m.rar); m.x = w.me.x + 1; m.y = w.me.y; const hp = m.hp, life = w.me.life, blow = w.st.maxWard + w.st.maxLife * .3;
  w.hurt(blow * 1.4, 'phys', 1); assert.equal(w.me.ward, 0); assert.ok(m.hp < hp && (m.chill > 0 || m.dead)); assert.ok(w.fx.some(f => f.t === 'ring' && f.el === 'cold')); const first = life - w.me.life; assert.ok(first > 0);
  w.me.life = w.st.maxLife; w.me.ward = w.st.maxWard; w.time += 1; w.fx.length = 0; w.hurt(blow * 1.4, 'phys', 1); assert.ok(w.st.maxLife - w.me.life > first * 1.5, 'not twice in a row'); w.me.life = w.st.maxLife; w.me.ward = w.st.maxWard; w.time += SURGE; w.fx.length = 0; w.hurt(blow * 1.4, 'phys', 1); assert.ok(w.fx.some(f => f.t === 'boom'));
});
test('nobody else has it, and an empty ward cannot break', () => { const w = go('breaker'); assert.ok(!w.st.surge); const t = go('tidecaller'); t.me.ward = 0; t.hurt(20, 'phys', 1); assert.ok(!t.surgeT); });
