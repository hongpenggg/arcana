# Architecture

A static React single-page app plus one serverless function.

```
src/core/       contracts (types.ts), seeded randomness, limits, definitions, source registry, AI client
src/systems/    one folder per oracle: data, engine, sources, Experience, ResultView, Encyclopedia
src/features/   grimoire, daily, spreads, crossroads, learn, games, atlas, sources
src/storage/    IndexedDB, preferences, export and import
src/ui/         shared components, including ReadingAftermath
src/app/        shell, routes, navigation, home, search
src/registry.ts lazy loaders for each system
server/         request handling, validation, prompts, rate limit, the upstream call
api/interpret.ts the only function
```

## Oracle systems

`OracleSystemDefinition` is light metadata bundled with the shell. `OracleEngine<S>` is the logic:

- `generate(options, rng)` makes a result
- `validate(value)` checks a received, saved or imported result
- `summarise(result)` gives a headline and search text
- `buildContext(result)` gives the server the facts to put in a prompt

The I Ching has two engines for this reason: `engine.ts` in the browser, whose `buildContext` names the passages, and `context.ts` on the server, which quotes them. `server/engines.ts` imports the second.

`src/registry.ts` loads each system's engine, `Experience`, `ResultView` and `Encyclopedia` with dynamic `import()`.

## Data models

All in `src/core/types.ts`.

- `OracleResult` is a union keyed by `systemId`. It holds identifiers and structure only, never meanings.
- `ReadingSession` (`kind: 'reading'`) is a saved reading: result, seed, method, question, optional interpretation, conversation, notes, tags, reflection and `dailyDate`.
- `CrossroadsSession` (`kind: 'crossroads'`) holds two or three readings and an optional synthesis.
- `SourceRecord` describes a source and, where recorded, how far it was checked (`basis`).

## Reading lifecycle

1. The `Experience` collects a question and options.
2. `createSeed()` draws from `crypto.getRandomValues`; the engine generates the whole result from the seeded generator (sfc32) before anything is revealed.
3. The reveal is presentation only. Traditional meanings come from the system's own data.
4. `ReadingAftermath` offers interpretation, follow-up, saving and reflection. Experiences do not call the API or storage for these.

Randomness is for play and reflection; no cryptographic guarantee is claimed.

## Interpretation service

`interpretClient.ts` posts an `InterpretRequest` (`reading`, `followup` or `crossroads`). On the server, `handler.ts` checks method, origin, content type, size and rate limit; `validate.ts` copies only known fields and runs `engine.validate`; `server/prompts/` builds the prompt from `engine.buildContext`, with the question marked as untrusted user text; `openrouter.ts` makes the single upstream call with a 50 second timeout. Upstream error bodies are not passed on. The client retries once for a dropped connection or unavailable upstream.

Server-reachable files use relative imports ending `.js`, with no `@/` alias, React or DOM. `npm run check:server` loads the function as plain Node ESM to prove it.

## Persistence

IndexedDB database `arcana-mystica`, stores `entries`, `spreads` and `progress`. Schema changes are appended to `migrations` in `src/storage/db.ts`; released steps never change. `addDailyEntry` uses one transaction so two tabs cannot save two daily cards for a date. Export is JSON (re-importable) or Markdown; import validates each record and reports what it skipped.

## Content and source registry

Each system and feature exports `sources: SourceRecord[]`; `src/core/sources.ts` merges them by id. `SourceList` renders them in place and `/sources` lists them all. Atlas symbols link to card, hexagram and rune entries. The global search index (`src/app/searchIndex.ts`) is written by hand to keep the shell small and checked against system data by a test.

## Loading

Routes are lazy. The shell and router are about 98 kB gzip; the home page's first load is about 111 kB of code. Reading rooms load more (their card or line text), the largest being tarot at about 178 kB. The I Ching room starts at about 138 kB and fetches the book’s text (about 63 kB) with the result view, once a cast begins. The Markdown renderer is fetched only when there is model text.
