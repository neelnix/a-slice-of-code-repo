// Keeps play smooth: when frames come late for a while the picture gets simpler, and when that passes it is tried again.
export const LEVELS = [{ dpr: 2 }, { dpr: 1.5 }, { dpr: 1 }, { dpr: .8, lite: true }];
const KEY = 'saltgrave.pace', recall = () => { try { return Math.max(0, Math.min(3, +localStorage.getItem(KEY) || 0)); } catch { return 0; } }, keep = n => { try { localStorage.setItem(KEY, n); } catch { /* private mode: it finds out again next time */ } };
export class Pace {
  constructor(level = recall()) { this.mode = 'auto'; this.level = level; this.slow = this.crawl = 0; this.t = 0; this.good = 0; this.back = 0; }
  set(mode) { if (mode === this.mode) return false; this.mode = mode; this.level = mode === 'save' ? 2 : mode === 'auto' ? recall() : 0; this.slow = this.crawl = this.t = this.good = this.back = 0; return true; }
  get now() { return LEVELS[this.level]; }
  // Screens that refresh 120 times a second would only empty the battery. ms since the last picture; true means wait for the next one.
  skip(ms) { return this.mode === 'save' ? ms < 30 : this.mode === 'auto' && ms < 10; }
  step(dt) {
    if (this.mode !== 'auto') return false; const k = Math.min(.15, dt * 2.6); this.t += dt; this.slow = this.slow * (1 - k) + (dt > .027 ? k : 0); this.crawl = this.crawl * (1 - k) + (dt > .055 && this.t > 1 ? k : 0); this.good = this.slow < .1 ? this.good + dt : 0;
    // under eighteen pictures a second there is no point in going one step at a time; the first second is only loading
    if (this.crawl > .6 && this.level < 3 && this.t > 2.2) { this.level = Math.min(3, this.level + 2); this.slow = this.crawl = this.good = 0; this.t = 0; keep(this.level); return true; }
    if (this.slow > .6 && this.level < 3 && this.t > 4) { this.level++; this.slow = this.good = 0; this.t = 2; keep(this.level); return true; }
    if (this.good > 45 && this.level > 0 && this.back < 2) { this.level--; this.back++; this.good = 0; this.t = 2; keep(this.level); return true; } return false;
  }
}
