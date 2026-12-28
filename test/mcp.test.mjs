import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import http from 'node:http'; import { execFileSync, spawnSync } from 'node:child_process';
const bin = process.argv[2]; const cli = process.argv[3];
let pass = 0, fail = 0; const ok = (n, c) => { c ? pass++ : (fail++, console.log('FAIL', n)); };
const open = async (env = {}) => { const c = new Client({ name: 't', version: '1' }); await c.connect(new StdioClientTransport({ command: 'node', args: [bin], env: { ...process.env, ...env }, stderr: 'inherit' })); return c; };
const call = async (c, a) => (await c.callTool({ name: 'upgrade_prompt', arguments: a })).content[0].text;
let c = await open({ TADKA_OLLAMA_MODEL: '${user_config.ollama_model}', TADKA_OLLAMA_HOST: '' });
ok('instructions', /any language/.test(c.getInstructions()));
const t = (await c.listTools()).tools; ok('one tool', t.length === 1 && t[0].annotations.readOnlyHint);
ok('two prompts', (await c.listPrompts()).prompts.length === 2);
let r = await call(c, { idea: 'ek jet engine 3d me bana do' }); ok('kit', /THEIR WORDS\nek jet engine/.test(r) && /Machine or object/.test(r) && /x\.com/.test(r) && !/Local model/.test(r));
r = await call(c, { idea: 'hello', prompt_only: true }); ok('unknown kind still works', /HOW TO WRITE IT/.test(r) && /do not build/.test(r));
r = (await c.getPrompt({ name: 'tadka-prompt-only', arguments: { idea: 'snake game' } })).messages[0].content.text; ok('prompt', /snake game/.test(r) && /do not build/.test(r));
ok('empty idea refused', (await c.callTool({ name: 'upgrade_prompt', arguments: { idea: '' } })).isError === true); await c.close();
// fake Ollama: bad first draft, good second one
let n = 0, seen = []; const good = 'Build a rain simulation in one HTML file with 3 clouds: the first drop hits the dust and the street turns dark around it. Drops fall by gravity, and the wet patches come only from drops that landed. One slider sets the wind. Get the first splash right, drop the background first. Check zero wind and full wind, then fix what fails.';
const s = http.createServer((q, a) => { let b = ''; q.on('data', (x) => b += x).on('end', () => { const j = JSON.parse(b); seen.push(j); a.setHeader('content-type', 'application/json');
  if (j.model === 'missing') { a.statusCode = 404; return a.end('{"error":"model \\"missing\\" not found"}'); }
  a.end(JSON.stringify({ message: { content: n++ ? '<think>hm</think>```\n' + good + '\n```' : 'A stunning rain.' } })); }); }); await new Promise((f) => s.listen(0, f)); const host = `http://127.0.0.1:${s.address().port}`;
c = await open({ TADKA_OLLAMA_MODEL: 'm', TADKA_OLLAMA_HOST: host }); r = await call(c, { idea: 'baarish simulation bana 3 clouds' });
ok('local model used and repaired', r.includes(good) && !/<think>|```/.test(r.split('---')[0]) && seen.length === 2 && /stunning/.test(seen[1].messages.at(-1).content)); await c.close();
c = await open({ TADKA_OLLAMA_MODEL: 'missing', TADKA_OLLAMA_HOST: host }); r = await call(c, { idea: 'snake game bana' }); ok('missing model falls back', /not found/.test(r) && /HOW TO WRITE IT/.test(r)); await c.close();
c = await open({ TADKA_OLLAMA_MODEL: 'm', TADKA_OLLAMA_HOST: 'http://127.0.0.1:9' }); r = await call(c, { idea: 'snake game bana' }); ok('no Ollama falls back', /Could not reach/.test(r) && /HOW TO WRITE IT/.test(r)); await c.close();
const run = (a, i) => new Promise(async (f) => { const { spawn } = await import('node:child_process'); const p = spawn('node', [cli, ...a]); let o = '', e = ''; p.stdout.on('data', (x) => o += x); p.stderr.on('data', (x) => e += x); p.on('close', (code) => f({ o, e, code })); p.stdin.end(i || ''); });
n = 1; let q = await run(['--model', 'm', '--host', host, 'rain', 'sim', '3', 'clouds']); ok('cli', q.code === 0 && q.o.trim() === good);
q = await run(['--kit'], 'ek snake game'); ok('cli pipe', /ek snake game/.test(q.o)); q = await run(['x']); ok('cli no model', q.code === 1 && /--kit/.test(q.e)); s.close();
console.log(`${pass} passed, ${fail} failed`); if (fail) process.exit(1);
