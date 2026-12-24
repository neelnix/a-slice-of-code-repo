// What drowned you: the last few seconds of blows, added up, and one thing that would have helped.
import { MONSTERS } from './data.js';
const KEEP = 60, SPAN = 6, FEEL = { fire: ['fire', 'rFire'], cold: ['cold', 'rCold'], storm: ['storm', 'rStorm'] };
export const whoDid = by => by === 'sky' ? 'Lightning' : by && Object.hasOwn(MONSTERS, by) ? MONSTERS[by].name : 'The place itself';
export function blow(w, v, el) { const l = w.blows ||= []; l.push({ t: w.time, v, el, by: w.src || null }); if (l.length > KEEP) l.splice(0, l.length - KEEP); }
export function recap(w) {
  const l = (w.blows || []).filter(b => w.time - b.t <= SPAN), all = l.reduce((n, b) => n + b.v, 0), by = new Map(); if (!(all > 0)) return null;
  for (const b of l) { const name = whoDid(b.by), k = `${name}/${b.el}`, r = by.get(k) || { name, el: b.el, v: 0, n: 0, top: 0 }; r.v += b.v; r.n++; r.top = Math.max(r.top, b.v); by.set(k, r); }
  const list = [...by.values()].sort((a, b) => b.v - a.v), first = l[0].t, last = l.at(-1).t; return { list: list.slice(0, 4), more: Math.max(0, list.length - 4), all: Math.round(all), secs: Math.max(1, Math.round(last - first)), tip: tip(w, l, all) };
}
function tip(w, l, all) {
  const s = w.st, of = {}; for (const b of l) of[b.el] = (of[b.el] || 0) + b.v; const el = Object.keys(FEEL).filter(k => of[k] > all * .45 && s[FEEL[k][1]] < 45).sort((a, b) => of[b] - of[a])[0], top = Math.max(...l.map(b => b.v)), red = Math.floor(w.me.flask?.[0] ?? 0);
  if (red >= 1) return `You still had ${red === 1 ? 'a red flask' : `${red} red flasks`}.`;
  if (el) return `Most of it was ${FEEL[el][0]}, and you turn away only ${Math.max(0, Math.round(s[FEEL[el][1]]))}% of that. Rings, belts and boots help, up to 75%.`;
  if (top > s.maxLife * .4) return 'One blow did most of it. Those are always drawn on the floor first: step out, or dash through.';
  if ((of.phys || 0) > all * .6 && s.armourT < 60 + w.ch.lvl * 18 && s.evasionT < 60 + w.ch.lvl * 18) return 'Mostly plain blows. Armour takes some off each one, evasion makes some miss.';
  if (l.length > 9) return 'A lot of small bites. Keep moving, and fight where only a few can reach you.'; return '';
}
