// The Lamplighter's own trick. Every dodge leaves a lantern burning where they stood. In lantern light less gets through to them, and whatever it falls on is hit harder.
import { ELEMENTS } from './data.js';
export const LIT = 3.2, LEFT = { dur: 5, most: 2 }; // how far the light counts; how long a left lantern lasts, how many at once
const H = Math.hypot;
export const inLight = (w, x, y) => w.lamps.some(q => q.own && !q.bell && q.t < q.dur && H(q.x - x, q.y - y) < LIT + (q.sun ? q.r * .4 : 0));
const DIM = { n: 1, pierce: 0, chains: 0, area: 1, el: 'fire', f: {}, total: 0, dmg: { phys: 0, fire: 0, cold: 0, storm: 0 } }; // somebody else's: it only has to look right
export function leaveLamp(w, src, own, base) {
  const n = own ? w.num('lantern') : DIM, sk = own ? n.sk : base, m = own ? 1 + (w.st.lampMore || 0) / 100 : 1, mine = w.lamps.filter(o => o.src === src && o.left); if (mine.length >= LEFT.most) mine[0].t = 1e9; const at = w.zone.nearestFree(src.x, src.y);
  w.lamps.push({ sid: 'lantern', x: at.x, y: at.y, t: 0, cd: .3, dur: LEFT.dur, r: 0, sk, src, own, el: n.el, left: true, sun: false, vx: 0, vy: 0, n: m === 1 ? n : { ...n, total: n.total * m, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * m])) }, every: (sk.every2 || .75) / (1 + (own ? w.st.lampHaste || 0 : 0) / 100) });
  w.fx.push({ t: 'ring', x: at.x, y: at.y, r: .8, el: 'fire' }); if (own && w.ch.tips && !w.ch.tips.lamplight && w.near(at.x, at.y, 7).length) { w.ch.tips.lamplight = 1; w.say('Your dodge left a lantern. Fight in its light: less gets through to you, and what it falls on is hit harder', 'good'); }
}
