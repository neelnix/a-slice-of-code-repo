// Borrow a hero who has already been through the first nine places, or the first six acts. The heroes themselves are only fetched when somebody asks for one.
import { fromCode } from './code.js'; import { settleFeats } from './feats.js'; import { tieNew } from './knots.js';
export const LEND_LVL = 32, LATE_LVL = 60;
// How a new character can start: from nothing, after nine places, or after six acts.
export const STARTS = [{ name: 'Level 1', text: 'From the beginning, with a stick and a bad feeling.' }, { name: `Level ${LEND_LVL}`, text: 'Borrowed. Already through nine places, with skills, gear and most of a tree. What they carry stays with them: no locker, stall or trade.', next: 'the Drain' }, { name: `Level ${LATE_LVL}`, text: 'Borrowed. Six acts done, and act seven is the next stop. Everything on the map is open. What they carry stays with them: no locker, stall or trade.', next: 'Nowhere Halt' }];
// What they own stays theirs: nothing goes into the shared locker, onto the stall or across a table.
export const isLent = ch => !!ch?.lent;
export const LENT_WORDS = 'What a borrowed hero carries stays with them';
// Nothing is left waiting to be spent: a stranger does not want a chore first.
export async function borrow(cls, name, start = 1) {
  const { LENT } = await (start === 2 ? import('./lentlate.js') : import('./lent.js')), { ch } = Object.hasOwn(LENT, cls) ? await fromCode(LENT[cls]) : {}; if (!ch) return null; ch.id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); if (name) ch.name = name; ch.lent = 1; const fresh = () => Math.random().toString(36).slice(2, 11); for (const it of [...ch.bag, ...Object.values(ch.gear), ch.spare]) if (it?.id) it.id = fresh(); const { takeAll, fitRunes } = await import('./advise.js'); takeAll(ch, 400); fitRunes(ch); tieNew(ch); settleFeats(ch); return ch;
}
