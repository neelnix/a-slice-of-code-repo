// Serves the game and passes players' updates to each other. It holds no game state of its own.
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { WebSocketServer } from 'ws'; import { gzip } from 'node:zlib'; import { promisify } from 'node:util';
const root = process.env.ROOT ? path.resolve(process.env.ROOT) : path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public'), port = +process.env.PORT || 8080, MAX = +process.env.MAX_PARTY || 12;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };
const squeeze = promisify(gzip), small = /\.(html|js|css|svg)$/;
const server = http.createServer(async (q, s) => {
  try { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.normalize(path.join(root, p)); if (!f.startsWith(root + path.sep)) throw 0; let b = await readFile(f); const z = small.test(f) && /\bgzip\b/.test(q.headers['accept-encoding'] || ''); if (z) b = await squeeze(b); s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache', vary: 'accept-encoding', ...z ? { 'content-encoding': 'gzip' } : {} }); s.end(b); } catch { s.writeHead(404); s.end('Not found'); }
});
const rooms = new Map(), wss = new WebSocketServer({ server, path: '/relay', maxPayload: 8192 });
wss.on('connection', ws => {
  let room = null, id = null, budget = 60; ws.alive = true; ws.on('pong', () => { ws.alive = true; }); const refill = setInterval(() => { budget = Math.min(60, budget + 30); }, 1000);
  const send = o => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); }, all = o => { const m = JSON.stringify(o); for (const [k, p] of room) if (k !== id && p.ws.readyState === 1 && p.ws.bufferedAmount < 262144) p.ws.send(m); };
  ws.on('error', () => {}); ws.on('message', raw => {
    if (budget-- <= 0) return; let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'j' && !room) { const name = String(m.room || '').slice(0, 48); if (!/^[a-z0-9][a-z0-9_.-]*$/.test(name)) return send({ t: 'e', why: 'That party name cannot be used.' }); const r = rooms.get(name) || new Map(); if (r.size >= MAX) return send({ t: 'e', why: 'That party is full.' }); id = /^[a-z0-9]{8,24}$/.test(m.id || '') && !r.has(m.id) ? m.id : Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6); rooms.set(name, r); room = r; room.key = name; send({ t: 'w', id, peers: [...r].filter(([, p]) => p.d).map(([k, p]) => [k, p.d]) }); r.set(id, { ws, d: null }); }
    else if (m.t === 's' && room && m.d && typeof m.d === 'object') { room.get(id).d = m.d; all({ t: 's', id, d: m.d }); }
  });
  ws.on('close', () => { clearInterval(refill); if (!room) return; room.delete(id); all({ t: 'x', id }); if (!room.size) rooms.delete(room.key); });
});
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 15000).unref();
server.listen(port, () => console.log(`Saltgrave is on http://localhost:${port}`));
