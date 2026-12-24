// The whole story and then High Water, played by bots. node tools/high.mjs <class> <hired hand|none> <runs>
import { Bot, playthrough } from './bot.mjs';  import { highId } from '../public/js/core/character.js';
const [cls = 'breaker', mate = 'none', runs = '1'] = process.argv.slice(2);
for (let r = 0; r < +runs; r++) {
  const keep = {}, rows = playthrough(cls, { mate: mate === 'none' ? null : mate, keep }); if (rows.at(-1).boss !== 'dead') { console.log(cls, 'did not finish the story'); continue; }
  const b = keep.bot, l = b.ch.lvl, out = []; for (let n = 1; n <= 12; n++) { b.w.enter('quay'); b.w.enter(highId(b.ch, n)); b.tune(); const d = b.ch.deaths, l0 = b.ch.lvl; let t = 0, fight = 0; while (t < 1500 && !(b.w.bossDead && [...b.w.mobs.values()].filter(m => !m.dead).length < 25)) { b.step(.05); t += .05; const o = b.w.mobs.get(0); if (o.awake && !o.dead) fight += .05; } out.push(`${n}: L${l0} ${(t / 60).toFixed(1)}m ${b.ch.deaths - d}d boss ${Math.round(fight)}s${b.w.bossDead ? '' : ' STUCK'}`); if (!b.w.bossDead) break; }
  console.log(cls, mate, 'story ended at', l, '|', out.join(' | '), '| held', b.ch.high);
}
