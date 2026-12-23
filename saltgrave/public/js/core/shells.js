// Shells, the table game on the pier. Six small pools each, four shells in every one, and a net at either end.
// Lift a pool and drop its shells one by one, round to the right. Land the last in your own net and you go again. Land it in
// an empty pool of yours and you keep it, with whatever lies opposite. Most shells when somebody runs dry takes the table.
export const NET = [6, 13];
export const sideOf = i => i < 6 ? 0 : i > 6 && i < 13 ? 1 : -1;
export const deal = (first = 0) => ({ p: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn: first ? 1 : 0, over: false });
export const legal = s => s.over ? [] : [0, 1, 2, 3, 4, 5].map(i => i + s.turn * 7).filter(i => s.p[i] > 0);
export const winner = s => s.p[6] === s.p[13] ? -1 : s.p[6] > s.p[13] ? 0 : 1;
// One turn. frames: the board after every shell, for showing it.
export function play(s, i, frames) {
  if (!legal(s).includes(i)) return null; const p = s.p.slice(), me = s.turn, skip = NET[1 - me]; let n = p[i], at = i, took = 0; p[i] = 0; frames?.push({ p: p.slice(), at: i });
  while (n > 0) { at = (at + 1) % 14; if (at === skip) continue; p[at]++; n--; frames?.push({ p: p.slice(), at }); }
  const again = at === NET[me]; if (!again && sideOf(at) === me && p[at] === 1 && p[12 - at] > 0) { took = p[12 - at] + 1; p[NET[me]] += took; p[at] = p[12 - at] = 0; frames?.push({ p: p.slice(), at: NET[me], took }); }
  const left = [0, 7].map(o => p.slice(o, o + 6).reduce((a, b) => a + b, 0)), over = !left[0] || !left[1]; if (over) { for (const o of [0, 1]) { p[NET[o]] += left[o]; for (let k = 0; k < 6; k++) p[o * 7 + k] = 0; } if (left[0] + left[1]) frames?.push({ p: p.slice(), at: -1 }); }
  return { p, turn: again ? me : 1 - me, over, again: again && !over, took };
}
function search(s, me, deep, lo, hi) {
  if (s.over || deep <= 0) return s.p[NET[me]] - s.p[NET[1 - me]] + (s.over ? 50 * Math.sign(s.p[NET[me]] - s.p[NET[1 - me]]) : 0); const mine = s.turn === me; let best = mine ? -Infinity : Infinity;
  for (const i of legal(s).reverse()) { const v = search(play(s, i), me, deep - 1, lo, hi); if (mine) { best = Math.max(best, v); lo = Math.max(lo, v); } else { best = Math.min(best, v); hi = Math.min(hi, v); } if (lo >= hi) break; } return best;
}
// slip: how often they are looking at something else.
export function think(s, deep, slip = 0, rnd = Math.random) { const l = legal(s); if (l.length < 2 || rnd() < slip) return l[Math.floor(rnd() * l.length)]; let best = -Infinity, pick = l[0]; for (const i of l.slice().reverse()) { const v = search(play(s, i), s.turn, deep - 1, -Infinity, Infinity) + rnd() * .3; if (v > best) { best = v; pick = i; } } return pick; }

export const PLAYERS = {
  marn: { name: 'Marn', deep: 1, slip: .55, sub: 'Builds things. Counts on fingers.', sit: 'Go easy. I am better with nails.', win: 'Did I? Nobody tell Ruda.', lose: 'Fair. I was thinking about roofs.', cur: 'turning' },
  odile: { name: 'Odile', deep: 1, slip: .15, sub: 'Takes whatever is in front of her.', sit: 'No salt on the table. I would only win it.', win: 'And that is why I have a shop.', lose: 'Beginner\'s luck. Again tomorrow.', cur: 'making' },
  ruda: { name: 'Ruda', deep: 2, slip: .14, sub: 'Hands for hire. Watches yours.', sit: 'Sit. Play. Do not talk.', win: 'You talk with your eyebrows.', lose: 'Hm. You can carry your own bags, then.', cur: 'chaos' },
  wick: { name: 'Wick', deep: 4, slip: .12, sub: 'Has played this since before the sea left.', sit: 'I learned from a lighthouse keeper with nothing else to do.', win: 'Forty winters of practice. Do not take it to heart.', lose: 'Well now. There is one person left who could beat you. It has four legs.', cur: 'chaos' },
  cat: { name: 'The cat', deep: 6, slip: .05, sub: 'It has been watching. It moves the shells with one paw.', sit: 'It sits down opposite you and does not blink.', win: 'It washes a paw. It was never in doubt.', lose: 'It looks at the board, then at you, then pushes one shell off the table. It leaves something in its place.', cur: 'chaos', last: true },
};
export const ORDER = Object.keys(PLAYERS), beaten = ch => ORDER.filter(k => ch.shells?.won[k]).length;
export const willPlay = (ch, k) => !!PLAYERS[k] && (!PLAYERS[k].last || ORDER.every(o => PLAYERS[o].last || ch.shells?.won[o]));
const count = v => Number.isFinite(v) ? Math.max(0, Math.min(1e6, Math.floor(v))) : 0;
export function safeShells(v) { if (!v || typeof v !== 'object') return undefined; const o = { won: {}, day: {}, lost: {}, friends: count(v.friends) }; for (const k of ORDER) { if (count(v.won?.[k])) o.won[k] = count(v.won[k]); if (count(v.lost?.[k])) o.lost[k] = count(v.lost[k]); if (typeof v.day?.[k] === 'string') o.day[k] = v.day[k].slice(0, 12); } return o; }

// A game in progress, against one of the harbour folk or a friend. With a friend, both sides keep the whole list of turns and
// say it again now and then: a longer list that starts with yours, and only adds turns that are theirs to take, is the newer one.
export class Table {
  constructor(w, foe, { id = null, gid = null, first = 0, side = 0 } = {}) { this.w = w; this.foe = foe; this.id = id; this.gid = gid; this.side = side; this.s = deal(first); this.name = id ? foe : PLAYERS[foe].name; this.moves = []; this.frames = []; this.joined = !id || side === 1; this.t = w.time; this.shown = this.s.p.slice(); this.at = -1; }
  get mine() { return !this.s.over && this.s.turn === this.side && this.joined; }
  take(i) { const n = play(this.s, i, this.frames); if (!n) return false; this.s = n; this.moves.push(i); this.note = n.over ? '' : n.took ? `${n.took} shells taken` : n.again ? 'Landed in the net. Go again' : ''; if (n.over) this.finish(); return true; }
  move(i) { if (!this.mine || !this.take(i)) return false; this.say(); return true; }
  reply() { if (this.id || this.s.over || this.s.turn === this.side) return false; const q = PLAYERS[this.foe], sorry = Math.min(.3, (this.w.ch.shells?.lost?.[this.foe] || 0) * .04); return this.take(think(this.s, q.deep, q.slip + sorry)); } // whoever keeps winning gets careless
  say() { if (this.id) this.w.send(['sh', this.id, this.gid, this.moves]); }
  heard(list) {
    this.joined = true; if (!Array.isArray(list) || list.length > 300 || !this.moves.every((m, i) => list[i] === m)) return false; let any = false;
    for (let i = this.moves.length; i < list.length; i++) { if (this.s.over || this.s.turn === this.side || !this.take(list[i])) break; any = true; } return any;
  }
  finish() {
    const ch = this.w.ch, r = this.won = winner(this.s) < 0 ? 0 : winner(this.s) === this.side ? 1 : -1, c = ch.shells ||= { won: {}, day: {}, lost: {}, friends: 0 }; if (r < 1) { if (r < 0 && !this.id) { (c.lost ||= {})[this.foe] = (c.lost[this.foe] || 0) + 1; this.w.fx.push({ t: 'save' }); } return; } if (this.id) { c.friends++; this.w.fx.push({ t: 'save' }); return; }
    const k = this.foe, first = !c.won[k], day = this.w.today?.date || 'none', lvl = Math.max(2, ch.lvl); c.won[k] = (c.won[k] || 0) + 1; if (c.lost) delete c.lost[k]; if (!first && c.day[k] === day) return; c.day[k] = day;
    const salt = first ? 60 + lvl * 20 * (1 + ORDER.indexOf(k)) : 20 + lvl * 6; ch.salt += salt; if (first) ch.cur[PLAYERS[k].cur] = (ch.cur[PLAYERS[k].cur] || 0) + 3; this.prize = `${salt.toLocaleString('en')} salt${first ? ' and three reagents' : ''}`; if (first && PLAYERS[k].last) this.w.catGift?.(); this.w.fx.push({ t: 'save' });
  }
}
// ---------- finding a friend to play ----------
export const canSit = w => !!w.zone?.def.town;
export function sit(w, foe) { if (!canSit(w) || !willPlay(w.ch, foe)) return false; leave(w); w.table = new Table(w, foe, { first: (w.ch.shells?.won[foe] || 0) % 2 }); return true; }
export function ask(w, p) {
  if (!canSit(w) || !p?.fresh || p.zone !== w.zone.id) return false; const a = w.shellAsk; if (a?.id === p.id) { w.shellAsk = null; leave(w); w.table = new Table(w, p.name, { id: p.id, gid: a.gid, first: 1, side: 1 }); w.table.say(); return true; }
  leave(w); w.table = new Table(w, p.name, { id: p.id, gid: `${w.id}.${w.shellN = (w.shellN || 0) + 1}`, first: 1, side: 0 }); w.send(['sh?', p.id, w.table.gid]); return true;
}
export function leave(w, why) { const t = w.table; if (!t) return; w.table = null; if (t.id) w.send(['sh-', t.id, t.gid]); if (why) w.say(why, 'bad'); w.fx.push({ t: 'party' }); }
export function stepTable(w) {
  const t = w.table, a = w.shellAsk; if (a && (w.time - a.t > 25 || !w.peers.get(a.id)?.fresh || !canSit(w))) w.shellAsk = null; if (!t) return; if (!canSit(w)) return leave(w); if (!t.id) return; const p = w.peers.get(t.id);
  if (!p?.fresh || p.zone !== w.zone.id) return leave(w, `${t.name} left the table`); if (w.time - t.t > 3) { t.t = w.time; if (t.joined) t.say(); else w.send(['sh?', t.id, t.gid]); }
}
export function hearShells(w, p, m) {
  const t = w.table?.id === p.id ? w.table : null, gid = String(m[2]).slice(0, 60);
  if (m[0] === 'sh?') { if (!canSit(w) || t?.gid === gid) return; const again = t?.s.over; if (!w.shellAsk || w.shellAsk.id !== p.id) { if (!again) w.say(`${p.name} wants to play shells`, 'good'); w.fx.push({ t: 'sfx', k: 'ping' }); } w.shellAsk = { id: p.id, name: p.name, gid, t: w.time }; if (t && (again || !t.joined && gid < t.gid)) ask(w, p); w.fx.push({ t: 'party' }); }
  else if (m[0] === 'sh') { if (!t || t.gid !== gid) return; const was = t.joined, behind = Array.isArray(m[3]) && m[3].length < t.moves.length; if (t.heard(m[3]) || !was) { t.gone = false; w.fx.push({ t: 'party' }); } else if (behind && w.time - (t.re || 0) > 1) { t.re = w.time; t.say(); } }
  else if (m[0] === 'sh-') { if (w.shellAsk?.id === p.id) w.shellAsk = null; if (t && t.gid === gid) { if (t.s.over) t.gone = true; else { w.table = null; w.say(`${p.name} left the table`, 'bad'); } w.fx.push({ t: 'party' }); } }
}
