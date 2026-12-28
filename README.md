<p align="center"><img src="docs/media/logo.png" width="460" alt="tadka, तड़का"></p>

<p align="center"><b>Type one rough line. Get a prompt worth building from.</b><br>
For games, 3D scenes, machines, films, sites and apps. In any language.</p>

<p align="center"><a href="https://mananbharti.github.io/tadka/jugnu.html"><img src="docs/media/jugnu.webp" width="800" alt="One unbroken zoom: a firefly on a leaf, a paddy field at night, city lights, Earth, the planets, the Milky Way, a web of galaxies, and back into the same firefly."></a></p>

<p align="center"><sub>One line in, and Claude built this from the prompt Tadka made of it: <b>"ek jugnu punjab ke khet me raat ko, wahan se zoom out karte jao non stop, pura universe tak, aur end me wapas usi jugnu ke andar"</b><br>(a firefly in a Punjab field at night, zoom out non-stop to the whole universe, and end back inside the same firefly)</sub></p>

<p align="center"><a href="https://mananbharti.github.io/tadka/jugnu.html"><b>Fly through it</b></a> · <a href="https://mananbharti.github.io/tadka/"><b>Try Tadka in your browser</b></a> · <a href="https://mananbharti.github.io/tadka/#taste"><b>Take the blind taste test</b></a> · <a href="#install"><b>Install</b></a></p>

A *tadka* is the spoon of hot oil and spices you pour over plain dal at the very end. Same dal, completely different dinner. This does that to your prompt.

| You type | |
|---|---|
| `haz un juego de carreras con burros en una playa` | donkeys racing on a beach |
| `太陽系を旅する動画が欲しい` | a film that travels the solar system |
| `اصنع لي لعبة سباق جمال في الصحراء` | a camel race in the desert |
| `bau mir eine Kuckucksuhr, die man auseinandernehmen kann` | a cuckoo clock you can take apart |
| `मुझे रात में हिमालय का दृश्य चाहिए` | the Himalayas at night |
| `make a 3d jet engine that opens up` | a jet engine that opens up |

Tadka has your model write the prompt in the language you typed, so you can check every line of it. Typos and slang are fine, and mixed languages come back in English.

## The work behind it

| | |
|---:|---|
| **318** | published build prompts read, to find what the strong ones do |
| **50** | lessons kept, in Tadka's own words, [each one credited](CREDITS.md) |
| **10** | kinds of build, each with what it needs and [how it usually fails](src/core/moves.json) |
| **32** | languages in [the test](test/languages.json), where 64 of 64 rough ideas got through to the model |
| **14** | blind picks against plain words, [including the ones Tadka lost](RESULTS.md) |
| **7** | rounds of fixes on the firefly film above |
| **270+** | automatic checks in [`test`](test) |

## What it adds

Take the firefly line. Before Claude builds anything, Tadka has it write the prompt nobody has time to write, and shows it to you:

> **THE TWIST:** The camera never turns round. It only ever pulls back. At the widest view the web of galaxies turns from starlight white to firefly green, and it is the glow inside one living cell. […]
>
> **NO FAKES:** no crossfade between two pictures. Every new thing is already there, too small or too big to notice, before it matters. […]
>
> **DONE WHEN:** a strip of 24 frames shows no pair where the picture jumps · any frame, shrunk to a thumbnail, has one subject you can name · the last frame and the first frame match […]

[Read the whole prompt](docs/jugnu-prompt.txt). A full one has the shot, a twist that only fits your idea, the real parts, how things move, the shortcut that is banned, checks that can fail, and a loop: build, look, fix the worst thing, look again.

## Install

**Claude Code**, automatic on every rough idea:

```
claude plugin marketplace add mananbharti/tadka
claude plugin install tadka@manan
```

**Codex, Cursor, Gemini CLI and other agents**, as a skill:

```
npx skills add mananbharti/tadka
```

**Nothing to install:** use the [web page](https://mananbharti.github.io/tadka/), copy, and paste into any AI. Or from a terminal:

```
npx github:mananbharti/tadka --kit "a lighthouse in a storm"
```

<details>
<summary><b>Claude chat, Claude Desktop, MCP apps, Ollama</b></summary>

- **Claude chat (web, desktop, phone):** download [tadka-plugin.zip](dist/tadka-plugin.zip), then on claude.ai open **Customize > Plugins > Add > Upload plugin**. Claude decides when to use it, so type `/tadka` to be sure.
- **Claude Desktop extension:** drag [tadka.mcpb](dist/tadka.mcpb) into **Settings > Desktop app > Extensions > Manage**. In its settings you can name an Ollama model that does the rewriting.
- **Cursor, VS Code and other MCP apps:** save [tadka-mcp-server.mjs](mcp/tadka-mcp-server.mjs) somewhere permanent and point your app at it. VS Code uses `servers` in place of `mcpServers`.

  ```json
  { "mcpServers": { "tadka": { "command": "node", "args": ["/your/path/tadka-mcp-server.mjs"] } } }
  ```

- **Offline with Ollama:** `npx github:mananbharti/tadka --model qwen3:8b "a lighthouse in a storm"`

Install it one way per app, or each idea gets upgraded twice. Needs Node 18.20 or newer.

</details>

## Three things to type

| | |
|---|---|
| `tadka: your idea` | always upgrades |
| `raw: your idea` | never upgrades, your words go through as typed |
| `only prompt` | gives you the prompt and builds nothing |

They work in front of any language. It leaves questions, small talk, fixes and already detailed prompts alone.

## Does it work?

Sometimes, and here is everything known so far. Judges were fresh Claude sessions that weren't told which was which.

| Test | Result |
|---|---|
| Version 0.1 builds against builds from the plain words | **A tie.** 7 picks each out of 14. |
| Version 0.2 prompts against 0.1 and a strong published prompt | 0.2 came first in 4 of 4 sets. One judge. |
| Version 0.2 builds against builds from the plain words | **Not tested yet.** |
| Rough ideas in 32 languages reaching the model (0.3) | 64 of 64. This shows that ideas get through, not how good the builds are. |

One of the clear wins went to the plain words: a volcano, because Tadka told the model *how* to draw smoke. Version 0.2 bans itself from doing that. Version 0.3 keeps its rules and adds every other language. [All the results, and what hasn't been tested](RESULTS.md).

## How it works

```mermaid
flowchart LR
  A["Your rough line"] --> B{"Rough build idea?"}
  B -- no --> C["Goes through untouched"]
  B -- yes --> D["Tadka adds a rewrite kit<br>for that kind of build"]
  B -- "can't tell" --> N["A short note lets<br>your own model decide"]
  N --> D
  D --> E["Your own model writes<br>the full prompt and shows it"]
  E --> F["Builds, looks, fixes, repeats"]
```

A quick check on your computer knows English, Hindi and Hinglish well enough to decide by itself. For every other language it doesn't guess: it leaves your model a note of about 70 words, and the model, which reads your language, decides.

No API key and no account. Tadka itself makes no network calls, unless you point it at Ollama. It keeps no log. The kit holds rules, common failures for ten kinds of build, and [50 short lessons](CREDITS.md) from build prompts people shared on X, each one credited.

An upgraded build takes longer and uses more of your limits, because it checks its work and redoes the weak parts.

## Help make it better

The most useful thing you can send is a pair: the same idea built with and without Tadka, **especially when the plain one wins**. [How to send one](CONTRIBUTING.md).

Made by [Manan Bharti](https://github.com/mananbharti), a computer science student in India. If Tadka improved something you built, a star helps the next person find it.

[MIT](LICENSE). Lesson, map and city data credits are in [CREDITS.md](CREDITS.md).
