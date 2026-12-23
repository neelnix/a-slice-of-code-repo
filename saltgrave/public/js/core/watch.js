// The Long Watch: one lamp, no walls, and the dark coming in from every side in waves.
// Whoever owns the zone runs it; everyone else follows the state sent with each update.
import { MONSTERS, ZONES, ZONE_ORDER, mobDmg, mobXp } from './data.js';
import { rollLoot } from './items.js';
import { Rng } from './rng.js';
export const WATCH_AFTER = 4; // quests done before Wick lets you
export const REST = 16, SPOT = 23.5;
export const watchDef = lvl => ({ name: 'The Long Watch', watch: true, lvl, top: lvl + 1, set: 'flats', gen: 'watch', size: 46, packs: 0, mobs: [], boss: null, next: null, prev: 'quay', blurb: 'Keep the lamp lit.', eff: { hp: 1, dmg: 1, spd: 1, packs: 1, rares: 1, bonus: 0, dark: true } });
export const BOONS = {
  oil: { name: 'Good oil', text: '25% more damage dealt', stats: { dmgInc: 25, moreDmg: 8 } }, soup: { name: 'Thick soup', text: '20% more life, and it comes back faster', stats: { lifeInc: 20, regenPct: 1 } }, boots: { name: 'Dry boots', text: 'Move and act 10% faster', stats: { move: 10, speed: 10 } }, hide: { name: 'Salted hide', text: '35% more armour, 10% more resistance to everything', stats: { armourInc: 35, resAll: 10 } },
  hand: { name: 'Steady hand', text: 'Crits come far more often and hit harder', stats: { crit: 60, critMult: 25 } }, leech: { name: 'Leech jar', text: '3% of damage comes back as life', stats: { leech: 3 } }, wide: { name: 'Long shadows', text: 'Your skills reach 25% further around', stats: { areaSize: 25 } }, brew: { name: 'Black tea', text: 'Mana returns 50% faster, flasks full again', stats: { manaRegen: 50 }, flasks: true }, mend: { name: 'Trim the wick', text: 'The lamp gets back a third of its light', lamp: .34 },
};
const HOME = {}, BOSSES = []; for (const z of ZONE_ORDER) { const d = ZONES[z]; for (const t of [...d.mobs || [], ...d.within ? [d.within] : []]) HOME[t] = Math.min(HOME[t] ?? 99, d.lvl); if (d.boss) BOSSES.push([d.boss, d.lvl]); }
export const waveTypes = (lvl, wave, seed) => { const pool = Object.keys(HOME).filter(t => HOME[t] <= Math.max(1, lvl + 2) && !MONSTERS[t].treasure), rng = new Rng(seed * 31 + wave * 977); return rng.shuffle(pool).slice(0, Math.min(3, 1 + Math.ceil(wave / 3))); };
export const waveBoss = (lvl, wave) => { if (wave % 5) return null; const l = BOSSES.filter(b => b[1] <= lvl + 3); return l[(wave / 5 - 1) % l.length][0]; };
export const waveSize = (wave, friends) => Math.min(30, Math.round((6 + wave * 1.5) * (1 + friends * .45)));

export class Watch {
  constructor(w) { this.w = w; this.id = 'lamp'; this.lamp = true; this.x = this.y = SPOT; this.phase = 'rest'; this.wave = 0; this.hp = 1; this.t = 9; this.queue = []; this.choice = null; this.taken = []; this.warned = 0; }
  get lvl() { return this.w.zone.def.lvl; }
  get max() { return mobDmg(this.lvl) * 80 * (1 + this.w.inZone().length * .5); }
  get left() { return this.queue.length + [...this.w.mobs.values()].filter(m => m.add && !m.dead).length; }
  step(dt) {
    if (this.phase === 'over') return; const w = this.w;
    if (this.phase === 'rest') { this.t = Math.max(0, this.t - dt); if (w.owner && this.t <= 0) this.begin(this.wave + 1); return; }
    if (!w.owner) return; this.clock = (this.clock || 0) + dt; while (this.queue.length && this.queue[0].at <= this.clock) { const q = this.queue.shift(); w.summon(q.type, this.x + Math.cos(q.a) * 15.5, this.y + Math.sin(q.a) * 15.5, q.lvl, q.rar); } if (!this.left) this.end();
  }
  begin(n) {
    const w = this.w; this.phase = 'fight'; this.wave = n; this.clock = 0; if (this.choice) this.pick(this.choice.includes('mend') && this.hp < .7 ? 'mend' : this.choice[0]); const boss = waveBoss(this.lvl, n); w.say(boss ? `Wave ${n}: ${MONSTERS[boss].name}` : `Wave ${n}`, 'bad'); w.fx.push({ t: 'sfx', k: 'curse' }, { t: 'wave', n }); if (!w.owner) return;
    const types = waveTypes(this.lvl, n, w.zone.seed), size = waveSize(n, w.inZone().length), lvl = this.lvl + Math.floor(n / 2), sides = Math.min(4, 1 + Math.floor(n / 2)), turn = Math.random() * 6.28; this.queue = [];
    for (let i = 0; i < size; i++) this.queue.push({ type: types[i % types.length], a: turn + (i % sides) / sides * 6.28 + (Math.random() - .5) * .7, lvl, rar: i < Math.floor(n / 4) ? 2 : i % 6 === 0 && n > 1 ? 1 : 0, at: .4 + Math.floor(i / 4) * 1.5 }); if (boss) this.queue.push({ type: boss, a: turn + 1, lvl: lvl + 1, rar: 3, at: 3 }); this.queue.sort((a, b) => a.at - b.at);
  }
  end() {
    const w = this.w, n = this.wave; this.phase = 'rest'; this.t = REST; if (this.hp < 1) this.hp = Math.min(1, this.hp + .08); const ch = w.ch; if (n > (ch.watch || 0)) ch.watch = n; w.say(`Wave ${n} is over`, 'good'); w.fx.push({ t: 'sfx', k: 'quest' });
    if (!w.me.dead) { w.xp(mobXp(this.lvl + n / 2) * (4 + n), this.lvl); const l = this.lvl + Math.floor(n / 2); for (const rank of [1, ...(n % 2 ? [] : [2]), ...(n % 5 ? [] : [3])]) w.drop(rollLoot({ lvl: l, rank, rarity: w.st.rarity, bonus: 20 + n * 6 }), this.x + 1.2, this.y + 2.4); }
    const rng = new Rng(w.zone.seed + n * 131 + w.id.length * 7 + ch.name.length), all = rng.shuffle(Object.keys(BOONS).filter(k => k !== 'mend')); this.choice = this.hp < .95 ? [all[0], all[1], 'mend'] : all.slice(0, 3); w.fx.push({ t: 'boon' }, { t: 'save' });
  }
  pick(k) { if (!this.choice?.includes(k)) return; const b = BOONS[k], w = this.w; this.choice = null; this.taken.push(k); if (b.stats) { w.boons.push({ stats: b.stats }); w.refresh(); } if (b.flasks) w.me.flask = [3, 3]; if (b.lamp) { if (w.owner) this.mend(b.lamp); else w.send(['wm', b.lamp]); } w.fx.push({ t: 'sfx', k: 'shrine' }); }
  mend(v) { if (this.phase !== 'over') this.hp = Math.min(1, this.hp + Math.max(0, Math.min(.34, v))); }
  // Only the owner counts the blows.
  hurt(v, cap = .03) { if (this.dim(Math.min(cap, v / this.max))) this.w.fx.push({ t: 'ring', x: this.x, y: this.y, r: 1.1, el: 'fire' }); }
  dim(k) { if (!this.w.owner || this.phase !== 'fight') return false; this.hp = Math.max(0, this.hp - k); if (this.hp <= 0) this.out(); else this.warn(); return true; }
  warn() { const k = this.hp < .25 ? 2 : this.hp < .5 ? 1 : 0; if (k > this.warned) { this.w.say(k === 2 ? 'The lamp is nearly out' : 'The lamp is failing', 'bad'); this.w.fx.push({ t: 'sfx', k: 'ping' }); } this.warned = k; }
  out() { const w = this.w, n = Math.max(0, this.wave - 1); if (this.phase === 'over') return; this.phase = 'over'; this.hp = 0; this.queue = []; this.choice = null; for (const m of w.mobs.values()) if (!m.dead) { m.dead = m.gone = true; m.hp = 0; w.fx.push({ t: 'pop', x: m.x, y: m.y, el: 'cold', r: 1 }); } w.bossDead = true; w.zone.exit = { x: this.x, y: this.y + 3 }; w.fx.push({ t: 'sfx', k: 'dead' }, { t: 'watchover', n, best: w.ch.watch || 0 }, { t: 'save' }); }
  // ---------- keeping a party in step ----------
  get state() { return this.w.owner ? [...this.now, this.left] : this.now; }
  get now() { return [['rest', 'fight', 'over'].indexOf(this.phase), this.wave, Math.round(this.hp * 1000) / 1000, Math.ceil(this.t)]; }
  follow(s) {
    if (!Array.isArray(s) || this.phase === 'over') return; const phase = ['rest', 'fight', 'over'][s[0]], wave = Math.max(0, Math.min(999, s[1] | 0)), hp = Number.isFinite(s[2]) ? Math.max(0, Math.min(1, s[2])) : this.hp; this.hp = hp; this.seen = s[4] | 0; this.warn();
    if (phase === 'over') { this.wave = wave; return this.out(); } if (phase === 'fight' && (this.phase === 'rest' || wave > this.wave)) this.begin(wave); else if (phase === 'rest' && this.phase === 'fight') this.end(); else if (phase === 'rest') { this.wave = wave; this.t = Math.min(REST, s[3] | 0); } }
}
