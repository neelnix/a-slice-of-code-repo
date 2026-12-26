// The same hero, locker or papers, kept on more than one device. Nothing is thrown away: what cannot be told apart is kept twice.
/** What you make or are owed, as against how this one screen likes its sound: only these follow you about. */
export const MADE = ['yarns', 'yarnsUp', 'yarnRead', 'cellar', 'cards', 'rackAt', 'company', 'crates', 'crateWeek', 'giantWeek', 'hid', 'hon', 'toll', 'glad', 'coat', 'crew', 'hull', 'stamp', 'frame', 'sheetOut', 'potsout'];
/** Who has the newer one, from three times: ours, the last we saw in the account, and what is there now. 'both' means each went on without the other. */
export const whose = (mine, seen, theirs) => !theirs || theirs === mine ? 'mine' : !mine ? 'theirs' : !seen ? theirs > mine ? 'theirs' : 'mine' : theirs === seen ? 'mine' : mine === seen ? 'theirs' : 'both';
/** Everything from both lockers, each thing once, ours first. */
export const bothLockers = (a, b) => { const l = Array.isArray(a) ? a.slice() : [], had = new Set(l.map(x => x?.id)); for (const x of Array.isArray(b) ? b : []) if (x?.id && !had.has(x.id)) { had.add(x.id); l.push(x); } return l; };
/** Further along: by level, then by what they have learnt since. */
export const further = (a, b) => (a.lvl || 1) - (b.lvl || 1) || (a.xp || 0) - (b.xp || 0) || (a.at || 0) - (b.at || 0);
/** What there is to lose: two saves with the same one of these are the same hero, however long they stood about. */
export const worth = c => { const id = x => x?.id || '', l = [...Object.values(c.gear || {}), ...(Array.isArray(c.bag) ? c.bag : [])].map(id).sort().join(); let h = 7; for (const q of l) h = (h * 31 + q.charCodeAt(0)) >>> 0; return `${c.lvl || 1}.${Math.round(c.xp || 0)}.${c.salt || 0}.${(c.quests || []).length}.${h.toString(36)}`; };
/** How long since, in as few words as will do. */
export const since = ms => { const m = Math.max(0, ms) / 6e4, n = (v, w) => `${Math.floor(v)} ${w}${Math.floor(v) === 1 ? '' : 's'} ago`; return m < 2 ? 'just now' : m < 60 ? n(m, 'minute') : m < 2880 ? n(m / 60, 'hour') : n(m / 1440, 'day'); };
const text = v => v === undefined ? '' : JSON.stringify(v), LISTS = { yarns: 12, yarnsUp: 3, hid: 60 };
export class Papers {
  constructor() { this.last = {}; this.when = {}; this.met = false; }
  /** As they were when the page opened. */
  open(set, kept) { this.when = {}; for (const k of MADE) { this.last[k] = text(set[k]); const t = kept?.when?.[k]; if (Number.isFinite(t) && t > 0) this.when[k] = t; } this.met = !!kept?.met; }
  /** Has any of them changed since last time? */
  look(set, now) { let n = 0; for (const k of MADE) { const t = text(set[k]); if (t === this.last[k]) continue; this.last[k] = t; this.when[k] = now; n++; } return n > 0; }
  /** Take in the ones from the account. The first time on a device the account is right, but a list made here before it answered is kept as well. */
  join(set, their) {
    const from = their?.set, at = their?.when || {}; let n = 0; if (from && typeof from === 'object') for (const k of MADE) { if (!Object.hasOwn(from, k)) continue; const t = +at[k] || 1, fresh = !this.met; if (from[k] == null) { if (!fresh && t > (this.when[k] || 0)) { delete set[k]; this.last[k] = ''; this.when[k] = t; n++; } continue; } if (set[k] != null && typeof from[k] !== typeof set[k]) continue; if (!fresh && t <= (this.when[k] || 0)) continue; let v = from[k];
      if (fresh && LISTS[k] && Array.isArray(v) && Array.isArray(set[k])) { const had = new Set(v.map(text)); v = [...v, ...set[k].filter(x => !had.has(text(x)))].slice(0, LISTS[k]); } set[k] = v; this.last[k] = text(v); this.when[k] = t; n++; } this.met = true; return n; }
  sheet(set) { const o = {}; for (const k of MADE) if (set[k] !== undefined) o[k] = set[k]; else if (this.when[k]) o[k] = null; return { set: o, when: this.when }; }
}
