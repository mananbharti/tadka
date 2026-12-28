// Every rough build idea must reach the model, in any language: either upgraded at once or passed on with the short note.
// The lines were written for this test and have not been checked by native speakers.
import fs from 'node:fs';
import { decide } from '../src/core/decide.mjs';
import { NOTE } from '../src/core/kit.mjs';
const LINES = JSON.parse(fs.readFileSync(new URL('./languages.json', import.meta.url)));
let reached = 0, builds = 0, full = 0, leave = 0; const bad = [];
for (const [lang, { build, leave: rest }] of Object.entries(LINES)) {
  for (const t of build) { builds++; decide(t).action === 'skip' ? bad.push(`MISSED ${lang}: ${t} (${decide(t).reason})`) : reached++; }
  for (const t of rest) { leave++; if (decide(t).action === 'upgrade') { full++; bad.push(`FALSE UPGRADE ${lang}: ${t}`); } }
}
const more = [
  ['forced in any script', decide('tadka: 做一个贪吃蛇').forced && decide('tadka：雪だるまのゲーム').forced && decide('tadka: لعبة').action === 'upgrade'],
  ['kind left to the model', decide('tadka: 做一个贪吃蛇').kind === null],
  ['raw in any script', decide('raw：做一个游戏').raw],
  ['a greeting costs nothing', ['你好', 'hola', 'こんにちは', 'مرحبا', 'спасибо', '감사합니다', 'merci'].every((t) => decide(t).action === 'skip')],
  ['English never gets the note for small talk', ['good morning, how are you', 'thanks, that looks great', 'can you explain what this function does'].every((t) => decide(t).action === 'skip')],
  ['the note is short', NOTE.split(/\s+/).length < 110],
];
for (const [n, c] of more) if (!c) bad.push(`FAIL ${n}`);
console.log(`${Object.keys(LINES).length} languages: ${reached}/${builds} ideas reach the model, ${leave - full}/${leave} other messages not force-upgraded, ${more.filter((m) => m[1]).length}/${more.length} other checks`);
bad.forEach((b) => console.log('  ' + b)); if (bad.length) process.exit(1);
