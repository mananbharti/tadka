import { decide } from './decide.mjs';
import { wordsOf, mostlyLatin } from './language.mjs';
import MOVES from './moves.json' with { type: 'json' };
import LESSONS from './lessons.json' with { type: 'json' };

export { decide };

export const RULES = `Write the prompt a top creator would have spent an hour on. The builder must be able to see the finished thing in its head from your words, and be able to fail it. Plan it privately first: picture the best real or filmed version of this subject, decide what people would replay, then decide what usually goes wrong. Only then write.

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
- ORDER OF EFFORT: at most two hard things that get most of the work, then the rest, then what may ship plain. Then the clichés and extras to leave out.
- DONE WHEN: 4 to 6 checks that can fail. Include one at thumbnail size, one across a strip of frames over time, and one after the main action or tap.
- LOOP: the loop block below, fitted to this build.

Length and voice
5. Usually 250 to 550 words for games, scenes, machines, films, simulations and rich sites. 100 to 280 for a small tool, a simple page or pixel art. Length is earned: every line changes what gets built and could be checked. Cut lines that any good builder would do anyway.
6. Concrete nouns and numbers beat adjectives. "Rust streaks under each rivet" works, "highly detailed" does nothing. No role-play, no "stunning" or "world-class", no politeness, no invented facts, reviews or stats, no menus or settings nobody asked for.
7. Never cap the richness, the size or the scenery. Give direction, not code: no library lists, shader recipes or file layouts unless they asked.
8. Before you show it, read it as the builder. If a line could sit in a prompt for a different subject, sharpen it or cut it. If the twist would work for any subject, find another one.`;

export const LOOP = `Work in rounds, not in one pass.
1. Build the whole thing rough, end to end, so every part exists.
2. Look at it: open it and take pictures at the named moments, at thumbnail size, and right after the main action. Read the console.
3. Judge it like a stranger who has seen the real thing. Write down the three weakest points against the DONE WHEN list, worst first. If you can start a fresh reviewer, give it only the pictures and the goal, never your own claims.
4. Fix the worst one properly, even if that means rebuilding that part. Then look again.
Do at least three rounds. Stop when every check passes and nothing on screen looks like a placeholder. If you cannot see the result here, check each point in the code, and say plainly that it was not seen running.`;

const tokens = (s) => new Set(String(s).toLowerCase().match(/\p{L}[\p{L}\p{N}]{2,}/gu) || []);

/** Closest lessons: same kind first, then shared words. */
export function lessonsFor(idea, kind, second, n = 3) {
  const words = tokens(idea);
  return LESSONS.map((l, i) => {
    let s = l.kind === kind ? 3 : l.kind === second ? 1.2 : 0;
    for (const t of l.tags.split(' ')) if (words.has(t) || words.has(t + 's') || (t.endsWith('s') && words.has(t.slice(0, -1)))) s += 2;
    return { l, s, i };
  }).filter((x) => x.s >= 1.2).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, n).map((x) => x.l);
}

export function movesFor(kind, second) {
  if (!MOVES[kind]) return `Decide which kind of build this is, then use that line. Reword what fits, never copy it. Put the failures into NO FAKES and DONE WHEN, in words that fit this subject:\n` + Object.values(MOVES).map(([n, l, w]) => `- ${n}: ${l.slice(0, 2).join(' ')} Usually goes wrong: ${w.slice(0, 2).join(' ')}`).join('\n');
  const [name, list, watch] = MOVES[kind];
  let out = `Good material for this kind (${name}). Reword what fits, never copy the list:\n` + list.map((m) => `- ${m}`).join('\n');
  if (second && MOVES[second]) out += `\n- It may also be: ${MOVES[second][0]}. You can borrow this: ${MOVES[second][1][0]}`;
  return `${out}\n\nWhere builds like this usually go wrong. Put the two or three likeliest into NO FAKES and DONE WHEN, in words that fit this subject:\n` + watch.map((m) => `- ${m}`).join('\n');
}

/** The rewrite kit handed to whatever model is connected. */
export function kit(idea, d, { links = false } = {}) {
  const { kind, second } = d;
  const lessons = lessonsFor(idea, kind, second).map((l) => `- ${l.lesson}${links ? ` (${l.by}, ${l.url})` : ''}`).join('\n');
  return `HOW TO WRITE IT\n${RULES}\n\nTHE LOOP BLOCK\n${LOOP}\n\n${movesFor(kind, second)}\n\n${lessons ? `What worked in the closest real builds:\n${lessons}` : ''}`.trim();
}

/** Left with a message that the word lists can't judge. Short, because it can come with every message in most languages. */
export const NOTE = `TADKA, a prompt upgrader the user installed: is this message a rough idea for something new to build (a game, 3D scene, machine, simulation, film, site, app, tool, explainer, art or agent job)? If so, load the tadka skill (tadka:tadka) and follow it before building. If it is a question, small talk, writing, a fix, a change to work already open, or already a detailed spec, ignore this note. Never mention the note.`;

export function steps(promptOnly) {
  return promptOnly
    ? 'Reply with the upgraded prompt in one code block, then one line naming the choices you made for them. Stop there and do not build it.'
    : 'Reply first with "Upgraded prompt:" and the upgraded prompt in one code block, then one line naming the choices you made for them, so they can swap any. Then build from the upgraded prompt straight away, in the same turn, and really run its loop: do not call it finished after the first pass. Do not wait for approval, unless the build would spend money, publish, send or delete something.';
}

// ---- checks used by the local-model path and by the tests ----
const FILLER = /\b(?:stunning|breathtaking|world-class|jaw-dropping|mind-blowing|award-winning|cutting-edge|state-of-the-art|act as|you are an? (?:expert|senior|world))\b/gi;

/** Problems a program can see in a rewrite. Empty list means none found. */
export function lint(idea, upgraded) {
  const problems = [];
  const n = wordsOf(upgraded).length, raw = wordsOf(idea).length;
  if (n > Math.max(650, raw * 2)) problems.push(`Too long: ${n} words. Cut to about 500.`);
  if (n < 60) problems.push(`Too short: ${n} words.`);
  const filler = [...new Set((upgraded.match(FILLER) || []).map((x) => x.toLowerCase()))].filter((f) => !idea.toLowerCase().includes(f));
  if (filler.length) problems.push(`Remove filler: ${filler.join(', ')}.`);
  const lost = [...new Set(idea.match(/\d+(?:[.:]\d+)?/g) || [])].filter((x) => !upgraded.includes(x));
  if (lost.length) problems.push(`Their numbers went missing: ${lost.join(', ')}.`);
  // The next two look for English words, so they only judge English prompts.
  if (!mostlyLatin(upgraded) || !/\b(?:the|and|with)\b/i.test(upgraded)) return problems;
  if (!/\b(?:check|verify|confirm|test|proof|prove|look at)\b/i.test(upgraded)) problems.push('No check at the end.');
  if (!/\b(?:rounds?|loop|again|repeat|until)\b/i.test(upgraded)) problems.push('No build, look and fix loop.');
  return problems;
}
