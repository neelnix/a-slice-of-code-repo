// Lost Property, drawn: heaps of things, the people pretending to be them, and what is left of the ones that were not.
import { DOOR, GUISES } from '../core/hide.js'; import { LADS } from '../core/ball.js'; import { npcLook, prop } from './sprites.js'; import { pen } from './arcade.js';
const INK = '#10252b', C = Math.cos, S = Math.sin, TAU = Math.PI * 2, YOU = '#ffd65a', PAL = '#8fd0da', BITS = { crate: '#a5673c', barrel: '#b5673c', jar: '#d27a42', mailsack: '#9a7648', parcel: '#d8a066', buoy: '#e5533f', anvil: '#6f8088', anchor: '#7f969e', chest: '#8a5a34', urn: '#d27a42' };
const oval = (c, iso, x, y, r) => { const [X, Y] = iso(x, y); c.beginPath(); c.ellipse(X, Y, r * 45.2, r * 22.6, 0, 0, 7); };
export function hideGround(r, c, w) {
  const G = w.games, iso = r.iso, t = r.calm ? 0 : r.t, me = w.me; c.save(); c.lineCap = c.lineJoin = 'round'; oval(c, iso, DOOR.x, DOOR.y, 1.5); c.fillStyle = '#d8b85a44'; c.fill(); c.strokeStyle = '#d8b85a'; c.lineWidth = 3; c.stroke();
  for (const i of G.broken) { const p = G.things[i]; if (!p) continue; const [X, Y] = iso(p.x, p.y); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + i, d = 7 + (k * 5 + i) % 14; c.save(); c.translate(X + C(a) * d, Y + S(a) * d * .5); c.rotate(a * 2 + i); c.fillStyle = BITS[p.k]; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.rect(-5, -2, 10, 4.5); c.fill(); c.stroke(); c.restore(); } }
  if (G.on && G.in) { const hid = G.hidden(w.id), q = hid ? G.phase === 'hide' ? G.aim(me.x, me.y, me.face, 2.2, true) : null : G.phase === 'play' && !(G.me.daze > 0) ? G.aim(me.x, me.y, me.face) : null; if (q) { const [X, Y] = iso(q.x, q.y); c.strokeStyle = hid ? PAL : '#ff7a5a'; c.lineWidth = 3.4; c.setLineDash([9, 7]); c.lineDashOffset = -t * 22; c.beginPath(); c.ellipse(X, Y, 25, 13, 0, 0, 7); c.stroke(); c.setLineDash([]); } }
  if (G.on) for (const o of G.all()) { const hid = G.hidden(o.id); if (hid && (G.veils(o.id) || !G.in)) continue; const [X, Y] = iso(o.x, o.y), col = o.me ? YOU : hid ? PAL : '#ff8a6a'; c.fillStyle = col + '44'; c.strokeStyle = col; c.lineWidth = o.me ? 3.4 : 2; c.beginPath(); c.ellipse(X, Y, o.me ? 24 : 20, o.me ? 12 : 10, 0, 0, 7); c.fill(); c.stroke(); if (o.me && hid && G.phase === 'play' && G.me.cd > 0) { c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(X, Y, 30, 15, 0, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - G.me.cd / 6)); c.stroke(); } }
  c.restore();
}
export function hideParts(w) {
  const G = w.games, out = []; G.things.forEach((p, i) => { if (!G.broken.has(i)) out.push({ s: p.x + p.y, o: { what: 'thing', x: p.x, y: p.y, kind: p.k } }); }); for (const o of G.all()) { if (G.hidden(o.id)) out.push({ s: o.x + o.y, o: { what: 'thing', x: o.x, y: o.y, kind: o.kind, moving: o.moving, id: o.id } }); else if (o.lad) out.push({ s: o.x + o.y, o: o.lad }); }
  for (const p of G.puffs) out.push({ s: p.x + p.y + .1, o: { what: 'puff', x: p.x, y: p.y, t: p.t } }); for (const q of G.swings) out.push({ s: q.x + q.y + .2, o: { what: 'swing', x: q.x, y: q.y, t: q.t, hit: q.hit } }); return out;
}
/** A thing. If it is walking it has feet, and that is all there is to tell it by. */
export function drawHide(r, c, o, w) {
  const G = w.games, [X, Y] = r.iso(o.x, o.y), t = r.calm ? 0 : r.t, p = pen(c);
  if (o.k && LADS[o.k]) { const f = o.moving ? Math.floor(o.walk * 4) % 8 : 0, fx = C(o.face) - S(o.face), fy = C(o.face) + S(o.face); r.body(c, 'npcball' + o.k, npcLook({ look: LADS[o.k].look }), o.x, o.y, f, fy < -.3, fx < 0, 1, null, 0, 0); if (o.daze > 0) stars(c, p, X, Y - 62, t); return; }
  if (o.what === 'thing') { const hop = o.moving ? Math.abs(S(r.t * 13)) * 4 + 3 : 0; if (o.moving) for (const k of [-1, 1]) { const up = Math.max(0, S(r.t * 13 + k * 1.57)) * 4; p.oval('#3a2a20', X + k * 7, Y + 1 - up, 5.5, 3.4, 1.8); } const s = prop(GUISES.includes(o.kind) ? o.kind : 'crate'); c.drawImage(s.cv, X - s.ox, Y - s.oy - hop, s.w, s.h); return; }
  if (o.what === 'puff') { const k = o.t / 1.6; c.save(); c.globalAlpha = Math.max(0, 1 - k * k); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, d = 8 + k * 30; p.oval('#f3ead2', X + C(a) * d, Y - 26 - k * 14 + S(a) * d * .6, 7 * (1 - k * .5), 6 * (1 - k * .5), 1.6); } c.restore(); return; }
  if (o.what === 'swing') { const k = o.t / .5; c.save(); c.globalAlpha = 1 - k; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2, d = 14 + k * 22; p.line(o.hit ? YOU : '#ffffff', 3.4, [[X + C(a) * d, Y - 18 + S(a) * d * .8], [X + C(a) * (d + 9), Y - 18 + S(a) * (d + 9) * .8]]); } c.restore(); }
}
const stars = (c, p, X, Y, t) => { for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; p.oval(YOU, X + C(a) * 15, Y + S(a) * 5, 3.4, 3.4, 1.6); } };
export function hideSky(r, c, w) {
  const G = w.games, t = r.calm ? 0 : r.t, first = n => n.replace(/^(Mr\.|Old|Big|Dame) /, '').split(' ')[0]; for (const l of G.lads) if (!G.hidden(l.id) || G.in && !G.veils(l.id)) { const [X, Y] = r.iso(l.x, l.y); r.text(c, first(l.name), X, Y - (G.hidden(l.id) ? 52 : 66), 13, G.seeks(l.id) && G.on ? '#ff9a7a' : PAL); }
  if (G.me.daze > 0) { const [X, Y] = r.iso(w.me.x, w.me.y); stars(c, pen(c), X, Y - 62, t); } for (const p of G.puffs) { const [X, Y] = r.iso(p.x, p.y); r.text(c, 'Tchoo!', X, Y - 58 - p.t * 14, 17, '#ffffff'); }
}
/** Hands over your eyes, while you count. */
export function shut(r, c, w) { const G = w.games; if (G?.hide && G.phase === 'hide' && G.in && G.seekers.includes(w.id)) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0a1216'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); } }
