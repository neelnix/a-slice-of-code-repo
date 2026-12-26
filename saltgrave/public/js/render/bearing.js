// How a body carries itself: it breathes, leans into a run, turns round instead of flipping, draws back before a blow and goes
// with it, gives when it is hit, and bends its knees when it lands. Looks only: nobody is anywhere they were not.
const kept = new WeakMap(), S = Math.sin, clamp = (v, a, b) => v < a ? a : v > b ? b : v; let seen = 0;
export const STILL = { turn: 1, sx: 1, sy: 1, skew: 0, dx: 0, dy: 0 };
// How far through a blow the body is: back a little, then forward with it, then home. p runs from 0 to 1.
export const reach = p => p <= 0 || p >= 1 ? 0 : p < .38 ? -.42 * S(p / .38 * Math.PI / 2) : p < .56 ? -.42 + 1.42 * (p - .38) / .18 : 1 - (p - .56) / .44;
/** who: the thing itself, kept in mind between pictures. o: { left, x, y, act (0 to 1), aim (an angle on the ground), far (it throws or shoots), hurt, from, big, up, flat, calm }. */
export function bearing(who, t, o) {
  const face = o.left ? -1 : 1; if (o.calm) return { ...STILL, turn: face };
  let s = kept.get(who); if (!s || t < s.t || t - s.t > .6) { s = { t, turn: face, lean: 0, hit: 0, hx: 1, x: o.x, y: o.y, land: 0, rush: 0, up: o.up || 0, n: s?.n ?? (seen = (seen + 1) % 97) }; kept.set(who, s); }
  const dt = Math.min(.1, t - s.t), big = o.big || 1, soft = 1 / Math.max(1, big * .8); s.t = t;
  if (dt > 0) {
    s.turn += (face - s.turn) * Math.min(1, dt * 26); if (Math.abs(face - s.turn) < .04) s.turn = face;
    const vx = ((o.x - s.x) - (o.y - s.y)) / dt, far = Math.abs(o.x - s.x) + Math.abs(o.y - s.y) > 3; s.lean += ((far ? 0 : clamp(vx / 9, -1, 1) * (o.dash ? .42 : .13)) - s.lean) * Math.min(1, dt * (o.dash ? 26 : 9)); s.rush += ((o.dash ? 1 : 0) - s.rush) * Math.min(1, dt * 24); s.x = o.x; s.y = o.y;
    if (o.hurt && !s.was && s.hit < .35) { s.hit = 1; const f = o.from, d = f ? (o.x - f.x) - (o.y - f.y) : 0; s.hx = Math.abs(d) < .05 ? -face : Math.sign(d); } s.was = !!o.hurt; s.hit = Math.max(0, s.hit - dt / .24);
    if (s.up > 9 && !(o.up > 9)) s.land = 1; s.up = o.up || 0; s.land = Math.max(0, s.land - dt / .2);
  }
  const b = o.moving || o.act > 0 ? 0 : S(t * (2.2 - Math.min(.9, big * .3)) + s.n * 2.4), h = s.hit * s.hit * soft, l = S(s.land * Math.PI) * .5 + s.land * .5, k = reach(o.act || 0), ax = o.aim === undefined ? s.turn : (Math.cos(o.aim) - S(o.aim)) * .75, ay = o.aim === undefined ? 0 : (Math.cos(o.aim) + S(o.aim)) * .36;
  const go = (o.far ? k > 0 ? -k * 3 : k * 3 : k * 7) * Math.min(1.7, Math.sqrt(big)), up = k < 0 ? -k : 0, down = k > 0 && !o.far ? k : 0;
  return { turn: Math.abs(s.turn) < .55 ? .55 * (s.turn < 0 ? -1 : 1) : s.turn, sx: 1 - b * .007 + h * .13 + l * .12 - up * .07 + down * .07 + s.rush * .12, sy: 1 + b * .017 - h * .13 - l * .17 + up * .11 - down * .09 - s.rush * .1, skew: s.lean + s.hx * h * .3 + (o.far ? 0 : ax * k * .1 * soft), dx: s.hx * h * 5 + ax * go, dy: ay * go };
}
// Which of the five ways to strike a skill is done in (see stroke in sprites.js). n: how many blows before this one, so that cuts go to and fro.
const SMASH = /slam|quake|smash|ground|keel|anchor|clout|mast|heaveho|knockoff|breaker/;
export const wayOf = (sk, n = 0) => { const t = sk?.tags; if (!t) return n % 2; if (t.includes('melee')) return t.includes('area') && (SMASH.test(sk.exec) || SMASH.test((sk.name || '').toLowerCase())) ? 4 : n % 2; if (t.includes('attack')) return 2; return t.includes('travel') ? 0 : 3; };
