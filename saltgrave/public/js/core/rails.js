// The Night Mail in numbers: how wide she is, where each wagon starts and stops, and when what is coming gets to you. No imports, so the
// boss can use it too. She runs up the map: the engine is at the small y, the guard's van at the big y.
export const TX0 = 10, TX1 = 18, MIDX = 14, LEN = 9, CARS = 6, ENGINE = CARS - 1, V = 16, LEAD = 3;
// Where wagon i is: its front end and its back end. The last is the footplate, which is longer.
export const carAt = i => i < ENGINE ? { a: 61 - i * (LEN + 1), b: 70 - i * (LEN + 1) } : { a: 8, b: 20 };
export const carOf = y => { for (let i = 0; i < CARS; i++) { const q = carAt(i); if (y >= q.a - 1 && y < q.b) return i; } return y < 8 ? ENGINE : 0; };
// Two holes in every roof, one near each side.
export const hatches = i => { const { a, b } = carAt(i); return i === ENGINE ? [{ x: TX0 + 1.5, y: a + 3.5 }, { x: TX1 - 1.5, y: a + 5.5 }, { x: TX0 + 1.5, y: b - 2 }] : [{ x: TX0 + 1.5, y: a + 2.5 }, { x: TX1 - 1.5, y: b - 2.5 }]; };
// How long after the whistle it is over you. It meets the engine first.
export const reaches = y => LEAD + (y - 8) / V;
// Is there anything to get out of here? side: 0 all of the roof, -1 the left half, 1 the right half.
export const ducked = (x, y) => { const i = carOf(y), q = carAt(i); if (y < q.a) return true; return hatches(i).some(h => Math.hypot(h.x - x, h.y - y) < .95); };
export const inWay = (x, y, side) => side ? (x - MIDX) * side > .1 : !ducked(x, y);
