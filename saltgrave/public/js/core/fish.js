// Fishing off the end of the pier, once there is a sea to fish in.
export const FISH = [
  { id: 'sprat', name: 'Sprat', w: 30, cm: [6, 14], wild: .5, col: '#b9d3d6', shape: 'slim', text: 'One of nine million. It would like you to know it was the fast one.' },
  { id: 'harbour', name: 'Harbour mullet', w: 28, cm: [22, 48], wild: .6, col: '#8fa7a0', shape: 'round', text: 'Has eaten more bread than you have.' },
  { id: 'dab', name: 'Lemon dab', w: 24, cm: [15, 35], wild: .5, col: '#d9c06a', shape: 'flat', text: 'Flat, and at peace with it.' },
  { id: 'whiting', name: 'Whiting', w: 22, cm: [20, 50], wild: .7, col: '#e4e0d2', shape: 'slim', text: 'Came back early to get a good spot.' },
  { id: 'gurnard', name: 'Red gurnard', w: 16, cm: [20, 45], wild: .8, col: '#d9614a', shape: 'round', text: 'It grunts when you lift it. So did you.' },
  { id: 'garfish', name: 'Garfish', w: 14, cm: [40, 85], wild: 1.1, col: '#6fb7a4', shape: 'long', text: 'Green bones. Odile will not say why.' },
  { id: 'wrasse', name: 'Painted wrasse', w: 13, cm: [18, 50], wild: .9, col: '#5a9fd6', shape: 'round', text: 'Dressed for something. Nobody has told it what.' },
  { id: 'pinchling', name: 'Pinchling', w: 11, cm: [4, 9], wild: .7, col: '#e5705a', shape: 'crab', text: 'Very small, and furious about its uncle.' },
  { id: 'monk', name: 'Monkfish', w: 9, cm: [50, 120], wild: .9, col: '#7a6248', shape: 'wide', text: 'Mostly mouth. It used to sing bass in the chapel.' },
  { id: 'lampfish', name: 'Lampfish', w: 7, cm: [12, 30], wild: 1.2, col: '#ffcf6b', shape: 'glow', text: 'Lost its lamp in the flats. You may have met the lamp.' },
  { id: 'glasseel', name: 'Glass eel', w: 6, cm: [30, 90], wild: 1.4, col: '#c9b8ff', shape: 'long', text: 'You can read a newspaper through it, if it holds still.' },
  { id: 'bellfish', name: 'Bellfish', w: 5, cm: [25, 60], wild: 1.1, col: '#c9963f', shape: 'round', text: 'Rings when tapped. Always the same note. You know the one.' },
  { id: 'clockray', name: 'Clockwork ray', w: 3.5, cm: [60, 140], wild: 1.3, col: '#a4703a', shape: 'wide', text: 'Still turning up exactly twice a day.' },
  { id: 'morrow', name: 'Morrow\'s pike', w: 2.6, cm: [90, 160], wild: 1.42, col: '#4f7a6b', shape: 'long', text: 'It followed his flagship down and stayed forty years. It has a small brass button in its lip.' },
  { id: 'moonfish', name: 'Moonfish', w: 1.6, cm: [80, 200], wild: 1.38, col: '#fff3d0', shape: 'glow', text: 'She drops one now and then, to see if we are paying attention.' },
  { id: 'first', name: 'The first fish back', w: .8, cm: [30, 31], wild: 1.5, col: '#9ff0b8', shape: 'slim', text: 'An ordinary fish. The first one through, the night the water fell. It lets you hold it for a moment.' },
];
export const fishById = Object.fromEntries(FISH.map(f => [f.id, f]));
export const LETTERS = [
  'To whoever finds this: the water is going out and I have decided to go with it. I left the kettle on. Please see to it.',
  'Day 9 on the wreck. Captain says we are not sunk, we are waiting. Day 9 was forty years ago. I have stopped correcting him.',
  'Dear Moon. You do not know me. I am six. My brother says you are a rock. I told him you can hear him.',
  'RECIPE, FOR WHEN IT COMES BACK. One tide. One onion. Everybody you can find.',
  'If you are reading this, the bottle worked, and I owe Wick five salt. Tell him I said double or nothing. H.',
  'We held the note as long as we could. It was never for the drowning. It was so the ones on the shore would know which way to shout.',
  'Notice to all hands: the foundry will close on account of the owner having been hit very hard with an anchor.',
  'I asked the sea why it left. It said nobody had asked it to stay. So: please stay.',
];
export const safeFish = raw => Object.fromEntries(Object.entries(raw && typeof raw === 'object' ? raw : {}).filter(([k, v]) => fishById[k] && Number.isFinite(v) && v > 0).map(([k, v]) => [k, Math.min(fishById[k].cm[1], v)]));
export const safeLetters = raw => [...new Set(Array.isArray(raw) ? raw : [])].filter(i => Number.isInteger(i) && i >= 0 && i < LETTERS.length);
export function pickFish(ch, roll = Math.random) { const got = ch.fish || {}, all = FISH.map(f => [f, f.w * (got[f.id] ? 1 : 1.5)]); let r = roll() * all.reduce((s, a) => s + a[1], 0); for (const [f, w] of all) if ((r -= w) <= 0) return f; return FISH[0]; }

// One button all the way: press to cast, press when it bites, then hold to raise the hook and let go to
// lower it. Keep the hook on the fish until the line is in.
export class Line {
  constructor(roll = Math.random) { this.roll = roll; this.state = 'idle'; this.t = 0; this.held = false; }
  press() { this.held = true; if (this.state === 'idle' || this.state === 'got' && this.t > .5 || this.state === 'lost' && this.t > .35) this.cast(); else if (this.state === 'bite') this.hook(); else if (this.state === 'wait') { this.state = 'lost'; this.why = 'Too soon. It saw you.'; this.t = 0; } }
  release() { this.held = false; }
  cast() { this.state = 'wait'; this.t = 0; this.bite = 1.4 + this.roll() * 3.6; this.nibble = this.bite * (.35 + this.roll() * .3); this.fish = null; }
  hook() { this.state = 'reel'; this.t = 0; this.fish ||= FISH[0]; this.y = .3; this.v = 0; this.fy = .35; this.fv = 0; this.goal = .5; this.turn = 0; this.done = .32; }
  // size of the hook window: small fish are easier to stay on
  get reach() { return .2 - .045 * (this.fish?.wild || 1) + (this.ease || 0); }
  get on() { return this.state === 'reel' && Math.abs(this.y - this.fy) < this.reach; }
  step(dt, ch) {
    this.t += dt;
    if (this.state === 'wait' && this.t >= this.bite) { this.state = 'bite'; this.t = 0; this.fish = pickFish(ch, this.roll); }
    else if (this.state === 'bite' && this.t > 1.1) { this.state = 'lost'; this.why = 'It let go.'; this.t = 0; }
    else if (this.state === 'reel') { // after a while even the strongest fish tires
      this.v += (this.held ? 2.5 : -2.1) * dt; this.v *= Math.exp(-dt * 1.6); this.y += this.v * dt; if (this.y < 0) { this.y = 0; this.v = Math.abs(this.v) * .25; } if (this.y > 1) { this.y = 1; this.v = -Math.abs(this.v) * .25; }
      const f = this.fish; if ((this.turn -= dt) <= 0) { this.turn = (.55 + this.roll() * 1.1) / f.wild; const run = (.1 + this.roll() * .32) * (.55 + f.wild * .55), up = this.fy + run > .95 ? false : this.fy - run < .05 ? true : this.roll() < .5; this.goal = Math.max(.05, Math.min(.95, this.fy + (up ? run : -run))); }
      this.fv += ((this.goal - this.fy) * (4 + 7 * f.wild * f.wild) - this.fv * (3 + f.wild)) * dt; this.fy = Math.max(.02, Math.min(.98, this.fy + this.fv * dt));
      this.done += (this.on ? .24 + Math.max(0, this.t - 20) * .02 : -.17) * dt; if (this.done >= 1) { this.state = 'got'; this.ease = 0; this.t = 0; const [a, b] = f.cm, k = Math.pow(this.roll(), 1.7); this.size = Math.round((a + (b - a) * k) * 10) / 10; return 'got'; } if (this.done <= 0) { this.ease = Math.min(.05, (this.ease || 0) + .01); this.state = 'lost'; this.why = `${f.w < 6 ? 'Something rare' : 'It'} got away.`; this.t = 0; }
    }
    return null;
  }
}
// What a catch is worth. Returns what happened, for the panel to show.
export function land(ch, fish, size, roll = Math.random) {
  const old = ch.fish[fish.id] || 0, first = !old, best = size > old, k = (size - fish.cm[0]) / Math.max(1, fish.cm[1] - fish.cm[0]), salt = Math.round((8 + ch.lvl * 2.2) * Math.min(12, 6 / Math.sqrt(fish.w)) * (.7 + k * .6)); ch.fish[fish.id] = Math.max(old, size); ch.salt += salt;
  const out = { fish, size, salt, first, best: best && !first }; const left = LETTERS.map((_, i) => i).filter(i => !ch.letters.includes(i)); if (left.length && roll() < .13) { out.letter = left[Math.floor(roll() * left.length)]; ch.letters.push(out.letter); }
  out.all = first && FISH.every(f => ch.fish[f.id]); return out;
}
