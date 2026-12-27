// A character as a piece of text, to carry to another phone or keep somewhere safe.
import { safeOwn } from './ownskill.js'; import { cleanName } from './character.js';
import { safeLoose, tidied } from './loose.js';
import { fitGreat, loadCharacter, newCharacter, startOf, BAG } from './character.js';
import { hash } from './rng.js';
import { CLASSES, SKILLS, QUESTS, HIGH, ZONES, RUNES, CURRENCY, SLOTS, MAX_LEVEL, xpNeed } from './data.js';
import { safeItem, slotOf } from './items.js';
import { canTake, TREE } from './passives.js';
import { eyesOf, safeGlass } from './glass.js';
const HEAD = 'SALT1', LIMIT = 6e5;
export async function pipe(bytes, stream, limit = Infinity) { // stops as soon as the result is too big
  const r = new Blob([bytes]).stream().pipeThrough(stream).getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > limit) { await r.cancel(); throw new Error('too big'); } parts.push(value); }
  const out = new Uint8Array(n); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out;
}
// Anyone can write a code, so nothing in it is taken as it stands: each field is rebuilt from things the game knows.
export function safeCharacter(raw) {
  if (!raw || typeof raw !== 'object' || !Object.hasOwn(CLASSES, raw.cls)) return null;
  const n = (v, a, b) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a, i = (v, a, b) => Math.round(n(v, a, b)), list = v => Array.isArray(v) ? v : [], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), ch = newCharacter(raw.name, raw.cls);
  if (/^[a-z0-9]{6,16}$/.test(raw.id)) ch.id = raw.id; ch.lvl = i(raw.lvl, 1, MAX_LEVEL); ch.xp = n(raw.xp, 0, xpNeed(ch.lvl)); ch.salt = i(raw.salt, 0, 1e9); ch.deep = i(raw.deep, 0, 200); ch.teeth = i(raw.teeth, 0, 999); ch.kills = i(raw.kills, 0, 1e9); ch.deaths = i(raw.deaths, 0, 1e6); ch.played = n(raw.played, 0, 1e9); ch.filter = i(raw.filter, 0, 3); ch.watch = i(raw.watch, 0, 999); ch.jobN = i(raw.jobN, 0, 1e6);
  ch.quests = QUESTS.map(q => q.id).filter(q => list(raw.quests).includes(q)); ch.high = ch.quests.includes('q12') ? i(raw.high, 0, HIGH.length) : 0; ch.extra = Math.min(i(raw.extra, 0, 99), QUESTS.reduce((v, q) => v + (ch.quests.includes(q.id) ? q.points : 0), 0) + ch.high + tidied({ loose: safeLoose(raw.loose) })); ch.open = [...new Set(['quay', 'flats', ...list(raw.open).filter(z => has(ZONES, z))])];
  ch.gear = {}; for (const k of SLOTS) { const it = safeItem(obj(raw.gear)[k]); if (it && slotOf(it) === k.replace(/\d$/, '')) ch.gear[k] = it; } ch.bag = list(raw.bag).slice(0, BAG).map(safeItem).filter(Boolean);
  { const ids = new Set(), own = (it, was) => { if (it && /^[a-z0-9]{4,16}$/.test(was?.id || '') && !ids.has(was.id)) { ids.add(was.id); it.id = was.id; } }; for (const k in ch.gear) own(ch.gear[k], raw.gear[k]); { const it = safeItem(raw.spare); if (it && slotOf(it) === 'weapon') own(ch.spare = it, raw.spare); } let j = 0; for (const r of list(raw.bag).slice(0, BAG)) if (safeItem(r)) own(ch.bag[j++], r); } // the pegs know things by their number
  ch.runes = Object.fromEntries(Object.entries(obj(raw.runes)).filter(([k, v]) => has(RUNES, k) && v > 0).map(([k, v]) => [k, i(v, 1, 99)])); ch.cur = Object.fromEntries(Object.entries(obj(raw.cur)).filter(([k]) => has(CURRENCY, k)).map(([k, v]) => [k, i(v, 0, 1e6)]));
  ch.own = safeOwn(raw.own, cleanName); if (!ch.own) delete ch.own; ch.bar = Array.from({ length: 5 }, (_, j) => has(SKILLS, raw.bar?.[j]) && !SKILLS[raw.bar[j]].great ? raw.bar[j] : null); fitGreat(ch); ch.sockets = Object.fromEntries(Object.entries(obj(raw.sockets)).filter(([k]) => has(SKILLS, k)).map(([k, v]) => [k, list(v).slice(0, 6).map(r => has(ch.runes, r) ? r : null)]));
  ch.glass = safeGlass(raw.glass); const want = new Set(list(raw.tree).filter(t => Number.isInteger(t) && TREE[t])), room = ch.lvl - 1 + ch.extra; ch.tree = []; for (let more = true; more;) { more = false; for (const t of want) if (ch.tree.length < room && canTake(ch.tree, startOf(ch), t, eyesOf(ch))) { ch.tree.push(t); want.delete(t); more = true; } }
  ch.tips = Object.fromEntries(Object.keys(obj(raw.tips)).filter(k => /^[a-z]{1,12}$/.test(k)).slice(0, 40).map(k => [k, 1])); ch.day = typeof raw.day === 'string' && /^[\w-]{0,12}$/.test(raw.day) ? raw.day : ''; for (const k of ['jobs', 'glass', 'corks', 'twists', 'cellar', 'book', 'calling', 'found', 'fish', 'letters', 'mate', 'cats', 'map', 'chart', 'race', 'medals', 'duels', 'whales', 'red', 'line', 'pike', 'dive', 'walks', 'house', 'play', 'nightmail', 'sparks', 'bank', 'dye', 'face', 'knots', 'wave', 'gift', 'met', 'tally', 'pet', 'feats', 'title', 'grudge', 'town', 'foes', 'larder', 'yard', 'past', 'heard', 'menu', 'meal', 'mugs', 'hand', 'under', 'pegs', 'sights', 'crew', 'sky', 'hold', 'sails', 'last', 'gates', 'marks', 'arcade', 'band', 'pen', 'loose', 'snow', 'jars', 'dine', 'crab', 'derby', 'fall', 'run', 'shells', 'sent', 'coat', 'coatXp', 'tub', 'tubs', 'inn', 'law', 'quilt', 'ball', 'golf', 'games', 'hide', 'leak', 'wet', 'fuse', 'bingo', 'sale', 'quiz', 'yarn', 'saga', 'ringed', 'cup', 'chased', 'shove', 'sketch', 'giant', 'tug', 'dice', 'luck', 'villain', 'bonds', 'keep', 'shoal', 'paper', 'got', 'sold', 'after', 'pats', 'sews', 'seep', 'wake', 'plan', 'duets', 'pil', 'rift', 'pawn', 'stamps', 'looks', 'season', 'hon', 'crust', 'lent', 'song']) if (raw[k] !== undefined) ch[k] = raw[k];
  ch.jobs = list(raw.jobs).slice(0, 3).map(j => Object.fromEntries(Object.entries(obj(j)).filter(([, v]) => typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string' && /^\w{1,20}$/.test(v)))); if (raw.one === true) { ch.one = true; if (raw.fallen) ch.fallen = raw.fallen; }
  return loadCharacter(ch); // checks the rest
}
export const sum = s => (hash(s) >>> 0).toString(36);
export async function toCode(ch) { const z = await pipe(new TextEncoder().encode(JSON.stringify(ch)), new CompressionStream('deflate-raw')); let s = ''; for (let i = 0; i < z.length; i += 4096) s += String.fromCharCode(...z.subarray(i, i + 4096)); const b = btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return `${HEAD}.${b}.${sum(b)}`; }
// Chat apps add spaces, line breaks and words around it, so look for the code inside whatever was pasted.
export async function fromCode(text) {
  const t = String(text).slice(0, LIMIT).replace(/\s+/g, ''), m = /SALT1\.([\w-]+)\.([a-z0-9]{1,8})/.exec(t); if (!m) return { error: /SALT1/.test(t) ? 'The end of the code is missing. Copy all of it.' : 'That is not a Saltgrave code. It starts with SALT1.' };
  const [, b] = m; if (!m[2].startsWith(sum(b))) return { error: 'Part of the code is missing or changed. Copy it again.' };
  try { const raw = atob(b.replace(/-/g, '+').replace(/_/g, '/')), z = Uint8Array.from(raw, c => c.charCodeAt(0)), ch = safeCharacter(JSON.parse(new TextDecoder().decode(await pipe(z, new DecompressionStream('deflate-raw'), LIMIT)))); return ch ? { ch } : { error: 'This version of the game cannot read that code.' }; } catch { return { error: 'This version of the game cannot read that code.' }; }
}
// What happens to it here: new, a copy of one you have, or one that already drowned for good.
export function meets(chars, ch) { const own = chars.find(c => c.id === ch.id); return !own ? { ok: true } : own.fallen && !ch.fallen ? { gone: own } : { ok: true, own }; }
