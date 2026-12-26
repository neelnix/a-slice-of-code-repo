// A small maker of moving pictures (GIF), so that a few seconds of the game can be kept and sent to somebody who does not have it.
const bin = (r, g, b) => (r >> 3) << 10 | (g >> 3) << 5 | b >> 3;
/** Up to `most` colours that suit all the frames together: the box with the most spread of colour in it is cut in two, over and over. */
export function palette(frames, most = 255) {
  const n = new Uint32Array(32768), R = new Float64Array(32768), G = new Float64Array(32768), B = new Float64Array(32768); for (const f of frames) for (let i = 0; i < f.length; i += 12) { const k = bin(f[i], f[i + 1], f[i + 2]); n[k]++; R[k] += f[i]; G[k] += f[i + 1]; B[k] += f[i + 2]; }
  const all = []; for (let k = 0; k < 32768; k++) if (n[k]) all.push({ n: n[k], c: [R[k] / n[k], G[k] / n[k], B[k] / n[k]] });
  const box = l => { const lo = [255, 255, 255], hi = [0, 0, 0]; let sum = 0; for (const q of l) { sum += q.n; for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], q.c[j]); hi[j] = Math.max(hi[j], q.c[j]); } } let ax = 0; for (let j = 1; j < 3; j++) if (hi[j] - lo[j] > hi[ax] - lo[ax]) ax = j; return { l, ax, sum, v: l.length > 1 ? (hi[ax] - lo[ax]) * Math.pow(sum, .42) : 0 }; };
  const boxes = all.length ? [box(all)] : []; while (boxes.length && boxes.length < most) { let at = 0; for (let i = 1; i < boxes.length; i++) if (boxes[i].v > boxes[at].v) at = i; const b = boxes[at]; if (!(b.v > 0)) break; b.l.sort((p, q) => p.c[b.ax] - q.c[b.ax]); let half = 0, i = 0; while (i < b.l.length - 1 && (half += b.l[i].n) < b.sum / 2) i++; i = Math.max(1, Math.min(b.l.length - 1, i + (half >= b.sum / 2 && i === 0 ? 1 : 0))); boxes.splice(at, 1, box(b.l.slice(0, i)), box(b.l.slice(i))); }
  return boxes.map(b => [0, 1, 2].map(j => Math.round(b.l.reduce((s, q) => s + q.c[j] * q.n, 0) / b.sum)));
}
/** Squeezes a row of numbers the way GIF wants it, with codes that grow as the book of patterns does. */
export function squeeze(px, bits, book) {
  const out = []; let block = [], hold = 0, held = 0, size = bits + 1, next = (1 << bits) + 2; const clear = 1 << bits, put = v => { hold |= v << held; held += size; while (held >= 8) { block.push(hold & 255); hold >>>= 8; held -= 8; if (block.length === 255) { out.push(255, ...block); block = []; } } };
  let gen = ++book.gen; put(clear); let at = px[0]; for (let i = 1; i < px.length; i++) { const k = at << 8 | px[i], q = book.t[k]; if (q >>> 12 === gen) { at = q & 4095; continue; } put(at); if (next < 4096) { book.t[k] = gen << 12 | next; if (next === 1 << size && size < 12) size++; next++; } else { put(clear); gen = ++book.gen; size = bits + 1; next = clear + 2; } at = px[i]; }
  put(at); if (next === 1 << size && size < 12) size++; put(clear + 1); if (held > 0) block.push(hold & 255); if (block.length) out.push(block.length, ...block); out.push(0); return out;
}
const two = v => [v & 255, v >> 8 & 255];
/** frames: [{ px: rgba, ms }], all w by h. Takes a breath between frames, so that the page stays alive. */
export async function makeGif(frames, w, h, { tick = () => {}, rest = () => new Promise(r => setTimeout(r)) } = {}) {
  const pal = palette(frames.filter((_, i) => i % 3 === 0).map(f => f.px)), clear = 255, near = new Int16Array(32768).fill(-1), book = { t: new Int32Array(4096 << 8), gen: 0 }, parts = [], add = l => parts.push(Uint8Array.from(l)); await rest();
  add([...'GIF89a'].map(c => c.charCodeAt(0)).concat(two(w), two(h), [0xf7, 0, 0])); const table = new Uint8Array(768); pal.forEach((c, i) => table.set(c, i * 3)); parts.push(table); add([0x21, 0xff, 11, ...[...'NETSCAPE2.0'].map(c => c.charCodeAt(0)), 3, 1, 0, 0, 0]);
  const pick = (r, g, b) => { const k = bin(r, g, b); if (near[k] >= 0) return near[k]; const x = (k >> 10 << 3) + 4, y = ((k >> 5 & 31) << 3) + 4, z = ((k & 31) << 3) + 4; let at = 0, best = 1e9; for (let i = 0; i < pal.length; i++) { const c = pal[i], d = 2 * (c[0] - x) ** 2 + 4 * (c[1] - y) ** 2 + 3 * (c[2] - z) ** 2; if (d < best) { best = d; at = i; } } return near[k] = at; };
  let was = null, late = 0; for (let n = 0; n < frames.length; n++) {
    const { px, ms } = frames[n], now = new Uint8Array(w * h); for (let i = 0, j = 0; i < now.length; i++, j += 4) now[i] = pick(px[j], px[j + 1], px[j + 2]); let x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1;
    if (was) { x0 = w; y0 = h; x1 = y1 = -1; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (now[i] !== was[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } if (x1 < 0) x0 = y0 = x1 = y1 = 0; }
    const W = x1 - x0 + 1, H = y1 - y0 + 1, cut = new Uint8Array(W * H); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const k = (y + y0) * w + x + x0; cut[i] = was && now[k] === was[k] ? clear : now[k]; }
    const want = ms / 10 + late, cs = Math.max(2, Math.round(want)); late = want - cs; add([0x21, 0xf9, 4, 5, ...two(cs), clear, 0, 0x2c, ...two(x0), ...two(y0), ...two(W), ...two(H), 0, 8]); parts.push(Uint8Array.from(squeeze(cut, 8, book))); was = now; tick((n + 1) / frames.length); await rest();
  }
  add([0x3b]); const all = new Uint8Array(parts.reduce((s, p) => s + p.length, 0)); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; } return all;
}
