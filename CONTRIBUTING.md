# Contributing

## Send a pair

Build the same idea twice: once starting with `raw:`, once with `tadka:`. Open a [Pair issue](https://github.com/mananbharti/tadka/issues/new?template=pair.yml) with both results. Pairs where the plain words won are the ones that teach the most.

## Report a wrong guess

If Tadka jumped on a message it should have left alone, or missed a build idea, paste the exact message in an issue. Hinglish ones especially.

## Change the code

```
git clone https://github.com/mananbharti/tadka && cd tadka
npm install
npm run build
npm test
```

- Rules and the rewrite kit: `src/core/kit.mjs`
- What each kind of build needs and how it usually fails: `src/core/moves.json`
- Spotting rough ideas: `src/core/decide.mjs`
- Lessons, each with its author and link: `src/core/lessons.json`

`plugin/`, `bin/`, `mcp/`, `dist/` and `CREDITS.md` are written by `npm run build`, so edit `src/` and commit both. Lessons go in your own words, with credit, and never as a copy of someone's prompt.
