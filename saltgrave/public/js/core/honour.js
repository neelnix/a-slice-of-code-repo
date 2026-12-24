// What the seasons have opened for every character somebody has. Kept apart from season.js because colours and titles are
// asked for by nearly everything, and that would go round in circles.
export const THEMES = ['barnacle', 'odds'], themeOf = n => THEMES[n % THEMES.length], GOAL_COUNT = 24;
export const honour = (ch, theme) => Object.entries(ch?.hon || {}).reduce((m, [n, v]) => themeOf(+n) === theme ? Math.max(m, v) : m, 0);
export const TITLES = { sb8: ['the Encrusted', 'barnacle', 8], sb24: ['Who Wintered', 'barnacle', 24], so8: ['the Unlikely', 'odds', 8], so24: ['Against All Odds', 'odds', 24] };
export const seasonTitle = id => typeof id === 'string' && Object.hasOwn(TITLES, id) ? TITLES[id][0] : '', mayBe = (ch, id) => !!seasonTitle(id) && honour(ch, TITLES[id][1]) >= TITLES[id][2];
const int = (v, hi) => Math.max(0, Math.min(hi, Math.floor(+v) || 0));
export const safeHon = h => { const o = {}; if (h && typeof h === 'object') for (const n in h) if (/^\d{1,3}$/.test(n) && int(h[n], GOAL_COUNT)) o[n] = int(h[n], GOAL_COUNT); return Object.keys(o).length ? o : undefined; };
// The most any of your characters did in each season. Written on whoever goes out.
export function honours(chars) { const h = {}; for (const c of chars) { if (c.season?.g?.length) h[c.season.n] = Math.max(h[c.season.n] || 0, c.season.g.length); for (const n in c.hon || {}) h[n] = Math.max(h[n] || 0, c.hon[n]); } return h; }
// Barnacles as the picture has them: rings that are growing now, or a few kept for show.
export const crustOf = ch => ch.crust === 1 && honour(ch, 'barnacle') >= 16 ? 6 : ch.crust === 2 && honour(ch, 'odds') >= 16 ? 13 : 0;
