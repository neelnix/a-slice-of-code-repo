// People you know, along with your crew: a friend's hero as they were when they sent it, or one of your own who is not out today.
// They come as they are built, wearing what they wear, cut or stretched to your level like anybody else in the crew.
import { heroOf, likeness } from './likeness.js'; import { fit } from './second.js';
export const PIECE = 1000, PIECES = 12, SHARE = { kill: .05, boss: 1.5, day: 25 };
export const palKey = d => `@${d.name}|${d.cls}`, ownKey = ch => `#${ch.id}`;
/** d: a likeness. rec: where to write down what they do for you, if they are a friend's. */
export function palHero(d, host, pal) { const ch = heroOf(d); if (!ch) return null; ch.full = { tree: ch.tree, bar: ch.bar, gear: ch.gear, worn: true }; ch.calling0 = ch.calling; fit(ch, host); ch.pal = pal; return ch; }
export const ownHero = (mine, host) => palHero(likeness(mine), host, { own: true, k: ownKey(mine) });
/** Which of your own could come: anybody else you have, still alive. */
export const ownPals = (chars, ch) => chars.filter(c => c.id !== ch.id && !c.fallen && !c.tour && !c.lent && c.bar?.some(Boolean));
// ---------- a likeness left with a friend while you are both here, in pieces small enough for the post ----------
export function cut(text, sid) { const l = []; for (let i = 0; i < text.length; i += PIECE) l.push(text.slice(i, i + PIECE)); return l.length && l.length <= PIECES ? l.map((s, i) => [sid, i, l.length, s]) : null; }
/** Everything that has come so far from each person. Gives back the whole text when the last piece is in. */
export function gather(box, who, [sid, i, n, s]) {
  if (typeof sid !== 'string' || !/^[a-z0-9]{1,10}$/.test(sid) || !Number.isInteger(i) || !Number.isInteger(n) || n < 1 || n > PIECES || i < 0 || i >= n || typeof s !== 'string' || !s || s.length > PIECE) return null;
  let b = box.get(who); if (b?.sid !== sid || b.n !== n) box.set(who, b = { sid, n, l: [] }); b.l[i] = s; for (let j = 0; j < n; j++) if (!b.l[j]) return null; box.delete(who); return b.l.join('');
}
// ---------- wages ----------
const day = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, whole = v => Number.isFinite(v) && v > 0 ? Math.min(5000, Math.floor(v)) : 0;
export const owed = (e, b, lvl) => Math.round(lvl * (whole(e) * SHARE.kill + Math.min(50, whole(b)) * SHARE.boss));
/** What your likeness brings home, no more in a day than a good hour would. book: { d, n } what today has paid already. */
export function takeWage(book, e, b, lvl) { const t = day(), had = book?.d === t ? whole(book.n) : 0, pay = Math.max(0, Math.min(owed(e, b, lvl), lvl * SHARE.day - had)); return { pay, book: { d: t, n: had + pay } }; }
