// The helter skelter at the end of the Promenade. Up the stairs inside, down the outside on a mat. There is no reason to do it.
export const TOWER = { x: 7.4, y: 28.6 }, MAT = { k: 'helter', name: 'The helter skelter', label: 'Go down on a mat', x: 9.3, y: 29.9 }, LANDING = { x: 9.9, y: 31.2 }, UP = 1.1, DOWN = 3.1, TURNS = 2.6;
const CALLS = ['Again', 'Wheee', 'My hat', 'Mind out', 'Faster than it looks', 'I could do that all day'];
/** Where on the way somebody is after t seconds: not to be seen while climbing, then 0 at the top to 1 at the bottom, quicker and quicker. */
export const sliding = t => t < UP || t > UP + DOWN ? -1 : ((t - UP) / DOWN) ** 1.45;
export function mount(w, who, own) {
  if (who.dash || who.dead || (who.helt ?? -9) + UP + DOWN > w.time) return false; who.helt = w.time; who.dash = { t: 0, dur: UP + DOWN, sx: who.x, sy: who.y, tx: LANDING.x, ty: LANDING.y, hide: true, done: () => { who.face = .9; if (own) { const n = who.slid = (who.slid || 0) + 1; w.fx.push({ t: 'sfx', k: 'thud' }); w.say(CALLS[(n - 1) % CALLS.length], 'good'); } } };
  if (own) { w.after(UP, () => w.fx.push({ t: 'sfx', k: 'wheee' })); w.send(['hs']); } return true;
}
