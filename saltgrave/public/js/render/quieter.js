// Friends' skills are drawn fainter than your own, so that with four of you at it you can still find yourself. Everything a friend's cast
// makes is marked `pal` by the world; here the brush is told to go easy while such a thing is drawn, whatever the drawing itself asks for.
export const SOFT = .42; const C2 = globalThis.CanvasRenderingContext2D, native = C2 && Object.getOwnPropertyDescriptor(C2.prototype, 'globalAlpha');
export function quieter(c, k = 1) {
  if (c.ease === undefined) { if (k === 1 || !native) return; c.ease = 1; Object.defineProperty(c, 'globalAlpha', { configurable: true, get() { return native.get.call(this) / this.ease; }, set(v) { native.set.call(this, v * this.ease); } }); }
  if (c.ease === k) return; const v = c.globalAlpha; c.ease = k; c.globalAlpha = v;
}
