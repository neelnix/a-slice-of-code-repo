// People you would rather not hear from. Whatever they say, draw, write or leave about is not shown to you. They are not told.
// One line for each: [their id in the shared things, or '' if you only met them, their name]
export const HID_MOST = 60;
export const hid = { list: [], seen: new Map() }; // seen: everybody who has left something here, id to name
const low = n => String(n ?? '').trim().toLowerCase(), NOBODY = /^(|nameless|somebody)$/;
export const safeHid = v => (Array.isArray(v) ? v : []).filter(h => Array.isArray(h) && typeof h[0] === 'string' && typeof h[1] === 'string' && (h[0] || !NOBODY.test(low(h[1])))).map(h => [h[0].slice(0, 80), h[1].slice(0, 24)]).slice(-HID_MOST);
export const isHid = id => !!id && hid.list.some(h => h[0] === id);
export const nameHid = n => !NOBODY.test(low(n)) && hid.list.some(h => low(h[1]) === low(n));
export function hide(id, n) { id = String(id || ''); n = String(n || '').slice(0, 24); if (!id && NOBODY.test(low(n)) || hid.list.some(h => id ? h[0] === id : !h[0] && low(h[1]) === low(n))) return false; hid.list = safeHid([...hid.list, [id, n || 'Somebody']]); return true; }
export function unhide(i) { return hid.list.splice(i, 1).length > 0; }
// Papers left by other people, less the hidden ones. Notes down whose they are, so that the list can name them.
export const shownDocs = (docs, me) => docs.filter(d => { const n = d.data()?.n; if (d.id !== me && typeof n === 'string' && n.trim()) hid.seen.set(d.id, n.trim().slice(0, 24)); return d.id === me || !isHid(d.id); }).slice(0, 200);
