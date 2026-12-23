// Writes the list of files the page asks for all at once, so a phone does not find them one behind the other: node tools/preload.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const root = new URL('../public/', import.meta.url), walk = d => readdirSync(new URL(d, root), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + e.name + '/') : e.name.endsWith('.js') ? [d + e.name] : []);
export const wanted = () => { // only what the page really loads
  const all = new Set(walk('js/')), seen = new Set(), go = f => { if (seen.has(f)) return; seen.add(f); for (const m of readFileSync(new URL(f, root), 'utf8').matchAll(/(?:^|\n|;)\s*(?:import|export)\s[^;'"]*?from\s*['"](\.[^'"]+)['"]|import\s*['"](\.[^'"]+)['"]/g)) { const t = new URL(m[1] || m[2], new URL(f, root)).href.slice(root.href.length); if (all.has(t)) go(t); } }; go('js/main.js'); return [...seen].sort();
};
export const listed = html => [...html.matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].map(m => m[1]).sort();
if (process.argv[1]?.endsWith('preload.mjs')) { const p = new URL('index.html', root), h = readFileSync(p, 'utf8').replace(/<!-- files -->[\s\S]*?<!-- \/files -->\n/, ''), at = h.indexOf('</head>'); writeFileSync(p, `${h.slice(0, at)}<!-- files -->\n${wanted().map(f => `<link rel="modulepreload" href="${f}">`).join('\n')}\n<!-- /files -->\n${h.slice(at)}`); console.log(wanted().length, 'files listed'); }
