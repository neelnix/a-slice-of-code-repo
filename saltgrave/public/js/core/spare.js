// A second weapon, on your back. Press a skill the one in your hand cannot do, and you reach for the other by yourself.
import { SKILLS } from './data.js'; import { itemReq, slotOf, weaponInfo } from './items.js'; import { usable } from './stats.js';
export const SPARE_AFTER = 2, FRESH = 3, AGAIN = 7, BLOW = .35;
export const canCarry = ch => !!ch.spare || ch.quests.length >= SPARE_AFTER;
export const spareUp = ch => !!ch.spare && itemReq(ch.spare) <= ch.lvl;
/** Whether the weapon on your back could do this, when the one in your hand cannot. */
export const reaches = (ch, sid) => spareUp(ch) && usable(sid, { weapon: weaponInfo(ch.spare) });
export const either = (ch, sid, st) => usable(sid, st) || reaches(ch, sid);
/** From the bag onto your back. What was there goes into the bag in its place. */
export function toBack(ch, id) { const i = ch.bag.findIndex(x => x.id === id), it = ch.bag[i]; if (!it || slotOf(it) !== 'weapon' || !canCarry(ch)) return false; const was = ch.spare; ch.spare = it; ch.bag.splice(i, 1, ...was ? [was] : []); return true; }
export function offBack(ch, room) { if (!ch.spare || ch.bag.length >= room) return false; ch.bag.push(ch.spare); delete ch.spare; return true; }
/** The two change places. With nothing in your hand, the other just comes off your back. */
export function swapHands(ch) { if (!spareUp(ch)) return false; const was = ch.gear.weapon; ch.gear.weapon = ch.spare; if (was) ch.spare = was; else delete ch.spare; return true; }
/** In the world: change over, and the next blow catches them out, now and then. */
export function swapWeapon(w) {
  const { ch, me } = w; if (w.body !== ch || me.dead || w.duel && !w.duel.fighting && !w.duel.tug || !swapHands(ch)) return false; w.refresh(); w.fx.push({ t: 'sfx', k: 'equip' }, { t: 'hands' });
  if (w.time - (w.changedAt ?? -99) >= AGAIN) { w.changedAt = w.time; w.freshTo = w.time + FRESH; } return true;
}
/** The first attack after changing hits harder. Only something that hurts uses it up. */
export function caught(w, n) { if (!(w.freshTo > w.time) || !n.sk.tags.includes('attack') || !(n.total > 0)) return n; w.freshTo = 0; w.fx.push({ t: 'ring', x: w.me.x, y: w.me.y, r: .9, el: 'phys' }); const k = 1 + BLOW; return { ...n, total: n.total * k, dmg: Object.fromEntries(Object.entries(n.dmg).map(([e, v]) => [e, v * k])) }; }
export const needs = sid => SKILLS[sid].tags.includes('melee') ? 'melee' : 'ranged';
