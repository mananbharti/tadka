// The same rules the plugin uses, for the page in docs/. Runs in the browser and sends nothing.
import { kit, steps } from './core/kit.mjs';
import MOVES from './core/moves.json' with { type: 'json' };
import { kindOfSafe } from './desktop/bridge.mjs';
export function upgrade(words, promptOnly = false) {
  const d = kindOfSafe(words);
  return { kind: d.kind ? MOVES[d.kind][0] : null, text: `Rewrite my rough idea into a stronger build prompt, using this kit. ${steps(promptOnly)}\n\nMY WORDS\n${d.idea}\n\n${kit(d.idea, d)}` };
}
