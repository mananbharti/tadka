#!/usr/bin/env node
import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);

// src/core/language.mjs
var COMMON = new Set(`the and or of to for from with without into onto over under about after before between through by as at if then than but not just only also too very more most less some any all each every other another same new old big small good bad best better first last next one two three four five six ten
i you we they he she it my your our their his her its this that these those there here what when where who why how which whose can could should would will shall may might must do does did done am are was were be been being have has had get got go going gone want wants wanted need needs like likes let lets please pls plz thanks thank ok okay yes yeah hey hi hello bro sir
make makes making made build builds building built create creates design draw write code run use uses using add put show tell give take turn turns keep start stop open close move play look looks looking work works working change fix update remove check find help try think know see say send set
game world city night day light dark water fire rain snow sky sun moon star space car road house room door people person man woman kid cat dog bird fish tree hand eye head face music sound color colour red blue green black white yellow time second seconds minute minutes hour screen button text image picture video file page word name thing things stuff idea ideas style simple cool nice real fast slow full empty inside outside up down left right out off back away around where's it's i'm don't can't let's
error bug install npm git test tests email list aa hota hoti rahe gaya diya
app website site online phone mobile desktop computer data user users server api html css js react node python three.js webgl
ek mujhe mera meri mere jisme hai ho ka ki ke ko aur wala wali jaisa jaisi karna chahiye kuch bhai yaar sirf bas banao banado kar karo kardo do de nahi kya kaise isko isme pe par se me mein ab toh bhi raha rahi wahan yahan tak jao`.split(/\s+/));
var NEUTRAL = new Set("a an in on is no so me do de la le o e y i u en da di un am as at to per via for bana".split(" "));
var segmenter = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(void 0, { granularity: "word" }) : null;
function wordsOf(text) {
  if (!segmenter) return text.split(/\s+/).filter(Boolean);
  return [...segmenter.segment(text)].filter((s) => s.isWordLike).map((s) => s.segment);
}
var share = (text, re) => {
  const all = text.match(new RegExp("\\p{L}", "gu")) || [];
  return all.length ? (text.match(re) || []).length / all.length : 0;
};
var mostlyLatin = (text) => share(text, new RegExp("\\p{Script=Latin}", "gu")) >= 0.7;
function beyondLists(text, known2 = () => false) {
  if (!mostlyLatin(text)) return true;
  const words = text.toLowerCase().match(/[\p{L}\p{M}][\p{L}\p{M}\p{N}'’.]*[\p{L}\p{M}\p{N}]|[\p{L}]/gu) || [];
  const telling = words.filter((x) => !NEUTRAL.has(x));
  if (!telling.length) return false;
  const seen = telling.filter((x) => COMMON.has(x) || COMMON.has(x.replace(/s$/, "")) || known2(x)).length;
  const accented = telling.filter((x) => /[^\x00-\x7f’]/.test(x)).length;
  return (seen - accented) / telling.length < 0.34;
}

// src/core/decide.mjs
var w = (list) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, "giu");
var count = (text, re) => (text.match(re) || []).length;
var KINDS = {
  game: w("games?|khel|gaming|shooter|fps|racer|racing|platformer|puzzle|rpg|arcade|roguelike|tower defen[cs]e|multiplayer|cricket|chess|carrom|ludo|kabaddi|snake|\u0916\u0947\u0932|\u0917\u0947\u092E"),
  machine: w("engines?|motors?|gearbox|turbine|clock|watch|rocket|robot|drone|machine|mechanism|exploded|inside view|crankshaft|piston|satellite|\u0907\u0902\u091C\u0928|\u092E\u0936\u0940\u0928"),
  simulation: w("simulat(?:e|or|ion|ing)|sim|physics|pendulum|fluid|gravity|ecosystem|orbits?|solar system|collisions?|projectile|waves?|particles?|flocking|evolution|traffic"),
  scene: w("3d|scene|world|city|landscape|forest|jungle|ocean|sea|beach|street|gali|island|village|gaon|mountains?|pahad|temple|mandir|fort|qila|room|shader|webgl|webgpu|three\\.?js|planet|galaxy|space|sunset|rain|barish|aquarium|lamp|diya|\u0936\u0939\u0930|\u0917\u093E\u0902\u0935"),
  film: w("videos?|animations?|animated?|film|movie|trailer|teaser|reel|intro|outro|motion graphics?|clip|promo|ad|advert|cartoon|kinetic|zoom(?:s|ing)?(?: out| in)?|time ?lapse|flythrough|fly-through|one take|single take|\u0935\u0940\u0921\u093F\u092F\u094B"),
  app: w("app|tool|dashboard|tracker|bot|extension|cli|calculator|manager|management system|planner|portal|editor|converter|generator|saas|platform|\u0910\u092A"),
  site: w("websites?|web ?site|site|landing|home ?page|web ?page|page|portfolio|ui|ux|redesign|storefront|online store|\u0935\u0947\u092C\u0938\u093E\u0907\u091F"),
  explainer: w("explainer|visuali[sz](?:e|er|ation|ing)|visually|interactive lesson|infographic|samjhane|samjhaye|teach(?:es)?|demonstrat(?:e|ion)"),
  art: w("pixel(?: ?art)?|sprites?|svg|logo|icons?|illustration|poster|drawing|mascot|wallpaper"),
  agent: w("agents?|multi-?agent|sub-?agents?|orchestrat(?:e|or|ion)|workflow|pipeline|automat(?:e|es|ion)|scraper|crawler|swarm")
};
var ORDER = ["game", "agent", "explainer", "machine", "simulation", "film", "art", "app", "site", "scene"];
var TECH = w("3d|shader|webgl|webgpu|three\\.?js");
var WEIGHT = { game: 3, agent: 2.5, machine: 2, simulation: 2, film: 2, explainer: 2.5, art: 2, app: 1.5, site: 1.8, scene: 1 };
var STRONG = w("make|makes|making|build|building|create|creating|generate|design|develop|animate|render|draw|sketch|simulate|prototype|recreate|rebuild|sculpt|visuali[sz]e|implement|bana ?do|banao|banado|bana");
var NEW_THING = /\b(?:make|build|create|generate|design|draw|develop|animate|render|sketch|sculpt|write|use) (?:me |us )?(?:an?|one|another|some|\d+)\b/i;
var SHOW_ME = /\bshow (?:me |us )?(?:what (?:goes on|happens|it looks|[\p{L} ]{2,40} (?:looks? like|does|do))|how [\p{L} ]{2,60} works?)\b/iu;
var BUILD = w("output|sculpt|rebuild|implement|visuali[sz]e|reveal|bring (?:it|them) to life|turn [^.?!]{2,80} into|make|makes|making|build|building|create|creating|generate|design|develop|code up|code me|animate|render|draw|sketch|simulate|prototype|recreate|model|i want|i need|i wanna|let'?s do|give me|bana ?do|bana ?de|bana ?dena|banao|banado|banade|bana|banaiye|banani hai|banana hai|banane|banwana|banau|chahiye|chaiye|\u092C\u0928\u093E|\u092C\u0928\u093E\u0913|\u092C\u0928\u093E\u0928\u093E|\u092C\u0928\u093E\u0907\u090F|\u091A\u093E\u0939\u093F\u090F|\u092C\u0928\u093E\u090F\u0902");
var HINGLISH = w("ek|mujhe|mera|meri|mere|jisme|jisme|hai|ho|ka|ki|ke|ko|aur|wala|wali|jaisa|jaisi|karna|chahiye|kuch|bhai|yaar|sirf|bas");
var FORCE = /^\s*(?:tadka|upgrade|enhance)(?: (?:this|my)(?: prompt| idea)?| karo| kar do| maar do| lagao| laga do| prompt)?\s*[:：\-–,،、]\s*/i;
var FORCE_LOOSE = /\b(?:tadka (?:laga|lagao|maar|maro)|(?:upgrade|enhance|improve) (?:this|my|the) (?:prompt|idea)|prompt (?:ko )?(?:upgrade|enhance|improve|behtar)|(?:better|accha|achha|strong) prompt (?:bana|banao|likh|likho|likhdo|write|make))/i;
var RAW = /^\s*raw\s*[:：\-–]\s*/i;
var PROMPT_ONLY = /\b(?:only|just|sirf|bas|keval) (?:the |ek )?(?:upgraded )?prompt\b|\bprompt (?:only|hi (?:do|chahiye|dena))\b|\b(?:don'?t|do not|mat) (?:build|banao|banana)\b|\bfor (?:chatgpt|gemini|cursor|another ai|codex)\b/i;
var QUESTION = /^\s*(?:hey |hi |bhai |yaar |claude |so |ok |acha |achha )*(?:what|what's|whats|why|how|when|where|who|which|whose|is|are|was|were|does|do|did|should|could|would|will|has|have|kya|kyu|kyun|kyon|kaise|kaun|kab|kahan|kitna|kitne|kitni|tell me|explain|samjhao|batao|summari[sz]e|translate|compare|क्या|क्यों|कैसे|कौन|कब)(?![\p{L}])/iu;
var ASK_TO_BUILD = /\b(?:can|could|would|will) (?:you|u|we) (?:please |pls |plz |also )?(?:make|build|create|design|generate|draw|animate|code|develop|do)\b|\bkya (?:tum|aap|tu)\b.*\bbana\b/i;
var HOW_TO = /\b(?:how (?:do|can|to|would|should|did)\b|kaise (?:ban|kar|kare|karu|karte|chal))/i;
var EDIT_START = /^\s*(?:ok(?:ay)? |now |also |and |then |please |pls |bhai |ab |aur )*(?:fix|debug|change|update|edit|rename|refactor|remove|delete|replace|move|add|undo|revert|run|test|install|commit|push|pull|merge|deploy|review|check|continue|resume|retry|stop|open|read|find|search|show me the|increase|decrease|reduce|shift|align|center|convert|optimi[sz]e|clean up|finish|send|reply|write (?:a |an |the )?(?:test|unit|email|mail|letter|message|essay|caption|post|reply|summary|report|note))(?![\p{L}])/iu;
var EDIT_REF = /\b(?:make|build|turn|put|keep|design|create) (?:it|this|that|these|those|them|its)\b|\b(?:isko|isme|isse|iska|iski|usko|usme|uska|uski|yeh wala|ye wala|wahi|same wala|jo banaya|last one|previous one|the current|existing)\b/i;
var EDIT_THE = /\b(?:make|render|draw) (?:the|my) [\p{L}\- ]{2,40}?\b(?:bigger|smaller|larger|wider|taller|darker|lighter|brighter|bolder|faster|slower|smoother|cleaner|better|responsive|sticky|centered|visible|clickable|red|blue|green|black|white|yellow|purple|orange|pink|grey|gray|work|look|load|appear|move|stop|open|close)\b/iu;
var TROUBLE = /\b(?:not working|doesn'?t work|isn'?t working|won'?t (?:run|start|load|open)|nahi (?:chal|ho|aa|dikh|khul)|kaam nahi|broken|crash(?:es|ed|ing)?|stack ?trace|traceback|exception|error|bug|warning)\b/i;
var KAR_DO = /\b(?:change|fix|remove|delete|update|theek|thik|sahi|hata|hatao|badal|badlo|bada|chota|add) (?:kar|karo|kardo|do|de|kr)\b|\b(?:hata|badal|jod) (?:do|de|dena)\b/i;
var FRESH = /\b(?:from scratch|new|naya|nayi|another|brand new|zero se)\b/i;
var TEXT_THING = w("e-?mails?|mail|letter|application|essay|paragraph|lists?|plans?|time ?table|schedule|notes?|summary|resume|cv|pdf|tables?|sentences?|functions?|regex|quer(?:y|ies)|commit|pr|pull request|docx?|word file|ppt|pptx|slides?|deck|presentation|reports?|captions?|tweets?|posts?|repl(?:y|ies)|messages?|questions?|worksheets?|quiz questions|playlist|recipe|names?|bio|script|speech|excuse|backup|folder|file|copy|branch|repo|reservation|booking|reminder|decision|sense|sure|call|payment|account|sql|types?|interface|class|variable|component|env(?:ironment)?|venv|config|dockerfile|readme|changelog|migration|schema|endpoint|unit tests?|tests?");
var SPEC_WORDS = w("must|should|only|exactly|at least|no more than|without|never|always|done when|acceptance|out of scope|check|verify|test|fps|px|ms|seconds?|single file|one html file|no libraries|no assets");
function clean(raw) {
  return String(raw ?? "").replace(/<(ide_[a-z_]+|system-reminder|selection|open_file)[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<\/?pasted_content[^>]*>/gi, " ").trim();
}
function kindOf(text) {
  let best = null, top = 0, second = null, next = 0;
  for (const k of ORDER) {
    const s = count(text, KINDS[k]) * WEIGHT[k] + (k === "scene" ? Math.min(1, count(text, TECH)) : 0);
    if (s > top) {
      second = best;
      next = top;
      best = k;
      top = s;
    } else if (s > next) {
      second = k;
      next = s;
    }
  }
  return { kind: best, second, score: top };
}
var LISTED = Object.values(KINDS).concat(BUILD, SPEC_WORDS, TEXT_THING);
var known = (word) => LISTED.some((re) => {
  re.lastIndex = 0;
  const m = re.exec(word);
  re.lastIndex = 0;
  return m && m[0].length === word.length;
});
function decide(input) {
  const d2 = byLists(input);
  if (d2.forced) return beyondLists(d2.idea, known) ? { ...d2, kind: null, second: null } : d2;
  if (d2.raw || ["empty", "command", "not typed", "contains code", "command or build result", "already detailed"].includes(d2.reason)) return d2;
  if (d2.action === "upgrade" && mostlyLatin(d2.idea) && NEW_THING.test(d2.idea)) return d2;
  if (d2.action === "upgrade" && new RegExp("\\p{Script=Devanagari}", "u").test(d2.idea)) return d2;
  if (!beyondLists(d2.idea, known)) return d2;
  const n = wordsOf(d2.idea).length;
  if (n < 3 || n > 400) return { ...d2, action: "skip", reason: "too short or long to ask about", kind: null, second: null };
  return { ...d2, action: "ask", reason: "the model decides", kind: null, second: null };
}
function byLists(input) {
  const full = clean(input);
  const out = (action, reason, extra = {}) => ({ action, reason, kind: null, second: null, idea: full, promptOnly: false, forced: false, raw: false, ...extra });
  if (!full) return out("skip", "empty");
  if (/^[/!#]/.test(full)) return out("skip", "command");
  if (RAW.test(full)) return out("skip", "raw", { raw: true, idea: full.replace(RAW, "") });
  if (/^<(?:task-notification|cross-session-message|command-name|local-command|wake|bash-)/i.test(full)) return out("skip", "not typed");
  const promptOnly = PROMPT_ONLY.test(full);
  if (FORCE.test(full) || FORCE_LOOSE.test(full)) {
    const idea2 = full.replace(FORCE, "").trim() || full;
    const { kind: kind2, second: second2 } = kindOf(idea2);
    return out("upgrade", "asked for", { kind: kind2, second: second2, idea: idea2, forced: true, promptOnly: promptOnly || FORCE_LOOSE.test(full) });
  }
  const words = full.split(/\s+/).length;
  const { kind, second, score } = kindOf(full);
  const wantsBuild = count(full, BUILD) > 0;
  const hinglish = count(full, HINGLISH) > 0;
  const fresh = FRESH.test(full);
  if (/^(?:(?:npm|pnpm|yarn|bun|npx|git|pip|cargo|docker|node|python3?|sudo|cd) \S|(?:the )?build (?:is |has |keeps )?(?:fail|pass|broke|error|stuck|again|done))/i.test(full)) return out("skip", "command or build result");
  if (/```/.test(full) || /^\s+at .+:\d+/m.test(full)) return out("skip", "contains code");
  if (HOW_TO.test(full) && !ASK_TO_BUILD.test(full) && !/\b(?:show(?:s|ing)?|explain(?:s|ing)?|visuali[sz]\w*) (?:me )?how\b/i.test(full)) return out("skip", "question");
  if (QUESTION.test(full) && !ASK_TO_BUILD.test(full) && !(hinglish && /\bbana\b/i.test(full))) return out("skip", "question");
  if (TROUBLE.test(full) && !/^\s*(?:make|build|create)\b/i.test(full)) return out("skip", "fix");
  if (!fresh && (EDIT_START.test(full) || KAR_DO.test(full) || !NEW_THING.test(full) && (EDIT_REF.test(full) || EDIT_THE.test(full)))) return out("skip", "edit to existing work");
  const spec = count(full, SPEC_WORDS) + (full.match(/^\s*(?:[-*•]|\d+[.)])\s+/gm) || []).length;
  if (words >= 90 && spec >= 6) return out("skip", "already detailed", { kind, second });
  const textThing = count(full.replace(/\b(?:single |one |self-contained )*html (?:file|page)\b/gi, " "), TEXT_THING);
  if (SHOW_ME.test(full) && !textThing) return out("upgrade", "show me", { kind: kind && kind !== "scene" ? kind : "explainer", second: kind === "scene" ? "scene" : second, promptOnly });
  if (wantsBuild) {
    if (textThing && score < 2) return out("skip", "writing or small code, not a build");
    if (words < 3 && !kind) return out("skip", "too little to go on");
    if (!kind) {
      if (!count(full, STRONG) && /\b(?:i want|i need|give me|chahiye|chaiye)\b/i.test(full)) return out("skip", "no build named");
      return out("upgrade", "build idea", { kind: "scene", second: null, promptOnly });
    }
    return out("upgrade", "build idea", { kind, second, promptOnly });
  }
  if (kind && words >= 3 && !textThing && !/[?]\s*$/.test(full)) {
    const opens = /^(?:an?|one|ek)\s/i.test(full), tech = /three\.?js|webgpu|webgl|\bhtml\b|\b\d+ ?(?:s|sec|seconds)\b/i.test(full);
    const told = /\b(?:is|are|was|were|has|have|hai|tha|thi|told|said|asked|bought|saw|gave|sent)\b/i.test(full) && !/\b(?:where|that|with|jisme|jahan)\b/i.test(full);
    const picture = words >= 6 && /\b(?:through|over|under|into|inside|at night|at dawn|at dusk|in the rain|floating|flying|falling|glowing|ending)\b/i.test(full);
    if (!told && (opens && (score >= 2 || tech || picture || /\b(?:that|where|jo|jisme)\b/i.test(full)) || tech && score >= 1 && words <= 40)) return out("upgrade", "described build", { kind, second, promptOnly });
  }
  return out("skip", "no build asked for", { kind, second });
}
var readable = (text) => !beyondLists(text, known) || new RegExp("\\p{Script=Devanagari}", "u").test(text);

// src/core/moves.json
var moves_default = {
  machine: [
    "Machine or object",
    [
      "The proper names of the parts that matter, their rough proportions, and what drives what, from the power source to the last moving part.",
      "Materials per part: where paint has worn to metal, where oil has darkened a joint, where hands have polished a grip.",
      "It opens or works in stages that each reveal something new. At its fullest every part is separate, lit and in frame. Then it closes exactly as it was.",
      "Something real flows, burns or turns inside while it is open, so it is a working thing and not a diagram.",
      "One control a person would grab first, and what they see change along the whole chain when they do.",
      "A live drawing or gauge that reads the same state the machine runs on."
    ],
    [
      "It reads as generic boxes and cylinders: the outline alone does not say which machine it is.",
      "Parts float, pass through each other or turn at speeds that do not match their gears.",
      "The machine is small in the frame, or cropped when it opens.",
      "Everything is the same grey metal under flat light."
    ]
  ],
  game: [
    "Game",
    [
      "The one action that must feel good: what the hand does, the wind-up, the hit, the pause, the recovery, and what the player sees and hears back.",
      "Two or three choices that play differently, not just look different.",
      "A threat or a clock that rises, so minute three is not minute one.",
      "State shown on the character or the world before adding a meter.",
      "Whole loop: start, play, result, restart, and a way out when the player is stuck. Playable within three seconds of opening.",
      "The place it happens in, with its own weather, people or habits that react to the player."
    ],
    [
      "The world is empty: a flat ground, a few boxes, identical copies in rows.",
      "The character slides instead of stepping, or hits have no weight.",
      "The camera hides what the player needs, or shows the back of a wall.",
      "It starts on a menu or a wall of instructions, or it cannot be lost, won or restarted.",
      "Signs, text or the player are too dark or too small to read."
    ]
  ],
  simulation: [
    "Simulation",
    [
      "The rule that causes the result, in one line, and a ban on scripting the result.",
      "How things look at three moments: at rest, building up, and at the peak.",
      "Numbers on screen are read from the live state.",
      "One control that visibly changes the outcome, and what both ends of it look like.",
      "Scale cues, so the size is felt: something a person knows beside it.",
      "The light and the angle that flatter this material most."
    ],
    [
      "Smoke, cloud or foam looks like piles of balls or cotton.",
      "Glow burns the picture to white, or the scene is so dark the effect is lost.",
      "Liquid or lava looks like a flat sticker on the surface, with no thickness, crust or flow.",
      "It only looks right at one setting, and breaks at zero or at the maximum.",
      "Something invisible, like a shock wave, wind or heat, is drawn as a glass shell or lines, instead of shown by what it moves."
    ]
  ],
  scene: [
    "3D scene or shader",
    [
      "The hour, the weather and the one main light, bright enough to read the subject even at night.",
      "Something near that frames the view, the subject in the middle, something far that gives scale.",
      "Signs that people were just here: a warm cup, a chair pushed back, wet footprints.",
      "Things that are the same kind but never the same copy: tilt, wear, size, color.",
      "One thing that reacts to the visitor, and one thing that lives by itself.",
      "A slow camera path that ends on the best view."
    ],
    [
      "Too dark, or washed out by glow or fog, so the subject is lost.",
      "The hero is small, cropped or hidden behind the foreground.",
      "Plants look like rocks, people like pegs, cloth like plastic.",
      "Dust, rain or snow is drawn as big white dots.",
      "Objects hover: no contact shadow, no dent, no reflection where they meet the ground.",
      "Any sign or writing in the scene cannot be read."
    ]
  ],
  film: [
    "Film or motion",
    [
      "Exact length and frame shape.",
      "Three to six timed beats, with quiet before the big one, and what the last frame holds on.",
      "One object or line carried through every shot, so the cuts feel like one move.",
      "How things enter and leave: fast out, slow in, with overlap, never everything at once.",
      "What is heard at each beat, if it has sound.",
      "Every frame is computed from time, so any second can be opened directly."
    ],
    [
      "It is a slideshow: things fade in, sit still and fade out.",
      "Text is on screen for less time than it takes to read, or sits over busy parts.",
      "Every move has the same speed and easing.",
      "The best idea arrives after people have stopped watching.",
      "The join between two shots or scales shows, because nothing is on screen on both sides of it."
    ]
  ],
  app: [
    "App or tool",
    [
      "The first minute of use, step by step, as a person would do it.",
      "One main action per screen, and what it looks like the moment it works.",
      "The one thing it does better than a notes app or a spreadsheet, for this exact user.",
      "Real empty, loading and error states, written in the user's own words.",
      "It keeps the user's data after a reload, and lets them take it out.",
      "What is out of scope for this version."
    ],
    [
      "Buttons that do nothing, or sample data pretending to be real.",
      "It looks like a template: grey cards, a sidebar and charts nobody asked for.",
      "It breaks on a phone, with an empty list or with a very long name.",
      "A mistake cannot be undone."
    ]
  ],
  site: [
    "Website or UI",
    [
      "The one thing a visitor should do or remember, and the first screen that makes it happen.",
      "Their real content. Gaps are marked clearly instead of inventing facts, reviews or stats.",
      "A layout idea that comes from this subject and would look wrong on another site.",
      "Type with a job: one voice for headlines, one for reading, with real size contrast.",
      "One accent color, used only where it means something.",
      "One moment of motion or touch that explains the subject, and stillness elsewhere."
    ],
    [
      "The default look: purple gradients, three equal cards, emoji icons, pill badges, everything centered.",
      "A headline that could sell anything.",
      "Something is cut off or overlaps at 390 px wide.",
      "Text over a picture that cannot be read."
    ]
  ],
  explainer: [
    "Explainer",
    [
      "The one question it answers, in plain words.",
      "The common wrong guess first, then what really happens.",
      "One picture that carries the whole idea and grows step by step, instead of a new picture each time.",
      "One control that lets the viewer prove it, and the moment it surprises them.",
      "Numbers are computed, not typed in.",
      "Something from daily life at the right scale, so the size or speed is felt."
    ],
    [
      "It is paragraphs with decoration beside them.",
      "The picture shows the parts but not the cause.",
      "Labels sit far from what they name, or overlap.",
      "It is wrong in a detail a teacher would catch."
    ]
  ],
  art: [
    "2D or pixel art",
    [
      "Fixed grid or canvas size and a small fixed palette, with each color's job.",
      "The outline first: the pose reads as a solid black shape.",
      "Two to four named poses or states, how many frames each, and what overlaps (cloth, hair, tail).",
      "One light with a hard edge that changes when the action happens.",
      "For pixel art, everything snaps to the grid, at 8 to 12 frames a second."
    ],
    [
      "Blurry scaling, mixed pixel sizes or soft gradients.",
      "It moves by sliding a still picture.",
      "The shape cannot be recognized at small size.",
      "Shading follows every edge instead of one light."
    ]
  ],
  agent: [
    "Agent job",
    [
      "What to read before starting, and what must not be touched.",
      "Stages, each with a check that can fail and the evidence to show for it.",
      "A fresh reviewer who sees the result and the goal, never the builder's claims.",
      "What to do when a stage fails twice.",
      "When to stop, and what needs the user's yes first."
    ],
    [
      "It reports success without running anything.",
      "It fixes the test instead of the problem.",
      "It widens the job.",
      "It stops at a plan."
    ]
  ]
};

// src/core/lessons.json
var lessons_default = [
  {
    kind: "machine",
    tags: "cannon history physics drawing",
    lesson: "Asked for live technical drawings beside the 3D model, so every angle had to come from the same working parts.",
    by: "@thebuggeddev",
    url: "https://x.com/thebuggeddev/status/2107449104926482912"
  },
  {
    kind: "art",
    tags: "pixel character wizard animation",
    lesson: "Fixed a tiny grid, a small palette and four named poses. Movement is smooth inside and snaps to pixels when drawn.",
    by: "@zacxbt",
    url: "https://x.com/zacxbt/status/2103808699466944604"
  },
  {
    kind: "simulation",
    tags: "evolution life biology ocean",
    lesson: "Gave a timeline of what must exist early and late, and asked that each change be visible on the creature.",
    by: "@yume_arasaki",
    url: "https://x.com/yume_arasaki/status/2096040448477515874"
  },
  {
    kind: "film",
    tags: "promo product brand video",
    lesson: "The builder never judges its own film. A new critic measures frozen time, contrast and loudness each round.",
    by: "@everestchris6",
    url: "https://x.com/everestchris6/status/2104965415164399895"
  },
  {
    kind: "film",
    tags: "music demo beat fractal",
    lesson: "One object carries a single unbroken shot. The track is measured first and drives the picture.",
    by: "@Xanares",
    url: "https://x.com/Xanares/status/2105770390924738984"
  },
  {
    kind: "simulation",
    tags: "marble computer logic mechanical",
    lesson: "The answer must be read from the physical toggles, so the machine cannot fake its sum in code.",
    by: "@GodsBoy7777",
    url: "https://x.com/GodsBoy7777/status/2103117450854150194"
  },
  {
    kind: "game",
    tags: "racing car track vehicle",
    lesson: "Each vehicle has its own weight, grip and boost, slower ones win some other way, and a stuck car returns to the road.",
    by: "@_nieGRAMotny_",
    url: "https://x.com/_nieGRAMotny_/status/2103128800909197521"
  },
  {
    kind: "film",
    tags: "promo product launch saas",
    lesson: "Cuts land on measured beats, and a ban list removes the tired effects.",
    by: "@twoclipping",
    url: "https://x.com/twoclipping/status/2102554209166000267"
  },
  {
    kind: "scene",
    tags: "history street city old building",
    lesson: "Built a source list with confidence levels first, so every building traces back to a fact.",
    by: "@alexalbert__",
    url: "https://x.com/alexalbert__/status/2102466523164274839"
  },
  {
    kind: "explainer",
    tags: "house construction building layers",
    lesson: "One model shown in clear stages, plus an x-ray view of what the walls hide.",
    by: "@techartist_",
    url: "https://x.com/techartist_/status/2105350783416021472"
  },
  {
    kind: "game",
    tags: "robot pet character cozy",
    lesson: "Set where the time must go, in order, and what to drop. Battery shows on the robot, not on a bar.",
    by: "@zeuuss_01",
    url: "https://x.com/zeuuss_01/status/2097004192627933279"
  },
  {
    kind: "simulation",
    tags: "domino chain physics scale",
    lesson: "One true physical ratio explains why the chain can grow from small to huge.",
    by: "@techartist_",
    url: "https://x.com/techartist_/status/2107514291213697078"
  },
  {
    kind: "film",
    tags: "typography text speech quote",
    lesson: "Only three camera moves, each with a purpose, and every phrase is held still before it travels.",
    by: "@Gdgtify",
    url: "https://x.com/Gdgtify/status/2105669567036989608"
  },
  {
    kind: "machine",
    tags: "engine jet turbine aircraft",
    lesson: "Lists the real parts, then explode, exact reassemble and one line per part on hover.",
    by: "@aichrislee",
    url: "https://x.com/aichrislee/status/2106535528149479847"
  },
  {
    kind: "film",
    tags: "music piano cat drawing",
    lesson: "One timeline drives both sound and hands, so the paws hit the keys that are sounding.",
    by: "@0xCodez",
    url: "https://x.com/0xCodez/status/2104257855142474136"
  },
  {
    kind: "film",
    tags: "car race crew pit",
    lesson: "A real job with a fixed crew size and a fixed length makes a complete little story.",
    by: "@rubenssoto_ai",
    url: "https://x.com/rubenssoto_ai/status/2108512810774802657"
  },
  {
    kind: "scene",
    tags: "car snow night drive mountain",
    lesson: "Two places in one short trip: the road, then the frozen lake. Length and engine named, nothing else.",
    by: "@0chob",
    url: "https://x.com/0chob/status/2131729096291889653"
  },
  {
    kind: "scene",
    tags: "train winter night village",
    lesson: "A path with three stops: viaduct, snow, village. The camera has somewhere to go.",
    by: "@athensxbt",
    url: "https://x.com/athensxbt/status/2131474505310577138"
  },
  {
    kind: "scene",
    tags: "garden sand touch calm zen",
    lesson: "Exact groove counts and one low sun, so each stroke throws a visible shadow.",
    by: "@arixxbt",
    url: "https://x.com/arixxbt/status/2108541814718292438"
  },
  {
    kind: "game",
    tags: "plane flight flying simulator",
    lesson: "A small goal, takeoff to landing, turned a flying scene into a game with an end.",
    by: "@adxtyahq",
    url: "https://x.com/adxtyahq/status/2096236137266512181"
  },
  {
    kind: "machine",
    tags: "engine car piston",
    lesson: "The spark, piston and crank must happen in the right order for the thing to look alive.",
    by: "@aichrislee",
    url: "https://x.com/aichrislee/status/2107260223907922082"
  },
  {
    kind: "site",
    tags: "ui redesign app screens",
    lesson: "Name each failure exactly before changing anything, and list the stock looks to remove.",
    by: "@MomenBuilds",
    url: "https://x.com/MomenBuilds/status/2132516709747642625"
  },
  {
    kind: "simulation",
    tags: "fluid smoke volcano lava",
    lesson: "Named the real method for the smoke, so it could not be a looped effect.",
    by: "@pagustafsson",
    url: "https://x.com/pagustafsson/status/2108936279081566609"
  },
  {
    kind: "app",
    tags: "chart trading dashboard tool",
    lesson: "Ends with a done-when list a person can act out, and says what is out of scope.",
    by: "@qwinsi0x",
    url: "https://x.com/qwinsi0x/status/2132939951754846461"
  },
  {
    kind: "site",
    tags: "food product interactive cute",
    lesson: "Each item has its own face and reaction, and one satisfying action is described step by step.",
    by: "@mech_eng_dev",
    url: "https://x.com/mech_eng_dev/status/2096019217698967809"
  },
  {
    kind: "film",
    tags: "story emotion light cathedral",
    lesson: "Darkness and silence first, then one small event lets the light back in.",
    by: "@AGIOyaZ",
    url: "https://x.com/AGIOyaZ/status/2103167623303397647"
  },
  {
    kind: "film",
    tags: "story robot rain music",
    lesson: "Every note turns on one window, so the music visibly changes the city.",
    by: "@kopert0x",
    url: "https://x.com/kopert0x/status/2104961082880098349"
  },
  {
    kind: "simulation",
    tags: "folding box paper packaging",
    lesson: "Assumed sizes are marked as assumptions and are easy to change.",
    by: "@Salmaaboukarr",
    url: "https://x.com/Salmaaboukarr/status/2096612394281603144"
  },
  {
    kind: "scene",
    tags: "surprise miniature food world tiny",
    lesson: "An everyday object opens to show a whole place inside. The idea alone does the work.",
    by: "@noclipepe",
    url: "https://x.com/noclipepe/status/2130749005462204886"
  },
  {
    kind: "machine",
    tags: "watch clock gears time",
    lesson: "Names the hidden movement parts and what each one does to the next.",
    by: "@aichrislee",
    url: "https://x.com/aichrislee/status/2107622585307476025"
  },
  {
    kind: "game",
    tags: "island crab character collect adventure",
    lesson: "Gives body parts as fractions, says what each must not look like, and adds one idle habit.",
    by: "@zeuuss_01",
    url: "https://x.com/zeuuss_01/status/2096337879173591171"
  },
  {
    kind: "film",
    tags: "snow chase action mountain",
    lesson: "One chase with a start, a threat and an arrival, told in one line.",
    by: "@athensxbt",
    url: "https://x.com/athensxbt/status/2132106393951846475"
  },
  {
    kind: "simulation",
    tags: "animal walk body muscle",
    lesson: "No keyframes allowed, so the walk has to come from the body itself.",
    by: "@atif_0075",
    url: "https://x.com/atif_0075/status/2107568937764639088"
  },
  {
    kind: "simulation",
    tags: "train metro city transport map",
    lesson: "Real lines and live data, with two ways to take part: ride or drive.",
    by: "@Dimillian",
    url: "https://x.com/Dimillian/status/2131480908460957867"
  },
  {
    kind: "game",
    tags: "tea chai market bazaar run",
    lesson: "A tiny job with an obvious risk: carry the tray through the crowd and do not spill.",
    by: "@cagkankantarci",
    url: "https://x.com/cagkankantarci/status/2131767782492508490"
  },
  {
    kind: "art",
    tags: "clay desk loop stop motion",
    lesson: "Few objects, an exact frame count and a low frame rate give the handmade feel.",
    by: "@wikiwayne",
    url: "https://x.com/wikiwayne/status/2107951058584486055"
  },
  {
    kind: "film",
    tags: "space science light sun",
    lesson: "Every bounce on screen is a click in the sound, because both read the same data.",
    by: "@apoorvjain25",
    url: "https://x.com/apoorvjain25/status/2104818940467945542"
  },
  {
    kind: "game",
    tags: "fish grow aquarium ocean level",
    lesson: "Growth opens the next bigger place, so progress changes the whole world.",
    by: "@AVachaspat92841",
    url: "https://x.com/AVachaspat92841/status/2096156244180664627"
  },
  {
    kind: "scene",
    tags: "lamp lava glass glow",
    lesson: "Describes how the wax rises, stretches and splits, not that it should look good.",
    by: "@juancarlos17626",
    url: "https://x.com/juancarlos17626/status/2108301453907382690"
  },
  {
    kind: "explainer",
    tags: "server network api outage",
    lesson: "A big visible system and one button that breaks it.",
    by: "@Decoded08",
    url: "https://x.com/Decoded08/status/2132076811538289091"
  },
  {
    kind: "explainer",
    tags: "network growth math users",
    lesson: "One slider lets the viewer cause the growth being explained.",
    by: "@Drake5112",
    url: "https://x.com/Drake5112/status/2108394129000661428"
  },
  {
    kind: "explainer",
    tags: "ai question data center gpu",
    lesson: "Follows one question from the phone to a transistor and back with the answer.",
    by: "@adomicael",
    url: "https://x.com/adomicael/status/2104977482818707503"
  },
  {
    kind: "machine",
    tags: "phone smartphone parts",
    lesson: "A slider takes it apart, and clicking a part isolates it.",
    by: "@zairalaraib_",
    url: "https://x.com/zairalaraib_/status/2096685163111694556"
  },
  {
    kind: "app",
    tags: "sport analysis video coach",
    lesson: "Shows the better move as a shadow beside the real one, so advice is seen.",
    by: "@gherget",
    url: "https://x.com/gherget/status/2131806638306734255"
  },
  {
    kind: "agent",
    tags: "robot mech reference images",
    lesson: "Told what to do when references disagree: choose, stay consistent, and prove it in motion.",
    by: "@vatro_vrbanic",
    url: "https://x.com/vatro_vrbanic/status/2095975726558392570"
  },
  {
    kind: "agent",
    tags: "realism review loop reviewers",
    lesson: "Fresh reviewers were asked only whether each clip was real or fake, and why.",
    by: "@sharifshameem",
    url: "https://x.com/sharifshameem/status/2131470229683548483"
  },
  {
    kind: "agent",
    tags: "shooter playtest parallel build",
    lesson: "Play the real thing, capture it, criticize it, fix the weakest part, and repeat.",
    by: "@Dimillian",
    url: "https://x.com/Dimillian/status/2135450206284214565"
  },
  {
    kind: "agent",
    tags: "team app boss models",
    lesson: "One lead model reads a one-page idea and hands parts to the others.",
    by: "@mika_systems",
    url: "https://x.com/mika_systems/status/2131505029903515655"
  },
  {
    kind: "site",
    tags: "match design screenshot compare",
    lesson: "Compare the page with the reference picture and repeat until they match.",
    by: "@Layton_Gott",
    url: "https://x.com/Layton_Gott/status/2130424968366211390"
  },
  {
    kind: "app",
    tags: "map data real insight",
    lesson: "Asks real data to show one surprising thing, not just to look like a map.",
    by: "@emollick",
    url: "https://x.com/emollick/status/2136151116970971512"
  }
];

// src/core/kit.mjs
var RULES = `Write the prompt a top creator would have spent an hour on. The builder must be able to see the finished thing in its head from your words, and be able to fail it. Plan it privately first: picture the best real or filmed version of this subject, decide what people would replay, then decide what usually goes wrong. Only then write.

Keep their words true
1. Keep their subject, names, numbers, tools and limits exactly. Read typos, voice typing, slang and mixed languages for what they mean. What they asked for stays the hero. Your ideas serve it and never crowd it.
2. If they name someone else's game, film or character, keep the genre and feel, and give it an original name, look, characters and levels. Say so in one line.
3. Choose defaults instead of asking. Ask one question only if the build needs a file or fact that only they have.
4. Write the prompt, its headings and your reply in the language they typed in, so they can check every line. If they mix two languages or type theirs in Latin letters, like Hinglish or Arabizi, write the prompt in plain English. Words that appear inside the build (titles, buttons, signs, speech) are in the language its audience reads, with that script's real letters, joins and direction, unless they say otherwise.

Build the prompt from these parts, in this order. Skip a part only when it has nothing real to say for this subject.
- THE SHOT: one or two sentences. The thing, where the viewer stands, and the moment they would replay.
- THE TWIST: one specific idea that belongs to this subject and that nobody would get from the plain request. It shows itself in the first 15 seconds, without a click, a caption or luck.
- WHAT IT IS MADE OF: 6 to 12 real, named parts or things, each with a size, material, wear or color that can be drawn. Use the proper names for the parts. Say what the hero must never be mistaken for.
- HOW IT MOVES: weight, timing and contact, as causes: this pushes that, so this happens. Name the small thing that shows contact (a dent, a splash, dust, a lean, a shadow that meets the foot). For a game: the one action that must feel good, how it feels in the hand, and the whole loop from start to restart.
- LOOK: the hour, the main light and where it comes from, three or four colors with a job each, and the camera. The hero is readable at the size of a phone thumbnail, whole in the frame, and brighter or darker than what is behind it. The first frame is already a finished picture.
- BEATS: for a film or an intro, what happens at which second, with quiet before the big one. When the viewer or a cause decides the timing, give the order of events and what triggers each, not seconds, so nobody scripts it.
- NO FAKES: the shortcut a lazy build would take on the main point, forbidden in one line. Say what must cause what. Say how smoke, water, fire, cloth or skin must look from where the viewer stands, and never how to code it.
- ORDER OF EFFORT: at most two hard things that get most of the work, then the rest, then what may ship plain. Then the clich\xE9s and extras to leave out.
- DONE WHEN: 4 to 6 checks that can fail. Include one at thumbnail size, one across a strip of frames over time, and one after the main action or tap.
- LOOP: the loop block below, fitted to this build.

Length and voice
5. Usually 250 to 550 words for games, scenes, machines, films, simulations and rich sites. 100 to 280 for a small tool, a simple page or pixel art. Length is earned: every line changes what gets built and could be checked. Cut lines that any good builder would do anyway.
6. Concrete nouns and numbers beat adjectives. "Rust streaks under each rivet" works, "highly detailed" does nothing. No role-play, no "stunning" or "world-class", no politeness, no invented facts, reviews or stats, no menus or settings nobody asked for.
7. Never cap the richness, the size or the scenery. Give direction, not code: no library lists, shader recipes or file layouts unless they asked.
8. Before you show it, read it as the builder. If a line could sit in a prompt for a different subject, sharpen it or cut it. If the twist would work for any subject, find another one.`;
var LOOP = `Work in rounds, not in one pass.
1. Build the whole thing rough, end to end, so every part exists.
2. Look at it: open it and take pictures at the named moments, at thumbnail size, and right after the main action. Read the console.
3. Judge it like a stranger who has seen the real thing. Write down the three weakest points against the DONE WHEN list, worst first. If you can start a fresh reviewer, give it only the pictures and the goal, never your own claims.
4. Fix the worst one properly, even if that means rebuilding that part. Then look again.
Do at least three rounds. Stop when every check passes and nothing on screen looks like a placeholder. If you cannot see the result here, check each point in the code, and say plainly that it was not seen running.`;
var tokens = (s) => new Set(String(s).toLowerCase().match(new RegExp("\\p{L}[\\p{L}\\p{N}]{2,}", "gu")) || []);
function lessonsFor(idea2, kind, second, n = 3) {
  const words = tokens(idea2);
  return lessons_default.map((l, i) => {
    let s = l.kind === kind ? 3 : l.kind === second ? 1.2 : 0;
    for (const t of l.tags.split(" ")) if (words.has(t) || words.has(t + "s") || t.endsWith("s") && words.has(t.slice(0, -1))) s += 2;
    return { l, s, i };
  }).filter((x) => x.s >= 1.2).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, n).map((x) => x.l);
}
function movesFor(kind, second) {
  if (!moves_default[kind]) return `Decide which kind of build this is, then use that line. Reword what fits, never copy it. Put the failures into NO FAKES and DONE WHEN, in words that fit this subject:
` + Object.values(moves_default).map(([n, l, w2]) => `- ${n}: ${l.slice(0, 2).join(" ")} Usually goes wrong: ${w2.slice(0, 2).join(" ")}`).join("\n");
  const [name, list, watch] = moves_default[kind];
  let out = `Good material for this kind (${name}). Reword what fits, never copy the list:
` + list.map((m) => `- ${m}`).join("\n");
  if (second && moves_default[second]) out += `
- It may also be: ${moves_default[second][0]}. You can borrow this: ${moves_default[second][1][0]}`;
  return `${out}

Where builds like this usually go wrong. Put the two or three likeliest into NO FAKES and DONE WHEN, in words that fit this subject:
` + watch.map((m) => `- ${m}`).join("\n");
}
function kit(idea2, d2, { links = false } = {}) {
  const { kind, second } = d2;
  const lessons = lessonsFor(idea2, kind, second).map((l) => `- ${l.lesson}${links ? ` (${l.by}, ${l.url})` : ""}`).join("\n");
  return `HOW TO WRITE IT
${RULES}

THE LOOP BLOCK
${LOOP}

${movesFor(kind, second)}

${lessons ? `What worked in the closest real builds:
${lessons}` : ""}`.trim();
}
function steps(promptOnly) {
  return promptOnly ? "Reply with the upgraded prompt in one code block, then one line naming the choices you made for them. Stop there and do not build it." : 'Reply first with "Upgraded prompt:" and the upgraded prompt in one code block, then one line naming the choices you made for them, so they can swap any. Then build from the upgraded prompt straight away, in the same turn, and really run its loop: do not call it finished after the first pass. Do not wait for approval, unless the build would spend money, publish, send or delete something.';
}
var FILLER = /\b(?:stunning|breathtaking|world-class|jaw-dropping|mind-blowing|award-winning|cutting-edge|state-of-the-art|act as|you are an? (?:expert|senior|world))\b/gi;
function lint(idea2, upgraded) {
  const problems = [];
  const n = wordsOf(upgraded).length, raw = wordsOf(idea2).length;
  if (n > Math.max(650, raw * 2)) problems.push(`Too long: ${n} words. Cut to about 500.`);
  if (n < 60) problems.push(`Too short: ${n} words.`);
  const filler = [...new Set((upgraded.match(FILLER) || []).map((x) => x.toLowerCase()))].filter((f) => !idea2.toLowerCase().includes(f));
  if (filler.length) problems.push(`Remove filler: ${filler.join(", ")}.`);
  const lost = [...new Set(idea2.match(/\d+(?:[.:]\d+)?/g) || [])].filter((x) => !upgraded.includes(x));
  if (lost.length) problems.push(`Their numbers went missing: ${lost.join(", ")}.`);
  if (!mostlyLatin(upgraded) || !/\b(?:the|and|with)\b/i.test(upgraded)) return problems;
  if (!/\b(?:check|verify|confirm|test|proof|prove|look at)\b/i.test(upgraded)) problems.push("No check at the end.");
  if (!/\b(?:rounds?|loop|again|repeat|until)\b/i.test(upgraded)) problems.push("No build, look and fix loop.");
  return problems;
}

// src/desktop/bridge.mjs
function kindOfSafe(idea2) {
  const d2 = decide(idea2);
  const text = d2.idea || clean(idea2);
  const k = readable(text) ? kindOf(text) : { kind: null, second: null };
  return { ...d2, idea: text, kind: d2.kind || k.kind, second: d2.second || k.second };
}

// src/core/ollama.mjs
async function rewriteLocal(idea2, d2, { model: model2, host: host2 = "http://127.0.0.1:11434", timeoutMs = 12e4 } = {}) {
  const base = (/^https?:\/\//.test(host2) ? host2 : `http://${host2}`).replace(/\/+$/, "");
  const system = `You rewrite a rough idea into a build prompt for a coding model.

${kit(idea2, d2)}

Reply with the rewritten prompt only. No title, no code fence, no comments.`;
  const messages = [{ role: "system", content: system }, { role: "user", content: `Rough idea:
${idea2}` }];
  const ask = async () => {
    let res;
    try {
      res = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: AbortSignal.timeout(timeoutMs),
        body: JSON.stringify({ model: model2, messages, stream: false, options: { temperature: 0.6, num_ctx: 8192 } })
      });
    } catch (e) {
      throw new Error(e?.name === "TimeoutError" ? `Ollama took longer than ${Math.round(timeoutMs / 1e3)} seconds.` : `Could not reach Ollama at ${base}. Is it running?`);
    }
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Ollama said: ${body.error || res.status}`);
    const text2 = String(body.message?.content || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim().replace(/^```[a-z]*\n?|\n?```$/g, "").trim();
    if (!text2) throw new Error("Ollama returned an empty answer.");
    return text2;
  };
  let text = await ask();
  let problems = lint(idea2, text);
  if (problems.length) {
    messages.push({ role: "assistant", content: text }, { role: "user", content: `Fix these and reply with the full prompt only:
- ${problems.join("\n- ")}` });
    try {
      const again = await ask();
      const left = lint(idea2, again);
      if (left.length <= problems.length) {
        text = again;
        problems = left;
      }
    } catch {
    }
  }
  return { text, problems };
}

// src/cli/tadka.src.mjs
var args = process.argv.slice(2);
var HELP = `Tadka: turn a rough idea into a strong build prompt.

  npx github:mananbharti/tadka --model qwen3:8b "ek auto rickshaw game bana do"   rewrite with your Ollama model
  npx github:mananbharti/tadka --kit "ek auto rickshaw game bana do"              text to paste into any AI chat

  --model NAME   any model you have in Ollama (or set TADKA_OLLAMA_MODEL)
  --host URL     default http://127.0.0.1:11434 (or set TADKA_OLLAMA_HOST)
You can also pipe the idea in. Only the prompt goes to standard output, so you can send it to clip or wl-copy.`;
var take = (name) => {
  const i = args.indexOf(name);
  if (i < 0) return void 0;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
var flag = (name) => {
  const i = args.indexOf(name);
  if (i < 0) return false;
  args.splice(i, 1);
  return true;
};
var fail = (m) => {
  console.error(m);
  process.exit(1);
};
if (flag("--help") || flag("-h")) {
  console.log(HELP);
  process.exit(0);
}
var model = take("--model") || process.env.TADKA_OLLAMA_MODEL;
var host = take("--host") || process.env.TADKA_OLLAMA_HOST || void 0;
var onlyKit = flag("--kit");
var idea = args.join(" ").trim();
if (!idea && !process.stdin.isTTY) {
  for await (const c of process.stdin) idea += c;
  idea = idea.trim();
}
if (!idea) fail(HELP);
var d = kindOfSafe(idea);
if (onlyKit) {
  console.log(`Rewrite my rough idea into a stronger build prompt, using this kit. ${steps(false)}

MY WORDS
${d.idea}

${kit(d.idea, d)}`);
} else {
  if (!model) fail("Pick a model with --model NAME, or use --kit to get text you can paste into any AI chat.");
  try {
    const { text, problems } = await rewriteLocal(d.idea, d, { model, ...host ? { host } : {} });
    console.log(text);
    if (problems.length) console.error(`
Worth a look: ${problems.join(" ")}`);
  } catch (e) {
    fail(e.message);
  }
}
