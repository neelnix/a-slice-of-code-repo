// Two at one screen: the page where somebody beside you comes in, what they hold, and the little plate that is all theirs.
import { CLASSES, SKILLS } from '../core/data.js'; import { Second, alone, guestHero } from '../core/second.js'; import { cleanName } from '../core/character.js'; import { playerLook, sprite } from '../render/sprites.js';
import { skillIcon } from './icons.js'; import { SKILL, stick } from './pad.js'; import { glass } from './input.js'; import { BALL_AFTER } from '../core/ball.js'; import { STEED_AFTER } from '../core/steed.js'; import { store, saveSettings } from '../save.js'; import { sfx } from '../audio.js';
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), clamp1 = v => Math.max(0, Math.min(1, v));
export const KEYS = { Comma: 0, Period: 1, Slash: 2, Semicolon: 3, ShiftRight: 4, Quote: 5 }, ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }, LABEL = [',', '.', '/', ';', 'Sh', '\''], PADS = ['RT', 'RB', 'X', 'Y', 'B', 'L3'];
// One phone between two: a thumb each, the left half for you and the right half for them. The fighting goes by itself, a flick dodges, two taps are the great one.
const TWICE = 320, REACH = 52;
export class Beside {
  constructor(g) { this.g = g; this.s = null; this.keys = new Set(); this.held = new Map(); this.was = []; this.move = this.look = stick(); this.padded = this.typed = false; this.thumb = null; this.flick = null; this.taps = [0, 0]; }
  get shared() { return this.on && this.g.input.touch && !this.typed && !this.pads().length; }
  get on() { return !!this.s; }
  get set() { return store.set.second ||= { cls: 'tidecaller', name: '', auto: false, pad: 'theirs' }; }
  // Which gamepad is whose. With two of them, yours is the one that was there first.
  pads() { let l = []; try { l = [...navigator.getGamepads?.() || []].filter(p => p?.connected); } catch { l = []; } return l; }
  theirs() { const l = this.pads(); return !this.on || !l.length ? null : l.length > 1 ? l.at(-1) : this.set.pad === 'mine' ? null : l[0]; }
  mine(p) { return !this.on || p.index !== this.theirs()?.index; }
  async come() {
    const w = this.g.world, q = this.set; if (!w || w.room.kind !== 'solo' || this.on) return; const ch = await guestHero(CLASSES[q.cls] ? q.cls : 'tidecaller', cleanName(q.name || '') === 'Nameless' ? CLASSES[q.cls].name : cleanName(q.name), w.ch); if (!ch || this.g.world !== w || w.room.kind !== 'solo') return;
    this.s = new Second(w, ch); this.s.auto = !!q.auto; this.s.beside(); this.plate = ''; this.held.clear(); this.keys.clear(); this.typed = false; q.n = Math.min(999, (q.n || 0) + 1); saveSettings(); sfx('quest'); if (this.shared) w.say(`The left half of the screen is yours, the right half is ${ch.name}'s. Drag to walk, flick to dodge, tap twice for the great one`, 'good');
  }
  go(quiet) { if (!this.s) return; const n = this.s.b.ch.name, w = this.s.a; this.s.leave(); this.s = null; this.keys.clear(); this.held.clear(); this.shut(); if (!quiet) w.say(`${n} has gone in`, 'chat'); }
  shut() { $('#beside').hidden = true; this.lift(); document.body.classList.remove('shared'); }
  // ---------- a thumb on the glass ----------
  grab(e) { if (!this.shared || e.clientX < innerWidth / 2) return false; if (!this.thumb) { this.thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: e.timeStamp, far: 0 }; this.g.canvas.setPointerCapture(e.pointerId); this.draw(); } return true; }
  drag(e) { const s = this.thumb; if (s?.id !== e.pointerId) return false; let dx = e.clientX - s.x, dy = e.clientY - s.y; const l = Math.hypot(dx, dy); if (l > REACH) { s.x += dx * (1 - REACH / l) * .6; s.y += dy * (1 - REACH / l) * .6; dx *= REACH / l; dy *= REACH / l; } s.dx = dx / REACH; s.dy = dy / REACH; s.far = Math.max(s.far, l); this.draw(); return true; }
  drop(e) { const s = this.thumb; if (s?.id !== e.pointerId) return false; const quick = e.timeStamp - s.t; this.lift(); if (s.far < 10 && quick < 260) { this.g.tapWorld(e.clientX, e.clientY); this.tap(1, e.timeStamp); } else if (s.far > 40 && quick < 210) this.flick = { x: s.dx, y: s.dy, until: performance.now() + 450 }; return true; }
  // Twice in a row on your own half.
  tap(who, t) { if (!this.shared) return; const now = who ? this.s.b : this.s.a; if (now.derby) { const D = this.s.a.derby; (D.phase === 'line' || D.phase === 'end' ? D : now.derby).act(); return; } if (now.duel || now.ball) { const at = this.g.input.aim(now, this.g.r, { slot: 0, btn: true, ax: 0, ay: 0 }); now.cast(0, at.x, at.y); return; } const twice = t - this.taps[who] < TWICE; this.taps[who] = twice ? 0 : t; const w = who ? this.s.b : this.s.a; if (!twice || !w.body.bar[5] || w.me.dead) return; const at = this.g.input.aim(w, this.g.r, { slot: 5, btn: true, ax: 0, ay: 0 }); w.cast(5, at.x, at.y); }
  lift() { this.thumb = null; this.draw(); }
  draw() { const el = $('#stick2'), s = this.thumb; el.classList.toggle('on', !!s); if (s) { el.style.transform = `translate(${s.x}px,${s.y}px)`; el.firstElementChild.style.transform = `translate(${s.dx * 40}px,${s.dy * 40}px)`; } }
  // ---------- what they hold ----------
  key(e, down) {
    if (!this.on || e.target.closest?.('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return false; const c = e.code, i = KEYS[c]; if (i === undefined && !ARROWS[c]) return false; e.preventDefault(); this.padded = false; this.typed = true;
    if (ARROWS[c]) down ? this.keys.add(c) : this.keys.delete(c); else if (down) { if (!e.repeat) this.held.set(c, { slot: i, btn: true, ax: 0, ay: 0 }); } else this.held.delete(c); return true;
  }
  blur() { this.keys.clear(); this.held.clear(); }
  read() {
    const p = this.theirs(); if (!p) { if (this.padded) { this.padded = false; this.held.clear(); } this.move = stick(); this.was = []; return; } const down = p.buttons.map(b => b.pressed || b.value > .4), hit = i => down[i] && !this.was[i]; this.move = stick(p.axes[0], p.axes[1]); this.look = stick(p.axes[2], p.axes[3]); if (this.move.l > .3 || down.some((d, i) => d && !this.was[i])) this.padded = true;
    const each = { ...SKILL, 0: 0 }; for (const b in each) { const k = 'p' + b; if (hit(b)) this.held.set(k, { slot: each[b], btn: true, ax: 0, ay: 0 }); else if (!down[b]) this.held.delete(k); const h = this.held.get(k); if (h) { h.ax = this.look.x; h.ay = this.look.y; } } if (hit(4)) this.s.b.drink(0); if (hit(6)) this.s.b.drink(1); this.was = down;
  }
  drive(b) {
    let sx = 0, sy = 0; for (const k of this.keys) { sx += ARROWS[k][0]; sy += ARROWS[k][1]; } if (this.move.l) { sx = this.move.x; sy = this.move.y; } if (this.thumb) { sx = this.thumb.dx; sy = this.thumb.dy; } const l = Math.hypot(sx, sy), me = b.me; if (l > .14) { const wx = sx / 32 + sy / 16, wy = sy / 16 - sx / 32, n = Math.hypot(wx, wy) || 1, m = Math.min(1, l * 1.15); me.mx = wx / n * m; me.my = wy / n * m; }
    if (this.flick) { const f = this.flick, a = glass(f); if (f.until < performance.now() || b.ball?.flick(a) || b.cast(4, me.x + Math.cos(a) * 6, me.y + Math.sin(a) * 6)) this.flick = null; }
    const list = [...this.held.values()].sort((p, q) => q.slot - p.slot); for (const h of list) { if (l <= .14 && this.g.input.stepIn(b, h)) continue; const at = this.g.input.aim(b, this.g.r, h); if (b.cast(h.slot, at.x, at.y)) break; }
  }
  frame(dt) {
    if (!this.s) return; if (this.s.a !== this.g.world || !this.s.ok) { this.s.leave(); this.s = null; this.shut(); return; } const r = this.g.r; this.s.view = { w: r.W / 2 / r.s0, h: r.H / 2 / r.s0 }; this.read(); const both = this.shared; if (both !== this.both) { this.both = both; document.body.classList.toggle('shared', both); if (!both) this.lift(); } this.s.auto = both || !!this.set.auto; this.s.step(dt, b => this.drive(b)); if ((this.t = (this.t || 0) - dt) <= 0) { this.t = .09; this.hud(); }
  }
  // ---------- their plate ----------
  hud() {
    const el = $('#beside'), { b, out } = this.s, me = b.me, bar = b.body.bar, html = `<b>${esc(b.ch.name)} <small>${b.ch.lvl}</small></b><i class="l"><s></s></i><i class="m"><s></s></i><div>${bar.map((k, i) => k ? `<span class="el-${SKILLS[k].el}">${skillIcon(k, me.seal)}<em></em><u>${this.padded ? PADS[i] : LABEL[i]}</u></span>` : '').join('')}</div><small></small>`;
    el.hidden = !!this.g.ui.open; if (html !== this.plate) { this.plate = html; el.innerHTML = html; } const [life, mana] = el.querySelectorAll('i s'); life.style.transform = `scaleX(${clamp1(me.life / b.st.maxLife)})`; mana.style.transform = `scaleX(${clamp1(me.mana / b.st.maxMana)})`; el.classList.toggle('down', me.dead);
    const on = bar.filter(Boolean); el.querySelectorAll('div em').forEach((e, i) => { const n = b.num(on[i]); e.style.transform = `scaleY(${n.cd ? clamp1((me.cds[on[i]] || 0) / n.cd) : 0})`; }); el.lastElementChild.textContent = out ? 'Waiting for you outside' : me.dead ? 'Down. Stand by them, or give them a moment' : '';
  }
}
// ---------- the page ----------
const have = c => c.on ? `${esc(c.s.b.ch.name)} is with you.` : 'A thumb each on one phone, or a gamepad, or the arrow keys. They borrow a hero as good as yours.';
export const besideCard = c => `<h3>Two at this screen</h3><p class="dim">${have(c)}</p><button class="btn" data-do="second">${c.on ? 'What you can do' : 'Somebody is beside me'}</button>`;
export function secondPage(ui) {
  const g = ui.g, c = g.beside, q = c.set, w = g.world, n = c.pads().length, online = w.room.kind !== 'solo' && !c.on, hold = n > 1 ? 'You have a gamepad each. Yours is the one that was plugged in first.' : n ? q.pad === 'mine' ? 'You have the gamepad. They have the arrow keys.' : 'They have the gamepad, or the arrow keys if they like those better.' : g.input.touch ? 'One phone is enough. Hold it sideways between you: the left half of the screen is yours, the right half is theirs.' : 'They have the arrow keys. A gamepad works too, once a button on it has been pressed.';
  const thumbs = g.input.touch && !n; const ctl = thumbs ? `<h3>A thumb each</h3><p>${hold}</p><table class="keys">${[['Walk', 'Drag'], ['Dodge', 'Flick'], ['Great skill', 'Tap twice'], ['Strike in the ring, pass at football', 'Tap'], ['Shoot at football', 'Flick'], ['Use a trick in the derby', 'Tap or flick']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table><p class="dim">Everything else goes by itself, flasks included, for both of you. With a gamepad paired to the phone you keep your buttons and they have the gamepad.</p>` : `<h3>What they press</h3><p>${hold}</p>${n === 1 ? `<button class="btn" data-do="secondpad">${q.pad === 'mine' ? 'Give them the gamepad' : 'I want the gamepad'}</button>` : ''}<table class="keys"><tr><th></th><th>Keys</th><th>Gamepad</th></tr>${[['Walk', 'Arrow keys', 'Left stick'], ['Main attack', ',', 'RT or A'], ['Second, third and fourth skill', '. / ;', 'RB, X, Y'], ['Dodge', 'Right Shift', 'B'], ['Great skill', '\'', 'L3']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table><p class="dim">Their skills aim by themselves, and they see to their own flasks.</p>`;
  if (online) return ['Two at this screen', '<div class="menuwrap"><section><p>You are in a party over the net. Leave it first, and somebody beside you can come in.</p><button class="btn" data-do="tomenu">Back to the menu</button></section></div>'];
  if (c.on) return ['Two at this screen', `<div class="menuwrap second"><section><p><b>${esc(c.s.b.ch.name)}</b> is out there with you, a level ${c.s.b.ch.lvl} ${CLASSES[c.s.b.ch.cls].name}.</p>${thumbs ? '' : autoBox(q)}<div class="row"><button class="btn main" data-do="close">Back to it</button><button class="btn" data-do="secondgo">They have had enough</button></div>${versus(ui)}${ctl}</section>${facts}</div>`];
  return ['Two at this screen', `<div class="menuwrap second"><section><p>Somebody beside you can play too, with a borrowed hero at your own level. Who are they?</p><div class="classes">${Object.entries(CLASSES).map(([k, v]) => `<button class="class${k === q.cls ? ' on' : ''}" data-do="secondcls" data-k="${k}"><canvas class="face" data-cls="${k}" width="150" height="150"></canvas><b>${v.name}</b></button>`).join('')}</div><p class="about">${CLASSES[q.cls].blurb}</p><div class="row"><input id="secondname" maxlength="16" placeholder="Their name" value="${esc(q.name)}" autocomplete="off" aria-label="Their name"><button class="btn main" data-do="secondcome">Come in</button></div>${thumbs ? '' : autoBox(q)}${ctl}</section>${facts}</div>`];
}
const autoBox = q => `<label class="opt"><input type="checkbox" id="secondauto" ${q.auto ? 'checked' : ''}> <span>They only walk<br><small class="dim">The fighting goes by itself. Good for small hands</small></span></label>`;
// The three things to do to each other.
const versus = ui => { const dis = ui.w.zone.def.town ? '' : 'disabled', B = ui.ch.quests.length >= BALL_AFTER; return `<h3>Against each other</h3><p class="dim">Gear and levels hardly count.${dis ? ' All of it starts from Lantern Quay.' : ''}</p><div class="row">${[['ring', 'Fight in the Salt Ring'], ...ui.ch.quests.length >= STEED_AFTER ? [['derby.1.1', 'Race the crabs']] : [], ...B ? [['ball.1v', 'Buoyball on the sand'], ['ball.3v', 'Buoyball on the pier']] : []].map(([z, t]) => `<button class="btn" data-do="go" data-z="${z}" ${dis}>${t}</button>`).join('')}</div>`; };
const facts = '<section><h3>How it goes</h3><p>The picture opens up as you part. Whoever is left behind is fetched.</p><p>Go through a door and they come along, on nearly everything the map has. A few places are for one, and they wait outside.</p><p>In the Salt Ring you fight each other. In Buoyball you can be on one side, or on both. In the Crab Derby whoever drops out of the picture is set down behind the other, who scores a point for it.</p><p>Whatever they knock loose lies there for you, and the salt they pick up is yours. In return everything out there has more life, as with any friend.</p><p>If they drown they are back beside you soon. If you do, they get you up by standing next to you.</p></section>';
export function afterSecond(ui) {
  const c = ui.g.beside, q = c.set; for (const f of ui.body.querySelectorAll('.face')) { const k = f.dataset.cls, s = sprite(k, playerLook(k, CLASSES[k].look, CLASSES[k].weapon), 0, false, null, 1), x = f.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s.cv, 4, -6, 142, 142 * s.h / s.w); }
  const n = $('#secondname'); if (n) n.oninput = () => { q.name = n.value; }; const a = $('#secondauto'); if (a) a.onchange = () => { q.auto = a.checked; if (c.s) c.s.auto = a.checked; saveSettings(); };
}
export async function secondDo(ui, k, d) {
  const c = ui.g.beside, q = c.set; if (k === 'secondcls') { q.cls = d.k; ui.render(); } else if (k === 'secondpad') { q.pad = q.pad === 'mine' ? 'theirs' : 'mine'; saveSettings(); ui.render(); } else if (k === 'secondgo') { c.go(); ui.render(); }
  else if (k === 'secondcome') { await c.come(); if (c.on) { ui.close(); if (alone(ui.w.zone.def)) ui.w.say(`${c.s.b.ch.name} is waiting for you outside`, 'chat'); } }
}
