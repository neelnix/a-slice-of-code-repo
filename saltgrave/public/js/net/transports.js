// Every transport offers the same small interface: publish my state, read everyone's state.
//   room.me, room.set(patch), room.peers() -> [{ id, me, data }], room.leave()
const rid = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);

/** What you send is all of you: anything left out is gone, as in the live room. */
const putAll = (mine, p) => { for (const k in mine) if (!(k in p)) delete mine[k]; Object.assign(mine, p); for (const k in mine) if (mine[k] === null || mine[k] === undefined) delete mine[k]; };
export function soloRoom() {
  const me = rid(), data = {};
  return { kind: 'solo', me, set(p) { Object.assign(data, p); }, peers: () => [{ id: me, me: true, data }], leave() {}, ok: () => true };
}
// In-memory hub for tests: several players in one process, with optional loss.
export class MemoryHub {
  /** lag: seconds before the others see what you said, at fifteen words a second. wobble: how much later still, now and then. */
  constructor({ loss = 0, lag = +globalThis.process?.env?.HUBLAG || 0, wobble = 0, rng = Math.random } = {}) { this.rooms = new Map(); this.loss = loss; this.lag = lag; this.wobble = wobble; this.rng = rng; }
  join(name) {
    const room = this.rooms.get(name) || new Map(); this.rooms.set(name, room);
    const me = rid(), mine = {}, late = []; let n = 0; room.set(me, {});
    return {
      kind: 'memory', me, ok: () => true,
      set: p => { putAll(mine, p); if (!room.has(me)) return; n++; if (this.rng() >= this.loss) late.push({ at: n + Math.round((this.lag + this.rng() * this.wobble) * 15), d: JSON.stringify(mine) }); let now = null; while (late.length && late[0].at <= n) now = late.shift(); if (now) room.set(me, JSON.parse(now.d)); },
      peers: () => [...room].map(([id, data]) => ({ id, me: id === me, data: id === me ? mine : data })),
      leave: () => room.delete(me),
    };
  }
}
// Tabs of the same browser, no server needed.
export function tabRoom(name) {
  const me = rid(), mine = {}, others = new Map(), ch = new BroadcastChannel('saltgrave:' + name);
  ch.onmessage = e => { const { id, bye, data } = e.data || {}; if (!id) return; if (bye) others.delete(id); else others.set(id, { data, t: Date.now() }); };
  return {
    kind: 'tabs', me, ok: () => true,
    set(p) { putAll(mine, p); ch.postMessage({ id: me, data: mine }); },
    peers() { const now = Date.now(); for (const [k, v] of others) if (now - v.t > 6000) others.delete(k); return [{ id: me, me: true, data: mine }, ...[...others].map(([id, v]) => ({ id, me: false, data: v.data }))]; },
    leave() { ch.postMessage({ id: me, bye: true }); ch.close(); },
  };
}
// Our own relay (server/relay.mjs), for self-hosting.
export function socketRoom(url, name) {
  return new Promise((resolve, reject) => {
    let me = null, mine = {}, others = new Map(), ws, closed = false, tries = 0, live = false;
    const api = {
      kind: 'server', get me() { return me; }, ok: () => live,
      set(p) { putAll(mine, p); if (live && ws.bufferedAmount < 65536) ws.send(JSON.stringify({ t: 's', d: mine })); },
      peers: () => [{ id: me, me: true, data: mine }, ...[...others].map(([id, data]) => ({ id, me: false, data }))],
      leave() { closed = true; ws.close(); },
    };
    const open = () => {
      ws = new WebSocket(url);
      ws.onopen = () => ws.send(JSON.stringify({ t: 'j', room: name, id: me }));
      ws.onmessage = e => {
        let m; try { m = JSON.parse(e.data); } catch { return; }
        if (m.t === 'w') { me = m.id; others = new Map(m.peers); live = true; tries = 0; resolve(api); }
        else if (m.t === 's') others.set(m.id, m.d);
        else if (m.t === 'x') others.delete(m.id);
        else if (m.t === 'e') { closed = true; reject(new Error(m.why)); }
      };
      ws.onclose = () => { live = false; others.clear(); if (closed) return; if (!me && tries > 1) return reject(new Error('The server did not answer.')); setTimeout(open, Math.min(8000, 500 * 2 ** tries++)); };
    };
    open();
  });
}
// The live room of a claude.ai page. Everything travels as presence, which every admitted viewer may
// set, so guests can play without extra rights. Private rooms are not offered to everyone, and friends
// must never land in different ones, so all parties share the page's one room and `pn` tells them apart.
export async function claudeRoom(name) {
  const c = typeof window !== 'undefined' && window.claude;
  if (!c?.use) throw new Error('Live play is not available here.');
  const room = await c.use('room'); if (!room) throw new Error('Playing live needs an invitation: whoever shared this page can invite you by email, and then you sign in. Until then you can play here by yourself, and send each other parcels: see the menu.');
  let me = null, gone = false; const sent = new Set();
  for (let i = 0; i < 50 && !me; i++) { me = room.peers().find(p => p.sameTab)?.peer; if (!me || !room.connected()) { me = null; await new Promise(r => setTimeout(r, 100)); } }
  if (!me) throw new Error('Could not connect to the party. Try again in a moment.');
  return {
    kind: 'claude', me, ok: () => room.connected(),
    // The room keeps every field until it is told to let go of it, so whatever is no longer said is taken back.
    set(p) { if (gone) return; const out = { pn: name }; for (const k in p) if (p[k] !== undefined) out[k] = p[k]; for (const k of sent) if (!(k in out)) { out[k] = null; sent.delete(k); } for (const k in out) if (out[k] !== null) sent.add(k); room.presence(out).catch(e => { if (!this.told) { this.told = true; console.warn('party', e?.code, e?.message); } }); },
    peers: () => room.peers().filter(p => p.kind !== 'agent' && (p.sameTab || p.presence?.pn === name)).map(p => ({ id: p.peer, me: p.sameTab, data: p.presence })),
    leave() { gone = true; room.presence(Object.fromEntries([...sent].map(k => [k, null]))).catch(() => {}); },
  };
}
