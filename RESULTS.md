# Results

Everything measured so far, including the parts that went badly. "Judge" always means a fresh Claude session that saw pictures or prompts without being told which was which. No people have judged anything yet.

## Version 0.1: builds against plain words

The same idea was built twice, once from the plain words and once from Tadka's prompt. Two judges per pair looked at still pictures, over three rounds. The rules were improved between rounds, so this is a record of the work and not a clean experiment. A first, unjudged round looked better for the plain words.

**Tadka 7 picks, plain words 7 picks.** Judges scored the idea as richer with Tadka in 11 of the 14. These are the latest builds of four of the five ideas; the fifth, a neural network, isn't kept here.

| | Plain words | Tadka 0.1 |
|---|---|---|
| "make a 3d jet engine that opens up" | [open](docs/examples/jet-plain.html) | [open](docs/examples/jet-tadka.html), 2 of 2 judges picked this one |
| A chai stall at night in the rain | [open](docs/examples/chai-plain.html) | [open](docs/examples/chai-tadka.html) |
| A volcano | [open](docs/examples/volcano-plain.html), 2 of 2 judges picked this one, in both rounds | [open](docs/examples/volcano-tadka.html) |
| An undersea train | [open](docs/examples/train-plain.html) | [open](docs/examples/train-tadka.html), 1 judge each |

What went wrong: the prompts told the model how to draw smoke and light, which gave clay-ball smoke. They also capped the scenery, and some pictures came out too dark.

## Version 0.2: prompts

One judge read 4 sets of three prompts for the same kind of build and scored them out of 10. The subjects inside a set differed.

| Kind | Tadka 0.2 | A strong published prompt | Tadka 0.1 |
|---|---|---|---|
| Simulation | **8.5** | 5 | 7 |
| Pixel art | **8** | 6 | 7.5 |
| Machine | **8.5** | 7 | 6.5 |
| Racing game | **8** | 6.5 | 7 |

## Version 0.2: builds

- **Against 0.1:** one pair, a volcano. Two judges, one pick each.
- **Against plain words:** not tested yet. This is the test that matters most.
- **Jugnu:** built by Claude from Tadka's 0.2 prompt, over several rounds of fixes. Two critics gave stills of it 6.5 out of 10, and most of what they named was fixed afterwards. The automatic check missed the firefly line the first time, so Tadka was run on it by hand. The check now catches it, and a test keeps it that way.

## Any language (0.3)

[The test](test/languages.test.mjs) has 128 lines in 32 languages and 13 scripts, right-to-left ones included.

- **64 of 64 rough ideas** got through to the model, at once or with the short note.
- **64 of 64 other messages** (questions, fixes, small edits) were not upgraded by force. Most of them carry the note too, and the model is meant to ignore it.

This tests the check on your computer and nothing after it. The lines were written for the test, no native speaker has checked them, and it hasn't been tried in a live chat whether the model always makes the right call from the note. Apart from the Hinglish firefly line, nothing here has been built from a line that isn't English.

## Spotting rough ideas in English, Hindi and Hinglish

It sorts all 90 messages in [the test file](test/decide.test.mjs) correctly, but half of them were used for tuning and all were written for the test, so expect worse on yours. Of 156 short real build prompts, it caught 130.

## Tested

- The plugin passes `claude plugin validate`, and installs from this repo's files in Claude Code.
- The hook, MCP server, command line tool and web page pass the tests in [`test`](test), including a pretend Ollama that is missing, unreachable or gives a bad first draft.

## Not tested

- A live, signed-in Claude Code chat with the plugin on
- The upload on claude.ai, and a real install in Claude Desktop, Cursor or VS Code
- A real Ollama model
- Whether the model always keeps the prompt in the language you typed
- How good a build is when the idea comes in any language but English or Hinglish
- Windows, and any Node version except 22
- Jugnu on a range of real phones. It needs WebGL2.

If you try one of these, [tell me what happened](https://github.com/mananbharti/tadka/issues).
