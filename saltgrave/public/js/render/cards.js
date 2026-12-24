// The Cardsharp's work, drawn: the cards, what they are holding, the house that never stays up, and the three who get out of the deck.
import { HANDS, courtAt, handOf, rankOf, loose } from '../core/cards.js';
import { EL } from './sprites.js';
const iso = (x, y) => [(x - y) * 32, (x + y) * 16], INK = '#0a1a20', C = Math.cos, S = Math.sin, TAU = Math.PI * 2, PAPER = '#f7f0dc';
export const CARD_KINDS = ['showdown', 'court', 'shower', 'spiral', 'fallen'];
const COL = ['#31485a', '#cf4f1f', '#1f7fb0', '#7546c4'], W = 30, HT = 42, Q = 2;
const ease = v => 1 - (1 - Math.max(0, Math.min(1, v))) ** 3, hash = i => { const v = S(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };
// ---------- a card ----------
function pip(c, s, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = c.strokeStyle = COL[s]; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  if (s === 0) { c.lineWidth = 2.6; c.arc(0, -7, 2.1, 0, 7); c.moveTo(0, -4.6); c.lineTo(0, 8); c.moveTo(-4, -1.5); c.lineTo(4, -1.5); c.moveTo(-7, 3); c.quadraticCurveTo(-5.5, 8.5, 0, 8.5); c.quadraticCurveTo(5.5, 8.5, 7, 3); c.stroke(); }
  else if (s === 1) { c.moveTo(0, -10); c.quadraticCurveTo(8, -2, 7, 4); c.quadraticCurveTo(5, 9.5, 0, 9.5); c.quadraticCurveTo(-5, 9.5, -7, 4); c.quadraticCurveTo(-6.5, 0, -3, -2.5); c.quadraticCurveTo(-3, 1, -1, 1); c.quadraticCurveTo(1, -3, 0, -10); c.fill(); }
  else if (s === 2) { c.lineWidth = 3; for (const o of [-5.5, .5, 6.5]) { c.moveTo(-8, o); c.quadraticCurveTo(-4, o - 5, 0, o); c.quadraticCurveTo(4, o + 5, 8, o); } c.stroke(); }
  else { c.moveTo(3, -10); c.lineTo(-7, 2); c.lineTo(-1, 2); c.lineTo(-3, 10); c.lineTo(7, -2.5); c.lineTo(1, -2.5); c.closePath(); c.fill(); }
  c.restore();
}
const round = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); };
const faces = new Map();
export function face(s, r) { // s: suit, or -1 for the back
  const k = s < 0 ? 'back' : s * 10 + r; let v = faces.get(k); if (v) return v; v = document.createElement('canvas'); v.width = W * Q; v.height = HT * Q; const c = v.getContext('2d'); c.scale(Q, Q); round(c, 1.2, 1.2, W - 2.4, HT - 2.4, 4); c.fillStyle = s < 0 ? '#23456b' : PAPER; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
  if (s < 0) { c.strokeStyle = '#e0b84c'; c.lineWidth = 1.4; round(c, 5, 5, W - 10, HT - 10, 2); c.stroke(); c.beginPath(); for (let i = 0; i < 4; i++) { const y = 10 + i * 7; c.moveTo(8, y); c.quadraticCurveTo(12, y - 4, 15, y); c.quadraticCurveTo(18, y + 4, 22, y); } c.stroke(); }
  else { c.fillStyle = COL[s]; c.font = '900 21px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(r === 1 ? 'A' : String(r), W / 2, 19.5); pip(c, s, W / 2, 30, .92); }
  faces.set(k, v); return v;
}
const put = (c, s, r, x, y, h, rot = 0, squash = 1) => { const w = h * W / HT; c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (squash !== 1) c.scale(Math.max(.08, Math.abs(squash)), 1); c.drawImage(squash < 0 ? face(-1) : face(s, r), -w / 2, -h / 2, w, h); c.restore(); };
const word = (c, t, x, y, px, col) => { c.font = `800 ${px}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = px * .3; c.strokeStyle = '#081318e6'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
// What a friend sees when all they were told is which hand it was.
const LIKE = [[[0, 8], [1, 2], [2, 5], [3, 7], [0, 3]], [[0, 6], [2, 6], [1, 2], [3, 8], [0, 4]], [[0, 6], [2, 6], [1, 3], [3, 3], [0, 8]], [[0, 5], [1, 5], [2, 5], [3, 8], [0, 2]], [[0, 3], [1, 4], [3, 5], [2, 6], [0, 7]], [[2, 1], [2, 3], [2, 4], [2, 6], [2, 8]], [[0, 7], [1, 7], [3, 7], [2, 4], [0, 4]], [[0, 8], [1, 8], [2, 8], [3, 8], [1, 3]], [[1, 4], [1, 5], [1, 6], [1, 7], [1, 8]]].map(l => l.map(([s, r]) => ({ s, r })));
export const GLOW = ['#e8e2d0', '#e8e2d0', '#cfe6ea', '#ffe2a3', '#ffd257', '#ffd257', '#ffb84a', '#ff9a5a', '#ffe9a0'];
// ---------- your hand, laid out by your feet ----------
export function handHud(r, c, w, X, Y) {
  if (!w.body.bar.some(s => s === 'dealt' || s === 'callit' || s === 'riffle') || w.zone.def.town || w.derby) return; const l = handOf(w); if (!l.length) return;
  const k = rankOf(l), dud = loose(l), h = 23, gap = 15.5, order = [...l].sort((a, b) => dud.includes(a) - dud.includes(b) || a.r - b.r), y0 = Y + 28, ante = w.me.buffs.some(b => b.id === 'ante');
  order.forEach((q, i) => { const age = w.time - (q.at ?? -9), up = r.calm ? 0 : Math.max(0, 1 - age * 5) * 12, x = X + (i - (order.length - 1) / 2) * gap; c.globalAlpha = k && dud.includes(q) ? .62 : 1; put(c, q.s, q.r, x, y0 - up - (k && !dud.includes(q) ? 3 : 0), h); }); c.globalAlpha = 1;
  if (k) word(c, HANDS[k], X, y0 + 24, 12, GLOW[k]); if (ante) { c.strokeStyle = '#ffb35c'; c.lineWidth = 2; const wd = (order.length - 1) * gap / 2 + 13; round(c, X - wd, y0 - 17, wd * 2, 31, 6); c.stroke(); }
}
export function cardShot(r, c, s) { const [X, Y0] = iso(s.x, s.y), i = Math.max(0, ['phys', 'fire', 'cold', 'storm'].indexOf(s.el)), t = r.calm ? 1 : r.t * 17 + s.x; c.fillStyle = 'rgba(8,14,20,.28)'; c.beginPath(); c.ellipse(X, Y0, 8, 4, 0, 0, 7); c.fill(); c.save(); c.translate(X, Y0 - 20); c.scale(1, .72); c.rotate(t); c.drawImage(face(i, 1 + Math.floor(Math.abs(s.vx * 7)) % 8), -8, -11, 16, 22); c.restore(); }
// ---------- on the floor ----------
export function cardGround(r, c, f) {
  const [X, Y] = iso(f.x, f.y), R = f.r * 45.25, q = f.t / f.dur; c.save();
  if (f.k === 'showdown' && f.t < f.land) { const u = f.t / f.land; c.globalAlpha = .3 + u * .4; c.lineWidth = 2.6; c.strokeStyle = GLOW[f.rank]; c.beginPath(); c.ellipse(X, Y, R, R / 2, 0, 0, 7); c.stroke(); c.globalAlpha = .28; c.fillStyle = '#1c6b4a'; c.beginPath(); c.ellipse(X, Y, R * u, R / 2 * u, 0, 0, 7); c.fill(); }
  else if (f.k === 'court') { c.globalAlpha = .5 * Math.min(1, f.t * 4, (f.dur - f.t) * 3); c.strokeStyle = '#e0b84c'; c.lineWidth = 2; const z = f.sk.out * 45.25; c.setLineDash([3, 9]); c.beginPath(); c.ellipse(X, Y, z, z / 2, 0, 0, 7); c.stroke(); }
  else if (f.k === 'shower') { c.globalAlpha = .3 * Math.min(1, f.t * 5, (f.dur - f.t) * 3); c.fillStyle = '#04141c'; c.beginPath(); c.ellipse(X, Y, R, R / 2, 0, 0, 7); c.fill(); c.globalAlpha *= 2.6; c.strokeStyle = '#f7f0dc'; c.lineWidth = 2; c.stroke(); for (let i = 0; i < f.dur * 22; i++) { const down = f.t - .4 - i * .055; if (down < .1) break; const a = hash(i) * TAU, d = Math.sqrt(hash(i + 50)) * f.r * .95, [x, y] = iso(f.x + C(a) * d, f.y + S(a) * d); c.globalAlpha = Math.max(0, Math.min(1, (f.dur - f.t) * 3)); c.save(); c.translate(x, y); c.scale(1, .5); c.rotate(hash(i + 9) * 6); c.drawImage(face(i % 4, 1 + i % 8), -8, -11, 16, 22); c.restore(); } }
  else if (f.k === 'fallen') for (let i = 0; i < 15; i++) { const u = ease(q * 2), a = hash(i) * TAU, d = f.r * (.25 + hash(i + 20) * .7) * u, [x, y] = iso(f.x + C(a) * d, f.y + S(a) * d); c.globalAlpha = Math.min(1, (1 - q) * 2.5); c.save(); c.translate(x, y - S(Math.min(1, q * 2) * Math.PI) * 26 * hash(i + 3)); c.scale(1, .5); c.rotate(hash(i + 9) * 6 + (r.calm ? 0 : u * 4)); c.drawImage(face(i % 3 ? i % 4 : -1, 1 + i % 8), -9, -13, 18, 26); c.restore(); }
  c.restore();
}
// ---------- standing up ----------
const COATS = [['#cf4f1f', '#ffd98a'], ['#1f7fb0', '#dff3f8'], ['#7546c4', '#ffe08a']];
// A card with a face, two legs, and somewhere to be.
function person(c, i, X, Y, t, still, hit) {
  const [m, d] = COATS[i], st = still ? 0 : S(t * 9 + i * 2) * 5, bob = still ? 0 : Math.abs(C(t * 9 + i * 2)) * 2.5; c.save(); c.translate(X, Y); c.fillStyle = 'rgba(8,14,20,.36)'; c.beginPath(); c.ellipse(0, 0, 13, 6, 0, 0, 7); c.fill(); c.lineCap = c.lineJoin = 'round';
  for (const [col, w] of [[INK, 6.5], ['#2b3848', 3.4]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-5, -14); c.lineTo(-5 + st, -2); c.lineTo(-1 + st, -1); c.moveTo(5, -14); c.lineTo(5 - st, -2); c.lineTo(9 - st, -1); c.stroke(); } c.translate(0, -13 - bob); c.rotate(st * .012 + (hit ? .2 : 0));
  round(c, -14, -40, 28, 40, 5); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); round(c, -10, -20, 20, 17, 3); c.fillStyle = m; c.fill(); c.lineWidth = 1.6; c.stroke(); c.strokeStyle = d; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-9, -18); c.lineTo(9, -5); c.moveTo(9, -18); c.lineTo(-9, -5); c.stroke();
  c.fillStyle = '#e8b892'; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.ellipse(0, -27, 7, 7.5, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; for (const e of [-2.6, 2.6]) { c.beginPath(); c.arc(e, -27.5, 1.2, 0, 7); c.fill(); }
  if (i === 2) { c.fillStyle = '#efe6d2'; c.beginPath(); c.moveTo(-6, -24); c.quadraticCurveTo(0, -13, 6, -24); c.quadraticCurveTo(0, -21, -6, -24); c.fill(); c.lineWidth = 1.4; c.stroke(); } else if (i === 1) { c.strokeStyle = '#a3203b'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-2, -23.5); c.quadraticCurveTo(0, -22, 2, -23.5); c.stroke(); } else { c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3, -23); c.lineTo(3, -24); c.stroke(); }
  c.fillStyle = i ? '#e8bd4f' : m; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); if (i) { const h = i === 2 ? 11 : 8; c.moveTo(-9, -33); c.lineTo(-10, -33 - h); c.lineTo(-4.5, -37); c.lineTo(0, -35 - h); c.lineTo(4.5, -37); c.lineTo(10, -33 - h); c.lineTo(9, -33); } else { c.moveTo(-10, -33); c.quadraticCurveTo(-8, -43, 3, -42); c.quadraticCurveTo(9, -41, 9, -33); } c.closePath(); c.fill(); c.stroke();
  if (!i) { c.strokeStyle = d; c.lineWidth = 2.6; c.beginPath(); c.moveTo(6, -40); c.quadraticCurveTo(13, -52, 18, -44); c.stroke(); } c.restore();
}
export function cardStand(r, c, f, w) {
  const [X, Y] = iso(f.x, f.y), q = f.t / f.dur, t = r.calm ? 0 : r.t; c.save();
  if (f.k === 'showdown') {
    const l = f.cards || LIKE[f.rank], [A, B] = iso(f.sx, f.sy), big = 34 + f.rank * 1.2, out = Math.max(0, (f.t - f.land - .45) / .3); c.globalAlpha = 1 - Math.min(1, out);
    l.forEach((p, i) => { const u = ease((f.t - i * .025) / f.land), o = i - (l.length - 1) / 2, x = A + (X + o * 23 - A) * u, y = B - 30 + (Y - 44 + Math.abs(o) * 3 - B + 30) * u - S(u * Math.PI) * 46; put(c, p.s, p.r, x, y, 20 + (big - 20) * u, o * .13 * u, r.calm ? 1 : u < 1 ? C(u * Math.PI * 2) : 1); });
    if (f.t > f.land * .8) word(c, HANDS[f.rank], X, Y - 96 - f.rank * 2, 15 + f.rank * 1.1, GLOW[f.rank]);
  } else if (f.k === 'court') { const k = Math.min(1, f.t * 4, (f.dur - f.t) * 4); c.globalAlpha = k; const p = courtAt(f, f.one), [x, y] = iso(p.x, p.y); person(c, f.one, x, y, t, r.calm, f.cd > f.sk.every - .16); }
  else if (f.k === 'shower') { c.globalAlpha = 1; for (let i = 0; i < f.dur * 22; i++) { const u = f.t < .4 ? -1 : (f.t - .4 - i * .055) / .22; const a = hash(i) * TAU, d = Math.sqrt(hash(i + 50)) * f.r * .95; if (f.t < .4 && i < 24) { const v = Math.max(0, f.t / .4 - hash(i) * .25), [x, y] = iso(f.x, f.y); put(c, i % 4, 1 + i % 8, x + (hash(i + 4) - .5) * 70 * v, y - 30 - v * 260, 18, i, r.calm ? 1 : C(t * 9 + i)); } else if (u > -.9 && u < .55) { const [x, y] = iso(f.x + C(a) * d, f.y + S(a) * d); put(c, i % 4, 1 + i % 8, x + (.55 - u) * 14, y - (.55 - u) * 150, 21, .25); } } }
  else if (f.k === 'spiral') { const u = f.t < .45 ? f.t / .45 * .25 : .25 + ease((f.t - .45) / .5) * .75; c.globalAlpha = Math.min(1, (1 - q) * 3); for (let i = 0; i < 32; i++) { const a = i / 32 * TAU * 3 + (r.calm ? 0 : f.t * 9), d = f.r * u * (.35 + i / 32 * .65), [x, y] = iso(f.x + C(a) * d, f.y + S(a) * d); put(c, i % 4, 1 + (i >> 2), x, y - 24 - (1 - u) * i, 20, a, r.calm ? 1 : C(f.t * 11 + i)); } }
  c.restore();
}
// Two storeys and a roof. It leans a little when somebody is looking.
export function drawHouse(r, c, o) {
  const [X, Y] = iso(o.x, o.y), k = ease(o.t * 3.5), shake = r.calm ? 0 : o.near > 0 ? S(r.t * 38) * 2.4 * Math.min(1, o.near * 2) : S(r.t * 2) * .4, big = o.r > 3 ? 1.25 : o.r < 2.3 ? .85 : 1; c.save(); c.translate(X, Y); c.fillStyle = 'rgba(8,14,20,.36)'; c.beginPath(); c.ellipse(0, 0, 30 * big, 14 * big, 0, 0, 7); c.fill(); c.strokeStyle = '#ffe2a3'; c.globalAlpha = .55; c.lineWidth = 2; c.setLineDash([7, 7]); const R = o.r * 45.25; c.beginPath(); c.ellipse(0, 0, R, R / 2, 0, 0, 7); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; c.scale(big, big * k);
  const tent = (x, y, i) => { put(c, i % 4, 1 + i % 8, x - 6, y - 14, 31, .36 + shake * .012); put(c, (i + 1) % 4, 1 + (i * 3) % 8, x + 6, y - 14, 31, -.36 + shake * .012); }, flat = (x, y) => { c.save(); c.translate(x, y); c.scale(1, .3); c.rotate(Math.PI / 2); c.drawImage(face(-1), -11, -15, 22, 30); c.restore(); };
  tent(-16, 0, 1); tent(16, 0, 6); flat(-9 + shake * .3, -28); flat(9 + shake * .3, -28); tent(shake * .6, -29, 3); if (o.r > 3) { flat(shake, -57); tent(shake * 1.2, -58, 8); } c.restore();
}
