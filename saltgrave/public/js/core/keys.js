// Which key does what, when you would rather it were another one. The rest of the game only knows the keys it came with:
// asKey turns the key you pressed into the one that used to do that job. The map is { job: the key you chose }.
export const JOBS = [
  ['up', 'Walk up', 'KeyW'], ['down', 'Walk down', 'KeyS'], ['left', 'Walk left', 'KeyA'], ['right', 'Walk right', 'KeyD'],
  ['s1', 'Skill 1', 'Digit1'], ['s2', 'Skill 2', 'Digit2'], ['s3', 'Skill 3', 'Digit3', 'KeyQ'], ['s4', 'Skill 4', 'Digit4'], ['s5', 'Skill 5 or dodge', 'Space', 'Digit5'], ['s6', 'Great skill', 'KeyX'],
  ['red', 'Red flask', 'KeyF'], ['blue', 'Blue flask', 'KeyG', 'KeyR'], ['use', 'Use or talk', 'KeyE'], ['hands', 'Swap weapons', 'KeyB'], ['auto', 'Fight by itself', 'KeyZ'], ['home', 'Go home', 'KeyT'], ['ping', 'Point at something', 'KeyV'],
  ['gear', 'Gear and bag', 'KeyI', 'KeyC'], ['skills', 'Skills', 'KeyK'], ['tree', 'Passive tree', 'KeyP'], ['map', 'Map', 'KeyM'], ['find', 'Find', 'Slash'], ['chat', 'Say something', 'Enter'],
];
export const GROUPS = [['Walking', JOBS.slice(0, 4)], ['Fighting', JOBS.slice(4, 12)], ['Out there', JOBS.slice(12, 17)], ['Pages', JOBS.slice(17)]], SLOTS = ['s1', 's2', 's3', 's4', 's5', 's6'];
const HOME = Object.fromEntries(JOBS.map(j => [j[0], j[2]])), JOB_OF = Object.fromEntries(JOBS.flatMap(j => j.slice(2).map(c => [c, j[0]])));
/** Keys that belong to the browser, or that close things, stay as they are. */
export const mayUse = c => typeof c === 'string' && /^(Key[A-Z]|Digit\d|Numpad\w{1,10}|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space|Enter|Tab|Backspace|CapsLock|Slash|Backslash|Comma|Period|Semicolon|Quote|Backquote|BracketLeft|BracketRight|Minus|Equal|Intl\w{1,12}|Insert|Home|End|PageUp|PageDown|Delete)$/.test(c);
export let map = {}; let back = {};
export function safeMap(raw) { const out = {}, used = new Set(); if (raw && typeof raw === 'object') for (const [k] of JOBS) { const c = Object.hasOwn(raw, k) ? raw[k] : null; if (mayUse(c) && c !== HOME[k] && !used.has(c)) { used.add(c); out[k] = c; } } return out; }
export function useMap(raw) { map = safeMap(raw); back = Object.fromEntries(Object.entries(map).map(([k, c]) => [c, k])); return map; }
/** The key the game should think was pressed. Nothing, if its job has moved away and nobody took its place. */
export function asKey(c) { if (Object.hasOwn(back, c)) return HOME[back[c]]; const k = Object.hasOwn(JOB_OF, c) ? JOB_OF[c] : ''; return k && map[k] && HOME[k] === c ? '' : c; }
export const keyOf = k => map[k] || HOME[k];
/** Give a job a key. If the key was busy, that job gets the key this one leaves behind. Says who had to move. */
export function rebind(k, c) {
  if (!Object.hasOwn(HOME, k) || !mayUse(c)) return null; const was = keyOf(k), next = { ...map }, had = JOBS.find(j => j[0] !== k && keyOf(j[0]) === c)?.[0] || ''; if (c === HOME[k]) delete next[k]; else next[k] = c; if (had) { if (was === HOME[had]) delete next[had]; else next[had] = was; } useMap(next); return { had };
}
// What is printed on the keys, which depends on the keyboard. Browsers that will not say get the letters of an English one.
let print = null; export const setPrint = m => { print = m; };
const NAMES = { Space: 'Space', Enter: 'Enter', Tab: 'Tab', Backspace: 'Backspace', CapsLock: 'Caps', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Slash: '/', Backslash: '\\', Comma: ',', Period: '.', Semicolon: ';', Quote: "'", Backquote: '`', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', PageUp: 'Page Up', PageDown: 'Page Down' };
export function keyName(c, short = false) { if (short && c === 'Space') return '␣'; if (short && c.startsWith('Shift')) return '⇧'; if (NAMES[c] && c.length > 6 || ['Space', 'Enter', 'Tab'].includes(c)) return NAMES[c]; const p = print?.get?.(c); return p && p.trim() ? p.toUpperCase() : NAMES[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Pad ').replace(/^Intl/, ''); }
export const nameOf = (k, short) => keyName(keyOf(k), short);
/** The four walking keys in a breath, or two words if they are nowhere near each other. */
export const walkKeys = () => ['up', 'left', 'down', 'right'].map(k => nameOf(k)).join('');
