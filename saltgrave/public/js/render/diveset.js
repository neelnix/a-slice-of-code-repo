// The Blue Hole's colours, and who lives at the bottom of it. Free of imports, like nightset.js, because sprites.js needs them.
const S = Math.sin;
export const DIVESET = { amb: [2, 30, 66, .46], floor: ['#7fb9a6', '#76af9c', '#88c2ae'], line: '#4a8a80', style: 'ripple', top: '#e9907c', l: '#6e3450', r: '#a04f66', h: 42, pool: ['#0b3f5c', '#4fb8cf'], void: '#02202f' };
// The Tenant: an octopus with a brass diving suit to itself. It has the collar up.
export function tenantArt({ P: poly, fill, dot, limb, shade }) {
  return { tenant(c, o, p, a) {
    const s = S(p * 6.283), k = a > 0 ? S(Math.min(1, a) * Math.PI) : 0, brass = '#c99a4b', lit = '#f0cd83', dark = '#6d4a24', cloth = '#8a6a4a', skin = '#d9566f', pale = '#ffb3a8';
    const arm = (x, y, u, v, ex, ey, w) => { c.lineCap = 'round'; for (const [col, q] of [['#141a1f', w + 3], [skin, w], [pale, w * .34]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(u, v, ex, ey); c.quadraticCurveTo(ex + (ex > x ? 5 : -5), ey - 5, ex + (ex > x ? 1 : -1), ey - 8); c.lineWidth = q; c.strokeStyle = col; c.stroke(); } };
    c.translate(0, -Math.abs(s) * 1.4); c.rotate(s * .035);
    // boots, with a tip out of the side of each
    arm(-9, -6, -20, 2, -24, -3 + s * 2, 4); arm(10, -6, 21, 2, 25, -2 - s * 2, 4);
    for (const q of [-1, 1]) { const x = q * 8 + s * q * 3; limb(c, q * 6, -20, x, -6, 9.5, cloth); poly(c, [[x - 8, -6], [x + 6, -7], [x + 10, -1], [x + 8, 4], [x - 8, 4]]); fill(c, '#4d5257', 1.9); c.fillStyle = '#7f878d'; c.fillRect(x - 6, 0, 13, 2); }
    // the off arm: two of its own where a glove was
    arm(-16, -40, -30 - k * 4, -38 + s * 3, -27 - k * 5, -20 + s * 2, 5.4); arm(-16, -42, -26, -54, -33 - k * 4, -46 - s * 3, 4.2);
    // body
    poly(c, [[-15, -46], [-6, -52, 7, -52], [16, -46], [19, -34, 16, -19], [8, -13, -1, -14], [-13, -14, -16, -20], [-19, -34, -15, -46]]); fill(c, cloth, 2); c.save(); c.clip(); c.fillStyle = '#ffffff22'; c.beginPath(); c.ellipse(9, -44, 11, 9, .3, 0, 7); c.fill(); c.fillStyle = '#2a1d1430'; c.fillRect(-24, -54, 11, 46); c.restore();
    c.strokeStyle = '#5c4229'; c.lineWidth = 1.5; for (const y of [-30, -23]) { c.beginPath(); c.moveTo(-15, y); c.quadraticCurveTo(1, y + 5, 17, y); c.stroke(); }
    poly(c, [[-17, -47], [0, -56, 18, -47], [15, -38, 1, -37], [-13, -38, -17, -47]]); fill(c, brass, 1.9); for (const x of [-10, -3, 5, 12]) dot(c, x, -43 + Math.abs(x) * .12, 1.7, 1.6, lit, .9); dot(c, 1, -33, 4.4, 5, '#555d62', 1.5);
    // the helmet, and who is looking out of it
    dot(c, 1, -65, 15.5, 15, brass, 2.1); c.save(); c.beginPath(); c.ellipse(1, -65, 14.4, 14, 0, 0, 7); c.clip(); c.fillStyle = lit; c.beginPath(); c.ellipse(6, -75, 9, 5, .4, 0, 7); c.fill(); c.fillStyle = '#4a321a55'; c.beginPath(); c.ellipse(-12, -58, 9, 13, .3, 0, 7); c.fill(); c.restore();
    dot(c, 3, -64, 10.4, 10, dark, 1.8); dot(c, 3, -64, 8.2, 7.8, '#123f4e', 1.2); c.save(); c.beginPath(); c.ellipse(3, -64, 7.6, 7.2, 0, 0, 7); c.clip(); c.fillStyle = skin; c.beginPath(); c.ellipse(2, -60, 8, 8, 0, 0, 7); c.fill(); c.fillStyle = '#ffe9b0'; c.beginPath(); c.ellipse(4, -64 - k, 5, 4 + k * 1.4, 0, 0, 7); c.fill(); c.fillStyle = '#1b1220'; c.beginPath(); c.roundRect(.6, -65.3 - k, 6.8, 2.6, 1.2); c.fill(); c.fillStyle = '#ffffff66'; c.beginPath(); c.moveTo(-4, -70); c.lineTo(0, -72); c.lineTo(-3, -60); c.lineTo(-6, -62); c.fill(); c.restore();
    c.strokeStyle = lit; c.lineWidth = 1.7; for (const x of [0, 6]) { c.beginPath(); c.moveTo(x, -71.6); c.lineTo(x, -56.4); c.stroke(); } dot(c, -13, -64, 3.4, 4.8, dark, 1.5); poly(c, [[-3, -79], [5, -79], [4, -83], [-2, -83]]); fill(c, dark, 1.5);
    // an arm out of the top, holding the cut hose
    arm(1, -82, 9 + s * 3, -92, -8 + s * 2, -92 - k * 4, 3.6);
    // the good arm: a glove, and an anchor in it
    const hx = 22 + k * 8, hy = -29 - k * 17; limb(c, 15, -43, hx, hy, 8.5, cloth); c.save(); c.translate(hx, hy); c.rotate(.35 - k * 1.5); limb(c, 0, 12, 0, -25, 3.4, '#5d666c'); limb(c, -8, 7, 8, 7, 2.8, '#5d666c'); c.lineCap = 'round'; for (const [col, q] of [['#141a1f', 6.6], ['#8b969c', 3.8]]) { c.beginPath(); c.moveTo(-11, -19); c.quadraticCurveTo(-7, -30, 0, -30); c.quadraticCurveTo(7, -30, 11, -19); c.lineWidth = q; c.strokeStyle = col; c.stroke(); } dot(c, 0, 15, 3.2, 3.2, '#8b969c', 1.6); c.restore(); dot(c, hx, hy, 5.4, 5, shade(brass, -.15), 1.8);
  } };
}
