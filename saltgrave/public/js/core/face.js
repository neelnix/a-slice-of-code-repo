// Who is under the hat. A face is seven numbers: skin, cut, hair colour, look, beard, one thing more, and whether the hat stays off.
// It travels as seven letters at the end of the clothes (lookCode), so friends see it. Nobody has to choose: every class has one to start with.
export const SKINS = ['#f0cda8', '#e2b696', '#d8a27c', '#c98e66', '#b97f58', '#a96f4b', '#8a5a3c', '#7a4b33', '#5a3626', '#c9c4a8', '#9fb8ae'];
export const HUES = ['#2a2226', '#5c3b26', '#a8492a', '#c99a4f', '#e6c878', '#c9c7c0', '#f1ede2', '#e0705a', '#f29ac0', '#5a8a4a', '#3f8fb0', '#7a5aa8'];
const CUTS = [['bald', 'Hardly any'], ['crop', 'Short'], ['fringe', 'Fringe'], ['tuft', 'Tufty'], ['bob', 'Bob'], ['bun', 'Bun'], ['buns', 'Two buns'], ['tail', 'Tail'], ['plaits', 'Plaits'], ['curls', 'Curls'], ['set', 'Set'], ['long', 'Long'], ['tonsure', 'What is left']];
const LOOKS = [['smile', 'Glad'], ['smirk', 'Up to something'], ['brows', 'Stern'], ['sad', 'Worried'], ['gap', 'Grinning'], ['sleepy', 'Half asleep']];
const BEARDS = [['', 'No beard'], ['stub', 'Stubble'], ['tash', 'Moustache'], ['curl', 'Curled moustache'], ['walrus', 'Walrus'], ['goatee', 'Goatee'], ['chops', 'Side whiskers'], ['beard', 'Beard'], ['full', 'A great deal of beard']];
const MARKS = [['', 'Nothing more'], ['freckles', 'Freckles'], ['cheeks', 'Red cheeks'], ['specs', 'Spectacles'], ['patch', 'Eye patch'], ['rings', 'Earrings'], ['lines', 'Years'], ['mud', 'Mud']];
const HATS = [['', 'Hat on'], ['bare', 'Hat off']];
export const PARTS = [{ name: 'Skin', list: SKINS, col: true }, { name: 'Hair', list: CUTS }, { name: 'Hair colour', list: HUES, col: true }, { name: 'Look', list: LOOKS }, { name: 'Beard', list: BEARDS }, { name: 'And', list: MARKS }, { name: 'Hat', list: HATS }];
// What each class looks like until you say otherwise: cut, colour, look, beard, one thing more. The skin is the class's own.
const OWN = { breaker: [1, 2, 2, 8, 0], harpooner: [7, 0, 1, 0, 1], tidecaller: [4, 6, 0, 0, 0], lamplighter: [2, 1, 0, 2, 0], bellringer: [9, 0, 0, 0, 5], longliner: [2, 5, 2, 7, 6], dredger: [1, 1, 0, 1, 7], selkie: [11, 0, 0, 0, 1], sharp: [2, 0, 1, 3, 0], fitter: [2, 1, 2, 7, 2], rigger: [7, 0, 1, 1, 5], kiter: [4, 1, 0, 0, 2] };
const far = (a, b) => [1, 3, 5].reduce((n, i) => n + (parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)) ** 2, 0);
export const ownFace = (cls, skin) => [SKINS.reduce((b, s, i) => far(s, skin) < far(SKINS[b], skin) ? i : b, 0), ...(OWN[cls] || OWN.breaker), 0];
export const safeFace = f => Array.isArray(f) && f.length === PARTS.length && f.every((v, i) => Number.isInteger(v) && v >= 0 && v < PARTS[i].list.length) ? [...f] : undefined;
export const faceCode = ch => { const f = safeFace(ch.face); return f ? f.map(v => v.toString(36)).join('') : ''; };
export const readFace = s => /^[0-9a-z]{7}$/.test(s || '') ? safeFace([...s].map(v => parseInt(v, 36))) || null : null;
export const turnFace = (f, part, by) => { const n = PARTS[part].list.length, o = [...f]; o[part] = ((o[part] + by) % n + n) % n; return o; };
export const anyFace = (rng = Math.random) => PARTS.map((p, i) => i === 6 ? 0 : i === 4 && rng() < .5 ? 0 : i === 2 && rng() < .7 ? rng() * 7 | 0 : rng() * p.list.length | 0);
export const wordOf = (f, part) => PARTS[part].col ? null : PARTS[part].list[f[part]][1];
// For the pens in render/folk.js.
export const pictureOf = f => ({ hair: [CUTS[f[1]][0], HUES[f[2]]], col: HUES[f[2]], face: [LOOKS[f[3]][0], BEARDS[f[4]][0], MARKS[f[5]][0]].filter(Boolean) });
