// Checks the files people install: versions agree, the hook answers, every lesson is credited, README links exist.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { upgrade } from '../docs/tadka-web.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0, fail = 0; const ok = (n, c) => { c ? pass++ : (fail++, console.log('FAIL', n)); };
const hook = (prompt) => spawnSync('node', [path.join(root, 'plugin/hooks/on-prompt.mjs')], { input: JSON.stringify({ prompt }), encoding: 'utf8' });
const v = JSON.parse(read('package.json')).version;
ok('versions agree', JSON.parse(read('plugin/.claude-plugin/plugin.json')).version === v);
ok('hook upgrades a rough idea', JSON.parse(hook('ek racing game bana do jisme auto rickshaw ho').stdout).hookSpecificOutput.additionalContext.includes('HOW TO WRITE IT'));
ok('hook upgrades the firefly line', hook('ek jugnu punjab ke khet me raat ko, wahan se zoom out karte jao non stop, pura universe tak, aur end me wapas usi jugnu ke andar').stdout.includes('TADKA'));
ok('hook leaves a question alone', hook('why is my build failing').stdout === '');
ok('hook respects raw:', /exactly as typed/.test(hook('raw: make a game').stdout));
ok('hook survives bad input', (() => { const r = spawnSync('node', [path.join(root, 'plugin/hooks/on-prompt.mjs')], { input: 'not json', encoding: 'utf8' }); return r.status === 0 && r.stdout === ''; })());
const w = upgrade('make a 3d jet engine that opens up'); ok('web page writes a kit', w.kind === 'Machine or object' && w.text.includes('MY WORDS\nmake a 3d jet engine'));
ok('web page takes any language', upgrade('太陽系を旅する動画が欲しい').kind === null && upgrade('太陽系を旅する動画が欲しい').text.includes('Game:'));
ok('hook passes on other languages', /load the tadka skill/.test(hook('haz un juego de carreras con burros').stdout));
const lessons = JSON.parse(read('src/core/lessons.json')), credits = read('CREDITS.md'); ok('every lesson is credited', lessons.every((l) => l.by && credits.includes(l.url)));
for (const f of ['README.md', 'RESULTS.md', 'CONTRIBUTING.md']) for (const [, link] of read(f).matchAll(/(?:\]\(|src="|href=")(?!https?:|#|mailto:)([^)"#\s]+)/g)) ok(`${f} link ${link}`, fs.existsSync(path.join(root, link)));
console.log(`${pass} passed, ${fail} failed`); if (fail) process.exit(1);
