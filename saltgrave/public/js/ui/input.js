// Turns keys, mouse and touch into the same few intents: move, aim, hold skill n.
import { asKey } from '../core/keys.js'; import { keysHear } from './keys.js'; import { hidden } from '../core/habits.js';
import { UI } from './icons.js'; import { autoOf, handsOf, oneThumb, sips } from '../core/onethumb.js'; import { REST, WHY, mayRoam, ownWay } from '../core/ownway.js'; import { store } from '../save.js';
const GRACE = 380; // a tap while the last blow is still landing is kept this long, in ms
import { Pad } from './pad.js';
// Now and then a browser swallows the click of a tap that comes right after a swipe, taking it for the end of a scroll.
// A finger that came down and went up on the same button meant it, so if no click has come in a moment we press it ourselves.
export function keepTaps(doc = document) {
  let q = null; const of = e => e.target.closest?.('button');
  doc.addEventListener('pointerdown', e => { const b = e.pointerType === 'touch' && of(e); q = b && !b.disabled ? { b, id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp } : null; }, true);
  doc.addEventListener('pointerup', e => { const p = q; if (!p || p.id !== e.pointerId || of(e) !== p.b || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12 || e.timeStamp - p.t > 600) return; setTimeout(() => { if (!p.clicked && q === p && p.b.isConnected && !p.b.disabled) { p.ours = performance.now(); p.b.click(); } }, 110); }, true);
  doc.addEventListener('pointercancel', () => { q = null; }, true);
  doc.addEventListener('click', e => { if (!q || of(e) !== q.b) return; if (e.isTrusted && q.ours && performance.now() - q.ours < 700) { e.stopImmediatePropagation(); e.preventDefault(); q = null; } else q.clicked = true; }, true); // the real one, late: once is enough
}
// Which way out there a push across the glass points.
export const glass = f => Math.atan2(f.y / 16 - f.x / 32, f.x / 32 + f.y / 16);
export class Input {
  constructor(game) {
    keepTaps();
    this.g = game; this.keys = new Set(); this.mouse = { x: innerWidth / 2, y: innerHeight / 2 }; this.held = new Map(); this.stick = null; this.pad = new Pad(this); this.touch = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('touch', this.touch);
    addEventListener('keydown', e => { if (keysHear(this.g.ui, e)) return; if (!this.g.beside?.key(e, true)) this.key(e); }); addEventListener('keyup', e => { if (this.g.beside?.key(e, false)) return; if (this.g.ui?.open === 'fish') this.g.ui.fishing.release(); if (this.g.ui?.open === 'arcade') this.g.ui.arcade?.release(); const c = asKey(e.code); this.keys.delete(c); this.release('k' + c); }); addEventListener('blur', () => { this.g.beside?.blur(); this.keys.clear(); this.held.clear(); });
    const cv = game.canvas; cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('pointerdown', e => { game.wake(); this.pad.set(false); if (e.pointerType === 'touch') this.setTouch(true); else this.setTouch(false); if (e.pointerType === 'touch') { if (game.beside?.grab(e)) return; if (this.stick && !this.pinch) { this.pinch = { id: e.pointerId, x: e.clientX, y: e.clientY, ax: this.stick.px ?? this.stick.x, ay: this.stick.py ?? this.stick.y, was: 0 }; this.pinch.d0 = Math.hypot(this.pinch.x - this.pinch.ax, this.pinch.y - this.pinch.ay); cv.setPointerCapture(e.pointerId); return; } if (!this.stick) { this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: e.timeStamp }; cv.setPointerCapture(e.pointerId); this.drawStick(); } return; } this.mouse = { x: e.clientX, y: e.clientY }; if (e.button === 0 && game.tapWorld(e.clientX, e.clientY)) return; this.held.set('m' + e.button, { slot: e.button === 2 ? 1 : 0 }); });
    cv.addEventListener('pointermove', e => { if (game.beside?.drag(e)) return; if (this.pinch && this.pinched(e)) return; if (this.stick?.id === e.pointerId) { this.stick.px = e.clientX; this.stick.py = e.clientY; const s = this.stick; let dx = e.clientX - s.x, dy = e.clientY - s.y; const l = Math.hypot(dx, dy), m = 52; if (l > m) { s.x += dx * (1 - m / l) * .6; s.y += dy * (1 - m / l) * .6; dx *= m / l; dy *= m / l; } s.dx = dx / m; s.dy = dy / m; s.far = Math.max(s.far || 0, l); this.drawStick(); } else if (e.pointerType !== 'touch') { this.mouse = { x: e.clientX, y: e.clientY }; if (Math.hypot(e.movementX, e.movementY) > 3) this.pad.set(false); } });
    cv.addEventListener('wheel', e => { e.preventDefault(); game.zoomBy(Math.exp(-Math.max(-90, Math.min(90, e.deltaY * (e.deltaMode ? 30 : 1))) * .0012)); }, { passive: false });
    const up = e => { if (game.beside?.drop(e)) return; if (this.pinch && (this.pinch.id === e.pointerId || this.stick?.id === e.pointerId)) { const on = this.pinch.on; this.pinch = null; if (on) { this.stick = null; this.drawStick(); return; } if (this.stick?.id !== e.pointerId) return; } this.release('m' + e.button); if (this.stick?.id === e.pointerId) { const s = this.stick; this.stick = null; this.drawStick(); const quick = e.timeStamp - s.t; if ((s.far || 0) < 10 && quick < 260) { game.tapWorld(e.clientX, e.clientY); game.beside?.tap(0, e.timeStamp); } else if ((autoOf(store.set.auto) || game.beside?.shared || game.world?.ball || game.world?.derby) && s.far > 40 && quick < 210) this.flick = { x: s.dx, y: s.dy, until: performance.now() + GRACE }; } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  /** Two fingers on the open picture. Nothing happens until they have clearly moved apart or together, so a stray thumb changes nothing. */
  pinched(e) {
    const p = this.pinch; if (e.pointerId === p.id) { p.x = e.clientX; p.y = e.clientY; } else if (e.pointerId === this.stick?.id) { p.ax = e.clientX; p.ay = e.clientY; } else return false;
    const d = Math.hypot(p.x - p.ax, p.y - p.ay); if (!p.on && Math.abs(d - p.d0) > 34 && p.d0 > 40) { p.on = true; p.d0 = d; p.from = this.g.zoomNow(); if (this.stick) { this.stick.dx = this.stick.dy = 0; this.drawStick(); } } if (p.on) this.g.zoomBy(d / p.d0, p.from); return !!p.on;
  }
  setTouch(v) { if (v !== this.touch) { this.touch = v; document.body.classList.toggle('touch', v); } }
  // A tap that came while your hero was still busy is not thrown away: it waits a moment for its turn.
  release(k) { const h = this.held.get(k), w = this.g.world; if (h && !h.done && !h.until && w && (w.me.act ? !w.me.act.recall : !h.seen) && !w.derby && !w.ball && !w.golf && !w.snow) h.until = performance.now() + GRACE; else if (!h?.until) this.held.delete(k); }
  drawStick() { const el = document.getElementById('stick'), s = this.stick; el.classList.toggle('on', !!s); if (s) { el.style.transform = `translate(${s.x}px,${s.y}px)`; el.firstElementChild.style.transform = `translate(${s.dx * 40}px,${s.dy * 40}px)`; } }
  key(e) {
    { const b = this.g.ui?.band; if (b?.playing && !e.ctrlKey && !e.metaKey && !e.altKey) { const l = { ArrowLeft: 0, KeyA: 0, KeyJ: 0, Digit1: 0, ArrowDown: 1, ArrowUp: 1, KeyS: 1, KeyW: 1, KeyK: 1, Digit2: 1, Space: 1, ArrowRight: 2, KeyD: 2, KeyL: 2, Digit3: 2 }[e.code]; if (l !== undefined) { e.preventDefault(); if (!e.repeat) { this.g.wake(); b.tap(l); } return; } } }
    { const a = this.g.ui?.arcade; if (a?.playing && !e.ctrlKey && !e.metaKey && !e.altKey) { const d = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }[e.code]; if (d) { e.preventDefault(); return a.aim(d); } if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') { e.preventDefault(); if (!e.repeat) { this.g.wake(); a.keyed = true; a.press(); } return; } } }
    if (e.target.closest?.('input,textarea')) { if (e.code === 'Escape') e.target.blur(); return; } const g = this.g; if (e.ctrlKey || e.metaKey || e.altKey) return; if (!g.world) return; const c = asKey(e.code); if (g.ui.open === 'fish' && (c === 'Space' || c === 'KeyE' || c === 'Enter')) { e.preventDefault(); if (!e.repeat) { g.wake(); g.ui.fishing.press(); } return; }
    const act = { KeyI: 'gear', KeyC: 'gear', KeyK: 'skills', KeyP: 'tree', KeyM: 'map', KeyZ: 'auto', KeyB: 'hands', Slash: 'find', Escape: 'esc', Enter: 'chat', KeyE: 'use', KeyT: 'home', KeyF: 'f0', KeyV: 'ping', KeyG: 'f1', KeyR: 'f1' }[c]; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Slash', 'Quote', 'Backspace', 'PageUp', 'PageDown'].includes(e.code) && !g.ui.open) e.preventDefault();
    if (act && !e.repeat) { g.wake(); if (act === 'find') e.preventDefault(); if (act === 'ping') { const p = g.r.toWorld(this.mouse.x, this.mouse.y); g.world.ping(p.x, p.y); } else if (act === 'hands') g.hands(); else if (act === 'auto') g.autoSwitch(); else if (act === 'f0') g.world.drink(0); else if (act === 'f1') g.world.drink(1); else if (act === 'use') g.use(); else if (act === 'home') g.world.recall(); else if (act === 'chat') { e.preventDefault(); g.ui.chat(); } else if (act === 'esc') g.ui.open ? g.ui.close() : g.ui.show('menu'); else g.ui.toggle(act); return; }
    this.pad.set(false); this.keys.add(c); const slot = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Space: 4, KeyQ: 2, KeyX: 5 }[c]; if (slot !== undefined && !e.repeat && !g.ui.open) this.held.set('k' + c, { slot });
  }
  // skill buttons: tap to auto-aim, drag to aim yourself
  bindSkill(el, slot) {
    el.addEventListener('pointerdown', e => { e.preventDefault(); this.g.wake(); if (e.pointerType === 'touch') this.setTouch(true); el.setPointerCapture(e.pointerId); this.held.set('b' + slot, { slot, btn: true, x: e.clientX, y: e.clientY, ax: 0, ay: 0 }); el.classList.add('down'); });
    el.addEventListener('pointermove', e => { const h = this.held.get('b' + slot); if (!h) return; const dx = e.clientX - h.x, dy = e.clientY - h.y, l = Math.hypot(dx, dy); if (l > 18) { h.ax = dx / Math.max(l, 60); h.ay = dy / Math.max(l, 60); } else h.ax = h.ay = 0; });
    const up = () => { this.release('b' + slot); el.classList.remove('down'); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault());
  }
  apply(w, r) {
    const k = this.keys, has = (...a) => a.some(x => k.has(x)); let sx = 0, sy = 0; if (!this.g.ui.typing) { sx = (has('KeyD', 'ArrowRight') ? 1 : 0) - (has('KeyA', 'ArrowLeft') ? 1 : 0); sy = (has('KeyS', 'ArrowDown') ? 1 : 0) - (has('KeyW', 'ArrowUp') ? 1 : 0); } if (this.stick) { sx = this.stick.dx; sy = this.stick.dy; } else if (this.pad.on && this.pad.move.l) { sx = this.pad.move.x; sy = this.pad.move.y; }
    const l = Math.hypot(sx, sy); if (l > .14) { // screen direction to world direction, at full speed whatever the angle
      const wx = sx / 32 + sy / 16, wy = sy / 16 - sx / 32, n = Math.hypot(wx, wy) || 1, m = Math.min(1, l * 1.15); w.me.mx = wx / n * m; w.me.my = wy / n * m; } else w.me.mx = w.me.my = 0;
    const now = performance.now(); for (const [q, h] of this.held) if (h.until && h.until < now) this.held.delete(q); const list = [...this.held.values()].sort((a, b) => b.slot - a.slot); for (const h of list) { h.seen = true; if (l <= .14 && h.btn && this.stepIn(w, h)) continue; const aim = this.aim(w, r, h); if (w.cast(h.slot, aim.x, aim.y)) { h.done = true; if (h.until) for (const [q, o] of this.held) if (o === h) this.held.delete(q); break; } }
    if (this.flick && w.derby) { w.derby.act(); this.flick = null; }
    if (this.flick && w.ball) { w.ball.flick(glass(this.flick)) || w.cast(4, w.me.x, w.me.y); this.flick = null; }
    if (w.villain?.driving) { this.mine = now; this.flick = null; return; } const mode = this.g.beside?.shared ? 'all' : handsOf(store.set.auto), own = autoOf(store.set.auto) === 'own'; if (list.length || l > .14 || this.flick) { this.mine = now; w.ownStop = null; } if (own && !w.ownStop && now - (this.mine || 0) > REST * 1000 && !this.g.ui.open && !w.errand && mayRoam(w)) this.walks(w, now); else if (mode) this.alone(w, mode, list.length, l, now); this.ownT = now;
    if (this.pad.on) { const q = this.pad.look; if (q.l && !w.me.act) w.me.face = Math.atan2(q.y / 16 - q.x / 32, q.x / 32 + q.y / 16); } else if (!this.touch && !w.me.act && w.me.mx === 0 && w.me.my === 0) { const p = r.toWorld(this.mouse.x, this.mouse.y); w.me.face = Math.atan2(p.y - w.me.y, p.x - w.me.x); }
  }
  // Nobody is touching anything: they see to it all, until something is left for you to decide.
  walks(w, now) { const q = ownWay(w, Math.min(.1, Math.max(.001, (now - (this.ownT || now)) / 1000))); this.ownT = now; if (q?.use) this.g.use(q.use); else if (q?.stop) { w.ownStop = q.stop; w.me.mx = w.me.my = 0; const k = w.zone.id + q.stop; if (w.ownSaid !== k) { w.ownSaid = k; w.say(WHY[q.stop], 'chat'); } } }
  // One thumb: a flick dodges, and with nothing else held your hero sees to the fighting.
  alone(w, mode, busy, l, now) {
    const f = this.flick, me = w.me; if (f) { if (f.until < now) this.flick = null; else { const a = glass(f); if (w.cast(4, me.x + Math.cos(a) * 6, me.y + Math.sin(a) * 6)) this.flick = null; else return; } }
    if (busy) return; sips(w, mode); const n = Math.hypot(me.mx, me.my) || 1, q = oneThumb(w, mode, { x: me.mx / n, y: me.my / n, l: l > .14 ? Math.min(1, l) : 0 }); if (!q) return; if (q.step !== undefined) { me.mx = Math.cos(q.step); me.my = Math.sin(q.step); } else w.cast(q.slot, q.x, q.y);
  }
  // Holding a close-up attack with nobody in reach walks to the nearest one, so a thumb on one button is enough to fight.
  stepIn(w, h) { if (w.villain?.driving) return false;
    const me = w.me, sid = w.body.bar[h.slot], n = sid && w.num(sid); if (!n || h.ax || h.ay || me.act || !['arc', 'slam', 'nova', 'clout', 'ropesend', 'swoop'].includes(n.sk.exec)) return false;
    const r = (n.sk.r || 1.6) * (n.area || 1), reach = n.sk.exec === 'slam' ? (n.sk.reach || 1) + r * .5 : r; let best = null, bd = 6; for (const m of w.mobs.values()) if (!m.dead && !hidden(m) && w.time > (m.born || 0)) { const d = Math.hypot(m.x - me.x, m.y - me.y) - (m.def.r || .4); if (d < bd && w.zone.sight(me.x, me.y, m.x, m.y)) { bd = d; best = m; } }
    if (!best || bd < reach * .85) return false; const a = Math.atan2(best.y - me.y, best.x - me.x); if (!w.zone.clear(me.x, me.y, best.x, best.y, .3)) return false; me.mx = Math.cos(a); me.my = Math.sin(a); return true;
  }
  aim(w, r, h) {
    if (w.villain?.driving && h.btn && !h.ax && !h.ay) { const q = w.villain.aim(); return q ? { x: q.x, y: q.y } : { x: w.me.x, y: w.me.y }; }
    const me = w.me, sid = w.body.bar[h.slot]; if (!h.btn) { const p = r.toWorld(this.mouse.x, this.mouse.y + 14); return p; }
    if (w.snow && h.slot === 0 && !h.ax && !h.ay) { const q = w.snow.aim(); return q ? { x: q.x, y: q.y } : { x: me.x + Math.cos(me.face) * 5, y: me.y + Math.sin(me.face) * 5 }; }
    const range = w.snow && h.slot === 0 ? 8 : w.num(sid || 'swing').sk.range || 6, travel = w.num(sid || 'swing').sk.tags.includes('travel'); if (h.ax || h.ay) { const wx = h.ax / 32 + h.ay / 16, wy = h.ay / 16 - h.ax / 32, n = Math.hypot(wx, wy) || 1, k = Math.min(1, Math.hypot(h.ax, h.ay)) * range; return { x: me.x + wx / n * k, y: me.y + wy / n * k }; }
    if (travel && w.num(sid).sk.exec !== 'leap') { const a = me.mx || me.my ? Math.atan2(me.my, me.mx) : me.face; return { x: me.x + Math.cos(a) * range, y: me.y + Math.sin(a) * range }; }
    let best = null, bd = 11; for (const m of w.mobs.values()) if (!m.dead && !hidden(m)) { const d = Math.hypot(m.x - me.x, m.y - me.y) - (m.rar >= 2 ? .8 : 0); if (d < bd && w.zone.sight(me.x, me.y, m.x, m.y)) { bd = d; best = m; } } return best ? { x: best.x, y: best.y } : { x: me.x + Math.cos(me.face) * range * .7, y: me.y + Math.sin(me.face) * range * .7 };
  }
}
