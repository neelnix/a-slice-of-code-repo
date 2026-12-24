import { honour } from './honour.js';
// Colours for your coat and its trimming. Eight are free; the rest open as you do things, and stay open.
// Saves keep a colour by its place here, so new ones go at the end.
export const DYES = [
  ['Oxblood', '#8f2f33'], ['Bottle green', '#2f6b63'], ['Harbour blue', '#3d4f8f'], ['Mustard', '#b8842b'], ['Plum', '#5d4a7a'], ['Slate', '#4c5a66'], ['Bone', '#d9d0b8'], ['Tar', '#23262e'],
  ['Coral', '#e8705a', 'Beat the Tidebound Bishop', ch => !!ch.book.bishop], ['Glass green', '#73e0b4', 'Beat the Glass Saint', ch => !!ch.book.saint], ['Moonlight', '#c9d4ff', 'Beat the Moon', ch => !!ch.book.moon], ['Whale grey', '#5f8a9c', 'Hunt Old Lament', ch => ch.whales > 0],
  ['Ginger cat', '#d98a3f', 'Find six harbour cats', ch => ch.cats.length >= 6], ['Lamplight', '#ffd77a', 'Keep the Long Watch for ten waves', ch => ch.watch >= 10], ['Deep water', '#163a5c', 'Open Sounding 10', ch => ch.deep >= 10], ['Gilt', '#e6bf4a', 'Hold all of High Water', ch => ch.high >= 12],
  ['Parrot', '#7fbf3f', 'Meet five visitors at the harbour', ch => ch.met?.k.length >= 5], ['Rose', '#f5a8c8', 'Meet all nine visitors at the harbour', ch => ch.met?.k.length >= 9],
  ['Brass', '#b5651d', 'Reach ten feats', ch => ch.feats?.length >= 10], ['Aurora', '#49e6d8', 'Reach twenty feats', ch => ch.feats?.length >= 20],
  ['Barnacle grey', '#8f9a86', 'Do four things on a Barnacle Winter\'s page', ch => honour(ch, 'barnacle') >= 4], ['Winter sea', '#2a5a6b', 'Do twenty things on a Barnacle Winter\'s page', ch => honour(ch, 'barnacle') >= 20],
  ['Slate', '#4d5a66', 'Do four things on a Long Odds page', ch => honour(ch, 'odds') >= 4], ['Paying-out green', '#3f8f5a', 'Do twenty things on a Long Odds page', ch => honour(ch, 'odds') >= 20],
];
export const open = (ch, i) => !!DYES[i] && (!DYES[i][3] || !!DYES[i][3](ch));
const one = (ch, v) => Number.isInteger(v) && open(ch, v) ? v : null;
export const safeDye = (ch, d) => { const a = one(ch, d?.[0]), b = one(ch, d?.[1]); return a === null && b === null ? undefined : [a, b]; };
export function dye(ch, part, i) { const d = [ch.dye?.[0] ?? null, ch.dye?.[1] ?? null]; if (i !== null && !open(ch, i)) return false; d[part] = i; const s = safeDye(ch, d); if (s) ch.dye = s; else delete ch.dye; return true; }
export const dyeCode = ch => ch.dye ? '.' + ch.dye.map(v => v ?? '').join('-') : '';
export const readDye = s => { const m = /^(\d{0,2})-(\d{0,2})$/.exec(s || ''); return m ? [DYES[m[1] === '' ? -1 : +m[1]]?.[1] || null, DYES[m[2] === '' ? -1 : +m[2]]?.[1] || null] : [null, null]; };
