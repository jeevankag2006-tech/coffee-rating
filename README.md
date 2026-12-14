**Live Demo:** https://coffee-rating-cuc8.onrender.com

# Brew Board — Coffee Rating Application

**Live app:** Add your public Render URL after deployment.

Workora Full Stack Development · Task 3 of 7

![Brew Board desktop preview](screenshot.png)

## Features

- Twelve original sample coffees from the starter kit, with roast filters and voting statistics.
- One vote per coffee per browser; a repeated vote is refused with HTTP 409.
- Instant optimistic updates, server confirmation and rollback on errors.
- Top 5 leaderboard sorted by descending votes and ascending name; ties share a rank (1, 2, 2, 4).
- Automatic refresh every 10 seconds while the page is visible.
- Responsive coffee-themed UI and accessible buttons.

## Run locally

Requires Node.js 22.13 or newer (Node 22.16 tested).

```sh
npm install
npm start
```

Open http://localhost:3000. To run the original Workora checker in a second terminal:

```sh
npm run check
```

The checker adds real test votes. Run it against a development instance first. Stop the server and run `npm run reset` to restore seed data locally. `npm test` runs isolated SQLite tests without modifying the running application's database.

## REST API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/coffees` | All 12 coffees, counts and `myVote` status for the supplied voter ID |
| POST | `/api/coffees/:id/vote` | Increment a coffee's count once; requires `X-Voter-Id` |
| GET | `/api/leaderboard?limit=5` | Ranked results; limit must be an integer from 1 to 12 |

Vote responses: 200 success, 400 missing or invalid voter ID, 404 unknown coffee, 409 repeat vote. Errors are JSON objects with an `error` field.

## Storage and consistency

The app uses Node's built-in SQLite driver. The `coffees` table holds the seed records and counts. The `ballots` table has a composite primary key `(coffeeId, voterId)`. A transaction inserts each ballot and increments its count atomically. A duplicate ballot never increments the count. SQLite database files are excluded from Git. Browser IDs are stored in localStorage; this practice-app restriction is not authenticated fraud prevention. The displayed starting counts are sample data, not actual community activity.

## Deploy on Render

Create a public GitHub repository and connect it as a Render Web Service. Choose Node, branch main, build command `npm install`, start command `npm start`, health check `/api/coffees` and Node version `22.16.0` (or a supported newer release). The included render.yaml is an alternative Blueprint configuration. Use a free instance if available. Copy the live URL into this README.

Free Render instances may sleep and their ephemeral filesystem can lose SQLite records on restart/redeploy. For lasting public data use a persistent disk (set `DB_PATH` to a location on that disk) or a managed database. This demo uses a single server instance.

## Verification

- Original Workora checker: 13/13 passed through a temporary native HTTP adapter using the same API and SQLite modules, including 20 concurrent HTTP votes.
- Isolated SQLite test passed, including persistence after reopening and tie ranking.
- Chromium UI checks passed with an injected fetch bridge to the HTTP adapter: vote, distinct voter IDs, remembered vote, roast filter, polling and mobile layout.
- Express could not be installed in the development sandbox due to registry network restrictions. Run `npm install` and `npm run check` locally to verify the real Express integration, then `node check-api.mjs https://YOUR-LIVE-URL` on the deployed app. The live checker adds test votes; use it before sharing the app.

## Learning notes

Review the SQLite transaction, the unique constraint and optimistic UI logic. Add your own short reflection here before submitting, describing what you learned and what you would improve.
