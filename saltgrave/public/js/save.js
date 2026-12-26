// Characters live in this browser, and also in the page's own private storage when it is available.
import { Papers, bothLockers, further, whose, worth } from './core/twice.js'; import { hid, isHid, safeHid, shownDocs } from './core/hid.js'; import { safeShelf } from './core/yarn.js'; import { safeBeast, safeSketch } from './core/sketch.js'; import { cleanName, loadCharacter } from './core/character.js';
import { myLines, safeLine, weekNow } from './core/race.js';
import { gladFor, safeChalk } from './core/chalk.js';
import { byGoals, safeSeasonLine, seasonAt, seasonLine } from './core/season.js';
import { keyOf, overview, safeRow } from './core/cellar.js';
import { safeCall } from './core/calls.js';
import { PINNED, onRack, safeRack } from './core/card.js';
import { safeCoats, tollOf } from './core/coats.js'; import { addDeeds, packFlag, safeMate, safeNote, weekOf } from './core/company.js'; import { partyId } from './core/calls.js'; import { safeDip } from './core/dips.js'; import { safePots } from './core/potluck.js';
import { LOTS, keyFor, newLot, safeStall, tidy, whoHas } from './core/stall.js';
import { addLoads, countLoads, mostOf, safeHand, safeLoads, totalOf } from './core/hull.js';
const KEY = 'saltgrave.v1'; let db = null, uid = null, timer = {}; export const store = { chars: [], stash: [], at: 0, seen: {}, worth: {}, twins: {}, set: { sound: true, vol: .5, music: .6, picture: 'auto', big: false, strong: false, calm: false, board: false } }; export let cloud = 'local';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const papers = new Papers(), write = () => { if (papers.look(store.set, Date.now()) && papers.met) push('made', { kind: 'made', at: Date.now() }); store.made = { when: papers.when, met: papers.met }; try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* private mode: the cloud copy still works */ } };
export function loadLocal() { const r = read(); store.chars = (r.chars || []).map(loadCharacter).filter(Boolean); store.stash = r.stash || []; store.at = r.at || 0; store.twins = r.twins || {}; store.worth = r.worth || {}; store.seen = r.seen && typeof r.seen === 'object' ? r.seen : {}; Object.assign(store.set, r.set); papers.open(store.set, r.made); hid.list = safeHid(store.set.hid); }
/** May this person write what everybody shares? null until we know. An invited guest is only told by a refusal. */
export const may = { write: null };
export const cannot = 'You can look at what everybody shares, but not add to it. Whoever shared this page with you can allow it.';
export async function loadCloud() {
  try { const c = window.claude; if (!c?.use) return false; const [d, u] = await Promise.all([c.use('db'), c.use('user')]); if (!d || !u) return false; uid = await u.id(); if (!uid) return false; may.write = await Promise.resolve(u.can?.('data.write')).catch(() => null) ?? null; db = d;
    const snap = await db.collection('data/users/' + uid).get(); let made = null; for (const doc of snap.docs) { const v = doc.data(); if (!v?.json) continue; let o; try { o = JSON.parse(v.json); } catch { continue; }
      if (v.kind === 'made') { made = o; continue; } if (v.kind === 'stash') { const how = whose(store.at, store.seen.stash, v.at); if (how !== 'mine') { store.stash = how === 'both' ? bothLockers(store.stash, o) : Array.isArray(o) ? o : []; store.at = how === 'both' ? Date.now() : v.at; if (how === 'both') push('stash', stashDoc()); } store.seen.stash = v.at; continue; }
      if (v.gone) { store.chars = store.chars.filter(x => x.id !== o.id); continue; } const ch = loadCharacter(o); if (!ch) continue; const at = store.chars.findIndex(x => x.id === ch.id), how = side(store.chars[at], v.at); ch.at = v.at; if (at < 0) store.chars.push(ch); else if (how === 'theirs') store.chars[at] = ch; else if (how === 'both') twin({ ...ch }); store.seen[ch.id] = v.at; if (how === 'theirs') store.worth[ch.id] = worth(ch); }
    if (!snap.metadata?.fromCache) { papers.join(store.set, made); hid.list = safeHid(store.set.hid); if (Object.keys(papers.when).length) push('made', { kind: 'made', at: Date.now() }); } cloud = 'cloud'; write(); return true; } catch (e) { console.warn('cloud save unavailable', e); return false; }
}
// Whose is it, when this page's hero is no better off than when it last wrote? Then nothing was done here.
const side = (ch, at) => { const how = whose(ch?.at, store.seen[ch?.id], at); return how === 'both' && store.worth[ch.id] === worth(ch) ? 'theirs' : how; };
const wait = {}, late = {}, said = {}, busy = {}, twins = {}, stashDoc = () => ({ kind: 'stash', json: JSON.stringify(store.stash), at: store.at });
/** Told when a hero turns out to have been played somewhere else as well. */
export const twice = { heard: null };
// The other one of two: a hero of its own from now on. One for each hero while the page is open, however often they cross.
function twin(ch) { const { id } = ch, old = store.chars.find(c => c.id === twins[id]); if (old && further(ch, old) <= 0 || store.chars.some(c => worth(c) === worth(ch))) return; ch.id = old ? old.id : twins[id] = Math.random().toString(36).slice(2, 12).padEnd(8, '0'); if (old) store.chars[store.chars.indexOf(old)] = ch; else store.chars.push(ch); (store.twins ||= {})[ch.id] = 1; delete store.twins[id]; push(ch.id, { json: JSON.stringify(ch), at: ch.at, w: worth(ch) }); if (!old) twice.heard?.(ch, id); }
function push(id, v) { if (!db) return; wait[id] = v; clearTimeout(timer[id]); timer[id] = setTimeout(send, 400, id); }
/** Look before writing: if the account has something this page never saw, that is kept too. */
function send(id) {
  clearTimeout(timer[id]); return busy[id] = (busy[id] || Promise.resolve()).then(async () => {
    let v = wait[id]; if (!v || !db) return; delete wait[id]; const { same } = v; delete v.same;
    try {
      const at = db.doc(`data/users/${uid}/${id}`), snap = await at.get(), c = snap.exists && !snap.metadata?.fromCache ? snap.data() : null;
      if (c?.json && c.at !== store.seen[id]) { let o = null; try { o = JSON.parse(c.json); } catch { /* unreadable: ours will do */ } if (o && v.kind === 'made') { papers.join(store.set, o); hid.list = safeHid(store.set.hid); } else if (o && v.kind === 'stash') { store.stash = bothLockers(store.stash, o); v = stashDoc(); } else if (o && !c.gone && !v.gone && store.seen[id]) { const ch = loadCharacter(o); if (ch) { ch.at = c.at; twin(ch); } } }
      if (v.kind === 'made') v.json = JSON.stringify(papers.sheet(store.set)); await at.set(v); store.seen[id] = v.at; delete late[id]; if (v.w) store.worth[id] = v.w; if (same) said[id] = same; cloud = 'cloud'; write();
    } catch (e) { if (e?.code === 'invalid_argument') { if (cloud !== 'local') console.info('this page may be looked at but not written to: saving here only'); cloud = 'local'; may.write = false; return; } console.warn('cloud save failed', e); cloud = 'late'; wait[id] ||= v; clearTimeout(timer[id]); timer[id] = setTimeout(send, 30000 * Math.min(10, late[id] = (late[id] || 0) + 1), id); timer[id].unref?.(); } });
}
/** Everything still waiting goes now: the page is being put away. */
export const flush = () => Promise.all(Object.keys(wait).map(send));
/** Back after a while: has this hero gone on somewhere else, while this page had nothing new of its own? Then that is the one to play. */
export async function newer(ch) { if (!db) return null; try { await busy[ch.id]; const snap = await db.doc(`data/users/${uid}/${ch.id}`).get(); if (!snap.exists || snap.metadata?.fromCache) return null; const v = snap.data(); if (v.gone || !v.json || !store.seen[ch.id] || side(ch, v.at) !== 'theirs') return null; const o = loadCharacter(JSON.parse(v.json)); if (!o) return null; o.at = v.at; store.seen[o.id] = v.at; store.worth[o.id] = worth(o); const i = store.chars.findIndex(c => c.id === o.id); if (i < 0) store.chars.push(o); else store.chars[i] = o; write(); return o; } catch (e) { console.warn('could not look for a newer one', e); return null; } }
export function save(ch, up = true) { if (ch.tour) return; ch.at = Date.now(); const i = store.chars.findIndex(c => c.id === ch.id); if (i < 0) store.chars.push(ch); else store.chars[i] = ch; write(); if (!up) return; const { at, ...rest } = ch, json = JSON.stringify(rest); if (said[ch.id] === json && store.seen[ch.id]) { ch.at = store.seen[ch.id]; return; } push(ch.id, { json: JSON.stringify(ch), at, w: worth(ch), same: json }); }
export function saveStash() { store.at = Date.now(); write(); push('stash', stashDoc()); }
export function remove(ch) { store.chars = store.chars.filter(c => c.id !== ch.id); write(); push(ch.id, { json: JSON.stringify({ id: ch.id }), gone: true, at: Date.now() }); }
export const saveSettings = write;
// ---------- the Tide Table's board: one line per person, seen by whoever can open this game, and only if they say so ----------
export const board = { week: 0, rows: null, state: '' }; let boardAt = 0;
const boardPath = w => `tides/w${w}/lines`;
export async function readBoard(force) {
  const w = weekNow(); if (!db) { board.state = 'off'; return board; } if (!force && board.week === w && Date.now() - boardAt < 20000) return board; boardAt = Date.now(); if (board.week !== w) board.rows = null;
  try { const snap = await db.collection(boardPath(w)).get(), rows = [[], [], []]; for (const doc of shownDocs(snap.docs, uid)) { const v = doc.data(); for (let i = 0; i < 3; i++) { const l = safeLine(v?.['d' + (i + 1)]); if (l) rows[i].push({ ...l, me: doc.id === uid }); } } for (const r of rows) r.sort((a, b) => a.t - b.t); Object.assign(board, { week: w, rows, state: 'on' }); } catch (e) { console.warn('board unavailable', e); board.state = 'fail'; }
  return board;
}
let sent = ''; // what the board holds of ours, so nothing is written twice
export async function postBoard() {
  if (!db || !store.set.board) return false; const w = weekNow(), l = myLines(store.chars.filter(c => c.race), w); if (!l.some(Boolean)) return true; const v = { d1: l[0], d2: l[1], d3: l[2] }, key = w + JSON.stringify(l.map(x => x && [x.n, x.t])); if (key === sent) return true;
  try { await db.doc(`${boardPath(w)}/${uid}`).set(v); sent = key; board.denied = false; await readBoard(true); return true; } catch (e) { console.warn('could not write to the board', e); board.denied = true; return false; }
}
export async function leaveBoard() { sent = ''; if (!db) return; try { await db.doc(`${boardPath(weekNow())}/${uid}`).delete(); await readBoard(true); } catch (e) { console.warn('could not leave the board', e); } }
// ---------- the season's board, the same way ----------
export const seasonBoard = { n: -1, rows: null, state: '', denied: false }; let snAt = 0, snSent = '';
const snPath = n => `seasons/s${n}/lines`;
export async function readSeason(force) {
  const s = seasonAt(); if (!s) return seasonBoard; if (!db) { seasonBoard.state = 'off'; return seasonBoard; } if (!force && seasonBoard.n === s.n && Date.now() - snAt < 20000) return seasonBoard; snAt = Date.now(); if (seasonBoard.n !== s.n) seasonBoard.rows = null;
  try { const snap = await db.collection(snPath(s.n)).get(), rows = []; for (const doc of shownDocs(snap.docs, uid)) { const l = safeSeasonLine(doc.data()); if (l) rows.push({ ...l, me: doc.id === uid }); } Object.assign(seasonBoard, { n: s.n, rows: rows.sort(byGoals), state: 'on' }); } catch (e) { console.warn('the season board is unavailable', e); seasonBoard.state = 'fail'; }
  return seasonBoard;
}
export async function postSeason() {
  const s = seasonAt(); if (!db || !s || !store.set.sboard) return false; const l = seasonLine(store.chars, s.n); if (!l) return true; const key = s.n + JSON.stringify(l); if (key === snSent) return true;
  try { await db.doc(`${snPath(s.n)}/${uid}`).set(l); snSent = key; seasonBoard.denied = false; await readSeason(true); return true; } catch (e) { console.warn('could not write on the season board', e); seasonBoard.denied = true; return false; }
}
export async function leaveSeason() { snSent = ''; const s = seasonAt(); if (!db || !s) return; try { await db.doc(`${snPath(s.n)}/${uid}`).delete(); await readSeason(true); } catch (e) { console.warn('could not leave the season board', e); } }
// ---------- chalk marks: one paper per person, in set words, seen by whoever can open this game ----------
export const chalk = { rows: [], state: '', me: null, denied: false }; let chalkAt = 0, writing = Promise.resolve();
export async function readChalk(force) {
  if (!db) { chalk.state = 'off'; return chalk; } if (!force && chalk.state === 'on' && Date.now() - chalkAt < 45000) return chalk; chalkAt = Date.now();
  try { const snap = await db.collection('chalk').get(); chalk.rows = shownDocs(snap.docs, uid).map(d => ({ id: d.id, ...safeChalk(d.data()) })); chalk.me = uid; chalk.state = snap.metadata?.fromCache ? 'old' : 'on'; } catch (e) { console.warn('chalk marks unavailable', e); chalk.state = 'fail'; }
  return chalk;
}
// One write at a time, always on top of what is really there.
function chalkUp(change) {
  return writing = writing.then(async () => { if (!db) return false; try { const snap = await db.doc('chalk/' + uid).get(); if (snap.metadata?.fromCache) return false; const v = safeChalk(snap.exists ? snap.data() : null); if (change(v) === false) return true; await db.doc('chalk/' + uid).set(v); chalk.denied = false; await readChalk(true); return true; } catch (e) { console.warn('could not write on the slate', e); chalk.denied = true; return false; } });
}
export const putChalk = (z, m) => chalkUp(v => { if (m) v.l[z] = m; else delete v.l[z]; });
export const thankChalk = (id, z) => chalkUp(v => { const s = `${id}:${z}`; if (id === uid || v.g.includes(s)) return false; v.g.push(s); v.g = v.g.slice(-120); });
// How many people have been glad of a mark since this was last asked on this device.
export function newThanks() { if (chalk.state !== 'on') return 0; const n = gladFor(chalk.rows, uid), was = store.set.glad ?? 0; if (n !== was) { store.set.glad = n; write(); } return Math.max(0, n - was); }
// ---------- the ship everybody builds: one line per person, which only ever grows ----------
export const hull = { rows: [], state: '', total: safeLoads(), denied: false }; let hullAt = 0, giving = Promise.resolve();
// What is on this device counts even when nothing can be reached.
const tally = () => { const mine = safeLoads(store.set.hull), i = hull.rows.findIndex(r => r.id === uid); let all = totalOf(hull.rows.filter((_, j) => j !== i)); all = addLoads(all, i < 0 ? mine : mostOf(hull.rows[i].g, mine)); hull.total = all; hull.me = uid; return hull; };
export async function readHull(force) {
  if (!db) { hull.state = 'off'; return tally(); } if (!force && hull.state === 'on' && Date.now() - hullAt < 45000) return tally(); hullAt = Date.now();
  try { const snap = await db.collection('hull').get(); hull.rows = shownDocs(snap.docs, uid).map(d => { const h = safeHand(d.data()); return h && { id: d.id, ...h }; }).filter(Boolean); const me = hull.rows.find(r => r.id === uid); if (me) { store.set.hull = mostOf(me.g, store.set.hull); write(); } hull.state = snap.metadata?.fromCache ? 'old' : 'on'; } catch (e) { console.warn('the ship cannot be read', e); hull.state = 'fail'; }
  return tally();
}
// Loads are booked on this device first, so they are never lost, and then on everybody's.
export function giveLoads(g, who) {
  store.set.hull = addLoads(store.set.hull, safeLoads(g)); write(); tally(); if (!db) return Promise.resolve(false);
  return giving = giving.then(async () => { try { const at = db.doc('hull/' + uid), snap = await at.get(); if (snap.metadata?.fromCache) return false; const old = snap.exists ? safeHand(snap.data()) : null, sum = mostOf(old?.g, store.set.hull); if (!countLoads(sum)) return true; await at.set({ n: who.name, c: who.cls, g: sum }); hull.denied = false; await readHull(true); return true; } catch (e) { console.warn('could not reach the ship', e); hull.denied = true; return false; } });
}
// ---------- cellars: one paper per person, with the one they have open and whose they have been in ----------
export const cellars = { rows: [], state: '', me: null, denied: false, at: 0 }; let celAt = 0, celW = Promise.resolve();
export async function readCellars(force) {
  if (!db) { cellars.state = 'off'; return cellars; } if (!force && cellars.state === 'on' && Date.now() - celAt < 4000) return cellars; celAt = Date.now();
  try { const snap = await db.collection('cellars').get(), rows = shownDocs(snap.docs, uid).map(d => ({ id: d.id, ...safeRow(d.data()) })), was = JSON.stringify(cellars.rows); cellars.rows = rows; cellars.me = uid; cellars.state = snap.metadata?.fromCache ? 'old' : 'on'; if (JSON.stringify(rows) !== was) cellars.at++; } catch (e) { console.warn('the cellars cannot be read', e); cellars.state = 'fail'; }
  return cellars;
}
function cellarUp(change) { return celW = celW.then(async () => { if (!db) return false; try { const at = db.doc('cellars/' + uid), snap = await at.get(); if (snap.metadata?.fromCache) return false; const { d, ...v } = safeRow(snap.exists ? snap.data() : null); change(v); await at.set(v); cellars.denied = false; await readCellars(true); return true; } catch (e) { console.warn('could not write in the cellars', e); cellars.denied = true; return false; } }); }
export const openCellar = o => cellarUp(v => Object.assign(v, o, { at: Date.now() }));
export const closeCellar = () => cellarUp(v => { for (const k of ['c', 't', 'g', 'at']) delete v[k]; });
// How it went in somebody's cellar: one more try, and the time if you got out.
export const noteRun = (id, code, t, who) => cellarUp(v => { const h = keyOf(code), e = v.r[id]?.[2] === h ? v.r[id] : [0, 0, h]; if (t) e[1] = e[1] ? Math.min(e[1], t) : t; else e[0]++; if (t && !e[0]) e[0] = 1; v.r[id] = e; v.n ||= who; const l = Object.keys(v.r); if (l.length > 80) delete v.r[l.find(k => k !== id)]; });
// Tries at yours since this was last asked on this device, and how many of those people got out.
export function newVisits() { const m = cellars.state === 'on' && overview(cellars.rows, cellars.me).mine; if (!m) return null; const h = keyOf(m.c), was = store.set.toll?.h === h ? store.set.toll : { n: 0, o: 0 }, r = { n: Math.max(0, m.tries - was.n), o: Math.max(0, m.outs - was.o) }; if (r.n || r.o || store.set.toll?.h !== h) { store.set.toll = { h, n: m.tries, o: m.outs }; write(); } return r.n || r.o ? r : null; }
// ---------- postcards: one paper per person, with the few they have up ----------
export const rack = { rows: [], state: '', me: null, denied: false }; let rackAt = 0, rackW = Promise.resolve();
export async function readRack(force) {
  if (!db) { rack.state = 'off'; return rack; } if (!force && rack.state === 'on' && Date.now() - rackAt < 5000) return rack; rackAt = Date.now();
  try { const snap = await db.collection('cards').get(); rack.rows = shownDocs(snap.docs, uid).map(d => ({ id: d.id, ...safeRack(d.data()) })).filter(r => r.l.length); rack.me = uid; rack.state = snap.metadata?.fromCache ? 'old' : 'on'; } catch (e) { console.warn('the rack cannot be read', e); rack.state = 'fail'; }
  return rack;
}
function rackUp(change) { return rackW = rackW.then(async () => { if (!db) return false; try { const at = db.doc('cards/' + uid), snap = await at.get(); if (snap.metadata?.fromCache) return false; const v = safeRack(snap.exists ? snap.data() : null); change(v); v.l = v.l.slice(-PINNED); await at.set(JSON.parse(JSON.stringify(v))); rack.denied = false; await readRack(true); return true; } catch (e) { console.warn('could not hang a card', e); rack.denied = true; return false; } }); }
export const hangCard = c => rackUp(v => { v.l.push({ ...c, at: Date.now() }); });
export const takeDown = i => rackUp(v => { v.l.splice(i, 1); });
// Cards from other people since you last looked.
export function newCards() { if (rack.state !== 'on') return null; const l = onRack(rack.rows).filter(c => c.id !== rack.me && c.at > (store.set.rackAt || 0)); return l.length ? { n: l.length, by: l[0].n } : null; }
// ---------- companies: one paper per person. What you did is kept here first, so it counts even while the papers cannot be reached ----------
export const mates = { rows: [], state: '', me: null }; let mateAt = 0, mateW = Promise.resolve();
export const myMate = () => { const m = store.set.company; if (!m || typeof m !== 'object' || !safeMate(m)) return null; m.d = addDeeds(m.d); if (m.w?.n !== weekOf()) m.w = { n: weekOf(), d: addDeeds(), t: 0 }; return m; };
const own = () => { const m = myMate(); return m && { ...safeMate({ ...m, at: 0 }), id: uid || 'me' }; };
export async function readMates(force) {
  if (!db) { mates.state = 'off'; const o = own(); mates.rows = o ? [o] : []; return mates; } if (!force && mates.state === 'on' && Date.now() - mateAt < 15000) return mates; mateAt = Date.now();
  try { const snap = await db.collection('company').get(); mates.me = uid; mates.rows = snap.docs.slice(0, 200).map(d => { const v = safeMate(d.data()); return v && { ...v, id: d.id }; }).filter(Boolean); const m = myMate(), was = mates.rows.find(r => r.id === uid); if (m && was && partyId(was.p) === partyId(m.p)) { for (const k in was.d) if (was.d[k] > m.d[k]) m.d[k] = was.d[k]; if (was.w?.n === m.w.n && was.w.t > (m.w.t || 0)) m.w.t = was.w.t; if (was.w?.n === m.w.n) for (const k in was.w.d) if (was.w.d[k] > (m.w.d[k] || 0)) m.w.d[k] = was.w.d[k]; if (was.f && was.fa > (m.fa || 0)) { m.f = packFlag(was.f); m.fa = was.fa; } } const o = own(); mates.rows = mates.rows.filter(r => r.id !== uid); if (o) mates.rows.push(o); mates.state = snap.metadata?.fromCache ? 'old' : 'on'; } catch (e) { console.warn('the company papers cannot be read', e); mates.state = 'fail'; const o = own(); if (o && !mates.rows.some(r => r.id === o.id)) mates.rows.push(o); }
  return mates;
}
export const flushMate = ch => mateW = mateW.then(async () => { const m = myMate(); if (!m) return false; m.n = ch.name; m.c = ch.cls; m.l = ch.lvl; write(); if (!db) { await readMates(true); return false; } try { await readMates(true); if (mates.state !== 'on') return false; await db.doc('company/' + uid).set({ p: m.p, n: m.n, c: m.c, l: m.l, d: { ...m.d }, w: { n: m.w.n, d: { ...m.w.d }, t: m.w.t || 0 }, at: Date.now(), ...(m.f ? { f: m.f, fa: m.fa || 0 } : {}), ...(m.t ? { t: safeNote(m.t), ta: m.ta || 0 } : {}) }); m.owe = false; write(); await readMates(true); return true; } catch (e) { console.warn('could not send the company paper', e); return false; } });
/** Under a new flag you start from nothing. Crates already opened stay counted. */
export async function signMate(p, ch) { await readMates(); const was = store.set.company, back = mates.rows.find(r => r.id === uid && partyId(r.p) === partyId(p)); store.set.company = { p, n: ch.name, c: ch.cls, l: ch.lvl, d: addDeeds(back?.d), ...(back?.w ? { w: back.w } : {}), got: was?.got || store.set.crates || 1, seen: 1, owe: true }; write(); return flushMate(ch); }
export async function signOff() { store.set.crates = Math.max(store.set.crates || 1, store.set.company?.got || 1); delete store.set.company; write(); return mateW = mateW.then(async () => { try { await db?.doc('company/' + uid).delete(); } catch (e) { console.warn('could not take the company paper down', e); } await readMates(true); }); }
// ---------- open parties: one paper per person, only while they have one ----------
export const calls = { rows: [], state: '', me: null }; let callAt = 0, callW = Promise.resolve(), calling = false;
export async function readCalls(force) {
  if (!db) { calls.state = 'off'; return calls; } if (!force && calls.state === 'on' && Date.now() - callAt < 8000) return calls; callAt = Date.now();
  try { const snap = await db.collection('open').get(); calls.rows = shownDocs(snap.docs, uid).map(d => { const v = safeCall(d.data()); return v && { ...v, id: d.id }; }).filter(Boolean); calls.me = uid; calls.state = snap.metadata?.fromCache ? 'old' : 'on'; } catch (e) { console.warn('open parties cannot be read', e); calls.state = 'fail'; }
  return calls;
}
export const callOut = v => callW = callW.then(async () => { if (!db) return false; try { await db.doc('open/' + uid).set({ ...v, at: Date.now() }); calling = true; return true; } catch (e) { console.warn('could not open the party to others', e); return false; } });
export const callOff = () => callW = callW.then(async () => { if (!db || !calling) return; try { await db.doc('open/' + uid).delete(); calling = false; } catch (e) { console.warn('could not close the party', e); } });
// ---------- coats: one paper per person, with the one they lend and whose they have had out ----------
export const coats = { rows: [], state: '', me: null, denied: false }; let coatAt = 0, coatW = Promise.resolve();
export async function readCoats(force) {
  if (!db) { coats.state = 'off'; return coats; } if (!force && coats.state === 'on' && Date.now() - coatAt < 15000) return coats; coatAt = Date.now();
  try { const snap = await db.collection('coats').get(); coats.rows = shownDocs(snap.docs, uid).map(d => ({ id: d.id, ...safeCoats(d.data()) })); coats.me = uid; coats.state = snap.metadata?.fromCache ? 'old' : 'on'; } catch (e) { console.warn('the coat rack cannot be read', e); coats.state = 'fail'; }
  return coats;
}
function coatUp(change) { return coatW = coatW.then(async () => { if (!db) return false; try { const at = db.doc('coats/' + uid), snap = await at.get(); if (snap.metadata?.fromCache) return false; const v = safeCoats(snap.exists ? snap.data() : null); change(v); await at.set(v); coats.denied = false; await readCoats(true); return true; } catch (e) { console.warn('could not hang the coat', e); coats.denied = true; return false; } }); }
export const hangCoat = r => coatUp(v => { if (r) v.v = r; else delete v.v; });
// A friend's coat has been out: one more trip, and the bosses it helped with.
export const noteCoat = (id, o, b) => coatUp(v => { const e = v.t[id] || [0, 0]; v.t[id] = [e[0] + o, e[1] + b]; });
// Trips and bosses with your coat since this was last asked on this device.
export function newCoats() { if (coats.state !== 'on') return null; const n = tollOf(coats.rows, uid), was = store.set.coat || { o: 0, b: 0 }, r = { o: Math.max(0, n.o - was.o), b: Math.max(0, n.b - was.b) }; if (n.o !== was.o || n.b !== was.b) { store.set.coat = n; write(); } return r.o || r.b ? r : null; }
// ---------- the Blue Hole's board: one line per person, for the day it says ----------
export const dips = { rows: [], state: '', me: null, denied: false }; let dipAt = 0;
export async function readDips(force) {
  if (!db) { dips.state = 'off'; return dips; } if (!force && dips.state === 'on' && Date.now() - dipAt < 15000) return dips; dipAt = Date.now();
  try { const snap = await db.collection('dives').get(); dips.rows = shownDocs(snap.docs, uid).map(d => { const v = safeDip(d.data()); return v && { ...v, id: d.id }; }).filter(Boolean); dips.me = uid; dips.state = snap.metadata?.fromCache ? 'old' : 'on'; } catch (e) { console.warn('the dive board cannot be read', e); dips.state = 'fail'; }
  return dips;
}
export async function postDip(v) { if (!db) return false; try { await db.doc('dives/' + uid).set({ k: v.k, v: v.v, d: v.d, n: v.n }); dips.denied = false; await readDips(true); return true; } catch (e) { console.warn('could not write on the dive board', e); dips.denied = true; return false; } }
// ---------- the sketchbook: a page somebody lets others fight, and how they did against other people's ----------
export const sheets = { rows: [], state: '', me: null }; let sheetAt = 0;
export async function seeSheets(force) {
  if (!db) { sheets.state = 'off'; return sheets; } if (!force && sheets.state === 'on' && Date.now() - sheetAt < 60000) return sheets; sheetAt = Date.now();
  try { const snap = await db.collection('sheets').get(); sheets.rows = shownDocs(snap.docs, uid).map(d => { const v = d.data(), b = safeBeast(v?.b), f = safeSketch({ p: [], n: 1, f: v?.f })?.f; return (b || f) && { id: d.id, b, f, n: cleanName(v.n) || 'Somebody' }; }).filter(Boolean); sheets.me = uid; sheets.state = 'on'; } catch (e) { console.warn('cannot see other pages', e); sheets.state = 'fail'; }
  return sheets;
}
export async function postSheet(v) { if (!db) return false; try { if (v) await db.doc('sheets/' + uid).set(JSON.parse(JSON.stringify(v))); else await db.doc('sheets/' + uid).delete(); return true; } catch (e) { console.warn('could not leave the page out', e); return false; } }
// ---------- Pot Luck: the lines somebody lets others meet ----------
export const pots = { rows: [], state: '', me: null }; let potAt = 0;
export async function readPots(force) {
  if (!db) { pots.state = 'off'; return pots; } if (!force && pots.state === 'on' && Date.now() - potAt < 60000) return pots; potAt = Date.now();
  try { const snap = await db.collection('pots').get(); pots.rows = shownDocs(snap.docs, uid).map(d => { const v = d.data(), l = safePots(v); return l && { id: d.id, l, n: cleanName(v.n) || 'Somebody' }; }).filter(Boolean); pots.me = uid; pots.state = 'on'; } catch (e) { console.warn('cannot see other lines', e); pots.state = 'fail'; }
  return pots;
}
export async function postPots(l, n) { if (!db) return false; try { if (l) await db.doc('pots/' + uid).set(JSON.parse(JSON.stringify({ l, n }))); else await db.doc('pots/' + uid).delete(); return true; } catch (e) { console.warn('could not leave the line out', e); return false; } }
// ---------- the Honesty Stall: one paper per person, with what they have out and what they have taken ----------
export const stall = { rows: [], state: '', me: null, denied: false, at: 0 }; let stallAt = 0, stallW = Promise.resolve();
export async function readStall(force) {
  if (!db) { stall.state = 'off'; return stall; } if (!force && stall.state === 'on' && Date.now() - stallAt < 5000) return stall; stallAt = Date.now();
  try { const snap = await db.collection('stall').get(), raw = JSON.stringify(shownDocs(snap.docs, uid).map(d => [d.id, d.data()])); if (raw !== stall.raw) { stall.raw = raw; stall.rows = JSON.parse(raw).map(([id, v]) => ({ id, ...safeStall(v) })); stall.at++; } stall.me = uid; stall.state = snap.metadata?.fromCache ? 'old' : 'on'; } catch (e) { console.warn('the stall cannot be reached', e); stall.state = 'fail'; }
  return stall;
}
// One thing at a time, always on top of what is really there. change says what came of it, or false to write nothing.
function stallUp(change) { return stallW = stallW.then(async () => { if (!db) return false; try { await readStall(true); if (stall.state !== 'on') return false; const at = db.doc('stall/' + uid), snap = await at.get(); if (snap.metadata?.fromCache) return false; const v = safeStall(snap.exists ? snap.data() : null); v.b = tidy(v.b, stall.rows); const r = change(v); if (!r) return false; if (!r.keep) { await at.set(JSON.parse(JSON.stringify(v))); stall.wrote = Date.now(); } stall.denied = false; await readStall(true); return r; } catch (e) { console.warn('could not write at the stall', e); stall.denied = true; return false; } }); }
export const putOut = (item, p, note, who) => { const { lock, ...i } = item; return stallUp(v => { if (v.l.length >= LOTS) return false; v.n = who; v.l.push(newLot(i, p, note)); return { ok: 1 }; }); };
// To have a thing is to have marked it first. A mark that took long to arrive does not count, and nobody is sure until any
// earlier mark must have arrived as well: so write, wait, look. Gone from the shelf means the owner was first and has tidied up. The owner taking a thing back does the same as anybody else.
export const settle = { write: 1500, wait: 2600, tin: 12000 };
async function claim(by, k, who) {
  const key = keyFor(by, k); let t = 0; const drop = () => stallUp(v => { delete v.b[key]; return { ok: 1 }; });
  const r = await stallUp(v => { const has = whoHas(stall.rows, key); if (!stall.rows.find(r => r.id === by)?.l.some(q => q.k === k) || has && has !== uid) return { keep: 1, gone: 1 }; if (who) v.n = who; v.b[key] ??= Date.now(); t = v.b[key]; return { ok: 1, at: Date.now() }; }); if (!r) return 'stuck'; if (r.gone) return 'gone';
  if (stall.wrote - r.at > settle.write) { await drop(); return 'stuck'; } await new Promise(f => setTimeout(f, Math.max(0, t + settle.wait - Date.now()))); await readStall(true); if (stall.state !== 'on') { await drop(); return 'stuck'; }
  if (whoHas(stall.rows, key) === uid && stall.rows.find(r => r.id === by)?.l.some(q => q.k === k)) return 'mine'; await drop(); return 'gone';
}
export const takeLot = claim;
export async function takeIn(k) { const c = await claim(uid, k); if (c !== 'mine') return c === 'gone' ? 'sold' : false; return stallUp(v => { const q = v.l.find(q => q.k === k); if (!q) return false; v.l = v.l.filter(x => x !== q); delete v.b[keyFor(uid, k)]; return q; }); }
// What has been taken from your shelf since: it comes off, and the salt is yours. Gives the things that went.
const sold = q => { const key = keyFor(uid, q.k), who = whoHas(stall.rows, key); return who && who !== uid && Date.now() - stall.rows.find(r => r.id === who).b[key] > settle.tin; };
export async function emptyTin() { let went = []; if (stall.state !== 'on' || !stall.rows.find(r => r.id === uid)?.l.some(sold)) return went; const r = await stallUp(v => { went = v.l.filter(sold); if (!went.length) return false; v.l = v.l.filter(q => !went.includes(q)); return { ok: 1 }; }); return r ? went : []; }
// ---------- yarns: one paper per person, with the stories they have on the shelf and the ones they have read ----------
export const shelved = { rows: [], state: '', me: null }; let shelfAt = 0, shelfW = Promise.resolve();
export async function seeShelf(force) {
  if (!db) { shelved.state = 'off'; return shelved; } if (!force && shelved.state === 'on' && Date.now() - shelfAt < 20000) return shelved; shelfAt = Date.now();
  try { const snap = await db.collection('yarns').get(); shelved.rows = shownDocs(snap.docs, uid).map(d => ({ id: d.id, ...safeShelf(d.data()) })); shelved.me = uid; shelved.state = 'on'; } catch (e) { console.warn('cannot see the shelf', e); shelved.state = 'fail'; }
  return shelved;
}
export function writeShelf(change) { return shelfW = shelfW.then(async () => { if (!db) return false; try { const at = db.doc('yarns/' + uid), snap = await at.get(); if (snap.metadata?.fromCache) return false; const v = safeShelf(snap.exists ? snap.data() : null); change(v); await at.set(JSON.parse(JSON.stringify(v))); await seeShelf(true); return true; } catch (e) { console.warn('could not write on the shelf', e); return false; } }); }
// ---------- people you would rather not hear from ----------
export function hidChanged(back) {
  store.set.hid = hid.list; saveSettings(); const all = [chalk, hull, cellars, rack, calls, coats, dips, sheets, pots, shelved]; for (const o of all) if (Array.isArray(o.rows)) o.rows = o.rows.filter(r => !isHid(r.id)); stall.raw = null; if (Array.isArray(stall.rows)) stall.rows = stall.rows.filter(r => !isHid(r.id));
  if (back) for (const o of [...all, stall]) if (o.state === 'on') o.state = 'old'; // so that the next look fetches them again
}
