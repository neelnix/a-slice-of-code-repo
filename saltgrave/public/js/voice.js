// Voices. Nobody says real words: a tone is shaped into the vowels of the line on the screen, with a breath or a tap where its
// consonants are, so it goes on as long as the line does, goes up at a question, and everybody has their own way of doing it.
import { desk } from './audio.js';
// pitch in hertz, size of the mouth (1 is a grown woman, less is larger), syllables a second, the grain of it, and a habit
const V = (p, size = 1, rate = 7.5, wave = 'sawtooth', habit = '') => ({ p, size, rate, wave, habit });
export const VOICES = {
  Odile: V(205, .97, 8.4), Wick: V(98, .8, 5.4, 'sawtooth', 'creak'), Marn: V(120, .82, 6.6), Ruda: V(176, .92, 7), Pell: V(142, .88, 8.8), 'Sister Anse': V(190, 1, 6), Tam: V(330, 1.27, 9, 'triangle'), Corrie: V(236, 1.06, 8.6), Ness: V(222, 1.04, 7.8), Dot: V(262, 1.12, 9.4, 'triangle'), Winkle: V(156, .9, 9, 'square', 'lilt'),
  Oona: V(214, 1.02, 6.4), Nat: V(132, .86, 7.4), Perrin: V(146, .88, 7), Wren: V(248, 1.1, 8.4), 'Mr Tagg': V(108, .8, 6.2, 'square'), Joan: V(182, .95, 7.2), 'Mrs. Cuttle': V(228, 1, 7.8, 'sawtooth', 'lilt'), 'Constable Tench': V(92, .76, 6, 'square'), 'Mrs Dray': V(244, 1.02, 5.2, 'sawtooth', 'shake'), 'Button Lowe': V(350, 1.32, 9.8, 'triangle', 'lilt'), 'Mr Bray': V(88, .74, 5.6, 'square', 'lilt'),
  'Colonel Thrale': V(104, .78, 6.8, 'square'), Iris: V(226, 1.05, 7), Marrable: V(116, .82, 6.4), Ansel: V(150, .9, 7.6), 'Doctor Quill': V(138, .86, 8.4), Hesper: V(208, 1, 6.6), 'Old Fenn': V(102, .82, 5, 'sawtooth', 'creak'), 'Sister Wren': V(236, 1.06, 7), Dory: V(256, 1.1, 8.8), 'Brother Tolliver': V(112, .8, 5.8), Mim: V(310, 1.24, 8.6, 'triangle'), Evens: V(126, .84, 6.8),
  'Mab Garrity': V(170, .92, 7.6, 'sawtooth', 'creak'), 'Ensign Pole': V(158, .92, 8.6), 'Nan Brandt': V(196, .96, 5.8, 'sawtooth', 'shake'), 'Verger Toms': V(110, .82, 5.4, 'sawtooth', 'shake'), 'Cousin Bette': V(232, 1.04, 8.8, 'sawtooth', 'lilt'), Eoin: V(144, .88, 7.4), 'Widow Prynne': V(178, .94, 5.6), 'Percy Lomax': V(152, .9, 9), 'Ottoline Grubb': V(168, .9, 6.6, 'square', 'lilt'), 'Mrs. Lovell': V(212, 1, 7.2), 'Miss Tansy Bell': V(270, 1.12, 8, 'triangle', 'lilt'),
};
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }, WAVES = ['sawtooth', 'sawtooth', 'triangle', 'square'], HABITS = ['', '', 'lilt', 'creak', 'shake'];
/** Whose voice it is. Somebody nobody has thought about gets one from their name, always the same. */
export function voiceOf(name) { const n = String(name || '').split(',')[0].trim(); if (Object.hasOwn(VOICES, n)) return VOICES[n]; const h = hash(n), u = (h % 1000) / 1000; return V(Math.round(100 + u * 150), .82 + u * .26, 6 + (h >>> 10) % 30 / 10, WAVES[(h >>> 16) % 4], HABITS[(h >>> 20) % 5]); }
/** The great ones: low, wide and slow, and no two the same. */
export function giantVoice(name, r = .8) { const h = hash(String(name)), u = (h % 1000) / 1000, big = Math.max(0, Math.min(1, (r - .5) / .9)); return V(Math.round(104 - big * 40 + u * 34), .8 - big * .16 + u * .05, 4.4 + (h >>> 10) % 20 / 10, (h >>> 16) % 3 ? 'sawtooth' : 'square', ['creak', 'shake', 'lilt'][(h >>> 20) % 3]); }
// ---------- from a line to what is sung ----------
const MOUTH = { a: [800, 1250], e: [500, 1850], i: [320, 2350], o: [500, 880], u: [340, 760] }, MOST = 15;
/** One entry a syllable: { v: vowel, c: 'tap' | 'hiss' | 'hum' | '', gap: rest before it, end: '' | '.' | '?' | '!' } */
export function syllables(text) {
  const out = []; let gap = 0; for (const w of String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z']+|\d+|[.,!?;:…]/g) || []) {
    if (/[.,!?;:…]/.test(w)) { const l = out[out.length - 1]; if (l && w !== ',') l.end = w === '?' ? '?' : w === '!' ? '!' : '.'; gap = w === ',' ? .09 : .16; continue; }
    const word = /\d/.test(w) ? 'one' : w.replace(/([^aeiouy])e(s?)$/, (m, a, b, i) => i > 0 ? a + b : m), parts = word.match(/[^aeiouy]*[aeiouy]+/g) || ['uh']; parts.forEach((q, i) => { const m = /^([^aeiouy]*)([aeiouy]+)/.exec(q) || ['', '', 'u'], c = m[1].slice(-1) === 'h' ? m[1].slice(-2) : m[1].slice(-1), v = m[2][0] === 'y' ? 'i' : m[2][0]; out.push({ v, c: !c ? '' : /^(s|f|z|v|h|x|c|sh|th|ch|ph)$/.test(c) ? 'hiss' : /^[mnlrwj]/.test(c) ? 'hum' : 'tap', gap: i ? 0 : gap || .012, end: '' }); gap = 0; });
    if (out.length >= MOST && !out[MOST - 1].end) { out.length = MOST; }
    if (out.length >= MOST) break;
  } if (out.length) out[out.length - 1].end ||= '.'; return out;
}
/** Where each syllable goes in time and how high: pure, so it can be tested without ears. */
export function tune(text, v) {
  const l = syllables(text), seed = hash(String(text)); let at = 0; const len = 1 / v.rate; return l.map((s, i) => { at += s.gap; const u = (seed >>> i % 24 & 7) / 7 - .5, near = l.slice(i, i + 2).find(q => q.end)?.end, fall = 1.090 - .2 * i / Math.max(5, l.length), last = !!s.end, d = len * (last ? 1.5 : .86 + u * .3); let f = v.p * fall * (1 + u * (v.habit === 'lilt' ? .34 : .17)); if (near === '?') f *= last ? 1.34 : 1.12; else if (near === '!') f *= last ? 1.02 : 1.2; else if (last) f *= .86; const o = { ...s, t: at, d, f, loud: near === '!' ? 1.2 : 1 }; at += d; return o; });
}
let now = null;
export const hush = () => { if (now) { const { g, o, c } = now; now = null; try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .02); o.stop(c.currentTime + .12); } catch { /* it had finished */ } } };
/** Say it. Whoever was speaking stops. Returns how long it takes, or 0 when nothing can be heard. */
export function say(text, v, loud = 1) {
  const D = desk(); if (!D || !v) return 0; const l = tune(text, v); if (!l.length) return 0; hush(); const { ac: c, out, noise } = D, t0 = c.currentTime + .03, g = c.createGain(), o = c.createOscillator(), body = c.createGain(), end = l[l.length - 1].t + l[l.length - 1].d;
  g.gain.value = 0; g.connect(out); o.type = v.wave; o.frequency.setValueAtTime(l[0].f, t0); body.gain.value = v.wave === 'triangle' ? .62 : v.wave === 'square' ? .8 : 1; o.connect(body);
  const [A, B] = [[0, 5, 1], [1, 9, .62]].map(([i, q, k]) => { const b = c.createBiquadFilter(), e = c.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(MOUTH[l[0].v][i] * v.size, t0); e.gain.value = k; body.connect(b).connect(e).connect(g); return b; }), low = c.createBiquadFilter(), lg = c.createGain(); low.type = 'lowpass'; low.frequency.value = v.p * 1.6; lg.gain.value = .16; body.connect(low).connect(lg).connect(g);
  if (v.habit === 'creak' || v.habit === 'shake') { const w = c.createOscillator(), k = c.createGain(); w.frequency.value = v.habit === 'creak' ? 31 : 6.2; if (v.habit === 'creak') { k.gain.value = .45; w.connect(k).connect(body.gain); } else { k.gain.value = v.p * .045; w.connect(k).connect(o.frequency); } w.start(t0); w.stop(t0 + end + .1); }
  const top = .5 * loud; for (const s of l) {
    const t = t0 + s.t, soft = s.c === 'tap' ? .035 : s.c === 'hiss' ? .05 : .02, peak = top * s.loud; g.gain.setTargetAtTime(s.c === 'hum' ? peak * .35 : 0, Math.max(t0, t - .012), .010); g.gain.setTargetAtTime(peak, t + soft, .014); g.gain.setTargetAtTime(peak * .55, t + s.d * .72, .03);
    o.frequency.setTargetAtTime(s.f, t, .022); if (s.end === '?') o.frequency.setTargetAtTime(s.f * 1.22, t + s.d * .4, .05); const m = MOUTH[s.v]; A.frequency.setTargetAtTime(m[0] * v.size, t, .018); B.frequency.setTargetAtTime(m[1] * v.size, t, .018);
    if (s.c === 'tap' || s.c === 'hiss') { const n = c.createBufferSource(), f = c.createBiquadFilter(), e = c.createGain(), hiss = s.c === 'hiss', long = hiss ? .06 : .014; n.buffer = noise; f.type = hiss ? 'highpass' : 'bandpass'; f.frequency.value = (hiss ? 3600 : 1500) * v.size; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime((hiss ? .035 : .11) * loud, t + .006); e.gain.setTargetAtTime(0, t + long, .012); n.connect(f).connect(e).connect(out); n.start(t, .1 + (s.f * 7 % 60) / 100); n.stop(t + long + .08); }
  }
  g.gain.setTargetAtTime(0, t0 + end - .02, .03); o.start(t0); o.stop(t0 + end + .25); now = { g, o, c }; o.onended = () => { if (now?.o === o) now = null; }; return end;
}
