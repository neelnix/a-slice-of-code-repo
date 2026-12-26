// Keeping the picture readable when a great deal happens at once: which names and numbers are drawn, and where.
// Names on the ground: the same small thing twice in one heap is said once, and when there are too many, what matters most
// and lies nearest stays. top: 3 a unique, 4 something you are after. Comes back lowest on the screen first.
export function tidyNames(names, most, [mx, my]) {
  const heaps = []; for (const n of names) { const q = n.top < 1 && heaps.find(o => o.top < 1 && o.s === n.s && Math.abs(o.X - n.X) < 90 && Math.abs(o.Y - n.Y) < 50); if (q) q.n++; else heaps.push({ ...n, n: 1 }); }
  for (const h of heaps) { if (h.n > 1) h.s = `${h.s} x${h.n}`; h.d = Math.hypot(h.X - mx, (h.Y - my) * 2); }
  if (heaps.length > most) heaps.sort((a, b) => (b.top > 1 ? b.top : 0) - (a.top > 1 ? a.top : 0) || a.d - b.d); return heaps.slice(0, most).sort((a, b) => b.Y - a.Y || b.top - a.top);
}
// Numbers that come up in the same spot at nearly the same time go one above the other, up to five high.
export function laneOf(nums, f) { let used = 0; for (const n of nums) if (n.t < .3 && !!n.me === !!f.me && Math.abs(n.x - f.x) < .9 && Math.abs(n.y - f.y) < .9) used |= 1 << (n.up || 0); for (let i = 0; i < 5; i++) if (!(used & 1 << i)) return i; return nums.length % 5; }
// Two creatures side by side still print over each other, so whatever would land on a number goes above it. Lowest first; q.w and q.h are the size of the words.
export function spread(list, most = 110) { const put = []; for (const q of [...list].sort((a, b) => b.Y - a.Y)) { let y = q.Y; for (let go = 0; go < 9; go++) { const o = put.find(o => Math.abs(o.X - q.X) < (o.w + q.w) / 2 && y > o.y - o.h && y - q.h < o.y); if (!o) break; y = o.y - o.h - 1; } q.lift = Math.min(most, q.Y - y); put.push({ X: q.X, y: q.Y - q.lift, w: q.w, h: q.h }); } return list; }
// Too many at once: the smallest of the plain ones goes first. Your own are never dropped for somebody else's.
export function fewer(nums, most) { while (nums.length > most) { let at = 0, low = Infinity; nums.forEach((n, i) => { const v = n.me ? 1e12 + i : (n.crit ? 1e9 : 0) + (typeof n.v === 'number' ? n.v : 1e8) - n.t * 1e4; if (v < low) { low = v; at = i; } }); nums.splice(at, 1); } }
// One running total for each creature, not a number for every blow: it grows and jumps while you keep at it, and a pause starts a new one.
export function tally(nums, f) {
  if (typeof f.v !== 'number') return false; const n = nums.find(n => n.id === f.id && !!n.me === !!f.me && typeof n.v === 'number' && n.t < (f.me ? .3 : .42) && (n.age || 0) < 1.6); if (!n) return false;
  n.v += f.v; n.age = (n.age || 0) + n.t; n.t = Math.min(n.t, f.crit ? 0 : .12); n.x = f.x; n.y = f.y; if (f.crit) n.crit = true; return true;
}
// The same word twice in one place at one time says nothing new.
export const said = (words, f) => words.some(n => n.v === f.v && n.t < .7 && Math.hypot(n.x - f.x, n.y - f.y) < 4);
// On a phone the corners hold your bars, the little map and four buttons: a name behind those is only half a name.
export const underHud = (x, y, W) => y < 88 && x < 250 || y < 164 && x > W - 206;
// The names of the big ones: never across your own hero, and never across each other. Each is { X, y, half, tall } with y the bottom line; hero is where your feet are.
export function clearNames(list, [hx, hy], u = 1) {
  const put = []; for (const n of [...list].sort((a, b) => b.y - a.y)) {
    if (Math.abs(n.X - hx) < n.half + 13 && n.y > hy - 60 && n.y - n.tall < hy + 4) n.y = hy - 74 * Math.max(1, u * .95);
    for (let i = 0; i < 12; i++) { const o = put.find(o => Math.abs(o.X - n.X) < o.half + n.half && n.y > o.y - o.tall && n.y - n.tall < o.y); if (!o) break; n.y = o.y - o.tall - 1; }
    put.push(n);
  } return put;
}
