import { decide, kit, steps } from '../core/kit.mjs';
import { kindOf, clean, readable } from '../core/decide.mjs';
export { decide, kit, steps };
/** The model or the user already chose to upgrade, so always return a kind. */
export function kindOfSafe(idea) {
  const d = decide(idea);
  const text = d.idea || clean(idea);
  const k = readable(text) ? kindOf(text) : { kind: null, second: null };
  return { ...d, idea: text, kind: d.kind || k.kind, second: d.second || k.second };
}
