// Seeded randomness. Zones and items must come out the same on every player's machine.
export function hash(str) {
  let h = 2166136261;
  const s = String(str);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
  return h >>> 0;
}
export class Rng {
  constructor(seed) { this.s = (typeof seed === 'number' ? seed : hash(seed)) >>> 0; }
  next() {
    this.s = (this.s + 0x6D2B79F5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a, b) { return a + (b - a) * this.next(); }
  int(a, b) { return Math.floor(this.range(a, b + 1)); }
  chance(p) { return this.next() < p; }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  weighted(list, weight = x => x.w ?? 1) {
    let total = 0;
    for (const x of list) total += weight(x);
    let r = this.next() * total;
    for (const x of list) { r -= weight(x); if (r < 0) return x; }
    return list[list.length - 1];
  }
  shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = this.int(0, i); [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
}
export const randomSeed = () => Math.floor(Math.random() * 0xffffffff) >>> 0;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
export const angDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
// A fan of n shots, as angles either side of where you point. One of them always goes exactly there: with an even number the
// odd one out is on the left or the right by turns, so that one shot more never means missing what you aimed at.
export const fan = (n, wide, turn = 0, round = false) => { const step = n > 1 ? wide / (round ? n : n - 1) : 0, mid = n & 1 ? (n - 1) / 2 : n / 2 - (turn & 1); return Array.from({ length: n }, (_, i) => (i - mid) * step); };
// Things you can only have one of at a time (moths, a pit, the court) end the one before. An echo comes within a third of a
// second of its first half, and keeps it company instead.
export const TWIN = .36;
export const endOld = (fields, k, who) => { for (const f of fields) if (f.k === k && f.who === who && f.t >= TWIN) f.t = Math.max(f.t, f.dur); };
