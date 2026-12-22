import { World } from './core/world.js';
import { ONE_LIFE, newCharacter, passivePoints, nextQuest, cleanName } from './core/character.js';
import { CLASSES, SKILLS, xpNeed, RUNES, SHRINES } from './core/data.js';
import { makeItem, gearCode } from './core/items.js';
import { zoneDef, FLOOR, WALL, POOL } from './core/zone.js';
import { soloRoom, tabRoom, socketRoom, claudeRoom } from './net/transports.js';
import { Renderer, RAR } from './render/renderer.js';
import { sprite, playerLook, SETS } from './render/sprites.js';
import { Input } from './ui/input.js';
import { GameUI, esc, fmt } from './ui/ui.js';
import { skillIcon, UI as IC } from './ui/icons.js';
import { store, loadLocal, loadCloud, save, remove } from './save.js';
import { jobText } from './core/jobs.js';
import { callingPoints } from './core/callings.js';
import { guide, goal, betterItem, autoSlot } from './ui/guide.js';
import { sfx, wake, setVolume, setMood, bossMusic } from './audio.js';
import { FOLK } from './core/story.js';

const $ = s => document.querySelector(s);
const STUFF = { human: 'man', robe: 'ghost', crab: 'shell', bird: 'shell', wisp: 'ghost', blob: 'wet', eel: 'wet', jelly: 'ghost', imp: 'man', urchin: 'shell', snail: 'shell', angler: 'wet', crystal: 'glass', wave: 'wet', serpent: 'wet', gear: 'glass', boiler: 'shell', ray: 'wet', star: 'glass', moon: 'ghost' };
class Game {
  constructor() {
    this.canvas = $('#game'); this.r = new Renderer(this.canvas); this.input = new Input(this); this.ui = new GameUI(this); this.world = null; this.shop = []; this.party = ''; this.last = performance.now(); this.hudT = 0; this.saveT = 0; this.pickCls = 'harpooner';
    addEventListener('resize', () => { this.r.resize(); if (this.ui.open === 'tree' || this.ui.open === 'map') this.ui.render(); });
    document.addEventListener('visibilitychange', () => { const w = this.world; if (!w) return; w.hidden = document.hidden; if (document.hidden) { w.elect(); w.publish(); this.persist(); } this.last = performance.now(); }); addEventListener('pagehide', () => this.persist());
    for (const b of document.querySelectorAll('[data-ic]')) b.innerHTML = IC[b.dataset.ic] + b.innerHTML; loadLocal(); setVolume(store.set.sound, store.set.vol); this.title(); loadCloud().then(ok => { if (!ok || this.world) return; const n = $('#charname')?.value; if (store.chars.length && !n) this.making = undefined; this.title(); if (n && $('#charname')) $('#charname').value = n; });
    requestAnimationFrame(t => this.frame(t));
    const hot = window.claude?.hot; hot?.snapshot?.(() => { this.persist(); return { id: this.world?.ch.id, party: this.party }; }); hot?.ready?.(d => { const ch = store.chars.find(c => c.id === d?.id); if (ch && !this.world) { this.play(ch); if (d.party) this.joinParty(d.party); } });
  }
  wake() { wake(); }
  // ---------- title ----------
  title() {
    $('#title').hidden = false; $('#hud').hidden = true; const all = [...store.chars].sort((a, b) => (b.at || 0) - (a.at || 0)), list = all.filter(c => !c.fallen), gone = all.filter(c => c.fallen); this.making ??= !all.length; if (!all.length) this.making = true;
    const face = (cls, wep) => `<canvas class="face" data-cls="${cls}" data-wep="${esc(wep || '')}" width="150" height="150"></canvas>`;
    $('#title-body').innerHTML = this.making ? `<h2>New character</h2><div class="classes">${Object.entries(CLASSES).map(([k, c]) => `<button class="class${k === this.pickCls ? ' on' : ''}" data-cls="${k}">${face(k, c.weapon)}<b>${c.name}</b><span>${c.blurb}</span><small>${c.trait}</small></button>`).join('')}</div><form id="make" class="row"><input id="charname" maxlength="16" placeholder="Name" autocomplete="off" aria-label="Character name"><button class="btn main">Begin</button>${list.length || gone.length ? '<button type="button" class="btn" id="cancel">Back</button>' : ''}<label class="opt onelife"><input type="checkbox" id="onelife" ${this.pickOne ? 'checked' : ''}><span>One life <small>If you die, that is the end of them. ${ONE_LIFE.rarity}% rarer finds, ${ONE_LIFE.xpInc}% more experience.</small></span></label></form>`
      : `${list.length ? '<h2>Who goes out tonight?</h2>' : ''}<div class="chars">${list.map(c => `<div class="char"><button class="play" data-id="${esc(c.id)}">${face(c.cls, gearCode(c.gear))}<b>${esc(c.name)}</b><span>Level ${c.lvl} ${CLASSES[c.cls].name}</span>${c.one ? '<small>One life</small>' : ''}</button><button class="del" data-id="${esc(c.id)}">${this.killing === c.id ? 'Really delete?' : 'Delete'}</button></div>`).join('')}</div>${gone.length ? `<section class="memorial"><h3>Gone out with the tide</h3><ul>${gone.map(c => `<li><p>${esc(this.epitaph(c))}</p><button class="del" data-id="${esc(c.id)}">${this.killing === c.id ? 'Really let go?' : 'Let go'}</button></li>`).join('')}</ul></section>` : ''}<div class="row"><button class="btn" id="new">New character</button></div>`;
    for (const f of document.querySelectorAll('.face')) { const c = CLASSES[f.dataset.cls], s = sprite(f.dataset.cls + f.dataset.wep, playerLook(f.dataset.cls, c.look, f.dataset.wep), 0, false, null, 1), x = f.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s.cv, 4, -6, 142, 142 * s.h / s.w); }
    for (const b of document.querySelectorAll('.class')) b.onclick = () => { const n = $('#charname').value; this.pickOne = $('#onelife').checked; this.pickCls = b.dataset.cls; this.wake(); sfx('click'); this.title(); $('#charname').value = n; }; if ($('#make')) $('#make').onsubmit = e => { e.preventDefault(); this.wake(); const n = cleanName($('#charname').value); this.making = false; this.play(newCharacter(n === 'Nameless' ? CLASSES[this.pickCls].name : n, this.pickCls, $('#onelife').checked)); this.pickOne = false; };
    if ($('#cancel')) $('#cancel').onclick = () => { this.making = false; this.title(); }; if ($('#new')) $('#new').onclick = () => { this.making = true; this.title(); }; for (const b of document.querySelectorAll('.play')) b.onclick = () => { this.wake(); this.play(store.chars.find(c => c.id === b.dataset.id)); }; for (const b of document.querySelectorAll('.del')) b.onclick = () => { if (this.killing === b.dataset.id) { remove(store.chars.find(c => c.id === b.dataset.id)); this.killing = null; } else this.killing = b.dataset.id; this.title(); };
  }
  epitaph(c) { const m = Math.floor(c.played / 60); return `${c.name}, level ${c.lvl} ${CLASSES[c.cls].name}. Fell in ${c.fallen.z.replace(/^The /, 'the ')} after ${m > 119 ? `${Math.floor(m / 60)} hours` : `${m} minute${m === 1 ? '' : 's'}`} and ${c.kills.toLocaleString('en')} kills.`; }
  play(ch) { if (!ch || ch.fallen) return; $('#title').hidden = true; $('#hud').hidden = false; $('#feed').innerHTML = ''; this.start(ch, soloRoom()); this.persist(); }
  start(ch, room) { this.world?.room.leave(); this.world = new World(ch, room); this.r.zone = null; this.restock(); this.buildBar(); this.hud(true); $('#dead').hidden = true; }
  quit() { this.world.returnGifts(); this.persist(); this.world.room.leave(); bossMusic(null); this.world = null; this.party = ''; this.making = undefined; this.title(); }
  persist() { if (this.world) save(this.world.ch); }
  restock() { const l = this.world.ch.lvl; this.shop = Array.from({ length: 8 }, (_, i) => makeItem({ lvl: Math.max(1, l), rar: i < 5 ? 1 : 2, slot: ['weapon', 'helm', 'body', 'boots', 'ring', 'weapon', 'amulet', 'belt'][i] })); }
  async joinParty(name) {
    const ch = this.world.ch; this.world.returnGifts(); if (!name) { this.party = ''; this.start(ch, soloRoom()); return null; } const id = 'p-' + name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30); if (id === 'p-') return 'Use at least one letter or number.';
    let room; try { if (window.claude?.use) room = await claudeRoom(id); else { try { room = await socketRoom(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/relay`, id); } catch { room = tabRoom(id); } } } catch (e) { return e.message; }
    this.party = name.slice(0, 20); this.start(ch, room); return null;
  }
  travel(id) { if (id === 'quay') this.world.recall(); else this.world.enter(id); }
  use() { const n = this.world.nearby(); if (!n) return; if (n.k === 'fish') return this.ui.show('fish'); if (n.k === 'folk') { const i = n.n.who, l = FOLK[i]; this.said ||= {}; const k = this.said[i] = (this.said[i] ?? -1) + 1; return this.toast(`${n.n.name.split(',')[0]}: ${l[k % l.length]}`, 'chat'); } if (n.k === 'trade') { this.world.startTrade(this.world.peers.get(this.world.asked.id)); return this.ui.show('trade'); } if (n.k === 'trader' || n.k === 'stash' || n.k === 'bench') return this.ui.show('gear', n.k); if (n.k === 'way') return this.ui.show('map'); if (n.k === 'board') return this.ui.show('board'); if (n.k === 'keeper') return this.ui.show('talk'); if (n.k === 'exit' && this.world.zone.def.town) return this.world.ch.open.length <= 2 && !this.world.peers.size ? this.world.enter('flats') : this.ui.show('map'); this.world.interact(n); }
  tapWorld(px, py) {
    const w = this.world; if (!w || w.me.dead) return false; const p = this.r.toWorld(px, py + 10), me = w.me, near = (o, r) => Math.hypot(o.x - p.x, o.y - p.y) < r && Math.hypot(o.x - me.x, o.y - me.y) < 3;
    const g = w.ground.find(g => !g.taken && g.t > .4 && near(g, 1)); if (g) { w.pickup(g, true); return true; } const n = w.nearby(), at = n && (n.n || n.c || n.p || w.zone.exit); if (n && near(at, 1.7)) { this.use(); return true; } return false;
  }
  // ---------- hud ----------
  buildBar() { const ch = this.world.ch, el = $('#bar'); el.innerHTML = ch.bar.map((s, i) => `<button class="skill k${i}${s ? ' el-' + SKILLS[s].el : ' none'}" data-i="${i}" aria-label="${s ? SKILLS[s].name : 'Empty slot'}">${s ? skillIcon(s) : '+'}<i class="cd"></i><u data-p="${['RT', 'RB', 'X', 'Y', 'B'][i]}">${['1', '2', '3', '4', '␣'][i]}</u></button>`).join(''); [...el.children].forEach((b, i) => { if (ch.bar[i]) this.input.bindSkill(b, i); else b.onclick = () => { this.ui.slot = i; this.ui.show('skills'); }; }); this.barEls = [...el.children]; }
  hud(force) {
    const w = this.world; if (!w) return; const { me, st, ch } = w, set = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; }, wide = (id, v) => { $(id).style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`; };
    set('#v-name', ch.name); set('#v-lvl', String(ch.lvl)); wide('#v-life', me.life / st.maxLife); wide('#v-ward', st.maxWard ? me.ward / st.maxWard : 0); wide('#v-mana', me.mana / st.maxMana); wide('#v-xp', ch.xp / xpNeed(ch.lvl)); set('#t-life', `${Math.ceil(me.life)}${me.ward > 1 ? ' + ' + Math.round(me.ward) : ''}`); set('#t-mana', String(Math.floor(me.mana)));
    this.barEls.forEach((b, i) => { const s = ch.bar[i]; if (!s) return; const n = w.num(s), k = n.cd ? (me.cds[s] || 0) / n.cd : 0; b.lastElementChild.previousElementSibling.style.transform = `scaleY(${Math.max(0, Math.min(1, k))})`; b.classList.toggle('dry', me.mana < n.mana && !st.bloodMagic); }); document.querySelectorAll('[data-flask]').forEach(b => { const f = me.flask[+b.dataset.flask]; b.style.setProperty('--f', f / 3); b.classList.toggle('dry', f < 1); b.querySelector('b').textContent = Math.floor(f); });
    const pts = passivePoints(ch) + callingPoints(ch); $('#b-tree').dataset.n = pts || ''; $('#b-gear').dataset.n = ch.bag.length >= 40 ? '!' : ''; const n = w.nearby(), u = $('#use'); u.hidden = !n || !!this.ui.open; if (n) set('#use span', n.k === 'exit' && w.zone.def.town ? (w.ch.open.length <= 2 && !w.peers.size ? 'Go to The Salt Flats' : 'Travel') : n.label); $('#home').hidden = !!w.zone.def.town; $('#chatbtn').hidden = w.room.kind === 'solo';
    let boss = null; for (const m of w.mobs.values()) if (m.def.boss && m.awake && !m.dead) boss = m; $('#boss').hidden = !boss; bossMusic(boss ? boss.hp : null); if (boss) { set('#boss b', boss.def.name); wide('#boss-hp', boss.hp); }
    const q = nextQuest(ch), bounty = ch.jobs.find(j => j.got < j.n && j.z === (w.zone.def.base || w.zone.id) && w.zone.def.lvl >= j.lvl - 2); set('#quest', w.event ? `Cursed chest: wave ${w.event.wave} of 3` : w.zone.def.town ? (q ? q.text : 'The Soundings are open. Use the wayfinder.') : w.zone.def.deep ? (w.exitOpen() ? 'The way out is open' : 'Find what rules this Sounding') : bounty ? `${jobText(bounty)}: ${bounty.got} of ${bounty.n}` : w.zone.def.base ? 'The way out is open' : w.exitOpen() ? 'The way onward is open' : q && q.zone === w.zone.id ? q.text : ''); $('#buffs').innerHTML = me.buffs.map(b => `<span>${b.id === 'shanty' ? 'War shanty' : b.id === 'beacon' ? 'Beacon' : b.id === 'rage' ? `Red tide x${b.n}` : SHRINES[b.id.slice(7)]?.name || 'Salt ward'} ${Math.ceil(b.t)}</span>`).join('');
    const crew = [...w.peers.values()].map(p => `<div class="${p.dead ? 'down' : ''}"><b>${esc(p.name)} <small>${p.lvl}</small></b><i><s style="transform:scaleX(${p.life})"></s></i><small>${p.fresh ? p.zone === w.zone.id ? (p.lost ? 'Gone' : p.dead ? 'Down' : '') : esc(zoneDef(p.zone)?.name || '') : 'Away'}</small></div>`).join(''); if (this.crewHtml !== crew) { this.crewHtml = crew; $('#party').innerHTML = crew; }
    const mm = $('#minimap'), d = Math.min(2, devicePixelRatio || 1), s = mm.clientWidth; if (mm.width !== s * d) mm.width = mm.height = s * d; this.drawMap(mm, s, s, d, s / 46);
  }
  drawMap(cv, W, H, d, s, full) {
    const w = this.world, z = w.zone, c = cv.getContext('2d'); if (this.mapZ !== z || this.mapK !== w.seenAt) { this.mapZ = z; this.mapK = w.seenAt; const m = this.mapCv ||= document.createElement('canvas'); m.width = z.w; m.height = z.h; const x = m.getContext('2d'), im = x.createImageData(z.w, z.h); for (let i = 0; i < z.t.length; i++) { if (!w.seen[i] && !z.def.town) continue; const v = z.t[i], p = v === FLOOR ? [150, 178, 176, 150] : v === WALL ? [239, 233, 220, 255] : v === POOL ? [64, 120, 128, 150] : null; if (p) im.data.set(p, i * 4); } x.putImageData(im, 0, 0); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); const cx = full ? z.w / 2 : w.me.x, cy = full ? z.h / 2 : w.me.y; c.setTransform(s * d, s * d / 2, -s * d, s * d / 2, W * d / 2 - (cx - cy) * s * d, H * d / 2 - (cx + cy) * s * d / 2); c.imageSmoothingEnabled = false; c.drawImage(this.mapCv, 0, 0); const dot = (o, col, r) => { const X = (o.x - o.y - cx + cy) * s + W / 2, Y = (o.x + o.y - cx - cy) * s / 2 + H / 2; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = col; c.strokeStyle = '#081c21'; c.lineWidth = 1.5; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.stroke(); };
    if (z.exit && (w.exitOpen() || w.seen[(z.exit.x | 0) + (z.exit.y | 0) * z.w])) dot(z.exit, '#73e0d6', 4); for (const n of z.npcs) dot(n, '#ffe2a3', 3); for (const q of z.chests) if (!q.open && w.seen[(q.x | 0) + (q.y | 0) * z.w]) dot(q, q.cursed ? '#c07bff' : '#ffd65a', 3); for (const q of z.shrines) if (!q.used && w.seen[(q.x | 0) + (q.y | 0) * z.w]) dot(q, SHRINES[q.k].col, 3.4); for (const m of w.mobs.values()) if (m.awake && !m.dead) dot(m, m.def.treasure ? '#ffd65a' : m.def.boss ? '#ff3b3b' : '#ff6a55', m.def.boss ? 5 : m.rar === 2 ? 3.4 : 2); for (const p of w.inZone()) dot(p, '#7fb2ff', 4); for (const q of w.pings) dot(q, '#ffe14d', 5 + Math.sin(q.t * 8) * 1.5); dot(w.me, '#fff', 4);
  }
  // hints and the arrow that points the way
  help() {
    const w = this.world, el = $('#guide'); if ((this.helpT = (this.helpT || 0) - 1) <= 0) { this.helpT = 5; if (this.bagN !== w.ch.bag.length + w.ch.lvl * 100) { this.bagN = w.ch.bag.length + w.ch.lvl * 100; w.better = w.ch.tips.gear ? null : betterItem(w.ch, w.st); }
      const g = this.ui.open || w.me.dead || performance.now() < (this.titleTill || 0) ? null : guide(w, this.input.touch, this.input.pad.on), id = g?.id || ''; if (id !== this.guideId) { this.guideId = id; el.hidden = !g; if (g) el.textContent = g.text; for (const e of document.querySelectorAll('.nudge')) e.classList.remove('nudge'); if (g?.el) document.querySelector(g.el)?.classList.add('nudge'); } }
  }
  point() {
    const w = this.world, a = $('#arrow'), g = this.ui.open || w.me.dead ? null : goal(w); if (!g) { a.hidden = true; return; } a.hidden = false; a.className = g.k;
    const W = this.r.W, H = this.r.H, [x, y] = this.r.toScreen(g.x, g.y, 40), cx = W / 2, cy = H / 2, m = this.input.touch ? { l: 34, r: 34, t: 190, b: 270 } : { l: 40, r: 40, t: 90, b: 110 }, on = x > m.l && x < W - m.r && y > m.t && y < H - m.b; let X = x, Y = y - 26, rot = 180;
    if (!on) { const dx = x - cx, dy = y - cy, k = Math.min(dx > 0 ? (W - m.r - cx) / dx : dx < 0 ? (m.l - cx) / dx : 9, dy > 0 ? (H - m.b - cy) / dy : dy < 0 ? (m.t - cy) / dy : 9); X = cx + dx * k; Y = cy + dy * k; rot = Math.atan2(dy, dx) * 57.3 + 90; }
    a.style.transform = `translate(${X | 0}px,${Y | 0}px)`; a.firstElementChild.style.transform = `rotate(${rot | 0}deg)`; const t = g.label || ''; if (a.lastElementChild.textContent !== t) a.lastElementChild.textContent = t;
  }
  toast(text, tone = '', style = '') { const f = $('#feed'), e = document.createElement('div'); e.className = tone; e.style.cssText = style; e.textContent = text; f.append(e); while (f.children.length > 6) f.firstChild.remove(); setTimeout(() => e.classList.add('out'), 3200); setTimeout(() => e.remove(), 3800); }
  events() {
    const w = this.world, me = w.me; for (const f of w.fx.splice(0)) { this.r.handle(f, w); const far = f.x !== undefined ? Math.hypot(f.x - me.x, f.y - me.y) : 0;
      switch (f.t) {
        case 'sfx': if (far < 14) sfx(f.k); break; case 'num': if (!f.me) { sfx(f.crit ? 'crit' : 'hit', .06); if (f.crit) this.freeze(.035); } break; case 'die': if (far < 14) { const m = f.m; sfx(m.def.boss ? 'die-boss' : 'die-' + STUFF[m.def.body], .05); if (m.def.boss) this.freeze(.9, .25); else if (m.rar === 2) this.freeze(.09); } break; case 'go': if (far < 11) sfx('go-' + (f.m.def.boss ? 'boss' : STUFF[f.m.def.body]), .16); break; case 'boom': if (far < 14) sfx('boom'); break; case 'msg': this.toast(f.text, f.tone); break; case 'got': this.toast(f.text, 'got', `color:${f.rar !== undefined ? RAR[f.rar] : f.rune ? '#9ff0b8' : f.cur ? '#c9ece8' : '#efe9dc'}`); break;
        case 'zone': { const b = $('#banner'); b.innerHTML = `<b>${esc(f.name)}</b><span>${esc(f.blurb || '')}</span>`; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); this.titleTill = performance.now() + 2900; setMood(zoneDef(f.id).set); if (zoneDef(f.id).town) this.restock(); this.persist(); break; }
        case 'level': sfx('level'); this.toast(`Level ${f.lvl}. A passive point is waiting.`, 'good'); { const k = Object.keys(SKILLS).filter(s => SKILLS[s].lvl === f.lvl); if (k.length) { this.toast(`New skill: ${k.map(s => SKILLS[s].name).join(', ')}`, 'good'); if (k.map(s => autoSlot(w.ch, w.st, s)).some(i => i >= 0)) { w.refresh(); this.buildBar(); } } if ([4, 12, 22].includes(f.lvl)) this.toast('A rune slot opened on every skill', 'good'); } break;
        case 'end': sfx('unique'); this.ui.show('end'); break;
        case 'quest': sfx('unique'); this.toast(`${f.q.title}: +${f.q.points} passive point${f.q.points > 1 ? 's' : ''}${f.q.rune ? `, rune ${RUNES[f.q.rune].name}` : ''}`, 'good'); break;
        case 'dead': sfx('dead'); if (this.ui.open) this.ui.close(); $('#dead').hidden = false; $('#dead h2').textContent = w.ch.fallen ? 'That was the one' : 'You drowned on dry land'; $('#dead-up').hidden = !!w.ch.fallen; $('#dead-end').hidden = !w.ch.fallen; $('#dead p').textContent = w.ch.fallen ? this.epitaph(w.ch) : w.ch.lost && w.ch.lvl > 9 ? `You lost ${fmt(w.ch.lost)} experience.` : 'The salt keeps what it takes. Not today.'; break; case 'alive': $('#dead').hidden = true; break; case 'join': this.toast(`${f.name} joined the party`, 'good'); break; case 'left': this.toast(`${f.name} left`); break; case 'chat': this.toast(`${f.who}: ${f.text}`, 'chat'); break; case 'save': this.persist(); break; case 'party': if (['gear', 'look', 'trade'].includes(this.ui.open)) this.ui.render(); break;
      } }
  }
  // Hit-stop. Only alone: in a party your clock must keep up with everyone else's.
  freeze(sec, k = .06) { const now = performance.now(); if (this.world.peers.size || k === .06 && now - (this.froze || 0) < 160) return; this.froze = now; if (sec > (this.stopT || 0)) { this.stopT = sec; this.stopK = k; } }
  frame(t) {
    let dt = Math.min(.1, (t - this.last) / 1000); this.last = t; this.input.pad.step(dt); const w = this.world; if (this.stopT > 0) { this.stopT -= dt; dt *= this.stopK; }
    if (w) { try { if (!w.me.dead && !(this.ui.open && !this.input.stick)) this.input.apply(w, this.r); else w.me.mx = w.me.my = 0; w.tick(dt); this.events(); if (this.world) { this.r.draw(this.world, dt); this.point(); if ((this.hudT -= dt) <= 0) { this.hudT = .09; this.hud(); this.help(); } if ((this.saveT += dt) > 20) { this.saveT = 0; this.persist(); } } } catch (e) { console.error(e); this.errs = (this.errs || 0) + 1; if (this.errs === 1) this.toast('Something went wrong. Your progress is saved.', 'bad'); } }
    requestAnimationFrame(t => this.frame(t));
  }
}
window.saltgrave = new Game();
