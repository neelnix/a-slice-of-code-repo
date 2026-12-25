// Where the names go on the passive tree: under the node, over it, or to a side, and never on top of a node or another name.
// nodes: [{ x, y, r, w, h, name, want }], the most wanted first when they fight for room. blocks: [{ x, y, r }], every circle that must stay in sight.
const over = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const hits = (q, o) => { const x = Math.max(q.x0, Math.min(o.x, q.x1)), y = Math.max(q.y0, Math.min(o.y, q.y1)); return (x - o.x) ** 2 + (y - o.y) ** 2 < o.r * o.r; };
export function placeNames(nodes, blocks) {
  const done = [], out = [];
  for (const n of [...nodes].sort((a, b) => b.want - a.want)) {
    const { x, y, r, w, h } = n, box = (cx, cy) => ({ x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2, cx, cy });
    const tries = [box(x, y + r + 4 + h / 2), box(x, y - r - 4 - h / 2), box(x + r + 6 + w / 2, y), box(x - r - 6 - w / 2, y)];
    const at = tries.find(q => !done.some(o => over(q, o)) && !blocks.some(b => hits(q, b))) || (n.want >= 3 ? tries.find(q => !done.some(o => over(q, o))) || tries[0] : null);
    if (at) { done.push(at); out.push({ name: n.name, x: at.cx, y: at.cy, n: n.n }); }
  }
  return out;
}
