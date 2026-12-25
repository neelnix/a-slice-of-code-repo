// The case book. Somebody at the harbour has done something small and annoying, and Constable Tench has six people on a bench.
// One rule: whoever did it lies every time they open their mouth, and everybody else tells the truth every time.
// Case 12 is the same case for everybody, so two friends can compare notes. `reason` is the whole of the logic: it says why
// somebody cannot have done it, in words, and a case is only ever put before you when exactly one person has no such reason.
import { ZONES, ZONE_ORDER } from './data.js';
export const CASE_AFTER = 7, SPOT = { x: 9.3, y: 20.2 }, NEED = 12, EVERY = 5;
export const TENCH = { coat: '#2f3f5c', trim: '#e8c25a', skin: '#d9a07c' };
const L = (coat, trim, skin) => ({ coat, trim, skin });
export const PEOPLE = {
  'Odile': L('#a8572f', '#f0d9a6', '#b97f58'), 'Wick': L('#33475f', '#ffe2a3', '#8a5a3c'), 'Marn': L('#d9954a', '#33475f', '#c98e66'), 'Ruda': L('#8a7440', '#f3ead2', '#9c6644'), 'Pell': L('#3f7d6a', '#e9d7a0', '#d8a27c'), 'Sister Anse': L('#6a4a7a', '#e8dcf4', '#7a4b33'),
  'Tam': L('#c4703f', '#ffe2a3', '#c98e66'), 'Winkle': L('#7a4a8a', '#ffd65a', '#c98e66'), 'Mrs. Cuttle': L('#6d4a78', '#f0d9a6', '#c98e66'), 'Oona': L('#7a8f5a', '#f3ead2', '#c98e66'), 'Nat': L('#33506e', '#d9954a', '#c98e66'), 'Evens': L('#4a5a3c', '#e8c25a', '#b97f58'),
  'Corrie': L('#b5503c', '#f3ead2', '#a96f4b'), 'Ness': L('#6a9a4f', '#ffe2c4', '#e0a884'), 'Mr Tagg': L('#4a5a4a', '#e8c98a', '#d9a982'), 'Joan': L('#e8ecee', '#5f8fb0', '#b87a52'), 'Wren': L('#3f6f8c', '#f6f0de', '#e3b48e'), 'Perrin': L('#2c3a5c', '#e8c25a', '#c98e66'), 'Dot': L('#c98a5c', '#f5efdf', '#e3b28e'),
};
const EARLY = Object.keys(PEOPLE).slice(0, 12), ALL = Object.keys(PEOPLE);
// what was done, how the constable tells it, and why, when it comes out
export const CRIMES = [
  ['The pie on the sill', 'Somebody ate the middle out of a pie and put the lid back on. It was carried in to eleven people, with a candle in it.', 'I only meant to see what sort it was. It was gooseberry. Then I had to be sure.'],
  ['Eleven left boots', 'Eleven left boots have gone from outside eleven doors. Nobody has touched the right ones. That is what frightens people.', 'I found one good left boot in the sea and wanted to know whose it was. It got out of hand.'],
  ['The blue gull', 'Somebody has painted the harbour gull blue. He has not stopped looking at himself since, and nobody has had their chips stolen all week.', 'He asked me to. I know how that sounds.'],
  ['The third stair', 'The third stair has been taken. Not broken. Taken, and the two on either side polished.', 'It squeaked in B flat. I needed a B flat.'],
  ['An hour gone', 'The harbour clock was put back by an hour. Everybody had a lovely long evening, and then the bill for it came.', 'It was the best evening I ever had. I wanted a bit more of it.'],
  ['The cannon\'s jumper', 'The cannon on the pier is wearing a jumper. It is a good jumper. It fits. Somebody measured.', 'It looked cold. You are all thinking it. I am the one who knitted.'],
  ['Somebody else\'s letter', 'A letter was opened over a kettle and stuck down again with jam. The jam is better than most, which narrows it down less than you would hope.', 'I thought it was for me. Nobody writes to me, so I should have known better.'],
  ['The wrong way round', 'The signpost has been turned about. It says "This way out" and points into the harbour. We have had nine new people since Tuesday.', 'It was so quiet here. I like them. One of them can juggle.'],
  ['The soup', 'The soup was salted twice. In a harbour on the bottom of a sea made of salt, that takes a certain sort of person.', 'I salted it the once. Then I forgot, and salted it the once.'],
  ['The missing bishop', 'There is a bishop gone from the chess table. They have been playing with a pickled egg. The egg is winning.', 'I was losing. It was in my sleeve before I knew. I have been losing sleep instead.'],
  ['Porridge in the tuba', 'Somebody filled the tuba with porridge. Nobody knew until the second verse, and then everybody did.', 'You never had the room under the bandstand. I did. Four years.'],
  ['The bench that walks', 'The long bench moves six feet to the left every night. It has nearly got to the end of the pier.', 'There is a better view from over there. I was going to stop when it was right.'],
  ['My hat', 'Somebody has had my hat. I am wearing it now, you will notice. It came back cleaner. I want to know who, and I want to know how.', 'It smelled. Somebody had to. I did not know how to tell you.'],
  ['The prize marrow', 'The prize marrow was swapped in the night for a smaller marrow in a bigger dish.', 'I grew the small one. I wanted it to have a turn.'],
  ['A bell with no tongue', 'The supper bell has had its tongue out. Nobody was called to supper, and nobody came, and there was a great deal of supper.', 'I only wanted seconds. I have never once got to seconds.'],
  ['The duck on the roof', 'The weathercock has been replaced with a duck. The duck is a better forecast, so it is staying. I would still like to know.', 'It is a real duck. It was his idea. He gets eggs.'],
  ['Forty candles', 'Forty candles, burned down to nothing, in a ring, in the net loft, round a chair. And a plate. With crumbs.', 'It was my birthday. I did not like to say.'],
  ['The tidy shed', 'Somebody broke into the shed and put everything in order. We cannot find a single thing.', 'By size, and then by colour. You will see, when you get used to it.'],
];
const PLACES = ['in the galley', 'at the bandstand', 'at the end of the pier', 'up in the lamp room', 'by the crab\'s pen', 'at the penny machines', 'on the back step', 'under the crane'];
// what can be known about a person: [value, about yourself, about somebody else, that they are not so, what turned up, and what it says]
export const TRAITS = {
  boots: { nails: ['"I wear hobnails. You can hear me coming. That is what they are for."', '"{} goes about in hobnails. Have you seen the floor?"', '"You would not get {} into hobnails."', 'A print full of nails', 'Eleven nails and a gap. Whoever left it wears hobnails.'], clogs: ['"Clogs, me. Winter and summer."', '"{} wears clogs. Ask anybody who lives downstairs."', '"{} has never owned a clog."', 'A splinter of clog', 'Painted wood, off a heel. Whoever left it wears clogs.'], felt: ['"I am in felt slippers. It is my feet."', '"{} pads about in felt slippers. I have been made to jump."', '"Slippers? {}? No."', 'A tuft of grey felt', 'It has caught on a nail. Whoever left it wears felt slippers.'] },
  smell: { pipe: ['"I like a pipe. There is no law."', '"{} smells of pipe smoke. It is not unpleasant."', '"{} cannot be in a room with a pipe."', 'A pinch of tobacco', 'Dark, and a bit damp. Whoever left it smells of pipe smoke.'], soap: ['"That is lavender soap you can smell. That is me."', '"{} smells of lavender. You always know who has had the good soap."', '"If that was lavender, it was never {}."', 'A sliver of lavender soap', 'Worn thin with use. Whoever left it smells of lavender.'], fish: ['"I smell of fish. You try it."', '"{} smells of fish. I say it with love."', '"{} does not smell of fish. I have checked."', 'Four fish scales', 'In a neat row. Whoever left them smells of fish.'] },
  hand: { left: ['"I am left-handed. I had to learn to be, with the scissors."', '"{} is left-handed. Watch them pour."', '"Left-handed, {}? No."', 'A knot, tied the odd way', 'It only goes like that if you are left-handed.'], right: ['"I am right-handed, like most people. Is that a crime now?"', '"{} is right-handed. I have been hit with it. By accident."', '"{} is not right-handed. Look at the ink."', 'A smudged thumb', 'It is off a right thumb. Whoever left it is right-handed.'] },
  pocket: { mints: ['"I have always got peppermints on me. Would you like one?"', '"{} carries peppermints. Everybody\'s friend, {}."', '"{} has not got a peppermint. I asked."', 'A peppermint, sucked once', 'Whoever left it keeps peppermints in a pocket.'], string: ['"String. I keep string. You never know."', '"{} never goes out without string."', '"You will not find string on {}."', 'A bit of string, wound up small', 'Whoever left it keeps string in a pocket.'], toast: ['"There is toast in my pocket. It is for later."', '"{} has toast in that pocket. There is always toast."', '"{} would never put toast in a pocket."', 'A corner of toast', 'It has fluff on it. Whoever left it keeps toast in a pocket.'] },
};
const TK = Object.keys(TRAITS), fill = (s, ...n) => { let i = 0; return s.replace(/\{\}/g, () => n[Math.min(i++, n.length - 1)]); };
const WITH = ['"I was {p} with {}. All evening."', '"Ask {}. The two of us were {p} until they put the lamps out."', '"{} and I were {p}. It was very dull. I recommend it."'], CLEAR = ['"It was not {}. I would know."', '"You can let {} go home. I saw them, and they were nowhere near."', '"Not {}. I would put my name to that."'], EITHER = ['"It was {} or it was {}. I am saying no more than that."', '"I heard two people laughing, and it was {} and {}. It was one of them."'];
// A small generator of its own, so that a case never changes because something else in the game asked for a number.
function dice(n) { let a = (n * 2654435761 ^ 0x5a17) >>> 0; const f = () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.pick = l => l[f() * l.length | 0]; f.mix = l => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = f() * (i + 1) | 0; [o[i], o[j]] = [o[j], o[i]]; } return o; }; return f; }
export const words = (c, s) => { const nm = i => c.who[i]; if (s.k === 'with') return fill(WITH[s.v].replace('{p}', PLACES[s.p]), nm(s.b)); if (s.k === 'clear') return fill(CLEAR[s.v], nm(s.b)); if (s.k === 'either') return fill(EITHER[s.v], nm(s.b), nm(s.c)); const T = TRAITS[s.t][s.x]; return s.k === 'not' ? fill(T[2], nm(s.b)) : s.b === s.a ? T[0] : fill(T[1], nm(s.b)); };
const ATTR = { boots: { nails: 'in hobnails', clogs: 'in clogs', felt: 'in felt slippers' }, smell: { pipe: 'smelling of pipe smoke', soap: 'smelling of lavender', fish: 'smelling of fish' }, hand: { left: 'left-handed', right: 'right-handed' }, pocket: { mints: 'somebody with peppermints', string: 'somebody with string', toast: 'somebody with toast in a pocket' } };
// Why x cannot have done it, or null if they might have. Everybody else is taken at their word, x at the opposite of theirs.
export function reason(c, x, clues = c.clues) {
  const me = c.who[x], pos = {}, neg = {}, at = {}; let why = null; const no = f => { why ||= f; }, key = (b, t) => b + t;
  const is = (b, t, v, by) => { const k = key(b, t), n = c.who[b], a = ATTR[t][v]; if (pos[k] && pos[k][0] !== v) no(() => `${n} would have to be ${ATTR[t][pos[k][0]]} (${pos[k][1]}) and ${a} (${by}). Nobody is both.`); else if (neg[k]?.[v]) no(() => `${n} would have to be ${a} (${by}) and not be ${a} (${neg[k][v]}).`); else pos[k] ||= [v, by]; };
  const isnt = (b, t, v, by) => { const k = key(b, t), n = c.who[b], a = ATTR[t][v], m = neg[k] ||= {}; if (pos[k]?.[0] === v) no(() => `${n} would have to be ${a} (${pos[k][1]}) and not be ${a} (${by}).`); m[v] ||= by; if (Object.keys(TRAITS[t]).every(q => m[q])) no(() => `There would be nothing left for ${n} to be: not ${Object.keys(m).map(q => ATTR[t][q]).join(', not ')}.`); };
  for (const q of clues) is(x, q.t, q.x, 'what was found');
  for (const s of c.says) if (s.a !== x) { const by = c.who[s.a]; if (s.k === 'with' && s.b === x) no(() => `If it was ${me}, then ${by} is telling the truth, and ${by} was with ${me} all evening.`); if (s.k === 'clear' && s.b === x) no(() => `If it was ${me}, then ${by} is telling the truth, and ${by} says it was not ${me}.`); if (s.k === 'either' && s.b !== x && s.c !== x) no(() => `If it was ${me}, then ${by} is telling the truth, and ${by} says it was ${c.who[s.b]} or ${c.who[s.c]}.`); }
  const spot = (b, s, by) => { const o = at[b]; if (o && o[0] !== s.p) no(() => `${c.who[b]} would have to be ${PLACES[o[0]]} (${o[1]}) and ${PLACES[s.p]} (${by}), both all evening.`); at[b] ||= [s.p, by]; };
  for (const s of c.says) if (s.a !== x) { if (s.k === 'with') for (const b of [s.a, s.b]) spot(b, s, `${c.who[s.a]} says so`); if (s.k === 'is') is(s.b, s.t, s.x, `${c.who[s.a]} says so`); if (s.k === 'not') isnt(s.b, s.t, s.x, `${c.who[s.a]} says not`); }
  for (const s of c.says) if (s.a === x) { if (s.k === 'clear') no(() => `${me} says it was not ${c.who[s.b]}. If ${me} did it that is quite true, and whoever did it never says a true word.`); if (s.k === 'either' && (s.b === x || s.c === x)) no(() => `${me} says it was one of two people, and ${me} is one of them. Whoever did it never says a true word.`); if (s.k === 'is') isnt(s.b, s.t, s.x, `${me} says so, and would be lying`); if (s.k === 'not') is(s.b, s.t, s.x, `${me} says not, and would be lying`); }
  return why && why();
}
export const left = (c, clues) => c.who.map((_, i) => i).filter(i => !reason(c, i, clues));
export const benchOf = n => n <= 2 ? 4 : n <= 6 ? 5 : 6;
function attempt(n, r) {
  const size = benchOf(n), who = r.mix(n <= 10 ? EARLY : ALL).slice(0, size), g = r() * size | 0, at = who.map(() => r() * PLACES.length | 0), T = who.map(() => Object.fromEntries(TK.map(t => [t, r.pick(Object.keys(TRAITS[t]))]))), other = i => { let j; do j = r() * size | 0; while (j === i); return j; }, says = [], heard = new Set(); let either = 0, clear = 0;
  const put = s => { const k = JSON.stringify([s.k, s.k === 'with' ? [s.a, s.b].sort() : s.b, s.t, s.x, s.k === 'with' ? 0 : s.a]); if (heard.has(k)) return false; heard.add(k); s.v = r() * 3 | 0; if (s.k === 'either') s.v %= 2; if (s.k === 'with' && s.p === undefined) s.p = r() * PLACES.length | 0; says.push(s); return true; };
  for (let a = 0; a < size; a++) { const kinds = new Set(); for (let go = 0; kinds.size < 2 && go < 60; go++) {
    const k = r.pick(['with', 'is', 'is', 'is', 'not', 'not', 'clear', 'either']); if (kinds.has(k)) continue; let s = null; const lie = a === g;
    if (k === 'with') { const b = other(a); if (lie) s = { a, k, b }; else if (b !== g) { const m = says.find(q => q.k === 'with' && q.a !== g && (q.a === a || q.b === a || q.a === b || q.b === b)); if (!m) s = { a, k, b, p: at[a] }; else if ([m.a, m.b].includes(a) && [m.a, m.b].includes(b)) continue; else s = { a, k, b, p: m.p }; } } else if (k === 'clear') { const b = other(a); if (!lie && b !== g && clear < 1) { s = { a, k, b }; clear++; } }
    else if (k === 'either') { if (either || size < 5) continue; const l = r.mix(who.map((_, i) => i).filter(i => i !== a && i !== g)); s = lie ? { a, k, b: l[0], c: l[1] } : r() < .5 ? { a, k, b: g, c: l[0] } : { a, k, b: l[0], c: g }; either = 1; }
    else { const b = k === 'is' && r() < .35 ? a : other(a), t = r.pick(TK), v = Object.keys(TRAITS[t]), wrong = r.pick(v.filter(q => q !== T[b][t])); s = { a, k, b, t, x: k === 'is' === lie ? wrong : T[b][t] }; }
    if (s && put(s)) kinds.add(k); } if (kinds.size < 2) return null; }
  const clues = r.mix(TK).slice(0, 3).map(t => ({ t, x: T[g][t] })); return { n, who, g, says, clues };
}
const made = new Map();
// Case n. The first clue comes with it, and is never enough. All three always are, and there is nobody to guess at.
export function caseOf(n) {
  let c = made.get(n); if (c) return c; const r = dice(n), crime = (n - 1) % CRIMES.length; for (let i = 0; i < 40000; i++) { c = attempt(n, r); if (!c) continue; const all = left(c); if (all.length !== 1 || all[0] !== c.g) continue; if (left(c, c.clues.slice(0, 1)).length < 2 || i < 20000 && (left(c, c.clues.slice(0, 2)).length < 2 || left(c, [c.clues[0], c.clues[2]]).length < 2)) continue; break; }
  c.crime = crime; made.set(n, c); if (made.size > 6) made.delete(made.keys().next().value); return c;
}
// ---------- yours ----------
export const caseOpen = ch => (ch.quests?.length || 0) >= CASE_AFTER;
const fields = ch => ch.open.filter(z => ZONE_ORDER.includes(z) && !ZONES[z].town).sort((a, b) => ZONE_ORDER.indexOf(a) - ZONE_ORDER.indexOf(b)).slice(-6);
export function lawOf(ch) { if (!ch.law) { ch.law = { n: 1, ok: 0, run: 0 }; openCase(ch); } return ch.law; }
function openCase(ch) { const l = ch.law, f = fields(ch), i = l.n * 7 % f.length; l.z = [f[i], f[(i + 1 + l.n % Math.max(1, f.length - 1)) % f.length]]; l.k = [0, 0]; l.miss = 0; l.x = 0; delete l.end; }
export const cluesOf = l => { const c = caseOf(l.n); return c.clues.filter((_, i) => !i || l.k[i - 1] >= NEED || l.end); };
// Something is beaten: does it have what we want? Gives back the clue the moment it turns up.
export function lawKill(ch, zone) { const l = ch.law; if (!l || l.end || !l.z) return null; for (let i = 0; i < 2; i++) if (l.z[i] === zone && l.k[i] < NEED) { if (++l.k[i] < NEED) return null; const q = caseOf(l.n).clues[i + 1]; return TRAITS[q.t][q.x]; } return null; }
export const mark = (ch, i) => { const l = lawOf(ch); if (!l.end && i >= 0 && i < caseOf(l.n).who.length) l.x ^= 1 << i; };
// Say who it was. Two wrong answers and the constable works it out himself.
export function accuse(ch, i) {
  const l = lawOf(ch), c = caseOf(l.n); if (l.end || !(i >= 0 && i < c.who.length)) return null; if (i !== c.g) { l.miss++; l.x |= 1 << i; l.run = 0; if (l.miss >= 2) { l.end = 2; return { ok: false, out: true, why: reason(c, i, cluesOf(l)) || reason(c, i) }; } return { ok: false, why: reason(c, i, cluesOf(l)) || 'It could have been, from what you have. There is more to be found out there.' }; }
  l.end = 1; l.ok++; if (!l.miss) l.run++; const clean = !l.miss; return { ok: true, clean, salt: Math.round((60 + ch.lvl * 22) * (clean ? 1 : .5)), cur: clean ? 3 : 1, big: l.ok % EVERY === 0 };
}
export function nextCase(ch) { const l = lawOf(ch); if (!l.end) return false; l.n++; openCase(ch); return true; }
export function safeLaw(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined; const int = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0)), z = (Array.isArray(raw.z) ? raw.z : []).slice(0, 2).filter(q => typeof q === 'string' && ZONE_ORDER.includes(q) && !ZONES[q].town); if (z.length < 2) return undefined;
  const o = { n: int(raw.n, 1, 99999), ok: int(raw.ok, 0, 99999), run: int(raw.run, 0, 99999), z, k: [0, 1].map(i => int(raw.k?.[i], 0, NEED)), miss: int(raw.miss, 0, 2), x: int(raw.x, 0, 63) }; if (raw.end === 1 || raw.end === 2) o.end = raw.end; return o;
}
