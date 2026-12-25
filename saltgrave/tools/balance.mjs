import { Bot, playthrough } from './bot.mjs';
const runs = +process.argv[2] || 1, only = process.argv[3], pad = (v, n) => String(v).padEnd(n);
for (const cls of only ? [only] : ['breaker', 'harpooner', 'tidecaller', 'lamplighter', 'bellringer', 'longliner', 'dredger', 'selkie', 'sharp', 'fitter']) for (let i = 0; i < runs; i++) {
  console.log(`\n${cls}`); const rows = playthrough(cls); const keys = Object.keys(rows[0]);
  const w = keys.map(k => Math.max(k.length, ...rows.map(r => String(r[k]).length)) + 2); console.log(keys.map((k, j) => pad(k, w[j])).join('')); for (const r of rows) console.log(keys.map((k, j) => pad(r[k], w[j])).join(''));
}
if (Bot.bets) console.log('bets won/lost', JSON.stringify(Bot.bets), 'marks', Bot.marks.join(' '));
