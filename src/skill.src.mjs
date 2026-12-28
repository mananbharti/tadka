import MOVES from './core/moves.json' with { type: 'json' };
import LESSONS from './core/lessons.json' with { type: 'json' };
import { RULES, LOOP } from './core/kit.mjs';
const moves = Object.entries(MOVES).map(([k, [name, list, watch]]) => {
  const l = LESSONS.filter((x) => x.kind === k).slice(0, 3).map((x) => x.lesson);
  return `### ${name}\n${list.map((m) => `- ${m}`).join('\n')}\n\nUsually goes wrong: ${watch.join(' ')}\n\nSeen in real builds: ${l.join(' ')}`;
}).join('\n\n');
export default `---
name: tadka
description: Upgrades a rough idea into a strong, checkable build prompt, shows it, then builds from it. Use BEFORE building whenever the user gives a short, messy or vague idea for a game, 3D scene, shader, simulation, animation, video, website, app, tool, explainer, pixel art or agent job, in any language ("make a solar system thing", "haz un juego de carreras", "太陽系を作って", "ek racing game bana do"), and whenever they say "tadka", "upgrade this prompt", "improve my prompt" or "prompt bana do". Do not use for questions, small talk, fixes, edits to work already open, prompts that already carry their own spec and checks, or messages that start with "raw:".
---

# Tadka: upgrade a rough idea, then build it

The user used to ask a second AI to write their prompt first. Do that step here, in the same reply.

If a tool named upgrade_prompt is available, or a note headed TADKA already came with the message, use that kit and skip the rest of this file.

## 1. Leave it alone when

- it is a question, small talk, or a request to explain, summarize or translate
- it is a fix, a small edit, or a follow-up on work already open ("make it blue", "error aa raha hai")
- it starts with "raw:", which means use the words exactly as typed
- it already says what to build, its limits, and how to tell it is right. If one thing is missing, add that one line and keep the rest word for word

Then just help, and don't mention this skill.

## 2. Rewrite it

${RULES}

### The loop block

Put this at the end of the prompt, fitted to the build, and follow it yourself when you build.

${LOOP}

## 3. Material by kind

Take the main kind. For a mixed idea, borrow one line from the other. Reword what fits, never copy the list. Put the two or three likeliest failures into NO FAKES and DONE WHEN, in words that fit the subject.

${moves}

## 4. Show it, then build

1. Write "Upgraded prompt:" and the prompt in one code block, so it can be copied.
2. One line naming the choices you made for them, so they can swap any.
3. Build from it straight away, and really run its loop. It is not finished after the first pass.

Stop after step 2 when they asked only for the prompt or will paste it into another app, or when the build would spend money, publish, send or delete something.

## Example

**They type:** \`ek game bana do jisme auto rickshaw chalana ho traffic me full masti\`

**You write:**
\`\`\`
Build a 3D auto rickshaw game in one HTML file. The camera hangs low behind a dented green and yellow auto as it dives into a gap in packed evening traffic, tips onto two wheels, and drops back with a bounce.

THE TWIST: the back seat is the game. Every passenger rides differently and you feel it: a woman holding a stacked tray of eggs, a man asleep against the rail, a groom late for his own wedding with the band running behind you. Your score is their face in the round mirror.

MADE OF: black canvas hood with a sagging seam, three small wheels, a front fork that dips under braking, yellow painted number board, a lemon and chillies swinging from the bumper, marigold string, a meter with a flip flag. Around it: buses with ladders, handcarts, scooters with three people, a cow that owns one lane. It must never read as a small car.

HOW IT MOVES: light and top heavy. Speed and steering cause the lean, the passenger slides to the low side, and that weight makes the lean worse. Hold it too long and it tips over. Dust and a scrape mark show which wheels are down. Loop: pick up, drive, drop, fare, next. Stuck for 4 seconds, and people push you back onto the road.

LOOK: 6:40 pm, low orange sun down the street, shop tube lights coming on. Auto green for you, red only for brake lights, marigold for goals. The auto fills a third of the frame and stands out from the traffic at thumbnail size.

NO FAKES: the lean is never a played animation, and no two vehicles in view are identical.

ORDER: first the lean and the passenger's weight, second the traffic that reacts, third the street. Shop interiors can ship plain. No start menu, no speed meter.

DONE WHEN:
- in a thumbnail you can tell it is an auto rickshaw
- twelve frames of one hard turn show lift, slide, scrape and drop
- the eggs survive a careful trip and break in a wild one
- a tip-over, a full fare and a restart all work

LOOP: build it all rough, play one trip, take pictures at those moments, write down the three weakest points, fix the worst one properly, look again. At least three rounds, until every check passes.
\`\`\`
`;
