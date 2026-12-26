// The people of the harbour, each with a face, clothes and something in their hands of their own. One figure, dressed out of a wardrobe by
// a line in FACES; whoever is not in it is drawn the plain way. They blink, they shift their feet, and they wave when you come up.
// g garment, h/w tall and wide, hair [cut, colour], hat [kind, colour], face things on the face, r and l what is in either hand, legs, boots
const GREY = '#c9c7c0', WHITE = '#f1ede2', BLACK = '#2a2226', BROWN = '#5c3b26', RED = '#a8492a', SAND = '#c99a4f';
export const FACES = {
  'Odile': { g: 'apron', w: 1.1, hair: ['bun', '#3a2a22'], hat: ['scarf', '#d9a441'], face: ['smile', 'rings'], r: 'scoop', l: 'purse' },
  'Wick': { g: 'long', h: 1.06, hair: ['fringe', GREY], hat: ['peak', '#22303f'], face: ['full', 'brows', 'lines'], col: GREY, r: 'lamp', l: 'pocket' },
  'Marn': { g: 'overall', w: 1.14, hair: ['crop', BLACK], hat: ['band', '#c8433a'], face: ['smile', 'stub'], r: 'hammer', l: 'plank' },
  'Ruda': { g: 'waist', h: 1.04, hair: ['tail', '#2a2226'], face: ['patch', 'smirk'], r: 'roster', l: 'hip' },
  'Pell': { g: 'jumper', w: 1.05, hair: ['fringe', SAND], hat: ['bobble', '#c8433a'], face: ['stub', 'smile', 'cheeks'], r: 'fish', l: 'rope' },
  'Sister Anse': { g: 'habit', face: ['smile', 'lines'], hat: ['wimple', '#4a3458'], r: 'bell', l: 'sleeve' },
  'Tam': { g: 'jumper', w: 1.06, hair: ['tuft', BROWN], face: ['gap', 'freckles', 'cheeks'], big: 1.16, r: 'toyboat', l: 'pocket', shorts: 1 },
  'Corrie': { g: 'oil', h: 1.05, hair: ['curls', '#6b2f1d'], face: ['beard', 'smile', 'cheeks'], col: '#6b2f1d', r: 'biscuit', l: 'kit' },
  'Ness': { g: 'smock', hair: ['plaits', RED], hat: ['straw', '#e6c878'], face: ['freckles', 'smile', 'cheeks'], r: 'apple', l: 'basket' },
  'Dot': { g: 'apron', h: .93, w: 1.12, hair: ['set', WHITE], face: ['specs', 'smile', 'cheeks', 'lines'], r: 'teapot', l: 'cup' },
  'Winkle': { g: 'showman', hair: ['fringe', BLACK], hat: ['topper', '#5a2f6a'], face: ['curl', 'smile'], col: BLACK, r: 'cane', l: 'coin' },
  'Oona': { g: 'shawl', h: .95, hair: ['bun', GREY], face: ['specs', 'lines', 'smile'], r: 'letter', l: 'basket' },
  'Nat': { g: 'long', h: 1.06, hair: ['fringe', BROWN], hat: ['brim', '#5c4634'], face: ['beard', 'brows'], col: BROWN, r: 'staff', l: 'kit' },
  'Perrin': { g: 'uniform', hair: ['fringe', BLACK], hat: ['guard', '#2c3a5c'], face: ['walrus', 'brows'], col: '#6a5548', r: 'punch', l: 'watch' },
  'Wren': { g: 'smock', hair: ['bob', '#8a5a2c'], face: ['specs', 'ink', 'smile'], ear: 'pencil', r: 'quill', l: 'maproll' },
  'Mr Tagg': { g: 'cardigan', h: 1.02, hair: ['bald', GREY], face: ['specs', 'tash', 'lines'], col: GREY, r: 'label', l: 'umbrella' },
  'Joan': { g: 'apron', w: 1.06, hair: ['curls', '#2a2226'], hat: ['flat', '#5f8fb0'], face: ['smile', 'cheeks'], r: 'wave', l: 'milk' },
  'Mrs. Cuttle': { g: 'apron', w: 1.16, hair: ['buns', '#7a5a6a'], face: ['specs', 'rings', 'smile', 'cheeks'], r: 'keys', l: 'pillow' },
  'Constable Tench': { g: 'uniform', w: 1.18, hair: ['fringe', BROWN], hat: ['guard', '#2f3f5c'], face: ['walrus', 'brows', 'cheeks'], col: BROWN, r: 'glass', l: 'tallybook' },
  // who has to be walked home, and who they stop to talk to
  'Mrs Dray': { g: 'shawl', h: .94, w: 1.08, hair: ['bun', WHITE], hat: ['scarf', '#8a5a7a'], face: ['specs', 'lines', 'smile', 'cheeks'], r: 'handbag', l: 'basket' },
  'Button Lowe': { g: 'jumper', hair: ['plaits', '#3a2a22'], hat: ['bobble', '#4f8fc0'], face: ['gap', 'freckles', 'cheeks'], shorts: 1, r: 'stick', l: 'basket' },
  'Mr Bray': { g: 'uniform', h: 1.04, w: 1.16, hair: ['bald', BLACK], face: ['walrus', 'cheeks', 'brows'], col: BLACK, hat: ['guard', '#2f4f6a'], r: 'tuba', l: 'basket' },
  'Colonel Thrale': { g: 'uniform', h: 1.05, w: 1.1, hair: ['bald', WHITE], face: ['walrus', 'brows', 'cheeks'], col: WHITE, r: 'cane', l: 'fork' }, 'Miss Pym': { g: 'cardigan', h: 1, w: .92, hair: ['bun', BROWN], face: ['specs', 'freckles'], r: 'book', l: 'fork' }, 'Canon Ede': { g: 'habit', h: 1.02, hair: ['tonsure', GREY], face: ['brows', 'smile', 'lines'], r: 'fork', l: 'pillow' }, 'Great-Aunt Lettice': { g: 'shawl', h: .92, w: 1.1, hair: ['puff', WHITE], face: ['rings', 'lines', 'brows'], r: 'fork', l: 'cane' }, 'Young Rollo': { g: 'overall', h: .96, hair: ['tuft', RED], face: ['gap', 'freckles'], r: 'fork', l: 'toyboat' },
  'Iris': { g: 'cardigan', h: .95, hair: ['puff', GREY], face: ['lines', 'smile', 'rings'], r: 'biscuit', l: 'purse' }, 'Alfie from': { g: 'overall', hair: ['tuft', SAND], hat: ['flat', '#6b7f6a'], face: ['mud', 'gap'], r: 'apple', l: 'pocket' }, 'Hal': { g: 'uniform', hair: ['curls', BROWN], face: ['smile', 'stub'], r: 'cup', l: 'kit' },
  // whoever the day brings
  'Marrable': { g: 'waist', w: 1.2, hair: ['bald', BROWN], face: ['chops', 'smirk'], col: BROWN, r: 'scales', l: 'purse' },
  'Ansel': { g: 'oil', h: 1.05, hair: ['fringe', GREY], hat: ['gull', '#fff'], face: ['stub', 'brows'], r: 'glass', l: 'tallybook' },
  'Doctor Quill': { g: 'cardigan', h: 1.04, hair: ['puff', WHITE], face: ['specs', 'goatee', 'lines'], col: WHITE, r: 'pointer', l: 'book' },
  'Hesper': { g: 'showman', hair: ['long', '#7a2f2a'], hat: ['brim', '#3a2430'], face: ['rings', 'smirk'], r: 'purse', l: 'watches' },
  'Old Fenn': { g: 'jumper', w: 1.12, h: .96, hair: ['bald', WHITE], hat: ['nightcap', '#8fb0b8'], face: ['full', 'sleepy', 'cheeks'], col: WHITE, r: 'cup', l: 'pillow' },
  'Sister Wren': { g: 'habit', h: 1.04, hat: ['wimple', '#3f3454'], face: ['closed', 'smile'], r: 'fork', l: 'sleeve' },
  'Dory': { g: 'overall', hair: ['crop', RED], hat: ['band', '#6f8a4a'], face: ['mud', 'smile', 'freckles'], r: 'spade', l: 'oldboot' },
  'Brother Tolliver': { g: 'habit', w: 1.14, hair: ['tonsure', BROWN], face: ['beard', 'cheeks', 'smile'], col: BROWN, r: 'bell', l: 'sleeve' },
  'Mim': { g: 'smock', h: .97, hair: ['buns', BLACK], face: ['smile', 'cheeks'], r: 'paperlamp', l: 'glue' },
  'Evens': { g: 'waist', hair: ['fringe', BROWN], hat: ['bowler', '#33402a'], face: ['tash', 'smirk'], col: BROWN, r: 'coin', l: 'tallybook' },
  // who has come to see you about something
  'Mab Garrity': { g: 'overall', hair: ['tail', RED], face: ['freckles', 'brows'], r: 'spanner', l: 'hip' },
  'Ensign Pole': { g: 'uniform', h: 1.1, w: .92, hair: ['crop', SAND], hat: ['guard', '#22303f'], face: ['cheeks'], r: 'glass', l: 'pocket' },
  'A clerk': { g: 'cardigan', w: .95, hair: ['bob', BLACK], face: ['specs'], r: 'quill', l: 'tallybook' },
  'Nan Brandt': { g: 'shawl', h: .93, hair: ['bun', WHITE], face: ['lines', 'brows'], r: 'oilcan', l: 'hip' },
  'Verger Toms': { g: 'habit', h: 1.08, w: .92, hair: ['bald', GREY], face: ['lines', 'brows'], r: 'keys', l: 'sleeve' },
  'Cousin Bette': { g: 'oil', w: 1.1, hair: ['curls', '#2a2226'], hat: ['sou', '#d9ad2f'], face: ['brows', 'cheeks'], r: 'fish', l: 'hip' },
  'Eoin': { g: 'jumper', h: 1.03, hair: ['tuft', RED], face: ['beard', 'freckles'], col: RED, r: 'box', l: 'pocket' },
  'Widow Prynne': { g: 'shawl', h: 1.04, w: .94, hair: ['bun', BLACK], hat: ['veil', '#2a2430'], face: ['smirk'], r: 'lilies', l: 'purse' },
  'Percy Lomax': { g: 'showman', w: 1.08, hair: ['fringe', SAND], face: ['tash', 'sad', 'cheeks'], col: SAND, r: 'doorkey', l: 'pocket' },
  'Ottoline Grubb': { g: 'long', w: 1.12, hair: ['set', GREY], hat: ['cloche', '#7a4a5a'], face: ['brows', 'lines', 'rings'], r: 'ticket', l: 'kit' },
  'Mrs. Lovell': { g: 'shawl', hair: ['bun', BROWN], face: ['sad', 'lines'], r: 'letter', l: 'sleeve' },
  'Miss Tansy Bell': { g: 'uniform', hair: ['bob', '#2a2226'], hat: ['vane', '#5a7a6a'], face: ['specs', 'smile'], r: 'umbrella', l: 'tallybook' },
};
// The same heads for people who walk, fight, ride and play: only the head and how tall and wide they are; the rest is a player's figure.
// A look says whose with `f` ({ coat, trim, skin, f: 'nettie' }).
export const HEADS = {
  nettie: { hair: ['plaits', BLACK], hat: ['sou', '#4a7a9c'], face: ['specs', 'brows', 'smirk'] }, hob: { w: 1.14, h: 1.05, hair: ['crop', RED], hat: ['bobble', '#6d5a8a'], face: ['full', 'cheeks', 'sad'], col: RED }, isla: { w: .95, h: 1.05, hair: ['tail', '#d9b36a'], hat: ['tri', '#8a3f3a'], face: ['freckles', 'smirk'] },
  perpetua: { h: 1.04, hair: ['set', GREY], hat: ['mortar', '#3f3266'], face: ['specs', 'lines'] }, wim: { w: 1.05, hair: ['fringe', BROWN], hat: ['candle', '#d9a441'], face: ['curl', 'brows', 'cheeks'], col: BROWN }, audrey: { w: 1.12, hair: ['curls', WHITE], hat: ['bell', '#d3a045'], face: ['lines', 'smile', 'cheeks', 'rings'] },
  nan: { hair: ['tuft', RED], hat: ['band', '#e2b64a'], face: ['patch', 'gap', 'freckles'] }, tidy: { h: 1.06, w: .94, hair: ['bun', GREY], hat: ['cloche', '#5a6f9a'], face: ['specs', 'lines', 'smile'] }, half: { w: 1.16, h: .96, hair: ['curls', BLACK], hat: ['jockey', '#5f8a4a'], face: ['gap', 'cheeks'] },
  vicar: { hair: ['tonsure', WHITE], face: ['brows', 'smile', 'cheeks'] }, twins: { h: .95, hair: ['tuft', SAND], hat: ['jockey', '#d9a23a'], face: ['freckles', 'gap'] }, twin: { h: .95, hair: ['tuft', SAND], hat: ['jockey', '#3f7d9a'], face: ['freckles', 'smirk'] },
  joss: { hair: ['fringe', BLACK], hat: ['band', '#26323a'], face: ['smile', 'stub'] }, wyn: { hair: ['buns', BLACK], face: ['smile', 'rings'] }, tib: { w: 1.05, h: .95, hair: ['bald', WHITE], face: ['full', 'lines', 'brows'], col: WHITE }, gus: { w: 1.12, h: 1.1, hair: ['crop', BLACK], hat: ['flat', '#40565f'], face: ['walrus', 'brows'], col: BLACK },
  tenter: { h: 1.05, hair: ['fringe', BLACK], hat: ['topper', '#8a2c4a'], face: ['curl', 'smile'], col: BLACK }, floss: { hair: ['curls', '#f29ac0'], face: ['cheeks', 'smile'] }, annet: { w: 1.2, h: 1.08, hair: ['plaits', RED], face: ['brows', 'smirk', 'rings'] }, pip: { hair: ['tuft', BLACK], face: ['gap', 'cheeks'] },
  garrity: { w: 1.14, h: 1.04, hair: ['crop', GREY], hat: ['guard', '#c9943a'], face: ['walrus', 'brows', 'lines'], col: GREY }, vane: { h: 1.05, hair: ['long', BLACK], hat: ['tri', '#22343a'], face: ['patch', 'smirk'] }, marrow: { h: 1.07, w: .95, hair: ['long', WHITE], hat: ['mortar', '#2f3f6a'], face: ['specs', 'goatee', 'brows'], col: WHITE },
  brandt: { w: 1.08, hair: ['fringe', GREY], hat: ['candle', '#7d2f2f'], face: ['full', 'brows'], col: GREY }, clement: { hat: ['wimple', '#7a3d34'], face: ['lines', 'brows'] }, brother: { w: 1.06, hair: ['curls', BLACK], hat: ['sou', '#c98a3a'], face: ['beard', 'brows'], col: BLACK }, young: { hair: ['curls', BLACK], hat: ['sou', '#c98a3a'], face: ['smile', 'freckles'] },
  prynne: { h: 1.06, w: .94, hair: ['bald', GREY], hat: ['topper', '#2f3a30'], face: ['sad', 'lines', 'goatee'], col: GREY }, nine: { h: 1.04, w: .94, hair: ['bald', GREY], hat: ['topper', '#4b5a48'], face: ['sleepy', 'lines'] }, orla: { hair: ['set', BLACK], hat: ['brim', '#5a2f4a'], face: ['smirk', 'rings'] }, piano: { hair: ['fringe', BLACK], hat: ['bowler', '#2b2f3a'], face: ['tash', 'smile'], col: BLACK },
  tull: { w: 1.15, hair: ['fringe', GREY], hat: ['peak', '#2f3a4a'], face: ['walrus', 'brows', 'cheeks'], col: GREY }, alfie: { h: .94, hair: ['tuft', SAND], hat: ['flat', '#6b7f6a'], face: ['mud', 'gap'] }, hallett: { w: 1.1, h: 1.05, hair: ['tail', GREY], hat: ['band', '#c9d3d6'], face: ['full', 'patch'], col: GREY }, davey: { hair: ['curls', SAND], hat: ['watch', '#8a6a3f'], face: ['smile', 'freckles'] },
  fairweather: { h: 1.06, hair: ['fringe', GREY], hat: ['vane', '#3a4a6a'], face: ['curl', 'specs'], col: GREY }, observer: { hair: ['tail', BLACK], hat: ['gog', '#8a5a2f'], face: ['smile', 'cheeks'] }, tobin: { hair: ['tuft', SAND], hat: ['band', '#5e7a80'], face: ['smile', 'freckles'] }, lookout: { hair: ['crop', BLACK], hat: ['bobble', '#3f6a8a'], face: ['smile'] },
  minnow: { h: .93, hair: ['bob', BLACK], hat: ['mortar', '#4f7f98'], face: ['specs', 'smile'] }, second: { hair: ['fringe', BROWN], hat: ['candle', '#6a7a4f'], face: ['smile', 'stub'] }, treble: { h: .95, hair: ['plaits', SAND], hat: ['bell', '#c9a04a'], face: ['freckles', 'smile'] },
};
export const headFor = k => typeof k !== 'string' ? null : Object.hasOwn(HEADS, k) ? HEADS[k] : Object.hasOwn(FACES, k) ? FACES[k] : null;
export let headOf = null; // (c, f, skin, back): made by folkArt below, for the figure in sprites.js
export const faceOf = name => { if (!name) return null; const w = name.replace(/,.*/, '').split(' '); for (let i = w.length; i; i--) { const k = w.slice(0, i).join(' '); if (Object.hasOwn(FACES, k)) return FACES[k]; } return null; };
// Which picture of somebody standing about: 0 still, 1 blinking, 2 and 3 shifting their feet, 8 to 13 a wave when you come near.
export function idle(st, t, near, id = 0) {
  if (near && !st.near && t > (st.next || 0)) { st.wave = t; st.next = t + 25; } st.near = near; const u = t - (st.wave ?? -9); if (u < 1.5) return 9 + Math.floor(u * 7) % 3;
  const q = t + id * 1.37; if (q % 4.3 < .14) return 1; const f = q % 11; return f < 1.6 ? 2 : 0;
}
// Somebody's head and shoulders, in a canvas: `s` is their picture.
export function portrait(cv, s, big = 1) { const c = cv.getContext('2d'), W = cv.width, k = W / 40 / big; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W); c.imageSmoothingQuality = 'high'; c.drawImage(s.cv, W / 2 - s.ox * k, W * .56 - (s.oy - 44 * big) * k, s.w * k, s.h * k); }
export function folkArt({ P, fill, dot, limb, clipShade, shade, INK }) {
  const S = Math.sin, C = Math.cos, ln = (c, w, col, pts) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; P(c, pts, false); c.stroke(); }, ink = (c, w, col, pts) => { ln(c, w + 2.2, INK, pts); ln(c, w, col, pts); }, box = (c, x, y, w, h, col, l = 1.2, r = 1) => { c.beginPath(); c.roundRect(x, y, w, h, r); fill(c, col, l); };
  // What they hold. The hand is at (0, 0) and up is up.
  const HOLD = {
    scoop(c) { ink(c, 2, '#9a7048', [[0, 0], [5, -5]]); P(c, [[4, -3], [8, -8], [14, -9], [12, -2, 6, 0]]); fill(c, '#b9c4c8', 1.1); P(c, [[6, -6], [10, -12, 14, -9]]); fill(c, '#f7f3ea', .9); },
    purse(c) { P(c, [[-5, 2], [-7, 11, 0, 12], [7, 11, 5, 2]]); fill(c, '#7a4a2f', 1.2); dot(c, 0, 1.6, 2.6, 1.4, '#e2b64a', .9); },
    lamp(c) { ln(c, 1.3, INK, [[0, 0], [0, 4]]); c.globalAlpha = .28; dot(c, 0, 11, 13, 13, '#ffd98a', 0); c.globalAlpha = 1; box(c, -4, 6, 8, 10, '#ffeeb4', 1.2); P(c, [[-5.4, 6], [0, 1.6], [5.4, 6]]); fill(c, '#33464d', 1.1); box(c, -5, 15.4, 10, 2.4, '#33464d', 1); },
    hammer(c) { ink(c, 2.4, '#9a6a3c', [[-1, 5], [3, -10]]); c.save(); c.translate(3.4, -11); c.rotate(.24); box(c, -6, -3, 12, 6, '#8f9aa2', 1.2); c.restore(); },
    plank(c) { c.save(); c.rotate(-.5); box(c, -3, -19, 5, 34, '#c99a5c', 1.2); ln(c, .8, '#8a5f33', [[-.6, -15], [-.6, 11]]); c.restore(); },
    roster(c) { box(c, -2, -9, 10, 13, '#c9a06a', 1.2); box(c, -.6, -7, 7.2, 10, '#f6efdc', .8); for (const y of [-5, -2.4, .2]) ln(c, .8, '#5a6a72', [[.6, y], [5, y]]); },
    fish(c) { c.save(); c.translate(1, 4); ln(c, 1, INK, [[0, -4], [0, -1]]); P(c, [[0, -1], [5, 5, 1.6, 13], [5, 18], [-4, 18], [-1.4, 13], [-5, 5, 0, -1]]); fill(c, '#7fb0bd', 1.2); dot(c, .6, 3, 1, 1, INK, 0); ln(c, .8, '#4f8492', [[-2, 7], [2, 8]]); c.restore(); },
    rope(c) { for (const r of [6, 4]) { c.beginPath(); c.ellipse(0, 6, r, r * 1.2, 0, 0, 7); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#d6b878'; c.lineWidth = 1.8; c.stroke(); } },
    bell(c, k) { c.save(); c.rotate(k * .35); ink(c, 2, '#6b4630', [[0, 0], [0, 4]]); P(c, [[-2.4, 4], [2.4, 4], [4, 10], [6.4, 13], [-6.4, 13], [-4, 10]]); fill(c, '#e2b64a', 1.2); dot(c, 0, 14, 1.6, 1.6, '#7a5a20', .8); c.restore(); },
    toyboat(c) { P(c, [[-7, -1], [8, -1], [5, 4], [-5, 4]]); fill(c, '#c8433a', 1.2); ln(c, 1.3, INK, [[0, -1], [0, -14]]); P(c, [[1, -13], [8, -3], [1, -3]]); fill(c, '#f7f3ea', 1); P(c, [[-1, -11], [-6, -3], [-1, -3]]); fill(c, '#8fc6d8', 1); },
    biscuit(c) { dot(c, 3, -3, 5, 5, '#d9a860', 1.2); for (const [x, y] of [[1.4, -4.6], [4.4, -4.4], [1.6, -1.6], [4.6, -1.4]]) dot(c, x, y, .6, .6, '#7a5024', 0); P(c, [[5.6, -8.4], [9, -6], [7, -4, 5, -5.4]]); fill(c, '#0000', 0); },
    kit(c) { box(c, -8, 1, 15, 11, '#8a6a4a', 1.3, 3); ln(c, 1.6, '#4a3322', [[-4, 1], [-4, 12]]); ln(c, 1.6, '#4a3322', [[3, 1], [3, 12]]); ln(c, 1.8, INK, [[-3, 1], [-.5, -3, 2, 1]]); },
    apple(c) { dot(c, 2, -4, 4.4, 4.2, '#c8433a', 1.2); ln(c, 1.1, INK, [[2, -8], [3, -10.6]]); P(c, [[3, -9.4], [7, -12], [6.4, -8.6]]); fill(c, '#7a9a4a', .8); c.fillStyle = '#fff6'; c.fillRect(-.2, -6, 1.6, 2); },
    basket(c) { c.beginPath(); c.ellipse(0, 4, 7, 7.6, 0, 3.14, 6.28); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#b98a4a'; c.lineWidth = 1.4; c.stroke(); for (const [x, q] of [[-4, '#c8433a'], [0, '#e2a83a'], [4, '#c8433a']]) dot(c, x, 4, 3, 3, q, 1); P(c, [[-8.6, 4.4], [8.6, 4.4], [6.4, 13], [-6.4, 13]]); fill(c, '#c99a5c', 1.2); ln(c, .8, '#8a5f33', [[-7.6, 7.4], [7.6, 7.4]]); ln(c, .8, '#8a5f33', [[-7, 10.2], [7, 10.2]]); },
    teapot(c) { dot(c, 5, -1, 6.4, 5.4, '#5f8fb0', 1.3); ink(c, 2, '#5f8fb0', [[10.6, 0], [14, -2], [15.4, -6]]); dot(c, 5, -6.6, 3, 1.3, '#4a7494', 1); dot(c, 5, -8.4, 1.2, 1.2, '#f7f3ea', .8); for (const x of [2.6, 5.4, 8]) dot(c, x, -.6, 1, 1, '#f7f3ea', 0); },
    cup(c) { box(c, -4, -4, 7.4, 6.4, '#f7f3ea', 1.1, 2); c.beginPath(); c.arc(-4.4, -1, 2.2, 1.4, 4.9); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke(); c.globalAlpha = .5; ln(c, 1.1, '#fff', [[-1, -6], [1, -9, -1, -12]]); c.globalAlpha = 1; },
    cane(c) { ink(c, 1.8, '#3a2a22', [[3, -9], [3, 21]]); dot(c, 3, -10, 2.4, 2.4, '#e2b64a', 1); },
    coin(c) { dot(c, 0, -5, 4, 4.4, '#e2b64a', 1.2); dot(c, 0, -5, 2.2, 2.6, '#f5d98a', 0); },
    letter(c) { c.save(); c.rotate(-.12); box(c, -2, -7, 13, 9, '#f7f0dc', 1.2, .5); ln(c, .9, '#8a7a5a', [[-1.6, -6.6], [4.5, -2], [10.6, -6.6]]); dot(c, 4.5, -1.6, 1.5, 1.5, '#c8433a', 0); c.restore(); },
    staff(c) { ink(c, 2.4, '#8a6238', [[2, -22], [2, 21]]); dot(c, 2, -22, 2.4, 2.4, '#a87a48', 1); },
    punch(c) { ink(c, 2.4, '#9aa6ac', [[0, 1], [7, -5]]); ink(c, 2.4, '#9aa6ac', [[1, 4], [8, -3]]); box(c, 6, -10, 8, 5.4, '#f3dc9a', 1); dot(c, 10, -7.4, .9, .9, INK, 0); },
    watch(c) { ln(c, 1.1, '#e2b64a', [[0, 0], [-1, 4]]); dot(c, -1, 8, 4.4, 4.4, '#e2b64a', 1.2); dot(c, -1, 8, 3, 3, '#fbf7ea', 0); ln(c, .9, INK, [[-1, 5.8], [-1, 8], [.8, 8.8]]); },
    quill(c) { P(c, [[0, 2], [4, -6, 11, -14], [10, -4, 1, 3]]); fill(c, '#f3efe2', 1.1); ln(c, .8, '#8a98a0', [[0, 2], [9, -12]]); },
    maproll(c) { c.save(); c.rotate(-.7); box(c, -4, -15, 7, 28, '#efe2c0', 1.2, 2); ln(c, 1.8, '#c8433a', [[-3.6, -1], [2.6, -1]]); dot(c, -.5, -15, 3.4, 1.4, '#d8c79a', 1); c.restore(); },
    label(c) { ln(c, 1, INK, [[0, 0], [5, 3]]); P(c, [[4, 1], [8, -1.6], [16, 2], [14, 8], [6, 5.4]]); fill(c, '#e8d2a0', 1.1); dot(c, 7, 1.8, .9, .9, INK, 0); ln(c, .8, '#5a4a30', [[9, 3], [13.4, 4.8]]); },
    umbrella(c) { ink(c, 1.6, '#6b4630', [[0, -2], [0, 17], [-2, 20, -4, 17]]); P(c, [[-.6, -3], [3, 3, 2, 13], [-2, 13], [-3, 3, -.6, -3]]); fill(c, '#2f4a5a', 1.1); ln(c, .8, '#5f7f90', [[0, 0], [0, 12]]); },
    handbag(c, k) { c.save(); c.rotate(k * .5); c.beginPath(); c.ellipse(0, 4, 5, 6, 0, 3.14, 6.28); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#6a2f45'; c.lineWidth = 1.4; c.stroke(); P(c, [[-8, 4], [8, 4], [9, 14], [-9, 14]]); fill(c, '#8a3f5a', 1.3); ln(c, 1.1, '#6a2f45', [[-8, 8], [8, 8]]); dot(c, 0, 8, 1.7, 1.7, '#e2b64a', .9); c.restore(); },
    stick(c) { ink(c, 1.8, '#8a6238', [[-1, 8], [5, -18]]); ink(c, 1.4, '#8a6238', [[3, -9], [9, -13]]); P(c, [[9, -13], [14, -17, 15, -12], [12, -10, 9, -13]]); fill(c, '#7fae5a', .9); },
    tuba(c, k) { c.save(); c.translate(-3, -6); c.rotate(-.12 + k * .06); ink(c, 4.4, '#d9a83a', [[4, 12], [-7, 12, -7, 2], [-7, -10, 1, -12]]); ink(c, 4, '#d9a83a', [[4, 12], [12, 12, 12, 2], [12, -8]]); P(c, [[8, -8], [16, -8], [24, -26], [12, -21, 0, -26]]); fill(c, '#e8bf52', 1.4); dot(c, 12, -26, 12, 4.4, '#7a5a20', 1.4); for (const y of [-3, 1.6, 6]) { ink(c, 1.8, '#f3dc9a', [[1, y], [7, y]]); } c.restore(); },
    wave() {}, pocket() {}, hip() {}, sleeve() {},
    milk(c) { box(c, -9, 4, 17, 8, '#c99a5c', 1.2); for (const x of [-6, -.6, 4.6]) { P(c, [[x - 2, 6], [x - 2, 0], [x - 1.1, -3], [x + 1.1, -3], [x + 2, 0], [x + 2, 6]]); fill(c, '#fbfaf4', 1); box(c, x - 1.4, -4.6, 2.8, 2, '#8fc6d8', .7); } box(c, -9, 5.4, 17, 6.6, '#c99a5c', 1.1); ln(c, 1.8, INK, [[-9, 5], [-1, -9, 8, 5]]); },
    scales(c, k) { ln(c, 1.4, INK, [[0, 0], [0, -8]]); c.save(); c.translate(0, -8); c.rotate(.14 + k * .1); ln(c, 2, '#e2b64a', [[-9, 0], [9, 0]]); for (const x of [-9, 9]) { ln(c, .8, INK, [[x, 0], [x - 3, 6]]); ln(c, .8, INK, [[x, 0], [x + 3, 6]]); P(c, [[x - 4, 6], [x + 4, 6], [x, 10, x - 4, 6]]); fill(c, '#e2b64a', 1); } c.restore(); },
    glass(c) { c.save(); c.rotate(-.5); box(c, -1, -3.4, 10, 5, '#a8763f', 1.2); box(c, 8, -2.8, 7, 3.8, '#e2b64a', 1.1); c.restore(); },
    tallybook(c) { box(c, -7, -4, 10, 12, '#7a3d34', 1.2); box(c, -5.4, -4, 8.4, 10.4, '#f6efdc', .8, .5); for (const x of [-3.4, -1.8, -.2]) ln(c, .8, '#5a6a72', [[x, -2], [x, 1.6]]); },
    pointer(c) { ink(c, 1.4, '#9a6a3c', [[0, 2], [13, -18]]); dot(c, 13, -18, 1.2, 1.2, '#f3efe2', .8); },
    book(c) { box(c, -8, -2, 12, 10, '#3f6a5a', 1.3); box(c, -6.6, 6, 10.4, 2, '#f3efe2', .7, 0); ln(c, .9, '#e2c46a', [[-5, 1], [1, 1]]); },
    watches(c) { for (let i = 0; i < 4; i++) { ln(c, .8, '#e2b64a', [[-3 + i * 2.6, 0], [-3 + i * 2.6, 4 + i % 2 * 4]]); dot(c, -3 + i * 2.6, 6 + i % 2 * 4, 2.2, 2.2, '#f5e6b0', 1); } },
    pillow(c) { P(c, [[-10, 0], [-6, 1.6, -1, .6], [4, 1.6, 6, 0], [5, 6, 6, 12], [0, 10.4, -10, 12], [-8.6, 6, -10, 0]]); fill(c, '#e9e2f0', 1.2); ln(c, .8, '#b9aed0', [[-6, 4], [-5, 8]]); },
    fork(c) { ink(c, 1.8, '#c9d3d6', [[2, 2], [2, -4]]); ink(c, 1.6, '#c9d3d6', [[-1.4, -14], [-1.4, -6, 2, -4], [5.4, -6, 5.4, -14]]); c.globalAlpha = .6; for (const x of [-5, 9]) ln(c, .9, '#e8f4ff', [[x, -14], [x + (x > 0 ? 2 : -2), -11, x, -8]]); c.globalAlpha = 1; },
    spade(c) { ink(c, 2.2, '#9a6a3c', [[3, -16], [3, 12]]); ink(c, 2, '#9a6a3c', [[0, -17], [6, -17]]); P(c, [[-1, 10], [7, 10], [7, 17], [3, 22], [-1, 17]]); fill(c, '#8f9aa2', 1.2); },
    oldboot(c) { P(c, [[-4, 1], [3, 1], [2.4, 8], [-1, 13, -9, 13], [-9.4, 9], [-4, 7.6]]); fill(c, '#5c4634', 1.2); ln(c, .8, '#c9b48a', [[-3, 4], [1.6, 4]]); },
    paperlamp(c, k) { ink(c, 1.2, '#6b4630', [[-2, 2], [8, -10]]); ln(c, .9, INK, [[8, -10], [8 + k * 2, -5]]); c.save(); c.translate(8 + k * 2, 2); c.globalAlpha = .3; dot(c, 0, 0, 12, 12, '#ffb46a', 0); c.globalAlpha = 1; dot(c, 0, 0, 5.6, 6.6, '#ff9a5a', 1.2); for (const x of [-2.6, 0, 2.6]) ln(c, .7, '#c8553a', [[x * .6, -6], [x * 1.5, 0, x * .6, 6]]); c.restore(); },
    glue(c) { box(c, -4, 0, 8, 8, '#e8e2d0', 1.2); ink(c, 1.4, '#9a6a3c', [[1, 0], [4, -8]]); },
    spanner(c) { ink(c, 2.6, '#8f9aa2', [[-1, 5], [4, -9]]); P(c, [[1, -10], [1, -16], [4, -13], [7, -17], [9, -11], [5, -7.6]]); fill(c, '#8f9aa2', 1.1); },
    oilcan(c) { P(c, [[-2, -1], [6, -1], [8, 8], [-4, 8]]); fill(c, '#c8433a', 1.2); ink(c, 1.4, '#9aa6ac', [[4, -1], [13, -9]]); },
    keys(c) { c.beginPath(); c.arc(0, 4, 4, 0, 7); c.strokeStyle = INK; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = '#e2b64a'; c.lineWidth = 1.3; c.stroke(); for (const x of [-3, 0, 3]) ink(c, 1.2, x ? '#c9d3d6' : '#e2b64a', [[x, 7], [x * 1.4, 14], [x * 1.4 + 2, 14]]); },
    box(c) { box(c, -4, -7, 14, 10, '#a8763f', 1.3); ln(c, 1.2, '#6b4630', [[-4, -3], [10, -3]]); box(c, 1.4, -4.6, 3.2, 3.6, '#e2b64a', .9); },
    lilies(c) { for (const [x, y] of [[-2, -13], [4, -15], [9, -10]]) { ln(c, 1.2, '#5a7a4a', [[1, 3], [x * .6 + 1, y * .5, x, y]]); P(c, [[x - 3.6, y - 3], [x, y - 1], [x + 3.6, y - 3], [x + 1.6, y + 3], [x - 1.6, y + 3]]); fill(c, '#fbf7ee', 1); dot(c, x, y - 1.4, .9, .9, '#e2b64a', 0); } box(c, -2, -1, 6, 6, '#8a7aa0', 1); },
    doorkey(c) { c.beginPath(); c.arc(1, -8, 3.4, 0, 7); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#d7ad62'; c.lineWidth = 1.7; c.stroke(); ink(c, 1.7, '#d7ad62', [[1, -4.6], [1, 7], [5, 7]]); },
    ticket(c) { c.save(); c.rotate(-.3); box(c, 0, -7, 13, 7, '#e9a0a0', 1.2); ln(c, .9, '#7a3d4a', [[3, -4.6], [10, -4.6]]); ln(c, .9, '#7a3d4a', [[3, -2.4], [8, -2.4]]); c.restore(); },
  };
  const LONG = new Set(['dress', 'habit', 'shawl']);
  const HAIR = {
    // behind the head first (z 0), then over it (z 1)
    bun(c, q, z) { if (!z) return; cap(c, q); dot(c, 0, -10.6, 4.4, 4, q, 1.3); }, buns(c, q, z) { if (!z) { dot(c, -8, -7, 4, 4, q, 1.3); dot(c, 8, -7, 4, 4, q, 1.3); } else cap(c, q); },
    crop(c, q, z) { if (z) { P(c, [[-8.4, -1], [-9, -10, 0, -10.4], [9, -10, 8.4, -1], [6.6, -5], [2, -5.6], [-3, -4.4], [-6.6, -5]]); fill(c, q, 1.3); } }, fringe(c, q, z) { if (z) { P(c, [[-8.4, 2], [-9.6, -9, 0, -10.4], [9.6, -9, 8.4, 2], [7, -3], [3, -4], [-2, -6], [-7, -3]]); fill(c, q, 1.3); } },
    tail(c, q, z) { if (!z) { P(c, [[4, -7], [15, -6, 13, 6], [12, 11, 9, 13], [10, 5, 5, -1]]); fill(c, q, 1.3); } else cap(c, q); }, plaits(c, q, z) { if (!z) for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) dot(c, s * (8 + i * .7), 2 + i * 4, 2.8, 2.6, q, 1.1); dot(c, s * 10.6, 17, 1.6, 2, '#c8433a', .8); } else cap(c, q); },
    tuft(c, q, z) { if (z) { P(c, [[-8.4, 0], [-9.4, -8, -5, -9.6], [-6, -13], [-1, -10.6], [1, -15], [3, -10.4], [7, -12.6], [6, -9, 9.4, -7, 8.4, 0], [5, -5], [-1, -4.4], [-6, -5.4]]); fill(c, q, 1.3); } },
    curls(c, q, z) { if (!z) { for (const [x, y] of [[-8, 1], [8, 1], [-8.6, -4], [8.6, -4]]) dot(c, x, y, 3.8, 3.8, q, 1.3); } else { for (const [x, y] of [[-6.4, -7], [6.4, -7], [-2.4, -9.6], [2.6, -9.6]]) dot(c, x, y, 3.8, 3.4, q, 1.3); dot(c, 0, -7, 6, 2.4, q, 0); } },
    bob(c, q, z) { if (!z) { P(c, [[-10, -2], [-10, 7, -7, 8], [7, 8], [10, 7, 10, -2], [9, -10, 0, -11], [-9, -10, -10, -2]]); fill(c, q, 1.3); } else { P(c, [[-8.6, 1], [-9.6, -10, 0, -10.6], [9.6, -10, 8.6, 1], [7.4, -3.4], [-7.4, -3.4]]); fill(c, q, 1.3); } },
    long(c, q, z) { if (!z) { P(c, [[-10, -3], [-13, 12, -8, 18], [0, 14, 8, 18], [13, 12, 10, -3], [8, -11, 0, -11], [-8, -11, -10, -3]]); fill(c, q, 1.3); } else cap(c, q); }, set(c, q, z) { if (!z) for (const s of [-1, 1]) dot(c, s * 8, 1, 3.6, 4, q, 1.2); else { for (const [x, y] of [[-7, -5], [7, -5], [-4, -8.6], [4, -8.6], [0, -10]]) dot(c, x, y, 3.6, 3.2, q, 1.2); dot(c, 0, -6.6, 5, 1.8, q, 0); } },
    bald(c, q, z) { if (!z) for (const s of [-1, 1]) dot(c, s * 7.6, 0, 2.8, 4, q, 1.1); }, tonsure(c, q, z) { if (!z) for (const s of [-1, 1]) dot(c, s * 7.8, -1, 2.8, 4.4, q, 1.1); else { P(c, [[-8.4, -1], [-8, -6], [0, -4.6, 8, -6], [8.4, -1], [7, -3.4], [0, -2.6, -7, -3.4]]); fill(c, q, 1.1); } }, puff(c, q, z) { if (!z) for (const [x, y] of [[-9, -2], [9, -2], [-8, -8], [8, -8], [-10, 3], [10, 3]]) dot(c, x, y, 3.8, 3.8, q, 1.2); },
  };
  const cap = (c, q) => { P(c, [[-8.4, 0], [-9.4, -10, 0, -10.6], [9.4, -10, 8.4, 0], [6, -4.6, 0, -6.4], [-6, -4.6, -8.4, 0]]); fill(c, q, 1.3); };
  const HAT = {
    scarf(c, q) { P(c, [[-8.8, -2], [-9.6, -11, 0, -11.6], [9.6, -11, 8.8, -2], [0, -6.6, -8.8, -2]]); fill(c, q, 1.3); P(c, [[8, -4], [13, -6], [12, -1], [15, 2], [9, 0]]); fill(c, q, 1.1); for (const [x, y] of [[-4, -8], [0, -9.4], [4, -8]]) dot(c, x, y, 1, 1, '#fff6dc', 0); },
    peak(c, q) { P(c, [[-9, -4], [-10, -12, 0, -13], [10, -12, 9, -4], [0, -7, -9, -4]]); fill(c, q, 1.4); P(c, [[-7, -4.6], [0, -7.4, 7, -4.6], [9, -1.4, 0, -2.6], [-9, -1.4, -7, -4.6]]); fill(c, shade(q, -.4), 1.2); dot(c, 0, -8.6, 1.6, 1.6, '#e2b64a', .8); },
    band(c, q) { P(c, [[-8.6, -3], [0, -6.6, 8.6, -3], [8.8, -6.6], [0, -10, -8.8, -6.6]]); fill(c, q, 1.2); P(c, [[8, -5], [13, -8], [12, -3.4], [14, 0], [8, -3]]); fill(c, q, 1); },
    bobble(c, q) { P(c, [[-8.8, -3], [-9, -12, 0, -13], [9, -12, 8.8, -3]]); fill(c, q, 1.3); box(c, -9.4, -5.6, 18.8, 4, '#f3ead2', 1.2, 2); dot(c, 0, -14.4, 3, 3, '#f3ead2', 1.2); },
    wimple(c, q) { P(c, [[-9, 10], [-12, -10, 0, -13], [12, -10, 9, 10], [7, 9], [8.4, -5, 0, -6.4], [-8.4, -5, -7, 9]]); fill(c, q, 1.4); P(c, [[-7.4, -2], [0, -6.8, 7.4, -2], [7.6, -5], [0, -9.4, -7.6, -5]]); fill(c, '#f6f1e6', 1); P(c, [[-7, 6], [0, 11, 7, 6], [6, 11], [0, 13.6, -6, 11]]); fill(c, '#f6f1e6', 1); },
    straw(c, q) { dot(c, 0, -5.4, 15, 4, q, 1.3); P(c, [[-7, -6], [-7, -13, 0, -13.4], [7, -13, 7, -6], [0, -4.4, -7, -6]]); fill(c, q, 1.2); P(c, [[-7, -6.2], [0, -4.6, 7, -6.2], [7, -8.6], [0, -7, -7, -8.6]]); fill(c, '#6a9a4f', .9); },
    topper(c, q) { P(c, [[-7, -6], [-8, -22], [0, -24, 8, -22], [7, -6], [0, -4, -7, -6]]); fill(c, q, 1.4); P(c, [[-7, -6.4], [0, -4.4, 7, -6.4], [7.2, -10], [0, -8, -7.2, -10]]); fill(c, '#ffd65a', 1); P(c, [[-13, -6.6], [0, -1.6, 13, -6.6], [10, -3, 0, -1], [-10, -3, -13, -6.6]]); fill(c, shade(q, -.25), 1.3); },
    brim(c, q) { P(c, [[-7, -6], [-8, -14, -2, -13], [0, -11, 2, -13], [8, -14, 7, -6]]); fill(c, q, 1.3); P(c, [[-14, -5], [0, -9, 14, -5], [10, -1.4, 0, -3], [-10, -1.4, -14, -5]]); fill(c, q, 1.4); ln(c, 1.6, '#c9a06a', [[-6.8, -7.4], [0, -9, 6.8, -7.4]]); },
    guard(c, q) { P(c, [[-8, -5], [-10, -12], [0, -14.6, 10, -12], [8, -5], [0, -7.6, -8, -5]]); fill(c, q, 1.4); P(c, [[-8.2, -4.4], [0, -7.6, 8.2, -4.4], [8, -7], [0, -10, -8, -7]]); fill(c, '#c8433a', 1); P(c, [[-7, -4.6], [0, -6.6, 7, -4.6], [6, -1.6, 0, -2.4], [-6, -1.6, -7, -4.6]]); fill(c, '#1a1f26', 1.1); dot(c, 0, -10.6, 1.7, 1.7, '#e2b64a', .8); },
    flat(c, q) { P(c, [[-9.6, -4], [-11, -11, 0, -11.6], [11, -11, 10, -5], [4, -7.6, -9.6, -4]]); fill(c, q, 1.3); P(c, [[-10, -4.4], [-4, -7.4, 5, -6], [0, -3, -12, -2.6]]); fill(c, shade(q, -.25), 1.1); },
    gull(c) { dot(c, 0, -13, 7.4, 4.4, '#fbfaf6', 1.3); P(c, [[-2, -15], [-13, -15], [-6, -10.4]]); fill(c, '#aebac2', 1.1); dot(c, 6, -18, 3.4, 3.2, '#fbfaf6', 1.2); P(c, [[9, -18.6], [13.4, -17.4], [9, -16.4]]); fill(c, '#e2a83a', .9); dot(c, 7, -18.6, .8, .8, INK, 0); for (const x of [-1.6, 2]) ln(c, 1.2, '#e2a83a', [[x, -9], [x, -7]]); },
    nightcap(c, q) { P(c, [[-8.8, -3], [-9, -11, 1, -14], [10, -16, 15, -7], [16, -2], [10, -8, 8.8, -3]]); fill(c, q, 1.3); box(c, -9.4, -5.4, 18.8, 3.6, '#fbfaf6', 1.1, 2); dot(c, 16, -1, 2.6, 2.6, '#fbfaf6', 1.1); },
    bowler(c, q) { P(c, [[-7.4, -5], [-8, -15, 0, -15.4], [8, -15, 7.4, -5]]); fill(c, q, 1.3); P(c, [[-7.4, -5.6], [0, -4, 7.4, -5.6], [7.6, -8.4], [0, -6.8, -7.6, -8.4]]); fill(c, '#e8c25a', .9); P(c, [[-12, -6.4], [0, -2.4, 12, -6.4], [9, -2.4, 0, -1.6], [-9, -2.4, -12, -6.4]]); fill(c, q, 1.3); },
    sou(c, q) { P(c, [[-8, -5], [-8, -13, 0, -13.6], [8, -13, 8, -5]]); fill(c, q, 1.3); P(c, [[-13, 1], [-9, -7, 0, -7.4], [9, -7, 13, 1], [6, -3, 0, -3.4], [-6, -3, -13, 1]]); fill(c, q, 1.3); },
    veil(c, q) { dot(c, 0, -9, 8, 3.4, q, 1.3); P(c, [[3, -11], [9, -19], [8, -10]]); fill(c, '#5a4a6a', 1); c.globalAlpha = .34; P(c, [[-9, -8], [9, -8], [10, 5], [0, 7.6, -10, 5]]); fill(c, q, 0); c.globalAlpha = 1; },
    cloche(c, q) { P(c, [[-10, -1], [-10.6, -12, 0, -12.8], [10.6, -12, 10, -1], [0, -5.4, -10, -1]]); fill(c, q, 1.4); P(c, [[-9.6, -4], [0, -8, 9.6, -4], [9.8, -6.4], [0, -10.4, -9.8, -6.4]]); fill(c, shade(q, -.35), .9); dot(c, 7.6, -6.4, 2.6, 2.6, '#f0d9a6', 1); },
    tri(c, q) { P(c, [[-15, -3], [-10, -9, -6, -12], [0, -16, 6, -12], [10, -9, 15, -3], [0, -8.4, -15, -3]]); fill(c, q, 1.4); ln(c, 1.3, '#e8c25a', [[-13, -4], [0, -9, 13, -4]]); P(c, [[7, -11], [13, -21, 19, -17], [15, -12, 9, -9]]); fill(c, '#f6f0de', 1.1); },
    mortar(c, q) { P(c, [[-8.6, -3], [-8, -9], [8, -9], [8.6, -3], [0, -6.4, -8.6, -3]]); fill(c, q, 1.3); P(c, [[-14, -11], [0, -16.4], [14, -11], [0, -6.4]]); fill(c, shade(q, .1), 1.4); ln(c, 1.3, '#e8c25a', [[0, -11.4], [11, -9.4], [11.6, -2]]); dot(c, 11.6, -1, 1.7, 2.4, '#e8c25a', .8); },
    candle(c, q) { P(c, [[-9, -4], [-9.6, -13, 0, -13.6], [9.6, -13, 9, -4]]); fill(c, q, 1.4); P(c, [[-12, -3], [0, -8, 12, -3], [8, -.8, 0, -3], [-8, -.8, -12, -3]]); fill(c, shade(q, -.16), 1.2); box(c, -2.2, -20, 4.4, 7.4, '#f7efdc', 1.1); dot(c, 0, -23.4, 2.2, 3.8, '#ffb347', 1); dot(c, 0, -22.6, 1, 1.9, '#fff3c4', 0); },
    bell(c, q) { P(c, [[-12.6, -2], [-9, -5, -9, -11], [-8, -18, 0, -18.4], [8, -18, 9, -11], [9, -5, 12.6, -2], [0, -5.4, -12.6, -2]]); fill(c, q, 1.4); ln(c, 1.4, shade(q, -.36), [[-9.6, -6.6], [0, -9.4, 9.6, -6.6]]); ln(c, 1.5, '#fbe6a8', [[-4.6, -10], [-5, -14, -1.6, -15.8]]); dot(c, 0, -20, 2.3, 2.3, '#8a5f2c', 1.1); },
    gog(c, q, back) { P(c, [[-9, 3], [-10, -11, 0, -11.8], [10, -11, 9, 3], [7, -3], [0, -6.6, -7, -3]]); fill(c, q, 1.4); for (const s of [-1, 1]) { P(c, [[s * 9, 1], [s * 10.6, 6, s * 8, 9], [s * 6.8, 3]]); fill(c, shade(q, -.14), 1.1); if (back) continue; dot(c, s * 3.8, -7.8, 3.5, 3.1, '#e2b64a', 1.2); dot(c, s * 3.8, -7.8, 2, 1.7, '#8fd0e0', 0); } },
    jockey(c, q) { P(c, [[-8.8, -3], [-9.4, -12, 0, -12.6], [9.4, -12, 8.8, -3], [0, -6.6, -8.8, -3]]); fill(c, q, 1.3); P(c, [[-2.6, -6], [-3, -12.4], [3, -12.4], [2.6, -6]]); fill(c, '#f6f0de', .8); P(c, [[2, -5.6], [12, -7, 14, -2.4], [8, -3.4, 2, -3.2]]); fill(c, shade(q, -.2), 1.2); dot(c, 0, -12.8, 1.4, 1.2, q, .9); },
    watch(c, q) { P(c, [[-8.8, -3], [-9.4, -13, 0, -14], [9.4, -13, 8.8, -3]]); fill(c, q, 1.3); box(c, -9.6, -6.4, 19.2, 4.6, shade(q, .14), 1.2, 2); for (const x of [-6, -2, 2, 6]) ln(c, .8, shade(q, -.24), [[x, -5.6], [x, -2.6]]); },
    vane(c, q) { HAT.flat(c, q); ln(c, 1.3, INK, [[0, -11], [0, -19]]); P(c, [[-6, -19], [2, -19], [2, -21], [7, -18], [2, -15], [2, -17], [-6, -17]]); fill(c, '#e2b64a', 1); },
  };
  function face(c, f, skin, i, hair) {
    const F = new Set(f.face || []), dark = shade(skin, -.34), shut = i === 1 || F.has('closed') || F.has('sleepy');
    if (F.has('cheeks')) { c.globalAlpha = .42; for (const s of [-1, 1]) dot(c, s * 5, 2.4, 2, 1.4, '#e0674f', 0); c.globalAlpha = 1; }
    if (F.has('freckles')) for (const [x, y] of [[-5, 1.4], [-3.4, 2.2], [3.4, 2.2], [5, 1.4], [-4.4, 3]]) dot(c, x, y, .5, .5, dark, 0);
    if (F.has('lines')) for (const s of [-1, 1]) { ln(c, .7, dark, [[s * 5.4, -1.4], [s * 6.8, -2.2]]); ln(c, .7, dark, [[s * 3, 3], [s * 3.8, 5]]); }
    if (F.has('mud')) { dot(c, 4.4, 3, 1.8, 1.1, '#5c4634', 0, .4); dot(c, -5, -1.6, 1.1, .8, '#5c4634', 0); } if (F.has('ink')) dot(c, -4.6, 3.4, 1.3, .9, '#2f4a8a', 0, .5); if (F.has('stub')) { c.globalAlpha = .28; P(c, [[-6.6, 2], [-5, 8, 0, 8.2], [5, 8, 6.6, 2], [0, 4.4, -6.6, 2]]); fill(c, INK, 0); c.globalAlpha = 1; }
    for (const s of [-1, 1]) { if (s === 1 && F.has('patch')) continue; const x = s * 3 + .4; if (shut) ln(c, 1.2, INK, [[x - 1.5, -.6], [x, .5, x + 1.5, -.6]]); else { dot(c, x, -.8, 1.25, 1.75, INK, 0); dot(c, x + .4, -1.4, .42, .42, '#fff', 0); } }
    if (F.has('patch')) { ln(c, 1.2, INK, [[-8, -5], [7.6, -2.6]]); dot(c, 3.4, -.8, 2.8, 2.6, INK, 0); }
    if (F.has('brows')) for (const s of [-1, 1]) ln(c, 1.5, hair || dark, [[s * 1.4 + .4, -3.6], [s * 5 + .4, -4.4]]); if (F.has('sad')) for (const s of [-1, 1]) ln(c, 1, dark, [[s * 1.2 + .4, -4.4], [s * 4.8 + .4, -3.2]]);
    ln(c, 1, dark, [[.6, .2], [1.6, 2], [.2, 2.2]]);
    const q = f.col || hair || BROWN; if (F.has('full')) { P(c, [[-7.4, -1], [-8.4, 10, -3, 14], [0, 16.4, 3, 14], [8.4, 10, 7.4, -1], [4, 3.4, 0, 3.4], [-4, 3.4, -7.4, -1]]); fill(c, q, 1.3); }
    if (F.has('beard')) { P(c, [[-7.2, 0], [-7, 9, 0, 10.4], [7, 9, 7.2, 0], [4, 3.4, 0, 3.4], [-4, 3.4, -7.2, 0]]); fill(c, q, 1.3); } if (F.has('goatee')) { P(c, [[-2.4, 5.6], [2.4, 5.6], [0, 12]]); fill(c, q, 1.1); } if (F.has('chops')) for (const s of [-1, 1]) { P(c, [[s * 7.4, -3], [s * 8.6, 6, s * 4, 7], [s * 5, 2, s * 6, -2]]); fill(c, q, 1.1); }
    if (F.has('gap')) { P(c, [[-3, 4], [0, 8, 3.6, 4]]); fill(c, '#7a2f2a', 1); c.fillStyle = '#fff'; c.fillRect(-1.6, 4.1, 1.5, 1.4); c.fillRect(.9, 4.1, 1.5, 1.4); } else if (F.has('smile')) ln(c, 1.2, INK, [[-2.4, 4.4], [.2, 6.6, 3, 4.2]]); else if (F.has('smirk')) ln(c, 1.2, INK, [[-1.6, 5], [1, 5.8, 3.4, 3.8]]); else if (F.has('sad')) ln(c, 1.2, INK, [[-2, 6], [.2, 4.4, 2.6, 6]]); else ln(c, 1.2, INK, [[-1.6, 5], [2, 5]]);
    if (F.has('tash') || F.has('full')) { P(c, [[.2, 2.6], [4, 2.6, 5.4, 5], [2, 5.2, .2, 4], [-2, 5.2, -5, 5], [-3.6, 2.6, .2, 2.6]]); fill(c, q, 1); } if (F.has('walrus')) { P(c, [[.2, 2.4], [6, 2, 6.4, 8], [3.4, 6.4, .2, 5], [-3, 6.4, -6, 8], [-5.6, 2, .2, 2.4]]); fill(c, q, 1.1); } if (F.has('curl')) { ln(c, 3, INK, [[-6.4, 1.6], [-4, 5, .2, 3.4], [4.4, 5, 6.8, 1.6]]); ln(c, 1.3, q, [[-6.4, 1.6], [-4, 5, .2, 3.4], [4.4, 5, 6.8, 1.6]]); }
    if (F.has('specs')) { for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 3.2 + .4, -.8, 2.7, 0, 7); c.fillStyle = '#dff2f544'; c.fill(); c.strokeStyle = '#3a3026'; c.lineWidth = 1; c.stroke(); } ln(c, 1, '#3a3026', [[-.2, -1], [1, -1]]); }
    if (F.has('rings')) for (const s of [-1, 1]) dot(c, s * 7.6, 4, 1.3, 1.6, '#e2b64a', .8);
  }
  headOf = (c, f, skin, back) => {
    c.scale(1.08, 1.08); const [cut, hue] = f.hair || []; if (!back) HAIR[cut]?.(c, hue, 0); for (const s of [-1, 1]) dot(c, s * 7.4, .4, 1.8, 2.4, skin, 1.1); dot(c, 0, 0, 7.6, 8.2, skin);
    if (back) { if (cut && !['bald', 'tonsure'].includes(cut)) { P(c, [[-8.4, 1], [-9.6, -10, 0, -10.6], [9.6, -10, 8.4, 1], [7, 6.4, 0, 6.8], [-7, 6.4, -8.4, 1]]); fill(c, hue, 1.3); } HAIR[cut]?.(c, hue, 0); if (cut === 'bun') dot(c, 0, -10.6, 4.4, 4, hue, 1.3); } else { HAIR[cut]?.(c, hue, 1); face(c, f, skin, 0, hue); }
    if (f.hat) HAT[f.hat[0]](c, f.hat[1], back); if (back && f.hat?.[0] === 'wimple') dot(c, 0, 0, 7.8, 9.4, f.hat[1], 0);
  };
  return {
    person(c, o, p, a) {
      const f = o.f, i = o.stride ? 0 : Math.round(p * 8), sw = o.stride ? S(p * 6.283) : 0, [coat, dark, trim] = o.col, skin = o.skin || trim, W = f.w || 1, wave = a > 0 && !['bell', 'scales'].includes(f.r) || f.r === 'wave' && a > 0, k = a > 0 ? S(a * 15) : i === 2 ? .5 : i === 3 ? -.5 : 0, sway = i === 2 ? .7 : i === 3 ? -.7 : 0, g = f.g, long = LONG.has(g);
      c.save(); c.scale(1, f.h || 1);
      const leg = g === 'overall' ? shade(coat, -.12) : g === 'showman' ? '#d9cfae' : dark, boot = '#3a2c24';
      if (!long) for (const s of [-1, 1]) { const x = s * 4.4 * W + s * sw * 4.6, y = -Math.max(0, s * C(p * 6.283) * (o.stride ? 3 : 0)); limb(c, s * 4 * W, -13, x, y - 2, 5, f.shorts ? skin : leg); P(c, [[x - 3.4, y - 4], [x + 3.2, y - 4], [x + 5, y + 1, x + 4, y + 2.2], [x - 3.6, y + 2.2]]); fill(c, boot, 1.2); } else for (const s of [-1, 1]) dot(c, s * 4 * W + s * sw * 3, .6 - Math.max(0, s * C(p * 6.283) * (o.stride ? 1.6 : 0)), 4, 2.2, boot, 1.1);
      c.translate(sway, a > 0 ? -Math.abs(k) * .8 : -Math.abs(sw) * 1.6); if (sw) c.rotate(sw * .025);
      const slv = ['apron', 'overall', 'waist'].includes(g) ? trim : coat, sl = shade(coat, -.16), HL = f.l === 'sleeve' ? [-3, -19] : f.l === 'hip' ? [-8.6 * W, -17] : f.l === 'pocket' ? [-9.4 * W, -15] : [-13 * W, -17], EL = f.l === 'hip' ? [-17 * W, -24] : null;
      const hold = (h, x, y) => { c.save(); c.translate(x, y); HOLD[h]?.(c, a > 0 ? k : i === 2 ? .3 : 0); c.restore(); }, carried = f.l && !['pocket', 'hip', 'sleeve'].includes(f.l);
      const armL = () => { const q = ['apron', 'overall', 'waist'].includes(g) ? shade(trim, -.12) : sl; if (EL) { limb(c, -9 * W, -30, ...EL, 4.8, q); limb(c, ...EL, ...HL, 4.8, q); } else limb(c, -9 * W, -30, ...HL, 4.8, q); if (f.l !== 'pocket') dot(c, ...HL, 2.7, 2.7, skin, 1.2); };
      if (f.l !== 'sleeve') { if (carried) { armL(); hold(f.l, ...HL); dot(c, ...HL, 2.7, 2.7, skin, 1.2); } else armL(); }
      if (f.hair?.[0] === 'long') { c.save(); c.translate(0, -43); HAIR.long(c, f.hair[1], 0); c.restore(); }
      c.save(); c.scale(W, 1);
      const torso = (hem, flare = 11) => P(c, [[-9.4, -33], [0, -37.4, 9.4, -33], [10.4, -20], [flare, hem], [0, hem + 2.4, -flare, hem], [-10.4, -20]]), shadeL = () => clipShade(c, -18, -40, 11, 44), buttons = (y, n, col = '#e2b64a', x = 1.6) => { for (let j = 0; j < n; j++) dot(c, x, y + j * 5, .95, .95, col, .6); }, collar = q => { P(c, [[-5, -36], [0, -29], [5, -36], [7, -33], [0, -25.6], [-7, -33]]); fill(c, q, 1); };
      if (g === 'apron') { torso(-8, 11.4); fill(c, coat); shadeL(); P(c, [[-5.6, -31], [5.6, -31], [6, -20], [9.4, -7], [0, -4.6, -9.4, -7], [-6, -20]]); fill(c, shade(trim, .3), 1.2); ln(c, 1.2, shade(trim, -.3), [[-10, -19.4], [0, -17.6, 10, -19.4]]); P(c, [[-4.6, -14], [4.6, -14], [4, -9.6], [-4, -9.6]]); fill(c, shade(trim, .1), .9); }
      else if (g === 'long') { torso(-4, 13); fill(c, coat); shadeL(); ln(c, 1.2, INK, [[0, -33], [.6, -3]]); buttons(-28, 4); P(c, [[-7.4, -36], [0, -30.6, 7.4, -36], [8.6, -30.6], [0, -25.4, -8.6, -30.6]]); fill(c, trim, 1.2); c.fillStyle = dark; c.fillRect(-10.4, -19.4, 20.8, 2.8); }
      else if (g === 'overall') { torso(-12, 10.4); fill(c, trim); shadeL(); P(c, [[-6, -28], [6, -28], [7, -20], [10.4, -11], [0, -9, -10.4, -11], [-7, -20]]); fill(c, coat, 1.3); for (const s of [-1, 1]) { ink(c, 2, coat, [[s * 5, -28], [s * 7, -34]]); dot(c, s * 5, -27, 1.1, 1.1, '#e2b64a', .7); } P(c, [[-3.4, -25], [3.4, -25], [3, -20.4], [-3, -20.4]]); fill(c, shade(coat, -.14), .9); }
      else if (g === 'waist') { torso(-12, 10); fill(c, trim); shadeL(); P(c, [[-9, -33], [-3, -34.6], [0, -25], [3, -34.6], [9, -33], [9.6, -13], [2, -11], [0, -14], [-2, -11], [-9.6, -13]]); fill(c, coat, 1.3); buttons(-23, 3, '#e2b64a', 0); ln(c, .9, '#e2b64a', [[0, -18], [5, -14, 8, -18]]); }
      else if (g === 'jumper') { torso(-12, 10.4); fill(c, coat); c.save(); c.clip(); for (const y of [-29, -23.4, -17.8]) ln(c, 2.4, trim, [[-13, y], [0, y + 2.4, 13, y]]); c.restore(); torso(-12, 10.4); shadeL(); P(c, [[-5, -37], [0, -33.4, 5, -37], [5.6, -34], [0, -30.4, -5.6, -34]]); fill(c, shade(coat, -.14), 1.1); if (f.shorts) { P(c, [[-9.4, -13], [0, -11, 9.4, -13], [9, -6.6], [1, -6.6], [0, -9], [-1, -6.6], [-9, -6.6]]); fill(c, dark, 1.2); } }
      else if (g === 'habit') { P(c, [[-8, -34], [0, -37, 8, -34], [11, -16], [13, 1], [0, 3.4, -13, 1], [-11, -16]]); fill(c, coat); shadeL(); P(c, [[-3, -34], [3, -34], [4.6, 1], [-4.6, 1]]); fill(c, trim, 1); ink(c, 1.5, '#c9a06a', [[-10, -18.6], [0, -16.6, 10, -18.6]]); ink(c, 1.3, '#c9a06a', [[4, -17.4], [5, -8]]); }
      else if (g === 'oil') { torso(-5, 13); fill(c, coat); shadeL(); ln(c, 1.2, INK, [[0, -33], [0, -4]]); for (const y of [-29, -22, -15]) { ink(c, 1.4, '#3a2c24', [[-3, y], [3, y]]); } P(c, [[-8, -35], [0, -31, 8, -35], [9, -30], [0, -26.6, -9, -30]]); fill(c, trim, 1.2); c.fillStyle = '#fff3'; c.fillRect(6, -26, 1.8, 16); }
      else if (g === 'smock') { torso(-8, 13); fill(c, coat); shadeL(); P(c, [[-6, -36], [0, -31, 6, -36], [8, -32], [0, -26.4, -8, -32]]); fill(c, trim, 1.1); for (const s of [-1, 1]) { P(c, [[s * 3, -17], [s * 9.6, -17], [s * 9.6, -10], [s * 3.4, -10]]); fill(c, shade(coat, -.12), .9); } for (const [x, y, q] of [[-5, -22, '#e2a83a'], [4, -13, '#c8433a'], [6, -24, '#f6f0de']]) dot(c, x, y, 1.2, .9, q, 0); }
      else if (g === 'shawl') { P(c, [[-8, -34], [0, -37, 8, -34], [10, -18], [13.4, -1], [0, 2, -13.4, -1], [-10, -18]]); fill(c, coat); shadeL(); ln(c, 1, shade(coat, -.3), [[-5, -14], [-7, -1]]); ln(c, 1, shade(coat, -.3), [[4, -14], [6, 0]]); P(c, [[-10.6, -32], [0, -38, 10.6, -32], [11.6, -23], [0, -12], [-11.6, -23]]); fill(c, trim, 1.3); ln(c, 1, shade(trim, -.3), [[-10, -25], [0, -15.6], [10, -25]]); dot(c, 0, -28.6, 1.8, 1.8, '#e2b64a', .9); }
      else if (g === 'showman') { torso(-12, 10); fill(c, trim); P(c, [[-9.6, -33], [-3, -35], [-1.4, -14], [-9, -3], [-12.4, -5], [-10.6, -20]]); fill(c, coat, 1.3); P(c, [[9.6, -33], [3, -35], [1.4, -14], [9, -3], [12.4, -5], [10.6, -20]]); fill(c, coat, 1.3); P(c, [[-4, -34], [4, -30], [4, -34], [-4, -30]]); fill(c, '#c8433a', 1); buttons(-26, 3, INK, 0); }
      else if (g === 'uniform') { torso(-6, 11.6); fill(c, coat); shadeL(); for (const x of [-3.6, 3.6]) buttons(-29, 3, '#e8c25a', x); ln(c, 1.1, INK, [[0, -31], [0, -7]]); P(c, [[-5, -37], [5, -37], [5.4, -33], [-5.4, -33]]); fill(c, dark, 1.1); c.fillStyle = '#1a1f26'; c.fillRect(-10.6, -17.6, 21.2, 2.8); dot(c, 0, -16.2, 1.8, 1.8, '#e8c25a', .8); }
      else if (g === 'cardigan') { torso(-10, 11); fill(c, coat); shadeL(); P(c, [[-4, -36], [4, -36], [0, -22]]); fill(c, '#f3efe2', 1); P(c, [[-1.4, -34], [1.4, -34], [1, -25], [0, -23.4], [-1, -25]]); fill(c, trim, .8); ln(c, 1.1, INK, [[0, -22], [0, -9.6]]); buttons(-19, 3, trim); for (const s of [-1, 1]) { P(c, [[s * 3.4, -16], [s * 8.6, -16], [s * 8.6, -11.6], [s * 3.4, -11.6]]); fill(c, shade(coat, .12), .9); } }
      c.restore();
      if (f.l === 'sleeve') { limb(c, -9 * W, -30, -3, -20, 5.4, sl); limb(c, 9 * W, -30, 4, -20, 5.4, sl); }
      const R = wave ? [14 * W + k * 2.4, -45] : f.l === 'sleeve' ? [6, -20] : f.r === 'wave' ? [12.6 * W, -17] : [13 * W, -21 + (i === 2 ? -.8 : 0)];
      const held = wave ? null : f.r; if (f.l !== 'sleeve' || wave) { if (wave) { limb(c, 9 * W, -30, 14.6 * W, -35, 4.8, slv); limb(c, 14.6 * W, -35, ...R, 4.8, slv); } else limb(c, 9 * W, -30, ...R, 4.8, slv); }
      if (held === 'staff' || held === 'spade' || held === 'cane') { hold(held, ...R); dot(c, ...R, 2.8, 2.8, skin, 1.2); } else { dot(c, ...R, 2.8, 2.8, skin, 1.2); if (held) hold(held, ...R); }
      // the head
      c.translate(0, -43); c.scale(f.big || 1.08, f.big || 1.08); const [cut, hue] = f.hair || []; if (cut !== 'long') HAIR[cut]?.(c, hue, 0); for (const s of [-1, 1]) dot(c, s * 7.4, .4, 1.8, 2.4, skin, 1.1); dot(c, 0, 0, 7.6, 8.2, skin); HAIR[cut]?.(c, hue, 1); face(c, f, skin, i, hue); if (f.hat) HAT[f.hat[0]](c, f.hat[1]);
      if (f.ear === 'pencil') { ink(c, 1.5, '#e2a83a', [[5, -4], [12, -8]]); }
      c.restore();
    },
  };
}
