import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
// The pages in ui/ keep things on the shared ui, world and game objects. One of them once wrote over a method of the same name, and the bag stopped opening.
const dir = new URL('../public/js/', import.meta.url), read = f => fs.readFileSync(new URL(f, dir), 'utf8'), all = [...['core', 'ui', 'render', 'net'].flatMap(d => fs.readdirSync(new URL(d + '/', dir)).map(f => `${d}/${f}`)), 'main.js', 'save.js'];
const methods = (src, cls) => { const at = src.indexOf(`class ${cls}`), out = new Set(); assert.ok(at >= 0, cls); for (const line of src.slice(at).split('\n').slice(1)) { if (/^}/.test(line)) break; const m = line.match(/^ {2}(?:async |get |set )*([a-zA-Z_]\w*)\(.*\{/); if (m) out.add(m[1]); } assert.ok(out.size > 20, `${cls} ${out.size}`); return out; };
test('nobody writes over a method of the menu, the world, the renderer or the game', () => {
  const ui = methods(read('ui/ui.js'), 'GameUI'), world = methods(read('core/world.js'), 'World'), r = methods(read('render/renderer.js'), 'Renderer'), bad = [], look = (f, src, name, set) => { for (const m of src.matchAll(new RegExp(`(?<![\\w.])${name}\\.([a-zA-Z_]\\w*)\\s*(?:=(?![=>])|\\|\\|=|\\?\\?=|\\+\\+|--|[-+*]=)`, 'g'))) if (set.has(m[1])) bad.push(`${f}: ${name}.${m[1]}`); };
  for (const f of all) { const src = read(f); look(f, src, 'ui', ui); look(f, src, 'w', world); look(f, src, 'world', world); if (f === 'ui/ui.js') look(f, src, 'this', ui); if (f === 'core/world.js') look(f, src, 'this', world); if (f === 'render/renderer.js') look(f, src, 'this', r); } assert.deepEqual(bad, []);
});
// The button that takes you to a friend and the one that joins two finds were both called "join" for a day, and only the first of the two was ever heard.
test('no two buttons share a name, and every button does something', () => {
  const src = read('ui/ui.js'), heads = [...src.matchAll(/(?:^ {4}|[;}] )if \(k === '(\w+)'\)/gm)].map(m => m[1]), seen = new Set(), twice = heads.filter(k => seen.size === seen.add(k).size); assert.deepEqual([...new Set(twice)].filter(k => k !== 'take'), []); assert.ok(seen.size > 60, `${seen.size}`);
  const html = fs.readFileSync(new URL('../index.html', dir), 'utf8'), code = all.map(read).join('\n'), names = new Set([...(code + html).matchAll(/data-do="(\w+)"/g)].map(m => m[1])), deaf = [...names].filter(k => !code.includes(`'${k}'`) && !new RegExp(`${k.slice(0, 3)}\\w*'\\)`).test(code)); assert.ok(names.size > 100); assert.deepEqual(deaf, []);
});
