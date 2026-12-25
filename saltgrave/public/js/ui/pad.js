// Game controllers, in play and in every menu. Read once a frame, because browsers send no button events.
import { TREE } from '../core/passives.js';
import { startOf } from '../core/character.js';
import { store } from '../save.js';
const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, LT = 6, RT = 7, BACK = 8, START = 9, L3 = 10, R3 = 11, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
export const SKILL = { [RT]: 0, [RB]: 1, [X]: 2, [Y]: 3, [B]: 4, [L3]: 5 }, PAGES = ['gear', 'skills', 'tree', 'map', 'menu'], DEAD = .22; // whoever sits beside you reads their gamepad the same way
const still = matchMedia('(prefers-reduced-motion: reduce)');
export const stick = (x = 0, y = 0) => { const l = Math.hypot(x, y); if (l < DEAD) return { x: 0, y: 0, l: 0 }; const k = Math.min(1, (l - DEAD) / (1 - DEAD - .08)); return { x: x / l * k, y: y / l * k, l: k }; };
const nameOf = e => e.id || JSON.stringify(e.dataset);

export class Pad {
  constructor(input) { this.in = input; this.on = false; this.was = []; this.move = this.look = stick(); this.wait = 0; this.dir = ''; this.spot = null; this.wake = true; }
  set(v) { if (v === this.on) return; this.on = v; document.body.classList.toggle('pad', v); this.in.g.guideId = null; if (!v) { for (const i of Object.values(SKILL)) this.in.release('g' + i); this.move = this.look = stick(); } }
  read() { let list = []; try { list = navigator.getGamepads?.() || []; } catch { return null; } let best = null; for (const p of list) if (p?.connected && (this.in.g.beside?.mine(p) ?? true) && (!best || p.timestamp > best.timestamp)) best = p; return best; }
  step(dt) {
    const p = this.read(); if (!p) { if (this.on) this.set(false); return; }
    const down = p.buttons.map(b => b.pressed || b.value > .4), hit = i => down[i] && !this.was[i], g = this.in.g; this.move = stick(p.axes[0], p.axes[1]); this.look = stick(p.axes[2], p.axes[3]);
    if (down.some((d, i) => d && !this.was[i]) || this.move.l > .3 || this.look.l > .3) this.set(true);
    if (g.show?.on) { if (this.on && hit(A)) g.show.next(); if (this.on && hit(B)) g.show.end(); this.was = down; return; }
    if (this.on && !g.ui.typing) { const box = this.box(); if (box) this.menu(box, hit, down, dt); else if (g.world) this.play(hit, down, p); }
    this.was = down;
  }
  // ---------- in play ----------
  play(hit, down, p) {
    const g = this.in.g, w = g.world, me = w.me; this.spot = null;
    for (const b in SKILL) { const i = SKILL[b], k = 'g' + i; if (hit(b) && w.body.bar[i]) this.in.held.set(k, { slot: i, btn: true, ax: 0, ay: 0 }); else if (!down[b]) this.in.release(k); const h = this.in.held.get(k); if (h) { h.ax = this.look.x; h.ay = this.look.y; } }
    if (hit(A)) { g.wake(); if (w.nearby()) return g.use(); } if (down[A] && !w.nearby()) this.in.held.set('gA', { slot: 0, btn: true, ax: this.look.x, ay: this.look.y }); else this.in.release('gA');
    if (hit(LB)) w.drink(0); if (hit(LT)) w.drink(1); if (hit(R3)) w.ping(me.x, me.y); if (hit(UP) && !w.zone.def.town) g.tour.on ? g.tour.pause() : w.recall();
    for (const [b, page] of [[LEFT, 'gear'], [RIGHT, 'skills'], [DOWN, 'tree'], [BACK, 'map'], [START, 'menu']]) if (hit(b)) { this.drop(); return g.ui.show(page); }
    const life = me.life / w.st.maxLife; if (this.life - life > .08 && !still.matches && store.set.sound) p.vibrationActuator?.playEffect?.('dual-rumble', { duration: 140, strongMagnitude: Math.min(1, (this.life - life) * 2.5), weakMagnitude: .3 })?.catch?.(() => {}); this.life = life;
  }
  drop() { for (const k of [...this.in.held.keys()]) if (k[0] === 'g') this.in.held.delete(k); }
  // ---------- menus ----------
  box() {
    const $ = s => document.querySelector(s), g = this.in.g; if (g.tour.card) return g.tour.el; if (g.ui.open) return $('#panel .card') || $('#panel');
    if (!$('#dead').hidden && g.world?.me.dead) return $('#dead'); return $('#title').hidden ? null : $('#title-body');
  }
  things(box) { return [...box.querySelectorAll('button,input,select,summary')].filter(e => { const f = e.closest('details:not([open])'); return !f || e.tagName === 'SUMMARY' && e.parentNode === f; }).filter(e => !e.disabled && e.offsetParent && !(e.dataset.do === 'close' && e.closest('header'))); }
  focus(e) { if (!e) return; e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(); this.spot = { name: nameOf(e), x: r.x + r.width / 2, y: r.y + r.height / 2 }; }
  // Pages are redrawn after every choice, so find our place again: same button, else the closest one.
  current(box, list) {
    const e = document.activeElement; if (list.includes(e)) return e; const s = this.spot, page = this.in.g.ui.open + box.className; let to = null;
    if (s && this.page === page) to = list.find(q => nameOf(q) === s.name) || list.map(q => { const r = q.getBoundingClientRect(); return [Math.hypot(r.x + r.width / 2 - s.x, r.y + r.height / 2 - s.y), q]; }).sort((a, b) => a[0] - b[0])[0]?.[1];
    if (!to && this.spots?.[page]) to = list.find(q => nameOf(q) === this.spots[page]); to ||= list.find(q => q.classList.contains('main')) && box.id !== 'panel' ? list.find(q => q.classList.contains('main')) : list.find(q => !q.classList.contains('x')) || list[0];
    this.page = page; this.focus(to); return to;
  }
  aim(down, dt) { // one step at once, then repeating while held
    const m = this.move, d = down[UP] ? 'u' : down[DOWN] ? 'd' : down[LEFT] ? 'l' : down[RIGHT] ? 'r' : m.l > .5 ? Math.abs(m.x) > Math.abs(m.y) ? m.x > 0 ? 'r' : 'l' : m.y > 0 ? 'd' : 'u' : '';
    if (d !== this.dir) { this.dir = d; this.wait = .34; return d; } if (d && (this.wait -= dt) <= 0) { this.wait = .11; return d; } return '';
  }
  menu(box, hit, down, dt) {
    const g = this.in.g, ui = g.ui, open = ui.open; this.drop(); const d = this.aim(down, dt), card = box.classList.contains('card');
    if (ui.band?.playing) { const L = hit(14) || hit(2), M = hit(13) || hit(12) || hit(0), R = hit(15) || hit(1); if (hit(START)) return ui.close(); if (L || M || R) { g.wake(); if (L) ui.band.tap(0); if (M) ui.band.tap(1); if (R) ui.band.tap(2); } return; }
    if (open && this.look.l) ui.body.scrollTop += this.look.y * 900 * dt;
    if (open && !card && open !== 'trade' && open !== 'end' && (hit(LB) || hit(RB))) { const i = PAGES.indexOf(open); return ui.show(PAGES[i < 0 ? 0 : (i + (hit(RB) ? 1 : PAGES.length - 1)) % PAGES.length]); }
    if (hit(B) || open && hit(START)) { if (card) box.querySelector('.x')?.click(); else if (open) ui.close(); else document.querySelector('#cancel')?.click(); return; }
    if (open === 'fish') { if (hit(A)) { g.wake(); ui.fishing.press(); } else if (!down[A]) ui.fishing.release(); return; }
    if (open === 'arcade' && ui.arcade?.playing) { const a = ui.arcade; if (d) a.aim(d); if (hit(A)) { g.wake(); a.keyed = true; a.press(); } else if (!down[A] && this.held1) a.release(); this.held1 = !!down[A]; return; }
    if (open === 'tree') return this.tree(d, hit, down, dt);
    const list = this.things(box); if (!list.length) return; const e = this.current(box, list); this.page = open + box.className; (this.spots ||= {})[this.page] = nameOf(e);
    if (e.type === 'range' && (d === 'l' || d === 'r')) { e.value = +e.value + (d === 'r' ? 1 : -1) * +e.step; e.dispatchEvent(new Event('input', { bubbles: true })); return; }
    if (d) return this.focus(this.next(e, list, d)); if (!hit(A)) return; g.wake();
    if (e.tagName === 'SELECT') { e.selectedIndex = (e.selectedIndex + 1) % e.options.length; for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); } else if (e.id !== 'charname' && e.id !== 'partyname') e.click();
  }
  next(e, list, d) {
    const a = e.getBoundingClientRect(), side = d === 'l' || d === 'r', s = d === 'r' || d === 'd' ? 1 : -1; let best = e, bs = 1e9;
    for (const q of list) { if (q === e) continue; const b = q.getBoundingClientRect(), along = (side ? b.x + b.width / 2 - a.x - a.width / 2 : b.y + b.height / 2 - a.y - a.height / 2) * s; if (along < 6) continue;
      const gap = side ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right), off = Math.abs(side ? b.y + b.height / 2 - a.y - a.height / 2 : b.x + b.width / 2 - a.x - a.width / 2), v = along + gap * (side ? 8 : 2) + (side && gap ? 160 : 0) + off * .3; if (side && gap > 30) continue; if (v < bs) { bs = v; best = q; } }
    return best;
  }
  // The passive tree is a drawing: step from node to node, A takes, X gives back, Y opens the calling.
  tree(d, hit, down, dt) {
    const ui = this.in.g.ui, at = ui.node ?? startOf(ui.ch), n = TREE[at]; if (ui.node === undefined) { ui.node = at; return this.show(n); }
    if (hit(A)) return document.querySelector('.nodeinfo :is([data-do=take],[data-do=setglass]):not([disabled])')?.click(); if (hit(X)) return document.querySelector('.nodeinfo :is([data-do=takeglass],[data-do=refund]):not([disabled])')?.click(); if (hit(Y)) return document.querySelector('.callbtn')?.click();
    if (down[LT] !== down[RT]) { ui.tv.z = Math.max(.3, Math.min(1.8, ui.tv.z * (1 + (down[RT] ? 1.4 : -1.4) * dt))); return ui.render(); } if (!d) return;
    const [ux, uy] = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[d]; let best = null, bs = 1e9;
    for (const q of TREE) { const x = q.x - n.x, y = q.y - n.y, along = x * ux + y * uy, off = Math.abs(x * uy) + Math.abs(y * ux); if (along < 8 || off > along * 1.3) continue; const v = along + off * 1.1 - (n.links.includes(q.id) ? 45 : 0); if (v < bs) { bs = v; best = q; } }
    if (best) { ui.node = best.id; this.show(best); }
  }
  show(n) { const ui = this.in.g.ui; ui.tv = { z: .85, ...ui.tv, x: n.x, y: n.y }; ui.render(); }
}
