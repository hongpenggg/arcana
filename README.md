# Arcana Mystica

A web app for exploring seven divination traditions, their history and their symbols. You can take a reading in each, keep it in a journal in your browser, compare traditions on one question, and learn the games and stories behind them. Readings are prompts for reflection, not predictions or professional advice.

## What is in it

| Oracle | What you handle | Kind |
| --- | --- | --- |
| Tarot | 78 cards (Rider-Waite-Smith pictures), six spreads and your own | historical card game, modern interpretive practice |
| Lenormand | 36 cards, lines and the Grand Tableau | historical card game, modern interpretive practice |
| I Ching | 64 hexagrams, three coins or yarrow stalks | historical practice, living tradition |
| Omikuji | 50 modern slips written for this app | living tradition, contemporary adaptation |
| Kau Cim | the 100 Guan Di lots, plus an educational set | living tradition, contemporary adaptation |
| Geomancy | 16 figures and the shield chart | historical practice, living tradition |
| Runes | the 24 Elder Futhark runes | modern interpretive practice |

Also:

- **Grimoire**: saved readings with notes, tags, reflection, search, export and import.
- **Daily Oracle**: one tarot card per local calendar day, with a calendar of past days.
- **Crossroads**: one question put to two or three systems.
- **Custom spreads**: lay out positions and use them with tarot or as a Lenormand line.
- **Encyclopedia** for each system and a cross-linked **Symbolism Atlas**.
- **Learn and play**: a beginner's guide, quizzes, "read it yourself", a history of tarot and the trick-taking game Scarto.

Every reading is complete without AI. "Interpret this reading" is an optional extra.

## Run it locally

Node 22.

```bash
npm ci
cp .env.example .env.local   # optional, only needed for AI interpretation
npm run dev
```

## AI configuration

The browser posts to `/api/interpret`, one Vercel function that calls [OpenRouter](https://openrouter.ai/). The key is read only on the server.

| Variable | Required | Purpose |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | for interpretation | Server-only key. |
| `OPENROUTER_MODEL` | no | Model setting. Defaults to `openrouter/free`. |
| `SITE_URL`, `APP_NAME` | no | Sent to OpenRouter to identify the app. |

Never give these a `VITE_` prefix: Vite puts `VITE_` variables into the browser bundle. Without a key the app works and says interpretation is not set up.

## Security and privacy

- The client sends only the drawn identifiers, your question and follow-up text. The server validates the result and rebuilds the meanings from its own data; the client cannot set the model, system prompt or token limit.
- Requests must come from the site's own origin, are size-limited and are rate-limited **per serverless instance**, not globally. Set a spending limit on the OpenRouter key.
- Pressing an interpretation button sends your question and the symbols drawn to an AI service.
- The Grimoire, custom spreads and learning progress are stored **only in your browser** (IndexedDB; preferences in localStorage). There is no account or sync. Clearing browser data removes them, so export a backup.
- Randomness comes from a seeded generator, the seed from the browser's `crypto.getRandomValues`. No claim of cryptographic security is made for the readings.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Development, testing and deployment](docs/DEVELOPMENT.md)
- [Content sources, licences and limits](docs/CONTENT_SOURCES.md)

## Stack

React 19, TypeScript, Vite, Tailwind CSS, React Router, `idb`, `react-markdown`, Vitest, Playwright with axe.

## Contributing

Run `npm run verify` before opening a pull request. Add a source record for any new historical claim, never invent a quotation, citation or URL, and label modern interpretation as modern.

## Licence and attribution

Code: MIT, see [LICENSE](LICENSE). Card scans and texts have their own terms, listed in [docs/CONTENT_SOURCES.md](docs/CONTENT_SOURCES.md) and on the in-app Sources and credits page.
