// Drawing for the table game: a handful of shells in a pool, and the table on the pier.
const COL = ['#f3e0b5', '#f0b49a', '#cfe0e6', '#e9c46f', '#d9a7c4', '#fff3df'];
function shell(c, x, y, r, a, col) {
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, r * .95); c.quadraticCurveTo(-r * 1.25, r * .1, -r * .8, -r * .55); for (let i = 0; i < 4; i++) { const p = -.8 + (i + 1) * .4; c.quadraticCurveTo(r * (p - .2), -r * (1.15 + (i === 1 || i === 2 ? .12 : 0)), r * p, -r * (Math.abs(p) > .5 ? .55 : .85)); } c.quadraticCurveTo(r * 1.25, r * .1, 0, r * .95); c.closePath();
  c.fillStyle = col; c.fill(); c.strokeStyle = '#2a1b12'; c.lineWidth = r * .16; c.lineJoin = 'round'; c.stroke(); c.lineWidth = r * .09; c.strokeStyle = '#2a1b1290'; c.beginPath(); for (const p of [-.42, 0, .42]) { c.moveTo(p * r * .25, r * .6); c.lineTo(p * r, -r * .6); } c.stroke(); c.restore();
}
export function drawPool(cv, n, seed) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, tall = H > W * 2, r = tall ? 17 : n > 9 ? 17 : 20, top = H - 34; c.clearRect(0, 0, W, H);
  for (let i = 0; i < Math.min(n, tall ? 34 : 16); i++) { const g = Math.sqrt((i + .5) / (tall ? 34 : 16)), a = i * 2.4 + seed; shell(c, W / 2 + Math.cos(a) * g * (W / 2 - r - 3), 4 + top / 2 + Math.sin(a) * g * (top / 2 - r), r, a * 1.7, COL[(i * 5 + seed) % COL.length]); }
}
// Two crates to sit on, a round table, and a board somebody left out.
export function drawTable(c, X, Y) {
  c.save(); c.translate(X, Y); c.lineJoin = 'round'; c.fillStyle = '#0005'; c.beginPath(); c.ellipse(0, 2, 46, 17, 0, 0, 7); c.fill(); c.strokeStyle = '#10252b'; c.lineWidth = 1.8;
  for (const [x, y] of [[-37, -3], [37, 1]]) { c.fillStyle = '#7a4d30'; c.beginPath(); c.roundRect(x - 9, y - 13, 18, 15, 3); c.fill(); c.stroke(); c.fillStyle = '#a56f45'; c.beginPath(); c.ellipse(x, y - 13, 9.5, 4.4, 0, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = '#5b3a26'; c.beginPath(); c.moveTo(-5, -20); c.lineTo(-7, 2); c.lineTo(7, 2); c.lineTo(5, -20); c.fill(); c.stroke(); c.fillStyle = '#6b4630'; c.beginPath(); c.ellipse(0, -21, 27, 12.5, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#b07c50'; c.beginPath(); c.ellipse(0, -24, 27, 12.5, 0, 0, 7); c.fill(); c.stroke();
  c.save(); c.translate(0, -25); c.transform(1, .16, -.3, 1, 0, 0); c.fillStyle = '#4a2f1f'; c.beginPath(); c.roundRect(-18, -6, 36, 12, 4); c.fill(); c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#24150c'; for (let i = 0; i < 6; i++) for (const y of [-2.6, 2.6]) { c.beginPath(); c.ellipse(-11 + i * 4.4, y, 1.8, 1.7, 0, 0, 7); c.fill(); } for (const x of [-15.4, 15.4]) { c.beginPath(); c.ellipse(x, 0, 1.6, 4, 0, 0, 7); c.fill(); }
  for (const [i, x, y] of [[0, -11, -2.6], [1, -2, 2.6], [2, 6.4, -2.6], [3, 11, 2.6], [4, 15.4, 1], [5, 15.4, -1.4]]) { c.fillStyle = COL[i]; c.beginPath(); c.arc(x, y, 1.25, 0, 7); c.fill(); } c.restore(); c.restore();
}
// The postcard rack: a post, three tiers, and cards from places that no longer have a post office.
export function drawCards(c, X, Y) {
  const INK = '#1b1410', box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); }; c.save(); c.translate(X, Y); c.lineJoin = 'round'; c.fillStyle = '#080e1455'; c.beginPath(); c.ellipse(0, 0, 24, 10, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.fillStyle = '#6b4530'; c.beginPath(); c.ellipse(0, -2, 15, 6, 0, 0, 7); c.fill(); c.stroke(); box(-2.5, -86, 5, 84, '#8a5a3c');
  const cols = ['#7cc4d6', '#f0b95a', '#d9705a', '#9fc98a', '#cdbdf2', '#f3ead2']; for (let r = 0; r < 3; r++) { const y = -78 + r * 22; for (let i = 0; i < 3; i++) { const x = -23 + i * 16, k = cols[(r * 2 + i * 5) % 6]; c.lineWidth = 1.6; box(x, y + (i === 1 ? 2 : 0), 14, 17, '#fbf6e9'); c.fillStyle = k; c.fillRect(x + 1.8, y + 1.8 + (i === 1 ? 2 : 0), 10.4, 9); c.fillStyle = '#ffffffaa'; c.beginPath(); c.arc(x + 9, y + 5 + (i === 1 ? 2 : 0), 1.8, 0, 7); c.fill(); } c.lineWidth = 2.4; c.strokeStyle = '#4a3527'; c.beginPath(); c.moveTo(-26, y + 15); c.quadraticCurveTo(0, y + 21, 26, y + 15); c.stroke(); c.strokeStyle = INK; } c.fillStyle = '#c84f3c'; c.beginPath(); c.moveTo(-22, -84); c.lineTo(0, -97); c.lineTo(22, -84); c.closePath(); c.lineWidth = 2.4; c.fill(); c.stroke(); c.restore();
}
