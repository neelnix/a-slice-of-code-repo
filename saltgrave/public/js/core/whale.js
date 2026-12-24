// Old Lament: a whale that stayed when the sea went, and swims through the floor instead.
// It is five things to hit (a head, two fins, a back, a tail) that all hang off one body. The body lives here:
// the zone owner decides what it does, everyone else is sent where it is, and each player is kept out of it by their own device.
export const WHALE_AFTER = 6, LEN = 6, MID = 23, ROOM = 16; // quests before it can be hunted, half its length, the middle and size of the floor
export const whaleDef = lvl => ({ name: 'The Lament', whale: true, lvl, top: lvl + 1, set: 'shelf', gen: 'watch', size: 46, packs: 0, mobs: [], boss: 'whale', next: null, prev: 'quay', blurb: 'It never left.', eff: { hp: 1, dmg: 1, spd: 1, packs: 1, rares: 1, bonus: 25 } });
// where each part sits: along the body, out to the side
export const PARTS = [{ type: 'whale', s: 4.1, o: 0 }, { type: 'whaleFin', s: 1.7, o: -2.35, k: 'left' }, { type: 'whaleFin', s: 1.7, o: 2.35, k: 'right' }, { type: 'whaleBack', s: -.7, o: 0, k: 'back' }, { type: 'whaleTail', s: -5.3, o: 0, k: 'tail' }];
export const PHASES = ['under', 'rise', 'up', 'dive', 'dead'], DUR = { under: 5.2, rise: 1.8, up: 15, dive: 1.6 };
export const girth = s => { const u = s / LEN; return u > .25 ? 1.65 * Math.sqrt(Math.max(.05, 1 - ((u - .25) / .78) ** 2 * .78)) : 1.65 * Math.cos((.25 - u) / 1.25 * 1.32); };
const C = Math.cos, S = Math.sin, R = v => Math.round(v * 100) / 100, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), AWAY = -90;

export class Whale {
  constructor(w) { this.w = w; this.phase = 'under'; this.t = 0; this.x = MID; this.y = MID - 9; this.a = 0; this.n = 0; this.more = 0; this.beat = 2; this.place(); }
  get mob() { return this.w.mobs.get(0); }
  get shown() { return this.phase === 'up' || this.phase === 'dive' || this.phase === 'rise' && this.t > DUR.rise - .5; }
  get mad() { return (this.mob?.hp ?? 1) < .5; }
  part(i) { const m = this.w.mobs.get(i); return m && !m.dead ? m : null; }
  get left() { return [1, 2, 3, 4].filter(i => this.part(i)).length; }
  // The skull is thick while the rest still holds: every part you break lets more through.
  soften(m) { return m.id === 0 ? 1 - this.left * .17 : 1; }
  at(s, o = 0) { return [this.x + C(this.a) * s - S(this.a) * o, this.y + S(this.a) * s + C(this.a) * o]; }
  place() { const up = this.phase === 'up'; PARTS.forEach((p, i) => { const m = this.w.mobs.get(i); if (!m || m.dead) return; const [x, y] = up ? this.at(p.s, p.o) : [AWAY, AWAY]; m.x = m.tx = m.hx = x; m.y = m.ty = m.hy = y; m.awake = this.phase !== 'under' || this.n > 0; m.pin = m.ret = 0; m.st = 0; }); }
  go(phase) {
    this.phase = phase; this.t = 0; const w = this.w; if (phase === 'up') { this.n++; this.more = 0; this.beat = 1.4; const [x, y] = [this.x, this.y]; w.fx.push({ t: 'shake', v: .8 }, { t: 'sfx', k: 'slam', x, y }, { t: 'ring', x, y, r: 5, el: 'cold', heavy: true }); for (const s of [-4, 0, 4]) { const [a, b] = this.at(s); w.fx.push({ t: 'boom', x: a, y: b, r: 1.8, el: 'cold' }); } if (this.n === 1) w.say('It is up! Break the fins, the back and the tail to get at the head'); }
    if (phase === 'rise') w.fx.push({ t: 'sfx', k: 'whalesong' }); if (phase === 'dive') w.fx.push({ t: 'sfx', k: 'whirl', x: this.x, y: this.y }); this.place();
  }
  step(dt) {
    const w = this.w, me = w.me; if (this.phase === 'dead') { this.t += dt; return; } this.t += dt; if (this.mob?.dead) { this.phase = 'dead'; this.t = 0; return; }
    if (w.owner) this.lead(dt); else if (this.phase === 'under') { this.x += C(this.a) * 4.2 * dt; this.y += S(this.a) * 4.2 * dt; } this.place();
    if (this.phase === 'up' && !me.dead) this.shove(me);
  }
  // Keep out of the body: straight to the nearer side.
  shove(m) { const dx = m.x - this.x, dy = m.y - this.y, f = clamp(dx * C(this.a) + dy * S(this.a), -LEN + .6, LEN - .5), [cx, cy] = this.at(f), ox = m.x - cx, oy = m.y - cy, d = Math.hypot(ox, oy), r = girth(f) * .86 + .2; if (d >= r) return; const [ux, uy] = d > .05 ? [ox / d, oy / d] : [-S(this.a), C(this.a)]; const p = this.w.zone.nearestFree(cx + ux * r, cy + uy * r, .28); m.x = p.x; m.y = p.y; if (m.dash && !m.dash.leap) m.dash = null; }
  lead(dt) {
    const w = this.w, now = w.targets(), mad = this.mad; if (now.length) this.knew = now.map(p => ({ id: p.id, x: p.x, y: p.y })); const folk = now.length ? now : w.someoneUp && this.knew || []; if (!folk.length) { if (this.phase === 'up') this.go('dive'); this.t = Math.min(this.t, 1); return; }
    const p = folk.reduce((a, b) => Math.hypot(a.x - this.x, a.y - this.y) < Math.hypot(b.x - this.x, b.y - this.y) ? a : b), head = this.mob, dmg = k => Math.round(head.dmg * k), lvl = head.lvl;
    const A = (x, y, r, ms, k, el = 'cold') => w.attack(['a', R(x), R(y), r, ms, dmg(k), lvl, el]), B = (x, y, a, len, wd, ms, k, el = 'cold') => w.attack(['b', R(x), R(y), R(a), R(len), wd, ms, dmg(k), lvl, el]);
    if (this.phase === 'under') {
      const want = Math.atan2(p.y - this.y, p.x - this.x), turn = Math.atan2(S(want - this.a), C(want - this.a)); this.a += clamp(turn, -1.5 * dt, 1.5 * dt); this.x += C(this.a) * 4.2 * dt; this.y += S(this.a) * 4.2 * dt; const d = Math.hypot(this.x - MID, this.y - MID); if (d > ROOM) { this.x = MID + (this.x - MID) / d * ROOM; this.y = MID + (this.y - MID) / d * ROOM; }
      this.beat -= dt; if (this.beat <= 0 && this.n > 0) { this.beat = mad ? 1 : 1.5; const [x, y] = this.at(2.6); A(x, y, 1.9, 1050, 1.1); } // it blows as it passes below
      if (this.t > (this.n ? mad ? 3.8 : DUR.under : 4)) { const dx = p.x - MID, dy = p.y - MID, l = Math.hypot(dx, dy) || 1, k = Math.min(l, 8.5); this.x = MID + dx / l * k; this.y = MID + dy / l * k; const [x, y] = this.at(-LEN); B(x, y, this.a, LEN * 2, 3.9, DUR.rise * 1000, 1.9); this.go('rise'); }
    } else if (this.phase === 'rise') { if (this.t >= DUR.rise) { this.go('up'); if (this.n > 1) this.school(folk.length); } }
    else if (this.phase === 'up') {
      this.beat -= dt; if (this.beat <= 0) { const can = ['song', 'spout', ...[1, 2, 3, 4].filter(i => this.part(i)).map(i => PARTS[i].k)].filter(k => k !== this.last); this.last = can[Math.random() * can.length | 0]; this.beat = this.move(this.last, p, A, B, mad, folk); }
      if (this.t > DUR.up + this.more) { w.attack(['w', R(this.x), R(this.y), 6.5, DUR.dive * 1000, dmg(1.5), lvl, 'cold']); this.go('dive'); }
    } else if (this.phase === 'dive' && this.t > DUR.dive) { this.beat = 1.4; this.go('under'); }
  }
  move(k, p, A, B, mad, folk) {
    const w = this.w, wait = mad ? 1.5 : 2.1;
    if (k === 'song') { const [x, y] = this.at(4.1), turn = Math.random() * 6.28; for (let i = 0; i < 9; i++) if (i !== 4 && i !== 5) A(x + C(turn + i / 9 * 6.283) * 3.4, y + S(turn + i / 9 * 6.283) * 3.4, 1.15, 1150, 1.1); w.fx.push({ t: 'sfx', k: 'whalesong' }); return wait; }
    if (k === 'spout') { for (const q of folk.slice(0, 4)) for (let i = 0; i < (folk.length > 1 ? 2 : 4); i++) { const a = Math.random() * 6.28, d = i ? 1.6 + Math.random() * 1.6 : 0; A(q.x + C(a) * d, q.y + S(a) * d, 1.25, 1100 + i * 220, 1.1); } return wait; }
    if (k === 'left' || k === 'right') { const o = k === 'left' ? -1 : 1; for (let i = 0; i < 4; i++) { const [x, y] = this.at(1.4 - i * .5, o * (3 + i * 1.5)); A(x, y, 1.35, 900 + i * 210, 1.35, 'phys'); } return wait; }
    if (k === 'back') { w.attack(['p', R(this.x), R(this.y), R(Math.random() * 6), mad ? 18 : 13, 6.283, 4.2, Math.round(this.mob.dmg * .75), this.mob.lvl, 'phys']); return wait; }
    const [x, y] = this.at(-LEN), n = mad ? 5 : 4, side = Math.random() < .5 ? -1 : 1; for (let i = 0; i < n; i++) B(x, y, this.a + Math.PI + side * (i - (n - 1) / 2) * .42, 7, 1.7, 950 + i * 230, 1.35, 'phys'); return wait + .4;
  }
  school(n) { const w = this.w; if ([...w.mobs.values()].filter(m => m.add && !m.dead).length > 6) return; for (let i = 0; i < 3 + n; i++) { const a = Math.random() * 6.28, q = w.zone.nearestFree(this.x + C(a) * 7, this.y + S(a) * 7); w.summon('eel', q.x, q.y, w.zone.def.lvl); } }
  // A part has come off: it lies there longer.
  broke(m) { const p = PARTS[m.id]; if (!p?.k) return; this.more += 3; const n = { left: 'A fin is off', right: 'A fin is off', back: 'The barnacles are off its back', tail: 'The tail is broken' }[p.k], l = this.left; this.w.say(l ? `${n}. ${l} more and the head is bare` : `${n}. Now the head!`, 'good'); this.w.fx.push({ t: 'boom', x: m.x, y: m.y, r: 2, el: 'phys' }, { t: 'shake', v: .5 }); }
  get state() { return [PHASES.indexOf(this.phase), R(this.t), R(this.x), R(this.y), R(this.a), this.n, this.more]; }
  follow(s) {
    if (!Array.isArray(s) || s.length < 7 || !s.every(Number.isFinite) || this.phase === 'dead') return; const phase = PHASES[s[0]]; if (!phase || phase === 'dead') return; const far = Math.hypot(s[2] - this.x, s[3] - this.y) > 2.5 || phase !== 'under'; this.x = far ? s[2] : this.x + (s[2] - this.x) * .3; this.y = far ? s[3] : this.y + (s[3] - this.y) * .3; this.a = s[4];
    this.more = clamp(s[6], 0, 12); if (phase !== this.phase) { this.n = s[5] - (phase === 'up' ? 1 : 0); this.go(phase); } this.n = clamp(s[5] | 0, 0, 999); this.t = Math.max(0, s[1]);
  }
}
export function placeWhale(z, def) { z.chests = []; z.shrines = []; z.finds = []; z.scenes = []; z.mobs = PARTS.map((p, id) => ({ id, type: p.type, x: MID, y: MID, rar: id ? 2 : 3, lvl: def.top, nm: id ? MOB_NAMES[p.type] : undefined })); z.exit = { x: MID, y: MID }; z.bossAt = { x: MID, y: MID }; z.spawn = { x: MID, y: MID + 7 }; }
const MOB_NAMES = { whaleFin: 'Fin', whaleBack: 'Barnacled back', whaleTail: 'Tail' };
