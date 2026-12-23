// Turns keys, mouse and touch into the same few intents: move, aim, hold skill n.
import { hidden } from '../core/habits.js';
import { UI } from './icons.js';
import { Pad } from './pad.js';
export class Input {
  constructor(game) {
    this.g = game; this.keys = new Set(); this.mouse = { x: innerWidth / 2, y: innerHeight / 2 }; this.held = new Map(); this.stick = null; this.pad = new Pad(this); this.touch = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('touch', this.touch);
    addEventListener('keydown', e => this.key(e)); addEventListener('keyup', e => { if (this.g.ui?.open === 'fish') this.g.ui.fishing.release(); if (this.g.ui?.open === 'arcade') this.g.ui.arcade?.release(); this.keys.delete(e.code); this.release('k' + e.code); }); addEventListener('blur', () => { this.keys.clear(); this.held.clear(); });
    const cv = game.canvas; cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('pointerdown', e => { game.wake(); this.pad.set(false); if (e.pointerType === 'touch') this.setTouch(true); else this.setTouch(false); if (e.pointerType === 'touch') { if (!this.stick) { this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: performance.now() }; cv.setPointerCapture(e.pointerId); this.drawStick(); } return; } this.mouse = { x: e.clientX, y: e.clientY }; if (e.button === 0 && game.tapWorld(e.clientX, e.clientY)) return; this.held.set('m' + e.button, { slot: e.button === 2 ? 1 : 0 }); });
    cv.addEventListener('pointermove', e => { if (this.stick?.id === e.pointerId) { const s = this.stick; let dx = e.clientX - s.x, dy = e.clientY - s.y; const l = Math.hypot(dx, dy), m = 52; if (l > m) { s.x += dx * (1 - m / l) * .6; s.y += dy * (1 - m / l) * .6; dx *= m / l; dy *= m / l; } s.dx = dx / m; s.dy = dy / m; s.far = Math.max(s.far || 0, l); this.drawStick(); } else if (e.pointerType !== 'touch') { this.mouse = { x: e.clientX, y: e.clientY }; if (Math.hypot(e.movementX, e.movementY) > 3) this.pad.set(false); } });
    const up = e => { this.release('m' + e.button); if (this.stick?.id === e.pointerId) { const s = this.stick; this.stick = null; this.drawStick(); if ((s.far || 0) < 10 && performance.now() - s.t < 260) game.tapWorld(e.clientX, e.clientY); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  setTouch(v) { if (v !== this.touch) { this.touch = v; document.body.classList.toggle('touch', v); } }
  release(k) { this.held.delete(k); }
  drawStick() { const el = document.getElementById('stick'), s = this.stick; el.classList.toggle('on', !!s); if (s) { el.style.transform = `translate(${s.x}px,${s.y}px)`; el.firstElementChild.style.transform = `translate(${s.dx * 40}px,${s.dy * 40}px)`; } }
  key(e) {
    { const b = this.g.ui?.band; if (b?.playing && !e.ctrlKey && !e.metaKey && !e.altKey) { const l = { ArrowLeft: 0, KeyA: 0, KeyJ: 0, Digit1: 0, ArrowDown: 1, ArrowUp: 1, KeyS: 1, KeyW: 1, KeyK: 1, Digit2: 1, Space: 1, ArrowRight: 2, KeyD: 2, KeyL: 2, Digit3: 2 }[e.code]; if (l !== undefined) { e.preventDefault(); if (!e.repeat) { this.g.wake(); b.tap(l); } return; } } }
    { const a = this.g.ui?.arcade; if (a?.playing && !e.ctrlKey && !e.metaKey && !e.altKey) { const d = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }[e.code]; if (d) { e.preventDefault(); return a.aim(d); } if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') { e.preventDefault(); if (!e.repeat) { this.g.wake(); a.keyed = true; a.press(); } return; } } }
    if (e.target.closest?.('input,textarea')) { if (e.code === 'Escape') e.target.blur(); return; } const g = this.g; if (e.ctrlKey || e.metaKey || e.altKey) return; if (!g.world) return; const c = e.code; if (g.ui.open === 'fish' && (c === 'Space' || c === 'KeyE' || c === 'Enter')) { e.preventDefault(); if (!e.repeat) { g.wake(); g.ui.fishing.press(); } return; }
    const act = { KeyI: 'gear', KeyC: 'gear', KeyK: 'skills', KeyP: 'tree', KeyM: 'map', Escape: 'esc', Enter: 'chat', KeyE: 'use', KeyT: 'home', KeyF: 'f0', KeyV: 'ping', KeyG: 'f1', KeyR: 'f1' }[c]; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(c) && !g.ui.open) e.preventDefault();
    if (act && !e.repeat) { g.wake(); if (act === 'ping') { const p = g.r.toWorld(this.mouse.x, this.mouse.y); g.world.ping(p.x, p.y); } else if (act === 'f0') g.world.drink(0); else if (act === 'f1') g.world.drink(1); else if (act === 'use') g.use(); else if (act === 'home') g.world.recall(); else if (act === 'chat') { e.preventDefault(); g.ui.chat(); } else if (act === 'esc') g.ui.open ? g.ui.close() : g.ui.show('menu'); else g.ui.toggle(act); return; }
    this.pad.set(false); this.keys.add(c); const slot = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Space: 4, KeyQ: 2, KeyX: 5 }[c]; if (slot !== undefined && !e.repeat && !g.ui.open) this.held.set('k' + c, { slot });
  }
  // skill buttons: tap to auto-aim, drag to aim yourself
  bindSkill(el, slot) {
    el.addEventListener('pointerdown', e => { e.preventDefault(); this.g.wake(); if (e.pointerType === 'touch') this.setTouch(true); el.setPointerCapture(e.pointerId); this.held.set('b' + slot, { slot, btn: true, x: e.clientX, y: e.clientY, ax: 0, ay: 0 }); el.classList.add('down'); });
    el.addEventListener('pointermove', e => { const h = this.held.get('b' + slot); if (!h) return; const dx = e.clientX - h.x, dy = e.clientY - h.y, l = Math.hypot(dx, dy); if (l > 18) { h.ax = dx / Math.max(l, 60); h.ay = dy / Math.max(l, 60); } else h.ax = h.ay = 0; });
    const up = () => { this.held.delete('b' + slot); el.classList.remove('down'); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault());
  }
  apply(w, r) {
    const k = this.keys, has = (...a) => a.some(x => k.has(x)); let sx = 0, sy = 0; if (!this.g.ui.typing) { sx = (has('KeyD', 'ArrowRight') ? 1 : 0) - (has('KeyA', 'ArrowLeft') ? 1 : 0); sy = (has('KeyS', 'ArrowDown') ? 1 : 0) - (has('KeyW', 'ArrowUp') ? 1 : 0); } if (this.stick) { sx = this.stick.dx; sy = this.stick.dy; } else if (this.pad.on && this.pad.move.l) { sx = this.pad.move.x; sy = this.pad.move.y; }
    const l = Math.hypot(sx, sy); if (l > .14) { // screen direction to world direction, at full speed whatever the angle
      const wx = sx / 32 + sy / 16, wy = sy / 16 - sx / 32, n = Math.hypot(wx, wy) || 1, m = Math.min(1, l * 1.15); w.me.mx = wx / n * m; w.me.my = wy / n * m; } else w.me.mx = w.me.my = 0;
    const list = [...this.held.values()].sort((a, b) => b.slot - a.slot); for (const h of list) { if (l <= .14 && h.btn && this.stepIn(w, h)) continue; const aim = this.aim(w, r, h); if (w.cast(h.slot, aim.x, aim.y)) break; }
    if (this.pad.on) { const q = this.pad.look; if (q.l && !w.me.act) w.me.face = Math.atan2(q.y / 16 - q.x / 32, q.x / 32 + q.y / 16); } else if (!this.touch && !w.me.act && w.me.mx === 0 && w.me.my === 0) { const p = r.toWorld(this.mouse.x, this.mouse.y); w.me.face = Math.atan2(p.y - w.me.y, p.x - w.me.x); }
  }
  // Holding a close-up attack with nobody in reach walks to the nearest one, so a thumb on one button is enough to fight.
  stepIn(w, h) {
    const me = w.me, sid = w.body.bar[h.slot], n = sid && w.num(sid); if (!n || h.ax || h.ay || me.act || !['arc', 'slam', 'nova'].includes(n.sk.exec)) return false;
    const r = (n.sk.r || 1.6) * (n.area || 1), reach = n.sk.exec === 'slam' ? (n.sk.reach || 1) + r * .5 : r; let best = null, bd = 6; for (const m of w.mobs.values()) if (!m.dead && !hidden(m) && w.time > (m.born || 0)) { const d = Math.hypot(m.x - me.x, m.y - me.y) - (m.def.r || .4); if (d < bd && w.zone.sight(me.x, me.y, m.x, m.y)) { bd = d; best = m; } }
    if (!best || bd < reach * .85) return false; const a = Math.atan2(best.y - me.y, best.x - me.x); if (!w.zone.clear(me.x, me.y, best.x, best.y, .3)) return false; me.mx = Math.cos(a); me.my = Math.sin(a); return true;
  }
  aim(w, r, h) {
    const me = w.me, sid = w.body.bar[h.slot]; if (!h.btn) { const p = r.toWorld(this.mouse.x, this.mouse.y + 14); return p; }
    if (w.snow && h.slot === 0 && !h.ax && !h.ay) { const q = w.snow.aim(); return q ? { x: q.x, y: q.y } : { x: me.x + Math.cos(me.face) * 5, y: me.y + Math.sin(me.face) * 5 }; }
    const range = w.snow && h.slot === 0 ? 8 : w.num(sid || 'swing').sk.range || 6, travel = w.num(sid || 'swing').sk.tags.includes('travel'); if (h.ax || h.ay) { const wx = h.ax / 32 + h.ay / 16, wy = h.ay / 16 - h.ax / 32, n = Math.hypot(wx, wy) || 1, k = Math.min(1, Math.hypot(h.ax, h.ay)) * range; return { x: me.x + wx / n * k, y: me.y + wy / n * k }; }
    if (travel && w.num(sid).sk.exec !== 'leap') { const a = me.mx || me.my ? Math.atan2(me.my, me.mx) : me.face; return { x: me.x + Math.cos(a) * range, y: me.y + Math.sin(a) * range }; }
    let best = null, bd = 11; for (const m of w.mobs.values()) if (!m.dead && !hidden(m)) { const d = Math.hypot(m.x - me.x, m.y - me.y) - (m.rar >= 2 ? .8 : 0); if (d < bd && w.zone.sight(me.x, me.y, m.x, m.y)) { bd = d; best = m; } } return best ? { x: best.x, y: best.y } : { x: me.x + Math.cos(me.face) * range * .7, y: me.y + Math.sin(me.face) * range * .7 };
  }
}
