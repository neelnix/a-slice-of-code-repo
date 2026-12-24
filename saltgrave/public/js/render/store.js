// Where drawn pictures wait to be used again. Phones close a page that holds too many, and take their time over clearing up,
// so this knows how much it holds, lets go of what has not been looked at for a while, and gives the memory back at once.
const MB = 1048576, now = () => performance.now() / 1000, stores = [];
export class Store {
  // limit in MB; nothing looked at in the last `hold` seconds is ever let go, however full it is.
  constructor(limit, hold = 12) { this.limit = limit * MB; this.hold = hold; this.m = new Map(); this.bytes = 0; stores.push(this); }
  get size() { return this.m.size; }
  get(k) { const e = this.m.get(k); if (!e) return undefined; e.at = now(); return e.s; }
  // s is a canvas, or holds one as cv
  set(k, s) { const cv = s.cv || s, was = this.m.get(k); if (was) this.drop(k, was); const e = { s, cv, bytes: cv.width * cv.height * 4, at: now() }; this.m.set(k, e); this.bytes += e.bytes; if (this.bytes > this.limit) this.trim(); return s; }
  drop(k, e) { this.m.delete(k); this.bytes -= e.bytes; e.cv.width = e.cv.height = 0; }
  // Down to three quarters full, whatever was looked at longest ago first.
  trim(t = now()) { for (const [k, e] of [...this.m].sort((a, b) => a[1].at - b[1].at)) { if (this.bytes <= this.limit * .75 || t - e.at < this.hold) break; this.drop(k, e); } }
  // Everything not looked at for so many seconds.
  shed(age, t = now()) { for (const [k, e] of this.m) if (t - e.at > Math.max(age, this.hold)) this.drop(k, e); }
}
// On the way into another place: what the last two or three did not need goes.
export const shedAll = age => { for (const s of stores) s.shed(age); };
export const held = () => stores.reduce((n, s) => n + s.bytes, 0) / MB;
