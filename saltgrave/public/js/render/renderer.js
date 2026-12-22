import { sprite, lookOf, playerLook, npcLook, SETS, drawFloorTile, wallSprite, prop, EL, RES } from './sprites.js';
import { CLASSES, SKILLS, CURRENCY } from '../core/data.js';
import { FLOOR, WALL, POOL } from '../core/zone.js';
import { itemName } from '../core/items.js';

const CH = 10, FONT = '"Alegreya Sans", "Trebuchet MS", sans-serif';
export const RAR = ['#d9d4c5', '#86b6ff', '#ffd65a', '#ff8a4c'];
const iso = (x, y) => [(x - y) * 32, (x + y) * 16];
const DROWNED = { body: 'human', col: ['#7fd0d6', '#2f7f8c', '#d8fbf6'], skin: '#a9ece6', head: null, weapon: 'cleaver' };
const looks = new Map(); const look = m => { let l = looks.get(m.type); if (!l) looks.set(m.type, l = lookOf(m.type, m.def)); return l; };

export class Renderer {
  constructor(canvas) {
    this.cv = canvas; this.c = canvas.getContext('2d', { alpha: false }); this.lm = document.createElement('canvas'); this.lc = this.lm.getContext('2d');
    this.parts = []; this.nums = []; this.rings = []; this.decals = []; this.corpses = []; this.cam = { x: 0, y: 0 }; this.shake = 0; this.t = 0; this.chunks = new Map(); this.slow = 0; this.dprCap = 2; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.glow = this.makeGlow(); this.resize();
  }
  makeGlow() { const g = document.createElement('canvas'); g.width = g.height = 128; const c = g.getContext('2d'), r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.45, 'rgba(0,0,0,.72)'); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); return g; }
  halo(col) { this.halos ||= {}; if (this.halos[col]) return this.halos[col]; const g = document.createElement('canvas'); g.width = g.height = 64; const c = g.getContext('2d'), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, col); r.addColorStop(1, 'transparent'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); return this.halos[col] = g; }
  resize() {
    const w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight, d = Math.min(this.dprCap, devicePixelRatio || 1); this.W = w; this.H = h; this.d = d; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d);
    this.s = Math.max(.82, Math.min(1.5, Math.sqrt(w * h) / 640)); this.lm.width = Math.ceil(w / 5); this.lm.height = Math.ceil(h / 5);
  }
  toWorld(px, py) { const X = (px - this.W / 2) / this.s + this.cam.x, Y = (py - this.H / 2) / this.s + this.cam.y; return { x: (X / 32 + Y / 16) / 2, y: (Y / 16 - X / 32) / 2 }; }
  toScreen(x, y, up = 0) { const [X, Y] = iso(x, y); return [(X - this.cam.x) * this.s + this.W / 2, (Y - up - this.cam.y) * this.s + this.H / 2]; }
  reset() { this.chunks.clear(); this.parts = []; this.rings = []; this.decals = []; this.corpses = []; this.nums = []; this.snap = true; }
  chunk(z, cx, cy) {
    const k = cx + ',' + cy; let s = this.chunks.get(k); if (s) { this.chunks.delete(k); this.chunks.set(k, s); return s; }
    const q = 1.25, cv = document.createElement('canvas'), w = CH * 64 + 8, h = CH * 32 + 8; cv.width = w * q; cv.height = h * q; const c = cv.getContext('2d'); c.scale(q, q); c.translate(CH * 32 + 4 - (cx - cy) * CH * 32, 4 - (cx + cy) * CH * 16); let any = false; const base = z.base || z.t;
    for (let y = cy * CH; y < (cy + 1) * CH; y++) for (let x = cx * CH; x < (cx + 1) * CH; x++) { const v = z.at(x, y); if (v !== FLOOR && v !== POOL) continue; any = true; const pool = v === POOL && !z.propAt.has(x + y * z.w), n = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 8; drawFloorTile(c, z.def.set, x, y, n % 997, pool, pool ? (z.at(x - 1, y) === FLOOR ? 1 : 0) | (z.at(x, y - 1) === FLOOR ? 2 : 0) : 0); }
    s = any ? { cv, w, h, x: (cx - cy) * CH * 32 - CH * 32 - 4, y: (cx + cy) * CH * 16 - 4 } : { none: true }; this.chunks.set(k, s); if (this.chunks.size > 34) this.chunks.delete(this.chunks.keys().next().value); return s;
  }
  // ---------- effects ----------
  burst(x, y, col, n = 8, sp = 2.4, z = 14, size = 2.6) { if (this.calm) n = Math.ceil(n / 3); for (let i = 0; i < n && this.parts.length < 380; i++) { const a = Math.random() * 6.28, v = sp * (.3 + Math.random()); this.parts.push({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 30 + Math.random() * 70, t: .35 + Math.random() * .35, l: .7, col, size: size * (.6 + Math.random() * .7) }); } }
  handle(f, w) {
    const near = f.x === undefined || Math.hypot(f.x - w.me.x, f.y - w.me.y) < 18; if (!near) return; const col = EL[f.el] || EL.phys;
    if (f.t === 'num') {
      if (!f.me) { const same = this.nums.find(n => n.id === f.id && !f.crit && !n.crit && n.t < .16); if (same) { same.v += f.v; same.t = 0; } else this.nums.push({ ...f, t: 0, dx: (Math.random() - .5) * 26, col }); if (f.v) this.burst(f.x, f.y, col, f.crit ? 7 : 3, 2, 18); } else this.nums.push({ ...f, t: 0, dx: (Math.random() - .5) * 20, col: '#ff6a55' }); if (this.nums.length > 60) this.nums.shift();
    } else if (f.t === 'slash') this.rings.push({ k: 'slash', ...f, l: .2, tt: 0, col }); else if (f.t === 'ring') { this.rings.push({ k: 'ring', ...f, l: f.slow ? .38 : .26, tt: 0, col }); if (f.heavy) { this.burst(f.x, f.y, '#cfc4ad', 14, f.r * 1.6, 2, 3.2); this.decal(f.x, f.y, f.r * .7); if (Math.hypot(f.x - w.me.x, f.y - w.me.y) < 5) this.shake = Math.max(this.shake, .25); } }
    else if (f.t === 'boom') { this.rings.push({ k: 'boom', ...f, l: .32, tt: 0, col }); this.burst(f.x, f.y, col, 14, f.r * 1.7, 6, 3.4); this.decal(f.x, f.y, f.r * .7); }
    else if (f.t === 'pop') { this.rings.push({ k: 'boom', ...f, l: .2, tt: 0, col }); this.burst(f.x, f.y, col, 5, 2.4, 20); } else if (f.t === 'bolt') { this.rings.push({ k: 'bolt', ...f, l: .22, tt: 0, col, seed: Math.random() }); for (const p of f.pts.slice(1)) this.burst(p[0], p[1], col, 4, 2, 20); }
    else if (f.t === 'streak') { this.rings.push({ k: 'streak', ...f, l: .22, tt: 0, col }); for (let i = 1; i < f.len; i += 1.4) this.burst(f.x + Math.cos(f.a) * i, f.y + Math.sin(f.a) * i, col, 2, 2, 4); } else if (f.t === 'barb') this.rings.push({ k: 'barb', ...f, l: .3, tt: 0 });
    else if (f.t === 'trail') { if (f.k === 'blink') { this.burst(f.x, f.y, EL.cold, 14, 2.6, 22); this.burst(f.tx, f.ty, EL.cold, 14, 2.6, 22); } else for (let i = 0; i < 6; i++) this.burst(f.x + (f.tx - f.x) * i / 6, f.y + (f.ty - f.y) * i / 6, '#e8e1d0', 2, 1, 3); }
    else if (f.t === 'die') { const m = f.m, l = look(m); this.corpses.push({ m, l, x: f.x, y: f.y, t: 0 }); this.burst(f.x, f.y, m.def.col[0], m.def.boss ? 60 : 10, m.def.boss ? 5 : 2.6, 18, m.def.boss ? 5 : 3); this.burst(f.x, f.y, m.def.col[2], m.def.boss ? 30 : 4, 2.4, 18); if (m.def.boss) this.shake = 1; if (this.corpses.length > 40) this.corpses.shift(); }
    else if (f.t === 'level') { this.rings.push({ k: 'level', x: f.x, y: f.y, l: 1.1, tt: 0 }); this.burst(f.x, f.y, '#ffe9a8', 40, 3.4, 10, 3.4); } else if (f.t === 'shake') this.shake = Math.max(this.shake, f.v);
  }
  decal(x, y, r) { this.decals.push({ x, y, r, t: 0 }); if (this.decals.length > 24) this.decals.shift(); }
  poly(c, pts) { c.beginPath(); for (let i = 0; i < pts.length; i++) { const [X, Y] = iso(pts[i][0], pts[i][1]); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); }
  oval(c, x, y, r) { const [X, Y] = iso(x, y); c.beginPath(); c.ellipse(X, Y, r * 45.25, r * 22.63, 0, 0, 7); }

  draw(w, dt) {
    const c = this.c, z = w.zone, me = w.me, S = SETS[z.def.set], set = z.def.set; this.t += dt;
    if (this.zone !== z) { this.zone = z; this.reset(); z.propAt = new Set([...z.props.filter(p => ['crate', 'lamp'].includes(p.k) || p.solid), ...z.npcs].map(p => (p.x | 0) + (p.y | 0) * z.w)); }
    this.slow = this.slow * .95 + (dt > .027 ? .05 : 0); if (this.slow > .6 && this.dprCap > 1 && this.t > 4) { this.dprCap = this.dprCap > 1.5 ? 1.5 : 1; this.slow = 0; this.resize(); }
    let [tx, ty] = iso(me.x, me.y); ty -= 18; if (this.snap) { this.cam.x = tx; this.cam.y = ty; this.snap = false; } const k = 1 - Math.exp(-dt * 11); this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k; this.shake = Math.max(0, this.shake - dt * 2.6);
    const sh = this.calm ? 0 : this.shake * 9, ox = (Math.random() - .5) * sh, oy = (Math.random() - .5) * sh, sc = this.s * this.d;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = S.void; c.fillRect(0, 0, this.cv.width, this.cv.height); c.setTransform(sc, 0, 0, sc, this.cv.width / 2 - (this.cam.x + ox) * sc, this.cv.height / 2 - (this.cam.y + oy) * sc);
    const vw = this.W / this.s / 2 + 70, vh = this.H / this.s / 2 + 90, L = this.cam.x - vw, R = this.cam.x + vw, T = this.cam.y - vh, B = this.cam.y + vh, vis = (x, y) => { const X = (x - y) * 32, Y = (x + y) * 16; return X > L && X < R && Y > T && Y < B + 60; };
    // floor
    const n = Math.ceil(z.w / CH); for (let cy = 0; cy < n; cy++) for (let cx = 0; cx < n; cx++) { const X = (cx - cy) * CH * 32, Y = (cx + cy) * CH * 16; if (X + CH * 32 < L || X - CH * 32 > R || Y + CH * 32 < T || Y > B) continue; const s = this.chunk(z, cx, cy); if (!s.none) c.drawImage(s.cv, s.x, s.y, s.w, s.h); }
    for (const d of this.decals) { d.t += dt; c.globalAlpha = Math.max(0, .24 * (1 - d.t / 14)); c.fillStyle = '#0a1015'; this.oval(c, d.x, d.y, d.r); c.fill(); } this.decals = this.decals.filter(d => d.t < 14); c.globalAlpha = 1;
    this.marks(c, w); const list = [];
    // walls in view: walk the visible diamond only
    const x0 = Math.max(0, Math.floor((L / 32 + T / 16) / 2) - 1), x1 = Math.min(z.w - 1, Math.ceil((R / 32 + B / 16) / 2) + 3), y0 = Math.max(0, Math.floor((T / 16 - R / 32) / 2) - 1), y1 = Math.min(z.h - 1, Math.ceil((B / 16 - L / 32) / 2) + 3);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (z.t[x + y * z.w] === WALL && vis(x, y)) list.push({ s: x + y + 1, k: 0, x, y });
    for (const p of z.props) if (vis(p.x, p.y)) list.push({ s: p.x + p.y, k: 1, o: p }); for (const h of z.chests) if (vis(h.x, h.y)) list.push({ s: h.x + h.y, k: 1, o: { k: 'chest', x: h.x, y: h.y, v: (h.open ? 1 : 0) + (h.big ? 2 : 0) } });
    for (const q of z.npcs) list.push({ s: q.x + q.y - (q.k === 'way' ? 3 : 0), k: q.look ? 2 : 1, o: q }); if (z.exit && w.exitOpen()) list.push({ s: z.exit.x + z.exit.y, k: 1, o: { k: 'exit', x: z.exit.x, y: z.exit.y, v: 0 } });
    for (const m of w.mobs.values()) if (!m.dead && vis(m.x, m.y)) list.push({ s: m.x + m.y, k: 3, o: m }); for (const q of this.corpses) { q.t += dt; if (vis(q.x, q.y)) list.push({ s: q.x + q.y - .3, k: 6, o: q }); } this.corpses = this.corpses.filter(q => q.t < .7);
    for (const o of w.decoys()) if (vis(o.x, o.y)) list.push({ s: o.x + o.y, k: 8, o }); for (const p of w.inZone()) if (vis(p.x, p.y)) list.push({ s: p.x + p.y, k: 4, o: p }); list.push({ s: me.x + me.y, k: 4, o: me, self: true }); for (const g of w.ground) if (vis(g.x, g.y)) list.push({ s: g.x + g.y - .2, k: 5, o: g }); for (const s of w.shots) if (vis(s.x, s.y)) list.push({ s: s.x + s.y + .2, k: 7, o: s });
    list.sort((a, b) => a.s - b.s); const ms = me.x + me.y;
    for (const e of list) {
      const o = e.o;
      if (e.k === 0) { const s = wallSprite(set, (e.x * 7 + e.y * 13) % 6), X = (e.x - e.y) * 32, Y = (e.x + e.y) * 16, over = e.s > ms && e.s < ms + 5.5 && Math.abs((e.x - e.y) - (me.x - me.y)) < 2.4; if (over) c.globalAlpha = .34; c.drawImage(s.cv, X - s.ox, Y - s.H - 1, s.w, s.h); if (over) c.globalAlpha = 1; }
      else if (e.k === 1) { const s = prop(o.k, o.v || 0), [X, Y] = iso(o.x, o.y), tall = ['mast', 'pillar'].includes(o.k) && e.s > ms && e.s < ms + 5 && Math.abs((o.x - o.y) - (me.x - me.y)) < 1.6; if (tall) c.globalAlpha = .4; c.drawImage(s.cv, X - s.ox, Y - s.oy, s.w, s.h); c.globalAlpha = 1; }
      else if (e.k === 2) this.body(c, 'npc' + o.k, npcLook(o), o.x, o.y, Math.floor(this.t * 1.2) % 2 ? 0 : 0, false, o.k === 'trader', 1);
      else if (e.k === 3) this.mob(c, o, w); else if (e.k === 4) this.player(c, o, e.self, w);
      else if (e.k === 5) this.loot(c, o, w); else if (e.k === 6) { const m = o.m, b = (m.def.big || 1) * (m.rar === 2 ? 1.22 : 1); c.globalAlpha = 1 - o.t / .7; this.body(c, m.type + (m.rar === 2 ? 'R' : ''), o.l, o.x, o.y, 0, false, m.left, b, 'hit', 0, o.t / .7); c.globalAlpha = 1; }
      else if (e.k === 8) { const bob = Math.sin(this.t * 4 + o.x) * 1.5, end = o.t < 2 ? .35 + .3 * Math.abs(Math.sin(o.t * 6)) : .8; c.globalAlpha = end; this.body(c, 'drowned', DROWNED, o.x, o.y, o.swing > 0 ? 8 + Math.min(5, Math.floor((.35 - o.swing) / .35 * 6)) : o.moving ? Math.floor(o.walk * 4) % 8 : 0, false, o.left, .92, null, 2 + bob); c.globalAlpha = 1; }
      else this.shot(c, o);
    }
    this.rain(c, w); this.light(c, w, z, S, sc); this.glowPass(c, w, dt); this.labels(c, w, dt);
  }
  body(c, key, l, x, y, frame, back, left, big, tint, up = 0, fall = 0) { const [X, Y] = iso(x, y), s = sprite(key, l, frame, back, tint, big); c.fillStyle = 'rgba(8,14,20,.34)'; c.beginPath(); c.ellipse(X, Y, 13 * big, 6.4 * big, 0, 0, 7); c.fill(); c.save(); c.translate(X, Y - up); if (left) c.scale(-1, 1); if (fall) { c.rotate(-fall * 1.2); c.scale(1, 1 - fall * .4); } c.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h); c.restore(); }
  mob(c, m, w) {
    const l = look(m), big = (m.def.big || 1) * (m.rar === 2 ? 1.22 : 1), fly = m.def.fly || m.type === 'gull'; let f = m.st === 1 ? Math.floor(m.walk * 1.5 * 4) % 8 : fly || m.def.body === 'eel' ? Math.floor(this.t * 7 + m.id) % 8 : 0; if (m.swing) f = 8 + Math.min(5, Math.floor(m.swing.t / m.swing.dur * 5)); else if (m.st === 2) f = 9 + Math.floor(this.t * 6) % 3;
    const tint = m.flash > 0 ? 'hit' : m.chill > 0 ? 'cold' : m.ign > 0 ? 'fire' : m.rar === 2 ? 'rare' : m.rar === 1 ? 'champ' : null; if (m.rar === 2 || m.def.boss) { const [X, Y] = iso(m.x, m.y); c.globalAlpha = .55; c.strokeStyle = m.def.boss ? '#ff6a55' : '#ffd65a'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, 18 * big, 9 * big, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
    this.body(c, m.type + (m.rar === 2 ? 'R' : ''), l, m.x, m.y, f, false, m.left, big, tint);
    if (m.hp < 1 && !m.def.boss) { const [X, Y] = iso(m.x, m.y), y = Y - 60 * big, wd = m.rar === 2 ? 42 : 28; c.fillStyle = '#0c1418cc'; c.fillRect(X - wd / 2 - 1, y - 1, wd + 2, 5); c.fillStyle = m.rar === 2 ? '#ffd65a' : m.rar ? '#86b6ff' : '#e5533f'; c.fillRect(X - wd / 2, y, wd * m.hp, 3); }
  }
  player(c, p, self, w) {
    const cls = self ? w.ch.cls : p.cls, base = self ? w.ch.gear.weapon?.base : p.wep, d = p.dash; if (d?.hide) return; const l = playerLook(cls, CLASSES[cls].look, base), fx = Math.cos(p.face) - Math.sin(p.face), fy = Math.cos(p.face) + Math.sin(p.face), a = p.act; let f = p.moving ? Math.floor(p.walk * 4) % 8 : 0;
    if (a && !a.recall) f = 8 + Math.min(5, Math.floor((1 - Math.max(0, a.t) / a.dur) * 6)); const up = d?.leap ? Math.sin(Math.min(1, d.t / d.dur) * Math.PI) * 54 : 0; if (p.dead) { c.globalAlpha = .8; this.body(c, cls + base, l, p.x, p.y, 0, false, fx < 0, 1, null, 0, .95); c.globalAlpha = 1; return; }
    if (self) { const [X, Y] = iso(p.x, p.y); c.strokeStyle = 'rgba(174,243,238,.55)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, Y, 15, 7.5, 0, 0, 7); c.stroke(); if (a?.recall) { const k = 1 - a.t / a.dur; c.strokeStyle = '#aef3ee'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, 24, 12, 0, 0, k * 6.28); c.stroke(); } }
    if (d && !d.leap) { c.globalAlpha = .3; this.body(c, cls + base, l, p.x - (d.tx - d.sx) * .16, p.y - (d.ty - d.sy) * .16, f, fy < -.3, fx < 0, 1); c.globalAlpha = 1; }
    this.body(c, cls + base, l, p.x, p.y, f, fy < -.3, fx < 0, 1, self && p.hurt > .12 ? 'hit' : null, up); const ward = self ? p.ward > 1 : 0; if (ward) { const [X, Y] = iso(p.x, p.y); c.globalAlpha = .12 + .22 * p.ward / w.st.maxWard; c.strokeStyle = '#bfe3ff'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y - 24, 19, 30, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
  }
  shot(c, s) { if (s.kind === 'wave') return this.wave(c, s); const [X, Y0] = iso(s.x, s.y), Y = Y0 - 20, vx = (s.vx - s.vy) * 32, vy = (s.vx + s.vy) * 16, a = Math.atan2(vy, vx); c.fillStyle = 'rgba(8,14,20,.28)'; c.beginPath(); c.ellipse(X, Y0, 6, 3, 0, 0, 7); c.fill(); c.save(); c.translate(X, Y); c.rotate(a); if (s.kind === 'harpoon') { c.strokeStyle = '#141a1f'; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, 0); c.lineTo(9, 0); c.stroke(); c.strokeStyle = EL[s.el]; c.lineWidth = 2; c.stroke(); c.fillStyle = '#dfe7e8'; c.beginPath(); c.moveTo(15, 0); c.lineTo(6, -4); c.lineTo(6, 4); c.fill(); } else { const col = EL[s.el]; c.fillStyle = col; c.beginPath(); c.moveTo(8, 0); c.quadraticCurveTo(4, -7, -4, -5); c.lineTo(-19, 0); c.lineTo(-4, 5); c.quadraticCurveTo(4, 7, 8, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(1, 0, 3, 0, 7); c.fill(); if (s.foe) { c.strokeStyle = '#a3203b'; c.lineWidth = 1.6; c.beginPath(); c.arc(1, 0, 6.6, 0, 7); c.stroke(); } } c.restore(); }
  wave(c, s) {
    const a = Math.atan2(s.vy, s.vx), px = -Math.sin(a), py = Math.cos(a), fx = Math.cos(a), fy = Math.sin(a), k = Math.min(1, s.life * 4), h = 34 * k, n = 9, top = [], low = [], back = [];
    for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, b = -u * u * .55, q = 1 - u * u * .75, [X, Y] = iso(s.x + px * u * s.r * 1.25 + fx * b, s.y + py * u * s.r * 1.25 + fy * b), [X2, Y2] = iso(s.x + px * u * s.r * 1.2 + fx * (b - .7), s.y + py * u * s.r * 1.2 + fy * (b - .7)); low.push([X, Y]); top.push([X, Y - h * q - Math.sin(this.t * 14 + i) * 2]); back.push([X2, Y2]); }
    const path = (A, B) => { c.beginPath(); A.forEach(([X, Y], i) => i ? c.lineTo(X, Y) : c.moveTo(X, Y)); for (const [X, Y] of B.slice().reverse()) c.lineTo(X, Y); c.closePath(); };
    c.globalAlpha = .75; path(back, top); c.fillStyle = '#2c7f96'; c.fill(); c.globalAlpha = .85; path(top, low); c.fillStyle = '#58b8cf'; c.fill(); c.globalAlpha = 1; c.strokeStyle = '#effcff'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); top.forEach(([X, Y], i) => i ? c.lineTo(X, Y) : c.moveTo(X, Y)); c.stroke();
  }
  marks(c, w) {
    for (const q of w.traps) { const [X, Y] = iso(q.x, q.y), k = Math.min(1, q.t * 5); c.globalAlpha = q.own ? .9 : .6; c.strokeStyle = '#141a1f'; c.fillStyle = '#8b9aa0'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, Y, 13, 6.5, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#e8eeee'; for (let i = 0; i < 6; i++) { const b = i / 6 * 6.28, x = X + Math.cos(b) * 12, y = Y + Math.sin(b) * 6; c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x, y - 11 * k); c.lineTo(x + 3, y); c.closePath(); c.fill(); c.stroke(); } c.globalAlpha = 1; }
    for (const f of w.fields) { const k = Math.min(1, f.t * 4, (f.dur - f.t) * 4), [X, Y] = iso(f.x, f.y); c.globalAlpha = .3 * k; c.fillStyle = EL[f.el]; this.oval(c, f.x, f.y, f.r); c.fill(); c.globalAlpha = .75 * k; c.strokeStyle = EL[f.el]; c.lineWidth = 2.4; if (f.k === 'vortex') for (let i = 0; i < 3; i++) { const r = f.r * (1 - ((this.t * .7 + i / 3) % 1)); c.beginPath(); c.ellipse(X, Y, r * 45, r * 22.6, 0, this.t * 4 + i * 2, this.t * 4 + i * 2 + 4.2); c.stroke(); } else { this.oval(c, f.x, f.y, f.r); c.stroke(); } c.globalAlpha = 1; }
    for (const m of w.marks) { const k = m.t / m.dur;
      if (m.k === 'keg') { const [X, Y] = iso(m.sx + (m.x - m.sx) * Math.min(1, k * 1.8), m.sy + (m.y - m.sy) * Math.min(1, k * 1.8)), up = Math.sin(Math.min(1, k * 1.8) * Math.PI) * 60, s = prop('crate', 1); c.globalAlpha = .3; c.strokeStyle = '#ff8a4c'; c.lineWidth = 2; this.oval(c, m.x, m.y, m.r); c.stroke(); c.globalAlpha = 1; c.drawImage(s.cv, X - s.ox * .7, Y - up - s.oy * .7, s.w * .7, s.h * .7); if (Math.floor(k * 14) % 2) { c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(X, Y - up - 20, 4, 0, 7); c.fill(); } continue; }
      const path = q => { if (m.k === 'circle') this.oval(c, m.x, m.y, m.r * q); else { const cx = Math.cos(m.a), sy = Math.sin(m.a), h = m.w / 2, l = m.len * q; this.poly(c, [[m.x - sy * h, m.y + cx * h], [m.x + cx * l - sy * h, m.y + sy * l + cx * h], [m.x + cx * l + sy * h, m.y + sy * l - cx * h], [m.x + sy * h, m.y - cx * h]]); } };
      c.fillStyle = 'rgba(229,63,63,.2)'; path(1); c.fill(); c.strokeStyle = '#ff5a4a'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,90,74,.38)'; path(k); c.fill(); }
  }
  loot(c, g, w) {
    const k = Math.min(1, g.t / .35), [X, Y0] = iso(g.fx + (g.x - g.fx) * k, g.fy + (g.y - g.fy) * k), Y = Y0 - Math.sin(k * Math.PI) * 34, r = g.k === 'item' ? g.item.rar : 0; if (g.k === 'item' && g.item.rar < w.ch.filter) c.globalAlpha = .35;
    if (r >= 2 || g.k === 'rune') { const gr = c.createLinearGradient(0, Y - 110, 0, Y); gr.addColorStop(0, 'transparent'); gr.addColorStop(1, g.k === 'rune' ? '#9ff0b8aa' : RAR[r] + 'aa'); c.fillStyle = gr; c.fillRect(X - 3, Y - 110, 6, 110); }
    c.fillStyle = '#0008'; c.beginPath(); c.ellipse(X, Y0 + 1, 8, 4, 0, 0, 7); c.fill(); c.strokeStyle = '#141a1f'; c.lineWidth = 1.4;
    if (g.k === 'salt') { c.fillStyle = '#f6f2e8'; for (const [x, y] of [[-4, -2], [3, -3], [0, -6]]) { c.fillRect(X + x - 2.5, Y + y - 2.5, 5, 5); c.strokeRect(X + x - 2.5, Y + y - 2.5, 5, 5); } } else if (g.k === 'cur') { c.fillStyle = { chaos: '#33313f', making: '#fff', growth: '#8cc48a', lye: '#c9d4a3', turning: '#8fe0dc', churn: '#e0a58f' }[g.id]; c.beginPath(); c.arc(X, Y - 5, 5, 0, 7); c.fill(); c.stroke(); } else if (g.k === 'rune') { c.fillStyle = '#9ff0b8'; c.beginPath(); c.moveTo(X, Y - 15); c.lineTo(X + 6, Y - 7); c.lineTo(X, Y); c.lineTo(X - 6, Y - 7); c.closePath(); c.fill(); c.stroke(); } else { c.fillStyle = RAR[r]; c.beginPath(); c.moveTo(X - 8, Y - 1); c.lineTo(X - 5, Y - 9); c.lineTo(X + 5, Y - 9); c.lineTo(X + 8, Y - 1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#141a1f'; c.fillRect(X - 5, Y - 6, 10, 1.6); } c.globalAlpha = 1;
  }
  rain(c, w) { for (const r of this.rings) if (r.k === 'barb') { const [X, Y] = iso(r.x, r.y), k = r.tt / r.l, y = Y - 150 * (1 - Math.min(1, k * 1.7)); c.strokeStyle = '#141a1f'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(X + 6, y - 24); c.lineTo(X, y); c.stroke(); c.strokeStyle = '#efe7d3'; c.lineWidth = 1.8; c.stroke(); } }
  light(c, w, z, S, sc) {
    const l = this.lc, W = this.lm.width, H = this.lm.height, a = Math.min(.86, S.amb[3] + (z.def.eff?.dark ? .22 : 0)); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, W, H); l.fillStyle = `rgba(${S.amb[0]},${S.amb[1]},${S.amb[2]},${a})`; l.fillRect(0, 0, W, H); l.globalCompositeOperation = 'destination-out';
    const put = (x, y, r, k = 1) => { const [X, Y] = this.toScreen(x, y, 14), R = r * 45 * this.s / 5; if (X < -r * 60 || X > this.W + r * 60 || Y < -r * 60 || Y > this.H + r * 60) return; l.globalAlpha = k; l.drawImage(this.glow, X / 5 - R, Y / 5 - R * .62, R * 2, R * 1.24); };
    put(w.me.x, w.me.y, z.def.eff?.dark ? 5 : 7.4); for (const p of w.inZone()) put(p.x, p.y, 5.4, .9); for (const q of z.lights) put(q.x, q.y, q.r * (1 + Math.sin(this.t * 5 + q.x) * .03), .9); for (const s of w.shots) put(s.x, s.y, 1.7, .6); for (const f of w.fields) put(f.x, f.y, f.r * 1.4, .5); for (const m of w.mobs.values()) if (!m.dead && (m.def.boss || ['wisp', 'fry', 'jelly', 'angler', 'prism'].includes(m.type))) put(m.x, m.y, m.def.boss ? 4 : 2, .6); if (z.exit && w.exitOpen()) put(z.exit.x, z.exit.y, 4, .9); for (const r of this.rings) if (r.x !== undefined) put(r.x, r.y, (r.r || 1) * 1.5, .7 * (1 - r.tt / r.l)); l.globalAlpha = 1;
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(this.lm, 0, 0, this.cv.width, this.cv.height); c.setTransform(sc, 0, 0, sc, this.cv.width / 2 - this.cam.x * sc, this.cv.height / 2 - this.cam.y * sc);
  }
  glowPass(c, w, dt) {
    c.globalCompositeOperation = 'lighter'; const g = (x, y, r, col, a, up = 16) => { const [X, Y] = iso(x, y); c.globalAlpha = a; c.drawImage(this.halo(col), X - r, Y - up - r, r * 2, r * 2); }; for (const s of w.shots) g(s.x, s.y, s.foe ? 20 : 24, EL[s.el], .5, 20); for (const l of w.zone.lights) if (Math.abs(l.x - w.me.x) + Math.abs(l.y - w.me.y) < 26) g(l.x, l.y, 40, l.k === 'glow' ? '#7dffc0' : l.k === 'pearl' ? '#c9d4ff' : l.k === 'shard' ? '#ff9be0' : '#ffb35c', .3 + Math.sin(this.t * 6 + l.x * 3) * .05, l.k === 'lamp' ? 38 : 8); for (const m of w.mobs.values()) if (!m.dead && m.type === 'wisp') g(m.x, m.y, 28, m.def.col[0], .35, 24); c.globalAlpha = 1;
    for (const r of this.rings) { r.tt += dt; const k = Math.min(1, r.tt / r.l), f = 1 - k; if (r.k === 'barb') continue; c.strokeStyle = r.col || '#fff'; c.globalAlpha = f;
      if (r.k === 'ring') { c.lineWidth = r.heavy ? 7 * f + 2 : 5; this.oval(c, r.x, r.y, r.r * (.25 + .75 * k)); c.stroke(); c.globalAlpha = f * .25; c.fillStyle = r.col; c.fill(); }
      else if (r.k === 'boom') { c.fillStyle = r.col; c.globalAlpha = f * .6; this.oval(c, r.x, r.y, r.r * (.5 + .5 * k)); c.fill(); g(r.x, r.y, r.r * 46 * (.6 + k * .5), r.col, f * .8, 10); c.lineWidth = 3; c.stroke(); }
      else if (r.k === 'slash') { const a0 = r.a - r.arc, n = 12; c.fillStyle = r.col; c.globalAlpha = f * .7; c.beginPath(); const lim = .35 + .65 * Math.min(1, k * 1.8); for (let i = 0; i <= n; i++) { const a = a0 + r.arc * 2 * lim * i / n, [X, Y] = iso(r.x + Math.cos(a) * r.r, r.y + Math.sin(a) * r.r); i ? c.lineTo(X, Y - 14) : c.moveTo(X, Y - 14); } for (let i = n; i >= 0; i--) { const a = a0 + r.arc * 2 * lim * i / n, q = r.r * (1 - .42 * Math.sin(i / n * Math.PI)), [X, Y] = iso(r.x + Math.cos(a) * q, r.y + Math.sin(a) * q); c.lineTo(X, Y - 14); } c.closePath(); c.fill(); }
      else if (r.k === 'bolt') { for (const [wd, col] of [[7, r.col], [2.4, '#fff']]) { c.strokeStyle = col; c.lineWidth = wd * f + 1; c.beginPath(); r.pts.forEach((p, i) => { const [X, Y0] = iso(p[0], p[1]), Y = Y0 - 22; if (!i) return c.moveTo(X, Y); const [A, B0] = iso(r.pts[i - 1][0], r.pts[i - 1][1]), B = B0 - 22; for (let j = 1; j < 5; j++) c.lineTo(A + (X - A) * j / 5 + Math.sin(j * 9 + i * 5 + r.seed * 50) * 9, B + (Y - B) * j / 5 + Math.cos(j * 7 + i * 3 + r.seed * 50) * 7); c.lineTo(X, Y); }); c.stroke(); } }
      else if (r.k === 'streak') { const cx = Math.cos(r.a), sy = Math.sin(r.a), h = r.w / 2 * f; c.fillStyle = r.col; this.poly(c, [[r.x - sy * h, r.y + cx * h], [r.x + cx * r.len - sy * h, r.y + sy * r.len + cx * h], [r.x + cx * r.len + sy * h, r.y + sy * r.len - cx * h], [r.x + sy * h, r.y - cx * h]]); c.fill(); }
      else if (r.k === 'level') { const [X, Y] = iso(r.x, r.y), gr = c.createLinearGradient(0, Y - 220, 0, Y); gr.addColorStop(0, 'transparent'); gr.addColorStop(1, '#ffe9a8'); c.fillStyle = gr; c.globalAlpha = f * .8; c.fillRect(X - 26 * f, Y - 220, 52 * f, 220); } }
    this.rings = this.rings.filter(r => r.tt < r.l); c.globalCompositeOperation = 'source-over';
    for (const p of this.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= 260 * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz *= -.3; p.vx *= .5; p.vy *= .5; } const [X, Y] = iso(p.x, p.y); c.globalAlpha = Math.min(1, p.t * 4); c.fillStyle = p.col; c.fillRect(X - p.size / 2, Y - p.z - p.size / 2, p.size, p.size); } this.parts = this.parts.filter(p => p.t > 0); c.globalAlpha = 1;
  }
  text(c, s, X, Y, size, col, w = 700) { c.font = `${w} ${size}px ${FONT}`; c.lineWidth = 3.4; c.strokeStyle = '#0b1318d9'; c.lineJoin = 'round'; c.strokeText(s, X, Y); c.fillStyle = col; c.fillText(s, X, Y); }
  labels(c, w, dt) {
    c.textAlign = 'center'; const inv = 1 / this.s, u = v => v * Math.max(.9, inv);
    for (const g of w.ground) { if (g.t < .35 || g.k === 'salt') continue; const it = g.item; if (it && (it.rar < 1 || it.rar < w.ch.filter)) continue; const [X, Y] = iso(g.x, g.y); this.text(c, it ? itemName(it) : g.k === 'cur' ? CURRENCY[g.id].name : 'Rune', X, Y - 17, u(12), it ? RAR[it.rar] : g.k === 'rune' ? '#9ff0b8' : '#c9ece8', 600); }
    for (const p of w.inZone()) { const [X, Y] = iso(p.x, p.y); this.text(c, p.name, X, Y - 66, u(13), p.dead ? '#ff6a55' : '#bdf0ea'); c.fillStyle = '#0c1418cc'; c.fillRect(X - 17, Y - 62, 34, 5); c.fillStyle = '#e5533f'; c.fillRect(X - 16, Y - 61, 32 * p.life, 3); }
    for (const n of w.zone.npcs) { const [X, Y] = iso(n.x, n.y); this.text(c, n.name, X, Y - (n.k === 'way' ? 18 : 62), u(13), '#ffe2a3'); } for (const m of w.mobs.values()) if (!m.dead && m.rar === 2 && m.awake) { const [X, Y] = iso(m.x, m.y); this.text(c, m.nm, X, Y - 72 * (m.def.big || 1) - 6, u(13), '#ffd65a'); }
    for (const n of this.nums) { n.t += dt; const [X, Y] = iso(n.x, n.y), k = n.t / .8, sz = u(n.me ? 15 : n.crit ? 22 : 14) * (n.crit ? 1 + Math.max(0, .5 - n.t * 4) : 1); c.globalAlpha = Math.min(1, (1 - k) * 2.5); this.text(c, typeof n.v === 'number' && n.v >= 1e4 ? (n.v / 1000).toFixed(1) + 'k' : String(n.v), X + n.dx, Y - 48 - k * 34, sz, n.crit ? '#ffe14d' : n.me ? n.col : '#fff'); } this.nums = this.nums.filter(n => n.t < .8); c.globalAlpha = 1;
  }
}
