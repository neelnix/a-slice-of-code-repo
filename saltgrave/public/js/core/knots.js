// Knots: three runes that belong together, on one skill, tie a knot, and a knot does something none of the three does alone.
// Any order will do. Nobody is told which belong together: the Logbook has a riddle for each, and the skills page says when two ends are right.
import { RUNES, SKILLS, RUNE_SLOT_LEVELS } from './data.js';
import { runeFits, runeSlots } from './stats.js';
// st goes into the sums like a rune does. kn is what `tied`, `hauled` and `cleated` below look for while you fight.
export const KNOTS = {
  reef: { name: 'Reef knot', of: ['ember', 'rime', 'static'], kn: { all: 30 }, text: 'Three hits in ten burn, chill and shock all at once.', hint: 'Hot, cold and the thing that goes through your fillings.', w: [3, 2, 5] },
  bowline: { name: 'Bowline', of: ['leeching', 'thrift', 'cull'], kn: { heal: 2.5, mana: 4 }, text: 'Whatever it kills gives you a little life and mana back.', hint: 'It drinks, it saves, and it finishes what is on its plate.', w: [2, 3, 7] },
  clove: { name: 'Clove hitch', of: ['gale', 'quicken', 'thrift'], st: { cdr: 22, speed: 14 }, text: 'Ready again a good deal sooner, and quicker to use.', hint: 'In a hurry, ready early, and never pays full price.', w: [3, 4, 7] },
  fist: { name: 'Monkey\'s fist', of: ['brute', 'keen', 'cull'], st: { critMult: 25 }, kn: { finish: 14 }, text: 'Critical strikes hit harder, and finish anything ordinary that is nearly dead.', hint: 'Heavy, sharp, and not kind to the wounded.', w: [5, 4, 7] },
  sheep: { name: 'Sheepshank', of: ['gale', 'brute', 'quicken'], kn: { row: 5 }, text: 'Each use soon after the last is 5% stronger, up to 30%.', hint: 'Something quick, something heavy, something that cannot wait. Do not stop.', w: [4, 3, 9] },
  bend: { name: 'Fisherman\'s bend', of: ['volley', 'spike', 'gale'], kn: { far: 45 }, text: 'Hits up to 45% harder the further off it lands.', hint: 'More of them, right through, on the wind.', w: [3, 5, 7] },
  eight: { name: 'Figure of eight', of: ['echo', 'gale', 'keen'], kn: { nth: 8 }, text: 'Every eighth use is three times as strong.', hint: 'Say it twice, say it fast, say it sharply, and count.', w: [1, 2, 3] },
  turk: { name: 'Turk\'s head', of: ['reach', 'undertow', 'brute'], kn: { crowd: 8 }, text: '8% more damage for everything within reach of you, up to 48%.', hint: 'Wide arms that pull people in, and what waits in the middle.', w: [5, 6, 11] },
  paw: { name: 'Cat\'s paw', of: ['leeching', 'gale', 'keen'], kn: { claw: 1.2 }, text: 'Every critical strike gives back a little life and ward.', hint: 'Thirsty, quick on its feet, and all claws.', w: [4, 5, 7] },
  granny: { name: 'Granny knot', of: ['contagion', 'brute', 'patience'], kn: { wild: 1 }, text: 'Not to be trusted: one use in six is half as strong, another one in six three times.', hint: 'She waited, she was not well, and then she hit somebody.', w: [2, 5, 9] },
  lover: { name: 'True lover\'s knot', of: ['leeching', 'rime', 'patience'], kn: { mates: 26 }, text: '26% more damage while anybody on your side is close by.', hint: 'Cold hands, a warm drink, and somebody worth waiting for.', w: [3, 4, 5] },
  slip: { name: 'Slip knot', of: ['quicken', 'keen', 'static'], kn: { slip: 60 }, text: '60% more damage for two seconds after you dash.', hint: 'Early, sharp, and it makes your hair stand up. Then it is gone.', w: [2, 3, 11] },
  bear: { name: 'Constrictor', of: ['rime', 'keen', 'brute'], kn: { cold: 30 }, text: '30% more damage to anything chilled.', hint: 'It gets cold first. Then it gets hard, and then it gets pointed.', w: [4, 7, 9] },
  roll: { name: 'Rolling hitch', of: ['gale', 'leeching', 'thrift'], kn: { move: 24 }, text: '24% more damage while you are on the move.', hint: 'Travels light, travels fast, drinks on the way.', w: [5, 7, 8] },
  anchor: { name: 'Anchor hitch', of: ['brute', 'thrift', 'patience'], kn: { still: 34 }, text: '34% more damage once you have stood still for a second.', hint: 'Heavy, cheap, and in no hurry whatever.', w: [3, 7, 8] },
  hunter: { name: 'Hunter\'s bend', of: ['seeking', 'keen', 'gale'], kn: { full: 60 }, text: '60% more damage to anything that has hardly been touched.', hint: 'It knows where they are, it is fast, and it only needs the once.', w: [5, 6, 7] },
  lark: { name: 'Lark\'s head', of: ['static', 'contagion', 'gale'], kn: { spark: 70 }, text: 'What it kills lets go a spark at the two nearest.', hint: 'A quick little cough, and everybody\'s hair stands on end.', w: [3, 8, 11] },
  splice: { name: 'Eye splice', of: ['forking', 'spike', 'keen'], st: { moreDmg: 20, crit: 40 }, text: '20% more damage, and critical strikes come more often.', hint: 'One goes in, two come out, and both of them mean it.', w: [4, 5, 11] },
  marlin: { name: 'Marlinspike hitch', of: ['brute', 'cull', 'patience'], kn: { big: 30 }, text: '30% more damage to bosses and rare creatures.', hint: 'For the big ones. Wait, wait, hit it, hit it again when it is down.', w: [6, 7, 11] },
  stopper: { name: 'Stopper knot', of: ['reach', 'embers', 'leeching'], kn: { ward: 6 }, text: 'Whatever it kills gives you ward back.', hint: 'Wide, warm underfoot, and good for you.', w: [2, 7, 9] },
  bell: { name: 'Bell rope', of: ['refrain', 'quicken', 'thrift'], kn: { spry: 14 }, text: 'You are 14% quicker on your feet for as long as it lasts.', hint: 'Goes on longer, comes round sooner, costs next to nothing.', w: [5, 8, 9] },
  cow: { name: 'Cow hitch', of: ['wake', 'quicken', 'gale'], kn: { back: 1 }, text: 'Everything you kill, with whatever you like, brings it back a second sooner.', hint: 'Cold where you were, cold where you are, and off again.', w: [3, 7, 10] },
  carrick: { name: 'Carrick bend', of: ['mirror', 'volley', 'brute'], kn: { crowd: 7 }, text: '7% more damage for everything within reach of you, up to 42%.', hint: 'In front, behind, a great many, and heavily.', w: [7, 8, 9] },
  mast: { name: 'Lamp hitch', of: ['leash', 'quicken', 'ember'], st: { moreDmg: 24, cdr: 15 }, text: '24% more damage, and ready again sooner.', hint: 'It comes when you call, it comes early, and it is warm.', w: [4, 9, 11] },
  zeppelin: { name: 'Zeppelin bend', of: ['homeward', 'spike', 'keen'], kn: { home: 60 }, text: 'Shots hit 60% harder on the way back.', hint: 'It goes a long way through, has a think, and comes home sharper.', w: [2, 5, 11] },
  packer: { name: 'Packer\'s knot', of: ['standin', 'gale', 'thrift'], kn: { more: 1 }, text: 'Room for a third stand-in.', hint: 'Somebody to do it for you, fast, and for hardly any money.', w: [3, 5, 11] },
  trucker: { name: 'Trucker\'s hitch', of: ['tripwire', 'brute', 'quicken'], kn: { twice: 1 }, text: 'Every tripwire goes off twice.', hint: 'Watch your step. It is heavy, and it was ready before you were.', w: [5, 6, 13] },
  surgeon: { name: 'Surgeon\'s loop', of: ['round', 'quicken', 'gale'], kn: { often: 1 }, text: 'Every third use sets off the next skill, not every fourth.', hint: 'One starts, the next joins in, early and fast.', w: [3, 7, 13] },
  diamond: { name: 'Diamond knot', of: ['skipping', 'static', 'reach'], kn: { hops: 1 }, text: 'Every hit skips on twice.', hint: 'Flat, thrown wide, and it crackles where it touches.', w: [4, 7, 13] },
  turns: { name: 'Round turn', of: ['carousel', 'volley', 'rime'], kn: { shield: 1 }, text: 'Shots going round you knock enemy shots out of the air.', hint: 'Many, cold, and always coming round again.', w: [5, 8, 13] },
};
export const KNOT_IDS = Object.keys(KNOTS), KNOT_LEVEL = RUNE_SLOT_LEVELS[2];
const KEY = new Map(KNOT_IDS.map(k => [[...KNOTS[k].of].sort().join(), k]));
export const knotOf = runes => runes.length === 3 ? KEY.get([...runes].sort().join()) || null : null;
// The runes that count on a skill just now, and the knot they make.
export const runesOn = (ch, sid) => (ch.sockets?.[sid] || []).slice(0, runeSlots(ch.lvl)).filter(r => r && ch.runes[r] && RUNES[r] && runeFits(r, sid));
export const knotOn = (ch, sid) => knotOf(runesOn(ch, sid));
export const canTie = (k, sid) => KNOTS[k].of.every(r => runeFits(r, sid));
// Two of three in place, for something that could be tied here: which knots want one more end. Only ever says how many, not which rune.
export const halfTied = (ch, sid) => { const on = runesOn(ch, sid); return on.length < 2 ? [] : KNOT_IDS.filter(k => canTie(k, sid) && !(ch.knots || []).includes(k) && KNOTS[k].of.filter(r => on.includes(r)).length === 2); };
export const safeKnots = v => { const l = Array.isArray(v) ? KNOT_IDS.filter(k => v.includes(k)) : []; return l.length ? l : undefined; };
// Anything tied that is not in the book yet goes in. Returns the new ones.
export function tieNew(ch) { const out = []; if (ch.lvl < KNOT_LEVEL) return out; for (const sid in ch.sockets) { if (!SKILLS[sid]) continue; const k = knotOn(ch, sid); if (k && !(ch.knots ||= []).includes(k)) { ch.knots.push(k); out.push(k); } } if (ch.knots && !ch.knots.length) delete ch.knots; return out; }
const by = (n, k) => k === 1 ? n : { ...n, total: n.total * k, dmg: Object.fromEntries(Object.entries(n.dmg).map(([e, v]) => [e, v * k])) };
// As a skill goes off.
export function tied(w, n) {
  const q = n.kn; if (!q || !n.total && !q.spry) return n; const m = w.me, s = (w.kn ||= {})[n.id] ||= { n: 0, row: 0, at: -9 }; let k = 1; s.n++;
  if (q.row) { s.row = w.time - s.at < Math.max(1.6, n.time + n.cd + .8) ? Math.min(6, s.row + 1) : 0; s.at = w.time; k *= 1 + q.row * s.row / 100; }
  if (q.nth && s.n % q.nth === 0) { k *= 3; w.fx.push({ t: 'ring', x: m.x, y: m.y, r: 1.6, el: n.el, heavy: true }, { t: 'word', x: m.x, y: m.y, v: 'Eight!', el: n.el }, { t: 'sfx', k: 'toll2' }); }
  if (q.wild) { const r = Math.random(); if (r < 1 / 6) k *= .5; else if (r > 5 / 6) { k *= 3; w.fx.push({ t: 'ring', x: m.x, y: m.y, r: 1.4, el: n.el, heavy: true }); } }
  if (q.slip && w.time - (w.dashedAt ?? -9) < 2) k *= 1 + q.slip / 100;
  if (q.still && m.still > 1) k *= 1 + q.still / 100;
  if (q.move && m.moving) k *= 1 + q.move / 100;
  if (q.crowd) k *= 1 + q.crowd * Math.min(6, w.near(m.x, m.y, 4.2).filter(o => o.awake || o.straw).length) / 100;
  if (q.mates && (w.mate?.up && Math.hypot(w.mate.x - m.x, w.mate.y - m.y) < 8 || w.minions.length || w.within(m.x, m.y, 8) > 1)) k *= 1 + q.mates / 100;
  if (q.spry && n.sk.buff) w.buff({ id: 'bellrope', dur: n.sk.buff.dur * 1.67, stats: { move: q.spry } });
  return by(n, k);
}
// As a hit lands: how much harder, and what a critical strike does besides.
export function hauled(w, m, n, crit) {
  const q = n.kn; let k = 1; if (q.far) k += q.far / 100 * Math.min(1, Math.hypot(m.x - w.me.x, m.y - w.me.y) / 8); if (q.cold && m.chill > 0) k += q.cold / 100; if (q.full && m.hp > .85) k += q.full / 100; if (q.big && (m.def.boss || m.rar === 2)) k += q.big / 100;
  if (crit && q.claw && w.me.life > 0 && w.time - (w.clawT ?? -9) > .2) { w.clawT = w.time; const st = w.st, s = w.me; s.life = Math.min(st.maxLife, s.life + st.maxLife * q.claw / 100); s.ward = Math.min(st.maxWard, s.ward + st.maxWard * q.claw / 100); }
  return k;
}
// As something you killed goes down. m.sid is the skill that did it.
export function cleated(w, m) {
  const me = w.me, st = w.st; if (me.dead) return; for (const sid of w.body.bar) if (sid && me.cds[sid] > 0 && w.num(sid).kn?.back) me.cds[sid] = Math.max(0, me.cds[sid] - 1);
  if (!m.sid || !SKILLS[m.sid]) return; const n = w.num(m.sid), q = n.kn; if (!q) return;
  if (q.heal) { me.life = Math.min(st.maxLife, me.life + st.maxLife * q.heal / 100); me.mana = Math.min(st.maxMana, me.mana + st.maxMana * q.mana / 100); }
  if (q.ward) me.ward = Math.min(st.maxWard, me.ward + st.maxWard * q.ward / 100);
  if (q.spark && n.total) { const x = m.x, y = m.y, v = n.total * q.spark / 100; w.after(.1, () => { const l = w.near(x, y, 5).filter(o => o !== m && !o.duel).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, 2); for (const o of l) { w.fx.push({ t: 'bolt', pts: [[x, y], [o.x, o.y]], el: 'storm' }); w.hit(o, { dmg: { phys: 0, fire: 0, cold: 0, storm: v }, total: v, crit: 0, critMult: 1, el: 'storm', ailment: 0, bare: true }); } }); }
}
