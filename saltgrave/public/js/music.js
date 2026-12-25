// A tune for every zone. Four layers: bass and chords always, a lead that comes and goes, and drums that
// arrive when something is after you. Notes are scale steps, so nothing can be out of key.
const MODE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], harmonic: [0, 2, 3, 5, 7, 8, 11] };
// key: midi note of step 0. beat: seconds per step. bar: steps in a bar. chords: root step of each bar.
// a, b: the two halves of the melody. A number is a step (7 is an octave up), "." a rest, "-" a held note.
export const TUNES = {
  quay:    { key: 62, mode: 'minor', beat: .27, bar: 6, chords: [0, 5, 3, 4], lead: 'reed', arp: [0, 2, 4, 2, 4, 2], a: '0 - 2 4 - 4 5 - 4 2 - - 3 - 5 7 - 5 4 - - - . .', b: '7 - 6 5 - 4 5 - 4 2 - 0 3 - 2 1 - 2 0 - - - . .' },
  tide:    { key: 62, mode: 'major', beat: .23, bar: 6, chords: [0, 5, 3, 4], lead: 'reed', arp: [0, 2, 4, 7, 4, 2], a: '0 - 2 4 - 4 5 - 4 2 - - 3 - 5 7 - 5 4 - - - 4 5', b: '7 - 6 5 - 4 5 - 4 2 - 0 3 - 2 1 - 2 0 - - 0 - -' },
  galley:  { key: 62, mode: 'major', beat: .24, bar: 6, chords: [0, 3, 0, 4], lead: 'pluck', arp: [0, 4, 2, 4, 7, 4], a: '4 - 4 5 - 4 5 - 7 5 - 3 4 - 2 0 - 2 4 - - - 2 3', b: '7 - 7 8 - 7 5 - 7 10 - 9 7 - 5 4 - 2 4 - - - . .' },
  arcade:  { key: 65, mode: 'major', beat: .19, bar: 6, chords: [0, 4, 5, 4], lead: 'pluck', arp: [0, 7, 4, 7, 4, 7], a: '4 - 5 4 - 2 0 - 2 4 - - 5 - 6 7 - 5 4 - - - . 4', b: '7 - 8 9 - 7 8 - 6 7 - 5 4 - 5 6 - 4 7 - - - . .' },
  slot:    { key: 65, mode: 'harmonic', beat: .17, bar: 6, chords: [0, 4, 5, 4], lead: 'pluck', arp: [0, 7, 4, 7, 4, 7], a: '4 - 5 4 - 2 0 - 2 4 - - 5 - 6 7 - 5 4 - - - . 4', b: '7 - 8 9 - 7 8 - 6 7 - 5 4 - 5 6 - 4 7 - - - . .' },
  flats:   { key: 57, mode: 'dorian', beat: .3, bar: 8, chords: [0, 0, 3, 6], lead: 'pluck', arp: [0, 4, 7, 4, 2, 4, 7, 4], a: '4 - - 2 3 - - - 4 - 7 - 6 - - - 5 - - 3 4 - - - 1 - - - - . . .', b: '7 - - 8 9 - - - 8 - 7 - 4 - - - 5 - 4 - 3 - 2 - 0 - - - - . . .' },
  wreck:   { key: 55, mode: 'minor', beat: .31, bar: 6, chords: [0, 6, 5, 4], lead: 'reed', arp: [0, 4, 7, 9, 7, 4], a: '7 - 6 4 - - 6 - 5 3 - - 5 - 4 2 - 0 1 - - - . .', b: '0 - 2 4 - 7 6 - 4 6 - - 5 - 7 5 - 4 4 - - - . .' },
  chapel:  { key: 50, mode: 'minor', beat: .42, bar: 8, chords: [0, 3, 5, 4], lead: 'choir', arp: [0, 4, 7, 9, 11, 9, 7, 4], a: '7 - - - 8 - 9 - 10 - - - 9 - - - 9 - 8 - 7 - 5 - 8 - - - - - . .', b: '11 - - - 10 - 9 - 10 - - - 7 - - - 9 - - - 8 - 7 - 6 - - - - - . .' },
  crypt:   { key: 48, mode: 'phrygian', beat: .36, bar: 8, chords: [0, 1, 0, 6], lead: 'bell', arp: [0, 7, 4, 7, 2, 7, 4, 7], a: '7 - - . 8 - - . 8 - - . . 7 . . 4 - - . 5 - 4 . 1 - - - . . . .', b: '9 - - . 8 - - . 8 - 7 - 5 - - . 4 - - . 2 - - . 6 - - - . . . .' },
  foundry: { key: 45, mode: 'harmonic', beat: .24, bar: 8, chords: [0, 3, 5, 4], lead: 'brass', arp: [0, 0, 7, 0, 4, 0, 7, 0], drums: .35, a: '0 - . 0 2 - 4 - 5 - 4 - 2 - . . 0 - . 0 2 - 4 - 6 - - - 4 - . .', b: '7 - . 7 6 - 4 - 5 - 7 - 5 - . . 5 - . 5 4 - 2 - 1 - - - 4 - . .' },
  throne:  { key: 47, mode: 'minor', beat: .4, bar: 6, chords: [0, 5, 1, 4], lead: 'choir', arp: [0, 4, 7, 11, 7, 4], a: '4 - - 7 - - 6 - 5 4 - - 5 - - 3 - 1 4 - - - . .', b: '9 - - 8 - 7 7 - - 5 - - 8 - 7 5 - 3 4 - - - . .' },
  shelf:   { key: 60, mode: 'dorian', beat: .28, bar: 8, chords: [0, 3, 0, 4], lead: 'pluck', arp: [0, 2, 4, 7, 9, 7, 4, 2], a: '4 - 5 - 7 - - - 5 - 4 - 2 - - - 4 - 5 - 7 - 9 - 8 - - - - . . .', b: '9 - 8 - 7 - 5 - 7 - - - 4 - - - 2 - 4 - 5 - 4 - 1 - - - - . . .' },
  glass:   { key: 64, mode: 'lydian', beat: .3, bar: 8, chords: [0, 1, 0, 4], lead: 'bell', arp: [0, 4, 7, 11, 9, 7, 4, 2], a: '7 - - 9 - - 11 - 10 - - 8 - - . . 9 - - 7 - - 4 - 6 - - - - - . .', b: '14 - - 11 - - 9 - 10 - - 12 - - . . 11 - 9 - 7 - 4 - 3 - - - - - . .' },
  brink:   { key: 45, mode: 'phrygian', beat: .38, bar: 8, chords: [0, 0, 1, 0], lead: 'reed', arp: [0, 7, 0, 8, 0, 7, 0, 4], a: '4 - - - - 5 4 - 2 - - - - - . . 5 - - - 4 - 2 - 0 - - - - - . .', b: '7 - - - 8 - 7 - 5 - - - 4 - . . 5 - 4 - 1 - - - 0 - - - - - . .' },
  drain:   { key: 52, mode: 'phrygian', beat: .29, bar: 6, chords: [0, 6, 5, 1], lead: 'bell', arp: [7, 4, 2, 0, 2, 4], a: '9 - 8 7 - 6 8 - 7 6 - 5 7 - 6 5 - 4 5 - - - . .', b: '4 - 5 6 - 7 6 - 7 8 - 9 9 - 7 5 - 2 1 - - - . .' },
  works:   { key: 48, mode: 'dorian', beat: .21, bar: 8, chords: [0, 0, 3, 4], lead: 'pluck', arp: [0, 4, 7, 4, 0, 4, 9, 4], drums: .3, tick: true, a: '0 . 0 . 4 . 2 . 3 . 3 . 5 . 4 . 7 . 5 . 5 . 3 . 4 . 4 . 1 . . .', b: '7 . 7 . 9 . 8 . 7 . 5 . 5 . 3 . 5 . 3 . 7 . 5 . 4 . 2 . 0 . . .' },
  above:   { key: 59, mode: 'lydian', beat: .34, bar: 6, chords: [0, 4, 1, 5], lead: 'choir', arp: [0, 4, 7, 9, 11, 14], a: '9 - - 7 - - 8 - - 6 - 4 8 - - 5 - - 7 - - - . .', b: '11 - - 9 - 7 11 - - 8 - - 10 - 9 8 - 5 5 - - - . .' },
  raft:    { key: 55, mode: 'dorian', beat: .26, bar: 6, chords: [0, 3, 0, 4], lead: 'reed', arp: [0, 4, 7, 9, 7, 4], a: '4 - 5 4 - 2 3 - 5 7 - 5 4 - 2 0 - 2 4 - - - . .', b: '7 - 9 8 - 7 10 - 9 7 - 5 7 - 5 4 - 2 1 - - - . .' },
  post:    { key: 57, mode: 'minor', beat: .28, bar: 8, chords: [0, 5, 3, 4], lead: 'pluck', arp: [0, 4, 7, 4, 2, 4, 7, 9], tick: true, a: '7 - . 7 6 - 4 - 5 - . 5 7 - 5 - 3 - . 3 5 - 7 - 6 - - - 4 - . .', b: '9 - 8 - 7 - 4 - 9 - 7 - 5 - - - 10 - 9 - 7 - 5 - 8 - - - 4 - . .' },
  farquay: { key: 45, mode: 'minor', beat: .42, bar: 6, chords: [0, 5, 3, 4], lead: 'bell', arp: [0, 7, 4, 2, 4, 7], a: '4 - - 2 - - 5 - - 4 - 2 3 - - 0 - - 1 - - - . .', b: '7 - - 9 - 8 7 - - 5 - - 7 - 5 3 - - 4 - - - . .' },
  reeds:   { key: 55, mode: 'lydian', beat: .3, bar: 6, chords: [0, 4, 5, 4], lead: 'reed', arp: [0, 4, 7, 9, 7, 4], a: '4 - - 2 - 4 6 - - 4 - - 5 - 4 2 - 1 4 - - - . .', b: '7 - - 9 - 8 7 - 4 - - - 8 - 7 5 - 4 4 - - - . .' },
  orchard: { key: 60, mode: 'major', beat: .25, bar: 6, chords: [0, 3, 4, 0], lead: 'pluck', arp: [0, 4, 2, 4, 7, 4], a: '4 - 5 4 - 2 5 - 7 5 - - 6 - 5 4 - 1 2 - - 0 . .', b: '7 - 9 8 - 7 5 - 4 5 - - 8 - 6 4 - 6 7 - - - . .' },
  spring:  { key: 64, mode: 'lydian', beat: .4, bar: 6, chords: [0, 1, 4, 0], lead: 'bell', arp: [0, 7, 4, 9, 7, 11], a: '7 - - - - 4 6 - - - . . 5 - - - - 2 4 - - - . .', b: '9 - - 8 - 7 11 - - - . . 8 - 7 5 - 6 7 - - - . .' },
  pier:    { key: 60, mode: 'major', beat: .2, bar: 6, chords: [0, 4, 3, 4], lead: 'reed', arp: [0, 4, 7, 0, 4, 7], a: '7 - 6 7 - 9 8 - 7 6 - 4 5 - 4 5 - 7 6 - 5 4 - .', b: '11 - 10 9 - 7 8 - 9 8 - 6 7 - 5 3 - 5 6 - 8 7 - .' },
  hotel:   { key: 53, mode: 'harmonic', beat: .33, bar: 8, chords: [0, 3, 0, 4], lead: 'pluck', arp: [0, 4, 2, 7, 4, 2, 7, 4], tick: true, a: '4 - . 3 4 - 7 - 5 - - 4 3 - . . 4 - . 2 0 - 2 - 1 - - - - - . .', b: '9 - . 8 7 - 4 - 7 - - 5 3 - . . 2 - 4 - 7 - 6 - 4 - - - - - . .' },
  // Everybody pulls on the one.
  lock:    { key: 55, mode: 'dorian', beat: .2, bar: 8, chords: [0, 3, 0, 4], lead: 'reed', arp: [0, 4, 7, 4, 0, 4, 7, 4], a: '0 - - 2 4 - 4 - 5 - 3 - 5 - 7 - 4 - - 2 0 - - - 4 - 6 5 4 - 1 -', b: '7 - - 6 7 - 4 - 5 - 7 - 10 - 8 - 7 - - 4 2 - 0 - 1 - 4 - 6 - - .' },
  hall:    { key: 57, mode: 'harmonic', beat: .22, bar: 6, chords: [0, 3, 4, 0], lead: 'reed', arp: [0, 4, 7, 0, 4, 7], a: '7 - 6 7 - 9 8 - 7 5 - - 6 - 8 6 - 4 7 - - - 4 6', b: '9 - 8 9 - 11 10 - 9 7 - - 8 - 6 4 - 6 7 - - 7 . .' },
  sands:   { key: 59, mode: 'lydian', beat: .37, bar: 8, chords: [0, 1, 0, 1], lead: 'pluck', arp: [0, 4, 9, 7, 4, 7, 9, 4], a: '4 - - - 6 - 4 - 5 - - - - - . . 4 - - - 2 - 0 - 1 - - - - - . .', b: '9 - - - 7 - 6 - 8 - - - 5 - . . 7 - 6 - 4 - 2 - 1 - - - - - . .' },
  halt:    { key: 57, mode: 'dorian', beat: .16, bar: 8, chords: [0, 0, 3, 4], lead: 'reed', arp: [0, 0, 7, 0, 0, 4, 7, 4], tick: true, a: '4 - - - 7 - - - 6 - - 4 5 - - - 3 - - - 5 - 4 - 2 - - - - - . .', b: '9 - - - 8 - 7 - 8 - - 6 7 - - - 5 - - 4 5 - 3 - 4 - - - - - . .' },
  fallow:  { key: 50, mode: 'minor', beat: .34, bar: 6, chords: [0, 5, 3, 4], lead: 'reed', arp: [0, 4, 7, 9, 7, 4], a: '4 - - 5 - 4 2 - - . . . 3 - - 4 - 3 1 - - . . .', b: '7 - - 8 - 9 7 - 5 4 - . 5 - - 4 - 2 0 - - - . .' },
  house:   { key: 55, mode: 'major', beat: .36, bar: 6, chords: [0, 5, 3, 4], lead: 'pluck', arp: [0, 4, 7, 9, 7, 4], a: '4 - 2 0 - 2 5 - - 4 - 2 3 - 5 7 - 5 4 - - - . .', b: '9 - 7 5 - 7 7 - - 8 - 5 5 - 3 2 - 3 4 - - - . .' },
  // Off the map: a brisk walk with a ruler, an old dance the wrong way round, and somebody humming while they think
  paper:   { key: 57, mode: 'major', beat: .19, bar: 8, chords: [0, 3, 4, 0], lead: 'pluck', arp: [0, 7, 4, 7, 0, 7, 4, 7], tick: true, a: '4 - 2 - 0 - 2 4 5 - 3 - 7 - 5 - 6 - 4 - 8 - 6 5 4 - - - 2 - . .', b: '7 - - 4 7 - 9 - 7 - - 5 3 - 5 - 6 - 8 - 6 - 4 6 7 - - - - - . .' },
  dragons: { key: 50, mode: 'dorian', beat: .27, bar: 6, chords: [0, 6, 3, 0], lead: 'reed', arp: [0, 4, 7, 4, 7, 9], a: '4 - 3 2 - 0 3 - - 1 - - 5 - 4 3 - 5 4 - - - . .', b: '7 - - 9 - 7 8 - 6 5 - 6 7 - 5 3 - 5 4 - - 0 - .' },
  blank:   { key: 60, mode: 'major', beat: .42, bar: 6, chords: [0, 3, 0, 4], lead: 'pluck', arp: [0, 7, 9, 7, 4, 7], a: '2 - - . . 4 5 - - - . . 4 - - . 2 0 1 - - - . .', b: '4 - - 7 - . 5 - - 3 - . 4 - 2 0 - . 4 - - - . .' },
};
// Some tunes are thinner than others. Written by: node tools/listen.mjs tune
export const LEVEL = { lock: 1.12, quay: 0.94, tide: 0.91, galley: 1.08, arcade: 0.94, slot: 0.94, flats: 1.09, wreck: 1.07, chapel: 1, crypt: 1.51, foundry: 1.27, throne: 0.98, shelf: 1.2, glass: 1.09, brink: 1.57, drain: 1.44, works: 1.35, above: 0.78, raft: 1.09, post: 1.05, farquay: 1.78, reeds: 1.06, orchard: 1.17, spring: 1.12, pier: 0.91, hotel: 1.43, sands: 1.36, halt: 1.1, fallow: 1.4, house: 1.2, paper: 1.13, dragons: 1.35, blank: 1.27, hall: 1 };
export const parse = s => { const t = s.trim().split(/\s+/), out = []; for (let i = 0; i < t.length; i++) { if (t[i] === '.' || t[i] === '-') { out.push(null); continue; } let n = 1; while (t[i + n] === '-') n++; out.push({ step: +t[i], n }); } return out; };
export const hz = (tune, step) => { const m = MODE[tune.mode], o = Math.floor(step / 7); return 440 * 2 ** ((tune.key + o * 12 + m[step - o * 7] - 69) / 12); };

export class Music {
  constructor(ac, out) {
    this.ac = ac; this.bus = ac.createGain(); this.bus.gain.value = .6; this.bus.connect(out); this.fade = ac.createGain(); this.fade.connect(this.bus); const n = Math.floor(ac.sampleRate * 1.9), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6;
    this.room = ac.createConvolver(); this.room.buffer = b; const wet = ac.createGain(); wet.gain.value = .34; this.room.connect(wet).connect(this.fade); this.noise = b; this.i = 0; this.at = 0; this.heat = 0; this.want = 0; this.name = null; this.quiet = false;
  }
  volume(v) { this.bus.gain.setTargetAtTime(v, this.ac.currentTime, .08); }
  play(name) { if (!TUNES[name]) name = 'flats'; if (name === this.next || name === this.name && !this.next) return; this.next = name; const t = this.ac.currentTime; if (!this.name) { this.swap(t + .3); return; } this.fade.gain.cancelScheduledValues(t); this.fade.gain.setValueAtTime(this.fade.gain.value, t); this.fade.gain.linearRampToValueAtTime(0.0001, t + 1.1); this.swapAt = t + 1.2; }
  swap(at) { const T = TUNES[this.next]; this.name = this.next; this.next = null; this.swapAt = 0; this.T = T; this.A = parse(T.a); this.B = parse(T.b); this.i = 0; this.at = at; this.fade.gain.cancelScheduledValues(at); this.fade.gain.setValueAtTime(0.0001, at); this.fade.gain.linearRampToValueAtTime(LEVEL[this.name] ?? 1, at + 2); }
  // Called a few times a second; writes the notes for the next moment or so.
  step(ahead = .5) {
    const now = this.ac.currentTime; if (this.swapAt) { if (now >= this.swapAt) this.swap(now + .1); else return; } if (!this.T) return; if (this.at < now - .2) this.at = now + .05; // we were asleep: carry on, do not catch up
    while (this.at < now + ahead) { this.heat += (this.want - this.heat) * .12; this.write(this.i++, this.at); this.at += this.T.beat; }
  }
  // What the listener hears at step i. Eight rounds make a cycle, and the lead sits out two of them.
  write(i, t) {
    const T = this.T, len = this.A.length, round = Math.floor(i / len) % 8, k = i % len, bar = Math.floor(k / T.bar) % T.chords.length, in_ = k % T.bar, root = T.chords[bar], heat = this.heat, B = T.beat;
    if (this.quiet) return; // the boss has its own band
    if (in_ === 0) { this.voice('bass', hz(T, root - 14), t, B * T.bar * .95, .17); for (const s of [0, 2, 4]) this.voice('pad', hz(T, root + s - (T.key > 58 ? 7 : 0)), t, B * T.bar * 1.12, .026); }
    if (heat > .25 && in_ === T.bar / 2) this.voice('bass', hz(T, root - 14), t, B * T.bar * .4, .12 * heat); const arp = round % 4 !== 0 || heat > .3; if (arp && (heat > .4 || in_ % 2 === 0)) this.voice('soft', hz(T, root + T.arp[in_ % T.arp.length]), t, B * 1.7, .036 + heat * .02);
    const lead = [0, 1, 1, 2, 0, 1, 2, 1][round], m = lead === 1 ? this.A[k] : lead === 2 ? this.B[k] : null; if (m) this.voice(T.lead, hz(T, m.step + (T.key < 50 ? 7 : 0)), t, B * m.n * .96, .072);
    const d = Math.max(heat, T.drums || 0); if (T.tick && in_ % 2) this.hit(5200, .03, .02, t); if (d > .2) { if (in_ === 0) this.drum(t, .3 * d); if (in_ === T.bar / 2) this.drum(t, .2 * d, 150); if (heat > .35) { this.hit(6800, .035, .028 * heat, t); if (heat > .6 && in_ === T.bar - 1) this.drum(t, .13 * d, 170); } if (T.drums && in_ === T.bar / 2) this.clank(t, .035); }
  }
  // ---------- instruments ----------
  env(t, dur, g, a, r) { const e = this.ac.createGain(), end = t + Math.max(dur, a + .02); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.setValueAtTime(g, end); e.gain.exponentialRampToValueAtTime(0.0001, end + r); e.connect(this.fade); return [e, end + r]; }
  osc(type, f, t, end, to, det = 0) { const o = this.ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t); o.stop(end + .02); return o; }
  low(f, to, q = .5) { const b = this.ac.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; }
  pluck(t, dur, g, d) { const e = this.ac.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + .006); e.gain.exponentialRampToValueAtTime(0.0001, t + d); e.connect(this.fade); return [e, t + d]; }
  voice(kind, f, t, dur, g) {
    if (kind === 'bass') { const [e, end] = this.env(t, dur * .6, g, .02, dur * .4); this.osc('sine', f, t, end, e); const s = this.ac.createGain(); s.gain.value = .22; s.connect(e); this.osc('triangle', f * 2, t, end, s); }
    else if (kind === 'pad') { const [e, end] = this.env(t, dur * .7, g, Math.min(.9, dur * .3), .9); e.connect(this.room); const l = this.low(900, e); this.osc('triangle', f, t, end, l, -5); this.osc('sawtooth', f, t, end, l, 6); }
    else if (kind === 'soft') { const [e, end] = this.pluck(t, dur, g, Math.max(.25, dur)); e.connect(this.room); this.osc('triangle', f, t, end, e); }
    else if (kind === 'pluck') { const [e, end] = this.pluck(t, dur, g * 1.35, Math.max(.7, dur * 1.3)); e.connect(this.room); this.osc('sawtooth', f, t, end, this.low(Math.min(3200, f * 4), e)); this.osc('triangle', f * 2, t, end, this.low(2400, e)); }
    else if (kind === 'bell') { const d = Math.max(1.3, dur * 1.6), [e, end] = this.pluck(t, dur, g, d); e.connect(this.room); this.osc('sine', f, t, end, e); const [e2, x] = this.pluck(t, dur, g * .38, d * .35); this.osc('sine', f * 2.756, t, x, e2); }
    else if (kind === 'reed') { const [e, end] = this.env(t, dur, g * .5, .045, .12); e.connect(this.room); const l = this.low(1500, e); this.osc('square', f, t, end, l, -7); this.osc('sawtooth', f, t, end, l, 8); }
    else if (kind === 'brass') { const [e, end] = this.env(t, dur, g * .75, .05, .1), l = this.low(400, e, 1); l.frequency.setValueAtTime(300, t); l.frequency.linearRampToValueAtTime(1300, t + .09); l.frequency.linearRampToValueAtTime(700, t + Math.max(.12, dur)); this.osc('sawtooth', f, t, end, l, -4); this.osc('sawtooth', f, t, end, l, 5); }
    else if (kind === 'fiddle') { const [e, end] = this.env(t, dur, g * .62, .035, .14); e.connect(this.room); const l = this.low(3000, e, .8), d = this.ac.createGain(), o1 = this.osc('sawtooth', f, t, end, l, -4), o2 = this.osc('sawtooth', f, t, end, l, 5); d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(11, t + .3); this.osc('sine', 5.6, t, end, d); d.connect(o1.detune); d.connect(o2.detune); }
    else if (kind === 'whistle') { const [e, end] = this.env(t, dur, g * .8, .03, .08); e.connect(this.room); this.osc('triangle', f, t, end, e); const s = this.ac.createGain(); s.gain.value = .25; s.connect(e); this.osc('sine', f * 2, t, end, s); this.hit(3600, .035, g * .3, t); }
    else if (kind === 'tub') { const [e, end] = this.pluck(t, dur, g * 1.7, Math.max(.45, dur)); this.osc('triangle', f, t, end, e); const s = this.ac.createGain(); s.gain.value = .55; s.connect(e); this.osc('sine', f * 2, t, end, s); this.osc('triangle', f * 4, t, end, s); } // the upper half is for phones
    else if (kind === 'choir') { const [e, end] = this.env(t, dur, g * .9, .16, .4); e.connect(this.room); const v = this.osc('sine', 5.1, t, end, (() => { const d = this.ac.createGain(); d.gain.value = 9; this.dep = d; return d; })()); void v; const b = this.ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 820; b.Q.value = .8; b.connect(e); for (const [ty, det] of [['sawtooth', -9], ['sawtooth', 9], ['triangle', 0]]) { const o = this.osc(ty, f, t, end, ty === 'triangle' ? e : b, det); this.dep.connect(o.detune); } }
  }
  drum(t, g, f = 105) { const [e, end] = this.pluck(t, 0, g, .22), o = this.osc('sine', f, t, end, e); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .42, t + .16); }
  hit(f, d, g, t) { const s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), [e] = this.pluck(t, 0, g, d); s.buffer = this.noise; b.type = 'highpass'; b.frequency.value = f; s.connect(b).connect(e); s.start(t, 0, d + .02); }
  clank(t, g) { const [e, end] = this.pluck(t, 0, g, .18); e.connect(this.room); for (const f of [523, 787, 1181]) this.osc('square', f, t, end, this.low(2600, e)); }
}
