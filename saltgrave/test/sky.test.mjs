import test from 'node:test'; import assert from 'node:assert/strict';
import { World } from '../public/js/core/world.js'; import { soloRoom } from '../public/js/net/transports.js'; import { newCharacter, gainXp } from '../public/js/core/character.js';
import { SKIES, STORM_BOSSES, safeSky, setSky, skyOf, stormed, underSky } from '../public/js/core/sky.js'; import { zoneDef } from '../public/js/core/zone.js';
const go = (n, z = 'throne') => { const ch = newCharacter('Eve', 'breaker'); gainXp(ch, 2e5); ch.quests = ['q1']; const w = new World(ch, soloRoom()); setSky(ch, n); w.crewT = 1e9; w.enter(z); w.tick(.05); return w; };
test('nobody goes out in a storm before the first boss', () => { const ch = newCharacter('A', 'breaker'); assert.equal(setSky(ch, 2), false); ch.quests = ['q1']; assert.ok(setSky(ch, 2)); assert.equal(setSky(ch, 9), false); setSky(ch, 0); assert.equal(ch.sky, undefined); });
test('worse weather: softer blows, harder knocks, better pay, and none of it at home', () => {
  const [a, b] = [go(0), go(2)]; assert.ok(b.num(b.ch.bar[0]).total < a.num(a.ch.bar[0]).total * .7); assert.equal(b.st.rarity - a.st.rarity, 80); const harm = w => { let v = 0; for (let i = 0; i < 300; i++) { w.me.life = 1e6; w.me.ward = 0; w.me.safe = 0; w.st.maxLife = 1e9; w.hurt(100, 'phys', 20); v += 1e6 - w.me.life; } return v; }; const r = harm(b) / harm(a); assert.ok(r > 1.9 && r < 2.25, r);
  b.enter('quay'); assert.equal(skyOf(b), 0); for (const id of ['race1', 'ring', 'fall.1.1', 'watch20']) if (zoneDef(id)) assert.equal(underSky(zoneDef(id)), false, id);
});
test('lightning comes in a fight, can be walked out of, and hits them too', () => {
  const w = go(2); w.me.safe = 0; const m = [...w.mobs.values()].find(m => !m.def.boss && m.id && m.type !== 'snail'); Object.assign(w.me, w.zone.nearestFree(m.x + 1.5, m.y)); let marks = 0; const old = w.onAttack.bind(w); w.onAttack = e => { if (e[0] === 'a' && e[7] === 'storm' && e[4] === 1150) marks++; old(e); }; for (let i = 0; i < 900; i++) { w.me.life = w.st.maxLife; w.me.dead = false; w.tick(1 / 30); } assert.ok(marks >= 6, marks);
  const f = go(0); f.me.safe = 0; f.boltT = 0; f.tick(.1); assert.equal(f.skyZone, undefined);
});
test('a boss beaten in a storm counts once and leaves a unique', () => { const w = go(2, 'flats'), m = w.mobs.get(0); w.me.safe = 99; Object.assign(w.me, w.zone.nearestFree(m.x + 2, m.y)); w.kill(m, w.id); assert.equal(stormed(w.ch), 1); assert.ok(w.ground.some(g => g.item?.rar === 3)); assert.equal(STORM_BOSSES.length, 24); });
test('only sense is kept in a save', () => { assert.equal(safeSky({ n: 0, b: ['x'] }), undefined); assert.deepEqual(safeSky({ n: 7, b: ['pinch', 'pinch', 'husk'] }), { n: 2, b: ['pinch'] }); assert.equal(safeSky('storm'), undefined); assert.ok(SKIES.every(s => s.text)); });
