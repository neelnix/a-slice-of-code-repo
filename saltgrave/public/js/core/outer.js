// The outer branches of the passive tree: ten of them past the old rim, one leaning toward each class and one for singers, all open to everybody.
// Each is six nodes, a gate, two ways round, and a keystone at the end that changes how you fight. The rules behind the keystones are here too.
import { ELEMENTS } from './data.js';
const deg = d => d * Math.PI / 180;
export const BRANCHES = [
  { cls: 0, at: 67.5, small: [{ lifeInc: 5 }, { meleeInc: 12 }, { physInc: 12 }], big: [['Old cracks', { cracks: 2, physInc: 20 }], ['Shoulder to it', { thornsLife: 6, lifeInc: 8 }]], key: ['One good arm', { firstMore: 45, restLess: 25 }, 'It was always this one.'] },
  { cls: 7, at: 112.5, small: [{ evasionInc: 16 }, { atkSpeed: 5 }, { physInc: 12 }], big: [['Never quite dry', { molt: 20, crit: 30 }], ['Seven tears', { evasionInc: 30, move: 5 }]], key: ['Change of mind', { variety: 26, sameLess: 20 }, 'You said that already.'] },
  { cls: 5, at: 157.5, small: [{ life: 20 }, { projInc: 12 }, { dmgInc: 8 }], big: [['Spare line', { hooks: 1, projInc: 15 }], ['Slow and certain', { bossDmg: 12, dmgInc: 12 }]], key: ['Plain dealing', { plain: 2 }, 'No names on it. No stories. It works.'] },
  { cls: 1, at: 202.5, small: [{ crit: 18 }, { projInc: 12 }, { atkSpeed: 5 }], big: [['Room to work', { farDmg: 12, projInc: 18 }], ['First word', { firstBlood: 18, crit: 25 }]], key: ['The long game', { unhurt: 3 }, 'Nobody has laid a hand on you. It is getting on their nerves.'] },
  { cls: 3, at: 247.5, small: [{ wardInc: 16 }, { fireInc: 12 }, { spellInc: 12 }], big: [['A light in every window', { lamps: 1, lampMore: 12 }], ['Many hands', { minions: 1, minionMore: 15 }]], key: ['Let them do it', { helpMore: 45, ownLess: 20 }, 'You have people for that.'] },
  { cls: 6, at: 292.5, small: [{ life: 20 }, { spellInc: 12 }, { physInc: 12 }], big: [['Overgrown', { graveMore: 18, spellInc: 18 }], ['Deep soil', { lifeRegen: 12, resAll: 8 }]], key: ['Nothing lingers', { noAil: 1, moreDmg: 20 }, 'It is over before it hurts.'] },
  { cls: 2, at: 337.5, small: [{ mana: 24 }, { eleInc: 12 }, { castSpeed: 5 }], big: [['Said it twice', { repeat: 9, spellInc: 12 }], ['Under the ice', { frostbite: 14, eleInc: 18 }]], key: ['Brim full', { brim: 38, manaInc: 10 }, 'Spend it before it goes over the side.'] },
  { cls: 4, at: 22.5, small: [{ armourInc: 16 }, { areaInc: 12 }, { spellInc: 12 }], big: [['A louder bell', { pealMore: 18, areaSize: 12 }], ['Harbour wall', { dr: 4, armourInc: 25, wardInc: 25 }]], key: ['In the thick of it', { crowd: 8, aloneLess: 15 }, 'You can hear yourself think in here.'] },
  { cls: 8, at: 46, late: true, small: [{ dmgInc: 8 }, { atkSpeed: 5 }, { crit: 18 }], big: [['A straight face', { callMore: 14, crit: 25 }], ['Nothing to lose', { lowDmg: 16, lifeInc: 6 }]], key: ['Double or nothing', { doubled: 38, duds: 18 }, 'Again. Go on. Again.'] },
  { cls: 9, at: 270, late: true, slim: .78, small: [{ manaInc: 8 }, { resAll: 4 }, { manaRegen: 14 }], big: [['Good lungs', { breath: 20, lifeInc: 4 }], ['Second verse', { chorus: 30, manaInc: 6 }]], key: ['The whole choir', { choir: 6, moreDmg: -8 }, 'Somebody is flat. Nobody is saying who.'] },
  { cls: 10, at: 90, late: 2, slim: .62, small: [{ fireInc: 12 }, { meleeInc: 12 }, { lifeInc: 5 }], big: [['Good Welsh coal', { stoke: 18, fireInc: 18 }], ['Ear to the pipe', { ventMore: 14, areaSize: 10 }]], key: ['Running hot', { redMore: 22, lessLife: 8 }, 'It is fine. That is just what it sounds like now.'] },
  { cls: 11, at: 225, late: 3, slim: .62, small: [{ meleeInc: 12 }, { evasionInc: 14 }, { lifeInc: 5 }], big: [['Bowline', { ropeMore: 16, physInc: 16 }], ['Two half hitches', { heaveMore: 16, areaSize: 8 }]], key: ['Tied to it', { fenceMore: 22, move: -6 }, 'You are in the ring as well. That was rather the idea.'] },
  { cls: 12, at: 310, late: 4, slim: .62, small: [{ meleeInc: 12 }, { move: 3 }, { lifeInc: 5 }], big: [['Bridle knot', { kiteMore: 18, physInc: 16 }], ['A drop of a hundred feet', { swoopMore: 14, areaSize: 8 }]], key: ['Kite fighting', { kiteMore: 45, dr: -5 }, 'There is glass on the string. There was always going to be glass on the string.'] },
];
// Added after everything else, so every older node keeps its number. The late ones came after the late classes.
export function growBranches(nodes, link, late = false) {
  const rim = nodes.filter(n => n.r === 6 && n.kind === 'small');
  for (const b of BRANCHES) if ((b.late || false) === late) {
    const want = deg(b.at), off = n => Math.abs(Math.atan2(Math.sin(n.ang - want), Math.cos(n.ang - want))), from = rim.reduce((p, q) => off(q) < off(p) ? q : p), a0 = from.ang;
    const put = (r, side, kind, name, stats, text) => { const ang = a0 + side * (b.slim || 1) / r, n = { id: nodes.length, r: 0, ang, x: Math.cos(ang) * r, y: Math.sin(ang) * r, sector: 8, branch: b.cls, kind, name, stats, links: [] }; if (text) n.text = text; nodes.push(n); return n; };
    const gate = put(690, 0, 'small', 'Small passive', b.small[0]), left = put(752, -58, 'small', 'Small passive', b.small[1]), right = put(752, 58, 'small', 'Small passive', b.small[2]);
    const one = put(826, -78, 'notable', ...b.big[0]), two = put(826, 78, 'notable', ...b.big[1]), key = put(892, 0, 'keystone', ...b.key);
    link(from, gate); link(gate, left); link(gate, right); link(left, one); link(right, two); link(one, key); link(two, key);
  }
}
// The tenth leans toward nobody: it is for those who sing.
export const FARTHEST = 930;

// ---------- the rules ----------
const times = (n, k) => ({ ...n, total: n.total * k, dmg: Object.fromEntries(ELEMENTS.map(e => [e, n.dmg[e] * k])) }), HELP = new Set(['summon', 'getup', 'foreman', 'shift', 'lamp', 'bell']);
export const FULL = .8, LONGEST = 10, NEAR = 3, MOST = 5;
// What a keystone does to one skill's numbers, before anybody uses it.
export function skillShare(s, sk, first) {
  let k = 1; if (s.firstMore || s.restLess) k *= first ? 1 + (s.firstMore || 0) / 100 : 1 - (s.restLess || 0) / 100;
  if (s.helpMore || s.ownLess) k *= HELP.has(sk.exec) ? 1 + (s.helpMore || 0) / 100 : 1 - (s.ownLess || 0) / 100; return k;
}
// Plain dealing: how many rare things you wear, as long as nothing you wear is unique.
export const plainly = gear => { let n = 0; for (const k in gear) { const r = gear[k]?.rar; if (r === 3) return 0; if (r === 2) n++; } return n; };
// Brim full: what a skill costs right now, and whether it comes off the top.
export const brims = (w, n) => !!w.st.brim && !w.st.bloodMagic && n.mana > 0 && n.total > 0 && w.me.mana >= w.st.maxMana * FULL && w.me.mana >= n.mana * 2;
// As a skill goes off.
export function minded(w, act, n) {
  const st = w.st; if (!n.total || n.sk.tags.includes('travel')) return n;
  if (act.brim) { n = times(n, 1 + st.brim / 100); w.fx.push({ t: 'ring', x: w.me.x, y: w.me.y, r: 1.1, el: 'cold', slow: true }); }
  if (st.variety || st.sameLess) { const was = w.usedLast; w.usedLast = act.sid; if (was) n = times(n, was === act.sid ? 1 - (st.sameLess || 0) / 100 : 1 + (st.variety || 0) / 100); } return n;
}
export const untouched = w => Math.min(LONGEST, Math.max(0, w.time - (w.hurtAt ?? 0)));
const company = w => { if (w.compT !== w.time) { w.compT = w.time; w.comp = Math.min(MOST, w.near(w.me.x, w.me.y, NEAR).length); } return w.comp; };
// As a blow lands.
export function landing(w) { const st = w.st; let k = 1; if (st.doubled || st.duds) { const q = Math.random() * 100; k = q < (st.duds || 0) ? 0 : q >= 100 - (st.doubled || 0) ? 2 : 1; } if (st.unhurt) k *= 1 + st.unhurt * untouched(w) / 100; if (st.crowd || st.aloneLess) { const n = company(w); k *= n ? 1 + (st.crowd || 0) * n / 100 : 1 - (st.aloneLess || 0) / 100; } return k; }
// What to show beside your life, if anything is building up.
export function gauge(w) { const st = w.st; if (w.zone.def.town || w.me.dead) return null; if (st.unhurt) { const n = Math.floor(untouched(w)); return n ? `Untouched ${n}` : null; } if (st.crowd) { const n = company(w); return n ? `In the thick of it ${n}` : null; } return st.brim && !st.bloodMagic && w.me.mana >= st.maxMana * FULL ? 'Brim full' : null; }
