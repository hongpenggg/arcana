# Development

## Set-up

Node 22 (`engines` in `package.json`).

```bash
npm ci
npm run dev
```

For interpretation locally, put `OPENROUTER_API_KEY` in `.env.local`. The Vite dev server serves `/api/interpret` itself (`scripts/vite-api-plugin.ts`). `npm run preview` does **not** serve the API.

## Scripts

| Script | Does |
| --- | --- |
| `dev` | Vite dev server with the API |
| `build` | type-check, then production build into `dist/` |
| `preview` | serve `dist/` |
| `type-check` | `tsc --noEmit` |
| `lint` | ESLint |
| `test` | Vitest unit and component tests |
| `test:e2e` | Playwright against `dist/` (build first) |
| `check:server` | load `api/interpret` as Node ESM |
| `check:bundle` | fail if `dist/` mentions a server secret |
| `verify` | all of the above checks in order |

## Testing

Unit tests sit beside the code. End-to-end tests are in `e2e/` and run against the production build with `/api/interpret` stubbed, so they need no key:

```bash
npm run build
npx playwright install chromium   # first time
npm run test:e2e
```

They cover every route loading directly, all seven readings (with a failing service too), the Grimoire round trip, the daily card, Crossroads, custom spreads, keyboard use, reduced motion, phone layout and an axe scan (WCAG 2 A and AA). The desktop project runs everything except `mobile.spec.ts`; the phone project runs the route and layout specs. `vite preview` sends the headers from `vercel.json` (`scripts/vite-headers-plugin.ts`), so the tests run under the real content security policy and fail on any violation. Set `E2E_PORT` to change the port. Automated scans do not replace testing with a screen reader, which has not been done.

## CI

`.github/workflows/ci.yml` runs on pushes to `main` and on pull requests: types and lint, unit tests, build with `check:server` and `check:bundle`, then end-to-end tests on that build.

## Deploying to Vercel

1. Import the repository; the framework is Vite and `dist/` is the output.
2. In project settings add `OPENROUTER_API_KEY` (and optionally `OPENROUTER_MODEL`, `SITE_URL`, `APP_NAME`). No `VITE_` prefix.
3. Deploy. `vercel.json` sets the function's 60 second limit, the rewrite for client-side routes, the content security policy and cache headers.

The content security policy allows scripts and connections from the site only, plus Google Fonts for styles and font files. A new third-party resource needs a change there.

## Rate limit

`server/rateLimit.ts` allows 20 requests per 5 minutes per client IP, held in memory. Each serverless instance counts separately and forgets on a cold start, so it slows one noisy client but is **not** a global limit. A shared store would be needed for that. Set a spending limit on the OpenRouter key.

## Adding a system

1. Add the id to `SystemId` and its result type to `OracleResult` in `src/core/types.ts`, and a room colour set.
2. Add a definition in `src/core/definitions.ts`.
3. Create `src/systems/<id>/` with `data.ts`, `sources.ts`, `engine.ts` and tests, `Experience.tsx`, `ResultView.tsx`, `Encyclopedia.tsx`, `styles.css`.
4. Add one entry to `src/registry.ts`, the engine to `server/engines.ts`, a prompt in `server/prompts/` and the sources to `src/core/sources.ts`.
5. Let TypeScript point out the remaining `Record<SystemId, …>` tables, then add search entries and an end-to-end reading in `e2e/fixtures.ts`.

## Common problems

- **"AI interpretation is not set up"**: no `OPENROUTER_API_KEY` on the server.
- **Interpretation fails under `preview`**: expected, preview has no API. Use `dev` or deploy.
- **"Requests are only accepted from this site"**: the request's `Origin` does not match `Host`, for example behind a proxy that rewrites it.
- **`check:server` fails**: a server-reachable import lacks `.js` or uses the `@/` alias.
- **End-to-end tests show old behaviour**: run `npm run build` again.
- **Saving fails**: private browsing or blocked storage. Readings still work.
