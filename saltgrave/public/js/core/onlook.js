// Out of a fight that allows one life, with friends still in it: you look on from beside one of them, and may change to another.
const GAP = 1.5;
export const canOnlook = w => !!(w?.me.dead && (w.giant || w.sketch || w.villain && !w.villain.mine) && !w.scratch);
/** Who may be watched, always in the same order. The one playing the boss is on the other side, but worth watching too, last. */
export function standing(w) { const d = w.villain?.driver, l = w.inZone().filter(p => p.fresh && !p.dead && p.id !== d).sort((a, b) => a.id < b.id ? -1 : 1); return l; }
/** Called every picture. Gives the one being watched, or null. */
export function onlook(w, dt) {
  if (!canOnlook(w)) { w.eye = null; return null; } const e = w.eye ||= { t: 0, id: '', lost: 0 }; e.t += dt; if (e.t < GAP) return null; const l = standing(w); if (!l.length) { e.id = ''; return null; }
  let p = l.find(p => p.id === e.id); if (!p) { e.lost += dt; if (e.id && e.lost < .9) return w.peers.get(e.id) || null; /* a moment with whoever has just gone down */ p = l.reduce((a, b) => Math.hypot(a.x - w.me.x, a.y - w.me.y) <= Math.hypot(b.x - w.me.x, b.y - w.me.y) ? a : b); e.id = p.id; } e.lost = 0; e.many = l.length; return p;
}
export function nextEye(w) { const e = w.eye, l = standing(w); if (!e || l.length < 2) return null; const p = l[(l.findIndex(p => p.id === e.id) + 1) % l.length]; e.id = p.id; e.lost = 0; return p; }
// Shouting from the side: a little life and mana for whoever you are watching.
export const CHEERS = ['Come on!', 'Behind you!', 'You can do it!', 'Hit it again!', 'Mind your feet!', 'Nearly there!'], REST = 6, GIVES = .06;
export function cheer(w) { const e = w.eye, p = e && standing(w).find(p => p.id === e.id); if (!canOnlook(w) || !p || w.time < (e.next || 0)) return false; e.next = w.time + REST; const i = Math.random() * CHEERS.length | 0; w.send(['ey', p.id, i]); w.bubble(w.id, CHEERS[i]); w.fx.push({ t: 'ring', x: p.x, y: p.y, r: 1.2, el: 'phys' }); return true; }
/** Somebody who is out has shouted. Believed only from somebody lying down, and no oftener than they could. */
export function heardCheer(w, p, m) {
  if (!p.dead || !(w.giant || w.sketch || w.villain) || !Number.isInteger(m[2]) || !CHEERS[m[2]] || w.time < (p.shout || 0)) return false; p.shout = w.time + REST - 1; w.bubble(p.id, CHEERS[m[2]]); const me = w.me; if (m[1] !== w.id || me.dead || w.villain?.mine) return false;
  me.life = Math.min(w.st.maxLife, me.life + w.st.maxLife * GIVES); me.mana = Math.min(w.st.maxMana, me.mana + w.st.maxMana * .15); w.fx.push({ t: 'ring', x: me.x, y: me.y, r: 1.4, el: 'cold' }, { t: 'sfx', k: 'ping' }); return true;
}
