import test from 'node:test'; import assert from 'node:assert/strict';
import { BARN, BARN_IDS, GOALS as PAGES, MOST, PRIZES as OPENS, TOP, barnText, byGoals, canGrow, checkGoals, crusted, daysLeft, grow, inSeason, need, offer, refuse, rings, safeSeason, safeSeasonLine, saltFor, scrape, scrapeCost, seasonAt, seasonLine, seasonStats, setClock, take } from '../public/js/core/season.js';
import { GOAL_COUNT, TITLES, crustOf, honour, honours, mayBe, safeHon } from '../public/js/core/honour.js';
import { loadCharacter, newCharacter } from '../public/js/core/character.js'; import { computeStats } from '../public/js/core/stats.js'; import { lookCode } from '../public/js/core/items.js'; import { CLASSES, STATS } from '../public/js/core/data.js'; import { titleOf } from '../public/js/core/feats.js';
setClock(() => Date.UTC(2027, 0, 5)); const GOALS = PAGES.barnacle, PRIZES = OPENS.barnacle;
const fresh = (cls = 'breaker') => newCharacter('A', cls, false, true), day = (y, m, d) => Date.UTC(y, m - 1, d), copy = o => JSON.parse(JSON.stringify(o));
test('seasons follow each other with no gap, and always say how long is left', () => {
  assert.equal(seasonAt(day(2026, 12, 23)), null); let s = seasonAt(day(2026, 12, 24)); assert.equal(s.n, 0); assert.equal(daysLeft(s, day(2027, 1, 31)), 1);
  for (let n = 1; n < 20; n++) { const next = seasonAt(s.to); assert.equal(next.n, n); assert.equal(next.from, s.to); assert.equal(seasonAt(s.to - 1).n, n - 1); assert.ok(next.name && next.id); s = next; }
});
test('only somebody new and willing is in the season, and only while it lasts', () => { assert.equal(newCharacter('A', 'breaker').season, undefined); const ch = fresh(); assert.ok(inSeason(ch)); assert.ok(!inSeason(ch, seasonAt().to)); });
test('every barnacle is a gift with a price, made of things the game knows', () => {
  for (const id of BARN_IDS) { const b = BARN[id]; for (const k in { ...b.st, ...b.flat }) assert.ok(STATS[k], `${id} ${k}`); assert.ok(b.good && b.bad && !/[.]$/.test(b.good + b.bad), id); for (const t of [b.good, b.bad]) assert.ok(!barnText(t, 3).includes('{')); }
  assert.equal(barnText(BARN.lodger.good, 3), 'You get back 2.4% of your life every second'); assert.equal(new Set(BARN_IDS.map(k => BARN[k].name)).size, BARN_IDS.length);
});
test('they come up as things die, three to choose from, and never more than there is room for', () => {
  const ch = fresh(); let got = 0; for (let i = 0; i < 40000; i++) if (grow(ch, 1)) { got++; assert.equal(new Set(ch.season.pick).size, ch.season.pick.length); assert.ok(ch.season.pick.length && ch.season.pick.every(id => canGrow(ch, id))); assert.ok(!take(ch, 'nothing')); assert.ok(take(ch, ch.season.pick[0])); }
  assert.equal(rings(ch), MOST); assert.equal(got, MOST); assert.ok(Object.values(ch.season.barn).every(r => r <= TOP)); assert.ok(crusted(ch) === 8); assert.ok(need(fresh()) < 60);
  const w = fresh(); w.season.itch = 1e4; assert.ok(grow(w, 1)); const pick = w.season.pick; assert.ok(!grow(w, 1e4)); assert.equal(w.season.pick, pick); // one at a time
});
test('nobody is offered a barnacle that does nothing for them', () => { for (const cls in CLASSES) { const ch = fresh(cls); for (let i = 0; i < 60; i++) for (const id of offer(ch)) assert.ok(!BARN[id].for || BARN[id].for.includes(CLASSES[cls].fam)); } });
test('scraping pays or costs, and takes one ring', () => { const ch = fresh(); ch.season.itch = 999; grow(ch, 1); assert.equal(refuse(ch), saltFor(ch)); assert.equal(refuse(ch), 0); assert.equal(rings(ch), 0); ch.season.barn = { lid: 2 }; ch.salt = scrapeCost(ch) * 2; assert.ok(scrape(ch, 'lid') && scrape(ch, 'lid')); assert.deepEqual(ch.season.barn, {}); assert.ok(!scrape(ch, 'lid')); });
test('they change what you can do, and stop when the season does', () => {
  const ch = fresh(), a = computeStats(ch); ch.season.barn = { ballast: 3, mouth: 1 }; const b = computeStats(ch); assert.ok(b.maxLife > a.maxLife * 1.3); assert.ok(b.bloodMagic); assert.deepEqual(seasonStats(ch, seasonAt().to), {}); ch.season.n = 99; assert.equal(computeStats(ch).maxLife, a.maxLife); assert.equal(crusted(ch), 0);
  for (const id of BARN_IDS) { const c = fresh(); c.season.barn = { [id]: 3 }; for (const k of ['maxLife', 'maxMana', 'moveT']) assert.ok(computeStats(c)[k] > 0, `${id} ${k}`); }
});
test('there are twenty-four things to do in four pages, and what is done stays done', () => {
  for (const k in PAGES) { assert.equal(PAGES[k].length, GOAL_COUNT); assert.equal(new Set(PAGES[k].map(g => g.id)).size, GOAL_COUNT); assert.ok(PAGES[k].every(g => g.text && g.of > 0)); assert.deepEqual(OPENS[k].map(p => p.at), [4, 8, 12, 16, 20, 24]); for (const p of OPENS[k]) if (p.k === 'title') { assert.equal(TITLES[p.id][0], p.name); assert.deepEqual(TITLES[p.id].slice(1), [k, p.at]); } }
  assert.equal(GOALS.length, GOAL_COUNT); assert.equal(new Set(GOALS.map(g => g.id)).size, GOAL_COUNT); for (let p = 0; p < 4; p++) assert.equal(GOALS.filter(g => g.page === p).length, 6);
  const ch = fresh(); assert.deepEqual(checkGoals(ch), []); for (const g of GOALS) assert.equal(typeof g.now(ch), 'number'); ch.lvl = 10; ch.season.barn = { lid: 3 }; assert.deepEqual(checkGoals(ch).map(g => g.id), ['lv10', 'b3', 'ring3']); ch.season.barn = {}; assert.deepEqual(checkGoals(ch), []); assert.equal(ch.season.g.length, 3); ch.season.n = 7; ch.lvl = 60; assert.deepEqual(checkGoals(ch), []);
});
test('what it opens is for all your characters, and cannot be made up', () => {
  const a = fresh(); a.season.g = GOALS.slice(0, 8).map(g => g.id); const h = honours([a, newCharacter('B', 'dredger')]); assert.deepEqual(h, { 0: 8 }); const b = loadCharacter(copy({ ...newCharacter('B', 'dredger'), hon: h, title: 'sb8', crust: 1 })); assert.equal(b.title, 'sb8'); assert.equal(titleOf('sb8'), 'the Encrusted'); assert.equal(honour(b, 'barnacle'), 8); assert.equal(crustOf(b), 0); assert.ok(!mayBe(b, 'sb24'));
  assert.equal(loadCharacter(copy({ ...newCharacter('B', 'dredger'), title: 'sb24', hon: { 0: 23 } })).title, undefined); assert.equal(safeHon({ x: 3, 0: -1 }), undefined); assert.deepEqual(safeHon({ 0: 999 }), { 0: GOAL_COUNT }); assert.deepEqual(PRIZES.map(p => p.at), [4, 8, 12, 16, 20, 24]); for (const p of PRIZES) if (p.k === 'title') assert.equal(TITLES[p.id][0], p.name);
  b.hon = { 0: 16 }; assert.equal(lookCode(b).split('.')[14], '6'); delete b.crust; assert.ok(lookCode(b).split('.').length < 15);
});
test('a season that has been meddled with is put right', () => {
  assert.equal(safeSeason(null), undefined); assert.equal(safeSeason({ n: -1 }), undefined); assert.equal(safeSeason({ n: 'x' }), undefined); const s = safeSeason({ n: 0, itch: 'NaN', g: ['lv10', 'lv10', 'zz'], pick: ['lid', 'constructor', 'eye'], barn: Object.fromEntries([...BARN_IDS, 'toString'].map(k => [k, 99])) }); assert.equal(rings({ season: s }), MOST); assert.deepEqual(s.g, ['lv10']); assert.deepEqual(s.pick, ['lid', 'eye']); assert.equal(s.itch, 0);
  const ch = fresh(); ch.season.barn = { lid: 2 }; ch.season.pick = ['eye']; assert.deepEqual(loadCharacter(copy(ch)).season, { ...ch.season });
});
test('the board shows your best and nothing odd', () => {
  const a = fresh(), b = { ...fresh('dredger'), name: 'B', lvl: 9 }; b.season.g = ['lv10']; const l = seasonLine([a, b, newCharacter('C', 'breaker')], 0); assert.equal(l.n, 'B'); assert.deepEqual(safeSeasonLine(copy(l)), l); assert.equal(seasonLine([a], 5), null); for (const bad of [null, {}, { n: 'x', c: 'toString' }, { n: 3, c: 'breaker' }]) assert.equal(safeSeasonLine(bad), null); assert.ok(!/[<>&]/.test(safeSeasonLine({ ...l, n: '<b>x&' }).n)); assert.deepEqual([{ g: 1, l: 5, d: 0 }, { g: 3, l: 1, d: 0 }, { g: 3, l: 2, d: 0 }].sort(byGoals).map(x => x.l), [2, 1, 5]);
});
