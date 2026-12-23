// The harbour, put back together with salt. Each building goes up in three steps you can see, and helps a little for good.
export const COSTS = [600, 6000, 22000];
export const BUILDS = {
  bakery: { name: 'The Early Loaf', what: 'A bakery', x: 10.5, y: 6.5, stat: 'lifeInc', by: [2, 5, 9], help: n => `${n}% more life`, done: ['The oven is in. Everything else can wait.', 'First bread in eleven years. Nobody spoke for a while.', 'There is a queue. There is a queue, in the harbour!'] },
  boats: { name: 'The Slipway', what: 'A boathouse', x: 19.5, y: 6.5, stat: 'move', by: [1, 2, 4], help: n => `${n}% faster on your feet`, done: ['Somewhere to keep a boat dry. Yes, I know. Still.', 'She floats in the shed. It is a start.', 'Every hull on this pier has your name painted somewhere on it.'] },
  clock: { name: 'The Tide Clock', what: 'A clock tower', x: 24.5, y: 10.5, stat: 'xpInc', by: [3, 6, 12], help: n => `${n}% more experience`, done: ['It has no hands yet. It is still right about as often as I am.', 'It strikes the hour. The cats have complained.', 'It tells the time and the tide, and it has not been wrong about either.'] },
  yard: { name: 'The Breaker\'s Yard', what: 'A smithy', x: 5.5, y: 10.5, stats: ['armourInc', 'evasionInc', 'wardInc'], by: [5, 10, 18], help: n => `${n}% more armour, evasion and ward`, done: ['Hot enough to bend iron, or an opinion.', 'She hammers from six. You will get used to it.', 'Nothing leaves that yard that would let you down.'] },
  glass: { name: 'The Glasshouse', what: 'A garden under glass', x: 5.5, y: 19.5, stat: 'flask', by: [8, 16, 30], help: n => `Flasks fill you ${n}% more`, done: ['Mud, mostly. It is very good mud.', 'Something is coming up. Do not lean on the glass.', 'Lemons. Lemons! Hold one. Go on.'] },
  stage: { name: 'The Drowned Playhouse', what: 'A theatre', x: 24.5, y: 19.5, stat: 'rarity', by: [4, 9, 16], help: n => `${n}% rarer finds`, done: ['A stage. At present it is a floor with ambitions.', 'Opening night. The ghost was very convincing. We did not cast a ghost.', 'Full every evening. They do the one about you on Thursdays.'] },
};
export const SITES = Object.keys(BUILDS);
export const stepOf = (ch, k) => ch.town?.[k] || 0;
export const costOf = (ch, k) => COSTS[stepOf(ch, k)] || 0;
export const stepsDone = ch => SITES.reduce((n, k) => n + stepOf(ch, k), 0);
export const allDone = ch => stepsDone(ch) >= SITES.length * 3;
export const safeTown = t => { const o = {}; for (const k of SITES) { const n = Math.floor(t?.[k]); if (n > 0) o[k] = Math.min(3, n); } return Object.keys(o).length ? o : undefined; };
export function townStats(ch) { const s = {}; if (ch.town) for (const k of SITES) { const n = stepOf(ch, k), b = BUILDS[k]; if (n) for (const q of b.stats || [b.stat]) s[q] = b.by[n - 1]; } return s; }
export function build(ch, k) { const n = stepOf(ch, k), cost = COSTS[n]; if (!BUILDS[k] || n >= 3 || ch.salt < cost) return false; ch.salt -= cost; (ch.town ||= {})[k] = n + 1; return true; }
// Windows light the pier once there is somebody behind them.
export const townLights = ch => SITES.filter(k => stepOf(ch, k) > 1).map(k => ({ x: BUILDS[k].x, y: BUILDS[k].y, r: 2.6 + stepOf(ch, k) * .8, k: 'lamp', built: true }));
export const siteAt = (x, y) => SITES.some(k => Math.abs(BUILDS[k].x - x) < 2 && Math.abs(BUILDS[k].y - y) < 2);
