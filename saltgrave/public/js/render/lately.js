// The last few seconds, kept as small pictures all the time, so that when something is worth showing it has been caught already.
import { makeGif } from './gif.js';
export const SIDE = 288, STRIP = 34, KEEP = 2; const RATE = 9, LONG = 4;
export class Lately {
  constructor() { this.l = []; this.spare = []; this.kept = []; this.t = 0; this.wait = null; this.on = true; }
  /** After the picture is painted. cv: the game's canvas. slow: a phone with its hands full already. */
  take(cv, slow = false, now = performance.now()) {
    const dt = Math.min(.4, Math.max(0, (now - this.last) / 1000 || 0)); this.last = now; if (!this.on) return; this.t += dt; const every = 1 / (slow ? 5 : RATE); if (this.wait && (this.wait.in -= dt) <= 0) { const w = this.wait; this.wait = null; this.hold(w.name); } if (this.t < every) return;
    const w = cv.width, h = cv.height, s = Math.min(w, Math.round(h * .62)); if (s < 40) return; const f = this.spare.pop() || room(); f.ms = Math.min(400, this.t * 1000); this.t = 0; f.c.drawImage(cv, (w - s) / 2, Math.max(0, (h - s) / 2 - s * .06), s, s, 0, 0, SIDE, SIDE); this.l.push(f); let long = 0; for (const q of this.l) long += q.ms; while (long > LONG * 1000 && this.l.length > 1) { long -= this.l[0].ms; this.spare.push(this.l.shift()); }
  }
  /** Something worth keeping has just happened. A moment more, and then it is put by. */
  mark(name, after = 1.3) { if (!this.wait || this.wait.name !== name) this.wait = { name, in: after }; }
  hold(name) { if (this.l.length < 6) return; const old = this.kept.findIndex(k => k.name === name), out = old >= 0 ? this.kept.splice(old, 1) : this.kept.length >= KEEP ? [this.kept.pop()] : []; for (const k of out) this.spare.push(...k.l); this.kept.unshift({ name, l: this.l }); this.l = []; }
  /** Somewhere else, somebody else: nothing from before belongs in the same strip. */
  cut() { this.spare.push(...this.l.splice(0)); this.t = -.3; }
  drop() { this.l = []; this.spare = []; this.kept = []; this.wait = null; }
  get strips() { return [...this.l.length >= 6 ? [{ name: 'Just now', l: this.l }] : [], ...this.kept]; }
}
const room = () => { const cv = document.createElement('canvas'); cv.width = cv.height = SIDE; const c = cv.getContext('2d', { alpha: false }); c.imageSmoothingQuality = 'medium'; return { cv, c, ms: 0 }; };
/** One picture of the strip with its words underneath. */
export function paintOne(c, f, words, who) {
  c.drawImage(f.cv, 0, 0); c.fillStyle = '#0f2b31'; c.fillRect(0, SIDE, SIDE, STRIP); c.fillStyle = '#ffd98a'; c.fillRect(0, SIDE, SIDE, 2); c.textBaseline = 'middle'; c.textAlign = 'right'; c.font = '700 14px Grenze, Georgia, serif'; c.fillStyle = '#ffd98a'; c.fillText('Saltgrave', SIDE - 10, SIDE + STRIP / 2 + 1); const room = SIDE - 30 - c.measureText('Saltgrave').width; c.textAlign = 'left'; c.fillStyle = '#f1e6cb'; let n = 15, t = words || who; do c.font = `600 ${n}px "Alegreya Sans", system-ui, sans-serif`; while (c.measureText(t).width > room && --n > 10); while (t.length > 3 && c.measureText(t).width > room) t = t.slice(0, -2) + '…'; c.fillText(t, 10, SIDE + STRIP / 2 + 1);
}
export async function develop(l, { words = '', who = '', slow = false, tick } = {}) {
  const cv = document.createElement('canvas'); cv.width = SIDE; cv.height = SIDE + STRIP; const c = cv.getContext('2d', { alpha: false, willReadFrequently: true }), frames = l.map((f, i) => { paintOne(c, f, words, who); return { px: c.getImageData(0, 0, SIDE, SIDE + STRIP).data, ms: f.ms * (slow ? 2 : 1) + (i === l.length - 1 ? 700 : 0) }; }); const g = await makeGif(frames, SIDE, SIDE + STRIP, { tick });
  return new Promise((ok, no) => { const r = new window.FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(new window.Blob([g], { type: 'image/gif' })); });
}
