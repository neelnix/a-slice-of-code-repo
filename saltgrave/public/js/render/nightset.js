// The Night Mail's colours, and her fireman. Kept free of imports, like playset.js, because sprites.js needs them.
const S = Math.sin;
export const NIGHTSET = { amb: [14, 22, 44, .44], floor: ['#4d5a63', '#465159', '#55636c'], line: '#2c353c', style: 'plain', top: '#39454d', l: '#2c363d', r: '#33404a', h: 40, pool: ['#22303c', '#5a7686'], void: '#122230' };
// Clinker: what is left in the grate in the morning, in a cap, with the firebox door where his waistcoat was.
export function clinkerArt({ P: poly, fill, dot, limb, shade }) {
  return { clinker(c, o, p, a) {
    const s = S(p * 6.283), k = a > 0 ? S(Math.min(1, a) * Math.PI) : 0, rock = '#4a4650', lit = '#6a6470', dark = '#322f39', hot = '#ff8a3c', crack = (pts, w = 1.8) => { c.lineCap = c.lineJoin = 'round'; for (const [col, q] of [['#ff6a2c88', w + 2.6], ['#ffb347', w], ['#ffe9a8', w * .4]]) { c.beginPath(); pts.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.lineWidth = q; c.strokeStyle = col; c.stroke(); } };
    c.translate(0, -Math.abs(s) * 1.6); c.rotate(s * .03);
    for (const q of [-1, 1]) { const x = q * 8 + s * q * 3; limb(c, q * 6, -20, x, -5, 9, dark); poly(c, [[x - 7, -5], [x + 5, -6], [x + 9, -1], [x + 8, 3], [x - 7, 3]]); fill(c, '#25222b', 1.8); }
    limb(c, -15, -44, -22 - k * 2, -26 + s * 2, 8, rock); dot(c, -23 - k * 2, -23 + s * 2, 5.4, 5, lit, 1.8);
    poly(c, [[-17, -48], [-8, -55, 2, -55], [14, -54, 18, -46], [21, -34, 17, -22], [8, -14, -2, -15], [-14, -15, -18, -24], [-21, -36, -17, -48]]); fill(c, rock, 2); c.save(); c.clip(); c.fillStyle = lit; c.beginPath(); c.ellipse(9, -48, 13, 8, .3, 0, 7); c.fill(); c.fillStyle = '#1b223040'; c.fillRect(-24, -58, 12, 50); c.restore();
    crack([[-14, -46], [-10, -41], [-12, -36]]); crack([[14, -47], [11, -42], [15, -38]]); crack([[-14, -24], [-10, -20]]);
    // the firebox
    const open = .55 + k * .45; dot(c, 1, -32, 11, 10.5, '#25222b', 2); c.save(); c.beginPath(); c.ellipse(1, -32, 8.4, 8, 0, 0, 7); c.clip(); c.fillStyle = '#c8401f'; c.fillRect(-10, -44, 24, 24); c.fillStyle = hot; c.beginPath(); c.ellipse(1, -28, 8 * open + 1, 7.5 * open + 1, 0, 0, 7); c.fill(); c.fillStyle = '#ffe28a'; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(1 + i * 5 - 2.6, -23); c.quadraticCurveTo(1 + i * 5 - 2, -30 - open * 5 + Math.abs(i) * 3, 1 + i * 5 + s, -34 - open * 4 + Math.abs(i) * 4); c.quadraticCurveTo(1 + i * 5 + 2, -29, 1 + i * 5 + 2.6, -23); c.fill(); } c.restore(); c.strokeStyle = '#25222b'; c.lineWidth = 1.6; for (const x of [-3, 1, 5]) { c.beginPath(); c.moveTo(x, -39.5); c.lineTo(x, -24.5); c.stroke(); }
    // head: a lump, two eyes, a moustache of soot, and his cap
    poly(c, [[-9, -56], [-11, -66, -4, -70], [5, -72, 11, -65], [12, -56, 6, -53], [-3, -51, -9, -56]]); fill(c, lit, 1.8); crack([[6, -69], [8, -65]], 1.2); for (const x of [-3, 6]) { dot(c, x, -62, 2.5, 2.3, '#ffcf6a', 1.2); dot(c, x + .5, -62, 1, 1.2, '#7a1f10', 0); } poly(c, [[-8, -57], [-2, -60, 1.5, -58], [6, -60, 11, -57], [6, -53.5, 1.5, -56], [-3, -53.5, -8, -57]]); fill(c, '#1f1d25', 1.2);
    poly(c, [[-11, -66], [-12, -76, 0, -77], [13, -77, 12, -66], [1, -70, -11, -66]]); fill(c, '#2f4a63', 1.8); poly(c, [[1, -68.5], [12, -69, 18, -63], [10, -63, 1, -65]]); fill(c, shade('#2f4a63', -.3), 1.6); dot(c, 1, -72, 2.2, 2.2, '#e2b64a', 1.1);
    // the shovel
    const hx = 22 + k * 7, hy = -30 - k * 18; limb(c, 15, -45, hx, hy, 8, rock); c.save(); c.translate(hx, hy); c.rotate(.5 - k * 1.5); limb(c, 0, 14, 0, -26, 3, '#a8743f'); limb(c, -4, 15, 4, 15, 2.8, '#a8743f'); poly(c, [[-7.5, -25], [7.5, -25], [8, -39], [0, -46, -8, -39]]); fill(c, '#8f9aa2', 1.8); poly(c, [[-5, -33], [5, -33], [5, -38], [0, -42, -5, -38]]); fill(c, k > .3 ? hot : '#c8562c', 0); c.restore(); dot(c, hx, hy, 5.2, 4.8, lit, 1.8);
  } };
}
