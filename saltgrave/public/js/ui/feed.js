// The corner where things are said. On a narrow phone long remarks take turns, so that they never stand over half the fight.
export const ROOM = 100; // letters of talk at one time: about five lines
const talk = el => [...el.children].reduce((n, q) => n + (q.className.includes('got') || q.className.includes('out') ? 0 : q.textContent.length), 0);
/** Anything urgent, picked up, or said by a friend is shown at once. The rest waits until there is room. */
export const roomFor = (el, text, tone, narrow, waiting = 0) => { if (!narrow || tone === 'got' || tone === 'bad' || tone === 'chat') return true; if (waiting) return false; const n = talk(el); return !n || n + text.length <= ROOM; };
export class Waiting {
  constructor() { this.l = []; }
  put(q) { if (this.l.some(o => o.text === q.text)) return; this.l.push(q); while (this.l.length > 6) { const i = this.l.findIndex(o => o.tone !== 'good'); this.l.splice(Math.max(0, i), 1); } }
  // What can be said now, if anything. A remark about a place you have left is not worth making.
  next(el, zone, narrow) { this.l = this.l.filter(q => q.tone === 'good' || q.zone === zone); const q = this.l[0]; if (!q || !roomFor(el, q.text, q.tone, narrow)) return null; return this.l.shift(); }
}
