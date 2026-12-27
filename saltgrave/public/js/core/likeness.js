// The likeness: a hero as they are now, small enough to send as a text, who then stands in somebody else's Salt Ring and fights for you.
// It is never the hero: no bag, no salt, nothing to keep. The ring counts skills, not gear, so a likeness of anybody is worth fighting.
import { RUNGS } from './ringed.js'; import { safeCharacter } from './code.js'; import { cleanName } from './character.js'; import { CLASSES } from './data.js'; import { FOLK } from './shipmates.js';
const KEEP = ['cls', 'name', 'lvl', 'gear', 'spare', 'tree', 'extra', 'quests', 'high', 'loose', 'bar', 'runes', 'sockets', 'hand', 'calling', 'glass', 'dye', 'face', 'own', 'past', 'marks', 'looks', 'coat', 'crust'];
export const MOST_LIKES = 6, LIKE_FROM = 1;
const score = v => Array.isArray(v) && typeof v[0] === 'string' && v.slice(1, 3).every(n => Number.isInteger(n) && n >= 0 && n <= 3) && v[1] !== v[2] ? [cleanName(v[0]), v[1], v[2]] : null;
/** What goes in the text. told: how their likeness did against you, [their name, rounds you won, rounds they won]. */
export function likeness(ch, told = null) { const o = {}; for (const k of KEEP) if (ch[k] !== undefined && ch[k] !== null) o[k] = ch[k]; if (ch.arcade?.hat) o.hat = ch.arcade.hat; const r = score(told); if (r) o.told = r; return JSON.parse(JSON.stringify(o)); }
/** Rebuilt from things the game knows, as with any code from outside. */
export function safeLikeness(v) { const ch = heroOf(v); return ch ? likeness(ch, v.told) : null; }
/** The hero who steps into the ring. */
export function heroOf(v) { if (!v || typeof v !== 'object' || !Object.hasOwn(CLASSES, v.cls)) return null; const raw = {}; for (const k of KEEP) if (v[k] !== undefined) raw[k] = v[k]; if (Number.isInteger(v.hat)) raw.arcade = { p: 0, t: 0, day: '', toys: [], hats: [], best: 0, rung: 0, hat: v.hat }; let ch = null; try { ch = safeCharacter(raw); } catch { return null; } if (!ch?.bar.some(Boolean)) return null; ch.salt = 0; ch.bag = []; return ch; }
export const whoIs = d => `${d.name}, level ${d.lvl} ${CLASSES[d.cls].name}`;
// ---------- the usual people, who will step in with you when nobody else is about ----------
/** Easiest first. wits: how long they take to see what is going on. power: how hard they hit beside you. */
export const LADDER = RUNGS.map((k, i) => ({ k, n: FOLK[k].n, wits: +(.75 - i * .05).toFixed(2), power: +(.5 + i * .045).toFixed(2) }));
export const FAIR = { wits: .22, power: .85 }; // a likeness never tires and never misses its step, so it hits a little softer
