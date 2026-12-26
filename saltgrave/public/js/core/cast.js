// Everybody who was in it, in the order they tried to stop you, and what became of them. Shown once the last chapter is over.
import { CLASSES, MONSTERS } from './data.js';
const RED = [
  [['pinch', 'morrow', 'bishop'], 'Old Pinch has a new shell. The Captain is on time. The Bishop found the ninth verse. It was under the eighth.'],
  [['gaoler', 'crucible', 'fathom'], 'The Gaoler took up gardening. Crucible Prime makes kettles. Mother Fathom has somebody in on Thursdays.'],
  [['anglermother', 'saint', 'returning'], 'The Anglermother still leaves a light on. The Saint is in one piece, mostly. The sea came back, and wiped its feet.'],
  [['halloran', 'tidewinder', 'moon'], 'Halloran put the plug back. The Tidewinder is wound. The Moon would like it known she was only passing.'],
  [['quartermaster', 'postmistress', 'farkeeper'], 'Everything floats. Everything is delivered. And on the other quay, somebody waves at six.'],
  [['bellow', 'beekeeper', 'longwinter'], 'Grandfather Bellow sat down. The Beekeeper sent a jar. The Long Winter was only a small one, and has grown.'],
  [['punch', 'nightman', 'august'], 'That is the way to do it, says Mr. Punch. The Grand is fully booked. It is, at last, September.'],
  [['ninefourty', 'asker', 'halfknown'], 'The 9.40 left at 9.41. The Owl knows who, now. And somebody was remembered after all, on the stairs.'],
  [['surveyor', 'margin', 'drawing'], 'The Surveyor has rubbed a bit out. The Beast has come in from the margin. Nobody has put the pencil down.'],
  [['lostclerk', 'undersheet', 'gotaway'], 'It has all been claimed. It was a chair. And the one that got away was exactly as big as he said.'],
  [['seawall', 'lastout', 'thepull'], 'The Harbour Wall is holding. The Last One Out got the light. The Undertow let go.'],
];
const FOLK = [['keeper', 'trader', 'builder'], ['pell', 'anse', 'tam'], ['corrie', 'ness', 'dot'], ['law', 'inn', 'past']], SAID = ['Wick, who kept the lamp. Odile, who kept the accounts. Marn, who kept everything else.', 'Pell, first back. Sister Anse, who counted everybody. Tam, aged seven, who is very nearly eight.', 'Corrie, home. Ness, down from the orchard. Dot, who had the tea van, and still has the kettle.'];
const EXTRAS = ['crab', 'deckhand', 'gull', 'crab', 'urchin', 'crab'];
export const PAGE = 6.4;
/** npcs: whoever is standing about at the harbour, for their names and faces. Each page: who is on, and what is said. */
export function castOf(ch, npcs = []) {
  const who = k => npcs.find(n => n.k === k || n.k === 'folk' && n.name?.toLowerCase().replace('sister ', '').startsWith(k)), short = n => n.name.split(',')[0], n = ch.deaths || 0, l = [{ say: 'That was Saltgrave. Here is everybody who was in it.', on: [] }];
  for (const [on, say] of RED) l.push({ say, on: on.map(k => ({ mob: k, name: MONSTERS[k].name.replace(', Who Pulled the Plug', '') })) });
  FOLK.forEach((ks, i) => { const on = ks.map(who).filter(q => q?.look).map(q => ({ look: q.look, name: short(q), as: q.name })); if (on.length) l.push({ on, say: SAID[i] || `Constable Tench has no further questions. Mrs. Cuttle has rooms.${on.length > 2 ? ` And ${on[2].name}, who knew you before.` : ''}` }); });
  l.push({ say: 'With thanks to every crab. There were a great many crabs.', on: EXTRAS.map(k => ({ mob: k, name: '' })), small: true });
  l.push({ me: true, on: [{ me: true, name: ch.name }], say: `And ${ch.name}, the ${CLASSES[ch.cls].name}. Level ${ch.lvl}. ${ch.kills ? `${ch.kills.toLocaleString('en')} creatures. ` : ''}${n ? `Went under ${n === 1 ? 'once' : `${n.toLocaleString('en')} times`}, and got up again every time.` : 'Never once went under, and does not mention it.'}` });
  l.push({ say: 'The tide is at six. Come down and have a look.', on: [], last: true }); return l;
}
