// What is in the air. Nothing is stored: every speck's place is worked out from the clock, so it costs almost nothing.
// n: how many on a phone. v: speed across and down in pixels a second. deep: how much it moves with the ground (1 is stuck to it).
import { skyOf } from '../core/sky.js';
const W = {
  flats: [{ as: 'line', n: 26, v: [260, 26], len: 26, col: '#ffffff', a: .34, w: 1.6 }, { as: 'dot', n: 16, v: [150, 14], col: '#fffaf0', a: .5, r: 1.5 }],
  wreck: [{ as: 'line', n: 46, v: [-70, 620], len: 17, col: '#b9d8dc', a: .3, w: 1.4 }, { as: 'ring', n: 9, col: '#b9d8dc', a: .32, r: 7 }],
  chapel: [{ as: 'dot', n: 26, v: [5, 9], sway: 14, col: '#dfe6ff', a: .42, r: 1.5 }],
  crypt: [{ as: 'glow', n: 20, v: [4, -13], sway: 18, col: '#8ff0b0', a: .5, r: 2 }],
  foundry: [{ as: 'glow', n: 26, v: [14, -58], sway: 16, col: '#ffab5c', a: .75, r: 1.8 }],
  throne: [{ as: 'bubble', n: 18, v: [3, -26], sway: 12, col: '#c3cbff', a: .42, r: 3.4 }],
  shelf: [{ as: 'line', n: 14, v: [170, 34], len: 14, col: '#f4efd2', a: .32, w: 1.5 }, { as: 'dot', n: 16, v: [92, 20], sway: 6, col: '#f4efd2', a: .45, r: 1.5 }],
  dive: [{ as: 'dot', n: 26, v: [5, -20], sway: 11, col: '#d8fbff', a: .4, r: 2 }],
  glass: [{ as: 'spark', n: 22, v: [0, 6], col: '#fff0ff', a: .85, r: 5 }],
  brink: [{ as: 'dot', n: 40, v: [-8, 24], sway: 16, col: '#dff6ff', a: .5, r: 1.7 }],
  drain: [{ as: 'line', n: 12, v: [0, 540], len: 11, col: '#cfeee4', a: .5, w: 1.8 }, { as: 'ring', n: 7, col: '#cfeee4', a: .4, r: 8 }],
  works: [{ as: 'puff', n: 7, v: [10, -22], sway: 10, col: '#e9dcc0', a: .1, r: 30 }, { as: 'glow', n: 9, v: [30, 90], col: '#ffd98a', a: .7, r: 1.5 }],
  above: [{ as: 'spark', n: 13, v: [-6, 10], col: '#fff3c4', a: .9, r: 5 }, { as: 'dot', n: 18, v: [-10, 12], sway: 8, col: '#ffffff', a: .55, r: 1.4 }],
  raft: [{ as: 'line', n: 32, v: [-190, 520], len: 18, col: '#cfeaf2', a: .28, w: 1.4 }, { as: 'ring', n: 7, col: '#cfeaf2', a: .3, r: 7 }],
  post: [{ as: 'paper', n: 11, v: [26, 30], sway: 34, col: '#f0e4c6', a: .9, r: 7 }],
  farquay: [{ as: 'puff', n: 9, v: [13, 1], sway: 6, col: '#a9b6da', a: .1, r: 64 }, { as: 'dot', n: 22, v: [-7, 19], sway: 14, col: '#dbe4ff', a: .5, r: 1.6 }],
  reeds: [{ as: 'puff', n: 8, v: [10, 1], sway: 8, col: '#dff0e2', a: .12, r: 60 }, { as: 'dot', n: 26, v: [22, 7], sway: 18, col: '#fffbe4', a: .75, r: 1.7 }],
  orchard: [{ as: 'line', n: 34, v: [-70, 540], len: 17, col: '#e6f6fa', a: .3, w: 1.3 }, { as: 'dot', n: 16, v: [-26, 32], sway: 20, col: '#ffdbe6', a: .9, r: 2.2 }],
  pier: [{ as: 'gull', n: 4, v: [70, 10], sway: 24, col: '#2b3b4a', a: .3, r: 9 }, { as: 'dot', n: 20, v: [12, 26], sway: 22, col: '#ffd2e4', a: .85, r: 2 }],
  hotel: [{ as: 'glow', n: 22, v: [4, -5], sway: 14, col: '#ffe2a3', a: .45, r: 1.7 }],
  sands: [{ as: 'glow', n: 18, v: [7, -10], sway: 14, col: '#fff0b8', a: .5, r: 2 }, { as: 'gull', n: 2, v: [40, 6], sway: 20, col: '#5b4a2c', a: .28, r: 8 }],
  halt: [{ as: 'dot', n: 26, v: [26, 9], sway: 16, col: '#e9ecea', a: .4, r: 2.4 }, { as: 'gull', n: 2, v: [60, 8], sway: 22, col: '#2b303c', a: .26, r: 7 }],
  fallow: [{ as: 'dot', n: 26, v: [16, 34], sway: 34, col: '#e89a3f', a: .85, r: 2.8 }, { as: 'dot', n: 14, v: [12, 28], sway: 40, col: '#b8482f', a: .8, r: 2.6 }],
  house: [{ as: 'glow', n: 26, v: [3, -4], sway: 12, col: '#ffe2a3', a: .4, r: 1.6 }],
  paper: [{ as: 'dot', n: 14, v: [22, 6], sway: 22, col: '#fffaf0', a: .7, r: 2.2 }, { as: 'gull', n: 3, v: [44, -6], sway: 22, col: '#6a5a36', a: .4, r: 7 }],
  dragons: [{ as: 'dot', n: 20, v: [46, 6], sway: 10, col: '#f6e6bd', a: .4, r: 2 }, { as: 'gull', n: 2, v: [52, 10], sway: 20, col: '#4a3020', a: .45, r: 8 }],
  blank: [{ as: 'dot', n: 22, v: [5, 10], sway: 16, col: '#9aa1aa', a: .4, r: 1.5 }],
  luggage: [{ as: 'paper', n: 6, v: [9, 20], sway: 26, col: '#f0e0b8', a: .8, r: 5 }, { as: 'dot', n: 16, v: [4, 5], sway: 12, col: '#fff0cc', a: .4, r: 1.6 }],
  attic: [{ as: 'glow', n: 30, v: [3, 5], sway: 14, col: '#ffe9c0', a: .45, r: 1.5 }],
  well: [{ as: 'spark', n: 26, v: [0, 3], sway: 4, col: '#fff0b8', a: .85, r: 5 }, { as: 'dot', n: 12, v: [3, 46], sway: 3, col: '#cdeef0', a: .5, r: 1.6 }],
  thatnight: [{ as: 'line', n: 58, v: [-150, 640], len: 18, col: '#c4d8ee', a: .34, w: 1.4 }, { as: 'ring', n: 12, col: '#c4d8ee', a: .36, r: 7 }],
  flit: [{ as: 'paper', n: 7, v: [-34, 12], sway: 22, col: '#f3ead8', a: .8, r: 5 }, { as: 'dot', n: 20, v: [-60, 9], sway: 10, col: '#e8dcd0', a: .42, r: 1.6 }],
  wentin: [{ as: 'bubble', n: 20, v: [2, -20], sway: 12, col: '#cff0fa', a: .5, r: 3.4 }, { as: 'dot', n: 26, v: [5, 6], sway: 16, col: '#d8f2f8', a: .34, r: 1.4 }],
  spring: [{ as: 'dot', n: 64, v: [-20, 44], sway: 15, col: '#ffffff', a: .9, r: 2.1 }],
};
const DAY = { salt: W.flats, still: [], warm: [{ as: 'glow', n: 14, v: [5, -9], sway: 16, col: '#ffe2a3', a: .5, r: 1.7 }], gulls: [{ as: 'gull', n: 4, v: [64, 13], sway: 26, col: '#0b1318', a: .3, r: 9 }], low: [], clear: [{ as: 'gull', n: 2, v: [44, 9], sway: 26, col: '#0b1318', a: .22, r: 8 }], bells: W.chapel, market: [], lantern: [{ as: 'dot', n: 46, v: [-9, 27], sway: 15, col: '#ffffff', a: .8, r: 2.1 }] };
const frac = v => v - Math.floor(v), H = i => frac(Math.sin(i * 127.1 + 11.7) * 43758.5453);
// What you chose to go out in, on top of what the place does by itself.
const SQUALL = [[], [{ as: 'line', n: 40, v: [-260, 640], len: 20, col: '#cfe3ee', a: .34, w: 1.5 }], [{ as: 'line', n: 84, v: [-420, 760], len: 27, col: '#d9ebf5', a: .42, w: 1.7 }, { as: 'puff', n: 6, v: [-150, 12], sway: 8, col: '#0d1a26', a: .16, r: 80 }]];
const RED = [{ as: 'glow', n: 30, v: [6, -20], sway: 18, col: '#ff6a7a', a: .7, r: 2.1 }, { as: 'dot', n: 16, v: [-9, 16], sway: 14, col: '#ffb8c4', a: .5, r: 1.5 }];
export const airOf = (def, today) => def.red ? RED : def.loft || def.galley || def.arcade ? [] : def.town ? DAY[today?.k] || [] : W[def.set] || [];
export function weather(r, c, w) {
  if (r.calm) return; const sky = skyOf(w), list = sky ? [...airOf(w.zone.def, w.today), ...SQUALL[sky]] : airOf(w.zone.def, w.today); if (!list.length) return;
  const d = r.d * r.s, VW = r.cv.width / d, VH = r.cv.height / d, t = r.t, more = Math.min(2.6, VW * VH / 140000) * (r.lite ? .4 : 1), pad = 70, BW = VW + pad * 2, BH = VH + pad * 2;
  c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = 'source-over'; c.lineCap = 'round';
  list.forEach((q, li) => {
    const n = Math.ceil(q.n * more), [vx, vy] = q.v || [0, 0]; c.strokeStyle = c.fillStyle = q.col; if (q.w) c.lineWidth = q.w;
    const l = Math.hypot(vx, vy) || 1; if (q.as === 'line') c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = H(i * 3 + li * 97), b = H(i * 3 + 1 + li * 97), e = H(i * 3 + 2 + li * 97), k = .7 + e * .6, deep = q.as === 'ring' ? 1 : .8 + e * .5;
      let x, y; if (q.as === 'ring') { const p = frac(t * .9 + a), turn = Math.floor(t * .9 + a); x = H(i * 7 + turn * 13); y = H(i * 11 + turn * 17); x = frac(x - r.cam.x / BW) * BW - pad; y = frac(y - r.cam.y / BH) * BH - pad; c.globalAlpha = q.a * (1 - p); c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, q.r * p + 1, (q.r * p + 1) * .5, 0, 0, 7); c.stroke(); continue; }
      x = frac(a + (vx * k * t - r.cam.x * deep) / BW) * BW - pad + (q.sway ? Math.sin(t * (.5 + e) + i) * q.sway : 0); y = frac(b + (vy * k * t - r.cam.y * deep) / BH) * BH - pad;
      if (q.as === 'line') { const s = q.len * k / l; c.moveTo(x, y); c.lineTo(x - vx * s, y - vy * s); continue; }
      if (q.as === 'dot') { c.globalAlpha = q.a * (.5 + e * .5); c.beginPath(); c.arc(x, y, q.r * k, 0, 7); c.fill(); }
      else if (q.as === 'glow') { const g = .55 + .45 * Math.sin(t * (2 + e * 3) + i * 2); c.globalAlpha = q.a * g * .28; c.beginPath(); c.arc(x, y, q.r * k * 3, 0, 7); c.fill(); c.globalAlpha = q.a * g; c.beginPath(); c.arc(x, y, q.r * k, 0, 7); c.fill(); }
      else if (q.as === 'bubble') { c.globalAlpha = q.a; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, q.r * k, 0, 7); c.stroke(); c.beginPath(); c.arc(x - q.r * .3, y - q.r * .35, .9, 0, 7); c.fill(); }
      else if (q.as === 'spark') { const g = Math.max(0, Math.sin(t * (1 + e * 1.6) + i * 2.3)) ** 6; if (g < .04) continue; const s = q.r * k * g; c.globalAlpha = q.a * g; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); }
      else if (q.as === 'puff') { c.globalAlpha = q.a; c.beginPath(); for (const [u, v, s] of [[0, 0, 1], [.8, .15, .75], [-.75, .2, .7]]) { c.moveTo(x + (u + s * k) * q.r, y + v * q.r); c.ellipse(x + u * q.r, y + v * q.r, q.r * s * k, q.r * s * k * .5, 0, 0, 7); } c.fill(); }
      else if (q.as === 'paper') { const f = Math.sin(t * (1.6 + e) + i * 2), s = q.r * k; c.globalAlpha = q.a; c.fillStyle = f > 0 ? q.col : '#cbb98f'; c.beginPath(); c.moveTo(x - s, y - s * .5 * f); c.lineTo(x + s * .2, y - s * .7); c.lineTo(x + s, y + s * .5 * f); c.lineTo(x - s * .2, y + s * .7); c.closePath(); c.fill(); c.strokeStyle = '#0b131866'; c.lineWidth = 1; c.stroke(); }
      else if (q.as === 'gull') { const f = Math.sin(t * 5 + i * 3) * 3 * (Math.sin(t * .7 + i) > 0 ? 1 : .2), s = q.r * k; c.globalAlpha = q.a; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - s, y - f); c.quadraticCurveTo(x - s * .4, y - 5 - f, x, y); c.quadraticCurveTo(x + s * .4, y - 5 - f, x + s, y - f); c.stroke(); }
    }
    if (q.as === 'line') { c.globalAlpha = q.a; c.stroke(); }
  });
  c.restore();
}
