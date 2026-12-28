// npm run build: writes every file people install. Nothing in plugin/, bin/, mcp/ or dist/ is edited by hand.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import skill from './skill.src.mjs';

const src = path.dirname(fileURLToPath(import.meta.url)), root = path.join(src, '..');
const at = (...p) => path.join(root, ...p);
const version = JSON.parse(fs.readFileSync(at('package.json'))).version;
const NODE = { platform: 'node', target: 'node18', format: 'esm', banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" } };
const js = (entry, outfile, opts = NODE) => esbuild.buildSync({ entryPoints: [path.join(src, entry)], outfile, bundle: true, legalComments: 'eof', logLevel: 'error', ...opts });
const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.cpSync(from, to, { recursive: true }); };
const json = (file, change) => { const o = JSON.parse(fs.readFileSync(file)); change(o); fs.writeFileSync(file, JSON.stringify(o, null, 2) + '\n'); };
for (const d of ['plugin', 'bin', 'mcp', 'dist']) { fs.rmSync(at(d), { recursive: true, force: true }); fs.mkdirSync(at(d)); }

// The Claude Code plugin, with the skill inside
copy(path.join(src, 'plugin/.claude-plugin'), at('plugin/.claude-plugin'));
json(at('plugin/.claude-plugin/plugin.json'), (o) => { o.version = version; });
copy(path.join(src, 'plugin/hooks/hooks.json'), at('plugin/hooks/hooks.json'));
copy(path.join(src, 'plugin/README.md'), at('plugin/README.md'));
copy(path.join(src, 'desktop/icon.png'), at('plugin/.claude-plugin/icon.png'));
js('plugin/hooks/on-prompt.src.mjs', at('plugin/hooks/on-prompt.mjs'));
fs.mkdirSync(at('plugin/skills/tadka'), { recursive: true }); fs.writeFileSync(at('plugin/skills/tadka/SKILL.md'), skill);

// Command line, MCP server, and the same code for the web page
js('cli/tadka.src.mjs', at('bin/tadka.mjs')); fs.chmodSync(at('bin/tadka.mjs'), 0o755);
js('desktop/server.src.mjs', at('mcp/tadka-mcp-server.mjs'));
js('web.src.mjs', at('docs/tadka-web.js'), { platform: 'browser', target: 'es2022', format: 'esm', minify: true });

// Files to upload: plugin and skill for Claude chat, extension for Claude Desktop
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tadka-'));
const zip = (dir, name, dest) => execFileSync('zip', ['-qrX', dest, name], { cwd: dir });
copy(at('plugin'), path.join(tmp, 'p/tadka')); zip(path.join(tmp, 'p'), 'tadka', at('dist/tadka-plugin.zip'));
copy(at('plugin/skills/tadka'), path.join(tmp, 's/tadka')); zip(path.join(tmp, 's'), 'tadka', at('dist/tadka-skill.zip'));
const d = path.join(tmp, 'd');
for (const f of ['manifest.json', 'icon.png']) copy(path.join(src, 'desktop', f), path.join(d, f));
json(path.join(d, 'manifest.json'), (o) => { o.version = version; });
fs.writeFileSync(path.join(d, 'package.json'), '{"type":"module","private":true}\n');
copy(at('mcp/tadka-mcp-server.mjs'), path.join(d, 'server/index.js'));
const mcpb = at('node_modules/@anthropic-ai/mcpb/dist/cli/cli.js');
execFileSync('node', [mcpb, 'validate', path.join(d, 'manifest.json')], { stdio: 'ignore' });
execFileSync('node', [mcpb, 'pack', d, at('dist/tadka.mcpb')], { stdio: 'ignore' });
fs.rmSync(tmp, { recursive: true, force: true });

// Credits come from the lessons, so nobody can be left out
const lessons = JSON.parse(fs.readFileSync(path.join(src, 'core/lessons.json')));
fs.writeFileSync(at('CREDITS.md'), `# Credits

The ${lessons.length} lessons inside Tadka came from build prompts that people shared on X. The lessons are in Tadka's own words, and none of the original prompts are copied here. If one of these is yours and you want it changed or removed, open an issue.

| Lesson | From |
|---|---|
${lessons.map((l) => `| ${l.lesson.replaceAll('|', '\\|')} | [${l.by}](${l.url}) |`).join('\n')}

## Jugnu, the firefly zoom

- City positions: [GeoNames](https://www.geonames.org/), CC BY 4.0. Rounded, filtered by population and packed for the page.
- Coastlines: [Natural Earth](https://www.naturalearthdata.com/), public domain.

## Examples

The pages in \`docs/examples\` load [three.js](https://threejs.org/) (MIT) from unpkg.
`);
console.log('built', version);
