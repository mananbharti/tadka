import { kit, lint } from './kit.mjs';

/** Rewrites with a model on this computer. Sends nothing anywhere else unless the user sets another host. */
export async function rewriteLocal(idea, d, { model, host = 'http://127.0.0.1:11434', timeoutMs = 120000 } = {}) {
  const base = (/^https?:\/\//.test(host) ? host : `http://${host}`).replace(/\/+$/, '');
  const system = `You rewrite a rough idea into a build prompt for a coding model.\n\n${kit(idea, d)}\n\nReply with the rewritten prompt only. No title, no code fence, no comments.`;
  const messages = [{ role: 'system', content: system }, { role: 'user', content: `Rough idea:\n${idea}` }];
  const ask = async () => {
    let res;
    try {
      res = await fetch(`${base}/api/chat`, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(timeoutMs),
        body: JSON.stringify({ model, messages, stream: false, options: { temperature: 0.6, num_ctx: 8192 } }) });
    } catch (e) {
      throw new Error(e?.name === 'TimeoutError' ? `Ollama took longer than ${Math.round(timeoutMs / 1000)} seconds.` : `Could not reach Ollama at ${base}. Is it running?`);
    }
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Ollama said: ${body.error || res.status}`);
    const text = String(body.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim().replace(/^```[a-z]*\n?|\n?```$/g, '').trim();
    if (!text) throw new Error('Ollama returned an empty answer.');
    return text;
  };
  let text = await ask();
  let problems = lint(idea, text);
  if (problems.length) {
    messages.push({ role: 'assistant', content: text }, { role: 'user', content: `Fix these and reply with the full prompt only:\n- ${problems.join('\n- ')}` });
    try {
      const again = await ask();
      const left = lint(idea, again);
      if (left.length <= problems.length) { text = again; problems = left; }
    } catch { /* keep the first answer */ }
  }
  return { text, problems };
}
