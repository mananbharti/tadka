// Decides whether a message is a rough build idea, and what kind of build it is.
// Plain word lists for English, Hindi and Hinglish, no network, no model. For every other language, and for anything
// the lists can't judge, the answer is 'ask': the hook leaves a short note and the user's own model decides.
import { beyondLists, mostlyLatin, wordsOf } from './language.mjs';

const w = (list) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, 'giu');
const count = (text, re) => (text.match(re) || []).length;

export const KINDS = {
  game: w('games?|khel|gaming|shooter|fps|racer|racing|platformer|puzzle|rpg|arcade|roguelike|tower defen[cs]e|multiplayer|cricket|chess|carrom|ludo|kabaddi|snake|खेल|गेम'),
  machine: w('engines?|motors?|gearbox|turbine|clock|watch|rocket|robot|drone|machine|mechanism|exploded|inside view|crankshaft|piston|satellite|इंजन|मशीन'),
  simulation: w('simulat(?:e|or|ion|ing)|sim|physics|pendulum|fluid|gravity|ecosystem|orbits?|solar system|collisions?|projectile|waves?|particles?|flocking|evolution|traffic'),
  scene: w('3d|scene|world|city|landscape|forest|jungle|ocean|sea|beach|street|gali|island|village|gaon|mountains?|pahad|temple|mandir|fort|qila|room|shader|webgl|webgpu|three\\.?js|planet|galaxy|space|sunset|rain|barish|aquarium|lamp|diya|शहर|गांव'),
  film: w('videos?|animations?|animated?|film|movie|trailer|teaser|reel|intro|outro|motion graphics?|clip|promo|ad|advert|cartoon|kinetic|zoom(?:s|ing)?(?: out| in)?|time ?lapse|flythrough|fly-through|one take|single take|वीडियो'),
  app: w('app|tool|dashboard|tracker|bot|extension|cli|calculator|manager|management system|planner|portal|editor|converter|generator|saas|platform|ऐप'),
  site: w('websites?|web ?site|site|landing|home ?page|web ?page|page|portfolio|ui|ux|redesign|storefront|online store|वेबसाइट'),
  explainer: w('explainer|visuali[sz](?:e|er|ation|ing)|visually|interactive lesson|infographic|samjhane|samjhaye|teach(?:es)?|demonstrat(?:e|ion)'),
  art: w('pixel(?: ?art)?|sprites?|svg|logo|icons?|illustration|poster|drawing|mascot|wallpaper'),
  agent: w('agents?|multi-?agent|sub-?agents?|orchestrat(?:e|or|ion)|workflow|pipeline|automat(?:e|es|ion)|scraper|crawler|swarm'),
};
// When two kinds tie, the earlier one wins.
const ORDER = ['game', 'agent', 'explainer', 'machine', 'simulation', 'film', 'art', 'app', 'site', 'scene'];
const TECH = w('3d|shader|webgl|webgpu|three\\.?js');
const WEIGHT = { game: 3, agent: 2.5, machine: 2, simulation: 2, film: 2, explainer: 2.5, art: 2, app: 1.5, site: 1.8, scene: 1 };

const STRONG = w("make|makes|making|build|building|create|creating|generate|design|develop|animate|render|draw|sketch|simulate|prototype|recreate|rebuild|sculpt|visuali[sz]e|implement|bana ?do|banao|banado|bana");
const NEW_THING = /\b(?:make|build|create|generate|design|draw|develop|animate|render|sketch|sculpt|write|use) (?:me |us )?(?:an?|one|another|some|\d+)\b/i;
const SHOW_ME = /\bshow (?:me |us )?(?:what (?:goes on|happens|it looks|[\p{L} ]{2,40} (?:looks? like|does|do))|how [\p{L} ]{2,60} works?)\b/iu;
const BUILD = w("output|sculpt|rebuild|implement|visuali[sz]e|reveal|bring (?:it|them) to life|turn [^.?!]{2,80} into|make|makes|making|build|building|create|creating|generate|design|develop|code up|code me|animate|render|draw|sketch|simulate|prototype|recreate|model|i want|i need|i wanna|let'?s do|give me|bana ?do|bana ?de|bana ?dena|banao|banado|banade|bana|banaiye|banani hai|banana hai|banane|banwana|banau|chahiye|chaiye|बना|बनाओ|बनाना|बनाइए|चाहिए|बनाएं");
const HINGLISH = w('ek|mujhe|mera|meri|mere|jisme|jisme|hai|ho|ka|ki|ke|ko|aur|wala|wali|jaisa|jaisi|karna|chahiye|kuch|bhai|yaar|sirf|bas');

const FORCE = /^\s*(?:tadka|upgrade|enhance)(?: (?:this|my)(?: prompt| idea)?| karo| kar do| maar do| lagao| laga do| prompt)?\s*[:：\-–,،、]\s*/i;
const FORCE_LOOSE = /\b(?:tadka (?:laga|lagao|maar|maro)|(?:upgrade|enhance|improve) (?:this|my|the) (?:prompt|idea)|prompt (?:ko )?(?:upgrade|enhance|improve|behtar)|(?:better|accha|achha|strong) prompt (?:bana|banao|likh|likho|likhdo|write|make))/i;
const RAW = /^\s*raw\s*[:：\-–]\s*/i;
const PROMPT_ONLY = /\b(?:only|just|sirf|bas|keval) (?:the |ek )?(?:upgraded )?prompt\b|\bprompt (?:only|hi (?:do|chahiye|dena))\b|\b(?:don'?t|do not|mat) (?:build|banao|banana)\b|\bfor (?:chatgpt|gemini|cursor|another ai|codex)\b/i;

const QUESTION = /^\s*(?:hey |hi |bhai |yaar |claude |so |ok |acha |achha )*(?:what|what's|whats|why|how|when|where|who|which|whose|is|are|was|were|does|do|did|should|could|would|will|has|have|kya|kyu|kyun|kyon|kaise|kaun|kab|kahan|kitna|kitne|kitni|tell me|explain|samjhao|batao|summari[sz]e|translate|compare|क्या|क्यों|कैसे|कौन|कब)(?![\p{L}])/iu;
const ASK_TO_BUILD = /\b(?:can|could|would|will) (?:you|u|we) (?:please |pls |plz |also )?(?:make|build|create|design|generate|draw|animate|code|develop|do)\b|\bkya (?:tum|aap|tu)\b.*\bbana\b/i;
const HOW_TO = /\b(?:how (?:do|can|to|would|should|did)\b|kaise (?:ban|kar|kare|karu|karte|chal))/i;

const EDIT_START = /^\s*(?:ok(?:ay)? |now |also |and |then |please |pls |bhai |ab |aur )*(?:fix|debug|change|update|edit|rename|refactor|remove|delete|replace|move|add|undo|revert|run|test|install|commit|push|pull|merge|deploy|review|check|continue|resume|retry|stop|open|read|find|search|show me the|increase|decrease|reduce|shift|align|center|convert|optimi[sz]e|clean up|finish|send|reply|write (?:a |an |the )?(?:test|unit|email|mail|letter|message|essay|caption|post|reply|summary|report|note))(?![\p{L}])/iu;
const EDIT_REF = /\b(?:make|build|turn|put|keep|design|create) (?:it|this|that|these|those|them|its)\b|\b(?:isko|isme|isse|iska|iski|usko|usme|uska|uski|yeh wala|ye wala|wahi|same wala|jo banaya|last one|previous one|the current|existing)\b/i;
const EDIT_THE = /\b(?:make|render|draw) (?:the|my) [\p{L}\- ]{2,40}?\b(?:bigger|smaller|larger|wider|taller|darker|lighter|brighter|bolder|faster|slower|smoother|cleaner|better|responsive|sticky|centered|visible|clickable|red|blue|green|black|white|yellow|purple|orange|pink|grey|gray|work|look|load|appear|move|stop|open|close)\b/iu;
const TROUBLE = /\b(?:not working|doesn'?t work|isn'?t working|won'?t (?:run|start|load|open)|nahi (?:chal|ho|aa|dikh|khul)|kaam nahi|broken|crash(?:es|ed|ing)?|stack ?trace|traceback|exception|error|bug|warning)\b/i;
const KAR_DO = /\b(?:change|fix|remove|delete|update|theek|thik|sahi|hata|hatao|badal|badlo|bada|chota|add) (?:kar|karo|kardo|do|de|kr)\b|\b(?:hata|badal|jod) (?:do|de|dena)\b/i;
const FRESH = /\b(?:from scratch|new|naya|nayi|another|brand new|zero se)\b/i;

const TEXT_THING = w("e-?mails?|mail|letter|application|essay|paragraph|lists?|plans?|time ?table|schedule|notes?|summary|resume|cv|pdf|tables?|sentences?|functions?|regex|quer(?:y|ies)|commit|pr|pull request|docx?|word file|ppt|pptx|slides?|deck|presentation|reports?|captions?|tweets?|posts?|repl(?:y|ies)|messages?|questions?|worksheets?|quiz questions|playlist|recipe|names?|bio|script|speech|excuse|backup|folder|file|copy|branch|repo|reservation|booking|reminder|decision|sense|sure|call|payment|account|sql|types?|interface|class|variable|component|env(?:ironment)?|venv|config|dockerfile|readme|changelog|migration|schema|endpoint|unit tests?|tests?");

const SPEC_WORDS = w('must|should|only|exactly|at least|no more than|without|never|always|done when|acceptance|out of scope|check|verify|test|fps|px|ms|seconds?|single file|one html file|no libraries|no assets');

/** Text as typed, without wrappers that an editor or the app put around it. */
export function clean(raw) {
  return String(raw ?? '')
    .replace(/<(ide_[a-z_]+|system-reminder|selection|open_file)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?pasted_content[^>]*>/gi, ' ')
    .trim();
}

export function kindOf(text) {
  let best = null, top = 0, second = null, next = 0;
  for (const k of ORDER) {
    const s = count(text, KINDS[k]) * WEIGHT[k] + (k === 'scene' ? Math.min(1, count(text, TECH)) : 0);
    if (s > top) { second = best; next = top; best = k; top = s; }
    else if (s > next) { second = k; next = s; }
  }
  return { kind: best, second, score: top };
}

/**
 * @returns {{action:'upgrade'|'ask'|'skip', reason:string, kind:string|null, second:string|null, idea:string, promptOnly:boolean, forced:boolean, raw:boolean}}
 */
const LISTED = Object.values(KINDS).concat(BUILD, SPEC_WORDS, TEXT_THING);
const known = (word) => LISTED.some((re) => { re.lastIndex = 0; const m = re.exec(word); re.lastIndex = 0; return m && m[0].length === word.length; });

export function decide(input) {
  const d = byLists(input);
  if (d.forced) return beyondLists(d.idea, known) ? { ...d, kind: null, second: null } : d;
  if (d.raw || ['empty', 'command', 'not typed', 'contains code', 'command or build result', 'already detailed'].includes(d.reason)) return d;
  if (d.action === 'upgrade' && mostlyLatin(d.idea) && NEW_THING.test(d.idea)) return d;
  // Hindi in its own script: the lists know the common lines, so trust a yes.
  if (d.action === 'upgrade' && /\p{Script=Devanagari}/u.test(d.idea)) return d;
  if (!beyondLists(d.idea, known)) return d;
  const n = wordsOf(d.idea).length;
  if (n < 3 || n > 400) return { ...d, action: 'skip', reason: 'too short or long to ask about', kind: null, second: null };
  return { ...d, action: 'ask', reason: 'the model decides', kind: null, second: null };
}

function byLists(input) {
  const full = clean(input);
  const out = (action, reason, extra = {}) => ({ action, reason, kind: null, second: null, idea: full, promptOnly: false, forced: false, raw: false, ...extra });
  if (!full) return out('skip', 'empty');
  if (/^[/!#]/.test(full)) return out('skip', 'command');
  if (RAW.test(full)) return out('skip', 'raw', { raw: true, idea: full.replace(RAW, '') });
  if (/^<(?:task-notification|cross-session-message|command-name|local-command|wake|bash-)/i.test(full)) return out('skip', 'not typed');

  const promptOnly = PROMPT_ONLY.test(full);
  if (FORCE.test(full) || FORCE_LOOSE.test(full)) {
    const idea = full.replace(FORCE, '').trim() || full;
    const { kind, second } = kindOf(idea);
    return out('upgrade', 'asked for', { kind, second, idea, forced: true, promptOnly: promptOnly || FORCE_LOOSE.test(full) });
  }

  const words = full.split(/\s+/).length;
  const { kind, second, score } = kindOf(full);
  const wantsBuild = count(full, BUILD) > 0;
  const hinglish = count(full, HINGLISH) > 0;
  // "banana" is a fruit unless the sentence is Hinglish.
  const fresh = FRESH.test(full);

  if (/^(?:(?:npm|pnpm|yarn|bun|npx|git|pip|cargo|docker|node|python3?|sudo|cd) \S|(?:the )?build (?:is |has |keeps )?(?:fail|pass|broke|error|stuck|again|done))/i.test(full)) return out('skip', 'command or build result');
  if (/```/.test(full) || /^\s+at .+:\d+/m.test(full)) return out('skip', 'contains code');
  if (HOW_TO.test(full) && !ASK_TO_BUILD.test(full) && !/\b(?:show(?:s|ing)?|explain(?:s|ing)?|visuali[sz]\w*) (?:me )?how\b/i.test(full)) return out('skip', 'question');
  if (QUESTION.test(full) && !ASK_TO_BUILD.test(full) && !(hinglish && /\bbana\b/i.test(full))) return out('skip', 'question');
  if (TROUBLE.test(full) && !/^\s*(?:make|build|create)\b/i.test(full)) return out('skip', 'fix');
  if (!fresh && (EDIT_START.test(full) || KAR_DO.test(full) || (!NEW_THING.test(full) && (EDIT_REF.test(full) || EDIT_THE.test(full))))) return out('skip', 'edit to existing work');

  const spec = count(full, SPEC_WORDS) + (full.match(/^\s*(?:[-*•]|\d+[.)])\s+/gm) || []).length;
  if (words >= 90 && spec >= 6) return out('skip', 'already detailed', { kind, second });

  const textThing = count(full.replace(/\b(?:single |one |self-contained )*html (?:file|page)\b/gi, ' '), TEXT_THING);
  if (SHOW_ME.test(full) && !textThing) return out('upgrade', 'show me', { kind: kind && kind !== 'scene' ? kind : 'explainer', second: kind === 'scene' ? 'scene' : second, promptOnly });
  if (wantsBuild) {
    if (textThing && score < 2) return out('skip', 'writing or small code, not a build');
    if (words < 3 && !kind) return out('skip', 'too little to go on');
    if (!kind) {
      if (!count(full, STRONG) && /\b(?:i want|i need|give me|chahiye|chaiye)\b/i.test(full)) return out('skip', 'no build named');
      return out('upgrade', 'build idea', { kind: 'scene', second: null, promptOnly });
    }
    return out('upgrade', 'build idea', { kind, second, promptOnly });
  }
  // A bare picture: "a red lighthouse in a storm, three.js, 20 seconds", "a 3d game where you fly a kite".
  if (kind && words >= 3 && !textThing && !/[?]\s*$/.test(full)) {
    const opens = /^(?:an?|one|ek)\s/i.test(full), tech = /three\.?js|webgpu|webgl|\bhtml\b|\b\d+ ?(?:s|sec|seconds)\b/i.test(full);
    const told = /\b(?:is|are|was|were|has|have|hai|tha|thi|told|said|asked|bought|saw|gave|sent)\b/i.test(full) && !/\b(?:where|that|with|jisme|jahan)\b/i.test(full);
    const picture = words >= 6 && /\b(?:through|over|under|into|inside|at night|at dawn|at dusk|in the rain|floating|flying|falling|glowing|ending)\b/i.test(full);
    if (!told && ((opens && (score >= 2 || tech || picture || /\b(?:that|where|jo|jisme)\b/i.test(full))) || (tech && score >= 1 && words <= 40))) return out('upgrade', 'described build', { kind, second, promptOnly });
  }
  return out('skip', 'no build asked for', { kind, second });
}

/** False when a message is in a language the word lists don't know, so the kind of build is left to the model. */
export const readable = (text) => !beyondLists(text, known) || /\p{Script=Devanagari}/u.test(text);
