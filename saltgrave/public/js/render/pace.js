// Keeps play smooth: when frames come late for a while the picture gets simpler, and when that passes it is tried again.
export const LEVELS = [{ dpr: 2 }, { dpr: 1.5 }, { dpr: 1 }, { dpr: .8, lite: true }];
export class Pace {
  constructor() { this.mode = 'auto'; this.level = 0; this.slow = 0; this.t = 0; this.good = 0; this.back = 0; }
  set(mode) { if (mode === this.mode) return false; this.mode = mode; this.level = mode === 'save' ? 2 : 0; this.slow = this.t = this.good = this.back = 0; return true; }
  get now() { return LEVELS[this.level]; }
  // Screens that refresh 120 times a second would only empty the battery. ms since the last picture; true means wait for the next one.
  skip(ms) { return this.mode === 'save' ? ms < 30 : this.mode === 'auto' && ms < 10; }
  step(dt) {
    if (this.mode !== 'auto') return false; const k = Math.min(.15, dt * 2.6); this.t += dt; this.slow = this.slow * (1 - k) + (dt > .027 ? k : 0); this.good = this.slow < .1 ? this.good + dt : 0;
    if (this.slow > .6 && this.level < 3 && this.t > 4) { this.level++; this.slow = this.good = 0; this.t = 2; return true; }
    if (this.good > 45 && this.level > 0 && this.back < 2) { this.level--; this.back++; this.good = 0; this.t = 2; return true; } return false;
  }
}
