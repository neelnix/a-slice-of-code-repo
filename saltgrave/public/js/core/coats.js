// The coat rack: a coat remembers how whoever wore it fought. Take one down and it comes along when you go out alone.
// It may be another character of your own, a friend's who has lent you theirs, or one that somebody left behind today.
// Your own get a little of what you learn. A friend is paid in salt for the bosses their coat has helped with.
import { CLASSES } from './data.js';
import { hash } from './rng.js';
export const COATS = { k: 'coats', name: 'The coat rack', x: 24.2, y: 17.5 }, COAT_FROM = 1, LEVEL = 5, SHARE_XP = .2, PART = 1, MOST = 80;
const HEX = /^#[0-9a-f]{6}$/i, CODE = /^[\w.\-#]{0,160}$/, int = (v, top) => Math.max(0, Math.min(top, Math.floor(+v) || 0)), name = v => String(v || '').replace(/[^\p{L}\p{N} '_-]/gu, '').trim().slice(0, 16) || 'Nameless';
const D = (el, reach, life, pull, does) => ({ el, reach, life, pull, does });
export const WAYS = {
  breaker: D('phys', 1.2, 1.6, .75, 'Stands in front, and brings both sleeves down on the floor.'), harpooner: D('phys', 7, .9, 0, 'Shoots straight through whatever is in a row.'), tidecaller: D('cold', 6, 1, 0, 'Freezes the floor, and then the whole room.'),
  lamplighter: D('fire', 5.5, 1, 0, 'Sets fire to things, and to where they are going to be.'), bellringer: D('storm', 1.4, 1.5, .8, 'Rings once for the near ones, three times for everybody.'), longliner: D('phys', 6, 1.1, 0, 'Pulls them into a heap, so you need only hit once.'), dredger: D('phys', 1.4, 1.3, .85, 'Digs a hole under them. It is not a deep one. It is deep enough.'),
  selkie: D('phys', 1.2, 1.3, .7, 'Has nobody in it, and a seal in it, by turns.'), sharp: D('phys', 6.5, 1, 0, 'Deals cards out of both cuffs. Nobody has asked it how.'), fitter: D('fire', 1.4, 1.2, .8, 'Steams gently at the collar. Do not hang anything on it.'), rigger: D('phys', 1.9, 1.1, .7, 'Ties your laces together when it is bored. It ties everybody\'s.'),
};
// ---------- who a coat belongs to ----------
const row = (n, cls, l, look, code) => ({ n: name(n), c: cls, l: Math.max(1, int(l, 99)), k: [look?.coat, look?.trim, look?.skin].map(h => HEX.test(h) ? h : '#8a7440'), o: CODE.test(code || '') ? String(code || '') : '' });
export const coatRow = (ch, code) => row(ch.name, ch.cls, ch.lvl, CLASSES[ch.cls].look, code);
const known = r => r && typeof r === 'object' && Object.hasOwn(CLASSES, r.c) ? row(r.n, r.c, r.l, { coat: r.k?.[0], trim: r.k?.[1], skin: r.k?.[2] }, r.o) : null;
export function safeCoats(v) { const t = {}; let n = 0; for (const [id, e] of Object.entries(v?.t && typeof v.t === 'object' ? v.t : {})) if (n < MOST && id.length < 80 && Array.isArray(e)) { t[id] = [int(e[0], 99999), int(e[1], 99999)]; n++; } const c = known(v?.v); return c ? { v: c, t } : { t }; }
export function safeCoat(v) { const r = known(v); if (!r) return undefined; const by = ['own', 'friend', 'left'].includes(v.by) ? v.by : 'left'; return { ...r, by, id: String(v.id || '').slice(0, 80), xp: int(v.xp, 1e9), b: int(v.b, 999), out: v.out ? 1 : 0 }; }
// Everybody's bosses with your coat on their arm, added up.
export const tollOf = (rows, me) => rows.reduce((a, r) => { const e = r.id !== me && r.t?.[me]; return e ? { o: a.o + e[0], b: a.b + e[1] } : a; }, { o: 0, b: 0 }), coatPay = (lvl, o, b) => Math.min(o, 20) * (6 + lvl * 2) + Math.min(b, 20) * (25 + lvl * 9);
// One that somebody left on the rack: another every day, the same for everybody.
const LEFT = ['Agnes', 'Old Tobit', 'Merrow', 'Captain Pike', 'Lil Fathom', 'Nobody', 'Bartholomew', 'Sal Brine', 'Dov', 'The Verger', 'Aunt Pim', 'Quill', 'Harker', 'Jonah', 'Miss Eddy', 'Corporal Dunn'], TINT = ['#6d5a8a', '#3f6a8a', '#8a3f3a', '#4a6b57', '#9a5a2b', '#2f6b63', '#7a3f4e'], KIT = { breaker: 'maul', harpooner: 'launcher', tidecaller: 'staff', lamplighter: 'lamp', bellringer: 'handbell', longliner: 'reel', dredger: 'spade', selkie: 'netknife', sharp: 'deck', fitter: 'spanner', rigger: 'lanyard' }, CUT = { breaker: 'bodyA', harpooner: 'bodyE', tidecaller: 'bodyW', lamplighter: 'bodyW', bellringer: 'bodyA', longliner: 'bodyE', dredger: 'bodyE', selkie: 'bodyE', sharp: 'bodyE', fitter: 'bodyE', rigger: 'bodyE' };
export function leftToday(date, lvl) { const h = hash('coat:' + date), ids = Object.keys(CLASSES), c = ids[h % ids.length]; return { ...row(LEFT[(h >>> 5) % LEFT.length], c, lvl, { coat: TINT[(h >>> 11) % TINT.length], trim: '#f0d9a6', skin: '#8a5a3c' }, `${KIT[c]}.2.${CUT[c]}.1`), by: 'left', id: String(date) }; }
// ---------- on your arm ----------
export const take = (ch, r) => { ch.coat = safeCoat({ ...r, xp: 0, b: 0, out: 0 }); if (ch.coat) ch.mate.now = 'coat'; return !!ch.coat; };
export const hangBack = ch => { delete ch.coat; if (ch.mate.now === 'coat') ch.mate.now = null; };
// Nobody is in it: dark where a face would be.
export const coatDef = r => { const w = WAYS[r.c]; return { name: `${r.n}'s coat`, job: CLASSES[r.c].name, look: [r.c, { coat: r.k[0], trim: r.k[1], skin: '#1b3037' }, r.o], life: w.life, share: r.c === 'longliner' ? .21 : w.reach > 3 ? .175 : .16, every: 1, reach: w.reach, pull: w.pull || undefined, does: w.does, cls: r.c, say: SAY, tricks: TRICKS[r.c] }; };
const SAY = {
  hired: ['(does up its own buttons)', '(holds out a sleeve for you to shake)'], enter: ['(turns its collar up)', '(pats its pockets, finds a boiled sweet, offers it)', '(waves you ahead, then follows)'], boss: ['(rolls up both sleeves)', '(takes off a hat it is not wearing)', '(looks at you. Looks at that. Looks at you.)'],
  won: ['(takes a bow)', '(dusts itself down)', '(claps. It makes no sound at all.)'], rare: ['(does a small twirl)', '(hangs its hat on what is left)'], down: ['(falls in a heap, as coats do)'], up: ['(picks itself up by the scruff)'], low: ['(points at you, urgently)', '(covers where its eyes would be)'],
  idle: ['(is humming, somehow)', '(has moths, and does not want to talk about it)', '(checks a pocket watch. It stopped years ago.)', '(turns out its pockets. Sand.)', '(stands exactly the way its owner does)'],
};
// ---------- how they fight ----------
// Each has a trick every few seconds and something bigger now and then. n: one blow, m: whose coat it is, t: who it is after.
const near = (w, x, y, r) => w.near(x, y, r).filter(o => o.awake), ring = (w, x, y, r, el, slow) => w.fx.push({ t: 'ring', x, y, r, el, slow }), sfx = (w, k) => w.fx.push({ t: 'sfx', k });
const all = (w, x, y, r, n, o) => { for (const m of near(w, x, y, r)) w.hit(m, n, o); };
function line(w, m, t, n, len, wide, mult) { const a = Math.atan2(t.y - m.y, t.x - m.x), cx = Math.cos(a), cy = Math.sin(a); w.fx.push({ t: 'streak', x: m.x, y: m.y, a, len, w: .3, el: n.el }); for (const o of near(w, m.x + cx * len / 2, m.y + cy * len / 2, len / 2 + 1)) { const f = (o.x - m.x) * cx + (o.y - m.y) * cy, s = Math.abs(-(o.x - m.x) * cy + (o.y - m.y) * cx); if (f > -.2 && f < len && s < wide + o.r && w.zone.sight(m.x, m.y, o.x, o.y)) w.hit(o, n, { mult, fx: m.x, fy: m.y, knock: .3 }); } }
const T = (every, go) => ({ every, go });
export const TRICKS = {
  breaker: [T(6, (w, m, t, n) => { ring(w, t.x, t.y, 2.3, 'phys'); sfx(w, 'boom'); all(w, t.x, t.y, 2.3, n, { mult: 1.7, knock: .8, fx: m.x, fy: m.y }); }),
    T(15, (w, m, t, n) => { const x = t.x, y = t.y; for (let i = 0; i < 3; i++) w.after(i * .28, () => { ring(w, x, y, 1.6 + i, 'phys'); sfx(w, 'boom'); all(w, x, y, 1.6 + i, n, { mult: 1.5 }); }); })],
  harpooner: [T(5, (w, m, t, n) => line(w, m, t, n, 8, .3, 1.9)), T(14, (w, m, t, n) => { for (let i = 0; i < 5; i++) w.after(i * .16, () => { const l = near(w, m.x, m.y, 8), o = l[i % (l.length || 1)]; if (o) line(w, m, o, n, 8, .25, 1.1); }); })],
  tidecaller: [T(6, (w, m, t, n) => { ring(w, t.x, t.y, 2.2, 'cold'); all(w, t.x, t.y, 2.2, n, { mult: 1.5, chill: true }); }), T(15, (w, m, t, n) => { for (let i = 1; i < 4; i++) w.after(i * .2, () => { ring(w, m.x, m.y, i * 1.8, 'cold', true); }); w.after(.6, () => all(w, m.x, m.y, 5.6, n, { mult: 2.6, chill: true, pin: true })); })],
  lamplighter: [T(6, (w, m, t, n) => { const x = t.x, y = t.y; for (let i = 0; i < 4; i++) w.after(i * .5, () => { ring(w, x, y, 1.9, 'fire'); all(w, x, y, 1.9, n, { mult: .6 }); }); }), T(15, (w, m, t, n) => { for (const [i, o] of near(w, t.x, t.y, 5).slice(0, 5).entries()) w.after(.3 + i * .14, () => { w.fx.push({ t: 'boom', x: o.x, y: o.y, r: 1.6, el: 'fire' }); all(w, o.x, o.y, 1.6, n, { mult: 1.3 }); }); })],
  bellringer: [T(5.5, (w, m, t, n) => { ring(w, m.x, m.y, 2.6, 'storm'); sfx(w, 'ping'); all(w, m.x, m.y, 2.6, n, { mult: 1.6, knock: .6, fx: m.x, fy: m.y }); }), T(15, (w, m, t, n) => { for (let i = 0; i < 3; i++) w.after(i * .4, () => { ring(w, m.x, m.y, 2.4 + i * 1.3, 'storm', true); sfx(w, 'ping'); all(w, m.x, m.y, 2.4 + i * 1.3, n, { mult: 1.4, pin: i === 2 }); }); })],
  longliner: [T(5.5, (w, m, t, n) => { w.fx.push({ t: 'streak', x: m.x, y: m.y, a: Math.atan2(t.y - m.y, t.x - m.x), len: Math.hypot(t.x - m.x, t.y - m.y), w: .12, el: 'phys' }); w.hit(t, n, { mult: 1.9, pull: 2.4, fx: m.x, fy: m.y }); }), T(14, (w, m, t, n) => { const x = t.x, y = t.y; ring(w, x, y, 4.4, 'phys', true); for (const o of near(w, x, y, 4.4)) w.hit(o, n, { mult: 2.4, pull: Math.max(.01, Math.hypot(o.x - x, o.y - y) - .5), fx: x, fy: y, pin: true }); })],
  dredger: [T(6, (w, m, t, n) => { ring(w, t.x, t.y, 1.7, 'phys'); all(w, t.x, t.y, 1.7, n, { mult: 1.7, pin: true }); }), T(15, (w, m, t, n) => { const x = t.x, y = t.y; for (let i = 0; i < 5; i++) w.after(i * .45, () => { ring(w, x, y, 2.6, i % 2 ? 'phys' : 'cold'); all(w, x, y, 2.6, n, { mult: .85, pin: i < 2 }); }); })],
  fitter: [T(5, (w, m, t, n) => { sfx(w, 'valve'); const a = Math.atan2(t.y - m.y, t.x - m.x), x = m.x + Math.cos(a) * 1.9, y = m.y + Math.sin(a) * 1.9; ring(w, x, y, 2, 'fire'); all(w, x, y, 2, n, { mult: 1.7 }); }), T(13, (w, m, t, n) => { const x = m.x, y = m.y; sfx(w, 'hoot'); w.after(.5, () => { sfx(w, 'blown'); ring(w, x, y, 3.6, 'fire'); all(w, x, y, 3.6, n, { mult: 3, knock: .8 }); }); })],
  rigger: [T(5, (w, m, t, n) => { const x = t.x, y = t.y; sfx(w, 'twang'); ring(w, x, y, 1.8, 'phys'); all(w, x, y, 1.8, n, { mult: 1.5, pin: true }); }), T(12, (w, m, t, n) => { const x = m.x, y = m.y; sfx(w, 'heaveho'); w.after(.35, () => { ring(w, x, y, 3.6, 'phys'); all(w, x, y, 3.6, n, { mult: 2.6, pull: 1.3 }); }); })],
  sharp: [T(5, (w, m, t, n) => { sfx(w, 'riffle'); for (const [i, o] of near(w, m.x, m.y, 7.5).slice(0, 5).entries()) w.after(i * .08, () => line(w, m, o, { ...n, el: ['phys', 'fire', 'cold', 'storm'][i % 4] }, 7.5, .25, 1)); }), T(14, (w, m, t, n) => { const x = t.x, y = t.y; for (let i = 0; i < 5; i++) w.after(i * .16, () => { sfx(w, 'card'); ring(w, x, y, 2.5, ['phys', 'fire', 'cold', 'storm', 'phys'][i]); all(w, x, y, 2.5, n, { mult: .85, pin: i === 4 }); }); })],
  selkie: [T(5.5, (w, m, t, n) => line(w, m, t, n, 5, .9, 1.7)), T(14, (w, m, t, n) => { sfx(w, 'bark'); for (const [i, o] of near(w, m.x, m.y, 7).slice(0, 4).entries()) w.after(i * .18, () => line(w, m, o, n, 7, .7, 1.2)); })],
};
export function trick(m, t, dt) { const l = m.def.tricks; if (!l) return; m.wait ||= l.map(q => q.every * .5); for (let i = l.length - 1; i >= 0; i--) if ((m.wait[i] -= dt) <= 0 && t && Math.hypot(t.x - m.x, t.y - m.y) < Math.max(3, m.def.reach + 1)) { m.wait[i] = l[i].every; m.swing = .35; m.cd = Math.max(m.cd, .5); l[i].go(m.w, m, t, m.blow()); return; } }
// ---------- what comes home with it ----------
export const learnt = (w, v) => { const c = w.mate?.k === 'coat' && w.ch.coat; if (c && c.by === 'own') c.xp = Math.min(1e9, Math.round(c.xp + v * SHARE_XP)); };
export const helped = w => { const c = w.mate?.k === 'coat' && w.ch.coat; if (c) c.b = Math.min(999, c.b + 1); };
// What one trip may teach whoever owns the coat: never past the one who took it, and never more than a level of their own.
export const lesson = (xp, need, theirs, yours) => theirs >= yours ? 0 : Math.min(xp, Math.round(need * PART));
