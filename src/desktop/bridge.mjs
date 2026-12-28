import { decide, kit, steps } from '../core/kit.mjs';
import { kindOf, clean } from '../core/decide.mjs';
export { decide, kit, steps };
/** The model or the user already chose to upgrade, so always return a kind. */
export function kindOfSafe(idea) {
  const d = decide(idea);
  const text = d.idea || clean(idea);
  const k = kindOf(text);
  return { ...d, idea: text, kind: d.kind || k.kind || 'scene', second: d.second || k.second };
}
