#!/usr/bin/env node
import { kit, steps } from '../core/kit.mjs';
import { kindOfSafe } from '../desktop/bridge.mjs';
import { rewriteLocal } from '../core/ollama.mjs';

const args = process.argv.slice(2);
const HELP = `Tadka: turn a rough idea into a strong build prompt.

  npx github:mananbharti/tadka --model qwen3:8b "ek auto rickshaw game bana do"   rewrite with your Ollama model
  npx github:mananbharti/tadka --kit "ek auto rickshaw game bana do"              text to paste into any AI chat

  --model NAME   any model you have in Ollama (or set TADKA_OLLAMA_MODEL)
  --host URL     default http://127.0.0.1:11434 (or set TADKA_OLLAMA_HOST)
You can also pipe the idea in. Only the prompt goes to standard output, so you can send it to clip or wl-copy.`;
const take = (name) => { const i = args.indexOf(name); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const fail = (m) => { console.error(m); process.exit(1); };

if (flag('--help') || flag('-h')) { console.log(HELP); process.exit(0); }
const model = take('--model') || process.env.TADKA_OLLAMA_MODEL;
const host = take('--host') || process.env.TADKA_OLLAMA_HOST || undefined;
const onlyKit = flag('--kit');
let idea = args.join(' ').trim();
if (!idea && !process.stdin.isTTY) { for await (const c of process.stdin) idea += c; idea = idea.trim(); }
if (!idea) fail(HELP);
const d = kindOfSafe(idea);
if (onlyKit) {
  console.log(`Rewrite my rough idea into a stronger build prompt, using this kit. ${steps(false)}\n\nMY WORDS\n${d.idea}\n\n${kit(d.idea, d)}`);
} else {
  if (!model) fail('Pick a model with --model NAME, or use --kit to get text you can paste into any AI chat.');
  try {
    const { text, problems } = await rewriteLocal(d.idea, d, { model, ...(host ? { host } : {}) });
    console.log(text);
    if (problems.length) console.error(`\nWorth a look: ${problems.join(' ')}`);
  } catch (e) { fail(e.message); }
}
