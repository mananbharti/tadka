import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { decide, kit, steps, kindOfSafe } from './bridge.mjs';
import { rewriteLocal } from '../core/ollama.mjs';

const setting = (v) => { const s = (v || '').trim(); return !s || s.startsWith('${') ? '' : s; };
const MODEL = setting(process.env.TADKA_OLLAMA_MODEL);
const HOST = setting(process.env.TADKA_OLLAMA_HOST) || 'http://127.0.0.1:11434';

const server = new McpServer({ name: 'tadka', version: '0.2.0' }, {
  instructions: 'Tadka upgrades rough build ideas. When the user types a short or messy idea for something to build (game, 3D scene, simulation, animation, website, app, explainer, agent job), in English or Hinglish, call upgrade_prompt with their exact words before building, show them the upgraded prompt, then build from it. Skip it for questions, small talk, fixes, edits to existing work, prompts that already carry their own spec, and messages that start with "raw:".',
});

async function answer(idea, promptOnly) {
  const d = kindOfSafe(idea);
  const only = promptOnly || d.promptOnly;
  let note = '';
  if (MODEL) {
    try {
      const { text, problems } = await rewriteLocal(d.idea, d, { model: MODEL, host: HOST });
      return `UPGRADED PROMPT (written by ${MODEL} on the user's computer)\n\n${text}\n\n---\n${problems.length ? `Fix these before using it: ${problems.join(' ')}\n` : ''}Their own words were: ${d.idea}\nIf the upgrade lost or changed anything they asked for, put it back. ${steps(only)}`;
    } catch (e) { note = `(Local model not used: ${e.message} Rewrite it yourself with the kit, and tell the user this in one short line.)\n\n`; }
  }
  return `${note}Rewrite the user's rough idea into a stronger build prompt, using this kit. You do the rewriting. ${steps(only)}\n\nTHEIR WORDS\n${d.idea}\n\n${kit(d.idea, d, { links: true })}\n\nThe links are credit for you, not something to open or show unless they ask.`;
}

server.registerTool('upgrade_prompt', {
  title: 'Upgrade a rough idea into a build prompt',
  description: 'Call this first when the user gives a short, rough or messy idea for something to build: a game, 3D scene, shader, simulation, animation or video, website, app, tool, explainer, pixel art or agent job, in English, Hindi or Hinglish. Pass their exact words. It returns what you need to rewrite the idea into a strong, checkable prompt, chosen for that kind of build. Not for questions, small talk, fixes, edits to existing work, or prompts that already have a full spec.',
  inputSchema: { idea: z.string().min(1).describe("The user's own words, unchanged"), prompt_only: z.boolean().optional().describe('True when they want only the prompt, to paste somewhere else') },
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
}, async ({ idea, prompt_only }) => ({ content: [{ type: 'text', text: await answer(idea, !!prompt_only) }] }));

server.registerPrompt('tadka', {
  title: 'Tadka: upgrade my idea and build it',
  description: 'Type a rough idea. Claude upgrades it, shows it, then builds.',
  argsSchema: { idea: z.string().describe('Your rough idea, any language, any typos') },
}, async ({ idea }) => ({ messages: [{ role: 'user', content: { type: 'text', text: await answer(idea, false) } }] }));

server.registerPrompt('tadka-prompt-only', {
  title: 'Tadka: only the upgraded prompt',
  description: 'Gives back the upgraded prompt to paste into another app. Builds nothing.',
  argsSchema: { idea: z.string().describe('Your rough idea, any language, any typos') },
}, async ({ idea }) => ({ messages: [{ role: 'user', content: { type: 'text', text: await answer(idea, true) } }] }));

await server.connect(new StdioServerTransport());
