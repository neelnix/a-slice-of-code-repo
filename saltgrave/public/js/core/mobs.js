// Monster minds. Runs only on the machine that currently owns the zone.
import { settle } from './topple.js';
import { MONSTERS, RARE_MODS, mobLife, mobDmg } from './data.js';
import { dist, angDiff } from './rng.js';
import { HIGH_MOVES } from './highmoves.js'; import { FIRST_COOL, FIRST_MOVES, TURN } from './firsts.js';
import { usePowers } from './powers.js';
import { fetchHelp, noticeAt, stroll } from './habits.js';
import { opening, recall, remind } from './rematch.js';
import { crewThink } from './crew.js';
import { OWN as RESORT_OWN, MOVES as RESORT_MOVES, COOL as RESORT_COOL, PASSING as RESORT_PASSING } from './resort.js'; import { OWN as HOME_OWN, MOVES as HOME_MOVES, COOL as HOME_COOL, PASSING as HOME_PASSING } from './homeward.js'; import { OWN as MAP_OWN, MOVES as MAP_MOVES, COOL as MAP_COOL, PASSING as MAP_PASSING } from './offmap.js'; import { OWN as LOST_OWN, MOVES as LOST_MOVES, COOL as LOST_COOL, PASSING as LOST_PASSING } from './lost.js'; import { OWN as BACK_OWN, MOVES as BACK_MOVES, COOL as BACK_COOL, PASSING as BACK_PASSING } from './back.js';
import { CLAW_COOL, CLAW_MOVES } from './slot.js'; import { BEHIND_COOL, BEHIND_MOVES } from './behind.js'; import { LATCH_COOL, LATCH_MOVES } from './latch.js'; import { UNDER_COOL, UNDER_MOVES } from './understudy.js'; import { FIRE_COOL, FIRE_MOVES } from './fireman.js'; import { DIVE_COOL, DIVE_MOVES } from './dive.js'; import { GATE_COOL, GATE_MOVES } from './gates.js';
import { RED_COOL, RED_MOVES } from './red.js';
import { QUILT_COOL, QUILT_MOVES } from './quilt.js';
import { HURRY, WITHIN } from './within.js';

export const RANK_LIFE = [1, 1.9, 4.5, 1], RANK_DMG = [1, 1.2, 1.4, 1];
// By the third place you have enough skills, runes and gear that the old numbers were no trouble: whole stories went by without a drowning.
const slope = (l, a, b, c, d) => Math.max(0, Math.min(1, (l - a) / (b - a), (d - l) / (d - c)));
export const bossMore = l => 1 + .5 * slope(l, 8, 15, 34, 48), hitMore = l => 1 + .22 * slope(l, 9, 16, 62, 74) + .34 * slope(l, 17, 44, 62, 78);
import { callOut, flank, sidle } from './pack.js';
export function makeMob(spec, eff) {
  const def = spec.def || MONSTERS[spec.type], mods = (spec.mods || []).map(k => RARE_MODS[k]);
  const f = k => mods.reduce((v, m) => v * (m[k] || 1), 1);
  return {
    id: spec.id, type: spec.type, def, lvl: spec.lvl, rar: spec.rar, mods: spec.mods || [], nm: spec.nm, x: spec.x, y: spec.y, hx: spec.x, hy: spec.y, tx: spec.x, ty: spec.y,
    base: mobLife(spec.lvl) * def.hp * RANK_LIFE[spec.rar] * f('hp') * (eff?.hp || 1) * (def.boss && eff?.bossHp || 1) * (def.boss && spec.id === 0 ? bossMore(spec.lvl) : 1) * (spec.rival ? 3 : 1) * (spec.caller ? 1.9 : 1), caller: !!spec.caller, rival: !!spec.rival, dmg: mobDmg(spec.lvl) * hitMore(spec.lvl) * def.dmg * RANK_DMG[spec.rar] * f('dmg') * (eff?.dmg || 1),
    spd: def.spd * f('spd') * (eff?.spd || 1), rate: f('rate'), regen: mods.reduce((v, m) => v + (m.regen || 0), 0), burst: mods.some(m => m.burst),
    grow: def.boss ? Math.min(1.3, eff?.scale || 1) : eff?.scale || 1, r: def.r * (spec.rar === 2 ? 1.25 : 1) * Math.min(1.3, Math.max(.75, eff?.scale || 1)), hp: 1, dead: false, awake: false, st: 0, t: 0, left: false, chill: 0, ign: 0, ignD: 0, shock: 0, flash: 0, cds: {}, walk: spec.id * .37, add: !!spec.add, pk: spec.pk, habit: spec.habit, beat: spec.beat, fetch: spec.fetch, near: spec.near,
  };
}
const R = v => Math.round(v * 100) / 100;

const OWN = { ...RESORT_OWN, ...HOME_OWN, ...MAP_OWN, ...LOST_OWN, ...BACK_OWN }, COOL = { ...RESORT_COOL, ...HOME_COOL, ...MAP_COOL, ...LOST_COOL, ...BACK_COOL }, PASSING = { ...RESORT_PASSING, ...HOME_PASSING, ...MAP_PASSING, ...LOST_PASSING, ...BACK_PASSING };
const MOVES = { ...RESORT_MOVES, ...HOME_MOVES, ...MAP_MOVES, ...LOST_MOVES, ...BACK_MOVES, ...CLAW_MOVES, ...BEHIND_MOVES, ...LATCH_MOVES, ...UNDER_MOVES, ...FIRE_MOVES, ...DIVE_MOVES, ...RED_MOVES, ...QUILT_MOVES, ...GATE_MOVES, ...FIRST_MOVES };
export class MobBrain {
  constructor(world) { this.w = world; this.fields = new Map(); this.time = 0; }
  // Distance field around a player, so monsters walk around walls.
  field(p) {
    const z = this.w.zone, key = p.id, tile = (p.x | 0) + (p.y | 0) * z.w; let f = this.fields.get(key);
    if (f && (f.tile === tile || this.time - f.time < .35)) return f.d;
    const d = f?.d || new Int16Array(z.w * z.h); d.fill(-1); const q = [tile]; d[tile] = 0;
    for (let i = 0; i < q.length; i++) { const c = q[i]; if (d[c] > (p.lamp ? 400 : 26)) break; for (const o of [1, -1, z.w, -z.w]) { const n = c + o; if (z.t[n] === 1 && d[n] < 0) { d[n] = d[c] + 1; q.push(n); } } }
    this.fields.set(key, { d, tile, time: this.time }); return d;
  }
  step(dt) {
    const w = this.w, z = w.zone, lamp = w.watch?.phase === 'fight' ? w.watch : null, folk = w.targets(), players = folk.length || !lamp ? folk : [lamp], wiped = w.me.dead && !w.inZone().some(p => p.fresh && !p.dead); this.time += dt;
    const crowd = 1 + .14 * w.inZone().length; // bigger parties are hit harder
    if (z.def.hazard && players.length) this.hazard(z, players, dt);
    const live = [], decoys = players.length ? w.decoys() : [];
    for (const m of w.mobs.values()) {
      if (m.dead || w.race && w.sealed(m)) continue; m.dmg = (m.dmg0 ||= m.dmg) * crowd * (w.villain?.hand ?? w.giant?.hand ?? 1);
      if (m.ign > 0) { m.ign -= dt; w.applyHit(m, m.ignD * dt, 0, m.ignBy); if (m.dead) continue; }
      m.chill -= dt; m.shock -= dt; settle(m, dt, w.time); if (m.pin > 0) { m.pin -= dt; m.st = 0; m.act = m.dash = null; continue; } // nailed to the floor
      if (w.pike && m.add && w.pike.walk(m, dt) || w.lane && m.add && w.lane.mind(m, dt)) continue; // keeps to the road
      if (w.villain && m.id === 0) { if (w.villain.driving) { live.push(m); w.villain.drive(this, m, dt); } continue; } // somebody has the reins
      if (m.def.still) { m.ret = m.st = 0; continue; } // held in place by whatever it belongs to
      m.quiet = (m.quiet || 0) + dt; if (m.regen && m.hp < 1 && m.awake && m.quiet > 2.5) m.hp = Math.min(1, m.hp + m.regen * dt);
      if (wiped && m.awake && (!m.add || m.tag || m.def.herself)) { if (!(m.ret > 0)) m.healTo = Math.min(1, m.hp + .15); m.ret = 6; } // everyone is down: go home instead of camping the body
      if (m.ret > 0) { m.ret -= dt; const hx = m.hx - m.x, hy = m.hy - m.y, l = Math.hypot(hx, hy); m.st = 1; m.act = m.dash = null; if (l < .4 || m.ret <= 0) { m.x = m.hx; m.y = m.hy; m.ret = 0; m.awake = false; m.st = 0; } else { z.move(m, hx / l * 5 * dt, hy / l * 5 * dt, .28); } if (m.def.boss) m.hp = Math.max(m.hp, Math.min(m.healTo ?? 1, m.hp + dt * .05)); continue; }
      if (!players.length) { if (m.st === 1) m.st = 0; continue; } // mid-dash or just arrived: wait, do not wander off
      let best = null, bd = 1e9;
      for (const p of players) { const d = dist(m.x, m.y, p.x, p.y) * (p.id === m.tgt ? .8 : 1); if (d < bd) { bd = d; best = p; } }
      if (!best || bd > 24 && !lamp) { m.awake = false; m.st = 0; continue; }
      const d = dist(m.x, m.y, best.x, best.y);
      if (!m.awake) {
        if (d < (m.def.boss ? 9 : z.def.jar === 'lullaby' ? 1.3 : m.near || noticeAt(m)) && z.sight(m.x, m.y, best.x, best.y)) this.wake(m); else { if (m.beat) stroll(this, m, dt); continue; }
      }
      let td = d; for (const o of decoys) { const q = dist(m.x, m.y, o.x, o.y); if (q * (o.id === m.tgt ? 1 : 1.25) * (o.lamp ? m.def.boss ? 1.8 : m.id % 2 ? .3 : 1.2 : o.kind ? m.def.boss && Math.floor(w.time / 4) % 2 ? 9 : 1.25 : o.pull || 1) < td) { td = q; best = o; } }
      m.tgt = best.id; live.push(m); w.src = m.type; if (m.rar === 2 && m.mods.length) usePowers(this, m, best, td, dt); this.think(m, best, best.lamp ? Math.max(.1, dist(m.x, m.y, best.x, best.y) - .7) : td, dt); w.src = null;
    }
    // keep bodies apart
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j], dx = b.x - a.x, dy = b.y - a.y, min = (a.r + b.r) * .92;
      if (Math.abs(dx) > min || Math.abs(dy) > min) continue;
      const d = Math.hypot(dx, dy) || .01; if (d >= min) continue;
      const push = (min - d) * .5, wa = a.def.boss ? 0 : b.def.boss ? 2 : 1, wb = 2 - wa;
      z.move(a, -dx / d * push * wa, -dy / d * push * wa, .28); z.move(b, dx / d * push * wb, dy / d * push * wb, .28);
    }
  }
  // The place itself: a slow, readable danger near whoever has left the entrance. Never near the boss, who is enough.
  hazard(z, players, dt) {
    this.hazT = (this.hazT ?? 5) - dt; if (this.hazT > 0) return; this.hazT = 3.4 + Math.random() * 1.6; const w = this.w, lvl = z.def.lvl, dmg = Math.round(mobDmg(lvl) * .8 * (z.def.eff?.dmg || 1)), rnd = v => (Math.random() - .5) * v;
    for (const p of players) { if (dist(p.x, p.y, z.spawn.x, z.spawn.y) < 9 || dist(p.x, p.y, z.bossAt.x, z.bossAt.y) < 13) continue; const x = p.x + rnd(6), y = p.y + rnd(6);
      if (PASSING[z.def.hazard]) PASSING[z.def.hazard](w, p, x, y, dmg, lvl); else if (z.def.hazard === 'whirl') w.attack(['w', R(x), R(y), 4.2, 2400, dmg, lvl, 'cold']);
      else if (z.def.hazard === 'piston') { const a = Math.random() < .5 ? 0 : 1.57; for (const s of [-1, 1]) w.attack(['b', R(x - Math.cos(a) * 7 + (a ? s * 1.8 : 0)), R(y - Math.sin(a) * 7 + (a ? 0 : s * 1.8)), a, 14, 1.3, 1500, dmg, lvl, 'phys']); }
      else if (z.def.hazard === 'swell') { const a = Math.random() * 3.14, s = Math.random() < .5 ? 1 : -1; for (let i = 0; i < 3; i++) w.attack(['b', R(x - Math.cos(a) * 8 - Math.sin(a) * s * (i - 1) * 2.1), R(y - Math.sin(a) * 8 + Math.cos(a) * s * (i - 1) * 2.1), R(a), 16, 1.5, 1300 + i * 330, dmg, lvl, 'cold']); }
      else if (z.def.hazard === 'stamp') { w.attack(['a', R(p.x + rnd(3)), R(p.y + rnd(3)), 2.3, 1350, dmg, lvl, 'phys']); w.attack(['a', R(x), R(y), 2.3, 1900, dmg, lvl, 'phys']); }
      else if (z.def.hazard === 'tread') { const a = Math.random() * 6.28, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 7; i++) { const f = (i - 3) * 2.3, o = i % 2 ? 1.2 : -1.2; w.attack(['a', R(x + c * f - s * o), R(y + s * f + c * o), 1.45, 1100 + i * 260, dmg, lvl, 'cold']); } } // it is still walking
      else if (z.def.hazard === 'windfall') for (let i = 0; i < 6; i++) w.attack(['a', R((i ? x : p.x) + rnd(i ? 6 : 1)), R((i ? y : p.y) + rnd(i ? 6 : 1)), 1.2, 950 + i * 210, dmg, lvl, 'phys']);
      else if (z.def.hazard === 'slide') for (let i = -1; i < 2; i++) w.attack(['b', R(x - 5.7 + i * 1.7), R(y - 5.7 - i * 1.7), .785, 16, 2, 1500 + (i + 1) * 280, dmg, lvl, 'cold']);
      else if (z.def.hazard === 'beam') { const a = Math.random() * 6.28, s = Math.random() < .5 ? .3 : -.3, ox = x - Math.cos(a) * 9, oy = y - Math.sin(a) * 9; for (let i = 0; i < 4; i++) w.attack(['b', R(ox), R(oy), R(a + s * (i - 1.5)), 17, 1.4, 1200 + i * 380, dmg, lvl, 'fire']); }
      else for (let i = 0; i < 4; i++) w.attack(['a', R(p.x + rnd(8)), R(p.y + rnd(8)), 1.3, 1200 + i * 200, dmg, lvl, 'storm']); }
  }
  wake(m) {
    m.awake = true; m.ret = 0; m.st = 1; m.t = 0; if (m.habit === 'lurk' || m.habit === 'nap') { m.st = 3; m.t = m.habit === 'nap' ? .7 : .45; }
    if (this.w.zone.def.jar !== 'lullaby') for (const o of this.w.mobs.values()) if (!o.dead && !o.awake && !o.def.boss && (dist(o.x, o.y, m.x, m.y) < 4 || o.pk !== undefined && o.pk === m.pk)) { o.awake = true; o.st = 1; if (o.habit === 'lurk' || o.habit === 'nap') { o.st = 3; o.t = .4 + (o.id % 5) * .12; } }
    if (m.def.boss) { m.cds = Object.fromEntries(m.def.moves.map((k, i) => [k, 1.5 + i * 2])); const def = this.w.zone.def; if (HIGH_MOVES[m.type] && !m.add && (def.high || def.deep >= 10)) m.cds.high = 4; recall(this.w, m); }
  }
  walk(m, p, d, dt, away) {
    const z = this.w.zone; let ax, ay;
    if (away || d < 1.5 || z.clear(m.x, m.y, p.x, p.y, Math.min(.42, m.r))) { ax = p.x - m.x; ay = p.y - m.y; if (away) { ax = -ax; ay = -ay; } }
    else {
      const f = this.field(p), cx = m.x | 0, cy = m.y | 0, here = f[cx + cy * z.w]; m.lost = here < 0 ? (m.lost || 0) + dt : 0; if (m.lost > 5 && !m.def.boss && (!m.add || m.tag)) { m.lost = 0; m.healTo = 1; m.ret = 6; return; } let bv = here < 0 ? 999 : here; if (m.lost > 3 && m.add && !m.tag) { m.lost = 0; const a = Math.random() * 6.28; Object.assign(m, z.nearestFree(p.x + Math.cos(a) * 6, p.y + Math.sin(a) * 6)); this.w.attack(['j', m.id, R(m.x), R(m.y)]); return; } ax = p.x - m.x; ay = p.y - m.y;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const v = f[cx + i + (cy + j) * z.w]; if (v >= 0 && v < bv && z.open(cx + i, cy) && z.open(cx, cy + j)) { bv = v; ax = cx + i + .5 - m.x; ay = cy + j + .5 - m.y; } }
    }
    const l = Math.hypot(ax, ay) || 1, wob = m.def.fly ? Math.sin(this.time * 3 + m.id) * .5 : 0;
    const s = m.spd * (m.chill > 0 ? .62 : 1) * (m.hot > this.w.time ? HURRY : 1) * dt, c = Math.cos(wob), n = Math.sin(wob);
    z.move(m, (ax * c - ay * n) / l * s, (ax * n + ay * c) / l * s, Math.min(.42, m.r)); m.left = (ax - ay) < 0;
  }
  think(m, p, d, dt) {
    const w = this.w, z = w.zone, def = m.def, rate = m.rate * (m.chill > 0 ? .75 : 1) * (m.hot > w.time ? HURRY : 1) * (def.boss && m.hp < .5 ? 1.35 : 1);
    if (def.boss) for (const k in m.cds) m.cds[k] -= dt * rate * .7; // specials recharge while it swings, too
    const own = WITHIN[def.ai] || OWN[def.ai]; if (own) { m.hop = (m.hop || 0) - dt; m.puff = (m.puff || 0) - dt; } // theirs run whatever else they are doing
    if (m.dash) { const s = m.dash; const step = Math.min(dt, s.t); s.t -= dt; if (s.over) { m.x += s.vx * step; m.y += s.vy * step; } else z.move(m, s.vx * dt, s.vy * dt, Math.min(.42, m.r)); if (s.t <= 0) { m.dash = null; m.st = 3; m.t = def.rest; } return; }
    if (m.st === 2) { m.t -= dt * rate; if (m.t <= 0) { const act = m.act; m.act = null; m.st = 3; m.t = def.rest; act?.(); } return; }
    if (m.st === 3) { m.t -= dt * rate; if (m.t > 0) { if (def.ai === 'ranged' && !(m.reel > w.time)) { if (d < 3.5) this.walk(m, p, d, dt, true); else sidle(this, m, p, dt); } return; } m.st = 1; }
    if (def.boss) { if (m.know) { remind(w, m); if (opening(this, m, p, d, dt)) return; } return this.boss(m, p, d, dt, rate); }
    if (m.scare > 0) { m.scare -= dt; this.walk(m, p, d, dt, true); return; } if (m.caller && callOut(this, m, p, d)) return;
    if (def.crew || def.as) return crewThink(this, m, p, d, dt, rate);
    if (def.ai === 'flee') return this.flee(m, dt);
    if (m.fetch && fetchHelp(this, m, dt)) return;
    if (own) return own(this, m, p, d, dt, rate); m.hop = (m.hop || 0) - dt; if (def.ai === 'mender' && this.mend(m, p, d, dt)) return;
    const see = z.sight(m.x, m.y, p.x, p.y), reach = def.range + (def.ai === 'melee' ? m.r * .5 : 0) - (def.ai === 'mender' ? def.range - 1.3 : 0);
    if (def.ai === 'blinker' && d > 1.7) { // steps through the air to stand behind you
      if (d > def.range || !see || m.hop > 0) return this.walk(m, p, d, dt); m.hop = 4.5; m.st = 2; m.t = def.wind; m.act = () => { const a = Math.atan2(p.y - m.y, p.x - m.x), q = z.nearestFree(p.x + Math.cos(a) * 1.2, p.y + Math.sin(a) * 1.2); w.attack(['j', m.id, R(q.x), R(q.y)]); m.t = .12; }; return; }
    if (d < reach && see) {
      m.left = (p.x - m.x) - (p.y - m.y) < 0;
      const ang = Math.atan2(p.y - m.y, p.x - m.x), wind = def.wind, ms = Math.round(wind / rate * 1000), el = def.el || 'phys', dmg = Math.round(m.dmg);
      m.st = 2; m.t = wind; m.act = null;
      if (def.ai === 'melee' || def.ai === 'blinker' || def.ai === 'mender') w.attack(['m', m.id, ms, R((def.ai === 'melee' ? def.range : 1.3) + .45), dmg, m.lvl, el]);
      else if (def.ai === 'ranged') m.act = () => w.attack(['p', R(m.x), R(m.y), R(Math.atan2(p.y - m.y, p.x - m.x)), def.n || 1, def.spread || 0, def.ps, dmg, m.lvl, el]);
      else if (def.ai === 'nova') m.act = () => w.attack(['p', R(m.x), R(m.y), R(ang), def.n, 6.283, def.ps, dmg, m.lvl, el]);
      else if (def.ai === 'caster') m.act = () => { const near = def.range < 4; w.attack(['a', R(near ? m.x + Math.cos(ang) * 1.3 : p.x), R(near ? m.y + Math.sin(ang) * 1.3 : p.y), def.tele, Math.round(def.delay * 1000), dmg, m.lvl, el]); };
      else if (def.ai === 'bomber') { w.attack(['a', R(m.x), R(m.y), def.boom, ms, dmg, m.lvl, el]); m.act = () => w.kill(m, null); }
      else if (def.ai === 'lunger') this.charge(m, ang, Math.min(def.range + 1, d + 1), wind, dmg, el, rate);
    } else { const q = flank(z, m, p, d); this.walk(m, q, q === p ? d : dist(m.x, m.y, q.x, q.y), dt); }
  }
  // Keeps its distance and patches up whoever is hurt worst. Returns false when it has nothing to mend.
  mend(m, p, d, dt) {
    const w = this.w; let best = null, low = .8; for (const o of w.mobs.values()) if (o !== m && !o.dead && o.awake && !o.def.boss && o.hp < low && dist(o.x, o.y, m.x, m.y) < m.def.range) { low = o.hp; best = o; }
    if (!best || m.hop > 0) { if (d < 4 && d > 1.4 && best) { this.walk(m, p, d, dt, true); return true; } return false; }
    m.hop = 2.2; m.st = 2; m.t = m.def.wind; m.act = () => { if (best.dead) return; best.hp = Math.min(1, best.hp + m.def.heal * (best.rar === 2 ? .4 : 1)); w.attack(['u', R(m.x), R(m.y), R(best.x), R(best.y)]); }; return true;
  }
  // runs for somewhere far from everyone, and after a while is simply gone
  flee(m, dt) {
    const w = this.w, z = w.zone, ps = w.targets(); m.fled = (m.fled || 0) + dt; if (m.fled > 17) { w.send(['x', m.id]); w.escape(m); return; }
    const safe = (x, y) => Math.min(...ps.map(p => dist(x, y, p.x, p.y)));
    m.jamT = (m.jamT || 0) + dt; if (m.jamT > .45) { m.jam = dist(m.x, m.y, m.jx ?? 1e3, m.jy ?? 1e3) < m.spd * .1; m.jamT = 0; m.jx = m.x; m.jy = m.y; if (m.jam) m.go = null; } // wedged: somewhere it can see, then
    m.goT = (m.goT || 0) - dt; if (!m.go || m.goT <= 0 || dist(m.x, m.y, m.go.x, m.go.y) < 1) { m.go = null; let best = -1; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, r = m.jam ? 1.5 + Math.random() * 5 : 5 + Math.random() * 9, q = { x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r }; if (!z.free(q.x, q.y, .4)) continue; const v = safe(q.x, q.y) + (z.clear(m.x, m.y, q.x, q.y, .4) ? m.jam ? 40 : 4 : 0) + safe((m.x + q.x) / 2, (m.y + q.y) / 2) * .8; if (v > best) { best = v; m.go = { id: 'flee' + m.id, ...q }; } } m.goT = m.go ? 2.2 : .05; }
    if (m.go) this.walk(m, m.go, dist(m.x, m.y, m.go.x, m.go.y), dt);
  }
  charge(m, ang, len, wind, dmg, el, rate = 1) {
    this.w.attack(['b', R(m.x), R(m.y), R(ang), R(len), R(m.r * 2 + .3), Math.round((wind + .1) / rate * 1000), dmg, m.lvl, el]);
    m.st = 2; m.t = wind; m.act = () => { const v = 15; m.dash = { t: len / v, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v }; m.st = 2; };
  }
  boss(m, p, d, dt, rate) {
    const w = this.w, z = w.zone, def = m.def, el = def.el || 'phys', D = k => Math.round(m.dmg * k), ang = Math.atan2(p.y - m.y, p.x - m.x), rng = Math.random, mad = m.hp < .5;
    const ready = def.moves.filter(k => m.cds[k] <= 0 && !(k === 'slam' && d > 4) && !(k === 'charge' && d < 2.5));
    if (m.cds.high <= 0) { // the move it has learned since, always taken when it is ready
      const h = HIGH_MOVES[m.type]; m.cds.high = h.cd; m.left = Math.cos(ang) - Math.sin(ang) < 0; m.st = 2; m.act = null; const alive = () => !m.dead && w.owner && m.awake;
      m.t = h.go(m, { p, ang, mad, rng, z, A: (x, y, r, ms, k, e = el) => w.attack(['a', R(x), R(y), r, ms, D(k), m.lvl, e]), B: (x, y, a, len, wide, ms, k) => w.attack(['b', R(x), R(y), R(a), R(len), wide, ms, D(k), m.lvl, el]), P: (x, y, a, n, spread, v, k) => w.attack(['p', R(x), R(y), R(a), n, spread, v, D(k), m.lvl, el]), W: (x, y, r, ms, k) => w.attack(['w', R(x), R(y), r, ms, D(k), m.lvl, el]), after: (s, f) => s > 0 ? w.after(s, () => { if (alive()) f(); }) : f() }); return;
    }
    const turn = mad && TURN[m.type]?.[0]; if (turn && !(m.cds.turn > 0)) ready.splice(0, 99, turn); // kept for the second half, and opens it
    if (ready.length) {
      return this.use(m, ready[rng() * ready.length | 0], p, ang, rate, mad, d, turn);
    }
    if (d < def.range) { m.left = Math.cos(ang) - Math.sin(ang) < 0; m.st = 2; m.t = def.wind; w.attack(['m', m.id, Math.round(def.wind / rate * 1000), R(def.range + .5), D(1), m.lvl, el]); } else this.walk(m, p, d, dt);
  }
  /** One of its moves, whoever decided on it. */
  use(m, k, p, ang, rate, mad, d = dist(m.x, m.y, p.x, p.y), turn) {
      const w = this.w, z = w.zone, def = m.def, el = def.el || 'phys', D = k => Math.round(m.dmg * k), rng = Math.random; m.cds[k === turn ? 'turn' : k] = k === turn ? FIRST_COOL : { slam: 5, charge: 6, rain: 8, nova: 8, fan: 5, kegs: 8, cross: 9, summon: 17, spiral: 10, walls: 11, flood: 15, pull: 13, hands: 11, stars: 7, arms: 9, sort: 11, snuff: 13, leap: 8, comb: 9, antlers: 8, ...COOL, ...CLAW_COOL, ...BEHIND_COOL, ...LATCH_COOL, ...UNDER_COOL, ...FIRE_COOL, ...DIVE_COOL, ...RED_COOL, ...QUILT_COOL, ...GATE_COOL }[k]; m.left = Math.cos(ang) - Math.sin(ang) < 0;
      m.st = 2; m.t = def.wind; m.act = null;
      if (k === turn) for (const q of def.moves) m.cds[q] = Math.max(m.cds[q] || 0, 1.5);
      const A = (x, y, r, ms, k2, e = el) => w.attack(['a', R(x), R(y), r, ms, D(k2), m.lvl, e]);
      if (MOVES[k]) m.t = MOVES[k](m, { p, ang, mad, rng, z, w, D, A, B: (x, y, a, len, wide, ms, q) => w.attack(['b', R(x), R(y), R(a), R(len), wide, ms, D(q), m.lvl, el]), W: (x, y, r, ms, q) => w.attack(['w', R(x), R(y), r, ms, D(q), m.lvl, el]), jump: q => w.attack(['j', m.id, R(q.x), R(q.y)]), P: (x, y, a, n, spread, v, q) => w.attack(['p', R(x), R(y), R(a), n, spread, v, D(q), m.lvl, el]), after: (s, f) => w.after(s, () => { if (!m.dead && w.owner && m.awake) f(); }) });
      else if (k === 'slam') { A(m.x, m.y, 3.3, 950, 1.7); m.t = .95; }
      else if (k === 'charge') this.charge(m, ang, Math.min(11, d + 3), .75, D(1.5), 'phys', rate);
      else if (k === 'rain') for (const t of w.targets()) for (let i = 0; i < (mad ? 9 : 6); i++) A(t.x + (i ? (rng() - .5) * 7 : 0), t.y + (i ? (rng() - .5) * 7 : 0), 1.5, 850 + i * 170, 1.1);
      else if (k === 'kegs') for (let i = 0; i < 6; i++) A(p.x + (rng() - .5) * 6, p.y + (rng() - .5) * 6, 1.9, 1250 + i * 90, 1.4, 'fire');
      else if (k === 'nova') m.act = () => { w.attack(['p', R(m.x), R(m.y), R(ang), 14, 6.283, 5.4, D(.85), m.lvl, el]); if (mad) w.attack(['p', R(m.x), R(m.y), R(ang + .22), 14, 6.283, 4, D(.85), m.lvl, el]); };
      else if (k === 'fan') m.act = () => w.attack(['p', R(m.x), R(m.y), R(ang), mad ? 9 : 7, 1.15, 8, D(.85), m.lvl, el]);
      else if (k === 'cross') { const n = mad ? 6 : 4; for (let i = 0; i < n; i++) w.attack(['b', R(m.x), R(m.y), R(ang + i / n * 6.283), 10, 1.3, 1100, D(1.5), m.lvl, el]); m.t = 1; }
      else if (k === 'flood') { const safe = [], n = mad ? 2 : 3; for (let i = 0; i < 40 && safe.length < n * 2; i++) { const t = w.targets()[i % w.targets().length] || p, a = rng() * 6.28, r = 2.5 + rng() * 3.5, x = t.x + Math.cos(a) * r, y = t.y + Math.sin(a) * r; if (z.free(x, y, .8)) safe.push(R(x), R(y)); } w.attack(['z', safe, mad ? 2100 : 2500, D(2.6), m.lvl, el]); m.t = mad ? 2.1 : 2.5; }
      else if (k === 'pull') { const r = m.type === 'moon' ? 11 : 8; w.attack(['w', R(m.x), R(m.y), r, mad ? 2100 : 2500, D(2.1), m.lvl, el]); m.t = mad ? 2.1 : 2.5; }
      else if (k === 'hands') { const dir = rng() < .5 ? 1 : -1, n = mad ? 17 : 12, x = m.x, y = m.y; for (let i = 0; i < n; i++) w.after(.2 + i * .21, () => { if (!m.dead && w.owner && m.awake) for (const [o, l] of [[0, 11], [3.14, mad ? 11 : 6]]) w.attack(['b', R(x), R(y), R(ang + .6 * dir + o + dir * i * .24), l, 1, 700, D(1.15), m.lvl, el]); }); m.t = .4 + n * .21; }
      else if (k === 'arms') { const x = m.x, y = m.y, arm = (o, ms) => { for (let i = 0; i < 4; i++) w.attack(['b', R(x), R(y), R(ang + o + i * 1.571), 11, 1.5, ms, D(1.4), m.lvl, el]); }; arm(0, 1000); for (let i = 1; i < (mad ? 3 : 2); i++) w.after(i * .85, () => { if (!m.dead && w.owner && m.awake) arm(i % 2 ? .785 : .39, 1000); }); m.t = mad ? 2.6 : 1.8; } // four of them, then the other four
      else if (k === 'sort') { const px = p.x, py = p.y, half = (odd, ms) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i + j & 1) === odd) A(px + i * 2.7, py + j * 2.7, 1.3, ms, 1.25); }; half(0, 1050); w.after(mad ? .85 : 1.1, () => { if (!m.dead && w.owner && m.awake) half(1, 1050); }); m.t = 1.9; } // every other pigeonhole, then the rest
      else if (k === 'snuff') { const x = m.x, y = m.y, door = rng() * 6.28; [7.6, 5.1, 2.6].forEach((r, i) => { const n = Math.round(r * 2.5); for (let q = 0; q < n; q++) { const a = door + (q + .5) / n * 6.283; if (Math.abs(angDiff(a, door + i * 2.1)) * r > 1.9) A(x + Math.cos(a) * r, y + Math.sin(a) * r, 1.35, 1000 + i * (mad ? 420 : 560), 1.35); } }); m.t = 2.1; } // rings closing on him, each with a gap somewhere
      else if (k === 'leap') { const n = mad ? 3 : 2; for (let i = 0; i < n; i++) w.after(i * 1.15, () => { if (m.dead || !w.owner || !m.awake) return; const q = z.nearestFree(p.x, p.y, .5); A(q.x, q.y, 2.6, 950, 1.55); w.after(.93, () => { if (!m.dead && w.owner && m.awake) w.attack(['j', m.id, R(q.x), R(q.y)]); }); }); m.t = n * 1.15; } // straight up, and down where you were
      else if (k === 'comb') { const cells = () => { const x = p.x, y = p.y, a = rng() * 6.28; A(x, y, 1.45, 900, 1.3); for (let i = 0; i < 6; i++) A(x + Math.cos(a + i * 1.047) * 2.5, y + Math.sin(a + i * 1.047) * 2.5, 1.3, 1100 + i * 170, 1.3); }; cells(); if (mad) w.after(1.3, () => { if (!m.dead && w.owner && m.awake) cells(); }); m.t = mad ? 2.4 : 1.6; } // the middle first, then round the edge: leave by the last one
      else if (k === 'antlers') { const horn = (a, late) => { const B = (d, o, len, wide, ms) => w.attack(['b', R(m.x + Math.cos(a) * d), R(m.y + Math.sin(a) * d), R(a + o), len, wide, ms + late, D(1.4), m.lvl, el]); B(0, 0, 11.5, 1.5, 950); for (const s of [-1, 1]) { B(3.2, s * .8, 5, 1.2, 1150); B(6.4, s * .7, 4.2, 1.1, 1350); } }; horn(ang, 0); if (mad) for (const s of [-1.35, 1.35]) horn(ang + s, 450); m.t = mad ? 1.9 : 1.5; }
      else if (k === 'stars') for (const o of mad ? [-1, -.5, 0, .5, 1] : [-.55, 0, .55]) for (let i = 1; i < 9; i++) A(m.x + Math.cos(ang + o) * i * 1.45, m.y + Math.sin(ang + o) * i * 1.45, 1.05, 620 + i * 95, 1.1);
      else if (k === 'spiral') { const dir = rng() < .5 ? 1 : -1, n = mad ? 18 : 13; for (let i = 0; i < n; i++) w.after(def.wind + i * .15, () => { if (!m.dead && w.owner && m.awake) w.attack(['p', R(m.x), R(m.y), R(ang + dir * i * .3), mad ? 4 : 3, 6.283, 5.2, D(.75), m.lvl, el]); }); m.t = def.wind + n * .15; }
      else if (k === 'walls') { const a = rng() * 3.14, cx = Math.cos(a), sy = Math.sin(a), px = p.x, py = p.y, row = (off, ms) => { for (let i = -2; i <= 2; i++) { const o = i * 3.4 + off; w.attack(['b', R(px - sy * o - cx * 8), R(py + cx * o - sy * 8), R(a), 16, 1.8, ms, D(1.4), m.lvl, el]); } }; row(0, 1150); w.after(mad ? .8 : 1.1, () => { if (!m.dead && w.owner && m.awake) row(1.7, 1150); }); m.t = 1.6; }
      else if (k === 'summon') { m.act = () => { let n = 0; for (const o of w.mobs.values()) if (o.add && !o.dead) n++; for (let i = n; i < 4 + w.targets().length; i++) { const a = rng() * 6.28; w.summon(def.adds, m.x + Math.cos(a) * 2.5, m.y + Math.sin(a) * 2.5, m.lvl - 1); } }; }
  }
}
export { angDiff };
