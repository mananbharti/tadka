// Runs on every message typed in Claude Code or Cowork. Reads it, and when it is a rough build idea,
// hands Claude the rewrite kit. In a language it can't read, it leaves a short note and Claude decides. Any failure is silent, so your message always goes through.
import { decide, kit, steps, NOTE } from '../../core/kit.mjs';

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { input += c; });
process.stdin.on('end', () => {
  try {
    const d = decide(JSON.parse(input).prompt);
    let context = '';
    if (d.raw) context = 'The user put "raw:" in front of this message. That means: use their words exactly as typed, do not upgrade the prompt or load the tadka skill. Ignore the "raw:" itself.';
    else if (d.action === 'upgrade') {
      context = `TADKA (a prompt upgrader the user installed; they want this done for them on every rough build idea)

${d.forced ? 'The user asked for this upgrade by name.' : 'This message looks like a rough idea for something to build. If it is really a question, small talk, a fix, or a change to work already open in this conversation or project, ignore this note and just help.'}

Before building, rewrite their idea into a stronger prompt with the kit below. This is the whole kit, so do not load the tadka skill as well. ${steps(d.promptOnly)}
If the project already has a stack, conventions or a CLAUDE.md, those win over anything here.

${kit(d.idea, d)}`;
    }
    else if (d.action === 'ask') context = NOTE;
    if (context) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: context } }));
  } catch { /* never block a message */ }
});
