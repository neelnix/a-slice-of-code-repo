// Reliable, ordered messages on top of "latest state wins" presence.
// Each player publishes a small window of unacknowledged messages plus the last number they
// have seen from everyone else. A dropped update costs nothing: the next one repeats the window.
export class Outbox {
  constructor() { this.seq = 0; this.q = []; }
  push(m, now) { this.q.push({ s: ++this.seq, m, t: now }); }
  // acked: lowest sequence number every relevant peer has confirmed
  trim(now, acked, maxAge = 4) { while (this.q.length && (this.q[0].s <= acked || now - this.q[0].t > maxAge)) this.q.shift(); }
  dropWhere(f) { for (const e of this.q) if (f(e.m)) e.m = 0; }
  pack(limit = 1800) {
    if (!this.q.length) return [this.seq + 1];
    const out = [this.q[0].s]; let size = 8;
    for (const e of this.q) { const n = JSON.stringify(e.m).length + 1; if (size + n > limit && out.length > 1) break; out.push(e.m); size += n; }
    return out;
  }
}
export class Inbox {
  constructor() { this.last = null; }
  take(win) {
    if (!Array.isArray(win) || typeof win[0] !== 'number') return [];
    const end = win[0] + win.length - 2;
    if (this.last === null) { this.last = end; return []; } // joined mid-stream: history is not for us
    const out = [];
    for (let i = 1; i < win.length; i++) { const s = win[0] + i - 1; if (s > this.last) { this.last = s; if (win[i]) out.push(win[i]); } }
    return out;
  }
}
const u8b64 = u => { let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
const b64u8 = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
// Monster snapshot: 9 bytes each (id, x, y, life, flags)
export function packMobs(list) {
  const u = new Uint8Array(list.length * 9), d = new DataView(u.buffer);
  list.forEach((m, i) => { const o = i * 9; d.setUint16(o, m.id); d.setUint16(o + 2, m.x * 800); d.setUint16(o + 4, m.y * 800); d.setUint16(o + 6, Math.max(1, Math.min(65535, m.hp * 65535))); u[o + 8] = m.flags; });
  return u8b64(u);
}
export function unpackMobs(b) {
  let u; try { u = b64u8(b); } catch { return []; }
  const d = new DataView(u.buffer), out = [];
  for (let o = 0; o + 9 <= u.length; o += 9) out.push({ id: d.getUint16(o), x: d.getUint16(o + 2) / 800, y: d.getUint16(o + 4) / 800, hp: d.getUint16(o + 6) / 65535, flags: u[o + 8] });
  return out;
}
export function packBits(ids) { let max = -1; for (const i of ids) if (i > max) max = i; const u = new Uint8Array((max >> 3) + 1); for (const i of ids) u[i >> 3] |= 1 << (i & 7); return u8b64(u); }
export function unpackBits(b) { const out = []; let u; try { u = b64u8(b); } catch { return out; } u.forEach((v, i) => { for (let k = 0; k < 8; k++) if (v & (1 << k)) out.push(i * 8 + k); }); return out; }
