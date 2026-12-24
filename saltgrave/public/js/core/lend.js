// Borrow a hero who has already been through the first nine places. The heroes themselves are only fetched when somebody asks for one.
import { fromCode } from './code.js';
export const LEND_LVL = 32;
// What they own stays theirs: nothing goes into the shared locker, onto the stall or across a table.
export const isLent = ch => !!ch?.lent;
export const LENT_WORDS = 'What a borrowed hero carries stays with them';
export async function borrow(cls, name) {
  const { LENT } = await import('./lent.js'), { ch } = Object.hasOwn(LENT, cls) ? await fromCode(LENT[cls]) : {}; if (!ch) return null; ch.id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); if (name) ch.name = name; ch.lent = 1; const fresh = () => Math.random().toString(36).slice(2, 11); for (const it of [...ch.bag, ...Object.values(ch.gear)]) if (it?.id) it.id = fresh(); return ch;
}
