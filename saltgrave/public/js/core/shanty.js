// Shanties: something you keep up under your breath. Each holds back a share of your mana for as long as you sing it,
// and does its good to you and to every friend in earshot. The same one twice counts once.
import { QUESTS } from './data.js';
import { dist } from './rng.js';
export const EAR = 14, MOST = 75, EVERY = .4;
// need: how many bosses of the story are behind you. hold: the share of your mana in percent. tune: steps of a scale, as on the bandstand.
const T = (key, mode, beat, a) => ({ key, mode, beat, a });
export const SHANTIES = {
  haul: { name: 'Haul on the Long One', need: 1, hold: 25, stats: { speed: 10 }, line: 'Haul on the long one, the short one\'s in the sea', tune: T(62, 'major', .2, '0 0 4 - 4 5 4 - 2 2 5 - 4 - - -') },
  low: { name: 'Low and Slow She Goes', need: 2, hold: 20, stats: { regenPct: 1 }, line: 'Low and slow she goes, my love, and slower going home', tune: T(57, 'major', .3, '4 - 2 0 2 - 4 - 5 - 4 2 0 - - -') },
  eels: { name: 'My Boots Were Full of Eels', need: 3, hold: 20, stats: { move: 9, evasionInc: 30 }, line: 'My boots were full of eels, boys, and still I beat you there', tune: T(64, 'dorian', .15, '0 2 4 2 0 2 4 7 6 4 2 1 0 - 0 -') },
  tar: { name: 'Nails and Tar', need: 5, hold: 25, stats: { dr: 5, armourInc: 30 }, line: 'Nails and tar, nails and tar, that is all that ships are', tune: T(55, 'dorian', .22, '0 - 0 - 4 - - - 3 - 2 - 0 - - -') },
  nine: { name: 'Nine Cold Fathoms', need: 6, hold: 25, stats: { resAll: 16, wardInc: 20 }, line: 'Nine cold fathoms and none of them mine', tune: T(57, 'minor', .28, '0 - 2 - 4 - 7 - 6 5 4 - 2 - - -') },
  nell: { name: 'Sharpen It, Nell', need: 9, hold: 30, stats: { crit: 32, critMult: 14 }, line: 'Sharpen it, Nell, for the cook is not well', tune: T(62, 'dorian', .17, '4 4 5 4 2 - 4 - 0 0 2 0 -1 - 0 -') },
  cook: { name: 'The Cook\'s Revenge', need: 12, hold: 35, stats: { dmgInc: 24 }, line: 'He asked for more pepper, so pepper he got', tune: T(60, 'dorian', .18, '0 2 4 4 5 4 2 - 7 6 4 5 4 - - -') },
  gulls: { name: 'What the Gulls Took', need: 14, hold: 25, stats: { rarity: 22, xpInc: 5 }, line: 'They took my hat, they took my tea, they took a fancy to me', tune: T(65, 'major', .18, '4 5 4 2 0 - 0 - 5 7 5 4 2 - - -') },
  derek: { name: 'All Hands, Even Derek', need: 16, hold: 30, stats: { helpMore: 18 }, line: 'All hands on deck! All hands! Yes, Derek, even you', tune: T(62, 'major', .19, '0 - 4 - 7 - 4 4 5 5 4 2 0 - - -') },
  lamp: { name: 'One Lamp in the Window', need: 19, hold: 30, stats: { cdr: 14, flask: 25 }, line: 'One lamp in the window, and it is not for me', tune: T(57, 'major', .3, '0 - 2 4 5 - 4 - 2 - 4 2 0 - - -') },
  moon: { name: 'The Moon Owes Me Money', need: 21, hold: 45, stats: { moreDmg: 9 }, line: 'The moon owes me money and she knows where I live', tune: T(59, 'dorian', .2, '7 - 6 4 5 - 4 2 4 - 2 1 0 - - -') },
  nobody: { name: 'Nobody Drowns Tonight', need: 24, hold: 50, stats: { undying: 1, lifeInc: 6 }, line: 'Nobody drowns tonight, my dears, nobody drowns tonight', tune: T(60, 'major', .28, '4 - 4 5 7 - 5 4 2 - 4 2 0 - - -') },
};
export const NAMES = Object.keys(SHANTIES);
const known = k => typeof k === 'string' && Object.hasOwn(SHANTIES, k);
export const learnt = ch => NAMES.filter(k => (ch.quests?.length || 0) >= SHANTIES[k].need);
// Who teaches it: the boss that has to be behind you.
export const lesson = k => QUESTS[SHANTIES[k].need - 1];
// What one asks of you, once your lungs are counted in.
export const costOf = (k, st = {}) => Math.max(5, Math.round(SHANTIES[k].hold * (1 - Math.min(60, st.breath || 0) / 100)));
export const heldBy = (list, st) => list.reduce((n, k) => n + costOf(k, st), 0);
export function safeSong(raw, ch) { const have = learnt(ch), out = []; for (const k of Array.isArray(raw) ? raw.slice(0, 12) : []) if (known(k) && have.includes(k) && !out.includes(k)) out.push(k); return out.length ? out : null; }
// Starting or stopping one. Says why not, or nothing when it worked.
export function sing(ch, k, st) {
  if (!known(k) || !learnt(ch).includes(k)) return 'You do not know that one yet'; const on = ch.song || [];
  if (on.includes(k)) { ch.song = on.filter(q => q !== k); if (!ch.song.length) delete ch.song; return ''; }
  if (heldBy([...on, k], st) > MOST) return 'You have not the breath for that as well'; ch.song = [...on, k]; return '';
}
// Nobody sings in the ring or on a rope down the Side, where everybody is meant to be alike.
const silent = w => !!w.fall || !!w.duel || !!w.derby || !!w.ball || !!w.zone?.def.ring;
// What you manage to keep up: as many as fit, first come first served, since gear with good lungs can come off.
export function mine(w) { const out = []; if (silent(w)) return out; let n = 0; for (const k of w.ch.song || []) { const c = costOf(k, w.st || {}); if (n + c <= MOST) { n += c; out.push(k); } } return out; }
export const songState = w => w.me.dead ? '' : mine(w).join();
export const readSong = v => typeof v === 'string' && v ? v.slice(0, 90).split(',').filter(known).slice(0, 12) : [];
// Everything you can hear where you stand.
export function heard(w) {
  if (silent(w)) return []; const out = new Set(w.me.dead ? [] : mine(w));
  for (const p of w.peers.values()) if (p.fresh && !p.dead && p.song?.length && p.zone === w.zone?.id && p.zs === w.zone.seed && dist(p.x, p.y, w.me.x, w.me.y) <= EAR) for (const k of p.song) out.add(k);
  return NAMES.filter(k => out.has(k));
}
export const songStats = w => (w.songs || []).map(k => SHANTIES[k]);
// How much louder, and what a whole choir is worth, once everything else is added up.
export function louder(st, songs) {
  if (!songs?.length) return null; const more = (st.chorus || 0) / 100, x = {}; if (more) for (const k of songs) for (const s in SHANTIES[k].stats) if (s !== 'undying') x[s] = (x[s] || 0) + SHANTIES[k].stats[s] * more;
  if (st.choir) x.moreDmg = (x.moreDmg || 0) + st.choir * Math.min(6, songs.length); return Object.keys(x).length ? x : null;
}
// The part of your mana that is busy singing. Those who pay in blood give a little of that instead.
export function holdBack(w) {
  const st = w.st, l = mine(w), n = heldBy(l, st); st.held = n; if (!n) return;
  if (st.bloodMagic) { st.held = n / 3; st.maxLife = Math.round(st.maxLife * (1 - n / 300)); } else st.maxMana = Math.max(1, Math.round(st.maxMana * (1 - n / 100)));
}
export function stepSongs(w, dt) {
  if ((w.songT = (w.songT || 0) - dt) > 0) return; w.songT = EVERY; const now = heard(w), had = w.songs || [];
  if (now.length === had.length && now.every((k, i) => k === had[i])) return; w.songs = now; w.refresh();
  // A friend strikes up something you could not hear before: a bar of it reaches you, once in a while.
  const own = mine(w), k = now.find(k => !had.includes(k) && !own.includes(k) && w.time - (w.sung?.[k] ?? -99) > 90); if (k) { (w.sung ||= {})[k] = w.time; w.fx.push({ t: 'shanty', k }); }
}
