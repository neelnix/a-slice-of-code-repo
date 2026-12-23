// Characters live in this browser, and also in the page's own private storage when it is available.
import { loadCharacter } from './core/character.js';
const KEY = 'saltgrave.v1'; let db = null, uid = null, timer = {}; export const store = { chars: [], stash: [], at: 0, set: { sound: true, vol: .5, music: .6, picture: 'auto', big: false, strong: false, calm: false } }; export let cloud = 'local';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* private mode: the cloud copy still works */ } };
export function loadLocal() { const r = read(); store.chars = (r.chars || []).map(loadCharacter).filter(Boolean); store.stash = r.stash || []; store.at = r.at || 0; Object.assign(store.set, r.set); }
export async function loadCloud() {
  try { const c = window.claude; if (!c?.use) return false; const [d, u] = await Promise.all([c.use('db'), c.use('user')]); if (!d || !u) return false; uid = await u.id(); if (!uid) return false; db = d;
    const snap = await db.collection('data/users/' + uid).get(); for (const doc of snap.docs) { const v = doc.data(); if (!v?.json) continue; let o; try { o = JSON.parse(v.json); } catch { continue; } if (v.kind === 'stash') { if ((v.at || 0) > store.at) { store.stash = o; store.at = v.at; } continue; } if (v.gone) { store.chars = store.chars.filter(x => x.id !== o.id); continue; } const ch = loadCharacter(o); if (!ch) continue; const i = store.chars.findIndex(x => x.id === ch.id); if (i < 0) store.chars.push(ch); else if ((v.at || 0) > (store.chars[i].at || 0)) store.chars[i] = ch; }
    cloud = 'cloud'; write(); return true; } catch (e) { console.warn('cloud save unavailable', e); return false; }
}
const push = (id, v) => { if (!db) return; clearTimeout(timer[id]); timer[id] = setTimeout(() => db.doc(`data/users/${uid}/${id}`).set(v).catch(e => console.warn('cloud save failed', e)), 400); };
export function save(ch, up = true) { ch.at = Date.now(); const i = store.chars.findIndex(c => c.id === ch.id); if (i < 0) store.chars.push(ch); else store.chars[i] = ch; write(); if (up) push(ch.id, { json: JSON.stringify(ch), at: ch.at }); }
export function saveStash() { store.at = Date.now(); write(); push('stash', { kind: 'stash', json: JSON.stringify(store.stash), at: store.at }); }
export function remove(ch) { store.chars = store.chars.filter(c => c.id !== ch.id); write(); push(ch.id, { json: JSON.stringify({ id: ch.id }), gone: true, at: Date.now() }); }
export const saveSettings = write;
