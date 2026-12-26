// An evening with friends: who has won what since you met, and who is ahead. Everybody keeps their own wins and says them now and then.
/** What counts, what it is called, and where the hero's own book says how often it was won. */
export const WINS = { dice: ['dice', ch => ch.dice?.w], wet: ['Wet Chalk', ch => ch.wet?.w], games: ['the Harbour Games', ch => ch.games?.w], hide: ['Lost Property', ch => ch.hide?.w], tug: ['the Tug', ch => ch.tug?.w], ball: ['Buoyball', ch => ch.ball?.w], derby: ['the Crab Derby', ch => ch.derby?.w], ring: ['the Salt Ring', ch => ch.duels], villain: ['being the boss', ch => ch.villain?.won] }, WIN_KEYS = Object.keys(WINS), KEPT = 60, ASK_FOR = 45;
export class Evening {
  constructor() { this.mine = []; this.others = new Map(); this.was = null; this.ask = null; this.said = null; this.told = 0; }
  /** Compare the hero's book with what it was a moment ago. `real(k)`: was there a friend in it? Gives the keys newly won. */
  look(ch, real) { const now = WIN_KEYS.map(k => WINS[k][1](ch) || 0), was = this.was; this.was = { id: ch.id, now }; if (!was || was.id !== ch.id) return []; const won = WIN_KEYS.filter((k, i) => now[i] === was.now[i] + 1 && real(k)); this.mine = [...this.mine, ...won].slice(-KEPT); return won; }
  heard(id, list) { if (!Array.isArray(list)) return false; const l = list.slice(0, KEPT).filter(k => Object.hasOwn(WINS, k)), was = this.others.get(id)?.length || 0; this.others.set(id, l); return l.length > was; }
  /** Best first: [{ id, n, of: { dice: 2 } }]. Only those who are here. */
  board(me, here) { const row = (id, l) => ({ id, n: l.length, of: l.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {}) }); return [row(me, this.mine), ...here.map(id => row(id, this.others.get(id) || []))].sort((a, b) => b.n - a.n); }
  /** The paper crown goes to whoever is ahead, and to nobody while two are level. */
  crown(me, here) { if (!here.length) return null; const b = this.board(me, here); return b[0].n && b[0].n > b[1].n ? b[0].id : null; }
  /** "Shall we?" from a friend. The newest one counts, for three quarters of a minute. */
  asked(id, name, k, now) { this.ask = { id, name: String(name).slice(0, 16), k, till: now + ASK_FOR }; }
  asking(now, here) { const a = this.ask; if (a && (a.till < now || !here.includes(a.id))) this.ask = null; return this.ask; }
}
export const winList = of => Object.entries(of).map(([k, n]) => WINS[k][0] + (n > 1 ? `, ${n} times` : '')).join('; ');
