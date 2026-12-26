// A company's flag: cloth, pattern and whatever somebody drew on it, and the way it moves on its pole.
import { FLAGC } from '../core/company.js'; import { chalkLine } from './slate.js';
export const FW = 150, FH = 100;
export function paintFlag(c, f, w, h) {
  const a = FLAGC[f.a], b = FLAGC[f.b]; c.save(); c.scale(w / FW, h / FH); c.fillStyle = a; c.fillRect(0, 0, FW, FH); c.fillStyle = b;
  if (f.p === 1) c.fillRect(FW / 2, 0, FW / 2, FH); else if (f.p === 2) c.fillRect(0, FH / 2, FW, FH / 2); else if (f.p === 3) for (let i = 1; i < 7; i += 2) c.fillRect(0, i * FH / 7, FW, FH / 7); else if (f.p === 4) { c.beginPath(); c.moveTo(0, FH); c.lineTo(FW, 0); c.lineTo(FW, FH); c.fill(); }
  else if (f.p === 5) { c.fillRect(FW * .5 - 10, 0, 20, FH); c.fillRect(0, FH / 2 - 10, FW, 20); } else if (f.p === 6) { c.fillRect(0, 0, FW, 10); c.fillRect(0, FH - 10, FW, 10); c.fillRect(0, 0, 10, FH); c.fillRect(FW - 10, 0, 10, FH); } else if (f.p === 7) { c.fillRect(FW / 2, 0, FW / 2, FH / 2); c.fillRect(0, FH / 2, FW / 2, FH / 2); }
  c.translate(25, 0); for (const s of f.s) chalkLine(c, s.p, FLAGC[s.c], 5.5); c.restore();
}
let cloth = null, key = '';
/** The cloth is painted once and then only bent. */
export function clothOf(f) { const k = JSON.stringify(f); if (k !== key || !cloth) { key = k; cloth ||= document.createElement('canvas'); cloth.width = 150; cloth.height = 100; paintFlag(cloth.getContext('2d'), f, 150, 100); } return cloth; }
export function waveFlag(c, src, x, y, w, h, t, still = false) {
  const n = Math.max(15, Math.round(w / 7)), sw = src.width / n; for (let i = 0; i < n; i++) { const q = i / n, dy = still ? 0 : Math.sin(t * 3.4 - q * 5) * h * .07 * q, k = still ? 0 : Math.cos(t * 3.4 - q * 5) * q; c.drawImage(src, i * sw, 0, sw, src.height, x + q * w, y + dy, w / n + .6, h); if (Math.abs(k) > .08) { c.fillStyle = k > 0 ? `rgba(255,255,255,${k * .2})` : `rgba(8,20,30,${-k * .28})`; c.fillRect(x + q * w, y + dy, w / n + .6, h); } }
}
/** On its pole, foot at x, y. */
export function drawPole(c, f, x, y, t, still) {
  c.save(); c.translate(x, y); c.fillStyle = '#0a171c55'; c.beginPath(); c.ellipse(0, 0, 13, 6, 0, 0, 7); c.fill(); c.lineCap = 'round'; c.strokeStyle = '#10252b'; c.lineWidth = 6.5; c.beginPath(); c.moveTo(0, -1); c.lineTo(0, -92); c.stroke(); c.strokeStyle = '#b98a54'; c.lineWidth = 3.4; c.stroke(); c.fillStyle = '#10252b'; c.fillRect(-1, -92.5, 53, 1.6); waveFlag(c, clothOf(f), 1.5, -91, 51, 34, t, still);
  c.fillStyle = '#ffd65a'; c.strokeStyle = '#10252b'; c.lineWidth = 2; c.beginPath(); c.arc(0, -95, 4, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#7d8a8c'; for (const [a, b, r] of [[-7, 0, 4.5], [6, 1, 5], [0, 3, 5]]) { c.beginPath(); c.ellipse(a, b, r, r * .7, 0, 0, 7); c.fill(); c.stroke(); } c.restore();
}
