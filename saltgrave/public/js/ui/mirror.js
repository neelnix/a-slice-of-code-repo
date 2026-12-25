// The mirror: choosing a face, on the first page and in How you look.
import { CLASSES } from '../core/data.js';
import { PARTS, SKINS, HUES, anyFace, ownFace, safeFace, turnFace, wordOf } from '../core/face.js';
export const faceNow = (face, cls) => safeFace(face) || ownFace(cls, CLASSES[cls].look.skin);
export function mirrorRows(face, cls) {
  const f = faceNow(face, cls), row = (p, i) => `<div class="facerow"><span>${p.name}</span><button type="button" data-do="fcturn" data-p="${i}" data-k="-1" aria-label="${p.name}, the one before">&lsaquo;</button><b aria-live="polite">${p.col ? `<i style="--c:${(i ? HUES : SKINS)[f[i]]}"></i><small>${f[i] + 1} of ${p.list.length}</small>` : wordOf(f, i)}</b><button type="button" data-do="fcturn" data-p="${i}" data-k="1" aria-label="${p.name}, the next one">&rsaquo;</button></div>`;
  return `<div class="facerows">${PARTS.map(row).join('')}</div><div class="row"><button type="button" class="btn" data-do="fcany">Surprise me</button>${face ? `<button type="button" class="btn" data-do="fcown">As it was</button>` : ''}</div>`;
}
// What a press makes of the face there is: undefined is the class's own.
export const mirrorDo = (face, cls, k, d) => k === 'fcturn' ? turnFace(faceNow(face, cls), +d.p, +d.k) : k === 'fcany' ? anyFace() : k === 'fcown' ? undefined : face;
