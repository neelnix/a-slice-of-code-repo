// Trading. Both sides put things on the table and agree to exactly what they see.
// Any change by either side makes a new version and wipes both agreements, so nobody can swap an
// item at the last moment. Once both have agreed to the same pair of versions, each side sends its
// half as gifts, which already come back by themselves if the other person cannot be reached.
import { safeItem, itemName } from './items.js';
import { BAG } from './character.js';
export const TABLE = 4; // items a side
const whole = v => Number.isFinite(v) ? Math.max(0, Math.min(1e9, Math.floor(v))) : 0;

export class Trade {
  constructor(w, p) { this.w = w; this.id = p.id; this.name = p.name; this.mine = []; this.salt = 0; this.rev = w.tradeRev = (w.tradeRev || 0) + 1; this.ok = false; this.theirs = []; this.theirSalt = 0; this.theirRev = 0; this.theirOk = false; this.t = w.time; }
  get key() { return [`${this.w.id}#${this.rev}`, `${this.id}#${this.theirRev}`].sort().join('|'); }
  say() { this.w.send(['tr', this.id, this.rev, this.mine, this.salt]); }
  changed() { this.rev = ++this.w.tradeRev; this.ok = this.theirOk = false; this.say(); }
  toggle(item) { const i = this.mine.indexOf(item); if (i >= 0) this.mine.splice(i, 1); else { if (!item || item.lock || item.h || this.mine.length >= TABLE || !this.w.ch.bag.includes(item)) return false; this.mine.push(item); } this.changed(); return true; }
  setSalt(v) { v = Math.min(whole(v), this.w.ch.salt); if (v === this.salt) return; this.salt = v; this.changed(); }
  get empty() { return !this.mine.length && !this.salt && !this.theirs.length && !this.theirSalt; }
  get room() { return this.w.ch.bag.length - this.mine.length + this.theirs.length <= BAG; }
  // still yours to give?
  get sound() { return this.salt <= this.w.ch.salt && this.mine.every(i => this.w.ch.bag.includes(i) && !i.lock); }
  agree() { if (this.empty || !this.room || !this.sound || !this.theirRev) return; this.ok = true; this.w.send(['tr+', this.id, this.rev, this.theirRev]); this.settle(); }
  heard(rev, items, salt) { this.theirRev = rev; this.theirs = (Array.isArray(items) ? items : []).slice(0, TABLE).map(safeItem).filter(Boolean); this.theirSalt = whole(salt); this.ok = this.theirOk = false; }
  settle() {
    if (!this.ok || !this.theirOk || this.done) return false; if (!this.sound) { this.w.endTrade('Something on the table is gone'); return false; } this.done = true; const w = this.w, p = { id: this.id, name: this.name, fresh: true };
    w.settled = { key: this.key, id: this.id, t: w.time }; w.send(['tr$', this.id, this.key]);
    for (const it of this.mine) w.give(p, it, this.key); if (this.salt) w.giveSalt(p, this.salt, this.key);
    w.trade = null; w.say(`Traded with ${this.name}`, 'good'); w.fx.push({ t: 'sfx', k: 'quest' }, { t: 'party' }, { t: 'save' }); return true;
  }
}
export const giftName = g => g.slip ? 'pawn slip' : g.salt ? `${g.salt.toLocaleString('en')} salt` : itemName(g.item);
