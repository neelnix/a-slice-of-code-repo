// The chart table: bend the Soundings toward what you like. One mark for each tier you open past the first, fourteen
// at most, and twenty-five places to put them. Marks with a letter change the place itself, and the letter travels in its
// id, so friends who come along stand in the same Sounding. The rest are yours alone.
export const CHART_MAX = 14;
export const CHART = [
  { id: 'hoards', name: 'Hoards', icon: 'keg', marks: [
    { id: 'more', z: 'A', name: 'Sunk cargo', text: 'Two more chests in every Sounding.' },
    { id: 'fat', name: 'Still sealed', text: 'Chests there hold about twice as much.' },
    { id: 'curse', z: 'B', name: 'Finders, weepers', text: 'Three chests are cursed, and broken curses pay one more share.' },
    { id: 'dice', name: 'Bottom drawer', text: 'One chest in six holds a unique.' },
    { id: 'vault', z: 'V', name: 'The strongroom', text: 'The big chest is guarded by four rare monsters. Kill them all and it holds two uniques.' }] },
  { id: 'hunts', name: 'Hunts', icon: 'harpoon', marks: [
    { id: 'rares', z: 'R', name: 'Big game', text: 'Half as many rare monsters again.' },
    { id: 'track', name: 'Spoor', text: 'Rare monsters show on your map from the start.' },
    { id: 'spoils', name: 'Skinning knife', text: 'Rare monsters drop a second share.' },
    { id: 'teeth', name: 'Dentistry', text: 'One rare monster in thirty leaves a black tooth.' },
    { id: 'rival', z: 'N', name: 'The rival', text: 'A nameless captain is down there too, much tougher than a rare monster. A sure unique.' }] },
  { id: 'strangers', name: 'Strangers', icon: 'hang', marks: [
    { id: 'sing', z: 'S', name: 'Good ears', text: 'There are always singing stones.' },
    { id: 'nib', z: 'P', name: 'Regular customer', text: 'Nib is always there, with his boat.' },
    { id: 'long', name: 'Slow blessings', text: 'Shrines last twice as long for you.' },
    { id: 'maps', name: 'The other half', text: 'Bosses there always carry a torn map if you have none.' },
    { id: 'shrines', z: 'G', name: 'Holy ground', text: 'Five shrines, one of each.' }] },
  { id: 'deeps', name: 'Deeps', icon: 'maelstrom', marks: [
    { id: 'spare', name: 'Second helping', text: 'Bosses there drop half as much again.' },
    { id: 'tooth', name: 'Loose teeth', text: 'Bosses leave black teeth twice as often.' },
    { id: 'deeper', z: 'D', name: 'Heavier water', text: 'Everything is two levels higher, and so is what it drops.' },
    { id: 'skip', name: 'Free fall', text: 'Beating your deepest tier opens two more, not one.' },
    { id: 'twin', z: 'T', name: 'Two crowns', text: 'A second boss comes when the first is half dead. It pays in full.' }] },
  { id: 'water', name: 'Old Water', icon: 'tide', marks: [
    { id: 'damp', z: 'W', name: 'Rising damp', text: 'There is always a puddle that moves.' },
    { id: 'under', z: 'U', name: 'Undertow', text: 'What you send home holds the sea open for a third longer.' },
    { id: 'candle', z: 'C', name: 'Candle money', text: 'There are always three rings of candles.' },
    { id: 'kind', name: 'Kind words', text: 'The dead leave you half as many regards again.' },
    { id: 'wax', name: 'Salt and wax', text: 'What stayed down there always drops a unique, and there is always one on the cloth.' }] },
];
const ALL = CHART.flatMap(b => b.marks);
export const chartPoints = ch => Math.max(0, Math.min(CHART_MAX, (ch.deep || 0) - 1));
export const chartLeft = ch => chartPoints(ch) - ch.chart.length;
export function canMark(ch, id) { const b = CHART.find(b => b.marks.some(m => m.id === id)); if (!b || ch.chart.includes(id) || chartLeft(ch) < 1) return false; const i = b.marks.findIndex(m => m.id === id); return !i || ch.chart.includes(b.marks[i - 1].id); }
export function mark(ch, id) { if (!canMark(ch, id)) return false; ch.chart.push(id); return true; }
// Anything can be in a save, so marks are put back one at a time by the rules.
export function safeChart(v, deep) { const ch = { deep, chart: [] }, want = new Set(Array.isArray(v) ? v : []); for (const b of CHART) for (const m of b.marks) if (want.has(m.id)) mark(ch, m.id); return ch.chart; }
export const chartLetters = ch => ALL.filter(m => m.z && ch.chart.includes(m.id)).map(m => m.z).sort().join('');
export const charted = (w, id) => !!w.zone.def.deep && w.ch.chart.includes(id);
export const LETTERS = ALL.filter(m => m.z).map(m => m.z).join('');
